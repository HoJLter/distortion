package routes

import (
	"context"
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"
	"server/internal/dto"
	"server/internal/repository"
	"server/internal/voice"

	"github.com/coder/websocket"
	"github.com/go-chi/chi"
	"github.com/pion/webrtc/v4"
)

const (
	sdpAnswerType  = "sdpAnswer"
	sdpOfferType   = "sdpOffer"
	voiceJoinType  = "voiceJoin"
	voiceLeaveType = "voiceLeave"
)

func (h Handler) handleVoiceWs(w http.ResponseWriter, r *http.Request) {
	slog.Debug("Voice WebSocket request received", "remote_addr", r.RemoteAddr, "path", r.URL.Path)

	userUID, ok := r.Context().Value("user_uid").(string)
	if !ok {
		slog.Error("user_uid not found in context")
		http.Error(w, "user_uid not found in context", http.StatusInternalServerError)
		return
	}

	slog.Debug("Voice WebSocket user authenticated", "user_uid", userUID)

	conn, err := websocket.Accept(w, r, &websocket.AcceptOptions{
		InsecureSkipVerify: true,
	})
	if err != nil {
		slog.Error("Websocket upgrade failed", "err", err)
		return
	}
	defer conn.CloseNow()

	var joinedChannel string
	leave := func() {
		if joinedChannel != "" {
			h.rm.LeaveRoom(joinedChannel, userUID)
			joinedChannel = ""
		}
	}
	defer leave()

	slog.Debug("Voice WebSocket connection established", "user_uid", userUID)

	for {
		slog.Debug("Waiting for voice WebSocket message", "user_uid", userUID)

		_, data, err := conn.Read(r.Context())
		if err != nil {
			status := websocket.CloseStatus(err)
			if status == websocket.StatusNormalClosure {
				slog.Debug("Voice WebSocket closed normally", "user_uid", userUID)
				return
			}
			slog.Error("Websocket read failed", "err", err)
			return
		}

		slog.Debug("Voice WebSocket message received", "user_uid", userUID, "bytes", len(data))

		var wsMessage dto.WSMessageDTO
		if err := json.Unmarshal(data, &wsMessage); err != nil {
			slog.Error("Websocket unmarshal failed", "err", err)
			conn.Close(websocket.StatusInternalError, "Websocket unmarshal failed")
			return
		}

		slog.Debug("Voice WebSocket message decoded", "user_uid", userUID, "type", wsMessage.Type)

		switch wsMessage.Type {
		case voiceJoinType:
			{
				slog.Debug("Processing voice join", "user_uid", userUID)
				if joinedChannel != "" {
					continue
				}

				channelUID, ok := h.serviceVoiceJoin(r.Context(), conn, userUID, wsMessage.Payload)
				if !ok {
					return
				}
				joinedChannel = channelUID
			}
		case voiceLeaveType:
			{
				slog.Debug("Processing voice leave", "user_uid", userUID)
				leave()
			}
		case sdpAnswerType:
			{
				slog.Debug("Processing SDP answer", "user_uid", userUID)
				h.serviceSdpAnswer(conn, userUID, wsMessage.Payload)
			}
		}
	}
}

func (h Handler) serviceSdpAnswer(conn *websocket.Conn, userUID string, rawMessage json.RawMessage) {
	slog.Debug("SDP answer processing started", "user_uid", userUID)

	var message dto.WSVoiceSdpAnswerDTO
	if err := json.Unmarshal(rawMessage, &message); err != nil {
		slog.Error("Websocket unmarshal failed", "err", err)
		conn.Close(websocket.StatusInternalError, "Websocket unmarshal failed")
		return
	}

	slog.Debug("SDP answer decoded", "user_uid", userUID, "channel_uid", message.ChannelUID,
		"sdp_type", message.SDP.Type.String(), "sdp_bytes", len(message.SDP.SDP),
	)

	if message.SDP.Type != webrtc.SDPTypeAnswer {
		slog.Error("Websocket unmarshal failed", "err", message.SDP.Type)
		conn.Close(websocket.StatusProtocolError, "Websocket unmarshal failed")
		return
	}

	slog.Debug("Looking up peer for SDP answer", "user_uid", userUID, "channel_uid", message.ChannelUID)

	peer := h.rm.GetPeer(message.ChannelUID, userUID)
	if peer == nil {
		slog.Error("Websocket unmarshal failed", "err", message.ChannelUID)
		conn.Close(websocket.StatusProtocolError, "Websocket unmarshal failed")
		return
	}

	slog.Debug("Applying remote SDP answer", "user_uid", userUID, "channel_uid", message.ChannelUID)

	if err := peer.SetRemoteDescription(message.SDP); err != nil {
		slog.Error("Websocket unmarshal failed", "err", err)
		conn.Close(websocket.StatusProtocolError, "Websocket unmarshal failed")
		return
	}

	slog.Debug("Remote SDP answer applied successfully", "user_uid", userUID, "channel_uid", message.ChannelUID)
}

func (h Handler) serviceVoiceLeave(conn *websocket.Conn, userUID string, rawMessage json.RawMessage) {
	slog.Debug("Voice leave processing started", "user_uid", userUID)

	var msg dto.WSVoiceLeaveDTO

	if err := json.Unmarshal(rawMessage, &msg); err != nil {
		slog.Error("Websocket unmarshal failed", "err", err)
		conn.Close(websocket.StatusInternalError, "Websocket unmarshal failed")
		return
	}

	slog.Debug("Leaving voice room", "user_uid", userUID, "channel_uid", msg.ChannelUID)

	h.rm.LeaveRoom(msg.ChannelUID, userUID)

	slog.Debug("Voice room leave completed", "user_uid", userUID, "channel_uid", msg.ChannelUID)
}

func (h Handler) serviceVoiceJoin(ctx context.Context, conn *websocket.Conn, userUID string, rawMessage json.RawMessage) (string, bool) {
	slog.Debug("Voice join processing started", "user_uid", userUID)

	var message dto.WSVoiceJoinOfferDTO

	if err := json.Unmarshal(rawMessage, &message); err != nil {
		slog.Error("Websocket unmarshal failed", "err", err)
		conn.Close(websocket.StatusInternalError, "Websocket unmarshal failed")
		return "", false
	}
	if message.ChannelUID == "" {
		conn.Close(websocket.StatusProtocolError, "channel_uid is required")
		return "", false
	}
	offer := message.SDP

	slog.Debug("Voice join offer decoded", "user_uid", userUID,
		"channel_uid", message.ChannelUID, "sdp_type", offer.Type.String(),
		"sdp_bytes", len(offer.SDP),
	)

	switch offer.Type {
	case webrtc.SDPTypeOffer:
		{
			slog.Debug("Handling voice join SDP offer", "user_uid", userUID, "channel_uid", message.ChannelUID)

			params := voice.HandleSdpOfferParams{
				Rm:              h.rm,
				Offer:           offer,
				API:             h.webrtcAPI,
				WsSignalingConn: conn,
				ChannelUID:      message.ChannelUID,
				UserUID:         userUID,
			}

			answer, peer, err := voice.ServiceVoiceJoin(&params)
			if err != nil {
				slog.Error("Websocket handle sdp offer failed", "err", err)
				conn.Close(websocket.StatusInternalError, "Websocket handle sdp offer failed")
				return "", false
			}

			joined := false
			defer func() {
				if !joined {
					peer.Close()
				}
			}()

			slog.Debug("Voice join SDP offer handled successfully", "user_uid", userUID,
				"channel_uid", message.ChannelUID, "answer_type", answer.Type.String(),
				"answer_sdp_bytes", len(answer.SDP),
			)

			payload, err := json.Marshal(answer)
			if err != nil {
				slog.Error("Websocket marshal failed", "err", err)
				conn.Close(websocket.StatusInternalError, "Websocket marshal failed")
				return "", false
			}

			var wsAnswerMessage dto.WSMessageDTO
			wsAnswerMessage.Type = sdpAnswerType
			wsAnswerMessage.Payload = payload

			data, err := json.Marshal(wsAnswerMessage)
			if err != nil {
				slog.Error("Websocket marshal failed", "err", err)
				conn.Close(websocket.StatusInternalError, "Websocket marshal failed")
				return "", false
			}

			slog.Debug("Sending SDP answer to client",
				"user_uid", userUID,
				"channel_uid", message.ChannelUID,
				"bytes", len(data),
			)

			err = conn.Write(ctx, websocket.MessageText, data)
			if err != nil {
				slog.Error("Websocket write failed", "err", err)
				conn.Close(websocket.StatusInternalError, "Websocket write failed")
				return "", false
			}

			slog.Debug("SDP answer sent successfully", "user_uid", userUID, "channel_uid", message.ChannelUID)
			joined = h.rm.JoinRoom(message.ChannelUID, userUID, peer)
			if !joined {
				conn.Close(websocket.StatusPolicyViolation, "Peer already exists")
				return "", false
			}

			return message.ChannelUID, true
		}
	default:
		{
			slog.Error("Websocket unmarshal failed", "err", errors.New("unknown session type"))
			conn.Close(websocket.StatusInternalError, "Websocket unmarshal failed")
			return "", false
		}
	}
}

func SetupVoiceRouter(parentRouter chi.Router, h *Handler) {
	slog.Debug("Setting up voice router")

	go h.hub.Run()

	voiceRouter := chi.NewRouter()
	parentRouter.Mount("/voice", voiceRouter)

	voiceRouter.Group(func(sub chi.Router) {
		sub.Use(h.AccessMiddleware(repository.AdminRole, repository.UserRole))
		sub.Get("/ws", h.handleVoiceWs)
	})

	slog.Debug("Voice WebSocket route registered", "path", "/voice/ws")
}

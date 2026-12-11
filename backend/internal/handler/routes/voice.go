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
	userUID, ok := r.Context().Value("user_uid").(string)
	if !ok {
		slog.Error("user_uid not found in context")
		http.Error(w, "user_uid not found in context", http.StatusInternalServerError)
		return
	}

	conn, err := websocket.Accept(w, r, &websocket.AcceptOptions{
		InsecureSkipVerify: true,
	})
	if err != nil {
		slog.Error("Websocket upgrade failed", "err", err)
		return
	}
	defer conn.CloseNow()

	for {
		_, data, err := conn.Read(r.Context())
		if err != nil {
			status := websocket.CloseStatus(err)
			if status == websocket.StatusNormalClosure {
				return
			}
			slog.Error("Websocket read failed", "err", err)
			return
		}

		var wsMessage dto.WSMessageDTO
		if err := json.Unmarshal(data, &wsMessage); err != nil {
			slog.Error("Websocket unmarshal failed", "err", err)
			conn.Close(websocket.StatusInternalError, "Websocket unmarshal failed")
			return
		}

		switch wsMessage.Type {
		case voiceJoinType:
			{
				h.serviceVoiceJoin(r.Context(), conn, userUID, wsMessage.Payload)
			}
		case voiceLeaveType:
			{
				h.serviceVoiceLeave(conn, userUID, wsMessage.Payload)
			}
		case sdpAnswerType:
			{
				h.serviceSdpAnswer(conn, userUID, wsMessage.Payload)
			}
		}
	}
}

func (h Handler) serviceSdpAnswer(conn *websocket.Conn, userUID string, rawMessage json.RawMessage) {
	var message dto.WSVoiceSdpAnswerDTO
	if err := json.Unmarshal(rawMessage, &message); err != nil {
		slog.Error("Websocket unmarshal failed", "err", err)
		conn.Close(websocket.StatusInternalError, "Websocket unmarshal failed")
		return
	}

	if message.SDP.Type != webrtc.SDPTypeAnswer {
		slog.Error("Websocket unmarshal failed", "err", message.SDP.Type)
		conn.Close(websocket.StatusProtocolError, "Websocket unmarshal failed")
		return
	}

	peer := h.rm.GetPeer(message.ChannelUID, userUID)
	if peer == nil {
		slog.Error("Websocket unmarshal failed", "err", message.ChannelUID)
		conn.Close(websocket.StatusProtocolError, "Websocket unmarshal failed")
		return
	}

	if err := peer.SetRemoteDescription(message.SDP); err != nil {
		slog.Error("Websocket unmarshal failed", "err", err)
		conn.Close(websocket.StatusProtocolError, "Websocket unmarshal failed")
		return
	}
}

func (h Handler) serviceVoiceLeave(conn *websocket.Conn, userUID string, rawMessage json.RawMessage) {
	var msg dto.WSVoiceLeaveDTO

	if err := json.Unmarshal(rawMessage, &msg); err != nil {
		slog.Error("Websocket unmarshal failed", "err", err)
		conn.Close(websocket.StatusInternalError, "Websocket unmarshal failed")
		return
	}

	h.rm.LeaveRoom(msg.ChannelUID, userUID)
}

func (h Handler) serviceVoiceJoin(ctx context.Context, conn *websocket.Conn, userUID string, rawMessage json.RawMessage) {
	var message dto.WSVoiceJoinOfferDTO

	if err := json.Unmarshal(rawMessage, &message); err != nil {
		slog.Error("Websocket unmarshal failed", "err", err)
		conn.Close(websocket.StatusInternalError, "Websocket unmarshal failed")
		return
	}
	offer := message.SDP

	switch offer.Type {
	case webrtc.SDPTypeOffer:
		{
			params := voice.HandleSdpOfferParams{
				Rm:              h.rm,
				Offer:           offer,
				WsSignalingConn: conn,
				ChannelUID:      message.ChannelUID,
				UserUID:         userUID,
			}

			answer, err := voice.HandleVoiceJoinOffer(&params)
			if err != nil {
				slog.Error("Websocket handle sdp offer failed", "err", err)
				conn.Close(websocket.StatusInternalError, "Websocket handle sdp offer failed")
				return
			}

			payload, err := json.Marshal(answer)
			if err != nil {
				slog.Error("Websocket marshal failed", "err", err)
				conn.Close(websocket.StatusInternalError, "Websocket marshal failed")
				return
			}

			var wsAnswerMessage dto.WSMessageDTO
			wsAnswerMessage.Type = sdpAnswerType
			wsAnswerMessage.Payload = payload

			data, err := json.Marshal(wsAnswerMessage)
			if err != nil {
				slog.Error("Websocket marshal failed", "err", err)
				conn.Close(websocket.StatusInternalError, "Websocket marshal failed")
				return
			}

			err = conn.Write(ctx, websocket.MessageText, data)
			if err != nil {
				slog.Error("Websocket write failed", "err", err)
				conn.Close(websocket.StatusInternalError, "Websocket write failed")
				return
			}
		}
	default:
		{
			slog.Error("Websocket unmarshal failed", "err", errors.New("unknown session type"))
			conn.Close(websocket.StatusInternalError, "Websocket unmarshal failed")
			return
		}
	}
}

func SetupVoiceRouter(parentRouter chi.Router, h *Handler) {
	go h.hub.Run()

	voiceRouter := chi.NewRouter()
	parentRouter.Mount("/voice", voiceRouter)

	voiceRouter.Group(func(sub chi.Router) {
		sub.Use(h.AccessMiddleware(repository.AdminRole, repository.UserRole))
		sub.Get("/ws", h.handleVoiceWs)
	})
}

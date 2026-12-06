package routes

import (
	"context"
	"encoding/json"
	"log/slog"
	"net/http"
	"server/internal/dto"
	"server/internal/metrics"
	"server/internal/repository"
	"server/internal/ws"

	"github.com/coder/websocket"
	"github.com/go-chi/chi"
)

const (
	postMessageType      = "postMessage"
	broadcastMessageType = "broadcastMessage"
)

func (h Handler) handleWs(w http.ResponseWriter, r *http.Request) {
	channel_uid := chi.URLParam(r, "channel_uid")

	conn, err := websocket.Accept(w, r, &websocket.AcceptOptions{
		InsecureSkipVerify: true,
	})
	if err != nil {
		slog.Error("Websocket upgrade failed", "err", err)
		return
	}
	defer conn.CloseNow()
	slog.Debug("Websocket upgrade completed")

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	client := ws.NewWsClient(ctx, conn, channel_uid)
	h.hub.Subscribe <- client
	defer func() { h.hub.Unsubscribe <- client }()
	metrics.ActiveWsConnections.Inc()
	defer metrics.ActiveWsConnections.Desc()

	for {
		_, data, err := conn.Read(ctx)
		if err != nil {
			status := websocket.CloseStatus(err)
			if status != websocket.StatusNormalClosure &&
				status != websocket.StatusGoingAway {
				slog.Error("ws read error", "err", err)
			}
			return
		}

		var acqWsMessage dto.WSMessageDTO
		err = json.Unmarshal(data, &acqWsMessage)
		if err != nil {
			slog.Error("Unmarshalling error", "err", err)
			return
		}
		slog.Debug("WS Message unmarshalled", "msg", acqWsMessage)

		if acqWsMessage.Type != postMessageType {
			slog.Error("Invalid type: ", "type", acqWsMessage.Type)
			return
		}

		var acqPostMessage dto.WSPostMessageDTO

		err = json.Unmarshal(acqWsMessage.Payload, &acqPostMessage)
		if err != nil {
			slog.Error("Unmarshalling error", "err", err)
			return
		}

		messageRecord, err := h.messages.Create(ctx, repository.CreateMessageParams{
			ChannelName: acqPostMessage.ChannelUID,
			UserUID:     acqPostMessage.UserUID,
			Content:     acqPostMessage.Content,
		})
		if err != nil {
			slog.Error("Database transfer failed", "err", err)
			return
		}
		slog.Debug("Message transfer to database completed")

		message := dto.RecordToMessageDTO(messageRecord)
		payload, err := json.Marshal(message)
		if err != nil {
			slog.Error("Marshalling after mapping is failed")
			return
		}

		h.hub.Broadcast <- dto.WSMessageDTO{
			Type:    broadcastMessageType,
			Payload: payload,
		}
	}
}

func SetupWsRouter(parentRouter chi.Router, h *Handler) {
	go h.hub.Run()

	wsRouter := chi.NewRouter()
	parentRouter.Mount("/ws", wsRouter)

	wsRouter.Get("/{channel_uid}", h.handleWs)
}

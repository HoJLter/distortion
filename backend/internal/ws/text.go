package ws

import (
	"context"
	"encoding/json"
	"log/slog"
	"server/internal/dto"
	"time"

	"github.com/coder/websocket"
)

type WsTextClient struct {
	ctx        context.Context
	conn       *websocket.Conn
	messages   chan dto.WSMessageDTO
	channelUID string
}

func NewWsTextClient(ctx context.Context, conn *websocket.Conn, channelUID string) *WsTextClient {
	return &WsTextClient{
		ctx:        ctx,
		conn:       conn,
		messages:   make(chan dto.WSMessageDTO, 64),
		channelUID: channelUID,
	}
}

func (w *WsTextClient) Listen() {
	for {
		select {
		case msg, ok := <-w.messages:
			{
				if !ok {
					return
				}
				ctx, cancel := context.WithTimeout(w.ctx, 5*time.Second)

				data, err := json.Marshal(msg)
				if err != nil {
					slog.Error("Error while marshalling for client")
					continue
				}

				if err := w.conn.Write(ctx, websocket.MessageText, data); err != nil {
					slog.Warn("Message to client is not transferred")
				}
				cancel()
			}
		case <-w.ctx.Done():
			return
		}
	}
}

type Hub struct {
	wsClients map[*WsTextClient]struct{}

	Subscribe   chan *WsTextClient
	Unsubscribe chan *WsTextClient

	Broadcast chan dto.WSMessageDTO
}

func NewHub() *Hub {
	return &Hub{
		wsClients:   make(map[*WsTextClient]struct{}),
		Subscribe:   make(chan *WsTextClient),
		Unsubscribe: make(chan *WsTextClient),
		Broadcast:   make(chan dto.WSMessageDTO),
	}
}

func (h *Hub) Run() {
	for {
		select {
		case client := <-h.Subscribe:
			h.wsClients[client] = struct{}{}
			go client.Listen()
		case client := <-h.Unsubscribe:
			{
				delete(h.wsClients, client)
			}
		case msg := <-h.Broadcast:
			for client := range h.wsClients {

				var msgPayload dto.MessageDTO
				if err := json.Unmarshal(msg.Payload, &msgPayload); err != nil {
					slog.Error("Cannot unmarshal broadcast message")
					continue
				}
				slog.Debug("Successfully unmarshalled WS internal", "msg", msgPayload, "clientChannel", client)

				if client.channelUID != msgPayload.ChannelUID {
					continue
				}
				select {
				case client.messages <- msg:
				default:
					slog.Error("Client message buffer is full")
				}
			}
		}
	}
}

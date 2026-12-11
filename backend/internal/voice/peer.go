package voice

import (
	"context"
	"encoding/json"
	"log/slog"

	"github.com/coder/websocket"
	"github.com/pion/webrtc/v4"
)

type Peer struct {
	connection      *webrtc.PeerConnection
	wsSignalingConn *websocket.Conn
	voice           *Voice
}

func (p *Peer) SetRemoteDescription(answer webrtc.SessionDescription) error {
	return p.connection.SetRemoteDescription(answer)
}

type Voice struct {
	track   *webrtc.TrackLocalStaticRTP  // трек с голосом пира
	senders map[string]*webrtc.RTPSender // отправители, занимающиеся отправкой этого трека другому пользователю key=UserUID
}

func NewPeer(conn *webrtc.PeerConnection, v *webrtc.TrackLocalStaticRTP, ws *websocket.Conn) *Peer {
	return &Peer{
		connection:      conn,
		wsSignalingConn: ws,
		voice: &Voice{
			track:   v,
			senders: make(map[string]*webrtc.RTPSender),
		},
	}
}

func (p *Peer) Renegotiate() {
	if p.connection.SignalingState() != webrtc.SignalingStateStable {
		slog.Error("Renegotiate: Signaling is not stable")
		return
	}

	offer, err := p.connection.CreateOffer(nil)
	if err != nil {
		slog.Error("Renegotiate: CreateOffer error", "err", err.Error())
		return
	}

	gathering := webrtc.GatheringCompletePromise(p.connection)

	if err := p.connection.SetLocalDescription(offer); err != nil {
		slog.Error("Renegotiate: SetLocalDescription error", "err", err.Error())
		return
	}

	<-gathering

	data, err := json.Marshal(p.connection.LocalDescription())
	if err != nil {
		slog.Error("Renegotiate: Marshal error", "err", err.Error())
		return
	}

	err = p.wsSignalingConn.Write(context.Background(), websocket.MessageText, data)
	if err != nil {
		slog.Error("Renegotiate: Write error", "err", err.Error())
		return
	}
}

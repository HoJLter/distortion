package voice

import (
	"fmt"
	"log/slog"

	"github.com/coder/websocket"
	"github.com/pion/webrtc/v4"
)

type HandleSdpOfferParams struct {
	Rm              *RoomManager
	Offer           webrtc.SessionDescription
	WsSignalingConn *websocket.Conn
	API             *webrtc.API
	ChannelUID      string
	UserUID         string
}

func ServiceVoiceJoin(params *HandleSdpOfferParams) (*webrtc.SessionDescription, *Peer, error) {
	peer, err := params.API.NewPeerConnection(webrtc.Configuration{
		ICEServers: []webrtc.ICEServer{
			{
				URLs: []string{
					"stun:stun.cloudflare.com:3478",
					"stun:stun.l.google.com:19302",
				},
			},
		},
	})
	if err != nil {
		return nil, nil, fmt.Errorf("webrtc.NewPeerConnection error: %v", err)
	}
	success := false

	defer func() {
		if !success {
			peer.Close()
		}
	}()

	localTrack, err := webrtc.NewTrackLocalStaticRTP(
		webrtc.RTPCodecCapability{
			MimeType: webrtc.MimeTypeOpus,
		},
		params.UserUID,
		params.ChannelUID,
	)
	if err != nil {
		return nil, nil, fmt.Errorf("webrtc.NewTrackLocalStaticRTP error: %v", err)
	}

	peer.OnTrack(func(remoteTrack *webrtc.TrackRemote, receiver *webrtc.RTPReceiver) {
		var count int
		for {
			packet, _, err := remoteTrack.ReadRTP()
			if err != nil {
				slog.Warn("ReadRTP failed", "err", err)
				return
			}

			count++

			if count%100 == 0 {
				slog.Debug("RTP packets received",
					"user_uid", params.UserUID,
					"count", count,
				)
			}

			if err := localTrack.WriteRTP(packet); err != nil {
				slog.Warn("WriteRTP failed", "err", err)
			}
		}
	})

	if err := peer.SetRemoteDescription(params.Offer); err != nil {
		return nil, nil, fmt.Errorf("webrtc.SetRemoteDescription error: %v", err)
	}

	localSD, err := peer.CreateAnswer(&webrtc.AnswerOptions{
		ICETricklingSupported: false,
	})
	if err != nil {
		return nil, nil, fmt.Errorf("peer.CreateAnswer error: %v", err)
	}

	gathering := webrtc.GatheringCompletePromise(peer)

	if err := peer.SetLocalDescription(localSD); err != nil {
		return nil, nil, fmt.Errorf("peer.SetLocalDescription error: %v", err)
	}

	<-gathering

	answer := peer.LocalDescription()

	peer.OnICEConnectionStateChange(func(state webrtc.ICEConnectionState) {
		slog.Debug("ICE connection state changed",
			"user_uid", params.UserUID,
			"state", state.String(),
		)
	})

	peer.OnConnectionStateChange(func(state webrtc.PeerConnectionState) {
		slog.Debug("WebRTC connection state changed",
			"user_uid", params.UserUID,
			"state", state.String(),
		)
		switch state {
		case webrtc.PeerConnectionStateFailed:
			{
				slog.Warn("WebRTC peer connection failed", "userUID", params.UserUID)
			}
		case webrtc.PeerConnectionStateClosed:
			{
				slog.Warn("WebRTC peer connection closed", "userUID", params.UserUID)
			}
		}
	})

	success = true
	return answer, NewPeer(peer, localTrack, params.WsSignalingConn), nil
}

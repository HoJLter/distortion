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

func ServiceVoiceJoin(params *HandleSdpOfferParams) (*webrtc.SessionDescription, error) {
	peer, err := params.API.NewPeerConnection(webrtc.Configuration{})
	if err != nil {
		return nil, fmt.Errorf("webrtc.NewPeerConnection error: %v", err)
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
		return nil, fmt.Errorf("webrtc.NewTrackLocalStaticRTP error: %v", err)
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
		return nil, fmt.Errorf("webrtc.SetRemoteDescription error: %v", err)
	}

	localSD, err := peer.CreateAnswer(&webrtc.AnswerOptions{
		ICETricklingSupported: false,
	})
	if err != nil {
		return nil, fmt.Errorf("peer.CreateAnswer error: %v", err)
	}

	gathering := webrtc.GatheringCompletePromise(peer)

	if err := peer.SetLocalDescription(localSD); err != nil {
		return nil, fmt.Errorf("peer.SetLocalDescription error: %v", err)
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
		case webrtc.PeerConnectionStateConnected:
			{
				params.Rm.JoinRoom(params.ChannelUID, params.UserUID, NewPeer(peer, localTrack, params.WsSignalingConn))
			}
		case webrtc.PeerConnectionStateFailed:
			{
				slog.Warn("WebRTC peer connection failed", "userUID", params.UserUID)
			}
		case webrtc.PeerConnectionStateClosed:
			{
				slog.Warn("WebRTC peer connection closed", "userUID", params.UserUID)
			}
		default:
			{
				slog.Warn("WebRTC peer connection state is unknown", "userUID", params.UserUID)
			}
		}
	})

	success = true
	return answer, nil
}

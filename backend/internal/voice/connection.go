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
	ChannelUID      string
	UserUID         string
}

func HandleVoiceJoinOffer(params *HandleSdpOfferParams) (*webrtc.SessionDescription, error) {
	peer, err := webrtc.NewPeerConnection(webrtc.Configuration{})
	if err != nil {
		return nil, fmt.Errorf("webrtc.NewPeerConnection error: %v", err)
	}

	localTrack, err := webrtc.NewTrackLocalStaticRTP(
		webrtc.RTPCodecCapability{
			MimeType: webrtc.MimeTypeOpus,
		},
		params.UserUID,
		params.ChannelUID,
	)

	peer.OnTrack(func(remoteTrack *webrtc.TrackRemote, receiver *webrtc.RTPReceiver) {
		for {
			packet, _, err := remoteTrack.ReadRTP()
			if err != nil {
				slog.Warn("ReadRTP error: %v", err)
				continue
			}
			if err := localTrack.WriteRTP(packet); err != nil {
				slog.Warn("WriteRTP error: %v", err)
				continue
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

	peer.OnConnectionStateChange(func(state webrtc.PeerConnectionState) {
		switch state {
		case webrtc.PeerConnectionStateConnected:
			{
				slog.Debug("Websocket connection established", "peer", answer)
				params.Rm.JoinRoom(params.ChannelUID, params.UserUID, NewPeer(peer, localTrack, params.WsSignalingConn))
			}
		case webrtc.PeerConnectionStateFailed:
			{
				slog.Warn("Websocket connection failed", "peer", answer)
			}
		case webrtc.PeerConnectionStateClosed:
			{
				slog.Warn("Websocket connection closed", "peer", answer)
			}
		default:
			{
				slog.Warn("Websocket peer connection state is unknown", "peer", answer)
			}
		}
	})

	return answer, nil
}

package dto

import (
	"encoding/json"

	"github.com/pion/webrtc/v4"
)

const WSMessageTypeSDPOffer = "sdpOffer"

type WSVoiceJoinOfferDTO struct {
	ChannelUID string                    `json:"channel_uid"`
	SDP        webrtc.SessionDescription `json:"sdp"`
}

type WSVoiceSdpAnswerDTO struct {
	ChannelUID string                    `json:"channel_uid"`
	SDP        webrtc.SessionDescription `json:"sdp"`
}

type WSVoiceLeaveDTO struct {
	ChannelUID string `json:"channel_uid"`
}

type WSPostMessageDTO struct {
	ChannelUID string `json:"channel_uid"`
	UserUID    string `json:"user_uid"`
	Content    string `json:"content"`
}

type WSMessageDTO struct {
	Type    string          `json:"type"`
	Payload json.RawMessage `json:"payload"`
}

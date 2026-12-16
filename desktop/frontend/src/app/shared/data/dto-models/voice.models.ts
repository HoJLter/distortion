export interface VoiceJoinOfferDTO {
    channel_uid: string;
    sdp: RTCSessionDescriptionInit;
}

export interface VoiceSdpAnswerDTO {
    channel_uid: string;
    sdp: RTCSessionDescriptionInit;
}

export interface VoiceLeaveDTO {
    channel_uid: string;
}

export interface VoiceSdpDTO {
    type: 'offer' | 'answer';
    sdp: string;
}

export interface VoiceStateDTO {
    channel_uid: string;
    state: string;
}

package dto

import "server/internal/repository"

type CreateChannelRequest struct {
	ChannelName string                 `json:"channel_name"`
	Type        repository.ChannelType `json:"type"`
}

type CreateChannelResponse struct {
	ChannelUID  string                 `json:"channel_uid"`
	ChannelName string                 `json:"channel_name"`
	Type        repository.ChannelType `json:"type"`
}

type GetChannelResponse struct {
	ChannelUID  string                 `json:"channel_uid"`
	ChannelName string                 `json:"channel_name"`
	Type        repository.ChannelType `json:"type"`
}

type RenameChannelRequest struct {
	ChannelName string `json:"channel_name"`
}

func RecordToChannelDTO(channel repository.ChannelRecord) GetChannelResponse {
	return GetChannelResponse{
		ChannelUID:  channel.UID,
		ChannelName: channel.Name,
		Type:        channel.Type,
	}
}

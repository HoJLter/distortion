package dto

type ServerSettingsResponse struct {
	ServerName string `json:"server_name"`
}

type UpdateServerSettingsRequest struct {
	ServerName *string `json:"server_name"`
}

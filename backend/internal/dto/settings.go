package dto

type ServerSettingsResponse struct {
	ServerName  string   `json:"server_name"`
	StunEnabled bool     `json:"stun_enabled"`
	StunURLs    []string `json:"stun_urls"`
}

type UpdateServerSettingsRequest struct {
	ServerName  *string   `json:"server_name"`
	StunEnabled *bool     `json:"stun_enabled"`
	StunURLs    *[]string `json:"stun_urls"`
}

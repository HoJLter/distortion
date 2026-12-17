package routes

import (
	"testing"

	"server/internal/dto"
	"server/internal/repository"
)

func TestStunURLs(t *testing.T) {
	for _, url := range []string{"stun:stun.example.org", "stun:192.0.2.1:3478", "stun:[2001:db8::1]:65535"} {
		if !validStunURL(url) {
			t.Errorf("rejected %q", url)
		}
	}
	for _, url := range []string{"", "turn:example.org", "https://example.org", "stun:", "stun:user@host", "stun:a..b", "stun:999.0.0.1", "stun:[123]", "stun:host:0", "stun:host:65536", "stun:host/path", "stun:host?transport=tcp"} {
		if validStunURL(url) {
			t.Errorf("accepted %q", url)
		}
	}
}

func TestPatchSettings(t *testing.T) {
	var s repository.ServerSettings
	enabled := true
	urls := []string{"stun:one.example.org", "stun:two.example.org"}
	if err := applySettings(&s, dto.UpdateServerSettingsRequest{StunURLs: &urls, StunEnabled: &enabled}); err != nil {
		t.Fatal(err)
	}
	name := " updated "
	if err := applySettings(&s, dto.UpdateServerSettingsRequest{ServerName: &name}); err != nil || !s.StunEnabled || s.ServerName != "updated" {
		t.Fatal("rename changed STUN or failed")
	}
	enabled = false
	if err := applySettings(&s, dto.UpdateServerSettingsRequest{StunEnabled: &enabled}); err != nil || s.StunEnabled || len(s.StunURLs) != 2 {
		t.Fatal("disable must preserve URLs")
	}
	enabled = true
	empty := []string{}
	if err := applySettings(&s, dto.UpdateServerSettingsRequest{StunEnabled: &enabled, StunURLs: &empty}); err == nil {
		t.Fatal("enabled without URLs")
	}
}

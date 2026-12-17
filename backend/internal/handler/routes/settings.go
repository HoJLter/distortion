package routes

import (
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"
	"net/netip"
	"regexp"
	"server/internal/dto"
	"server/internal/repository"
	"strconv"
	"strings"

	"github.com/go-chi/chi"
)

func (h Handler) getSettings(w http.ResponseWriter, r *http.Request) {
	settings, err := h.settings.GetSettings(r.Context())
	if err != nil {
		slog.Error("Error while getting settings", "err", err)
		http.Error(w, "Internal server error", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("Content-Type", "application/json")

	json.NewEncoder(w).Encode(dto.ServerSettingsResponse{
		ServerName:  settings.ServerName,
		StunEnabled: settings.StunEnabled,
		StunURLs:    settings.StunURLs,
	})
}

func (h Handler) updateSettings(w http.ResponseWriter, r *http.Request) {
	var req dto.UpdateServerSettingsRequest

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid JSON", http.StatusBadRequest)
		return
	}

	err := h.settings.UpdateSettings(r.Context(), func(s *repository.ServerSettings) error {
		return applySettings(s, req)
	})
	if errors.Is(err, errInvalidSettings) {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}
	if err != nil {
		slog.Error("Error while updating settings", "err", err)
		http.Error(w, "Internal server error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func SetupSettingsRouter(r chi.Router, h *Handler) {
	settingsRouter := chi.NewRouter()

	settingsRouter.Group(func(sub chi.Router) {
		sub.Use(
			h.AuthMiddleware,
			h.AccessMiddleware(repository.AdminRole, repository.UserRole),
		)

		sub.Get("/", h.getSettings)
	})

	settingsRouter.Group(func(sub chi.Router) {
		sub.Use(
			h.AuthMiddleware,
			h.AccessMiddleware(repository.AdminRole),
		)

		sub.Patch("/", h.updateSettings)
	})

	r.Mount("/settings", settingsRouter)
}

var errInvalidSettings = errors.New("invalid settings")
var stunURL = regexp.MustCompile(`^stun:(\[[0-9a-fA-F:.]+\]|[a-zA-Z0-9.-]+)(?::([0-9]{1,5}))?$`)
var dnsLabel = regexp.MustCompile(`^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$`)

func validStunURL(raw string) bool {
	parts := stunURL.FindStringSubmatch(raw)
	if parts == nil {
		return false
	}
	if parts[2] != "" {
		port, err := strconv.ParseUint(parts[2], 10, 16)
		if err != nil || port == 0 {
			return false
		}
	}
	host := parts[1]
	if host[0] == '[' {
		ip, err := netip.ParseAddr(host[1 : len(host)-1])
		return err == nil && ip.Is6()
	}
	if len(host) > 253 {
		return false
	}
	if strings.Trim(host, "0123456789.") == "" {
		ip, err := netip.ParseAddr(host)
		return err == nil && ip.Is4()
	}
	for _, label := range strings.Split(host, ".") {
		if !dnsLabel.MatchString(label) {
			return false
		}
	}
	return true
}

func applySettings(s *repository.ServerSettings, req dto.UpdateServerSettingsRequest) error {
	if req.ServerName == nil && req.StunEnabled == nil && req.StunURLs == nil {
		return errInvalidSettings
	}
	if req.ServerName != nil {
		s.ServerName = strings.TrimSpace(*req.ServerName)
		if s.ServerName == "" {
			return errInvalidSettings
		}
	}
	if req.StunEnabled != nil {
		s.StunEnabled = *req.StunEnabled
	}
	if req.StunURLs != nil {
		s.StunURLs = *req.StunURLs
		for i, url := range s.StunURLs {
			url = strings.TrimSpace(url)
			if !validStunURL(url) {
				return errInvalidSettings
			}
			s.StunURLs[i] = url
		}
	}
	if s.StunEnabled && len(s.StunURLs) == 0 {
		return errInvalidSettings
	}
	return nil
}

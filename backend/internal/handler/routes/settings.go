package routes

import (
	"encoding/json"
	"log/slog"
	"net/http"
	"server/internal/dto"
	"server/internal/repository"
	"strings"

	"github.com/go-chi/chi"
)

func (h Handler) getSettings(w http.ResponseWriter, r *http.Request) {
	name, err := h.settings.GetServerName(r.Context())
	if err != nil {
		slog.Error("Error while getting settings", "err", err)
		http.Error(w, "Internal server error", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")

	json.NewEncoder(w).Encode(dto.ServerSettingsResponse{
		ServerName: name,
	})
}

func (h Handler) updateSettings(w http.ResponseWriter, r *http.Request) {
	var req dto.UpdateServerSettingsRequest

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid JSON", http.StatusBadRequest)
		return
	}

	if req.ServerName == nil {
		http.Error(w, "No settings provided", http.StatusBadRequest)
		return
	}

	name := strings.TrimSpace(*req.ServerName)

	if name == "" {
		http.Error(w, "Server name cannot be empty", http.StatusBadRequest)
		return
	}

	if err := h.settings.UpdateServerName(r.Context(), name); err != nil {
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

package routes

import (
	"log/slog"
	"net/http"

	"github.com/go-chi/chi"
)

func (h Handler) banUser(w http.ResponseWriter, r *http.Request) {
	uid := chi.URLParam(r, "uid")

	if uid == "" {
		http.Error(w, "User UID is required", http.StatusBadRequest)
		return
	}

	if err := h.users.Ban(r.Context(), uid); err != nil {
		slog.Error("Ban user failed", "err", err)
		http.Error(w, "DB request failed", http.StatusInternalServerError)
		return
	}

	if err := h.redis.DeleteSession(r.Context(), uid); err != nil {
		slog.Error("Session delete failed", "err", err)
		http.Error(w, "redis request failed", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func (h Handler) pardonUser(w http.ResponseWriter, r *http.Request) {
	uid := chi.URLParam(r, "uid")

	if err := h.users.Pardon(r.Context(), uid); err != nil {
		slog.Error("Pardon user failed", "err", err)
		http.Error(w, "DB request failed", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func RegisterPrivUsersRoutes(r chi.Router, h *Handler) {
	r.Post("/{uid}/ban", h.banUser)
	r.Delete("/{uid}/ban", h.pardonUser)
}

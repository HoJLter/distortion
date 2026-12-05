package routes

import (
	"encoding/json"
	"log/slog"
	"net/http"
	"server/internal/dto"
	"server/internal/repository"

	"github.com/go-chi/chi"
)

func (h Handler) getUsers(w http.ResponseWriter, r *http.Request) {
	usersRecords, err := h.users.GetAll(r.Context())
	if err != nil {
		slog.Error("Error while db request", "err", err)
		http.Error(w, "Db request error", http.StatusInternalServerError)
		return
	}
	var users []dto.GetUserResponse
	for _, record := range usersRecords {
		users = append(users, dto.RecordToUserResponse(record))
	}

	if err = json.NewEncoder(w).Encode(users); err != nil {
		slog.Error("Error while writing request", "err", err)
		http.Error(w, "Error while writing request", http.StatusInternalServerError)
		return
	}
}

func RegisterUsersRoutes(r chi.Router, h *Handler) {
	r.Get("/", h.getUsers)
}

func SetupUsersRouter(r chi.Router, h *Handler) {
	usersRouter := chi.NewRouter()

	usersRouter.Group(func(sub chi.Router) {
		sub.Use(h.AccessMiddleware(repository.UserRole, repository.AdminRole))
		RegisterUsersRoutes(sub, h)
	})

	usersRouter.Group(func(sub chi.Router) {
		sub.Use(h.AccessMiddleware(repository.AdminRole))
		RegisterPrivUsersRoutes(sub, h)
	})

	r.Mount("/users", usersRouter)
}

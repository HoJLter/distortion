package routes

import (
	"encoding/json"
	"log/slog"
	"net/http"
	"server/internal/dto"
	"server/internal/repository"

	"github.com/go-chi/chi"
	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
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

func (h Handler) createUser(w http.ResponseWriter, r *http.Request) {
	var requestData dto.CreateUserRequest

	if err := json.NewDecoder(r.Body).Decode(&requestData); err != nil {
		slog.Error("Invalid format", "err", err)
		http.Error(w, "Invalid format", http.StatusBadRequest)
		return
	}

	if requestData.Username == "" || requestData.Password == "" {
		http.Error(w, "Username and password are required", http.StatusBadRequest)
		return
	}

	passwordHash, err := bcrypt.GenerateFromPassword(
		[]byte(requestData.Password),
		bcrypt.DefaultCost,
	)
	if err != nil {
		slog.Error("Password hashing failed", "err", err)
		http.Error(w, "Internal server error", http.StatusInternalServerError)
		return
	}

	users, err := h.users.GetAll(r.Context())
	if err != nil {
		slog.Error("GetAll error", err)
		http.Error(w, "Internal server error", http.StatusInternalServerError)
		return
	}
	var role string
	if len(users) == 0 {
		role = repository.AdminRole
	} else {
		role = repository.UserRole
	}

	record := repository.UserRecord{
		UserUID:      uuid.NewString(),
		Username:     requestData.Username,
		AvatarPath:   requestData.AvatarPath,
		PasswordHash: string(passwordHash),
		Role:         role,
	}

	if err := h.users.Create(r.Context(), record); err != nil {
		slog.Error("Db request error", "err", err)
		http.Error(w, "Db request error", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusCreated)
}

func RegisterUsersRoutes(r chi.Router, h *Handler) {
	r.Get("/", h.getUsers)
	r.Post("/", h.createUser)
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

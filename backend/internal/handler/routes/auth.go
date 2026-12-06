package routes

import (
	"context"
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"
	"server/internal/dto"
	"server/internal/repository"
	"slices"

	"github.com/go-chi/chi"
	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
)

func (h Handler) logout(w http.ResponseWriter, r *http.Request) {
	cookie, err := r.Cookie("session_uid")
	if err != nil {
		slog.Error("Error while cookie read", "err", err)
		w.WriteHeader(http.StatusInternalServerError)
		return
	}
	if err := h.redis.DeleteSession(r.Context(), cookie.Value); err != nil {
		slog.Error("Error while session delete", "err", err)
		w.WriteHeader(http.StatusInternalServerError)
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:   "session_uid",
		Value:  "",
		MaxAge: -1,
	})
}

func (h Handler) register(w http.ResponseWriter, r *http.Request) {
	var rData dto.RegisterRequest
	if err := json.NewDecoder(r.Body).Decode(&rData); err != nil {
		slog.Error("error while decoding request")
		w.WriteHeader(http.StatusBadRequest)
		return
	}

	slog.Debug("registering new user", "username", rData.Username)

	bytes, err := bcrypt.GenerateFromPassword([]byte(rData.Password), bcrypt.DefaultCost)
	if err != nil {
		slog.Error("error while crypto")
		w.WriteHeader(http.StatusInternalServerError)
		return
	}

	userUID := uuid.NewString()

	usersCount, err := h.users.GetUserCount(r.Context())
	if err != nil {
		slog.Error("error while getting user count")
		w.WriteHeader(http.StatusInternalServerError)
		return
	}

	var role string
	if usersCount == 0 {
		role = repository.AdminRole
	} else {
		role = repository.UserRole
	}

	userRecord := repository.UserRecord{
		UserUID:      userUID,
		Username:     rData.Username,
		AvatarPath:   nil,
		IsBanned:     false,
		PasswordHash: string(bytes),
		Role:         role,
	}
	err = h.users.Create(r.Context(), userRecord)
	if err != nil {
		slog.Error("error while create user", "err", err)
		w.WriteHeader(http.StatusInternalServerError)
		return
	}

	sessionUID, err := h.redis.CreateSession(r.Context(), userUID)
	if err != nil {
		slog.Error("error while create session", "err", err)
		w.WriteHeader(http.StatusInternalServerError)
		return
	}

	cookie := http.Cookie{
		Name:     "session_uid",
		Value:    sessionUID,
		MaxAge:   0,
		HttpOnly: true,
		Path:     "/",
	}
	http.SetCookie(w, &cookie)
}

func (h Handler) login(w http.ResponseWriter, r *http.Request) {
	var rData dto.LoginRequest
	if err := json.NewDecoder(r.Body).Decode(&rData); err != nil {
		slog.Error("error while decoding request")
		w.WriteHeader(http.StatusBadRequest)
		return
	}
	slog.Debug("log in for user", "username", rData.Username)

	user, err := h.users.GetByUsername(r.Context(), rData.Username)
	if err != nil {
		slog.Error("error while db req", "err", err)
		w.WriteHeader(http.StatusInternalServerError)
		return
	}
	if user == nil {
		slog.Error("user not found", "err", err)
		w.WriteHeader(http.StatusUnauthorized)
		return
	}
	if user.IsBanned {
		slog.Error("banned user was tried to log in", "username", rData.Username)
		w.WriteHeader(http.StatusForbidden)
		return
	}

	err = bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(rData.Password))
	if err != nil {
		slog.Error("invalid password", "err", err)
		w.WriteHeader(http.StatusUnauthorized)
		return
	}

	sessionUID, err := h.redis.CreateSession(r.Context(), user.UserUID)
	if err != nil {
		slog.Error("error while create session", "err", err)
		w.WriteHeader(http.StatusInternalServerError)
		return
	}

	cookie := http.Cookie{
		Name:     "session_uid",
		Value:    sessionUID,
		MaxAge:   0,
		HttpOnly: true,
		Path:     "/",
	}
	http.SetCookie(w, &cookie)
}

func (h Handler) me(w http.ResponseWriter, r *http.Request) {
	userUID, ok := (r.Context().Value("user_uid")).(string)
	if !ok {
		slog.Error("user uid getting error")
		w.WriteHeader(http.StatusInternalServerError)
		return
	}

	user, err := h.users.GetByUID(r.Context(), userUID)
	if err != nil {
		slog.Error("user role getting error")
		w.WriteHeader(http.StatusInternalServerError)
		return
	}

	response := dto.GetUserResponse{
		UserUID:    user.UserUID,
		Username:   user.Username,
		AvatarPath: user.AvatarPath,
		IsBanned:   user.IsBanned,
		Role:       user.Role,
	}
	if err = json.NewEncoder(w).Encode(response); err != nil {
		slog.Error("response writing error")
		w.WriteHeader(http.StatusInternalServerError)
		return
	}
}

func (h Handler) grafanaAuth(w http.ResponseWriter, r *http.Request) {
	sessionUID, err := r.Cookie("session_uid")
	if err != nil {
		slog.Error("error while getting session uid")
		w.WriteHeader(http.StatusUnauthorized)
		return
	}
	userUID, err := h.redis.GetUserUidBySession(r.Context(), sessionUID.Value)
	if err != nil {
		slog.Error("error while getting user uid")
		w.WriteHeader(http.StatusInternalServerError)
		return
	}
	user, err := h.users.GetByUID(r.Context(), userUID)
	if err != nil {
		slog.Error("error while getting user")
		w.WriteHeader(http.StatusInternalServerError)
		return
	}

	if user.Role == repository.AdminRole {
		w.Header().Set("X-AUTH-USER", user.Username)
		w.WriteHeader(http.StatusOK)
	} else {
		slog.Warn("user forbidden", "role", user.Role)
		w.WriteHeader(http.StatusForbidden)
	}
}

func (h Handler) AccessMiddleware(allowedRoles ...string) func(http.Handler) http.Handler {
	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			userUID, ok := (r.Context().Value("user_uid")).(string)
			if !ok {
				slog.Error("context error")
				w.WriteHeader(http.StatusInternalServerError)
				return
			}

			role, err := h.users.GetRole(r.Context(), userUID)
			if err != nil {
				slog.Error("role get error", "err", err)
				w.WriteHeader(http.StatusInternalServerError)
				return
			}

			if slices.Contains(allowedRoles, role) {
				next.ServeHTTP(w, r)
			} else {
				w.WriteHeader(http.StatusForbidden)
			}
		})
	}
}

func (h Handler) AuthMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		cookie, err := r.Cookie("session_uid")
		if err != nil {
			if errors.Is(err, http.ErrNoCookie) {
				slog.Debug("Unauthorized")
				w.WriteHeader(http.StatusUnauthorized)
				return
			}
			slog.Error("Cookie reading error", "err", err)
			w.WriteHeader(http.StatusInternalServerError)
			return
		}

		userUID, err := h.redis.GetUserUidBySession(r.Context(), cookie.Value)
		if err != nil {
			slog.Error("error while getting userUID by session", "err", err)
			w.WriteHeader(http.StatusInternalServerError)
			return
		}

		ctx := context.WithValue(r.Context(), "user_uid", userUID)

		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

func SetupAuthRouter(r chi.Router, h *Handler) {
	authRouter := chi.NewRouter()

	authRouter.Group(func(sub chi.Router) {
		sub.Use(
			h.AuthMiddleware,
			h.AccessMiddleware(repository.AdminRole, repository.UserRole),
		)

		sub.Post("/logout", h.logout)
		sub.Get("/me", h.me)
	})

	authRouter.Group(func(sub chi.Router) {
		sub.Use(
			h.AuthMiddleware,
			h.AccessMiddleware(repository.AdminRole),
		)

		sub.Get("/grafana", h.grafanaAuth)
	})

	authRouter.Group(func(sub chi.Router) {
		sub.Post("/register", h.register)
		sub.Post("/login", h.login)
	})

	r.Mount("/auth", authRouter)
}

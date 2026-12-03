package routes

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"server/internal/repository"
	"slices"

	"github.com/go-chi/chi"
)

func (h Handler) logout(w http.ResponseWriter, r *http.Request) {

}

func (h Handler) register(w http.ResponseWriter, r *http.Request) {

}

func (h Handler) login(w http.ResponseWriter, r *http.Request) {

}

func (h Handler) me(w http.ResponseWriter, r *http.Request) {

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
			slog.Error("error while getting user session", "err", err)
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
		sub.Post("/register", h.register)
		sub.Post("/login", h.login)
	})

	r.Mount("/auth", authRouter)
}

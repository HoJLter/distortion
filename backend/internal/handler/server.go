package handler

import (
	"log/slog"
	"net/http"
	"server/internal/config"
	"server/internal/handler/routes"
	"strconv"

	"github.com/go-chi/chi"
	"github.com/go-chi/cors"
)

func SlogLoggingMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(writer http.ResponseWriter, request *http.Request) {
		slog.Debug("HTTP request achieved",
			"method", request.Method,
			"url", request.URL.Path)

		next.ServeHTTP(writer, request)
	})
}

func RunServer(cfg config.ServerConfig, h *routes.Handler) error {
	rootRouter := chi.NewRouter()

	rootRouter.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{"http://localhost:4200", "ordox://app"},
		AllowedMethods:   []string{"GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"},
		AllowedHeaders:   []string{"Accept", "Content-Type", "Authorization"},
		AllowCredentials: true,
		MaxAge:           300,
	}))

	rootRouter.Use(SlogLoggingMiddleware)

	apiRouter := chi.NewRouter()

	apiRouter.Group(func(sub chi.Router) {
		sub.Use(h.AuthMiddleware)
		routes.SetupChannelsRouter(sub, h)
		routes.SetupWsRouter(sub, h)
		routes.SetupUsersRouter(sub, h)
		routes.SetupSettingsRouter(sub, h)
		routes.SetupVoiceRouter(sub, h)
	})
	routes.SetupAuthRouter(apiRouter, h)

	rootRouter.Mount("/api", apiRouter)

	addressToListen := ":" + strconv.Itoa(cfg.Port)
	slog.Debug("Address to listen is set", "address", addressToListen)
	err := http.ListenAndServe(addressToListen, rootRouter)
	if err != nil {
		slog.Error("Server starting error", "err", err)
		return err
	}
	return nil
}

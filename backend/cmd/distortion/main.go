package main

import (
	"log"
	"log/slog"
	"server/internal/config"
	"server/internal/handler"
	"server/internal/handler/routes"
	"server/internal/logging"
	"server/internal/repository"
	"server/internal/voice"
)

func main() {
	// config setup
	cfg := config.LoadConfig()
	log.Println("Configs successfully loaded")

	// logging setup
	err := logging.ConfigureLogger(cfg.Logger)
	if err != nil {
		log.Println("Error while configuring logger")
		return
	}
	slog.Debug("Logger successfully configured")

	// repository startup
	db, err := repository.SetupDatabase(cfg.Database)
	if err != nil {
		return
	}
	defer db.Close()
	slog.Debug("Repository setup success")

	api, err := voice.NewWebRTCAPI(cfg.WebRTC)
	if err != nil {
		slog.Error("Voice API setup failed", "err", err)
		return
	}
	slog.Debug("Voice API setup success")

	// redis startup
	rdb, err := repository.SetupRedis(cfg.Redis)
	if err != nil {
		return
	}
	defer rdb.Close()
	slog.Debug("Redis setup success")

	// server start
	h := routes.NewHandler(db, rdb, api)
	err = handler.RunServer(cfg.Server, h)
	if err != nil {
		return
	}
}

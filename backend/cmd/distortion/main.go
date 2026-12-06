package main

import (
	"log"
	"log/slog"
	"server/internal/config"
	"server/internal/handler"
	"server/internal/handler/routes"
	"server/internal/logging"
	"server/internal/metrics"
	"server/internal/repository"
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

	// redis startup
	rdb, err := repository.SetupRedis(cfg.Redis)
	if err != nil {
		return
	}
	defer rdb.Close()
	slog.Debug("Redis setup success")

	// metrics startup
	metrics.SetupMetrics()
	slog.Debug("Setting up metrics")

	// server start
	h := routes.NewHandler(db, rdb)
	err = handler.RunServer(cfg.Server, h)
	if err != nil {
		return
	}
}

package repository

import (
	"context"
	"fmt"
	"log/slog"
	"server/internal/config"
	"strconv"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/redis/go-redis/v9"
)

func SetupDatabase(cfg config.DatabaseConfig) (*pgxpool.Pool, error) {
	ctx := context.Background()

	url := fmt.Sprintf(
		"postgres://%s:%s@%s:%d/%s",
		cfg.User,
		cfg.Password,
		cfg.Host,
		cfg.Port,
		cfg.Name,
	)

	db, err := pgxpool.New(ctx, url)
	if err != nil {
		slog.Error("Error while db init", "err", err)
		return nil, err
	}

	if err := db.Ping(ctx); err != nil {
		slog.Error("Error while db ping", "err", err)
		return nil, err
	}

	return db, nil
}

func SetupRedis(cfg config.RedisConfig) (*redis.Client, error) {
	rdb := redis.NewClient(&redis.Options{
		Addr: "localhost:" + strconv.Itoa(cfg.Port),
	})

	status := rdb.Ping(context.Background())
	if status.Err() != nil {
		return nil, status.Err()
	}

	return rdb, nil
}

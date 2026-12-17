package repository

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"log/slog"
	"time"

	"github.com/redis/go-redis/v9"
)

type RedisRepository struct {
	rdb *redis.Client
}

func NewRedisRepository(rdb *redis.Client) *RedisRepository {
	return &RedisRepository{rdb: rdb}
}

func (r RedisRepository) CreateSession(ctx context.Context, userUID string) (string, error) {
	b := make([]byte, 32)
	_, err := rand.Read(b)
	sessionUID := hex.EncodeToString(b)
	if err != nil {
		return "", fmt.Errorf("error while generating random bytes: %w", err)
	}

	err = r.rdb.Set(ctx, "session:"+sessionUID, userUID, 30*24*time.Hour).Err()
	if err != nil {
		return "", fmt.Errorf("error while set: %w", err)
	}
	slog.Debug("new session has been created", "userUID", userUID, "sessionUID", sessionUID)
	return sessionUID, nil
}

func (r RedisRepository) GetUserUidBySession(ctx context.Context, sessionUID string) (string, error) {
	result, err := r.rdb.Get(ctx, "session:"+sessionUID).Result()
	if err != nil {
		return "", fmt.Errorf("error while get for %s: %w", sessionUID, err)
	}
	return result, nil
}

func (r RedisRepository) DeleteSession(ctx context.Context, sessionUID string) error {
	err := r.rdb.Del(ctx, "session:"+sessionUID).Err()
	if err != nil {
		return fmt.Errorf("error while del: %w", err)
	}
	slog.Debug("session has been deleted", "session_uid", sessionUID)
	return nil
}

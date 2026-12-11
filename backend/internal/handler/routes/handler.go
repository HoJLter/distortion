package routes

import (
	"server/internal/repository"
	"server/internal/voice"
	"server/internal/ws"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/redis/go-redis/v9"
)

type Handler struct {
	channels *repository.ChannelRepository
	rm       *voice.RoomManager
	users    *repository.UserRepository
	messages *repository.MessageRepository
	settings *repository.SettingsRepository
	redis    *repository.RedisRepository
	hub      *ws.Hub
}

func NewHandler(pool *pgxpool.Pool, rdb *redis.Client) *Handler {
	return &Handler{
		channels: repository.NewChannelRepository(pool),
		rm:       voice.NewRoomManager(),
		users:    repository.NewUserRepository(pool),
		messages: repository.NewMessageRepository(pool),
		settings: repository.NewSettingsRepository(pool),
		redis:    repository.NewRedisRepository(rdb),
		hub:      ws.NewHub(),
	}
}

package routes

import (
	"server/internal/repository"
	"server/internal/voice"
	"server/internal/ws"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/pion/webrtc/v4"
	"github.com/redis/go-redis/v9"
)

type Handler struct {
	channels  *repository.ChannelRepository
	rm        *voice.RoomManager
	webrtcAPI *webrtc.API
	users     *repository.UserRepository
	messages  *repository.MessageRepository
	settings  *repository.SettingsRepository
	redis     *repository.RedisRepository
	hub       *ws.Hub
}

func NewHandler(pool *pgxpool.Pool, rdb *redis.Client, api *webrtc.API) *Handler {
	return &Handler{
		webrtcAPI: api,
		rm:        voice.NewRoomManager(),
		channels:  repository.NewChannelRepository(pool),
		users:     repository.NewUserRepository(pool),
		messages:  repository.NewMessageRepository(pool),
		settings:  repository.NewSettingsRepository(pool),
		redis:     repository.NewRedisRepository(rdb),
		hub:       ws.NewHub(),
	}
}

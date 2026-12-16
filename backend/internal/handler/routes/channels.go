package routes

import (
	"encoding/json"
	"log/slog"
	"net/http"
	"server/internal/dto"
	"server/internal/repository"
	"strconv"
	"strings"

	"github.com/go-chi/chi"
	"github.com/google/uuid"
)

/*
* ТЕКСТОВЫЕ КАНАЛЫ
* GET  /api/channels/{channel_uid}/messages - получить сообщения
* POST /api/channels/{channel_uid}/messages - отправить сообщение
* POST /api/channels/ - добавить канал
* DELETE /api/channels/{channel_uid} - удалить канал
 */

// HANDLERS

func (h Handler) getMessages(w http.ResponseWriter, r *http.Request) {
	channelUID := chi.URLParam(r, "channel_uid")
	offset, err := strconv.Atoi(r.URL.Query().Get("offset"))
	limit, err := strconv.Atoi(r.URL.Query().Get("limit"))
	if err != nil {
		slog.Error("getMessages() query params failed to fetch", "err", err, "channelUID", channelUID)
		http.Error(w, err.Error(), http.StatusBadRequest)
	}

	messagesRecords, err := h.messages.GetForChannel(r.Context(), channelUID, offset, limit)
	if err != nil {
		slog.Error("getMessages() error", "err", err, "channelUID", channelUID)
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	var messages []dto.MessageDTO
	for _, record := range messagesRecords {
		messages = append(messages, dto.RecordToMessageDTO(record))
	}

	w.Header().Set("Content-Type", "appcilation/json")

	w.WriteHeader(http.StatusOK)
	if err := json.NewEncoder(w).Encode(messages); err != nil {
		slog.Error("getMessages() encoding error")
	}
}

func (h Handler) createChannel(w http.ResponseWriter, r *http.Request) {
	var data dto.CreateChannelRequest

	if err := json.NewDecoder(r.Body).Decode(&data); err != nil {
		slog.Error("Failed to decode JSON", "err", err)
		http.Error(w, "Invalid JSON", http.StatusBadRequest)
		return
	}

	if strings.TrimSpace(data.ChannelName) == "" {
		http.Error(w, "Channel name is required", http.StatusBadRequest)
		return
	}

	if data.Type != repository.TextChannelType &&
		data.Type != repository.VoiceChannelType {
		http.Error(w, "Invalid channel type", http.StatusBadRequest)
		return
	}

	params := repository.CreateChannelParams{
		UID:  uuid.NewString(),
		Name: data.ChannelName,
		Type: data.Type,
	}

	if err := h.channels.Create(r.Context(), params); err != nil {
		slog.Error("Create channel failed", "err", err)
		http.Error(w, "DB request failed", http.StatusInternalServerError)
		return
	}

	response := dto.CreateChannelResponse{
		ChannelUID:  params.UID,
		ChannelName: params.Name,
		Type:        params.Type,
	}

	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusCreated)

	if err := json.NewEncoder(w).Encode(response); err != nil {
		slog.Error("Encode channel failed", "err", err)
	}
}

func (h Handler) renameChannel(w http.ResponseWriter, r *http.Request) {
	channelUID := chi.URLParam(r, "channel_uid")

	var data dto.RenameChannelRequest

	if err := json.NewDecoder(r.Body).Decode(&data); err != nil {
		http.Error(w, "Invalid JSON", http.StatusBadRequest)
		return
	}

	if strings.TrimSpace(data.ChannelName) == "" {
		http.Error(w, "Channel name is required", http.StatusBadRequest)
		return
	}

	if err := h.channels.Rename(
		r.Context(),
		channelUID,
		data.ChannelName,
	); err != nil {
		slog.Error("Rename channel failed", "err", err)
		http.Error(w, "Rename channel failed", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func (h Handler) getChannels(w http.ResponseWriter, r *http.Request) {
	channelsRecords, err := h.channels.GetAll(r.Context())
	if err != nil {
		http.Error(w, "DB request failed", http.StatusInternalServerError)
		slog.Error("Error while db request", "err", err)
		return
	}

	var channels []dto.GetChannelResponse
	for _, record := range channelsRecords {
		channels = append(channels, dto.RecordToChannelDTO(record))
	}

	w.Header().Set("Content-Type", "application/json")

	if err := json.NewEncoder(w).Encode(channels); err != nil {
		http.Error(w, "Error while writing request", http.StatusInternalServerError)
		slog.Error("Error while writing request")
		return
	}
}

func (h Handler) deleteChannel(w http.ResponseWriter, r *http.Request) {
	channel_uid := chi.URLParam(r, "channel_uid")

	if err := h.channels.Delete(r.Context(), channel_uid); err != nil {
		http.Error(w, "DB request failed", http.StatusInternalServerError)
		slog.Error("Error while db request", "err", err)
		return
	}
}

func SetupChannelsRouter(parentRouter chi.Router, h *Handler) {
	channelsRouter := chi.NewRouter()
	parentRouter.Mount("/channels", channelsRouter)

	channelsRouter.Get("/", h.getChannels)
	channelsRouter.Get("/{channel_uid}/messages", h.getMessages)

	channelsRouter.Group(func(admin chi.Router) {
		admin.Use(h.AccessMiddleware(repository.AdminRole))
		admin.Post("/", h.createChannel)
		admin.Patch("/{channel_uid}", h.renameChannel)
		admin.Delete("/{channel_uid}", h.deleteChannel)
	})
}

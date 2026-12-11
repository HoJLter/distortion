package voice

import (
	"log/slog"
	"sync"
)

type RoomManager struct {
	mu    sync.RWMutex
	rooms map[string]*Room
}

func NewRoomManager() *RoomManager {
	return &RoomManager{
		rooms: make(map[string]*Room),
	}
}

func (rm *RoomManager) JoinRoom(channelUID, userUID string, peer *Peer) bool {
	rm.mu.Lock()

	room, exists := rm.rooms[channelUID]
	if !exists {
		room = NewRoom()
		rm.rooms[channelUID] = room
	}

	rm.mu.Unlock()

	return room.addPeer(userUID, peer)
}

func (rm *RoomManager) LeaveRoom(channelUID string, userUID string) {
	rm.mu.RLock()
	room, ok := rm.rooms[channelUID]
	rm.mu.RUnlock()
	if !ok {
		slog.Error("RoomManager LeaveRoom: room does not exist", "channelUID", channelUID)
		return
	}
	room.removePeer(userUID)
}

func (rm *RoomManager) GetPeer(channelUID, userUID string) *Peer {
	rm.mu.RLock()
	room := rm.rooms[channelUID]
	rm.mu.RUnlock()
	if room == nil {
		return nil
	}

	room.mu.RLock()
	defer room.mu.RUnlock()
	return room.peers[userUID]
}

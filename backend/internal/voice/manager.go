package voice

import "log/slog"

type RoomManager struct {
	rooms map[string]*Room
}

func NewRoomManager() *RoomManager {
	return &RoomManager{}
}

func (rm RoomManager) CreateRoom(channelUID string) {
	rm.rooms[channelUID] = &Room{}
}

func (rm RoomManager) JoinRoom(channelUID string, userUID string, peer *Peer) {
	room, ok := rm.rooms[channelUID]
	if !ok {
		slog.Error("RoomManager JoinRoom: room does not exist", "channelUID", channelUID)
		return
	}
	room.addPeer(userUID, peer)
}

func (rm RoomManager) LeaveRoom(channelUID string, userUID string) {
	room, ok := rm.rooms[channelUID]
	if !ok {
		slog.Error("RoomManager LeaveRoom: room does not exist", "channelUID", channelUID)
		return
	}
	room.removePeer(userUID)
}

func (rm RoomManager) GetPeer(channelUID string, userUID string) *Peer {
	room, ok := rm.rooms[channelUID]
	if !ok {
		slog.Error("RoomManager GetPeer: room does not exist", "channelUID", channelUID)
		return nil
	}
	peer, ok := room.peers[userUID]
	if !ok {
		slog.Error("RoomManager GetPeer: peer does not exist", "channelUID", channelUID)
		return nil
	}

	return peer
}

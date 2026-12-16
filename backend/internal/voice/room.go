package voice

import (
	"log/slog"
	"sync"
)

type Room struct {
	mu    sync.RWMutex
	peers map[string]*Peer
}

func NewRoom() *Room {
	return &Room{
		peers: make(map[string]*Peer),
	}
}

func (r *Room) addPeer(newbieUID string, newbie *Peer) bool {
	slog.Debug("Room.addPeer called", "user_uid", newbieUID)
	r.mu.Lock()

	if _, exists := r.peers[newbieUID]; exists {
		r.mu.Unlock()
		slog.Warn("Peer already exists", "user_uid", newbieUID)
		return false
	}

	for peerUID, peer := range r.peers {
		newbieSender, err := peer.connection.AddTrack(newbie.voice.track)
		if err != nil {
			slog.Error("Error while adding track", "err", err.Error())
			continue
		}
		newbie.voice.senders[peerUID] = newbieSender
		slog.Debug("Track added", "from", newbieUID, "to", peerUID)

		peerSender, err := newbie.connection.AddTrack(peer.voice.track)
		if err != nil {
			slog.Error("Error while adding track", "err", err.Error())
			delete(newbie.voice.senders, peerUID)
			if err := peer.connection.RemoveTrack(newbieSender); err != nil {
				slog.Error("Error while removing track", "err", err.Error())
			}
			continue
		}
		slog.Debug("Track added", "from", peerUID, "to", newbieUID)

		peer.voice.senders[newbieUID] = peerSender
	}

	r.peers[newbieUID] = newbie

	shouldRenegotiate := len(r.peers) > 1

	r.mu.Unlock()

	if shouldRenegotiate {
		r.Renegotiate("")
	}

	return true
}

func (r *Room) removePeer(killingPeerUID string) {
	slog.Debug("Room.removePeer called", "user_uid", killingPeerUID)
	r.mu.Lock()

	peerToKill, ok := r.peers[killingPeerUID]
	if !ok {
		r.mu.Unlock()
		return
	}

	for otherPeerUID, otherPeer := range r.peers {
		if otherPeerUID == killingPeerUID {
			continue
		}

		sender, ok := peerToKill.voice.senders[otherPeerUID]
		if !ok {
			continue
		}

		if err := otherPeer.connection.RemoveTrack(sender); err != nil {
			slog.Error("Error while removing track", "err", err)
			continue
		}

		delete(peerToKill.voice.senders, otherPeerUID)
		delete(otherPeer.voice.senders, killingPeerUID)
	}

	delete(r.peers, killingPeerUID)
	r.mu.Unlock()

	if err := peerToKill.connection.Close(); err != nil {
		slog.Error("Error while closing connection", "err", err)
	}

	r.Renegotiate("")
}

func (r *Room) Renegotiate(excludeUID string) {
	slog.Debug("Room.Renegotiate called", "exclude_uid", excludeUID)
	r.mu.RLock()

	peers := make([]*Peer, 0, len(r.peers))
	for userUID, peer := range r.peers {
		if userUID != excludeUID {
			peers = append(peers, peer)
		}
	}

	r.mu.RUnlock()

	for _, peer := range peers {
		peer.Renegotiate()
	}
}

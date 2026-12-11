package voice

import (
	"log/slog"
	"sync"
)

type Room struct {
	mu    sync.RWMutex
	peers map[string]*Peer
}

func (r *Room) addPeer(newbieUID string, newbie *Peer) {
	r.mu.Lock()

	for peerUID, peer := range r.peers {
		newbieSender, err := peer.connection.AddTrack(newbie.voice.track)
		if err != nil {
			slog.Error("Error while adding track", "err", err.Error())
			r.mu.Unlock()
			continue
		}
		newbie.voice.senders[peerUID] = newbieSender

		peerSender, err := newbie.connection.AddTrack(peer.voice.track)
		if err != nil {
			slog.Error("Error while adding track", "err", err.Error())
			delete(newbie.voice.senders, peerUID)
			if err := peer.connection.RemoveTrack(newbieSender); err != nil {
				slog.Error("Error while removing track", "err", err.Error())
			}
			r.mu.Unlock()
			continue
		}

		peer.voice.senders[newbieUID] = peerSender
	}

	r.peers[newbieUID] = newbie

	r.mu.Unlock()
	r.Renegotiate(newbieUID)
}

func (r *Room) removePeer(killingPeerUID string) {
	r.mu.Lock()

	peerToKill, ok := r.peers[killingPeerUID]
	if !ok {
		r.mu.Unlock()
		return
	}

	for otherPeerUID, otherPeer := range r.peers {
		if otherPeerUID != killingPeerUID {
			err := otherPeer.connection.RemoveTrack(peerToKill.voice.senders[otherPeerUID])
			if err != nil {
				slog.Error("Error while removing track", "err", err.Error())
				r.mu.Unlock()
				continue
			}

			err = peerToKill.connection.RemoveTrack(otherPeer.voice.senders[killingPeerUID])
			if err != nil {
				slog.Error("Error while removing track", "err", err.Error())
				r.mu.Unlock()
				continue
			}
			delete(otherPeer.voice.senders, killingPeerUID)

		}
	}

	delete(r.peers, killingPeerUID)
	r.mu.Unlock()
	if err := peerToKill.connection.Close(); err != nil {
		slog.Error("Error while closing connection", "err", err.Error())
		return
	}

	r.Renegotiate(killingPeerUID)
}

func (r *Room) Renegotiate(initiatorUID string) {
	r.mu.RLock()
	peers := make([]*Peer, 0, len(r.peers))

	for userUID, peer := range r.peers {
		if userUID != initiatorUID {
			peers = append(peers, peer)
		}
	}
	r.mu.RUnlock()

	for _, peer := range peers {
		peer.Renegotiate()
	}
}

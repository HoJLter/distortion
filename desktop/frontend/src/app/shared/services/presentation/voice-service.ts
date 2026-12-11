import {inject, Service} from '@angular/core';
import {WebrtcSignalingService} from '../transport/webrtc-signaling-service';
import {WSMessage} from '../../data/dto-models/websocket.models';
import {Subscription} from 'rxjs';

@Service()
export class VoiceService {
    private conn: RTCPeerConnection | null = null;
    private signaling = inject(WebrtcSignalingService);
    private microphone: MediaStream | null = null;

    private signalingSubscription: Subscription | null = null;

    async connect(channelUID: string) {
        const conn = new RTCPeerConnection();
        this.conn = conn;

        await this.signaling.connect();

        this.microphone = await navigator.mediaDevices.getUserMedia({audio: true});
        for (let track of this.microphone.getTracks()) {
            conn.addTrack(track);
        }

        this.signalingSubscription = this.signaling.messages.subscribe(async (message) => {
            if (this.conn !== conn) {
                return;
            }

            const sdp = message.payload as RTCSessionDescriptionInit;

            if (message.type === 'sdpAnswer') {
                await conn.setRemoteDescription(sdp);
            }

            if (message.type === 'sdpOffer') {
                await conn.setRemoteDescription(sdp);

                const answer = await conn.createAnswer();
                await conn.setLocalDescription(answer);

                await this.waitForICE(conn);

                const sendingMsg: WSMessage = {
                    type: 'sdpAnswer',
                    payload: {
                        channel_uid: channelUID,
                        sdp: conn.localDescription!
                    }
                };

                this.signaling.sendMessage(sendingMsg);
            }
        });

        const offer = await conn.createOffer();
        await conn.setLocalDescription(offer);
        await this.waitForICE(conn);


        this.signaling.sendMessage({
            type: 'voiceJoin',
            payload: {
                channel_uid: channelUID,
                sdp: conn.localDescription!
            }
        });

        conn.ontrack = (event) => {
            const audio = new Audio();

            audio.srcObject = new MediaStream([event.track]);
            audio.autoplay = true;

            audio.play().catch(console.error);
        };
    }

    disconnect() {
        this.signalingSubscription?.unsubscribe();
        this.signalingSubscription = null;

        this.microphone?.getTracks().forEach(track => track.stop());
        this.microphone = null;

        this.conn?.close();
        this.conn = null;

        this.signaling.disconnect();
    }

    private waitForICE(conn: RTCPeerConnection): Promise<void> {
        if (conn.iceGatheringState === 'complete') {
            return Promise.resolve();
        }

        return new Promise(resolve => {
            const handler = () => {
                if (conn.iceGatheringState === 'complete') {
                    conn.removeEventListener('icegatheringstatechange', handler);
                    resolve();
                }
            };
            conn.addEventListener('icegatheringstatechange', handler);
        });
    }
}

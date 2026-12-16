import {inject, Service, signal, WritableSignal } from '@angular/core';
import {WebrtcSignalingService} from '../transport/webrtc-signaling-service';
import {WSMessage} from '../../data/dto-models/websocket.models';
import {Subscription} from 'rxjs';

@Service()
export class VoiceManager {
    private conn: RTCPeerConnection | null = null;
    private signaling = inject(WebrtcSignalingService);
    private microphone: MediaStream | null = null;
    connectionStatus: WritableSignal<undefined | RTCPeerConnectionState> = signal(undefined);
    private signalingSubscription: Subscription | null = null;

    async connect(channelUID: string) {
        this.connectionStatus.set("connecting");
        const conn = new RTCPeerConnection({
            iceServers: [
                { urls: "stun:stun.cloudflare.com:3478" },
                { urls: "stun:stun.l.google.com:19302" }
            ]
        });
        this.conn = conn;

        conn.ontrack = (event) => {
            console.log('Received remote track:', event.track);

            const audio = new Audio();

            audio.srcObject = new MediaStream([event.track]);
            audio.autoplay = true;

            audio.play().catch(console.error);
        };

        conn.oniceconnectionstatechange = () => {
            console.log('Client ICE state:', conn.iceConnectionState);
        };

        conn.onconnectionstatechange = () => {
            console.log('Client WebRTC state:', conn.connectionState);
            this.connectionStatus.set(conn.connectionState);
        };
        try {
            await this.signaling.connect();
            console.log('Signaling OK');

            this.microphone = await navigator.mediaDevices.getUserMedia({audio: true});
            for (let track of this.microphone.getTracks()) {
                conn.addTrack(track);
            }
            console.log('Microphone OK');

            this.signalingSubscription = this.signaling.messages.subscribe(async (message) => {
                console.log('Voice signaling message:', message.type);
                if (this.conn !== conn) {
                    return;
                }

                const sdp = message.payload as RTCSessionDescriptionInit;

                if (message.type === 'sdpAnswer') {
                    await conn.setRemoteDescription(sdp);

                    console.log(
                        'Server ICE candidates:',
                        sdp.sdp?.split('\n')
                            .filter(line => line.startsWith('a=candidate:'))
                    );
                }

                if (message.type === 'sdpOffer') {
                    await conn.setRemoteDescription(sdp);

                    console.log(
                        conn.getTransceivers().map(t => ({
                            direction: t.direction,
                            currentDirection: t.currentDirection
                        }))
                    );

                    const answer = await conn.createAnswer();
                    await conn.setLocalDescription(answer);

                    await this.waitForICE(conn);

                    console.log(
                        'Client ICE candidates:',
                        conn.localDescription?.sdp
                            ?.split('\n')
                            .filter(line => line.startsWith('a=candidate:'))
                    );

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
            console.log('Offer OK');

            await conn.setLocalDescription(offer);
            console.log('Local description OK');

            await this.waitForICE(conn);
            console.log('ICE gathering OK');


            this.signaling.sendMessage({
                type: 'voiceJoin',
                payload: {
                    channel_uid: channelUID,
                    sdp: conn.localDescription!,
                },
            });
        } catch (error) {
            console.error('Voice connection failed:', error);
            this.disconnect();
        }
        return this.connectionStatus();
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

import { inject, Service } from '@angular/core';
import { WSMessage } from '../../data/dto-models/websocket.models';
import { Subject } from 'rxjs';
import { ServersManager } from '../presentation/servers-manager';

@Service()
export class WebrtcSignalingService {
    private wsOrigin = inject(ServersManager).wsOrigin;
    private socket: WebSocket | null = null;

    private messagesSubject = new Subject<WSMessage>();
    readonly messages = this.messagesSubject.asObservable();

    connect(): Promise<void> {
        return new Promise((resolve, reject) => {
            const socket = new WebSocket(
                `${this.wsOrigin()}/api/voice/ws`
            );

            this.socket = socket;

            socket.onopen = () => {
                console.log('Signaling connected');
                resolve();
            };

            socket.onerror = (err) => {
                console.error('Signaling connection error', err);
                reject(err);
            };

            socket.onmessage = (event) => {
                const wsMessage: WSMessage = JSON.parse(event.data);
                this.messagesSubject.next(wsMessage);
            };

            socket.onclose = () => {
                console.log('Signaling disconnected');
                if (this.socket === socket) {
                    this.socket = null;
                }
            };
        });
    }

    sendMessage(message: WSMessage): void {
        if (this.socket?.readyState !== WebSocket.OPEN) {
            throw new Error(`WebSocket ${message}`);
        }

        this.socket.send(JSON.stringify(message));
    }

    disconnect() {
        this.socket?.close();
        this.socket = null;
    }
}

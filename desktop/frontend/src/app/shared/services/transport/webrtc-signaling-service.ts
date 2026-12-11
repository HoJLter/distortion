import { Service } from '@angular/core';
import {WSMessage} from '../../data/dto-models/websocket.models';
import {Subject} from 'rxjs';

@Service()
export class WebrtcSignalingService {
    private serverIP: string = window.location.host;
    private protocol = window.location.protocol == "https:" ? "wss" : "ws";
    private socket: WebSocket | null = null;

    private messagesSubject = new Subject<WSMessage>();
    readonly messages = this.messagesSubject.asObservable();

    connect(): Promise<void> {
        return new Promise((resolve, reject) => {
            const socket = new WebSocket(
                `${this.protocol}://${this.serverIP}/api/voice/ws`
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

    disconnect(){
        this.socket?.close();
        this.socket = null;
    }
}

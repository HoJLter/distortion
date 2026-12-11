import { Service, Signal, WritableSignal } from '@angular/core';
import { PostMessageRequest } from '../../data/dto-models/message.models';
import {webSocket} from "rxjs/webSocket";
import {WSMessage} from '../../data/dto-models/websocket.models';

export namespace WSMessageType {
    export const broadcastMessage = "broadcastMessage";
    export const postMessage = "postMessage";
}

@Service()
export class WebsocketService {
    private socket = webSocket<WSMessage>("");
    private serverIP = window.location.host;
    private protocol = window.location.protocol == "https:" ? "wss" : "ws";

    changeChannel(channelId: string) {
        console.log(`change channel ws request. uid: ${channelId}`);
        console.log(`protocol: ${this.protocol}, serverIP: ${this.serverIP}, init protocol: ${window.location.protocol}`);
        this.socket.complete();
        this.socket = webSocket<WSMessage>(`${this.protocol}://${this.serverIP}/api/ws/${channelId}`);
    }

    sendMessage(message: PostMessageRequest) {
        let wsMessage = {
            type: WSMessageType.postMessage,
            payload: message,
        };
        this.socket.next(wsMessage);
    }

    observe() {
        return this.socket.asObservable();
    }
}

import { Service, Signal, WritableSignal } from '@angular/core';
import { PostMessageRequest, WSMessage } from '../../data/dto-models/message.models';
import {webSocket} from "rxjs/webSocket";

export namespace WSMessageType {
    export const broadcastMessage = "broadcastMessage";
    export const postMessage = "postMessage";
}

@Service()
export class WebsocketService {
    private socket = webSocket<WSMessage>("");
    private serverIP = ""

    changeChannel(channelId: string) {
        console.log(`change channel ws request. uid: ${channelId}`);
        this.socket.complete();
        this.socket = webSocket<WSMessage>(`ws://${this.serverIP}:21530/api/ws/${channelId}`);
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

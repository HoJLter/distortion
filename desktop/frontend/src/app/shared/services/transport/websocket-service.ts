import { inject, Service } from '@angular/core';
import { PostMessageRequest } from '../../data/dto-models/message.models';
import { webSocket } from 'rxjs/webSocket';
import { WSMessage } from '../../data/dto-models/websocket.models';
import { ServersManager } from '../presentation/servers-manager';

export namespace WSMessageType {
    export const broadcastMessage = "broadcastMessage";
    export const postMessage = "postMessage";
}

@Service()
export class WebsocketService {
    private socket = webSocket<WSMessage>("");
    private wsOrigin = inject(ServersManager).wsOrigin;

    changeChannel(channelId: string) {
        console.log(`change channel ws request. uid: ${channelId}`);

        this.socket.complete();
        this.socket = webSocket<WSMessage>(`${this.wsOrigin()}/api/ws/${channelId}`);
    }

    sendMessage(message: PostMessageRequest) {
        const wsMessage = {
            type: WSMessageType.postMessage,
            payload: message,
        };
        this.socket.next(wsMessage);
    }

    observe() {
        return this.socket.asObservable();
    }
}

import { http, HttpResponse, ws } from 'msw';
import type { CreateChannelRequest, RenameChannelRequest } from '../app/shared/data/dto-models/channel.models';

const admin = { user_uid: 'user-1', username: 'Admin', role: 'admin', avatar_path: null, is_banned: false };
const users = [admin, { ...admin, user_uid: 'user-2', username: 'TestUser', role: 'user' }];
const channels = [
    { channel_uid: 'channel-1', channel_name: 'general', type: 'text' },
    { channel_uid: 'channel-2', channel_name: 'voice', type: 'voice' },
];
const settings = { server_name: 'Ordox Demo' };
let signedIn = true;
let nextId = 1;

function message(channel_uid: string, content: string) {
    return {
        message_id: nextId++,
        channel_uid,
        author: { uid: admin.user_uid, username: admin.username, avatar_path: admin.avatar_path },
        content,
    };
}

const messages = [message('channel-1', 'Welcome to Ordox!')];
const noContent = () => new HttpResponse(null, { status: 204 });
const signIn = () => {
    signedIn = true;
    return new HttpResponse(null);
};

// В Electron адрес API зависит от выбранного сервера.
export const handlers = [
    http.get('*/api/auth/me', () => signedIn ? HttpResponse.json(admin) : new HttpResponse(null, { status: 401 })),
    http.post('*/api/auth/login', signIn),
    http.post('*/api/auth/register', signIn),
    http.post('*/api/auth/logout', () => {
        signedIn = false;
        return new HttpResponse(null);
    }),
    http.get('*/api/users', () => HttpResponse.json(users)),
    http.all('*/api/users/:uid/ban', ({ params, request }) => {
        const user = users.find(u => u.user_uid === params['uid']);
        if (user) user.is_banned = request.method === 'POST';
        return noContent();
    }),
    http.get('*/api/settings', () => HttpResponse.json(settings)),
    http.patch('*/api/settings', async ({ request }) => {
        const data = await request.json() as typeof settings;
        settings.server_name = data.server_name;
        return noContent();
    }),
    http.get('*/api/channels', () => HttpResponse.json(channels)),
    http.post('*/api/channels', async ({ request }) => {
        const data = await request.json() as CreateChannelRequest;
        const channel = { ...data, channel_uid: crypto.randomUUID() };
        channels.push(channel);
        return HttpResponse.json(channel, { status: 201 });
    }),
    http.patch('*/api/channels/:uid', async ({ params, request }) => {
        const data = await request.json() as RenameChannelRequest;
        const channel = channels.find(c => c.channel_uid === params['uid']);
        if (channel) channel.channel_name = data.channel_name;
        return noContent();
    }),
    http.delete('*/api/channels/:uid', ({ params }) => {
        const index = channels.findIndex(c => c.channel_uid === params['uid']);
        if (index !== -1) channels.splice(index, 1);
        return noContent();
    }),
    http.get('*/api/channels/:uid/messages', ({ params, request }) => {
        const query = new URL(request.url).searchParams;
        const offset = Number(query.get('offset') ?? 0);
        const limit = Number(query.get('limit') ?? 50);
        return HttpResponse.json(messages.filter(m => m.channel_uid === params['uid']).slice(offset, offset + limit));
    }),
    ws.link('*/api/ws/:uid').addEventListener('connection', ({ client }) => {
        client.addEventListener('message', ({ data }) => {
            const { type, payload } = JSON.parse(String(data));
            if (type !== 'postMessage') return;
            const saved = message(payload.channel_uid, payload.content);
            messages.push(saved);
            client.send(JSON.stringify({ type: 'broadcastMessage', payload: saved }));
        });
    }),
    ws.link('*/api/voice/ws').addEventListener('connection', ({ client }) => {
        client.close(1000, 'Voice is unavailable in mock mode');
    }),
    http.all('*/api/*', () => new HttpResponse(null, { status: 404 })),
];

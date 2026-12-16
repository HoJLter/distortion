import { http, HttpResponse } from 'msw';

export const handlers = [
    http.get('/api/auth/me', () => {
        return HttpResponse.json({
            uid: 'user-1',
            username: 'Admin',
            role: 'admin',
            avatar_path: null
        });
    }),

    http.get('/api/users', () => {
        return HttpResponse.json([
            {
                uid: 'user-1',
                username: 'Admin',
                role: 'admin',
                avatar_path: null,
                is_banned: false
            },
            {
                uid: 'user-2',
                username: 'TestUser',
                role: 'user',
                avatar_path: null,
                is_banned: false
            }
        ]);
    }),

    http.get('/api/channels', () => {
        return HttpResponse.json([
            {
                channel_uid: 'channel-1',
                channel_name: 'general',
                type: 'text'
            },
            {
                channel_uid: 'channel-2',
                channel_name: 'voice',
                type: 'voice'
            }
        ]);
    })
];

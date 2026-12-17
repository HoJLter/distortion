import { serverAddress } from './server-address';

describe('serverAddress', () => {
    it.each([
        ['  Chat.Example.org ', 'chat.example.org'],
        ['https://CHAT.example.org:443/', 'chat.example.org'],
        ['192.168.1.100', '192.168.1.100'],
        ['https://[::1]:443', '[::1]'],
        ['localhost', 'localhost'],
    ])('normalizes %s', (input, expected) => {
        expect(serverAddress(input)).toBe(expected);
    });

    it.each([
        '', '   ', 'http://example.org', 'https://', 'user@host', 'bad name',
        'example.org:8080', 'example.org/path', '999.1.2.3', '127.1', 'x..org', '-bad.org',
    ])('rejects %s', input => {
        expect(serverAddress(input)).toBeNull();
    });
});

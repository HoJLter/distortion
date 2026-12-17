-- +goose Up
INSERT INTO server_settings (key, value)
VALUES ('stun_enabled', 'false'), ('stun_urls', '[]');

-- +goose Down
DELETE FROM server_settings WHERE key IN ('stun_enabled', 'stun_urls');

-- +goose Up
ALTER TABLE messages
    DROP CONSTRAINT fk_channel_uid,
    ADD CONSTRAINT fk_channel_uid FOREIGN KEY (channel_uid)
        REFERENCES channels(uid) ON DELETE CASCADE;

-- +goose Down
ALTER TABLE messages
    DROP CONSTRAINT fk_channel_uid,
    ADD CONSTRAINT fk_channel_uid FOREIGN KEY (channel_uid)
        REFERENCES channels(uid);

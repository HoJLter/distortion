-- +goose Up
CREATE TABLE channels(
    uid TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT NOT NULL
);
-- +goose Down
DROP TABLE IF EXISTS channels;
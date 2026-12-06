-- +goose Up
CREATE TABLE users (
    uid TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    avatar_path TEXT,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL
);

-- +goose Down
DROP TABLE IF EXISTS users;
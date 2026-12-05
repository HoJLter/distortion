-- +goose Up
CREATE TABLE server_settings (
     key TEXT PRIMARY KEY,
     value TEXT NOT NULL
);

INSERT INTO server_settings (key, value)
VALUES ('server_name', 'Server Name');


-- +goose Down
DROP TABLE IF EXISTS server_settings;
package repository

import (
	"context"
	"encoding/json"
	"strconv"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type SettingsRepository struct {
	pool *pgxpool.Pool
}

func NewSettingsRepository(pool *pgxpool.Pool) *SettingsRepository {
	return &SettingsRepository{pool: pool}
}

type ServerSettings struct {
	ServerName  string
	StunEnabled bool
	StunURLs    []string
}

const settingsQuery = `
 SELECT name.value, enabled.value::boolean, urls.value::jsonb
 FROM server_settings name, server_settings enabled, server_settings urls
 WHERE name.key = 'server_name' AND enabled.key = 'stun_enabled' AND urls.key = 'stun_urls'`

func readSettings(row pgx.Row) (ServerSettings, error) {
	var s ServerSettings
	err := row.Scan(&s.ServerName, &s.StunEnabled, &s.StunURLs)
	return s, err
}

func (r *SettingsRepository) GetSettings(ctx context.Context) (ServerSettings, error) {
	return readSettings(r.pool.QueryRow(ctx, settingsQuery))
}

// Lock the current values before merging partial changes from concurrent admins.
func (r *SettingsRepository) UpdateSettings(ctx context.Context, apply func(*ServerSettings) error) error {
	return pgx.BeginFunc(ctx, r.pool, func(tx pgx.Tx) error {
		s, err := readSettings(tx.QueryRow(ctx, settingsQuery+" FOR UPDATE"))
		if err != nil {
			return err
		}
		if err := apply(&s); err != nil {
			return err
		}
		urls, err := json.Marshal(s.StunURLs)
		if err != nil {
			return err
		}
		_, err = tx.Exec(ctx, `
 UPDATE server_settings SET value = CASE key
 WHEN 'server_name' THEN $1::text
 WHEN 'stun_enabled' THEN $2::text
 WHEN 'stun_urls' THEN $3::text END
 WHERE key IN ('server_name','stun_enabled','stun_urls')`, s.ServerName, strconv.FormatBool(s.StunEnabled), string(urls))
		return err
	})
}

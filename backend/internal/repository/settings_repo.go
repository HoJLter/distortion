package repository

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
)

type SettingsRepository struct {
	pool *pgxpool.Pool
}

func NewSettingsRepository(pool *pgxpool.Pool) *SettingsRepository {
	return &SettingsRepository{pool: pool}
}

func (r *SettingsRepository) GetServerName(ctx context.Context) (string, error) {
	var name string

	err := r.pool.QueryRow(ctx, `
        SELECT value
        FROM server_settings
        WHERE key = 'server_name'
    `).Scan(&name)

	if err != nil {
		return "", fmt.Errorf("get server name: %w", err)
	}

	return name, nil
}

func (r *SettingsRepository) UpdateServerName(
	ctx context.Context,
	name string,
) error {
	_, err := r.pool.Exec(ctx, `
        INSERT INTO server_settings (key, value)
        VALUES ('server_name', $1)
        ON CONFLICT (key)
        DO UPDATE SET value = EXCLUDED.value
    `, name)

	if err != nil {
		return fmt.Errorf("update server name: %w", err)
	}

	return nil
}

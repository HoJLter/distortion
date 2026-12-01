package repository

import (
	"context"
	"fmt"

	"github.com/jackc/pgx/v5/pgxpool"
)

type ChannelRepository struct {
	pool *pgxpool.Pool
}

type ChannelType string

const (
	TextChannelType  ChannelType = "text"
	VoiceChannelType ChannelType = "voice"
)

type ChannelRecord struct {
	UID  string
	Name string
	Type ChannelType
}

func NewChannelRepository(pool *pgxpool.Pool) *ChannelRepository {
	return &ChannelRepository{pool: pool}
}

func (c ChannelRepository) GetAll(ctx context.Context) ([]ChannelRecord, error) {
	records := make([]ChannelRecord, 0)

	rows, err := c.pool.Query(ctx,
		`SELECT uid, channel_name, type FROM channels`,
	)
	if err != nil {
		return nil, fmt.Errorf("get all channels: %w", err)
	}
	defer rows.Close()

	for rows.Next() {
		var record ChannelRecord

		if err := rows.Scan(
			&record.UID,
			&record.Name,
			&record.Type,
		); err != nil {
			return nil, fmt.Errorf("scan channel: %w", err)
		}

		records = append(records, record)
	}

	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("iterate channels: %w", err)
	}

	return records, nil
}

type CreateChannelParams struct {
	UID  string
	Name string
	Type ChannelType
}

func (c ChannelRepository) Create(ctx context.Context, channel CreateChannelParams) error {
	_, err := c.pool.Exec(ctx,
		`INSERT INTO channels (uid, channel_name, type)
         VALUES ($1, $2, $3)`,
		channel.UID,
		channel.Name,
		channel.Type,
	)
	if err != nil {
		return fmt.Errorf("create channel: %w", err)
	}

	return nil
}

func (c ChannelRepository) Rename(ctx context.Context, uid string, name string) error {
	tag, err := c.pool.Exec(ctx,
		`UPDATE channels
         SET channel_name = $1
         WHERE uid = $2`,
		name, uid,
	)
	if err != nil {
		return fmt.Errorf("rename channel: %w", err)
	}

	if tag.RowsAffected() == 0 {
		return fmt.Errorf("channel not found: %s", uid)
	}

	return nil
}

func (c ChannelRepository) Delete(ctx context.Context, channelUID string) error {
	_, err := c.pool.Exec(ctx,
		`DELETE FROM channels WHERE uid = $1`,
		channelUID,
	)
	if err != nil {
		return fmt.Errorf("delete channel: %w", err)
	}

	return nil
}

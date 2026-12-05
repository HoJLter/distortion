package repository

import (
	"context"
	"errors"
	"fmt"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type UserRecord struct {
	UserUID      string
	Username     string
	AvatarPath   *string
	IsBanned     bool
	PasswordHash string
	Role         string
}

const (
	AdminRole = "admin"
	UserRole  = "user"
)

type UserRepository struct {
	pool *pgxpool.Pool
}

func NewUserRepository(pool *pgxpool.Pool) *UserRepository {
	return &UserRepository{pool: pool}
}

func (u UserRepository) GetAll(ctx context.Context) ([]UserRecord, error) {
	records := make([]UserRecord, 0)

	rows, err := u.pool.Query(ctx, `
        SELECT
            u.uid,
            u.username,
            u.avatar_path,
        	u.role,
            EXISTS (
                SELECT 1
                FROM banned_users b
                WHERE b.user_uid = u.uid
            ) AS is_banned
        FROM users u
    `)

	if err != nil {
		return nil, fmt.Errorf("getAllUsers: sql query %w", err)
	}
	defer rows.Close()

	for rows.Next() {
		var record UserRecord

		err = rows.Scan(
			&record.UserUID,
			&record.Username,
			&record.AvatarPath,
			&record.Role,
			&record.IsBanned,
		)

		if err != nil {
			return nil, fmt.Errorf("getAllUsers: row parsing %w", err)
		}

		records = append(records, record)
	}

	if err = rows.Err(); err != nil {
		return nil, fmt.Errorf("getAllUsers: after iterate %w", err)
	}

	return records, nil
}

func (r *UserRepository) GetByUsername(ctx context.Context, username string) (*UserRecord, error) {
	var user UserRecord
	err := r.pool.QueryRow(ctx, `
    SELECT
        u.uid,
        u.username,
        u.avatar_path,
        u.password_hash,
        u.role,
        EXISTS (
            SELECT 1
            FROM banned_users b
            WHERE b.user_uid = u.uid
        ) AS is_banned
    FROM users u
    WHERE u.username = $1
`, username).Scan(
		&user.UserUID,
		&user.Username,
		&user.AvatarPath,
		&user.PasswordHash,
		&user.Role,
		&user.IsBanned,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, nil
		}
		return nil, fmt.Errorf("get user by username: %w", err)
	}

	return &user, nil
}

func (u UserRepository) GetRole(ctx context.Context, userUID string) (string, error) {
	row := u.pool.QueryRow(ctx, `SELECT u.role FROM users u WHERE u.uid = $1`, userUID)
	var role string
	if err := row.Scan(&role); err != nil {
		return "", fmt.Errorf("error while getting user role for user uid == %s: %w", userUID, err)
	}
	return role, nil
}

func (u UserRepository) GetUserCount(ctx context.Context) (int, error) {
	row := u.pool.QueryRow(ctx, `SELECT COUNT(*) AS users_count FROM users;`)
	var count int
	if err := row.Scan(&count); err != nil {
		return -1, fmt.Errorf("error while getting users count: %w", err)
	}
	return count, nil
}

func (u UserRepository) GetByUID(ctx context.Context, userUID string) (*UserRecord, error) {
	row := u.pool.QueryRow(ctx, `
		        SELECT
            u.uid,
            u.username,
            u.avatar_path,
        	u.role,
            EXISTS (
                SELECT 1
                FROM banned_users b
                WHERE b.user_uid = u.uid
            ) AS is_banned
        FROM users u WHERE u.uid = $1`, userUID)
	var record UserRecord
	err := row.Scan(
		&record.UserUID,
		&record.Username,
		&record.AvatarPath,
		&record.Role,
		&record.IsBanned,
	)
	if err != nil {
		return nil, fmt.Errorf("error while getting user role for user uid == %s: %w", userUID, err)
	}
	return &record, nil
}

func (u UserRepository) Create(ctx context.Context, user UserRecord) error {
	_, err := u.pool.Exec(ctx,
		`INSERT INTO users (uid, username, avatar_path, password_hash, role)
         VALUES ($1, $2, $3, $4, $5)`,
		user.UserUID,
		user.Username,
		user.AvatarPath,
		user.PasswordHash,
		user.Role,
	)

	if err != nil {
		return fmt.Errorf("create user: %w", err)
	}

	return nil
}

type BanUserParams struct {
	UserUID string
	Reason  string
}

func (u UserRepository) Ban(ctx context.Context, user_uid string) error {
	_, err := u.pool.Exec(ctx,
		`INSERT INTO banned_users (user_uid)
         VALUES ($1)`,
		user_uid,
	)

	if err != nil {
		return fmt.Errorf("ban user: %w", err)
	}

	return nil
}

func (u UserRepository) Pardon(ctx context.Context, userUID string) error {
	_, err := u.pool.Exec(ctx,
		`DELETE FROM banned_users WHERE user_uid = $1`,
		userUID,
	)

	if err != nil {
		return fmt.Errorf("pardon user: %w", err)
	}

	return nil
}

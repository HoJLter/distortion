#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/deploy"

if [[ $# -gt 1 || ( $# -eq 1 && "$1" != "--yes" ) ]]; then
    echo "Usage: $0 [--yes]" >&2
    exit 2
fi

if [[ $# -eq 0 ]]; then
    echo "This permanently deletes Ordox containers and all PostgreSQL, Redis and Caddy volumes."
    read -rp "Continue? [y/N] " answer || exit 1
    if [[ ! "$answer" =~ ^[Yy]([Ee][Ss])?$ ]]; then
        echo "Cancelled."
        exit 0
    fi
fi

docker compose down --volumes --remove-orphans

echo "Ordox containers and volumes removed. deploy/.env was kept."

#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/deploy"

VERSION=$(git describe --tags --exact-match --match 'v[0-9]*' 2>/dev/null || echo "dev")

echo "Installing Ordox ${VERSION}..."

if [[ ! -f .env ]]; then
    read -rp "Server domain: " DOMAIN
    read -rp "Public IP: " EXTERNAL_IP

    PASSWORD=$(openssl rand -hex 32)

    umask 077
    cp .env.example .env

    sed -i \
        -e "s|^APP_VERSION=.*|APP_VERSION=${VERSION}|" \
        -e "s|^MESSENGER_DOMAIN=.*|MESSENGER_DOMAIN=${DOMAIN}|" \
        -e "s|^WEBRTC_EXTERNAL_IP=.*|WEBRTC_EXTERNAL_IP=${EXTERNAL_IP}|" \
        -e "s|^DATABASE_PASSWORD=.*|DATABASE_PASSWORD=${PASSWORD}|" \
        .env
fi

docker compose up -d --pull always --no-build --wait

echo "Ordox successfully installed!"
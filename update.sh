#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

main() {
    echo "Checking for updates..."

    git fetch origin --tags

    VERSION=$(git tag -l | grep -E '^v[0-9]+\.[0-9]+\.[0-9]+$' | sort -V | tail -n 1 || true)

    if [[ -z "$VERSION" ]]; then
        echo "No releases found."
        exit 1
    fi

    CURRENT_VERSION=$(grep '^APP_VERSION=' deploy/.env | cut -d '=' -f2)

    echo "Current version: ${CURRENT_VERSION}"
    echo "Latest version: ${VERSION}"

    if [[ "$VERSION" == "$CURRENT_VERSION" ]]; then
        echo "Ordox is already up to date."
        exit 0
    fi

    echo "Updating Ordox..."

    git checkout --detach --no-overwrite-ignore "$VERSION"

    cd deploy

    export APP_VERSION="$VERSION"

    docker compose pull

    sed -i "s/^APP_VERSION=.*/APP_VERSION=${VERSION}/" .env

    docker compose up -d --no-build --wait

    echo "Ordox successfully updated to ${VERSION}!"
}

main
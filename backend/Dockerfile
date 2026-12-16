
# syntax=docker/dockerfile:1

FROM golang:1.27.2 AS builder

WORKDIR /app

COPY go.mod go.sum ./

RUN --mount=type=cache,target=/go/pkg/mod \
    go mod download

COPY . .

RUN --mount=type=cache,target=/go/pkg/mod \
    --mount=type=cache,target=/root/.cache/go-build \
    go build -o server ./cmd/distortion

FROM debian:trixie-slim

WORKDIR /app

COPY --from=builder /app/server ./server

CMD ["./server"]

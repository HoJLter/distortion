FROM golang:1.27.2 AS builder

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .

ENV GOFLAGS="-p=1"
ENV GOGC=20
ENV GOMAXPROCS=1

RUN go build -v -o server ./cmd/distortion

FROM debian:trixie-slim

WORKDIR /app

COPY --from=builder /app/server ./server

CMD ["./server"]
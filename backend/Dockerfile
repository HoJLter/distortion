FROM golang:1.27.2

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .
COPY ../.env .
RUN go build -o server ./cmd/distortion

CMD ["./server"]
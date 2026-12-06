FROM golang:1.27.2

WORKDIR /app

COPY go.mod ./
COPY go.sum ./
RUN go mod download

COPY . .
RUN go build -o server ./cmd/distortion

CMD ["./server"]
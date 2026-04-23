FROM alpine:3.19 AS certs

RUN apk add --no-cache openssl
WORKDIR /certs

RUN openssl req -x509 -newkey rsa:4096 -sha256 -days 3650 -nodes \
    -keyout server.key \
    -out server.crt \
    -subj "/CN=localhost/O=MyApp/C=KZ" \
    -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"

FROM node:20-alpine AS frontend_builder
WORKDIR /frontend

COPY frontend/package.json frontend/pnpm-lock.yaml ./
RUN corepack enable pnpm && pnpm i --frozen-lockfile

COPY frontend/ ./
RUN pnpm run build

FROM golang:1.25.4-alpine AS backend_builder
RUN apk add --no-cache gcc musl-dev

WORKDIR /backend
COPY backend/go.mod backend/go.sum ./
RUN go mod download

COPY backend/ ./

RUN go install github.com/swaggo/swag/cmd/swag@latest && \
    swag init -g cmd/app/main.go -o ./docs --parseInternal --parseDependency || true && \
    go get github.com/maxcore25/proga-po-go-transport-service/docs && \
    go mod tidy

RUN CGO_ENABLED=0 GOOS=linux GOARCH=amd64 \
    go build -ldflags="-s -w" -o /backend/server ./cmd/app

FROM nginx:1.25-alpine
RUN apk add --no-cache ca-certificates tzdata

COPY --from=backend_builder /backend/server /app/server
COPY --from=backend_builder /backend/internal/migrations /app/internal/migrations
COPY --from=backend_builder /backend/docs /app/docs

COPY --from=frontend_builder /frontend/dist /usr/share/nginx/html

COPY --from=certs /certs/server.crt /etc/nginx/ssl/server.crt
COPY --from=certs /certs/server.key /etc/nginx/ssl/server.key

COPY docker/nginx/nginx.conf /etc/nginx/nginx.conf
COPY docker/entrypoint.sh /entrypoint.sh

# RUN sed -i 's/\r$//' /entrypoint.sh && chmod +x /entrypoint.sh
RUN chmod +x /entrypoint.sh

WORKDIR /app
EXPOSE 8888

ENTRYPOINT ["/entrypoint.sh"]

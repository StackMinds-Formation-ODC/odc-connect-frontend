# syntax=docker/dockerfile:1

# ---------- 1. Build ----------
FROM node:24-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run build

# ---------- 2. Exécution ----------
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/odc-connect/browser /usr/share/nginx/html
EXPOSE 80

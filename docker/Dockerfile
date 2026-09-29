# 빌드는 CI(러너)에서 먼저 수행한다: pnpm install --frozen-lockfile && pnpm run build (app/dist 생성)
FROM nginxinc/nginx-unprivileged:1.27-alpine

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY app/dist /usr/share/nginx/html

EXPOSE 8080

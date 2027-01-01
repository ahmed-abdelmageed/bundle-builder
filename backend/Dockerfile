# build from the repo root, the catalog lives in src/data
FROM composer:2 AS build
WORKDIR /app/backend
COPY backend/composer.json backend/composer.lock ./
RUN composer install --no-dev --no-scripts --no-autoloader --no-interaction --no-progress --prefer-dist
COPY backend ./
COPY src/data/bundle.json /app/src/data/bundle.json
RUN composer dump-autoload --no-dev --classmap-authoritative

FROM dunglas/frankenphp:1-php8.4-bookworm
RUN cp "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini" \
    && setcap CAP_NET_BIND_SERVICE=+eip /usr/local/bin/frankenphp \
    && chown -R www-data:www-data /config/caddy /data/caddy
COPY backend/Caddyfile /etc/frankenphp/Caddyfile
COPY --from=build --chown=www-data:www-data /app /app
WORKDIR /app/backend
ENV PORT=80 LOG_CHANNEL=stderr
USER www-data
CMD ["frankenphp", "run", "--config", "/etc/frankenphp/Caddyfile"]

FROM php:8.3-fpm-alpine AS base

RUN apk add --no-cache \
    postgresql-dev \
    icu-dev \
    oniguruma-dev \
    libzip-dev \
    nodejs \
    npm \
    && docker-php-ext-install pdo_pgsql opcache intl zip

RUN echo "opcache.enable=1\nopcache.memory_consumption=256\nopcache.max_accelerated_files=20000\nopcache.validate_timestamps=0" \
    > /usr/local/etc/php/conf.d/opcache.ini

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install --no-dev --optimize-autoloader --no-interaction

COPY package.json package-lock.json* ./
RUN npm ci

COPY . .
RUN npm run build

RUN mkdir -p var/cache var/log public/uploads/coaches \
    && chown -R www-data:www-data var public/uploads

FROM base AS prod
ENV APP_ENV=prod
EXPOSE 8080
CMD ["php", "-S", "0.0.0.0:8080", "-t", "public"]

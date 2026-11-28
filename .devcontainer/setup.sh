#!/usr/bin/env bash
# First-time setup: dependencies, SQLite database, frontend build, admin account.
set -e

[ -f .env ] || cp .env.example .env

set_env() {
  if grep -q "^$1=" .env; then
    sed -i "s|^$1=.*|$1=$2|" .env
  else
    echo "$1=$2" >> .env
  fi
}

set_env APP_NAME CVPass
set_env APP_ENV production
set_env APP_DEBUG false
set_env APP_URL "https://${CODESPACE_NAME}-8000.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}"
set_env DB_CONNECTION sqlite
sed -i 's|^DB_\(HOST\|PORT\|DATABASE\|USERNAME\|PASSWORD\)=|# DB_\1=|' .env

composer install --no-interaction --prefer-dist --optimize-autoloader
php artisan key:generate --force

touch database/database.sqlite

if [ ! -f "$HOME/admin-credentials.txt" ]; then
  ADMIN_PASSWORD="$(openssl rand -base64 12 | tr -d '/+=')"
  printf 'email: admin@cvpass.test\npassword: %s\n' "$ADMIN_PASSWORD" > "$HOME/admin-credentials.txt"
  ADMIN_EMAIL=admin@cvpass.test ADMIN_PASSWORD="$ADMIN_PASSWORD" php artisan migrate --seed --force
else
  php artisan migrate --force
fi

npm ci
npm run build
php artisan storage:link || true

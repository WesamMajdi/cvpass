#!/usr/bin/env bash
# Runs on every Codespace start: serve the built app on port 8000.
pkill -f "artisan serve" || true
php artisan config:clear >/dev/null 2>&1 || true
setsid nohup php artisan serve --host=0.0.0.0 --port=8000 > /tmp/cvpass-server.log 2>&1 &

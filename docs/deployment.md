# Codexa MM — Deployment Guide

Production target from `todo.md` Phase 9: Ubuntu + Nginx + PHP-FPM +
PostgreSQL + Redis + SSL. This document is the runbook; it does not by
itself provision anything. Owner-gated items (server, domain, secrets,
mail/payment providers) must be supplied by the project owner.

## Stack requirements

- PHP 8.3+ with extensions: mbstring, xml, curl, zip, bcmath, intl, gd,
  pdo_pgsql (production) / pdo_sqlite (local)
- Composer 2, Node 20.19+ or 22.12+ (Vite 8), npm
- PostgreSQL 15+ (production), Redis 7+ (cache/queue/sessions)
- Nginx + PHP-FPM, TLS via Let's Encrypt (certbot)

## Environments

Keep three separate environments with separate databases and keys:
`local` (SQLite, log mail), `staging` (mirrors production config, seeded
demo data allowed), `production` (no seeded dev accounts — the seeder's
`password` accounts are development-only and must never exist in
production).

## First deploy

```bash
git clone https://github.com/hidecard/Codexa_MM.git
cd Codexa_MM
composer install --no-dev --optimize-autoloader
cp .env.example .env   # then set production values (below)
php artisan key:generate
php artisan migrate --force
npm ci && npm run build
php artisan config:cache && php artisan route:cache && php artisan view:cache
```

Production `.env` essentials:

```dotenv
APP_ENV=production
APP_DEBUG=false
APP_URL=https://<your-domain>
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_DATABASE=codexa_mm
DB_USERNAME=<db-user>
DB_PASSWORD=<secret>
CACHE_STORE=redis
QUEUE_CONNECTION=redis
SESSION_DRIVER=redis
SESSION_SECURE_COOKIE=true
MAIL_MAILER=smtp   # real provider credentials required
```

## Nginx (sketch)

```nginx
server {
    listen 443 ssl;
    server_name <your-domain>;
    root /var/www/Codexa_MM/public;

    index index.php;
    charset utf-8;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/run/php/php8.3-fpm.sock;
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
    }

    location ~ /\.(?!well-known).* { deny all; }
}
```

Terminate TLS with certbot and redirect port 80 to 443.

## Queue worker + scheduler

The scheduler dispatches scheduled email campaigns every minute
(`routes/console.php`); queued mail/notifications need a worker.

```bash
# crontab (www-data)
* * * * * cd /var/www/Codexa_MM && php artisan schedule:run >> /dev/null 2>&1
```

Run `php artisan queue:work redis --tries=3 --timeout=90` under a
supervisor (systemd unit or Supervisor) with auto-restart. Monitor
`failed_jobs` (`php artisan queue:failed`) and alert on growth.
Failed jobs older than 7 days are pruned weekly by the scheduler
(`queue:prune-failed` / `queue:prune-batches` in `routes/console.php`),
so alerting must happen inside that window.

Example Supervisor program:

```ini
[program:codexa-queue]
command=php /var/www/Codexa_MM/artisan queue:work redis --tries=3 --timeout=90 --sleep=3
directory=/var/www/Codexa_MM
user=www-data
numprocs=2
autostart=true
autorestart=true
stopwaitsecs=3600
redirect_stderr=true
stdout_logfile=/var/log/codexa-queue.log
```

After each deploy run `php artisan queue:restart` so workers pick up
new code (already in the deploy steps below).

## Subsequent deploys

```bash
php artisan down
git pull
composer install --no-dev --optimize-autoloader
php artisan migrate --force
npm ci && npm run build
php artisan config:cache && php artisan route:cache && php artisan view:cache
php artisan queue:restart
php artisan up
```

## Rollback

1. `php artisan down`
2. Check out the previous release commit/tag.
3. `composer install --no-dev`, `npm ci && npm run build`, re-cache.
4. Only roll back migrations (`php artisan migrate:rollback`) if the
   release's migrations are known reversible; otherwise restore the
   pre-deploy database backup.
5. `php artisan up`, then smoke-test `/`, `/courses`, `/login`, `/up`.

## Backups

- Daily `pg_dump` of the production database, copied off-site, with a
  retention policy (e.g. 7 daily / 4 weekly / 3 monthly).
- Back up `storage/app` uploads on the same schedule.
- Test a restore into staging at least monthly; an untested backup is
  not a backup. (Automation + off-site target are owner decisions.)

## Launch checklist

- [ ] Production `.env` set, `APP_DEBUG=false`, unique `APP_KEY`
- [ ] No seeded dev accounts in production; admin created securely
- [ ] HTTPS enforced, secure session cookie, HSTS at Nginx
- [ ] Real mail provider verified (password reset + notifications)
- [ ] Queue worker + scheduler running and monitored
- [ ] Backups running and restore tested
- [ ] Error reporting wired (owner choice, e.g. Sentry) + uptime check on `/up`
- [ ] CI green on the release commit (`.github/workflows/ci.yml`)
- [ ] Smoke test: register, login per role, enroll, checkout, client portal

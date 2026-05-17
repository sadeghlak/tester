# Tester

این پروژه یک اپ Next.js + Prisma + PostgreSQL برای مدیریت پروژه‌های A/B test است.

## Dockerfile-only workflow

این پروژه عمداً بدون `docker-compose` داکرایز شده است.

### 1) Build imageها

برای اجرای خود اپ:

```bash
docker build --target runner -t tester-app .
```

برای migration و seed:

```bash
docker build --target tools -t tester-tools .
```

### 2) ساخت network

```bash
docker network create tester-net
```

### 3) بالا آوردن PostgreSQL

```bash
docker run -d \
  --name tester-postgres \
  --network tester-net \
  -e POSTGRES_DB=tester \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  postgres:16-bookworm
```

### 4) اجرای migration

```bash
docker run --rm \
  --network tester-net \
  -e DATABASE_URL="postgresql://postgres:postgres@tester-postgres:5432/tester?schema=public" \
  tester-tools npm run prisma:migrate:deploy
```

اگر هنوز migration اولیه نساخته‌ای، باید اول در محیط توسعه migration بسازی یا موقتاً از `prisma db push` استفاده کنی.

### 5) اجرای seed

```bash
docker run --rm \
  --network tester-net \
  -e DATABASE_URL="postgresql://postgres:postgres@tester-postgres:5432/tester?schema=public" \
  -e ADMIN_NAME="Main Admin" \
  -e ADMIN_USERNAME="admin" \
  -e ADMIN_PASSWORD="admin12345" \
  tester-tools npm run db:seed
```

### 6) اجرای اپ

```bash
docker run --rm \
  --name tester-app \
  --network tester-net \
  -p 3000:3000 \
  -e DATABASE_URL="postgresql://postgres:postgres@tester-postgres:5432/tester?schema=public" \
  -e NEXTAUTH_URL="http://localhost:3000" \
  -e NEXTAUTH_SECRET="tester-local-secret-change-me" \
  tester-app
```

### 7) ورود اولیه

- username: `admin`
- password: `admin12345`

## توسعه بدون Docker

```bash
npm install
npm run prisma:generate
npm run dev
```

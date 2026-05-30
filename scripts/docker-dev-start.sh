#!/bin/sh
set -e

if [ ! -d node_modules ] || [ ! -f node_modules/.package-lock.json ] || [ ! -d node_modules/googleapis ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  echo "Syncing npm dependencies..."
  npm install
fi

echo "Generating Prisma Client..."
npx prisma generate

if [ -n "$DATABASE_URL" ]; then
  echo "Applying database migrations..."
  npx prisma migrate deploy
fi

exec npm run dev

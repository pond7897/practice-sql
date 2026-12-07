#!/bin/sh
# Starts a private MySQL (socket only, no network port) and the web app.
set -e
cd "$(dirname "$0")"
MYSQLD="${MYSQLD:-$(command -v mysqld || echo /usr/local/mysql/bin/mysqld)}"
DATA="${LAB_DATA:-/tmp/sql-fraud-lab-$(id -u)}"
export LAB_SOCKET="$DATA/m.sock"
mkdir -p -m 700 "$DATA"
[ -d "$DATA/db/mysql" ] || "$MYSQLD" --no-defaults --initialize-insecure --datadir="$DATA/db" --log-error="$DATA/init.log"
"$MYSQLD" --no-defaults --datadir="$DATA/db" --socket="$LAB_SOCKET" --skip-networking --mysqlx=OFF \
  --pid-file="$DATA/mysqld.pid" --log-error="$DATA/mysqld.log" &
DB_PID=$!
trap 'kill $DB_PID $APP_PID 2>/dev/null; wait' EXIT INT TERM
i=0
until [ -S "$LAB_SOCKET" ]; do
  i=$((i + 1)); [ "$i" -lt 60 ] || { echo "MySQL did not start, see $DATA/mysqld.log"; exit 1; }
  sleep 1
done
node server.js &
APP_PID=$!
wait $APP_PID

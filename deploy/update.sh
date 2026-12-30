#!/bin/bash
# Runs the Odyssey site on the college server and keeps it on the newest main.
# Cron calls this every few minutes as a normal user. No admin rights needed.
#
#   ~/odyssey-app/env         private settings, never in git
#   ~/odyssey-app/releases/   one folder per version, the newest two are kept
#   ~/odyssey-app/current     the version that is running
set -u
umask 077
APP=$HOME/odyssey-app
PORT=3027
TEST_PORT=3028
export PATH="$APP/tools/node_modules/.bin:$(cat "$APP/node-path"):/usr/bin:/bin"
export NEXT_TELEMETRY_DISABLED=1 GIT_DIR=$APP/repo.git
say() { echo "$(date '+%F %T') $*"; }

exec 9>"$APP/lock"
flock -n 9 || exit 0

answers() { # port
  curl -fsS -o /dev/null -m 10 -H 'Host: odyssey.iiitd.edu.in' "http://127.0.0.1:$1/" 2>/dev/null
}
start() { # folder, port, name
  cd "$1" || return 1
  NODE_ENV=production setsid nohup node --max-old-space-size=768 node_modules/next/dist/bin/next start -H 127.0.0.1 -p "$2" \
    >>"$APP/$3.log" 2>&1 </dev/null 9>&- &
  echo $! >"$APP/$3.pid"
  cd "$APP"
  for _ in $(seq 30); do
    sleep 1
    # Another program on the port must not pass for ours.
    kill -0 "$(cat "$APP/$3.pid")" 2>/dev/null || return 1
    answers "$2" && return 0
  done
  return 1
}
stop() { # name
  local pid; pid=$(cat "$APP/$1.pid" 2>/dev/null) || return 0
  # Only stop our own program, even if the number was reused after a restart.
  case "$(readlink "/proc/$pid/cwd" 2>/dev/null)" in "$APP"/releases/*) ;; *) return 0 ;; esac
  kill "$pid" 2>/dev/null
  for _ in $(seq 15); do kill -0 "$pid" 2>/dev/null || return 0; sleep 1; done
  kill -9 "$pid" 2>/dev/null
}

old=$(readlink "$APP/current" 2>/dev/null || true)

# Bring the running version back after a crash or a server restart.
if [ -n "$old" ] && ! answers $PORT; then
  stop app
  if start "$old" $PORT app; then say "started again: $(basename "$old")"; else say "PROBLEM: the site does not start, see app.log"; fi
fi

git fetch -q --depth 1 origin main || { say "could not reach GitHub"; exit 1; }
new=$(git rev-parse FETCH_HEAD)
key="$new $(cksum <"$APP/env")"   # changed settings also need a new build
[ "$key" = "$(cat "$APP/done" 2>/dev/null)" ] && exit 0
[ "$key" = "$(cat "$APP/failed" 2>/dev/null)" ] && exit 0

[ "$(df -Pk "$APP" | awk 'NR==2 {print $4}')" -gt 3000000 ] || { say "not updated: less than 3 GB free"; exit 1; }

say "building ${new:0:7}: $(git log -1 --format=%s "$new")"
dir=$APP/releases/$(date +%Y%m%d-%H%M%S)-${new:0:7}
mkdir -p "$dir"
fail() { say "NOT UPDATED: $1. The site stays on the last working version."; echo "$key" >"$APP/failed"; exit 1; }

git archive "$new" | tar x -C "$dir" || fail "could not unpack the code"
cp "$APP/env" "$dir/.env.production.local"
cd "$dir"
(
  export NODE_OPTIONS=--max-old-space-size=1536
  nice -n 15 bun install --frozen-lockfile && nice -n 15 node node_modules/next/dist/bin/next build
) >"$APP/build.log" 2>&1 9>&- || fail "the build failed, see build.log"

# Try the new version on a second port before it replaces the old one.
if start "$dir" $TEST_PORT test; then stop test; else stop test; fail "the new version does not start, see test.log"; fi

stop app
if start "$dir" $PORT app; then
  ln -sfn "$dir" "$APP/current"
  echo "$key" >"$APP/done"
  say "now running ${new:0:7}"
else
  stop app
  [ -n "$old" ] && start "$old" $PORT app
  fail "the new version did not take over, see app.log"
fi

# Keep this version and the one before it.
cd "$APP/releases" || exit 0
for folder in 20*; do
  [ "$APP/releases/$folder" = "$dir" ] || [ "$APP/releases/$folder" = "$old" ] || rm -r -- "${APP:?}/releases/$folder"
done

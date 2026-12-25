#!/bin/sh
# Runs on the college server from cron. Brings the folder this repo was cloned
# into up to date with the college-server branch. The web server must point at
# the `site` folder inside it, never at the folder itself, which holds .git.
#
# usage: update.sh /path/to/clone
set -eu
cd "${1:?give the path of the clone}"

# Only one update at a time.
exec 9>.git/update.lock
flock -n 9 || exit 0

git fetch -q --depth 1 origin college-server
new=$(git rev-parse FETCH_HEAD)
[ "$new" = "$(git rev-parse HEAD)" ] && exit 0

# Never replace a working site with an empty build.
git cat-file -e "$new:site/index.html"

git reset -q --hard "$new"
echo "$(date '+%F %T') now showing: $(git log -1 --format=%s)"

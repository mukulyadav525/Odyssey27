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

# The server's disk is small and shared. Running out halfway would break the site.
free=$(df -Pk . | awk 'NR==2 {print $4}')
if [ "$free" -lt 204800 ]; then
  echo "$(date '+%F %T') not updated: less than 200 MB free on the disk" >&2
  exit 1
fi

git fetch -q --depth 1 origin college-server
new=$(git rev-parse FETCH_HEAD)
[ "$new" = "$(git rev-parse HEAD)" ] && exit 0

# Never replace a working site with an empty build.
git cat-file -e "$new:site/index.html"

git reset -q --hard "$new"
echo "$(date '+%F %T') now showing: $(git log -1 --format=%s)"

# Drop the files of older versions.
git reflog expire --expire=now --all
git gc -q --prune=now

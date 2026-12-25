#!/bin/sh
# Runs on the college server from cron, as a normal user without sudo. Makes
# the folder the web server shows match the college-server branch.
#
# usage: update.sh /path/to/repo.git /path/to/web/folder
#
# The git data stays out of the web folder, so visitors can't download it.
set -eu
GIT_DIR=${1:?give the path of the git data}
GIT_WORK_TREE=${2:?give the path of the web folder}
export GIT_DIR GIT_WORK_TREE
cd "$GIT_WORK_TREE"

# Only one update at a time.
exec 9>"$GIT_DIR/update.lock"
flock -n 9 || exit 0

# The server's disk is small and shared. Running out halfway would break the site.
for folder in "$GIT_DIR" "$GIT_WORK_TREE"; do
  free=$(df -Pk "$folder" | awk 'NR==2 {print $4}')
  if [ "$free" -lt 204800 ]; then
    echo "$(date '+%F %T') not updated: less than 200 MB free on the disk" >&2
    exit 1
  fi
done

git fetch -q --depth 1 origin college-server
new=$(git rev-parse FETCH_HEAD)
[ "$new" = "$(git rev-parse -q --verify HEAD || true)" ] && exit 0

# Never replace a working site with an empty build.
git cat-file -e "$new:index.html"

git reset -q --hard "$new"
echo "$(date '+%F %T') now showing: $(git log -1 --format=%s)"

# Drop the files of older versions.
git reflog expire --expire=now --all
git gc -q --prune=now

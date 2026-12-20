#!/bin/sh
# Runs one released backend from its GHCR images, for `npm run dev` to call on http://localhost.
set -eu
version=${1:?usage: npm run stack:backend -- <backend version, e.g. 0.3.4-alpha> [just stack flags]}
version=${version#v}
shift
backend_dir=.backend
backend_url=https://github.com/kubeet-labs/ambitwin-backend.git

# one checkout for every version: its .env (keys, db passwords) must match the stack's volumes
if [ ! -d "$backend_dir/.git" ]; then
    git clone --quiet --depth 1 --branch "v$version" "$backend_url" "$backend_dir"
else
    git -C "$backend_dir" fetch --quiet --depth 1 origin tag "v$version"
    git -C "$backend_dir" checkout --quiet "v$version"
fi

cd "$backend_dir"
exec just stack release "$version" "$@"

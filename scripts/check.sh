#!/bin/sh
# Run every repository check. CI runs this same script.
set -eu
cd "$(dirname "$0")/.."

# Keep bytecode out of skill directories.
export PYTHONDONTWRITEBYTECODE=1

echo "==> Validating skills"
python3 scripts/validate.py

echo "==> Testing the validator"
python3 -m unittest discover -s tests

for dir in skills/*/tests; do
  [ -d "$dir" ] || continue
  echo "==> Testing $dir"
  python3 -m unittest discover -s "$dir"
done

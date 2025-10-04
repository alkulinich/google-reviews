#!/bin/bash
set -e

while IFS='=' read -r key value; do
  # Skip empty lines and comments
  if [[ -z "$key" || "$key" == \#* ]]; then
    continue
  fi
  
  echo "Setting secret: $key"
  echo "$value" | firebase functions:secrets:set "$key" --data-file -
done < .env.firebase

echo "✅ All secrets set!"
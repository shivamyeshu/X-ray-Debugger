#!/bin/bash
mkdir -p dashboard/public/traces
cp traces/*.json dashboard/public/traces/ 2>/dev/null || true
cd dashboard/public/traces
ls *.json 2>/dev/null | jq -R -s -c 'split("\n")[:-1]' > list.json || echo '[]' > list.json
echo " Traces copied to dashboard/public/traces/"


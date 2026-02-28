#!/bin/bash
# Quick test - run this while the server is running (npm run dev in another terminal)

BASE="${1:-http://localhost:3000}"

echo "=== 1. Health check ==="
curl -s "$BASE/health"
echo ""
echo ""

echo "=== 2. POST /analyses ==="
RESP=$(curl -s -X POST "$BASE/analyses" -H "Content-Type: application/json" -d '{"gameId":"test123","source":"mock"}')
echo "$RESP"
echo ""

# Extract analysisId (works on Mac with no jq)
ID=$(echo "$RESP" | grep -o '"analysisId":"[^"]*"' | cut -d'"' -f4)
if [ -n "$ID" ]; then
  echo "=== 3. GET /analyses/$ID/table ==="
  curl -s "$BASE/analyses/$ID/table" | head -c 500
  echo ""
  echo "..."
else
  echo "Could not get analysisId from response"
fi

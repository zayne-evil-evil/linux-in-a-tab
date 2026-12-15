#!/bin/bash
# Start the Linux in a Tab server on port 8080 if it isn't already running.
cd "$(dirname "$0")/.." || exit 1
if ! (exec 3<>/dev/tcp/127.0.0.1/8080) 2>/dev/null; then
  setsid nohup node serve.mjs 8080 > /tmp/linux-in-a-tab.log 2>&1 < /dev/null &
  sleep 1
fi
echo "Linux in a Tab: port 8080 (log: /tmp/linux-in-a-tab.log)"

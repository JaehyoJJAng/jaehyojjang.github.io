---
title: "[Shell Script] 디스코드(discord)로 메시지 보내기 (discord webhook)"
date: "2024-01-01"
description: "Shell Script"
section: "지식 공유"
category: "Shell Script"
tags:
  - Shell Script
thumbnailImg: "./thumbnail.webp"
---

# ▶ 방법 1

```shell
#!/usr/bin/bash

#==================
# Usage: sendDiscord.sh <content> <color>
#==================

if [[ $# -ne 2 ]]; then
  echo "Usage: $0 <content> <color>"
  exit 1
fi

DISCORD_WEBHOOK_URI="$(cat /home/$USER/Oracle/discord/.webhook | awk -F '=' '{print $2}')"
send_discord_notification() {
    payload=$(cat << EOF
    {
      "embeds": [{
          "title": "Alarm",
          "description": "$1",
          "color": "$2"
      }]
    }
EOF
    )
    curl -H "Content-Type: application/json" -X POST -d "$payload" "$DISCORD_WEBHOOK_URI"
}

send_discord_notification "$1" "$2"
```

<br>

# ▶ 방법 2

```shell
#!/bin/bash

# Generalized Discord Notification Script

discord_url="your_discord_webhook_url"

# Define a function to send a message
send_discord_notification() {
  local message=$1
  
  # Construct payload
  local payload=$(cat <<EOF
{
  "content": "$message"
}
EOF
)

  # Send POST request to Discord Webhook
  curl -H "Content-Type: application/json" -X POST -d "$payload" $discord_url
}

# Use the function
send_discord_notification "Hello, World!"
```
---
title:  "[Linux/SSH] no matching key exchange method found. "
date: "2023-02-28"
description: "트러블슈팅"
section: "트러블슈팅"
category: "트러블슈팅"
tags:
  - 트러블슈팅
thumbnailImg: "./thumbnail.webp"
---

# 개요

시스코 스위치 장비에 SSH 설정 후, 리눅스 서버에서 원격 접속 하니 아래와 같은 에러가 발생하였음.
```shell
no matching key exchange method found. their offer: diffie-hellman-group-exchange-sha1,diffie-hellman-group14-sha1,diffie-hellman-group1-sha1
```

<br>

# 원인

SSH6 까지는 제공해주었던 `key exchange method`가 SSH7부터 보안상 이유로 별도 옵션을 추가해줘야 함.

<br>

# 해결 방법

**1. `/etc/ssh/ssh_config` 파일에 key exchange method 옵션을 추가.**
```shell
KexAlgorithms +diffie-hellman-group1-sha1,diffie-hellman-group-exchange-sha1
```

<br>

**2. SSH 접속 시 key exchange method 옵션을 지정하여 접속**
```shell
ssh -o HostKeyAlgorithms=+ssh-rsa -o PubkeyAcceptedAlgorithms=+ssh-rsa <사용자>@xx.xx.xx.xx
```
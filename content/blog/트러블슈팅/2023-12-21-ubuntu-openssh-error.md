---
title: "[Linux] 우분투(ubuntu 22.04) openssh-server Failed with result 'exit-code'"
date: "2023-12-21"
description: "트러블슈팅"
section: "트러블슈팅"
category: "트러블슈팅"
tags:
  - 트러블슈팅
thumbnailImg: "./thumbnail.webp"
---

# ◾️ 오류 내용

![image](https://github.com/JaehyoJJAng/githubio.comment/assets/121369720/93196b4c-3e48-49be-9d41-d90a7ae1763c)

eve-ng로 ubuntu 22.04 서버 설치하여 운영 중 openssh-server 패키지를 설치하였는데 서비스가 계속 죽음.
```shell
Failed to start OpenBSD Secure Shell server
```

<br>

# ◾️ 해결 방법

`/usr/sbin/sshd -ddd`를 실행하여 ssh 서비스의 디버그 로그를 확인해보도록 하자.
```shell
Could not load host key: /etc/ssh/ssh_host_rsa_key
Could not load host key: /etc/ssh/ssh_host_dsa_key
 * Restarting OpenBSD Secure Shell server sshd
Could not load host key: /etc/ssh/ssh_host_rsa_key
Could not load host key: /etc/ssh/ssh_host_dsa_key
```  
로그를 확인해보면 host 키를 읽어올 수 없다고 하는 메시지를 반복적으로 출력한다.

<br>

ssh key를 생성해주면 해결된다.  
(이미 키가 존재하는 경우 overwrite)
```shell
ssh-keygen -t rsa -b 4096 -f /etc/ssh/ssh_host_rsa_key
ssh-keygen -t rsa -b 4096 -f /etc/ssh/ssh_host_dsa_key
```

<br>

# 🌐 Ref

[https://askubuntu.com/questions/1113607/failed-to-start-openbsd-secure-shell-server-error-when-i-try-to-run-apt-get-or-t](https://askubuntu.com/questions/1113607/failed-to-start-openbsd-secure-shell-server-error-when-i-try-to-run-apt-get-or-t)
---
title: "[Kali Linux] Kali Linux SSH 접속 방법"
date: "2023-05-13"
description: "트러블슈팅"
section: "트러블슈팅"
category: "트러블슈팅"
tags:
  - 트러블슈팅
thumbnailImg: "./thumbnail.webp"

---

# 개요

미니 PC에 Kali Linux 설치 후 로컬에서 사용 중인 맥북으로 서버에 접속 시도하였으나 접속 거부가 떠버림.  

<br>

# 해결 방법

`/etc/ssh/sshd_config` 파일에 들어가서 `PermitRootLogin` 설정 값을 yes로 변경해주면 됨
```shell
$ sudo vim /etc/ssh/sshd_config
```

<br>

`esc - :/PermitRootLogin` 으로 해당 구문 검색  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/706867e6-40ac-407b-b44b-faf751b50dce)

<br>

**수정 후 ssh 서비스 재시작**
```shell
$ systemctl restart ssh.service

# 또는

$ /etc/init.d/ssh restart
```
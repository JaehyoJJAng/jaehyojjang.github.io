---
title: "[Linux] 현재 활성화된 모든 서비스 목록 조회하기"
date: "2023-06-05"
description: "서비스 목록 조회"
section: "지식 공유"
category: "리눅스"
tags:
  - 서비스 목록 조회
thumbnailImg: "./thumbnail.webp"
---

# 활성화된 서비스 목록 조회

## 1. systemctl

현재 활성화된 모든 서비스 목록 출력
```shell
systemctl list-units --type=service
```  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/28cd819f-e1e6-48d2-af71-75aa7e27bd93)

<br>

## 2. systemd

systemd 서비스 파일은 일반적으로 "/etc/systemd/system" 또는 "/usr/lib/systemd/system" 디렉토리에 저장된다. 이 디렉토리에서 활성화된 서비스 파일을 찾을 수 있다.
```shell
ls -lh /etc/systemd/system/*.service
ls -lh /usr/lib/systemd/system
```

<br>

## 3. ps

ps 명령어를 사용하여 현재 실행 중인 프로세스 중에서 서비스 프로세스를 찾을 수 있다.
```shell
ps aux | grep "service"
```

<br>

# 비활성화된 서비스 목록 조회

## 1. systemctl

비활성화된 서비스는 'loaded', 'inactive' 로만 표시된다.
```shell
systemctl list-units --type=service --all | grep 'nfs'
  nfs-idmapd.service                                    loaded    inactive dead    NFSv4 ID-name mapping service
  nfs-mountd.service                                    loaded    inactive dead    NFS Mount Daemon
  nfs-server.service                                    loaded    inactive dead    NFS server and services
  nfs-utils.service                                     loaded    inactive dead    NFS server and client services
  nfsdcld.service                                       loaded    inactive dead    NFSv4 Client Tracking Daemon
```

<br>

## 2. grep

특정 키워드를 사용하여 비활성화된 서비스를 찾을 수 있다. 예를 들어, 'Disabled' 라는 키워드가 포함된 서비스를 찾고 싶다면 아래처럼 하면 된다.
```shell
systemctl list-units --type=service --all | grep 'Disabled'
```
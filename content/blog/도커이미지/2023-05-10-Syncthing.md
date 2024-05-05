---
title:  "[Docker] 파일 동기화 서비스 - SyncThing"
date: "2023-05-04"
description: "SyncThing"
section: "지식 공유"
category: "도커 이미지"
tags:
  - 도커 이미지
thumbnailImg: "./thumbnail.webp"
---

# SyncThing

- [https://syncthing.net/](https://syncthing.net/)

SyncThing은 파일 동기화 서비스이다. 오픈 소스이며 Windows/MacOS/Linux/Android 모두 지원하는 높은 범용성을 가지고있다.

P2P 방식의 파일 동기화 프로그램이라 NAS와 같은 서버가 필수적이지는 않지만, 항상 켜진 상태로 파일 변경 상태를 관리하는 컴퓨터가 있는 것이 더 유용하니 중앙 관리 목적을 하는 NAS를 두고 사용하는 것이 효율적이라고 생각된다.

<br>

## 사전 작업

**설정 폴더 생성**  

동기화 설정을 보관할 디렉토리를 생성해주자
```shell
$ mkdir -p /docker/syncthing # 동기화 설정 디렉토리
$ mkdor /docker/syncthing/data # 동기화할 자료 저장하는 디렉토리
```

<br>

## 도커 컨테이너 생성

아래 docker-compose.yaml 파일의 내용을 /docker/syncthing 디렉토리에 넣어주면 된다.
```yml
version: "3"

services:
  syncthing:
    image: syncthing/syncthing
    restart: always
    hostname: Jaehyo-NAS
    environment:
      PUID: 1000
      PGID: 1000
      TZ: Asia/Seoul
    ports:
      - "8384:8384"
      - "22000:22000/tcp"
      - "22000:22000/udp"
    volumes:
      - "./config:/var/syncthing/config"
      - "./data:/var/syncthing/Sync"
    container_name: syncthing
```

<br>

yaml 작성이 완료되었다면 컨테이너를 생성하도록 하자.
```shell
$ docker-compose up -d
```

<br>

## 서비스 동작 확인 및 설정

컨테이너가 정상적으로 생성되었다면 `http://<IP주소>:8384`로 접속해보자.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/e0656b4f-9e0e-40c6-b0b6-37d1f5e5a549)  
처음 나오는 화면은 **접속 계정을 설정**하라는 내용이다. 현재 상황으로는 누군가 해당 도메인 또는 IP주소로 접근 시 관리자 인터페이스에 누구나 접근하여 동기화 설정을 바꿔버릴 수 있으므로, 보안을 위해 접속 계정을 바로 바꿔주는 것이 좋다.  

<br>

접속 계정을 변경하는 방법은 설정 탭 - GUI 탭 에서 쉽게 사용자와 비밀번호를 변경할 수 있으니 참고바란다.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/c9f7269b-5411-4aeb-b0b6-914f2077efbf)
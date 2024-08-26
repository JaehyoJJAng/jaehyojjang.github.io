---
title:  "[Docker] 모니터링 툴 - Uptime Kuma"
date: "2023-05-19"
description: "UptimeKuma"
section: "지식 공유"
category: "도커 이미지"
tags:
  - 도커 이미지
thumbnailImg: "./thumbnail.webp"
---

# Uptime Kuma

- [uptime-kuma](https://github.com/louislam/uptime-kuma)

![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/fccc8cdd-61fb-4dc8-973a-3e877804f26f)

<br>

도커를 사용하여 매우 간단하게 설치가 가능하고, 웹 서비스 모니터링 툴로 직관적인 UI가 매력적이다.

HTTP, HTTPS, TCP 포트 모니터링이 가능하고, 여러 개의 알림 서비스로 연동도 가능하다.

<br>

## 도커로 설치

- 구축 환경: Ubuntu 22.04
- 도커 설치 필요
  - docker
  - docker compose

<br>


### docker run

**`Docker run` 커맨드로 설치**
```shell
docker run -d -it --restart=always -p 3001:3001 \
-v uptime-kuma:/app/data \
--name uptime-kuma \
louislam/uptime-kuma:1
```

<br>

### Docker Compose

<br>

**Docker Compose로 설치**  
{% include codeHeader.html name="~/uptime-kuma/docker-compose.yaml" %}
```yaml
version: "3.9"

services:
  app:
    image: louislam/uptime-kuma:1
    restart: always
    container_name: app
    volumes:
      - type: volume
        source: "uptime-kuma"
        target: "/app/data"
    ports:
      - target: 3001
        published: 3001
        protocol: tcp
        mode: host
    networks:
      - "kuma-net"

volumes:
  uptime-kuma: {}

networks:
  kuma-net:
    driver: bridge
    external: false
```

<br>

**컨테이너 실행**
```shell
docker-compose up -d --build
```

<br>

**컨테이너 상태 체크**
```shell
docker-compose ps

NAME                COMMAND                  SERVICE             STATUS              PORTS
app                 "/usr/bin/dumb-init …"   app                 running (healthy)   0.0.0.0:3001->3001/tcp, :::3001->3001/tcp
```

<br>

## 세부 설정

컨테이너가 정상적으로 배포되었다면 다음 주소를 브라우저에 입력하여 서비스에 진입해보도록 하자.  
👉 `http://<IP주소>:3001`  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/aea03c88-87ef-475b-969e-5f24ab8e7be0)  
처음 접속하게 되면 관리자 계정을 생성하라는 문구가 뜬다.


<br>

계정을 생성하여 로그인을 하게되면 메인 페이지로 리다이렉션되고, 추가 버튼을 통해 모니터링을 추가할 수 있다.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/a5f00f57-97c6-4bb5-8ca8-2621084a4c9b)

<br>

현재 나는 인디 게임 서버를 도커로 배포하여 운영 중이다.

도커로 운영 중인 서버를 모니터링 하기 위해 RCON 프로토콜의 포트인 `25575:TCP`를 모니터링 시키도록 해보겠다.

도커 컨테이너가 죽게되면 해당 컨테이너 안에서 동작 중인 RCON 프로토콜 또한 같이 죽어버리기 때문에

만약 RCON이 모니터링 되지 않는다면 컨테이너가 죽은 것이 된다.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/03787b58-111d-4245-8968-c500298bab13)


<br>

## 상태페이지 생성

uptime kuma에서는 직관적으로 서버 상태를 확인할 수 있도록 "상태 페이지"를 따로 제공하고 있다.  
![image](https://github.com/user-attachments/assets/a6b0f9b3-ed31-4588-ad1d-b278170db942)

<br>

생성하는 방법은 간단하다.

상태 페이지 타이틀을 만들고 주소를 적절하게 명시해준 후  
![image](https://github.com/user-attachments/assets/dfff9c6b-8f0c-4691-9b15-08a0ccff174e)

<br>

생성해놓은 모니터링을 연동해주면 된다.  
![image](https://github.com/user-attachments/assets/6755f503-01a1-4542-afaa-686cde1651e1)  
그 외에도 상태 페이지를 자세하게 설명해줄 수 있는 항목도 존재하니 알아서 커스텀 해보면 될 것 같다.
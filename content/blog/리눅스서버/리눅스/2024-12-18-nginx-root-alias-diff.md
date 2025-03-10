---
title: "[NGINX] Nginx에서 root와 alias의 차이점 분석하기 - 404 not found 문제 해결"
date: "2024-12-18"
description: ""
section: "지식 공유"
category: "리눅스"
tags: []
thumbnailImg: "./thumbnail.webp"
---

# 개요

최근 Nginx 설정을 하다가 겪은 문제를 해결하면서 `root`와 `alias` 디렉티브의 차이를 제대로 알게 됐다.

처음엔 왜 `root`로 설정하면 404가 뜨고, `alias`로 바꾸니까 잘 되는지 이해가 안 갔는데,

이유를 파고들어보니 꽤 명쾌한 차이가 있었다.

이 글에서 그 경험을 공유하며 두 디렉티브의 동작 방식을 정리해보려고 한다.

<br>

# 문제 상황

nginx의 설정 파일(`/etc/nginx/conf.d/default.conf`)에서 다음과 같은 설정을 하고 있었다.
```shell
server {
    listen 80;
    listen [::]:80;

    server_name mirror.example.com;

    location / {
        root /mirror/mirror/output/;
    }

    location /test {
        root /mirror/proxmox;
        fancyindex on;
    }
}
```

<br>

여기서 `http://mirror.example.com/test`로 접속하면 **404 Not Found** 가 떴다. 

이상했다. `/mirror/proxmox` 디렉토리는 분명 존재하는데 왜 안 될까? 

그러다 `root /mirror/proxmox;`를 `alias /mirror/proxmox;`로 바꾸니까 갑자기 잘 됐다. 

도대체 뭐가 다른 걸까?

<br>

# `root`와 `alias`의 차이

nginx에서 `root`와 `alias`는 파일 경로를 지정하는 디렉티브인데, 요청 URI를 처리하는 방식이 완전 다르다고 한다.

<br>

**1. `root`의 동작**

`root`는 **요청 URI를 지정된 경로에 추가해서** 파일을 찾는다.

위 설정으로 비교해본다면, 다음과 같이 정리할 수 있을 것 같다.

<br>

- `location /test`에 `root /mirror/proxmox;`가 있으니,
- 요청 URL이 `http://mirror.example.com/test`일 때,
- nginx는 `/mirror/proxmox/test`에서 파일을 찾으려고 함.

즉, `root`는 기본 경로를 설정하고, 그 뒤에 요청 URI(`/test`)를 붙여서 최종 경로를 만든다.

근데 내 서버에 `/mirror/proxmox/test`라는 디렉토리가 없었기 때문에 404가 떴던 거다.

<br>


**2. `alias`의 동작**

반면 alias는 요청 URI를 대체한다. 같은 상황에서 비교해보면

<br>

- `location /test`에 `alias /mirror/proxmox;`를 설정하면,
- `http://mirror.example.com/test`로 요청이 와도 /test 부분을 무시하고,
- 바로 `/mirror/proxmox`에서 파일을 찾는다.

그래서 alias로 바꾸니까 `/mirror/proxmox` 디렉토리의 내용이 제대로 보였던 거다. 

내가 원했던 건 /test라는 URL로 `/mirror/proxmox`를 보여주는 거였으니, alias가 맞는 선택이었다.

<br>

# 언제 무엇을 써야 할까?

- **특정 URI에서 다른 경로를 매핑하고 싶을 때**: alias를 사용. 예를 들어, /test로 접근하면 /mirror/proxmox를 보여주고 싶다면 alias가 적합하다.
- **URI를 그대로 경로에 반영하고 싶을 때**: root를 사용. 예를 들어, /test로 접근하면 /mirror/proxmox/test를 보여주고 싶다면 root가 맞다.

<br>

# 추가 팁

`alias`를 사용할 때는 경로 끝에 슬래시(/)를 붙이는 게 좋다고 한다. 

이렇게 하면 디렉토리 매핑이 더 명확해진다
```shell
location /test {
    alias /mirror/proxmox/;
    fancyindex on;
}
```
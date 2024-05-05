---
title:  "[Docker] 컨테이너에서 외부 host로 접근하기 - host.docker.internal"
date: "2023-04-08"
description: "컨테이너 외부 host 접근 방법"
section: "지식 공유"
category: "도커"
tags:
  - Docker
thumbnailImg: "./thumbnail.webp"
---


# ▶︎ host.docker.internal

`host.docker.internal` 이란 무엇일까?

`api-test` 라는 docker 컨테이너가 로컬에서 동작 중이라고 가정할 때 해당 컨테이너가 로컬과 통신할 수 있는 방법은 없을까?

예를 들어보자 , 로컬에 mysql 서버가 동작하고 있고 docker 컨테이너로 간단한 메시지 조회 API 서비스가 동작하고 있을 때 컨테이너에서 로컬의 MySQL 서버와 통신하여 데이터를 DB에 적재하려면 어떤 방법을 사용해야할까?

이런 경우 도커에서 제공하는 `host.docker.internal` 을 사용하여 쉽게 해결할 수 있다!

# ▶︎ 실습

## ‣ 컨테이너 생성

```shell
$ docker run -d -it --name mongodb -p 80:3000 --network api-net mongo:latest
```

<br>

## ‣ 컨테이너 접속

```shell
$ docker exec -it test bash
```

<br>

## ‣ CURL 설치

```shell
$ docker apt-get update -y
$ docker apt-get install -y curl
```

<br>

***

## ‣ 접속 테스트

이제 localhost로 curl 명령을 보내보자

```shell
$ curl localhost:3000
```

<br>

하지만 아래와 같은 오류가 발생한다.
```shell
curl: (7) Failed to connect to localhost port 3000 after 0 ms: Connection refused
```

그렇지만 나는 localhost에 API 서버를 분명히 띄워놨다.
![image](https://user-images.githubusercontent.com/91415701/234299146-bf643f50-8611-4853-86cd-f3cd91a30f1d.png)

<br>

그럼 서버문제일까? 로컬 되돌아와서 curl 명령어를 실행해보자.
```shell
$ exit
$ curl localhost:3000

<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title>String Conversion</title>
  </head>
  <body>
    <form action="/upper" method="POST">
      <label for="word">Enter a word:</label>
      <input type="text" name="word" id="word">
      <button type="submit">Convert to Upper Case</button>
    </form>
    <br>
    <form action="/lower" method="POST">
      <label for="word">Enter a word:</label>
      <input type="text" name="word" id="word">
      <button type="submit">Convert to Lower Case</button>
    </form>
    <br>

  </body>
</html>%
```

정상적으로 받아와지고 있다 ..


<br>

## ‣ 해결

그렇다면 docker container에서 localhost에 어떻게 접근할 수 있을까?

### • 방법 (1)

이 방법은 아주 단순하지만 그다지 좋지 않은 방법이다.

바로 내부 아이피를 사용하는 것인데 Windows에서는 `ipconfig`를 , Mac에서는 `ipconfig getifaddr en0` 을 입력해 간단히 내부아이피를 조회할 수 있다.
```shell
ipconfig getifaddr en0

192.168.219.180
```

<br>

그 다음 위에서 조회한 내부 아이피 주소를 이용하여 접근하면 된다
```shell
$ docker exec -it mongodb bash
$ curl 192.168.219.180:3000

<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title>String Conversion</title>
  </head>
  <body>
    <form action="/upper" method="POST">
      <label for="word">Enter a word:</label>
      <input type="text" name="word" id="word">
      <button type="submit">Convert to Upper Case</button>
    </form>
    <br>
    <form action="/lower" method="POST">
      <label for="word">Enter a word:</label>
      <input type="text" name="word" id="word">
      <button type="submit">Convert to Lower Case</button>
    </form>
    <br>

  </body>
</html>
```  
잘 받아와진다.

<br>

### • 방법 (2)

이 방법은 매우 좋은 방법이고 이 게시글을 작성하게 된 이유다.

바로 `host.docker.internal`을 이용하는 것이다.  
```shell
$ docker exec -it mongodb bash
$ curl host.docker.internal:3000

<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8">
    <title>String Conversion</title>
  </head>
  <body>
    <form action="/upper" method="POST">
      <label for="word">Enter a word:</label>
      <input type="text" name="word" id="word">
      <button type="submit">Convert to Upper Case</button>
    </form>
    <br>
    <form action="/lower" method="POST">
      <label for="word">Enter a word:</label>
      <input type="text" name="word" id="word">
      <button type="submit">Convert to Lower Case</button>
    </form>
    <br>

  </body>
</html>
```  
IP 주소를 사용했었을 때와 동일한 결과를 출력함을 확인할 수 있다.
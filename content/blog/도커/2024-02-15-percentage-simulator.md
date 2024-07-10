---
title:  "[Docker] 배그 최고급 꾸러기 시뮬레이터 배포"
date: "2024-02-20"
description: ""
section: "지식 공유"
category: "도커"
tags:
  - Docker
thumbnailImg: "./thumbnail.webp"
---

# 개요

최고급 꾸러미에 대한 확률 체감을 위한 시뮬레이터 프로그램을 구현하고 도커로 배포하였음.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/3c4d525f-bd49-47c2-9d6a-bf7738c35ec0)


배포 로직은 AWS EC2 인스턴스에 도커를 사용하여 nginx proxy manager를 배포하고

리버스 프록시로 홈 서버에 있는 시뮬레이터 서버를 지정해주었다.

그림으로 간단히 표현하자면 아래와 같다.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/aea9608d-5836-4a38-80d4-6fff1ad5ec58)

<br>

# 소스 코드

[https://github.com/JaehyoJJAng/pubg_percentage](https://github.com/JaehyoJJAng/pubg_percentage)

<br>

# 도커 배포

`Dockerfile`을 아래와 같이 작성
```dockerfile
FROM python:3.10-slim

WORKDIR /usr/src/app

COPY *.txt .
RUN pip install --upgrade pip && pip install -r requirements.txt

COPY . .
EXPOSE 8000

CMD ["uvicorn", "main:app", "--reload", "--host=0.0.0.0"]
```

<br>

`docker-compose.yaml`을 아래와 같이 작성
```yaml
services:
  app:
    build: pubgApp/
    restart: always
    ports:
      - "80:8000"
    volumes:
      - "./pubgApp:/usr/src/app"
    tty: true
    stdin_open: true
    environment:
      - PYTHONUNBUFFERED=1
```

<br>

# npm 연동

리버스 프록시 대상으로 확률 시뮬레이션 애플리케이션이 돌고있는 서버를 지정  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/919a4ea9-40b2-47e9-82f8-f69f2ac7b435)

<br>


# 모니터링

[`goAccess`](https://jaehyojjang.dev/%EB%8F%84%EC%BB%A4%EC%9D%B4%EB%AF%B8%EC%A7%80/2024-02-05-goAccess/) 오픈소스 프로젝트를 사용하여 npm 로그를 모니터링  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/d69c1835-0678-4448-b9ce-4eb0c0b484c0)
---
title: "[Linux] 서버 프로세스 확인하기 (ps)"
date: "2023-03-11"
description: "프로세스"
section: "지식 공유"
category: "리눅스"
tags:
  - ps
thumbnailImg: "./thumbnail.webp"
---

# ▶︎ 프로세스 확인

## ‣ ps -ef

실행중인 프로세스의 전체 목록 출력
```shell
ps -ef
```  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/4cb15f86-2b39-45ac-8820-a3f23a5314c3)

- `-e`: 모든 프로세스 나열
- `f`: 프로세스의 전체 명령어 라인과 함께 실행 중인 사용자, 프로세스 상태 등을 포함한 추가 정보가 표시

<br>

## ‣ ps -eo


모든 프로세스와 실행 시간 출력
```shell
ps -eo pid,comm,lstart
```

- `-o`: 사용자가 지정한 출력 형식으로 결과를 나타냄
- `pid`: 프로세스의 고유 식별자인 Process ID를 의미
- `comm`: 프로세스의 명령어 이름 또는 명령어 경로를 의미
- `lstart`: 프로세스가 시작된 시간을 의미
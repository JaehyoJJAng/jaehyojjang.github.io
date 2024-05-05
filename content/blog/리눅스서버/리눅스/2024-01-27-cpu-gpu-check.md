---
title: "[Linux] CPU 온도 모니터링 도구 - lm-sensors"
date: "2023-08-03"
description: "CPU 온도 모니터링"
section: "지식 공유"
category: "리눅스"
tags:
  - CPU 온도 모니터링
thumbnailImg: "./thumbnail.webp"
---

# ◾️ sensors

- [https://github.com/lm-sensors/lm-sensors](https://github.com/lm-sensors/lm-sensors)

<br>

`lm-sensors`는 CPU를 포함한 모든 센서 칩의 현재 판독값을 표시하는 명령어이다. 기본적으로 Ubuntu와 같은 일부 배포판에 사전 설치되어 제공된다. 설치 방법은 아래와 같다.
```shell
sudo apt-get install -y lm-sensors
```

<br>

아래 명령을 실행하여 시스템의 모든 센서를 감지할 수 있다.
```shell
sudo sensors-detect
```  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/a35f9955-6d52-47eb-b365-6216d29daa99)

<br>

감지되면 다음 명령을 실행하여 CPU 온도, GPU 온도, 팬 속도, 전압 등을 확인할 수 있다.
```shell
sensors
```  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/203e3bea-b60f-4239-ad88-7b6470fde41f)

<br>

`watch` 명령을 이용하여 주기적인 확인도 가능하다.
```shell
watch sensors
```
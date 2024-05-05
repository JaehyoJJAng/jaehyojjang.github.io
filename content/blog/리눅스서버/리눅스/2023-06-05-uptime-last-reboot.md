---
title: "[Linux] 서버 가동시간 및 부팅시간 확인하기"
date: "2023-06-05"
description: "서버 가동시간 조회"
section: "지식 공유"
category: "리눅스"
tags:
  - 가동시간 조회
thumbnailImg: "./thumbnail.webp"
---

# uptime

`uptime` 커맨드는 리눅스 시스템이 실행되고 난 후 부터 지금까지의 시간과 시스템에 로그인된 사용자 수 그리고 시스템 부하율을 표시하는 커맨드이다.

<br>

**사용방법**
```shell
$ uptime
 08:59:46 up 15:58,  1 user,  load average: 1.70, 35.83, 61.21
```

> 참고 - uptime 명령어 결과
>
> 각각 현재시간, 시스템 실행시간, 로그인된 사용자 수, 부하율을 나타냄.
>
> 위의 실행결과를 보면 08:59:46이 현재 시간을 나타내며, 15:58이 시스템의 실행시간을 나타냄  
> 1 user는 한 명의 사용자가 시스템에 로그인된 상태임을 나타내며  
> load average 이하가 각각 1분, 5분, 15분간의 시스템 부하율을 나타냄

<br>

# last reboot

`last reboot` 커맨드는 각 사용자의 로그인 정보 및 시스템의 부팅시간을 표시하는 `last` 커맨드에서 부팅시간만을 표시하는 명령어이다.

<br>

**사용방법**
```shell
$ last reboot
reboot   system boot  4.18.0-477.27.1. Wed Oct 11 16:19   still running
reboot   system boot  4.18.0-477.27.1. Thu Oct  5 07:56 - 20:14 (7+12:18)
reboot   system boot  4.18.0-477.10.1. Wed Oct  4 13:25 - 20:14 (8+06:49)

wtmp begins Wed Oct  4 13:25:09 2023
```

<br>

**`laset reboot` 커맨드를 이용하여 마지막 재부팅시간 확인하기**
```shell
$ last reboot | head -n 1
```
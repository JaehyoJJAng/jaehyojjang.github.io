---
title: "[Linux] 실시간으로 로그 모니터링하는 4가지 방법 - (tail,multitail,lnav,less)"
date: "2023-06-011"
description: "실시간 로그 모니터링 방법"
section: "지식 공유"
category: "리눅스"
tags:
  - 실시간 로그 모니터링
thumbnailImg: "./thumbnail.webp"
---


# 1. tail

- `tail` 커맨드는 파일을 실시간으로 표시하는 가장 일반적인 솔루션이다.

<br>

**1. -f 인수 사용**
```shell
$ tail -f /var/log/messages
```

<br>

**2. `tailf` 커맨드에 -f 인수가 함께 내장되어 있으므로 -f 옵션을 사용할 필요가 없음**
```shell
$ tailf /var/log/messages
```

<br>


**3. 로그 파일의 마지막 두 줄만 실시간으로 보기**
```shell
$ tail -n2 -f /var/log/messages
```

<br>

# 2. Multitail

- 실시간으로 여러 로그 파일 모니터링

<br>

**1. multitail 유틸리티 설치**
```shell
$ yum -y install epel-release
$ apt-get install -y multitail
```

<br>

```shell
$ multitail /var/log/messages /var/log/apache2/error.log
```

<br>

# 3. lnav

- multitail 명령과 유사함

<br>

**1. lnav 유틸리티 설치**
```shell
$ yum -y install epel-release
$ yum install -y lnav
```

<br>

```shell
$ lnab /var/log/messages /var/log/apache2/error.log
```

<br>

# 4. less

```shell
$ less +F /var/log/messages
```
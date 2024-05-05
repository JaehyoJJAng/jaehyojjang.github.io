---
title: "[Linux] CPU, Memory 스트레스 부하주기 - stress"
date: "2023-06-07"
description: "stress"
section: "지식 공유"
category: "리눅스"
tags:
  - stress
thumbnailImg: "./thumbnail.webp"
---

# stress 설치


stress 패키지 설치 전 EPEL 레포지토리 활성화
```shell
$ yum install -y epel-release
```

<br>

stress 패키지 설치
```shell
$ yum install -y stress
```

<br>

# 사용 예시

**1. CPU 부하 주기**
```shell
# 사용 방법
$ stress -c <코어 수>

# 예시
$ stress -c 1
# grep -c processor /proc/cpuinfo 명령어를 통해 CPU 코어 전체 개수 확인 가능
# stress 툴에 코어 수 지정 시 해당 코어는 100%를 사용하게 됨.
```

<br>

**2. Memory 부하 주기**
```shell
# 사용 방법
$ stress --vm <프로세스 수> --vm-bytes <사용할 크기>

# 예시
$ stress --vm 3 --vm-bytes 1024m
```

<br>

**3. HDD 부하 주기**
```shell
# 사용 방법
$ stress --hdd <hdd 수> --hdd-bytes <사용할 크기>

# 예시
$ stress --hdd 3 --hdd-bytes 1024m
```
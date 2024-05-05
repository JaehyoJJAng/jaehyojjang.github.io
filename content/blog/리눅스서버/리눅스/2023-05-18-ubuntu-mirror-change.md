---
title: "[Linux] Ubuntu 22.04 미러 사이트 변경"
date: "2023-05-18"
description: "우분투 미러사이트 변경"
section: "지식 공유"
category: "리눅스"
tags:
  - 미러사이트 변경
thumbnailImg: "./thumbnail.webp"
---

# ▶︎ 변경 가능 미러서버 확인

한국 지역에서 우분투 최초 설치 시 `kr.archive.ubuntu.com`으로 지정되어 있으나 국내에 카카오, 카이스트 등 속도 빠른 미러 서버가 이미 존재하기 때문에 해당 서버로 변경하는 것을 권장한다.
```shell
$ apt update
```  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/e744cea6-654e-40df-8ae7-0e9a36e5c134)

<br>

아래 사이트에서 변경 가능한 미러 서버 확인이 가능하다.  
[https://launchpad.net/ubuntu/+cdmirrors](https://launchpad.net/ubuntu/+cdmirrors)  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/3c0717b6-54c8-4b70-8995-cd90696e0a00)

<br>

# ▶︎ 미러서버 변경

아래 명령어 입력
```shell
sed -i 's/kr.archive.ubuntu.com/mirror.kakao.com/g' /etc/apt/sources.list
```  
`/etc/apt/source.list` 파일에서 `kr.archive.ubuntu.com`을 모두 `mirror.kakao.com`로 치환함.

<br>

## ‣ 테스트

```shell
apt-get update -y
```
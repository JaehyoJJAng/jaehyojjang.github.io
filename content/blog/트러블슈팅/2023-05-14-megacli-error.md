---
title: "[Linux] error while loading shared libraries: libncurses.so.5: cannot open shared object file: No such file or directory"
date: "2023-05-14"
description: "트러블슈팅"
section: "트러블슈팅"
category: "트러블슈팅"
tags:
  - 트러블슈팅
thumbnailImg: "./thumbnail.webp"
---

# 기록

현재 사용중인 OS는 Ubuntu 18.04 LTS 이고, megacli 실행 중 제목과 같은 에러가 발생.

구글 검색하다보니 설치된 패키지들은 64비트이고 32비트 라이브러리를 의존하는 프로그램은 해당 오류가 나올 수 있으니 해당 라이브러리를 설치하라고 되어있었다.

<br>

apt search ncurses로 ncurses5* 과 libncurses5 관련 내용 중 설치 안되어 있는 것이 존재해서 그 중 하나를 설치하였더니 문제 해결됨.
```shell
$ sudo apt-get install -y libncurses5
```
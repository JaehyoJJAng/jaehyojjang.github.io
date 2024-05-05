---
title: "[Git] 로컬 / 원격 브랜치 삭제"
date: "2022-03-11"
description: "Git #13"
section: "지식 공유"
category: "Git"
tags:
  - Git
thumbnailImg: "./thumbnail.webp"
---

# 브랜치 리스트

삭제하기 전 브랜치의 리스트 확인
```shell
$ git branch -a
```

<br>

# 로컬 브랜치 삭제

로컬에 존재하는 브랜치 삭제
```shell
$ git branch -d <브랜치명>
```

```shell
$ git branch -d test_branch
```

<br>

브랜치 삭제 도중 충돌 발생 시 강제로 브랜치 삭제 (`-D`)
```shell
$ git branch -D <브랜치명>
```

<br>

# 원격 브랜치 삭제

```shell
$ git push origin -d <브랜치명>
```
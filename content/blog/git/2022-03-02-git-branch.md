---
title: "[Git] Branch 사용하기 "
date: "2022-03-03"
description: "Git #5"
section: "지식 공유"
category: "Git"
tags:
  - Git
thumbnailImg: "./thumbnail.webp"

---

# Branch

- 하나의 코드 관리 흐름
- **하나의 프로젝트를 여러 갈래로 나누어서 관리 가능**


## Branch 실습

### branch 생성

```shell
$ git branch premium
```

### Branch 삭제하기

```shell
$ git branch -d premium
```

** Branch 강제로 삭제**
```shell
$ git branch -D premium
```


### branch 조회

**로컬 브랜치 목록 조회**
```shell
$ git branch
```

**원격 브랜치 목록 조회**
```shell
$ git branch -r
```

**모든 브랜치 목록 조회**
```shell
$ git branch -a
```


## git checkout

- HEAD가 가리키는 브랜치 변경하기

```shell
$ git checkout premium
```

### 브랜치를 생성함과 동시에 HEAD를 가리키도록 만들기

```shell
$ git checkout -b premium
```
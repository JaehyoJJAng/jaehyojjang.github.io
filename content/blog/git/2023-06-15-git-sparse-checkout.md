---
title: "[Git] Git sparse checkout"
date: "2022-03-10"
description: "Git #12"
section: "지식 공유"
category: "Git"
tags:
  - Git
thumbnailImg: "./thumbnail.webp"
---

# sparse checkout

- git sparse checkout 기능은 **Git 2.25.0** 버전 이상부터 사용 가능

<br>

**git sparse checkout**을 설정하면 내가 원하는 디렉토리 및 파일들만 Working Directory로 가져와서 로컬 PC에 보이도록 할 수 있다.  

<br>

## 사용 방법

**a. 루트에 있는 main.py 파일만 가져올 경우**
```shell
$ git sparse-checkout set /main.py
```

<br>

**b. src/crawl.py 파일만 가져올 경우**
```shell
$ git sparse-checkout set /src/crawl.py
```

<br>

**c. src 디렉토리와 하위 전체 내용 가져올 경우**
```shell
$ git sparse-checkout set /src/
```

<br>

**d. 루트에 있는 main.py 파일과 src 디렉토리 전체를 가져올 경우**
```shell
$ git sparse-checkout set /main.py /src/
```

<br>

## 예제

위 내용을 기반으로 쿠버네티스 모니터링 프로젝트에서 prometheus-2.44.0 과 loki-stack-2.6.1만 로컬 Working Directory로 가져오기 위해 아래처럼 설정을 해보자

<br>

**0. monitoring 프로젝트 생성**
```shell
$ git init ./monitoring
$ cd ./monitoring
$ git config --global init.defaultBranch main
```

<br>

**1. 프로젝트 원격지 주소 설정**
```shell
# 프로젝트 원격 주소 설정
$ git remote add -f origin https://github.com/k8s-1pro/install.git
```

<br>

**2. sparse-checkout 설정**
```shell
$ git config core.sparseCheckout true
```

<br>

**3. ground/k8s-1.27/prometheus-2.44.0 파일만 가져올 수 있도록 .git/info/sparse-checkout 파일에 아래 내용 추가**
```shell
$ echo "ground/k8s-1.27/prometheus-2.44.0" | tee .git/info/sparse-checkout
$ echo "ground/k8s-1.27/loki-stack-2.6.1"  | tee -a .git/info/sparse-checkout
```

<br>

**4. 프로젝트 가져오기**
```shell
$ git pull origin main
```

<br>

**5. 디렉토리 확인하기**
```shell
$ tree -L 3 .
.
`-- ground
    `-- k8s-1.27
        |-- loki-stack-2.6.1
        `-- prometheus-2.44.0
```
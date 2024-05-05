---
title:  "[Jenkins] 프로젝트 배포 중 aws: not found 에러"
date: "2023-05-01"
description: "트러블슈팅"
section: "트러블슈팅"
category: "트러블슈팅"
tags:
  - 트러블슈팅
thumbnailImg: "./thumbnail.webp"
---

<br>

```shell
+ aws ecr get-login-password --region ****
/var/jenkins_home/workspace/build-ecr@tmp/durable-62c78929/script.sh: 2: aws: not found
+ docker login --username AWS --password-stdin ****.dkr.ecr.****.amazonaws.com
Error: Cannot perform an interactive login from a non TTY device
```

<br>

jenkins 서버에 aws cli가 없어서 `aws: not found` 에러가 발생하였음

젠킨스 서버에 aws cli를 설치해주면 된다
```shell
$ sudo apt-get install -y python3-pip
$ pip install --upgrade --user awscli
$ sudo apt-get install -y awscli
```
---
title:  "[Linux] 리눅스에 AWS CLI 설치하기"
date: "2023-06-12"
description: "AWS CLI 설치"
section: "지식 공유"
category: "리눅스"
tags:
  - AWS CLI 설치하기
thumbnailImg: "./thumbnail.webp"
---


# AWS CLI 설치하기

## 1. AWS CLI zip 파일 가져오기
```shell
curl -o "awscliv2.zip" "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip"
```

<br>

## 2. 압축 해제

설치 관리자의 압축을 풉니다. Linux 배포에 기본 제공 unzip 명령이 없는 경우 이와 동등한 명령을 사용하여 압축을 풉니다. 다음 명령 예제는 패키지의 압축을 풀고 현재 디렉터리 아래에 aws라는 디렉터리를 만듭니다.
```shell
unzip awscliv2.zip
```

<br>

## 3. CLI 인스톨

설치 프로그램을 실행합니다. 설치 명령은 새로 압축을 푼 install 디렉터리의 aws이라는 이름의 파일을 사용합니다. 기본적으로 파일은 모두 /usr/local/aws-cli에 설치되고 /usr/local/bin에 심볼 링크가 생성됩니다. 이 명령은 해당 디렉터리에 대한 쓰기 권한을 부여하는 sudo를 포함합니다.
```shell
sudo bash aws/install

You can now run: /usr/local/bin/aws --version
```

<br>

## 4. aws version 확인

다음 명령을 사용하여 설치를 확인합니다.
```shell
aws --version

aws-cli/2.11.15 Python/3.11.3 Linux/5.15.0-1033-aws exe/x86_64.ubuntu.20 prompt/off
```

<br>

# 참고자료

[https://docs.aws.amazon.com/ko_kr/cli/latest/userguide/getting-started-install.html](https://docs.aws.amazon.com/ko_kr/cli/latest/userguide/getting-started-install.html)

# 다른 설치 방법

- AWS CLI는 파이썬에서 실행되므로 서버에 Python3가 설치되어 있어야함

<br>

**pip 설치**  
```shell
$ sudo apt-get install -y python3-pip
```

<br>

**AWS CLI 설치**  
```shell
$ pip install --upgrade --user awscli
$ sudo apt-get install -y awscli
```
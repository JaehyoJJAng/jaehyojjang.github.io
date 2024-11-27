---
title: "[EVE-NG] 스위치(Switch) SSH 접속 설정"
date: "2024-05-01"
description: ""
section: "지식 공유"
category: "eve-ng"
tags:
  - eve-ng
thumbnailImg: "./thumbnail.webp"
---

# 개요

시스코 스위치 SSH 접속 설정 방법을 기록해보려고 한다.

<br>

# 계정 생성

SSH로 접속할 계정을 생성해주자.

필자의 경우, 어드민 계정과 일반 유저용 계정 두 개를 생성하였다.
```shell
ip domain-name domain.com
username testadmin privilege 15 password admin
username testuser privilege 0 password user
```

<br>

# Access list 생성

계정 정보가 알고 있다면 누구나 장비에 접근할 수 있기에,

허가된 장비만 접근할 수 있도록 Access list를 작성해보자.
```shell
access-list 10 permit 192.168.10.70
access-list 10 permit 192.168.10.71
```  
`192.168.10.70`, `192.168.10.71` 대역만 접근할 수 있도록 access-list를 생성하였다.

<br>

# line vty 설정

```shell
line vty 0 4
  access-class 10 in
  login local
  transport input ssh
```  


<br>

# rsa 키 생성

```shell
# RSA 키 값은 1024 비트로 설정하도록 하자 (시스코 권고 값)
crypto key generate rsa
```

<br>

# 테스트

secureCRT를 사용하여 원격 장비(스위치)에 접근해보려고 한다.  
![image](https://github.com/user-attachments/assets/36c0d7bc-f155-48bb-901a-bdffb3c75bc3)

<br>

이전에 생성했던 admin 계정과 패스워드를 입력하면 다음과 같이 스위치에 접근할 수 있다.  
![image](https://github.com/user-attachments/assets/65cf7631-5b46-4282-aca1-dd8e9166c7da)
---
title: "[Linux] Ubuntu 22.04 : netplan apply 시 에러 발생 : permissions for /etc/netplan/01-network-manager-all.yaml are too open."
date: "2023-07-10"
description: "트러블슈팅"
section: "트러블슈팅"
category: "트러블슈팅"
tags:
  - 트러블슈팅
thumbnailImg: "./thumbnail.webp"
---


# 개요

/etc/netplan/01-network-manager-all.yaml 파일의 변경 내용을 적용하기 위해서 `sudo netplan apply` 실행 시 아래와 같은 에러 발생
```shell
permissions for /etc/netplan/01-network-manager-all.yaml are too open. netplan configuration should not be accessible by others. warning:root:cannot call open vswitch: ovsdb-server.service is not running.
```

<br>

# 해결 방법

<br>

/etc/netplan/*.yaml 파일의 기본 권한(622)를 600으로 변경
```shell
chmod 600 /etc/netplan/*.yaml
```  
관련 issue  
[https://askubuntu.com/questions/1477287/need-help-with-a-netplan-configuration-issue](https://askubuntu.com/questions/1477287/need-help-with-a-netplan-configuration-issue)
---
title: "[가상화] VMware Workstation 17 가상화 오류 - \"vmware virtualized intel vt-x/ept is not supported on this platform\""
date: "2023-06-14"
description: "트러블슈팅"
section: "트러블슈팅"
category: "트러블슈팅"
tags:
  - 트러블슈팅
thumbnailImg: "./thumbnail.webp"
---

# 개요

![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/ca6588ca-96f7-42bc-84d7-fe2a737d7c95)  
ESXi 서버 올리려던 중 아래의 에러 발생.  
"vmware virtualized intel vt-x/ept is not supported on this platform"

> Virtualize Intel VT-X/EPT or AMD-V/RVI
> 
> 가상화 엔진에서 CPU가 하이퍼바이저를 지원한다고 가정할 때 실행 모드를 Intel VT-x/EPT 또는 AMD-V/RVI로 강제 실행하도록 VMware에서 지시하는 옵션, 간단히 말하면 CPU에서 지원하는 가상화 성능 향상 기술.

<br>

## 해결 방법

**Hyper-v 기능을 off** 시키면 된다.  
Powershell에서 아래 명령어를 치자.
```shell
bcdedit /set hypervisorlaunchtype off
```  
하지만 위처럼 hyper-v를 off 시키면 도커를 사용할 수가 없게된다.  

<br>

ESXi VM을 사용하는 동안은 hyper-v를 off 시켜놓고 VM을 사용하지 않는 경우에는 hyper-v를 바로 auto로 바꿔줘야 한다.
```shell
bcdedit /set hypervisorlaunchtype auto
```
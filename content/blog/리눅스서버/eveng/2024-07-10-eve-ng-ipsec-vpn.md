---
title: "[EVE-NG] EVE-NG에서 방화벽(Fortigate)을 활용한 IPSec VPN 실습 해보기"
date: "2024-07-10"
description: ""
section: "지식 공유"
category: "eve-ng"
tags:
  - eve-ng
  - 네트워크 구축
thumbnailImg: "./thumbnail.webp"
---

# 개요

이번 실습에서는 EVE-NG 가상 환경에서 라우터를 활용하여 본사와 지사 간에 IPSec VPN을 구성해보는 과정을 기록해보려고 한다.

해당 실습을 통해 VPN의 원리와 설정 방법에 대해 이해하는 시간이 되었으면 한다.

<br>

# 네트워크 구성도

아래는 이번 실습에서 사용할 네트워크 구성도이다.  
![image](https://github.com/user-attachments/assets/4437ca2b-3bf0-4ba4-a760-e24d9cbbe2ff)

- 본사 라우터와 지사 라우터는 공인망에 연결되어 있으며, 서로의 공인 IP 주소를 통해 통신한다.
- IPSec VPN을 통해 본사측 유저(Client)들과 지사측 유저(Client)들이 안정적으로 통신하는 것이 목표이다.

<br>

# 실습 환경 준비

**1. 네트워크 토폴로지 구성**
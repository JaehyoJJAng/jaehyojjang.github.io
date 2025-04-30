---
title:  "[Docker / 모니터링] LibreNMS 설치 및 네트워크 장비 등록하기"
date: "2024-02-22"
description: ""
section: "지식 공유"
category: "도커기반 모니터링"
tags:
  - Docker
thumbnailImg: "../thumbnail.webp"
---

# LibreNMS

- [https://www.librenms.org/](https://www.librenms.org/)

![image](https://github.com/user-attachments/assets/df0a91ea-6e4f-45fd-858f-8a632cf00b99)

<br>

LibreNMS는 강력한 기능과 직관적인 UI로, Cisco 스위치나 라우터 같은 다양한 네트워크 장비를 모니터링하는 데 최적화된 오픈소스 솔루션이다.

<br>

LibreNMS의 특징은 다음과 같다.

- SNMP(Simple Network Management Protocol) 기반으로 데이터를 수집하여, Cisco, Juniper, MikroTik 등 다양한 벤더를 지원함.
- 네트워크 트래픽, 상태, 알림 설정 등 다채로운 기능 제공
- 설치와 유지보수가 간단하며, 커뮤니티 기반으로 지속적 업데이트

<br>

# 1. 도커로 LibreNMS 설치하기

**1. 사전 준비**

- Ubuntu 20.04
- 도커 설치 가능 환경
- Docker 및 Docker Compose 설치

<br>

**2. LibreNMS github 클론**

```shell
# 프로젝트 클론
$ git clone https://github.com/librenms/docker.git

# 컴포즈 파일 있는 경로로 이동
$ cd docker/examples/compose
```

<br>

**3. 컨테이너 실행**

```shell
$ docker-compose up -d
```  
![image](https://github.com/user-attachments/assets/561f25ca-cb60-4936-8db2-c83ec4ebf495)

<br>

# 2. LibreNMS 초기 설정

- 기본 설정: 설치 마법사에서 데이터베이스 정보 입력
- 관리자 계정 생성: 관리자 계정 생성
- 설정 완료: 설정이 완료되면 LibreNMS 대시보드로 이동

<br>

# 3. 네트워크 장비 등록 및 설정

<br>

## 3-1 SNMP 설정

장비가 SNMP를 지원해야 한다. (cisco 장비 기준)
```shell
conf t
snmp-server community public RO
snmp-server host <LibreNMS_IP> public
end
```

<br>

## 3-2. LibreNMS에서 장비 추가

**1. 대시보드에서 Devices > Add Device 클릭**  
![image](https://github.com/user-attachments/assets/2fb9f3d8-01f7-4e60-8aae-9b10f48cc909)


<br>

**2. 다음 정보를 입력**

- `Hostname or IP`: 장비의 IP
- `SNMP Community`: 장비에서 설정한 커뮤니티 문자열 (예: `public`)
- `SNMP Version`: SNMP 버전 (예: `v2c`)

![image](https://github.com/user-attachments/assets/f8f86352-6f14-45dc-90f2-5350db0b0fce)

<br>

**3. 장비 모니터링 확인**

등록한 장비의 대시보드에서 상태, 트래픽, 포트 등을 확인할 수 있다.  
![image](https://github.com/user-attachments/assets/df0a91ea-6e4f-45fd-858f-8a632cf00b99)
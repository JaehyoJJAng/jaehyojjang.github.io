---
title: "[EVE-NG] 소규모 네트워크 환경에서의 백본 구축하기"
date: "2024-06-03"
description: "EVE-NG"
section: "지식 공유"
category: "eve-ng"
tags:
  - eve-ng
thumbnailImg: "./thumbnail.webp"
---

# ▶ 목표

- 10 ~ 20인 정도의 소규모 사무실에서의 네트워크 토폴로지를 직접 구상
- 네트워크 토폴로지를 기반으로 장비 셋팅 및 설정
- 안정적인 운영을 위한 모니터링 툴 도입

요즘 추세의 IT 인프라는 마이크로 서비스 아키텍처의 보편화로 인해 고가용성, 오프-프레미스(Off-Premises) 구성의 중요성과 규모가 점점 커지고 있는 추세이다.

이에 따라 효율적이고 자동화된 지속적 통합 및 지속적 배포 과정이 요구되고 있다.

<br>

그러나, 이번 실습에서는 이러한 뒷 배경들을 머리로 온전히 이해하기 위해서

온-프레미스 환경을 기반으로 직접 네트워크 구상도를 그리고,

필요한 네트워크 장비를 설정하고, 안정적인 네트워크 운영을 위한 네트워크 기술들을 도입하는 과정을 수행한 이후에,

서비스를 배포하고 운영하는것 까지 구현해보려고 한다.

서비스쪽 기술 스택은 `github actions`, `docker`, `docker swarm` 등이 있고,

네트워크쪽 기술 스택은 `VRRP`, `STP`, `Link Aggregation`, `Fortinet(방화벽)` 등이 있다.

<br>

# ▶ 실습 LAB

이번 실습에 사용할 LAB은 아래와 같다.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/18af86bd-2bbf-4236-a82e-78285b6837e0)

<br>

위 LAB을 바탕으로 EVE-NG에서는 아래와 같이 LAB을 구성하였다.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/4a95ea56-39a4-43b4-b00e-611d2d6c8b63)

<br>

# ▶ 요구사항

## ▸ 네트워크

||요구사항|
|-|---------|
|1|백본과 L2 스위치 연결은 Trunk 모드로 구성|
|2|백본 이중화는 VRRP로 구성|
|3|백본 #1과 백본 #2 링크 연결은 LACP로 연결
|4|라우터, 방화벽, 백본은 Static Routing 구성|
|5|IP NAT는 방화벽에서 처리하도록 함.|
|6|사용자와 서버는 VLAN으로 연결|
|7|L2 스위치의 경우 RSTP 모드로 변경|

<br>

## ▸ 서비스

||요구사항|
|-|---------|
|1|웹 서버의 경우 파이썬 기반의 `FastAPI` 백엔드 프레임워크를 사용하여 구축<br>|
|2|FTP 서버의 경우 `sftp`를 사용하여 구축|
|3|사내 도메인 서버를 `bind9`으로 구축|
|4|모니터링 시스템을 도커 기반의 `Zabbix` 오픈소스 프로젝트로 구축|

<br>

# ▶ VLAN 정보

|VLAN|IP|
|------|---------|
|VLAN 10|192.168.100.32/27 (사업부)|
|VLAN 20|192.168.100.64/27 (경영부)|
|VLAN 30|192.168.100.96/27 (전산실 - 서버)|
|VLAN 40|192.168.100.128/27 (전산실 - 개발부)|

<br>

# ▶ 인터페이스 정보

|장비명|인터페이스|IP|
|------|-------|---------|
|방화벽(FORTINET)|port1|DHCP(192.168.219.130)|
|방화벽(FORTINET)|port2|192.168.100.225 255.255.255.248|
|방화벽(FORTINET)|port3|192.168.100.193 255.255.255.224|
|방화벽(FORTINET)|port4|192.168.100.9 255.255.255.252|
|방화벽(FORTINET)|port5|192.168.100.13 255.255.255.252|
|BACKBONE #1|Gi0/0|192.168.100.10 255.255.255.252|
|BACKBONE #1|VLAN 2|192.168.100.17 255.255.255.252|
|BACKBONE #1|VLAN 10|192.168.100.33 255.255.255.224|
|BACKBONE #1|VLAN 20|192.168.100.65 255.255.255.224|
|BACKBONE #1|VLAN 30|192.168.100.97 255.255.255.224|
|BACKBONE #1|VLAN 40|192.168.100.129 255.255.255.224|
|BACKBONE #2|Gi0/0|192.168.100.14 255.255.255.252|
|BACKBONE #2|VLAN 2|192.168.100.18 255.255.255.252|
|BACKBONE #2|VLAN 10|192.168.100.34 255.255.255.224|
|BACKBONE #2|VLAN 20|192.168.100.66 255.255.255.224|
|BACKBONE #2|VLAN 30|192.168.100.98 255.255.255.224|
|BACKBONE #2|VLAN 40|192.168.100.130 255.255.255.224|
|BACKBONE #1,2|VLAN 10 VIP|192.168.100.62 255.255.255.224|
|BACKBONE #1,2|VLAN 20 VIP|192.168.100.94 255.255.255.224|
|BACKBONE #1,2|VLAN 30 VIP|192.168.100.126 255.255.255.224|
|BACKBONE #1,2|VLAN 40 VIP|192.168.100.158 255.255.255.224|
|ADMIN PC|e0|192.168.100.226 255.255.255.248|
|WEB SERVER|e0,e1 - BOND|192.168.100.200 255.255.255.224|
|FTP SERVER|e0|192.168.100.201 255.255.255.224|
|DNS SERVER|e0|192.168.100.140 255.255.255.224|
|NMS SERVER|e0|192.168.100.141 255.255.255.224|

<br>

# ▶ 적용 기술

- Default Routing
- Trunk (Tagging)
- VLAN (Untagging)
- LACP
- VRRP
- Spanning Tree
- L2 Host Port security - BPDU Guard
- Static Routing

<br>

# ▶ 방화벽 설정

**1. ISP 라우터와 연결되어있는 port1 인터페이스에 IP 할당**  
(Port1 인터페이스의 경우 기본 DHCP이지만 장비 On/Off 때마다 IP가 변동되어 웹 접속이 번거로워지므로 STATIC으로 설정하겠음.)  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/cbbd3742-e00f-487d-975a-db88184fb753)  
```shell
config router static
edit 1
set gateway 192.168.219.1 # ISP(인터넷 회선)쪽 게이트웨이 주소
set device port1 # 인터페이스 이름
config system interface
next
end
```

<br>

**1-1 ISP 라우터로부터 IP를 할당받았는지 확인하고 외부로 ping이 가능한지 테스트**
```shell
# IP 할당 확인
get sys int physical port1

# ping 테스트
execute ping 8.8.8.8
```  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/875aed79-d663-45fd-b3e9-773d46cdcfe9)

<br>

**2. Management 스위치와 연결되어있는 port2 인터페이스에 IP 할당**  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/0e09c50d-0270-4a38-ab0e-fea5b8c67d1e)  
```shell
config system interface
edit port2
set ip 192.168.100.225 255.255.255.248
set allowaccess https http ping ssh
next
end
```

<br>

**3. DMZ 스위치와 연결되어있는 port3 인터페이스에 IP 할당**  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/77e00c20-bdc0-46ad-81e4-b391c08c88bc)  
```shell
config system interface
edit port3
set ip 192.168.100.193 255.255.255.224
set allowaccess https http ping ssh
next
end
```

<br>

**4. BackBone1과 연결되어있는 port4 인터페이스에 IP 할당**  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/6cd4cff4-247c-4e9e-a983-7df0d8d1f001)  
```shell
config system interface
edit port4
set ip 192.168.100.9 255.255.255.252
next
end
```

<br>

**5. BackBone2과 연결되어있는 port5 인터페이스에 IP 할당**  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/ecd9779c-9372-482f-a94a-d41bca1d7843)  
```shell
config system interface
edit port5
set ip 192.168.100.13 255.255.255.252
next
end
```

<br>

## ▸ Routing

- Static Routing

Network - Static Routes를 아래와 같이 설정  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/2e694383-a843-447c-88ed-becc76e7cec0)

<br>

## ▸ DMZ 정책 설정

- DMZ 영역 -> 외부로 통신 O - 정방향 NAT
- 외부 -> DMZ 영역 통신 O   - 역방향 NAT
- DMZ -> 내부망 접근 X

<br>

**1. port3(DMZ 영역) 인터페이스의 Role을 DMZ로 설정**  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/172b7df2-fd39-4bf7-bf56-c20f9437f037)

<br>

**2. Policy & Object - Firewall Policy에서 정방향 NAT 정책 설정**  

2-1. 해당 탭으로 이동 후 `Create New` 버튼을 눌러 새로운 정책을 아래와 같이 생성해주자.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/6c856e70-d2a9-4015-a0c9-4b765d4ea542)  
port3(DMZ) 영역에 있는 모든 장비들이 외부로 접근할 수 있도록 설정하였다.

<br>

**3. 역방향 NAT 정책 설정**  

외부에서 웹 서버(192.168.100.200/27)에 80번 포트와 443번 포트로 접근할 수 있도록 역방향 NAT 정책 설정  

3-1. Policy & Object - Virtual IPs를 클릭하여 새로운 가상 IP를 아래와 같이 생성  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/08de29ab-59a6-4579-92c3-8a5957e528d0)  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/31e96395-614a-46d4-b742-a3f2d0203ee7)

- Name: 원하는 이름을 입력 (예: WebServerVIP)
- Interface: 외부 네트워크와 연결된 인터페이스 (예: wan1)
- External IP Address/Range: 외부에서 접근할 공인 IP 주소를 입력
- Mapped IP Address/Range: 내부 웹 서버의 IP 주소를 입력 (예: 192.168.100.200)
- Port Forwarding: 활성화
  - External Service Port: 80
  - Map to Port: 80
- Add Another Mapping:
  - External Service Port: 443
  - Map to Port: 443

<br>

3-2. Policy & Objects의 Firewall Polcy를 클릭하여 새로운 방화벽 정책을 아래와 같이 생성  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/4a8e5259-01b9-4cb4-a7ff-8e3695f8f588)

- Name: 원하는 이름을 입력 (예: DMZ-DNAT)
- Incoming Interface: 외부 네트워크와 연결된 인터페이스 (예: wan1)
- Outgoing Interface: 내부 네트워크(DMZ)와 연결된 인터페이스 (예: dmz)
- Source: All
- Destination: WebServerVIP (앞서 생성한 가상 IP)
- Schedule: always
- Service: HTTP와 HTTPS를 선택
- Action: Accept

이렇게 설정하면 외부에서 오는 80번 포트와 443번 포트의 트래픽을 내부 DMZ 영역의 192.168.100.200 IP 주소로 전달하게 된다.

<br>

## ▸ Management 정책 설정

- Management 영역 -> 내부망 접근 O
- Management 영역 -> DMZ 영역 접근 O

방화벽에서 Management 영역에 대해서 NAT 및 정책 허용을 해주지 않았기 때문에 외부와의 통신은 당연히 되지 않음.

그러므로 내부망과 DMZ 영역 간 통신을 위해 아래와 같이 정책을 생성해주면 됨.  

<br>

**1. Management -> DMZ 영역에 대한 정책 생성**  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/cfc72f6b-6c6d-49e8-9b58-616c505c68ec)

<br>

**2. Management -> Internal(방화벽 Port4) 인터페이스에 대한 정책 생성**  

현재 방화벽이 백본 두 개와 연결이 되어있기 때문에, 백본과 연결된 각각의 인터페이스에 대해서 정책을 설정해줘야 함.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/84f301aa-e290-4983-b9d6-0d1ce64b1a29)

<br>

**3. Management -> Internal(방화벽 Port5) 인터페이스에 대한 정책 생성**  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/bd194433-b66b-42ca-ad19-11f9c8b54e46)

<br>

**4. 어드민 PC에서 DMZ로 접속 테스트**  

정책이 정상적으로 설정되었는지 테스트를 하기 위해 Management 영역에 있는 ADMIN PC에서 DMZ 영역에 있는 웹 서버로 원격 접속해보자.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/91181652-c403-4a02-96dc-5146fe80ea5e)  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/91ef01ad-4ed5-425b-b5f7-6fb0af49436c)  
정상적으로 접근이 되고있다.

<br>

**5. 어드민 PC에서 내부망 서버로 접속 테스트**  

5-1. NMS로 접속 테스트  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/2a4604f8-4836-432f-94e5-91ddaa16dc04)

<br>

## ▸ 내부망 정책 설정

- 내부 -> 외부 접근 O
- 내부 -> DMZ 접근 O

<br>

**1. Internal(Port4) -> Port1(인터넷 회선) 인터페이스에 대한 정책 생성**  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/1b47cc9a-8d04-4494-93e2-99fba6117d34)

<br>

**2. Internal(Port5) -> Port1(인터넷 회선) 인터페이스에 대한 정책 생성**  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/c670cc00-f37c-493d-a1ba-3d24ed74b9a1)

<br>

# ▶ 서버 설정

## ▸ WEB 서버

- WEB 서버 Bonding

**0. 먼저 DMZ 영역에 있는 웹 서버에서 내부 서버(NMS)로 Ping 테스트 (통신이 되지 않아야 정상임.)**
```shell
ping 192.168.100.141
```  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/90e6695b-28d2-4c91-b0f7-cd7c7547e4ac)

<br>

**1. 본딩 모듈 적재**
```shell
modprobe bonding
```

<br.

`lsmod` 명령을 사용하여 본딩 모듈이 적재되었는지 확인
```shell
lsmod | grep 'bonding'
```

<br>

**2. 아래와 같이 bonding 열을 삽입**
```shell
sudo sh -c 'echo bonding >> /etc/modules'
```

<br>

**3. Mode 0의 Bonding 적용**  

3-1. 현재 스위치와 연결된 인터페이스 목록 확인
```shell
ip ad sh | grep 'ens'
```  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/b2626d1c-eb9b-44b5-b03c-860ff5e9bb01)

<br>

`/etc/netplan/*.yaml` 파일을 아래와 같이 수정
```shell
network:
  ethernets:
    ens3:
      dhcp4: false
    ens4:
      dhcp4: false

  bonds:
    bond0:
      dhcp4: false
      interfaces: [ens3, ens4]
      addresses: [192.168.100.200/27]  # 여기에 사용할 IP 주소 및 서브넷 마스크를 입력하세요
      nameservers:
        addresses: [8.8.8.8]  # 필요에 따라 DNS 서버 주소를 입력하세요
      parameters:
        mode: balance-rr # mode 0 채택
        mii-monitor-interval: 1 # 본딩 인터페이스의 링크 모니터링 간격
      routes:
        - to: 0.0.0.0/0
          via: 192.168.100.193 # 네트워크 게이트웨이 IP 주소를 입력하세요

  version: 2
  renderer: NetworkManager
```

<br>

**4. netplan apply 명령을 실행하여 변경사항 적용**
```shell
sudo netplan apply
```

<br>

**5. 본딩이 적용됐는지 확인**
```shell
ip ad sh | grep 'bond0'
```  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/15c5203e-f58b-42d8-b158-77816b774ec7)

<br>

## ▸ FTP 서버

**0. 먼저 DMZ 영역에 있는 FTP 서버에서 내부 서버(NMS)로 Ping 테스트 (통신이 되지 않아야 정상임.)**
```shell
ping 192.168.100.141
```  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/aa83afc4-fb48-4477-899d-59a82ab316be)


<br>

**1. SFTP 구축 (구축 과정 생략)**  
[구축 관련 정보](https://jaehyojjang.dev/%EB%A6%AC%EB%88%85%EC%8A%A4%EC%84%9C%EB%B2%84/%EC%84%9C%EB%B2%84%EA%B5%AC%EC%B6%95/ubuntu-sftp/)


<br>

**2. Internal 영역에 있는 NMS(`192.168.100.141`) 서버에서 SFTP(`192.168.100.201`)로 FTP 접속 테스트**
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/4bc3bb71-6cb5-4199-892f-d30e01bd4ccf)

<br>

## ▸ DNS 서버

**0. 내부망 영역에 있는 DNS 서버에서 DMZ 영역에 있는 SFTP 서버로 Ping 테스트 (통신이 되어야 정상임.)**
```shell
ping 192.168.100.201
```  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/7e1a1d79-2366-4e61-9633-439694f72570)


<br>

**1. DNS 구축 (구축 과정 생략)**  
[구축 관련 정보](https://jaehyojjang.dev/%EB%A6%AC%EB%88%85%EC%8A%A4%EC%84%9C%EB%B2%84/%EC%84%9C%EB%B2%84%EA%B5%AC%EC%B6%95/ubuntu-dns-bind9/)

<br>

**2. DNS 테스트**  

2-1. Internal 영역에 있는 NMS 서버의 브라우저에서 `web.network-project.com`로 접근해서 웹 서버의 서비스가 정상적으로 노출되는지 확인해보자.  

먼저 NMS 서버의 DNS 서버 주소를 아래와 같이 수정해주자.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/d3b9ba8d-75b6-411b-94cf-db2f41d1dcf5)

<br>

그리고 `/etc/resolv.conf` 파일에 nameserver에 DNS 서버 IP를 기입해주자.
```shell
sudo sh -c 'echo "nameserver 192.168.100.140" >> /etc/resolv.conf'
```

<br>

그리고 네트워크 데몬을 재시작하고 `nslookup`을 사용하여 도메인이 정상 작동하는지 테스트해보자.
```shell
nslookup web.network-project.com
```  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/1bef0cfa-22c9-48cb-af2e-a584838597d7)

<br>

브라우저에서도 접속해보자.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/aa0c4a13-a39c-418b-a0f5-7b9f6d133a97)  
정상 작동한다.

<br>

## ▸ NMS 서버

**0. 내부망 영역에 있는 NMS 서버에서 DMZ 영역에 있는 SFTP 서버로 Ping 테스트 (통신이 되어야 정상임.)**
```shell
ping 192.168.100.201
```  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/da44ed4f-a34a-4183-ad35-931b6c2a8641)

<br>

# ▶ L2 스위치 설정

## ▸ 4층 스위치

**1. 스위치간 빠른 연결을 위해 RSTP 모드로 설정**
```shell
spanningtree mode rapid-pvst
```

<br>

**2. 스위치 end device와 연결된 포트 설정**
```shell
int range gi0/2-10 # VLAN 10 port
no shutdown
description #### Business ####
switchport mode # 단일 대역을 사용하기에 access mode 설정
switchport access vlan 10
spanningtree portfast # END Device의 경우 BDPU를 수신하지 않기에 빠른 연결을 위해 STP Portfast 설정
spanningtree bpduguard enable # 루핑 및 BDPU 송/수신 오류 방지 설정. end device 연결 포트에는 필수적으로 해줘야 함.
exit

int range gi0/10-20 # VLAN 20 port
no shutdown
description #### Sales ####
switchport mode
switchport access vlan 20
spanningtree portfast
spanningtree bpduguard enable
```

<br>

**3. BB-1과 연결된 포트 설정**
```shell
int Gi0/0 # BB-1
description #### BB-01 ####
no shut
switchport mode trunk # VLAN 10,20과 통신하기 위해 Trunk로 설정
switchport trunk allowed vlan 10,20
```

<br>

**4. BB-2과 연결된 포트 설정**
```shell
int Gi0/1 # BB-2
description #### BB-02 ####
no shut
switchport mode trunk # VLAN 10,20과 통신하기 위해 Trunk로 설정
switchport trunk allowed vlan 10,20
spanningtree cost 10 # 백본-2 세그먼트는 STP 경로 비용을 넣어주어 Block을 걸어주자.
```

<br>

**5. 관리 IP 할당**
```shell
int vlan 10
desc #### Business ####
ip add 192.168.100.43 255.255.255.224
no ip proxy-arp
no ip redirects
no ip unreachables

int vlan 20
desc #### Business ####
ip add 192.168.100.73 255.255.255.224
no ip proxy-arp
no ip redirects
no ip unreachables
```

<br>

## ▸ 6층 스위치

**1. 스위치간 빠른 연결을 위해 RSTP 모드로 설정**
```shell
spanningtree mode rapid-pvst
```

<br>

**2. 스위치 end device와 연결된 포트 설정**
```shell
int range gi0/2-10 # VLAN 30 port
no shutdown
description #### Development ####
switchport mode
switchport access vlan 30
spanningtree portfast
spanningtree bpduguard enable
exit

int range gi0/10-20 # VLAN 40 port
no shutdown
description #### Server FARM ####
switchport mode
switchport access vlan 40
spanningtree portfast
spanningtree bpduguard enable
```

<br>

**3. BB-1과 연결된 포트 설정**
```shell
int Gi0/0 # BB-1
description #### BB-01 ####
no shut
switchport mode trunk # VLAN 30,40과 통신하기 위해 Trunk로 설정
switchport trunk allowed vlan 30,40
```

<br>

**4. BB-2과 연결된 포트 설정**
```shell
int Gi0/1 # BB-2
description #### BB-02 ####
no shut
switchport mode trunk # VLAN 30,40과 통신하기 위해 Trunk로 설정
switchport trunk allowed vlan 30,40
spanningtree cost 10
```

<br>

**5. 관리 IP 할당**
```shell
int vlan 30
desc #### Development ####
ip add 192.168.100.103 255.255.255.224
no ip proxy-arp
no ip redirects
no ip unreachables

int vlan 40
desc #### Server FARM ####
ip add 192.168.100.133 255.255.255.224
no ip proxy-arp
no ip redirects
no ip unreachables
```

<br>

# ▶ 백본 설정

<br>

## ▸ 백본 #1

**0. STP Root Bridge 설정**
```shell
# 빠른 연결을 위해 RSTP 모드로 변경
spanningtree mode rapid-pvst

# Bridge 선정을 위한 우선순위 낮추기
spanningtree vlan 10,20,30,40 priority 4096
```

**1. VLAN 데이터 생성**
```shell
vlan 10
name Business
vlan 20
name Sales
vlan 30
name Development
vlan 40
name Server_FARM
```

<br>

**2. VLAN 인터페이스 생성**
```shell
int vlan 10
des ### Business ###
ip add 192.168.100.33 255.255.255.224
no ip proxy-arp
no ip redirects
no ip unreachables
vrrp 10 ip 192.168.100.62
vrrp 10 timers learn
vrrp 10 preempt delay minimum 10
vrrp 10 priority 200

int vlan 20
des ### Sales ###
ip add 192.168.100.65 255.255.255.224
no ip proxy-arp
no ip redirects
no ip unreachables
vrrp 10 ip 192.168.100.94
vrrp 10 timers learn
vrrp 10 preempt delay minimum 10
vrrp 10 priority 200

int vlan 30
des ### Development ###
ip add 192.168.100.97 255.255.255.224
no ip proxy-arp
no ip redirects
no ip unreachables
vrrp 10 ip 192.168.100.126
vrrp 10 timers learn
vrrp 10 preempt delay minimum 10
vrrp 10 priority 200


int vlan 40
des ### Server FARM ###
ip add 192.168.100.129 255.255.255.224
no ip proxy-arp
no ip redirects
no ip unreachables
vrrp 10 ip 192.168.100.158
vrrp 10 timers learn
vrrp 10 preempt delay minimum 10
vrrp 10 priority 200
```

<br>

**3. 백본1 - 스위치 인터페이스 설정**
```shell
int g0/3 # 4F Switch
no shut
switchport mode trunk
switchport trunk allowed vlan 10,20

int g1/0 # 6F Switch
no shut
switchport mode trunk
switchport trunk allowed vlan 30,40
```

<br>

**4. 백본1 - 방화벽 인터페이스 설정**
```shell
int gi0/0
desc #### Fortinet (Gi0/0) ####
no switchport # L3 mode로 설정
ip add 192.168.100.10 255.255.255.252
no ip proxy-arp
no ip redirects
no ip unreachables
exit

ip route 0.0.0.0 0.0.0.0 192.168.100.9 # UpLink 방향으로 Default Routing 걸기
```  
방화벽에서 스태틱 라우팅으로 경로를 지정해주었기에 백본에서는 사용자(VLAN10,20,30,40) 대역으로 스태틱 라우팅을 걸어주지 않아도 된다.

만약 사용자 대역에서 외부 통신이 되지 않는다면 방화벽의 스태틱 라우팅을 확인해보도록 하자.

<br>

**4. 백본1 - 백본2 인터페이스 설정**

백본1 - 백본2 연결 구간은 LACP + 스태틱 라우팅으로 묶어 준다.


먼저 백본1 - 백본2 간에 연결한 Connected IP를 VLAN으로 생성하자.
```shell
vlan 2
name BB_LACP

int vlan 2
desc #### BB-02 LACP ####
ip add 192.168.100.17 255.255.255.252
no ip proxy-arp
no ip redirects
no ip unreachables
no shut
```  
VLAN 2번의 경우 사용자 IP가 아닌 Connected IP로 사용되기에 VRRP 설정을 하지 않는다.

<br>

**5. PortChannel 생성**
```shell
int port-channel 1
des #### LACP ####
switchport mode trunk
switchport trunk allowed vlan 2,10,20,30,40

int range g0/1-2 # BB1 - BB2 연결 포트번호
channel-group 1 mode active 
channel-protocol lacp
exit
```

<br>

## ▸ 백본 #2

**0. STP Root Bridge 설정**
```shell
# 빠른 연결을 위해 RSTP 모드로 변경
spanningtree mode rapid-pvst

# Bridge 선정을 위한 우선순위 낮추기
spanningtree vlan 10,20,30,40 priority 8192
```

<br>

**1. VLAN 데이터 생성**
```shell
vlan 10
name Business
vlan 20
name Sales
vlan 30
name Development
vlan 40
name Server_FARM
```

<br>

**2. VLAN 인터페이스 생성**
```shell
int vlan 10
des ### Business ###
ip add 192.168.100.34 255.255.255.224
no ip proxy-arp
no ip redirects
no ip unreachables
vrrp 10 ip 192.168.100.62
vrrp 10 timers learn

int vlan 20
des ### Sales ###
ip add 192.168.100.66 255.255.255.224
no ip proxy-arp
no ip redirects
no ip unreachables
vrrp 10 ip 192.168.100.94
vrrp 10 timers learn

int vlan 30
des ### Development ###
ip add 192.168.100.98 255.255.255.224
no ip proxy-arp
no ip redirects
no ip unreachables
vrrp 10 ip 192.168.100.126
vrrp 10 timers learn

int vlan 40
des ### Server FARM ###
ip add 192.168.100.130 255.255.255.224
no ip proxy-arp
no ip redirects
no ip unreachables
vrrp 10 ip 192.168.100.158
vrrp 10 timers learn
```

<br>

**3. 백본2 - 스위치 인터페이스 설정**
```shell
int g0/3 # 4F Switch
no shut
switchport mode trunk
switchport trunk allowed vlan 10,20

int g1/0 # 6F Switch
no shut
switchport mode trunk
switchport trunk allowed vlan 30,40
```

<br>

**4. 백본2 - 방화벽 인터페이스 설정**
```shell
int gi0/0
desc #### Fortinet (Gi0/0) ####
no switchport # L3 mode로 설정
ip add 192.168.100.14 255.255.255.252
no ip proxy-arp
no ip redirects
no ip unreachables
exit

ip route 0.0.0.0 0.0.0.0 192.168.100.13 # UpLink 방향으로 Default Routing 걸기
```  

<br>

**4. 백본2 - 백본1 인터페이스 설정**

먼저 백본2 - 백본1 간에 연결한 Connected IP를 VLAN으로 생성하자.
```shell
vlan 2
name BB_LACP

int vlan 2
desc #### BB-02 LACP ####
ip add 192.168.100.18 255.255.255.252
no ip proxy-arp
no ip redirects
no ip unreachables
no shut
```  
VLAN 2번의 경우 사용자 IP가 아닌 Connected IP로 사용되기에 VRRP 설정을 하지 않는다.

<br>

**5. PortChannel 생성**
```shell
int port-channel 1
des #### LACP ####
switchport mode trunk
switchport trunk allowed vlan 2,10,20,30,40

int range g0/1-2 # BB1 - BB2 연결 포트번호
channel-group 1 mode active 
channel-protocol lacp
exit
```
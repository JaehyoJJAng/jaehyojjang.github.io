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


# ▶ 개요

10명 정도가 근무하는 사무실에서 백본을 이중화하여 구축한다고 했을 때, 어떠한 방식으로 네트워크 구축을 하고, 토폴로지는 어떻게 구성할 수 있을지 실습해보도록 하자.


# ▶ 실습 LAB

이번 실습에 사용할 LAB은 아래와 같다.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/0d2440b6-d66f-4809-85f7-ac8c6b8d515a)

<br>

위 LAB을 바탕으로 EVE-NG에서는 아래와 같이 LAB을 구성하였다.  


<br>

# ▶ 요구사항

||요구사항|
|-|---------|
|1|백본과 L2 스위치 연결은 Trunk 모드로 구성|
|2|백본 이중화는 VRRP로 구성|
|3|백본 #1과 백본 #2 링크 연결은 LACP로 연결
|4|라우터, 방화벽, 백본은 Static Routing 구성|
|5|IP NAT는 방화벽에서 처리하도록 함.|
|6|사용자와 서버는 VLAN으로 연결|
|7|L2 스위치의 경우 RSTP 모드로 변경|
|8|VLAN 10: 192.168.100.32/27 (사업부)|
|9|VLAN 20: 192.168.100.64/27 (경영부)|
|10|VLAN 30: 192.168.100.96/27 (오퍼레이터 룸)|
|11|VLAN 40: 192.168.100.128/27 (전산실)|

<br>

# ▶ 인터페이스 정보

|장비명|인터페이스|IP|
|------|-------|---------|
|방화벽(FORTINET)|port1|DHCP(192.168.219.130)|
|방화벽(FORTINET)|port2|192.168.100.225 255.255.255.248|
|방화벽(FORTINET)|port3|192.168.100.193 255.255.255.224|
|방화벽(FORTINET)|port4|192.168.100.9 255.255.255.252|
|방화벽(FORTINET)|port5|192.168.100.13 255.255.255.252|
|ADMIN PC|e0|192.168.100.226 255.255.255.248|
|WEB SERVER|e0,e1 - BOND|192.168.100.200 255.255.255.224|
|FTP SERVER|e0|192.168.100.201 255.255.255.224|
|BACKBONE #1|Gi0/0|192.168.100.10 255.255.255.252|
|BACKBONE #2|Gi0/0|192.168.100.14 255.255.255.252|

<br>

# ▶ 적용 기술

- Default Routing
- Trunk (Tagging)
- VLAN (Untagging)
- LACP
- VRRP
- Spanning Tree
- Static Routing

<br>

# ▶ 방화벽 설정

**1. ISP 라우터와 연결되어있는 port1 인터페이스에 IP 할당**  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/cbbd3742-e00f-487d-975a-db88184fb753)  
```shell
config system interface
edit port1
set mode dhcp # port1 인터페이스의 경우 기본이 dhcp 이므로 건드릴 필요는 없음.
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

## ▸ DMZ 정책 설정

- DMZ 영역 -> 외부로 통신 가능 (정방향 NAT)
- 외부 -> DMZ 영역 통신 (역방향 NAT)
- DMZ -> 내부망 접근 불가능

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

- Management 영역 -> 외부 접근 불가능
- 외부 -> Management 영역 접근 불가능
- Management 영역 -> 내부망 접근 가능

<br>

## ▸ 내부망 정책 설정

- 내부 -> 외부 접근 가능
- 외부 -> 내부망 접근 불가능

<br>

# ▶ 웹 서버 Bonding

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

# ▶ L2 스위치 설정

## ▸ 4층 스위치

<br>

## ▸ 6층 스위치

<br>

## ▸ 6층 스위치 (전산실)

<br>

# ▶ 백본 설정

<br>

## ▸ 백본 #1

<br>

## ▸ 백본 #2

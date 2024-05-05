---
title: "[ESXI] ESXi 설정 및 서버 구축하기 (Nat-Gateway)"
date: "2023-06-02"
description: "서버 구축"
section: "지식 공유"
category: "ESXI"
tags:
  - ESXI
thumbnailImg: "./thumbnail.webp"
---

# 1. 네트워크 구성도

![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/4368d286-d3f7-4027-b5e8-b04b7f6e8db2)

<br>

# 2. ESXi 설정

## 2-1. 포트그룹 / VM 이름 변경

VM Network 오른쪽 연필 클릭  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/331d91c0-0ff5-468b-829b-4aee3895b3ec)  

<br>

External로 이름 변경  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/8b0597a4-ea49-4be7-8433-d21031f319b3)

<br>

어댑터를 변경하게 되면 이전에 생성해놨던 VM(CentOS7)에 네트워크 어댑터를 External로 변경해줘야 함.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/46d0c4f8-0672-4710-8019-43344033818b)  
편집 클릭
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/c9c42911-90f9-4b31-9fb3-3b8ec84ceee9)

<br>

변경된 External 포트 그룹에 가상 머신이 정상적으로 들어간 것을 확인할 수 있었다.
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/2a323963-38b4-4642-aa6b-b93bda5ce609)  
보시다시피 현재 vSwitch는 VMware에서 사용하는 Switch(LAN Segment)와 같은 역할을 한다.

<br>

그리고 CentOS7 머신은 Nat-gateway 역할을 할 것이므로 'NGW'로 이름을 바꿔주도록 하자.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/537927ba-a93d-42f3-832f-1fdc99730d03)  

<br>


## 2-2. vSwitch1 추가

새로운 가상 스위치(vSwitch1)를 만들어보자.

<br>


'표준 가상 스위치 추가' 클릭  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/6b85b255-3f6b-4ef9-82bc-2125745672fd)

<br>

이름은 vSwitch1로 지정  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/bd46c6e8-f186-42ac-a545-ffc507607146)

<br>

vSwitch1을 클릭해서 들어오면 아직 포트 그룹이 생성되지 않은 것을 볼 수 있을거다.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/55e3efa1-2702-49fd-ba00-7c74507c8c28)


<br>

## 2-3 포트그룹 추가

'포트그룹 추가' 클릭  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/30552642-07fe-4c80-b81e-c5eb0fe3549b)


> 참고로 Management Network의 활성 포트가 1인 이유는 현재 사용중인 네트워크가 존재하기 때문이다.

<br>

'Internal' 이라는 포트 그룹을 vSwitch1에 매핑 후 생성  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/d3eaa3f3-bac3-4c4c-b9da-e0f75aa0f5a9)  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/e735020a-2128-4497-8e3d-4ec727d7d044)  
다시 vSwitch1로 가서 확인해보면 포트 그룹이 추가된 것을 확인 해볼 수 있다. vSwitch0과 달리 물리적 어댑터를 사용할 수 없는 이유는 [1.네트워크 구성도](#1-네트워크-구성도) 목차를 보면 알 수 있듯이 실제 랜카드와 연결되지 않기 때문이다.

<br>

## 2-4 web01 포트 그룹 설정

CentOS7 머신을 클론한 web01 머신에 포트 그룹을 설정해보자.

<br>

web01 머신에 들어가서 '편집' 클릭  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/6503321d-86ee-4139-8523-e77176e55580)  
web01은 [구성도](#1-네트워크-구성도)에 의해 Internal 이므로 Internal로 설정.


<br>

vSwitch1의 Internal 포트 그룹에 정상적으로 web01이 추가되었음.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/fd88cc72-fcc1-4a26-9aae-1c2d8abf48bd)

<br>

## 2-5 NIC 추가

[구성도](#1-네트워크-구성도)를 보면 NGW 머신의 NIC가 2개이다. 그러므로 하나를 더 추가해줘야 한다.  

<br>

NGW '편집' 클릭  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/31fad068-e3ec-43c2-ba72-6f75efe14f7c)

<br>

네트워크 어댑터 추가 클릭  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/b92e32da-ccc4-4bbe-8563-6eac98b4776a)  

<br>

Internal 랜카드 추가  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/011769bb-6dd6-4fe5-b566-8683404948fa)  

<br>

하드웨어 구성이 아래와 같이 변경됨.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/5c52c1f3-5d11-41ae-a2f7-c870f43394c2)

<br>

NGW 머신에 접속하여 랜카드가 정상적으로 보이는지 확인  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/ec5fe55c-af8f-47c6-abda-fe579d788679)  
ens192, ens224 두 개의 랜카드가 식별됨.

<br>

# 3. Nat-Gateway (NGW)

## 3-1. NGW 랜카드 설정

랜카드 ens192를 static으로 설정
```shell
# 처음 설정 값은 아래 값으로 초기화할 것임.
$ cat > /etc/sysconfig/network-scripts/ifcfg-ens192 << EOF
TYPE=Ethernet
BOOTPROTO=none
NAME=ens192
DEVICE=ens192
ONBOOT=yes
IPADDR=192.168.219.140
NETMASK=255.255.255.0
GATEWAY=192.168.219.1
DNS1=8.8.8.8
DNS2=8.8.4.4
EOF
```

<br>

랜카드 ens224(내부망 NIC) 새로 설정.
```shell
$ cat > /etc/sysconfig/network-scripts/ifcfg-ens224 << EOF
TYPE=Ethernet
BOOTPROTO=none
NAME=ens224
DEVICE=ens224
ONBOOT=yes
IPADDR=10.11.0.1
NETMASK=255.255.255.0
EOF
```

<br>

설정 변경 적용을 위해 네트워크 재시작
```shell
$ systemctl restart network

$ 설정 변경 적용 확인
$ systemctl status network
```  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/88314755-1522-4031-9d94-a63910ac8a8c)

<br>

핑 외부에 넘어가는지 확인
```shell
$ ping -c 3 google.com
```

<br>

# 4. NGW 방화벽 설정

방화벽 확인
```shell
$ firewall-cmd --get-active-zones
public
  interfaces: ens192 ens224
```  
둘 다 public zone에 있음.

<br>

ens192는 external로 ens224는 internal로 배정
```shell
$ nmcli c mod ens192 connection.zone external
$ nmcli c mod ens224 connection.zone internal
```

<br>

ipv4 포워드 설정.
```shell
$ echo "net.ipv4.ip_forward=1" | tee -a /etc/sysctl.conf
net.ipv4.ip_forward=1
```

<br>


# 5. NGW DHCP 설정

DHCP 설치
```shell
$ yum install -y dhcp
```

<br>

dhcpd.conf에 아래 설정 추가
```shell
$ cat >> /etc/dhcp/dhcpd.conf << EOF
ddns-update-style interim;
subnet 10.11.0.0 netmask 255.255.255.0 {
# = 10.11.0.0/24
option routers 10.11.0.1;
option subnet-mask 255.255.255.0;
range dynamic-bootp 10.11.0.100 10.11.0.110;
option domain-name-servers 8.8.8.8, 8.8.4.4;
default-lease-time 7200;
max-lease-time 86400;
}	
EOF
```

<br>

dhcp 시작
```shell
$ systemctl enable --now dhcpd
```  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/2396c43b-60f1-4bf7-a925-a252b2b7f4e3)

<br>


## 5-1. web01에서 IP 할당 테스트

web01 머신에서 DHCP IP를 제대로 할당받아오는지 확인.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/3075af29-4d67-47d6-ac14-8440e8379323)

<br>

NGM에서 dhcp 로그 확인
```shell
$ cat /var/log/messages | grep -i 'dhcp' | tail -n 15
Nov  7 16:56:43 localhost dhclient[910]: DHCPACK from 192.168.121.254 (xid=0x69b0a684)
Nov  7 16:56:43 localhost NetworkManager[779]: <info>  [1699343803.9504] dhcp4 (ens192):   address 192.168.121.145
Nov  7 16:56:43 localhost NetworkManager[779]: <info>  [1699343803.9505] dhcp4 (ens192):   plen 24 (255.255.255.0)
Nov  7 16:56:43 localhost NetworkManager[779]: <info>  [1699343803.9505] dhcp4 (ens192):   gateway 192.168.121.2
Nov  7 16:56:43 localhost NetworkManager[779]: <info>  [1699343803.9505] dhcp4 (ens192):   lease time 1800
Nov  7 16:56:43 localhost NetworkManager[779]: <info>  [1699343803.9505] dhcp4 (ens192):   nameserver '192.168.121.2'
Nov  7 16:56:43 localhost NetworkManager[779]: <info>  [1699343803.9505] dhcp4 (ens192):   domain name 'localdomain'
Nov  7 16:56:43 localhost NetworkManager[779]: <info>  [1699343803.9506] dhcp4 (ens192): state changed bound -> bound
Nov  7 16:56:43 localhost nm-dispatcher: find-scripts: Cannot execute '/etc/NetworkManager/dispatcher.d/12-dhcpd': not executable by owner.
Nov  7 16:56:43 localhost nm-dispatcher: req:1 'dhcp4-change' [ens192]: new request (3 scripts)
Nov  7 16:56:43 localhost nm-dispatcher: req:1 'dhcp4-change' [ens192]: start running ordered scripts...
Nov  7 17:01:48 localhost dhcpd: DHCPREQUEST for 10.11.0.100 from 00:0c:29:c0:f8:4c via ens224
Nov  7 17:01:48 localhost dhcpd: DHCPACK on 10.11.0.100 to 00:0c:29:c0:f8:4c via ens224
```
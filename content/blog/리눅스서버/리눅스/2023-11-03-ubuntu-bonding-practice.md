---
title: "[Linux] Ubuntu 22.04 네트워크 본딩(Bonding) 설정하기 (Netplan)"
date: "2023-07-15"
description: "본딩 설정"
section: "지식 공유"
category: "리눅스"
tags:
  - 본딩 설정
thumbnailImg: "./thumbnail.webp"
---

# ◾️ 사전 준비

- 최소 2개의 NIC(Network Interface Card)가 존재하는 Ubuntu 22.04 또는 Debian 계열 리눅스 서버
- root 계정 또는 sudo 권한을 가진 사용자에 대한 액세스 

<br>

# ◾️ bonding 구성도

![image](https://github.com/JaehyoJJAng/githubio.comment/assets/121369720/875913f4-a30b-4b6a-a6b8-c99424576025)

<br>

# ◾️ bonding 실습

- Ubuntu 또는 Debian 계열 배포판에서 실습 진행
- 이번 게시글에서는 mode0(balance-rr)를 사용하지만 다른 모드를 사용하고 싶은 경우 모드만 바꿔서 참고하면 된다.

<br>

## ▪️ 패키지 설치

- 본딩을 구성하기 위해서는 `ifenslave`, `ethtool` 패키지가 필요하다.

<br>

**A. ifconfig 명령을 통하여 네트워크 인터페이스 확인**
```shell
# net-tools가 설치되지 않은 경우 net-tools 설치 후 실행
sudo apt-get install -y net-tools

ifconfig -a
```  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/121369720/a7421a22-443a-470a-991f-bb807414d77c)  
`ens3`, `ens4`, `ens5` 총 세 개의 네트워크 인터페이스가 확인된다. 해당 인터페이스들을 bond0로 구성할 것이다.

<br>


**B. ifenslave, ethtool 패키지 설치**
```shell
sudo apt-get install ifenslave ethtool
```

<br>

## ▪️ bonding 모듈 적재

**A. lsmod 명령을 통하여 본딩 모듈이 적재 되었는지 확인하도록 하자.**  
(아무런 모듈이 출력되지 않는 경우 `modprobe bonding` 명령어를 통하여 본딩 모듈을 올려주어야 한다.)  
모듈 적재 후 `lsmod` 명령을 통하여 bonding 모듈이 잘 적재되었는지 확인하자.
```shell
lsmod | grep -i "bonding"

# bonding 모듈이 적재 되지 않은 경우 아래 명령어 실행
modprobe bonding
lsmod | grep -i "bonding"
```  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/121369720/c4c23ac1-32d5-4c1d-9108-32646f3385a3)

<br>


**B. cat 명령어를 통하여 /etc/modules 파일을 수정하도록 하자.**  
하기와 같이 'bonding' 열을 삽입  
```shell
sudo sh -c 'cat >> /etc/modules << EOF
bonding
EOF'
```  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/121369720/21ad049a-7843-492d-a3ec-e901f5b30fd9)

<br>

## ▪️ mode 0 (STATIC)

- /etc/netplan 경로에 존재하는 YAML 파일의 이름은 사용자 환경에 따라 달라질 수 있습니다.

<br>

**A. 하기와 같이 기존 인터페이스(ens3,ens4,ens5)의 DHCP 설정을 false로 변경하고 bonds 이하 내용들을 추가하도록 하자.**  
([해당 섹션](#mode-0-static)에서는 bond0 를 STATIC로 설정하여 진행)
```shell
sudo sh -c 'cat >> /etc/netplan/00-installer-config.yaml << EOF
network:
  ethernets:
    ens3:
      dhcp4: false
    ens4:
      dhcp4: false
    ens5:
      dhcp4: false

  bonds:
    bond0:
      dhcp4: false
      interfaces: [ens3, ens4, ens5]
      addresses: [172.16.0.40/27]  # 여기에 사용할 IP 주소 및 서브넷 마스크를 입력하세요
      nameservers:
        addresses: [8.8.8.8, 8.8.4.4]  # 필요에 따라 DNS 서버 주소를 입력하세요
      parameters:
        mode: balance-rr # mode 0 채택
        mii-monitor-interval: 1 # 본딩 인터페이스의 링크 모니터링 간격
      routes:
        - to: default
          via: 172.16.0.33 # 네트워크 게이트웨이 IP 주소를 입력하세요

  version: 2
  renderer: networkd
EOF'
```

<br>

## ▪️ mode 0 (DHCP)

- /etc/netplan 경로에 존재하는 YAML 파일의 이름은 사용자 환경에 따라 달라질 수 있습니다.

<br>

**A. 하기와 같이 기존 인터페이스(ens3,ens4,ens5)의 DHCP 설정을 false로 변경하고 bonds 이하 내용들을 추가하도록 하자.**  
([해당 섹션](#mode-0-dhcp)에서는 bond0 를 DHCP로 설정하여 진행)
```shell
sudo sh -c 'cat > /etc/netplan/00-installer-config.yaml << EOF
network:
  ethernets:
    ens3:
      dhcp4: false
    ens4:
      dhcp4: false
    ens5:
      dhcp4: false
  version: 2
  renderer: networkd

  bonds:
    bond0:
      dhcp4: true
      interfaces: [ens3,ens4,ens5]
      parameters:
        mode: balance-rr # mode 0 채택
        mii-monitor-interval: 1 # 본딩 인터페이스의 링크 모니터링 간격
EOF'
```

<br>

**B. `netplan apply` 명령어로 변경사항을 적용하자.**
```shell
sudo netplan apply
```

<br>

## ▪️ bond 적용 확인

**A. `ifconfig -a` 명령으로 bond0 인터페이스가 생성된 것을 확인해보자.**
```shell
ifconfig -a | grep -A6 -i "^bond"
```  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/121369720/394df98b-6ccf-48a1-9bd1-0e89553ef7c7)

<br>

**A-a. `ethtool bond0` 명령을 통해 bond0 인터페이스의 정보를 확인해볼 수 있다.**
```shell
ethtool bond0
```  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/121369720/d1b9a272-841a-4d78-8751-18b375c06cf1)

<br>

**A-b. 추가적으로 하기의 명령을 통해서도 본딩 상태를 확인할 수 있다.**
```shell
cat /proc/net/bonding/bond0
```  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/121369720/f80e7b1a-fa50-4e1d-ab95-9b1fdadf2ccb)

<br>

# ◾️ bonding mode

- 본딩 모드는 여러가지가 있지만 대표적으로는 mode 0과 mode 1을 가장 많이 사용한다.

|MODE|NAME|
|-----|-----|
|mode=0|balance-rr| 
|mode=1|active-backup|
|mode=2|balance-xor
|mode=3|broadcast|
|mode=4|802.3ad|
|mode=5|balance-tlb|
|mode=6|balance-alb|

<br>

**1. MODE 0 : round-robin**

하나로 묶인 네트워크인터페이스들의 트레픽을 같이 사용 하여 대역폭을 분산 시킬 때 사용 하며  
failover 기능이 제공 됩니다.

<br>

**MODE 1 : active-backup**  

2개의 인터페이스를 하나로 묶었을 경우 하나는 Active 상태에서 대기, 나머지 하나는 Standby 상태에서 대기를 하고 있다가 Active 상태인 인터페이스에 장애가 발생 하였을 경우 Standby 인터페이스가 Active로 활성화 되어 중단 없는 서비스를 제공 할 수 있습니다.

<br>

이외에도 3,4,5,6도 있지만 잘 사용하지 않는 관계로 본 가이드에서는 생략 하도록 하겠으며,

하기의 모드 별 설명 자료를 참고해 보시기 바랍니다.

일반적으로 현업 에서는 대부분 MODE 1 (active-backup) 방식이 가장 많이 사용 됩니다.
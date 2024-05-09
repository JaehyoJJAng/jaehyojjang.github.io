---
title: "[Linux] Ubuntu 네트워크 설정하기"
date: "2023-05-24"
description: "네트워크 설정"
section: "지식 공유"
category: "리눅스"
tags:
  - 네트워크 설정
thumbnailImg: "./thumbnail.webp"
---

# ◾️ Ubuntu 22.04

서버 접속 후 `ifconfig` 명령어로 사용하고 있는 인터페이스 이름을 확인
```shell
ifconfig | grep -i "^en"

# ifconfig not found 발생 시 아래 명령어로 패키지 설치
sudo apt-get install -y net-tools
```

<br>

기본적으로 Ubuntu의 network 관리는 netplan으로 진행되므로, `sudo su`로 root 권한 부여 후 아래 명령어로 network 설정 진입
```shell
sudo su
vim /etc/netplan/01-network-manager-all.yaml
```

<br>

## ▪️ dhcp

dhcp로 IP를 할당 받고싶다면 아래처럼 설정 변경
```yaml
network:
  ethernetes:
    ens3:
      dhcp4: true
  version: 2
  renderer: NetworkManager
```

<br>

## ▪️ static

static로 IP를 할당 받고싶다면 아래처럼 설정 변경
```yaml
network:
  ethernets:
    ens3:
      addresses:
        - "192.168.219.5/24"
      nameservers:
        addresses: [8.8.8.8, 8.8.4.4]
      routes:
        - to: default
          via: 192.168.219.1
  version: 2
  renderer: NetworkManager
```

## ▪️ 변경사항 적용

```shell
sudo netplan apply
```

<br>

# ◾️ Ubuntu 18.04

**interface 확인 (eth0, ens1 ...)**
```shell
$ ip addr

or

$ ifconfig
```

<br>

**인터페이스 파일 찾은 후 vi 에디터로 열기**
```shell
$ find / -name "interfaces" -type f 2>/dev/null -exec sh -c "vi {}" \;
```

<br>

**dhcp를 사용하는 경우 아래와 같이 설정**
```shell
# This file describes the network interfaces available on your system
# and how to activate them. For more information, see interfaces(5).
# The loopback network interface
auto lo
iface lo inet loopback

# The primary network interface
auto eth0
iface eth0 inet dhcp
```

<br>

**static IP 설정 시 아래와 같이 설정**
```shell
# The primary network interface
# This file describes the network interfaces available on your system
# and how to activate them. For more information, see interfaces(5).
# The loopback network interface
auto lo
iface lo inet loopback

# The primary network interface
auto eth0
iface eth0 inet static
address 192.168.121.129
netmask 255.255.255.0
gateway 192.168.121.
dns-nameservers 8.8.8.8
```

<br>

**Network restart(Network 서비스 재시작)**
```shell
$ service networking restart

or 

$ systemctl restart networking
```

<br>

> 💥 Error!
>
> Network 재시작 실패 시 아래 명령어 입력
>
> `ifdown eth0 && ifup eth0` : Remote 접속 상태인 경우 and(&&)문을 붙여줘야 함. 안 그러면 연결 끊김!
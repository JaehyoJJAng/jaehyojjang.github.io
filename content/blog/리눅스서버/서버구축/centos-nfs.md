---
title:  "[CentOS 7] NFS 구축하기"
date: "2023-06-07"
description: "NFS"
section: "지식 공유"
category: "서버구축"
tags:
  - nfs
  - centos7
thumbnailImg: "./thumbnail.webp"
---

# ◾️ NFS

유닉스나 리눅스 환경에서는 NFS 서버를 구축하여 서로간의 디렉토리를 손쉽게 공유할 수 있다

이는 네트워크를 이용하여 여러 서바간의 마운트를 통해 마치 하나의 파일 스토리지처럼 사용하는 기술이다

이는 마치 내 PC에서 다른 로컬드라이브에 접근하는 것 처럼, 컴퓨터 네트워크를 통해 마운트된 다른 서버의 드라이브 파일에 액세스할 수 있도록 해준다  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/ce131459-3bdb-4085-ace5-56e3a1485072)

<br>


## ▪️ 특징

- NFS로 공유한 파일은 일반적인 소유권과 접근 권한이 그대로 적용됨
- 원격으로 접속한 유저가 파일 소유 권한이 있다면, UID를 이용해 파일 조작이 가능
- 루트의 권한을 갖는 사용자가 해당 공유 디렉토리에서 모두 조작 가능함

<br>


# ◾️ NFS 구축하기

## ▪️ Server

**1. nfs 설치**
```shell
# nfs-utils 패키지 있는지 확인
rpm -qa nfs-utils

# nfs-utils 설치
yum install -y nfs-utils
```

<br>

**2. NFS 서비스에 이용될 공유 디렉토리 생성**
```shell
mkdir -p /mnt/nfs-server/data
```

<br>

**3. 공유 디렉토리에 권한 설정**
```shell
chmod 707 -R /mnt/nfs-server
```

<br>

**4. /etc/exports 을 아래와 같이 설정**
```shell
$ vim /etc/exports

# ----- /etc/exports -----
/mnt/nfs-server/data  192.168.121.0/24(rw,sync)
```  
/mnt/nfs-server/data 디렉토리에 대한 접근 권한을 192.168.121.0/24 네트워크 대역에 대해 읽기/쓰기 권한을 줌.

<br>

**5. nfs 설정 파일 편집 (/etc/sysconfig/nfs)**  
아래 서비스들 주석 해제

- `LOCKD_TCPPORT` = 3280322
- `LOCKD_UDPPORT` = 3276957
- `MOUNTD_PORT` = 89263
- `STATD_PORT` = 662

```shell
sed -i '/^#LOCKD_TCPPORT/s/^#//' /etc/sysconfig/nfs
sed -i '/^#LOCKD_UDPPORT/s/^#//' /etc/sysconfig/nfs
sed -i '/^#MOUNTD_PORT/s/^#//' /etc/sysconfig/nfs
sed -i '/^#STATD_PORT/s/^#//' /etc/sysconfig/nfs
```

<br>

**6. exports의 수정 내용 반영**
```shell
exportfs -r # 수정 내용 반영
exportfs -v # NFS 설정 확인
rpcinfo -p  # rpcbind가 사용중인 포트 출력
```

<br>

**7. 서비스 가동**
```shell
systemctl enable --now nfs-server
systemctl enable --now rpcbind

# 서비스 가동 상태 확인
sudo systemctl list-unit-files --type service --state=enabled | grep "nfs"
nfs-server.service                         enabled
nfs.service                                enabled
```

<br>

**8. 방화벽 오픈**
```shell
# TCP: 111,892,2049,32803
firewall-cmd --permanent --zone=public --add-port=111/tcp
firewall-cmd --permanent --zone=public --add-port=892/tcp
firewall-cmd --permanent --zone=public --add-port=2049/tcp
firewall-cmd --permanent --zone=public --add-port=32803/tcp

# UDP: 111,892,2049,32769
firewall-cmd --permanent --zone=public --add-port=111/udp
firewall-cmd --permanent --zone=public --add-port=892/udp
firewall-cmd --permanent --zone=public --add-port=2049/udp
firewall-cmd --permanent --zone=public --add-port=32803/udp

# 방화벽 재시작
firewall-cmd --reload
```

<br>

**8. 마운트가 잘 되었는지 테스트**
```shell
$ showmount -e
Export list for nfs-server:
/mnt/nfs-server/data 192.168.121.*

$ exportfs -v
/mnt/nfs-server/data
		192.168.121.*(sync,wdelay,hide,no_subtree_check,sec=sys,rw,secure,root_squash,no_all_squash)
```

<br>

## ▪️ Client

**1. nfs 설치**
```shell
# nfs-utils 패키지 있는지 확인
rpm -qa nfs-utils

# nfs-utils 설치
yum install -y nfs-utils
```

<br>

**2. NFS 서버에 어떤게 마운트 되어있나 확인**
```shell
showmount -e [NFS 서버의 IP 주소]
showmount -e 192.168.121.130

Export list for 192.168.121.130:
/mnt/nfs-server/data 192.168.121.*
```

<br>

**3. 클라이언트에서 해당 서버 디렉토리와 함께 마운트할 디렉토리를 생성**
```shell
mkdir /home/nfs-client/data
```

<br>

**4. 마운트 시키기**
```shell
# mount -t nfs NFS서버주소:마운트경로 마운트할디렉토리
sudo mount -t nfs 192.168.121.130:/mnt/nfs-server/data /home/nfs-client/data
```
d
<br>

**5. 마운트 잘 되었는지 테스트**
```shell
$ mount | tail -n 1
192.168.121.130:/mnt/nfs-server/data on /home/nfs-client/data type nfs4 (rw,relatime,vers=4.1,rsize=1048576,wsize=1048576,namlen=255,hard,proto=tcp,timeo=600,retrans=2,sec=sys,clientaddr=192.168.121.136,local_lock=none,addr=192.168.121.130)

$ df -h | grep "/home/nfs-client/data"
192.168.121.130:/mnt/nfs-server/data   24G  1.6G   23G   7% /home/nfs-client/data
```

<br>

**6. /etc/fstab에 등록**
```shell
vim /etc/fstab

# --- /etc/fstab ---
192.168.121.130:/home/nfs-server/data /mnt/nfs-client/data nfs sync  0 0
```
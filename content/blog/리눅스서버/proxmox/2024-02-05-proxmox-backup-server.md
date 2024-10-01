---
title: "[Proxmox] PBS(Proxmox Backup Server)를 설치하고 시놀로지 NFS와 연동하기"
date: "2024-02-05"
description: ""
section: "지식 공유"
category: "Proxmox"
tags:
  - Proxmox
thumbnailImg: "./thumbnail.webp"
---

# 개요

홈서버에서 Proxmox를 운영하게 되면서, VM들에 대한 백업을 어떻게 할 것인가에 대해서 고민해봤다.


찾아보니 Proxmox의 VM들을 백업하는 여러 가지 방법들이 존재했다.

<br>

**1. Proxmox 내장 백업 기능 (`Vzdump`)**

Proxmox는 기본적으로 `vzdump` 라는 백업 유틸리티를 제공한다. 이를 통해 VM이나 CT를 백업할 수 있다고 한다.

백업 방식으로는 **스냅샷 방식** 과 **정지된 상태에서 백업** 하는 두 가지 방식이 있고, 

Proxmox 인터페이스에서 직접 백업 일정을 설정할 수도 있다.

<br>

**2. NFS/CIFS에 백업**

NAS와 같은 네트워크 스토리지를 Proxmox에 마운트한 후, VM을 해당 스토리지에 주기적으로 백업할 수 있다.

<br>


**3. Proxmox Backup Server**

Proxmox에서 제공하는 `PBS` 라는 별도의 백업 솔루션을 이용하여 백업하는 방식이다.

이 방법의 경우 VM의 증분 백업을 지원하고, 장기간 데이터를 효율적으로 저장하고 복구도 할 수 있는 백업 솔루션이라고 한다.

<br>

<br>

나에게는 변경 사항에 대해서 실시간으로 백업이 진행되는 것을 원했기에 증분 백업이 가능한 `PBS`를 백업 방식으로 채택하였다.

# Proxmox Backup Server

PBS는 VM, 컨테이너 및 물리적 호스트를 백업 및 복구하기 위한 백업 솔루션이다.

중복이 제거된 증분 백업을 지원함으로써 PBS는 네트워크 부하를 줄이고, 저장 공간을 절약할 수 있다고 한다.

또한 강력한 암호화와 데이터 무결성을 보장하는 방법을 사용하여 신뢰할 수 없는 대상에 대해서도 데이터를 안전하게 백업할 수 있다.  

<br>

# 1. PBS 설치하기

설치 방법은 어렵지 않다.

기존에 VM을 생성해 올리는 것처럼 PBS도 동일하게 진행해주면 된다.

아래 작업들을 순서대로 따라해보자.

<br>

## 1-1. PBS ISO 다운로드

Proxmox Backup Server `ISO` 파일을 아래 링크에서 다운로드 받자.  
[https://www.proxmox.com/en/downloads](https://www.proxmox.com/en/downloads)  
![image](https://github.com/user-attachments/assets/a1fe7365-2fef-48d5-bbc9-6f4478ca71b0)

<br>

ISO를 다운로드 받았다면 Proxmox 시스템에 업로드 해주자.  
![image](https://github.com/user-attachments/assets/8dee4383-c5c7-43bb-9c07-ce7416b6be88)

<br>

## 1-2. VM 생성

생성할 노드를 선택하고 방금 업로드한 PBS ISO를 선택해준다.

PBS 자체의 데이터는 시놀로지의 NFS로 저장할 것이기 때문에 기본 스토리지는 적당하게만 설정해주자.

<br>

"일반"
![image](https://github.com/user-attachments/assets/cf469d77-8c08-4198-8590-0cfdcff9c274)  

<br>

"OS"  
![image](https://github.com/user-attachments/assets/63223b55-0e2d-4b55-a874-252362f53b85)

<br>

"시스템"  
![image](https://github.com/user-attachments/assets/38ab0dfc-2af8-47c1-8448-91cec0b16aa5)

<br>

"디스크"  
![image](https://github.com/user-attachments/assets/5ba3efe6-ad9c-4799-91cd-fbac65acecab)

<br>

## 1-3. 설치

설치 과정은 Proxmox 설치 과정과 거의 비슷하다.

또한, PBS에서도 Raid나 ZFS 사용이 가능하다.

<br>

![image](https://github.com/user-attachments/assets/33e75cd2-531c-4a15-bfa0-069202be6110)  
![image](https://github.com/user-attachments/assets/316b5932-51e2-4fa9-9e1c-2b528e762010)  
![image](https://github.com/user-attachments/assets/f89f7ce3-ca02-4759-9907-3408a71c3659)  
![image](https://github.com/user-attachments/assets/9052f7af-c12a-4cba-a62d-c91500335fca)  
![image](https://github.com/user-attachments/assets/7d699240-42da-4de2-b2c4-b2e98d56f0bb)  
![image](https://github.com/user-attachments/assets/75ac61df-7a0a-4592-ac08-e4b9c23e0e61)  
![image](https://github.com/user-attachments/assets/8334bfe6-2414-4a4c-8abb-c19809960503)  
마지막으로 설정 값 확인 후, `Install` 클릭하면 설치가 진행된다.

<br>

설치가 완료되면 자동으로 재부팅되며, 다음과 같이 Web UI 주소가 출력된다.  
![image](https://github.com/user-attachments/assets/33b8affd-67e3-4291-8778-ec7cc0f8afbf)

<br>

출력된 IP와 포트로 접근하게 되면 아래처럼 관리 UI가 나올 것이다.  
![image](https://github.com/user-attachments/assets/6dd28227-f3fc-4e50-89e5-8c23ebe9e4c8)

<br>

# 2. 데이터 스토어 추가

이제 앞서 설치한 PBS에서 데이터스토어로 시놀로지의 NFS를 사용해보자.

<br>

## 2-1. 시놀로지에서 NFS 저장소 만들기

먼저 사용중인 시놀로지에서 NFS 저장소를 생성해주자.

<br>

아래와 같이 **파일 서비스 -> NFS** 에서 NFS를 활성화 시켜주자.  


<br>

PBS에서 마운트할 공유 폴더를 만들어보자.  
![image](https://github.com/user-attachments/assets/44147562-49ac-4755-8fab-6f21a4f67194)

<br>

생성한 공유 폴더에 **편집 -> NFS 권한 -> PBS 서버의 IP** 를 입력해주고 확인을 누르자.  
![image](https://github.com/user-attachments/assets/9b4741ca-656b-4249-8f5f-e21d0c2f4413)

<br>

그리고 아래의 NFS 마운트 경로를 까먹지 말고 확인해두자.  
![image](https://github.com/user-attachments/assets/d8f6d859-9da1-4531-93a3-2df3dc2a78ed)

<br>

## 2-2. PBS에서 NFS 마운트

이제 PBS에서 위에서 생성한 시놀로지의 공유 폴더로 마운트해보자.

<br>

먼저 PBS의 shell로 이동한 뒤, 기본 패키지를 설치해주자.  
```shell
apt install -y nfs-common
```  
기본적으로 패키지가 설치 되어있지만, 기왕이면 최신 버전으로 만들어주자.

<br>

그리고 아래 과정을 수행하여 마운트할 디렉토리를 만들고 시놀로지의 `/volume1/Proxmox_PBS`로 마운트 해주자.
```shell
mkdir -p /data/pbs_nfs
chown backup:backup /data/pbs_nfs
chmod 755 /data/pbs_nfs
mount <시놀로지IP>:<시놀로지 공유폴더 경로> /data/pbs_nfs
df -h | grep '/volume1'
touch /data/pbs_nfs/test.txt
```  
![image](https://github.com/user-attachments/assets/a004dbeb-3a81-4b21-9df5-71e8b2e3a807)

<br>

시놀로지에서 `Proxmox_PBS` 공유 폴더를 들어가 확인해보면 다음과 같이 `test.txt` 파일이 생성된 것을 볼 수 있다.  
![image](https://github.com/user-attachments/assets/5976e664-17a0-4e04-826b-6386a711af8e)


<br>

이제 PBS가 재부팅 되더라도 NFS가 자동으로 마운트 되도록 아래 명령어를 실행하여 `/etc/fstab`에 추가 설정을 진행해주자.  
```shell
echo "<시놀로지IP>:<시놀로지 공유폴더 경로> /data/pbs_nfs nfs defaults 0 0" >> /etc/fstab
```  
![image](https://github.com/user-attachments/assets/ff65c7a5-e2c3-43c6-9773-bf59b6ac3244)

<br>

## 2-3. PBS에 NFS 데이터 저장소 추가

PBS 메인 UI에서 **데이터스토어 -> 데이터스토어 추가** 를 클릭 후 아래처럼 내용을 작성해주자.  
![image](https://github.com/user-attachments/assets/4218933c-02f0-421d-9283-1a3b698db29f)

- Backing Path: PBS의 마운트 경로를 입력

<br>

### 2-3-1. Permission Denied

아래와 같이 `Permission denied`가 발생한다면 `chmod 755`로 NFS쪽 권한 부여를 추가로 진행해주면 된다.  
![image](https://github.com/user-attachments/assets/ad75b6e8-2cdb-4dee-acb9-e28a6cbd95de)  

```shell
chmod 755 /data/pbs_nfs/.chunks
```

<br>

## 2-4. 사용자 계정 생성 및 권한 부여

사용자 계정을 만든 후 권한 부여를 진행하도록 하겠다.

<br>

**환경설정 -> 접근 제어 -> 사용자 관리 -> 추가 -> 계정 추가**  
![image](https://github.com/user-attachments/assets/3a32f8eb-1d1e-483b-8ebd-315f28b19ca4)


<br>

계정을 생성했으니 권한을 부여해주자.

**데이터스토어 -> PBS_NFS -> 권한 -> 추가 -> 사용자 권한**  
![image](https://github.com/user-attachments/assets/62609308-58e2-40db-a0b9-b53df07e69bc)


<br>

## 2-4. Proxmox VE에 PBS 서버 추가

이제 마지막으로 Proxmox Backup Server를 Proxmox VE에 추가할 수 있도록 설정해보자.

<br>

먼저 PBS 서버의 쉘에서 아래 명령어를 실행해 인증서의 `Fingerprint` 값을 미리 복사해주자.  
```shell
$ proxmox-backup-manager cert info | grep Fingerprint

Fingerprint (sha256): 9d:af:52:28:0e:07:b9:bc:77:4e:0d:ad:9d:49:10:db:3a:93:40:d0:2a:fd:ef:88:11:27:4f:d0:e5:a0:72:a7
```

<br>

그리고 Proxmox VE의 웹 UI로 이동하자. 

그리고 **데이터센터 -> 스토리지 -> 추가 -> Proxmox Backup Server** 를 클릭하자.  
![image](https://github.com/user-attachments/assets/9e023aaa-e5e3-4a4e-bccb-dde3c46874e3)

- ID: 생성할 PBS 이름
- 서버: PBS 서버 IP
- 사용자 이름: PBS에서 생성했던 `사용자 이름@pbs`
- 패스워드: PBS에서 생성했던 사용자의 패스워드
- DataStore: PBS에서 생성했던 데이터스토어 명
- 지문: PBS 서버의 쉘에서 실행했던 `fingerprint` 값

<br>

아래와 같이 정상적으로 보인다면 성공이다.  
![image](https://github.com/user-attachments/assets/48288415-4214-48cf-b16d-101c582a3768)

<br>

VM 백업의 경우 VM에서 데이터스토어를 지정해주면 된다.  
![image](https://github.com/user-attachments/assets/934c7b23-485c-4214-a8f3-d6f8698f493e)
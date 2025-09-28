---
title:  "[Linux] RHCSA v9 취득을 위한 문제 풀이 정리"
date: "2025-08-01"
description: ""
section: "지식 공유"
category: "rhcsa"
tags: []
thumbnailImg: ""
toc: false
---

# 개요

인터넷에서 수집한 덤프를 각색하면서 생소한 내용이거나 어려웠던 문제들을 선별해 저만의 풀이법으로 기록하며 RHCSA 취득을 위한 여정에 떠나보겠습니다!

<br>

사실 자격증 취득이 급한게 아니기도 하고, 주말을 이용해 여유롭게 공부할 계획이라서 문제 풀이 업데이트가 조금 뜸할 수도 있습니다!

<br>

최종 목표는 CKAD, CKA까지! RHCSA부터 힘내서 같이 시작해 봅시다!

<br>

# 1. Network 설정 

**문제 01: `ens18`와 같은 네트워크 인터페이스에 대해 `testprofile` 이라는 이름의 NetworkManager 연결 프로필을 구성하세요. 다음의 정적 설정을 적용하시면 됩니다.**

- IPv4.Address: `192.168.0.1/24`
- IPv6.Address: `fd01::101/64`
- IPv4 Default Gateway: `192.168.0.1`
- IPv6 Default Gateway: `fd01::100`
- IPv4 DNS Servers: `8.8.8.8`, `8.8.4.4`
- IPv6 DNS Server: `fd01::111`
- DNS Search Domain: `example.com`

<br>

먼저, 현재 시스템에 구성된 인터페이스 상태를 확인해보겠습니다.
```shell
nmcli device status

DEVICE  TYPE      STATE          CONNECTION 
ens18   ethernet  연결됨         ens18      
lo      loopback  연결됨 (외부)  lo
```  
현재 구성된 시스템에는 `ens18` 이라는 인터페이스가 존재하네요.

<br>

이제부터 네트워크 설정을 해보겠습니다.

<br>

1. Connection Profile을 생성해주세요.

```shell
nmcli connection add type ethernet con-name testprofile if-name ens3
```

<br>

2. IPv4 주소와 IPv6 주소를 할당해주겠습니다.

```shell
nmcli connection modify testprofile ipv4.addresses 192.168.0.1/24 ipv6.addresses fd01::101/64
```  
IP 할당 해줄 때 서브넷 마스크도 필수로 작성해주셔야 합니다.

<br>

3. IP 주소를 수동(`manual`)로 지정해줍시다.

```shell
nmcli connection modify testprofile ipv4.method manual ipv6.method manual
```  
NetworkManager가 DHCP를 통해 IP 주소를 자동으로 획득하지 않도록 해야합니다.

<br>

4. 기본 게이트웨이 설정하기

```shell
nmcli connection modify testprofile ipv4.gateway 192.168.0.1 ipv6.gateway fd01::100
```

<br>

5. DNS 주소 설정하기

```shell
nmcli connection modify testprofile ipv4.dns "8.8.8.8 8.8.4.4" ipv6.dns fd01::111
```

<br>

6. DNS search domain 추가하기

```shell
nmcli connection modify testprofile ipv4.dns-search example.com ipv6.dns-search example.com
```

<br>

7. 위에서 생성한 `testprofile` 연결 활성화하기

```shell
nmcli connection up testprofile
```

<br>

**검증 해보기**

1. 현재 `connection`이 active 상태인지 확인합시다.

```shell
nmcli connection show --active
```

<br>

2. 생성한 `testprofile` 설정 확인하기

```shell
nmcli -p con show testprofile
```

<br>

3. 인터페이스 주소가 정상적으로 변경 되었는지 확인하기

```shell
ip address show ens18
```

<br>

4. 기본 게이트웨이 확인하기

```shell
ip route show
```

<br>

5. DNS 주소 확인하기

```shell
cat /etc/resolv.conf
```

<br>

6. 외부로 `ping` 날려보기

```shell
ping 8.8.8.8
```

<br>


# 2. 세컨더리 IP 설정


**문제 01: `testprofile`이라는 이름의 연결 프로필에 다음 보조 IPv4를 정적으로 추가해주세요. 기존 설정을 손상시키지 않는 방식으로 이 작업을 수행하셔야 합니다.**

- 보조 IPv4 주소: `10.0.0.5/24`

<br>

1. 활성화된 네트워크 프로필 확인하기

```shell
nmcli connection show --active
```  
현재 활성화된 모든 네트워크 연결 프로필을 출력해서 `testprofile`이 활성 상태인지 확인해볼게요.

<br>

2. 보조 IPv4 주소 추가하기

```shell
nmcli connection modify testprofile +ipv4.addresses 10.0.0.5/24
```

- `+ipv4.addresses` `+` 기호는 다른 구성을 덮어쓰지 않고 기존 주소에 새 IP를 추가합니다. (Secondary)

<br>


3. 업데이트된 연결 활성화

네트워크를 다시 연결합니다.
```shell
nmcli connection up testprofile
```

<br>

또는 다음 명령어로 구성을 다시 로드할 수 있어요.
```shell
nmcli connection reload
```

<br>


4. 새 IP 적용이 안되는 경우 `NetworkManager` 서비스를 재시작해주세요.

```shell
systemctl restart NetworkManager
```

<br>

# 3. root 비밀번호 복구 (rd.break, init=/bin/bash)

**문제 01: 서버의 root 비밀번호를 분실하였습니다. 시스템에 다시 접근하기 위해서 root 비밀번호를 재설정하세요.**

<br>

root 비밀번호를 복구하는 방법에는 `rd.break`, `init=/bin/bash` 두 가지 방식이 있습니다.

<br>

RHEL 9.0 버전으로 올라와서부터 `rd.break`가 안된다는 소문이 있어서,

제가 `rhel.9.3`에서 테스트를 진행해봤습니다.

<br>

`rd.break`, `init=/bin/bash` 두 가지 방식 모두 정상 동작합니다.

그러나 시험 환경에서는 안될 수도 있으므로, 두 가지 방식 다 모두 직접 실습해보는 것을 권장합니다.

<br>

이제부터 각각의 방식에 대한 풀이법을 기록해보겟습니다.

<br>

**복구 모드(Rescue Mode) `rd.break` 방식**

<br>

1. 시스템 재부팅

GRUB 2 부팅 화면에서, 아래쪽 화살표 키를 사용하여 "Advanced options for Red Hat Enterprise Linux"를 선택합니다.  
![image](./rhcsa-01.png)

<br>

2. 커널 부팅 옵션 편집

원하는 커널 버전 선택하고 `e` 키를 눌러서 부팅 옵션을 편집해야 합니다.  
![image](./rhcsa-02.png)

<br>

3. 복구 모드 매개변수 추가

`linux`로 시작하는 줄로 이동하여 `Ctrl+E`를 눌러 줄 끝으로 넘어가주세요.

<br>

그리고 줄 끝에 `rd.break`를 추가합니다.  
(선택 사항: 충돌을 피하기 위해서 `console=` 또는 `vconsole=keymap=` 옵션을 제거할 수 있어요.)  
![image](./rhcsa-03.png)

<br>

4. 비상 셸로 부팅하기

`Ctrl+X`를 눌러서 수정된 매개변수로 부팅하면 비상 셸로 진입이 됩니다!  
![image](./rhcsa-04.png)

<br>

5. 루트 파일시스템을 쓰기 가능으로 다시 마운트

```shell
mount -o remount,rw /sysroot
```

<br>

6. `chroot` 환경으로 진입하기

```shell
chroot /sysroot
```

<br>

7. Root 비밀번호 재설정

```shell
passwd root
```

<br>

8. SELinux 리레이블링 활성화

```shell
touch /.autorelabel
```

<br>

9. 종료 및 재부팅

`Ctrl+D`를 두 번 눌러 `chroot`와 비상 셸을 종료합니다.

<br>

시스템이 재부팅되고, SELinux가 파일 컨텍스트를 리레이블링하여 보안 규정을 준수하도록 합니다!

<br>

**단일 사용자 모드 `init=/bin/bash` 방식 (대안)**


1. 재부팅 및 부팅 매개변수 편집

GRUB 2 부팅 화면에서 커널을 선택하고, `e` 키를 누른 뒤 linux로 시작하는 줄의 끝으로 이동합니다.

<br>

2. 단일 사용자 모드를 위한 부팅 매개변수 수정

`init=/bin/bash`를 추가하고 `ro`를 `rw`로 교체합니다. (선택 사항: console= 또는 vconsole.keymap= 옵션을 제거할 수 있습니다.)  
![image](./rhcsa-05.png)

<br>

3. 단일 사용자 셸로 부팅

`Ctrl+X`를 눌러 변경된 내용으로 부팅합니다.

<br>

4. Root 비밀번호 재설정

```shell
passwd root
```

<br>

5. SELinux 리레이블링 활성화

```shell
touch /.autorelabel
```

<br>

6. 시스템 재부팅

```shell
exec /sbin/init
```

<br>

# 4. YUM/DNF 레포지토리 설정

**문제 01: `/mnt` 디렉토리에 마운트된 RHEL-9 ISO 이미지를 사용하여서 로컬 YUM/DNF 레포지토리를 설정하세요.**

<br>

**이 실습을 진행하려면 시스템에 RHEL-9 ISO 이미지가 있어야 합니다!**

<br>

1. RHEL-9 ISO 이미지 마운트하기

`RHEL-9.iso` 파일을 루프 장비(loop device)로 `/mnt` 디렉토리에 마운트합니다.
```shell
mount -o loop RHEL-9.iso /mnt
```

- `-o loop`: ISO를 루프백 장치로 마운트하도록 지정합니다.
- 루프 장치는 ISO를 물리적 디스크처럼 취급합니다.
- 진행하기 전에 `RHEL-9.iso` 파일이 있는지 확인하세요.

<br>



2. [선택 사항] 마운트 영구 설정

부팅 시 ISO가 자동으로 마운트되도록 설정하고 싶다면 `/etc/fstab`에 마운트 명령어를 다음과 같이 추가해줍시다.
```shell
echo "/path/to/RHEL-9.iso /mnt iso9660 loop 0 0" >> /etc/fstab
```

- `/path/to/RHEL-9.iso`를 실제 ISO 파일 위치로 바꿔주세요. 
- 만약 "`iso9660 defaults`"를 사용하면, 시스템은 `ISO9660` 마운트를 위한 기본 옵션을 적용합니다.
- 만약 "`iso9660 loop`"를 사용하면, ISO 이미지 마운트를 위해 루프백 장치를 사용하도록 명시적으로 지정합니다.
- 두 접근 방식 모두 유효하지만, ISO 파일을 다룰 때는 마운트 과정에 루프백 장치가 사용된다는 것을 명확히 하기 위해 "iso9660 loop" 옵션이 명시적으로 자주 사용됩니다.

<br>

3. 로컬 레포지토리 파일 생성

`/mnt/media.repo` 파일을 `/etc/yum.repos.d/rhel9.repo`로 복사하거나, 새로운 `/etc/yum.repos.d/rhel9.repo` 파일을 생성합니다
```shell
cp /mnt/media.repo /etc/yum.repos.d/rhel9.repo
```

<br>

4. 파일 권한 설정

모든 사용자가 읽을 수 있도록 `/etc/yum.repos.d/rhel9.repo`의 권한을 설정합니다
```shell
chmod 644 /etc/yum.repos.d/rhel9.repo
```

<br>

5. 레포지토리 파일 편집

텍스트 편집기(예: vim)로 `/etc/yum.repos.d/rhel9.repo` 파일을 엽니다.

기존 내용을 다음 내용으로 교체해주세요.
```shell
[InstallMedia-BaseOS]
name=RHEL 9 - BaseOS
metadata_expire=-1
gpgcheck=0
enabled=1
baseurl=file:///mnt/BaseOS/

[InstallMedia-AppStream]
name=RHEL 9 - AppStream
metadata_expire=-1
gpgcheck=0
enabled=1
baseurl=file:///mnt/AppStream/
```

<br>

6. 시스템 캐시 정리

Yum/DNF 및 subscription-manager 캐시를 지웁니다

```shell
dnf clean all
subscription-manager clean
```

**참고**

"This system is not registered"라는 메시지가 나타날 수 있습니다. 

이 메시지를 없애려면 `/etc/yum/pluginconf.d/subscription-manager.conf` 파일을 편집하여 enabled=0으로 설정해주세요. 

<br>

7. 리포지토리 설정 확인:

사용 가능한 리포지토리 목록을 확인해봅시다.

```shell
dnf repolist
```  
![image](./rhcsa-06.png)

<br>
<br>

**문제 02: 아래 제공되는 링크로 YUM 레포지토리를 설정하세요.**

- `BaseOS`: `http://content.example.com/rhel8.0/x86_64/dvd`
- `AppStream`: `http://content.example.com/rhel8.0/x86_64/dvd/AppStream`

<br>

`/etc/yum.repos.d/rhcsa-test.repo` 파일에 다음과 같이 입력하고 저장하기.
```shell
[BaseOS]
name=BaseOS
baseurl=http://content.example.com/rhel9.0/x86_64/dvd/BaseOS
enabled=1
gpgcheck=0

[AppStream]
name=AppStream
baseurl=http://content.example.com/rhel9.0/x86_64/dvd/AppStream
enabled=1
gpgcheck=0
```

<br>

`yum repo` 리스트 확인하기
```shell
yum clean all
yum repolist -v
```

<br>

# 5. SELinux PORT 설정

**문제 1: 비표준 포트 83번에서 실행 중인 웹 서버가 서비스 제공 시 문제를 겪고 있습니다. 다음 조건을 충족하도록 문제를 해결하세요.**

- **1. 시스템의 웹 서버가 `/var/www/html`에 있는 모든 기존 HTML 파일을 제공할 수 있어야 합니다.**
- **2. 웹 서버가 포트 83로 서비스가 되도록 하세요.**
- **3. 웹 서버가 시스템이 시작될 때 자동으로 시작되어야 합니다.**

<br>

현재 테스트 중인 VM 서버에 아파치(`httpd`) 패키지를 설치해주도록 하겠습니다.
```shell
dnf install -y httpd
```

<br>

그리고 문제 요구사항에 맞게 `httpd` 서비스의 `LISTEN` 포트를 83번으로 변경해주도록 합시다.

관련 설정 파일은 `/etc/httpd/conf/httpd.conf` 입니다.

<br>

해당 파일에서 `LISTEN 82`를 `LISTEN 83`으로 변경해주시면 됩니다.

<br> 

변경사항 적용을 위해 서비스를 재시작하겠습니다.
```shell
systemctl restart httpd
```

<br>

## 5-1. could not bind

httpd 서비스의 `LISTEN` 포트를 83번으로 변경하고 서비스를 재시작하니 다음과 같은 에러가 발생합니다.
```shell
$ journalctl -xeu httpd

9월 27 12:32:08 localhost.localdomain httpd[1005]: (13)Permission denied: AH00072: make_sock: could not bind to address [::]:83
9월 27 12:32:08 localhost.localdomain httpd[1005]: (13)Permission denied: AH00072: make_sock: could not bind to address 0.0.0.0:83
```  

<br>

리눅스에서 `1024` 이하 포트는 `root`만 바인딩할 수 있고, 

`httpd`는 보통 `apache` 사용자로 실행되기 때문에 `SELinux` 보안 정책 때문에 차단이 되어버린 것 같습니다.

<br>

RHEL 계열에서 `httpd`는 기본적으로  `80`, `82`, `443` 같은 몇 개의 포트만 허용이 되니까,

다른 포트를 사용하려면 `SELinux` 설정에 `83`번 포트를 추가해줘야 합니다.

<br>

현재 SELinux 설정을 확인해볼까요?
```shell
$ semanage port -l | grep http_port_t
http_port_t                    tcp      82, 80, 81, 443, 488, 8008, 8009, 8443, 9000
```  
역시나 `83`번 포트는 허용되어 있지 않네요.

<br>

아래 명령을 실행하여 포트를 추가해주겠습니다.
```shell
semanage port -a -t http_port_t -p tcp 83
```

<br>

그리고 다시 httpd 서비스를 재시작 해주세요.
```shell
systemctl restart httpd
```

<br>
<br>

그럼 이제 문제 요구사항에 맞게 실습을 진행해보겠습니다.

<br>

`83`번 포트 추가하기
```shell
# 허용 포트 확인
semanage port -l | grep http_port_t

# 83번 포트 추가
semanage port -a -t http_port_t -p tcp 83

# 추가됐는지 다시 확인
semanage port -l | grep http_port_t
```

<br>

방화벽(`firewalld`) 추가 및 재시작
```shell
firewall-cmd --permanent --add-port=83/tcp
firewall-cmd --reload
```

<br>

테스트
```shell
curl http://localhost:83
```

<br>

# 6. 사용자 계정 생성

**문제 1: 아래 요구사항에 맞게 사용자 및 그룹을 생성하세요.**

- `sysadms`라는 그룹을 생성하시오.
- `natasha`와 `harry`라는 사용자를 생성하고, 이들은 보조 그룹 `sysadms`의 멤버가 되도록 하시오.
- `sarah`라는 사용자를 생성하되, 이 사용자는 비대화형(non-interactive) 셸을 사용해야 하며, `sysadms` 그룹의 멤버가 아니어야 한다.
- 모든 사용자의 비밀번호는 `trootent`로 설정하시오.
- `sysadms` 그룹은 서버에서 useradd 명령을 사용할 수 있는 권한을 가져야 한다.
- `harry` 사용자는 sudo 비밀번호 입력 없이 다른 사용자의 비밀번호를 설정할 수 있어야 한다.

<br>


`sysadms` 그룹 생성하기.
```shell
groupadd sysadms
```

<br>

`natasha`와 `harry` 유저 생성하고 해당 유저를 `sysadms`에 소속시키기.
```shell
useradd -G sysadms natasha
useradd -G sysadms harry
```

<br>

`sarah` 사용자 생성
```shell
useradd -s /sbin/nologin sarah
```

<br>

유저 패스워드 설정
```shell
$ passwd <user name>

# 또는
$ echo "trootent" | passwd --stdin natasha
$ echo "trootent" | passwd --stdin harry
$ echo "trootent" | passwd --stdin sarah
```

<br>

`sysadms` 그룹에 및 `harry` 사용자에 대한 `sudo` 권한 설정
```shell
$ visudo

# 다음 내용 추가
%sysadms ALL=(ALL) NOPASSWD:ALL
harry ALL=(ALL) NOPASSWD:/usr/bin/passwd
```


<br>

# 7. Crontab

**문제 1: natasha 사용자로서, 2분마다 실행되며 logger "EX200 in progress" 명령을 수행하는 크론 잡을 설정하시오.**

<br>

`crond` 서비스 활성화 중인지 확인
```shell
systemctl status crond

# 없으면 설치
dnf install -y cronie
systemctl enable --now cronie
```

<br>

crontab 정책 설정
```shell
crontab -u natasha -e

# 아래 내용 추가
*/2 * * * * logger "EX200 in progress"
```

- `*(분)` `*(시)` `*(일)` `*(월)` `*(요일)`

<br>

로그 확인해보기
```shell
tail /var/log/messages
```

<br>

# 8. 협업 디렉토리

**문제 1: 협업 디렉토리를 아래 요구사항에 맞게 설정 하시오.**

- `/home/manager` 디렉터리를 다음과 같은 조건으로 생성하시오.
- `/home/manager`의 그룹 소유권은 `sysadms` 그룹으로 설정되어야 한다.
- `sysadms` 그룹의 모든 구성원은 해당 디렉터리에 대해 전체 권한을 가져야 하지만, `root`를 제외한 다른 사용자들은 접근할 수 없어야 한다.
- 앞으로 `/home/manager` 하위에 생성되는 모든 파일은 동일한 그룹 소유권(`sysadms`)을 가져야 한다.

<br>

`/home/manager` 디렉토리 생성
```shell
mkdir /home/manager
```

<br>

그룹 소유권 변경
```shell
chgrp sysadms /home/manager
```

<br>

디렉토리 권한 수정
```shell
chmod 2770 /home/manager
```

<br>

검증
```shell
$ ls -ld /home/manager
drwxrws---. 2 root sysadms 6  9월 27일  13:20 /home/manager/

# 파일 생성해보기
$ touch /home/manager/test.txt
-rw-r--r--. 1 root sysadms 0  9월 27일  13:49 test.txt
```  
보면 `test.txt` 파일의 그룹이 `sysadms`로 자동 적용되어 생성되는 것을 볼 수 있다.

<br>

# 9. NTP 설정

**문제 1: 아래 요구사항에 맞게 NTP를 설정하시오.**

- 시스템의 시간을 `ntp.example.com` 서버와 동기화하세요.

<br>

RHEL 7 버전부터는 시간 동기화를 위해 기본적으로 Chrony 데몬(`chronyd`)을 사용합니다.

<br>

**1-1. Chrony 패키지 설치 확인**
```shell
rpm -q chrony

# 없으면 설치
yum install -y chrony
```

<br>

**1-2. chrony 설정 파일 수정**

NTP 서버 지정을 위해 Chrony 설정 파일을 다음과 같이 수정해주세요.  
```shell
vim /etc/chrony.conf

# 기본 서버 주소 ntp.example.com로 변경
# Please consider joining the pool (https://www.pool.ntp.org/join.html).
# pool 2.centos.pool.ntp.org iburst # 수정 전
server ntp.example.com iburst # 수정 후
```

- `iburst`
  - 시스템 부팅 시 시간 동기화 속도 높여주는 옵션입니다.

<br>

**1-3. Chrony 서비스 재시작 및 활성화**

```shell
systemctl enable --now chronyd
systemctl status chronyd
```

<br>

**1-4. 동기화 상태 확인 및 시간 동기화**

`chronyc sources` 명령어 사용 시 현재 동기화 중인 시간 서버의 상태 확인이 가능합니다.
```shell
$ chronyc sources

MS Name/IP address         Stratum Poll Reach LastRx Last sample
===============================================================================
^* ntp.example.com              2   6   377    11   -480us[-483us] +/- 15ms

# 시간 동기화 활성화
timedatectl set-ntp true
```
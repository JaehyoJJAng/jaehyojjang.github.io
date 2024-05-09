---
title:  "[CentOS 7] Samba 구축하기"
date: "2023-06-08"
description: "smb 구축"
section: "지식 공유"
category: "서버구축"
tags:
  - samba
  - smb
  - centos7
thumbnailImg: "./thumbnail.webp"
---

# ◾️ Samba

## ▪️ Server

**1. samba 패키지 설치**
```shell
sudo yum update -y
sudo yum install -y samba samba-common-bin
```

<br>

**2. samba 포트 방화벽 허용**
```shell
sudo firewall-cmd --permanent --zone=public --add-service=samb a
sudo firewall-cmd --reload
```

<br>

**3. SELINUX 비활성화**
```shell
sudo vim /etc/selinux/config

# --- /etc/selinux/config ---
SELINUX=disabled
```

<br>

**4. 마운트 디렉토리 생성**
```shell
mkdir -p /mnt/nfs-server/samba-data
```

<br>

**5. 마운트 디렉토리 권한 수정**
```shell
chmod 777 -R /mnt/nfs-server/
```

<br>

**6. 삼바 유저와 패스워드 설정**  
유저 이름은 반드시 현재 로그인한 계정명으로 해야한다
```shell
sudo smbpasswd -a nfs-server
```

<br>

**7. 삼바 설정파일 수정 (/etc/samba/smb.conf)**
```shell
# /etc/samba/smb.conf
[samba]
        comment = My Samba
        path = /mnt/nfs-server/samba-data
        browseable = yes
        guest ok = yes
        read only = no
        create mask = 0777
        public = yes
```

<br>

**7. 설정 마치고 Samaba 재시작**
```shell
sudo systemctl start smb
sudo systemctl enable smb

# samba 서비스 상태 체크
sudo systemctl list-unit-files --type=service --state=enabled | grep "smb"
smb.service                                enabled
```

<br>


### • 관리

**삼바 계정 정보 확인**
```shell
sudo pdbedit -L -v
```

<br>

**삼바 계정 정보 수정**
```shell
sudo usermod (option) (username)
```  

|option|meanning|desciption|
|----|----------|-----------|
|`-c`|Comment|계정 Comment를 수정한다.|
|`-d`|Home Diretory|계정 홈 디렉토리를 수정한다.|
|`-e`|Expiredate|계정 만료 날짜를 수정한다|
|`-L`|Lock User|사용자 계정을 잠근다.|
|`-U`|Unlock|잠금처리되어 있는 계정을 풀어준다.|
|`-h`|Help|명령어 옵션 설명을 표시해준다.|

<br>

# ◾️ 접속

## ▪️ 윈도우

- 윈도우에서 삼바에서 공유한 공유 디렉토리 사용하기 
- 삼바 서버 IP : 192.168.121.130

<br>

**1. CTRL + R 실행**  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/aaa02ed7-11af-4fbb-a06c-0a37f5b8721f)

<br>

### 💥 윈도우 접속 오류

윈도우에서 samba 서버 접속 오류 시 아래 링크 참조  

- [https://m.blog.naver.com/boy4lover/221269161761](https://m.blog.naver.com/boy4lover/221269161761)
- [리눅스 samba 네트워크 액세스 거부 발생](https://nirsa.tistory.com/196)

<br>


## ▪️ 맥북

맥북 데스크탑(바탕화면)이 보이는 화면에서 `Command + K`를 누르자.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/28004c16-2c2b-4cc0-9fdf-a0511edb013b)  
위와 같은 창이 뜨면 samba 서버의 IP를 적어주자.

<br>

정상적으로 접속이 되면 로그인 창이 뜬다.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/0eb8351b-0bc4-4fae-8b39-743b75e90836)

<br>

로그인이 됐다면 필요한 폴더를 마운트 해주면 된다.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/7b8ac077-a199-43c4-968e-f2c9ffd2ae1c)  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/8c702ea3-f9c6-4044-9bf6-42c5d8946f25)
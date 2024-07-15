---
title:  "[Docker] zabbix로 리눅스 서버 모니터링하기"
date: "2024-02-20"
description: "zabbix 모니터링"
section: "지식 공유"
category: "도커"
tags:
  - Docker
thumbnailImg: "./thumbnail.webp"
---

# 개요

오픈 소스 기반 모니터링 도구인 zabbix를 사용하여 운영 중인 리눅스 서버들의 리소스 및 네트워크 상태등을 실시간으로 모니터링 해보려고 한다.

zabbix를 도입하면 아래와 같이 내용들을 모니터링 해볼 수 있다.

- 애플리케이션 상태
- 서비스 상태
- 서버 리소스 (CPU, RAM, Disk ..)
- 네트워크 등 ..


또한, zabbix는 무료이고 사용자가 원하는대로 커스터마이징이 가능하다는 강력한 장점이 존재한다.

알림 기능 또한 잘 구현 되어있어 간편하게 메일이나 문자로 발송할 수도 있고, 디스코드, 텔레그램 등으로 다른 시스템과 연동도 가능하다

하지만 Trigger, Item등 초기에 알아야 할 내용들이 많아 바로 적용이 어렵고, 

오픈 소스이기에 문제 발생 시 지원이 불가능하다는 단점이 존재한다.

<br>

# zabbix 설치

zabbix 설치의 경우 아래 게시글을 참고하도록 하자.  
[Docker로 Zabbix 구축하기](https://jaehyojjang.dev/%EB%8F%84%EC%BB%A4/2024-01-05-zabbix-monitoring/#%EF%B8%8E-zabbix-%EA%B5%AC%EC%B6%95)

<br>

정상적으로 설치가 되었다면 브라우저에서 `http://<IP주소>`로 Zabbix 웹 페이지로 접속할 수 있다.


초기 계정은 `Admin/zabbix`이다.  
![image](https://github.com/user-attachments/assets/131dc957-3908-4ae2-bbf8-45bc00e7ead6)  
로그인에 성공하면 위와 같이 Main 화면으로 리다이렉트 된다.

<br>

# 에이전트 설치

Zabbix 서버를 구축했으니 Agent를 설치하여 모니터링 대상 서버도 모니터링이 되도록 설정해보자.

먼저 zabbix 레포지토리를 설치하자.
```shell
wget https://repo.zabbix.com/zabbix/7.0/debian/pool/main/z/zabbix-release/zabbix-release_7.0-2+debian12_all.deb
sudo dpkg -i zabbix-release_7.0-2+debian12_all.deb
sudo apt update -y
```

<br>

그리고 zabbix agent를 설치해주자.
```shell
sudo apt-get install -y zabbix-agent
```

<br>

zabbix agent process를 시작해주자.
```shell
sudo systemctl enable --now zabbix-agent
sudo systemctl restart zabbix-agent
```

<br>

# 에이전트 설정

에이전트 서버에서 `/etc/zabbix/zabbix_agent2.conf` 파일 내용 중 일부를 아래 내용으로 수정해주자.  
![image](https://github.com/user-attachments/assets/3fc4d951-1aae-4eb7-a69d-bb483c825bee)  
![image](https://github.com/user-attachments/assets/5c655209-6eec-4dd2-8b5c-f2b6c433cdb0)  
위 IP는 zabbix docker가 구동중인 서버의 IP 주소를 적어주면 된다.

<br>

아래 부분에는 에이전트 서버의 호스트 이름을 적어주자.
![image](https://github.com/user-attachments/assets/ce5272cf-f6bd-47c4-932e-d4e535c005db)


<br>

변경된 내용을 적용하기 위해 `zabbix-agent`를 재시작하자.
```shell
sudo systemctl restart zabbix-agent
```

<br>

# 호스트 추가

zabbix 웹 페이지로 돌아가서 호스트를 추가해보자.  
![image](https://github.com/user-attachments/assets/af138f7b-f3aa-4ade-ad85-1fe586a48957)  
오른쪽 위에 '호스트 생성'을 클릭하자.

<br>

![image](https://github.com/user-attachments/assets/ebe05beb-6a32-4285-a29a-2eff59adfdbf)

- 해당 호스트의 이름을 적어주고 Templates에 위와 같이 **Linux by Zabbix agent active**를 찾아 선택해주자.
- Host group의 경우 Linux Server를 선택하자.
- 그리고 인터페이스의 경우 에이전트를 설치한 호스트의 IP 주소를 입력해주면 되고 마지막으로 추가를 눌러주면 끝이다.

<br>

# 결과

그럼 아래와 같이 Dashboard에 정상적으로 서버 목록이 뜨는 것을 볼 수 있을 것이다.  
![image](https://github.com/user-attachments/assets/a6b331a9-db0f-4c8b-bf17-e86168d0624f)  
나는 `devserver` 하나만 agent로 추가한 상태이기 때문에 모니터링 되는 서버는 1개뿐이다.
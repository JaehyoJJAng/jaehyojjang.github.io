---
title: "[Linux] Ubuntu 22.04에서 오픈 소스 프로젝트 미러(Mirror) 서버 운영하기 (feat. Proxmox ISO)"
date: "2024-12-18"
description: ""
section: "지식 공유"
category: "리눅스"
tags: []
thumbnailImg: "./thumbnail.webp"
---

# 개요

오늘 게시글에서는 22.04 서버에서 오픈 소스 프로젝트 미러 서버를 운영하는 방법에 대해서 기록해보려고 합니다.

게시글에서는 Proxmox ISO를 예시로 들며, 미러 서버의 동작 원리부터 설정 과정, 도메인 연결까지 단계별로 정리해보려고 합니다.

<br>

# 미러 서버란 무엇일까?

미러 서버는 원본 서버의 데이터를 복제해서 사용자에게 제공하는 서버에요.

예를 들어, Proxmox 공식 서버에서 ISO 파일이나 패키지를 내려받아 로컬 서버에 저장한 뒤, 이를 다른사람들에게 배포하는 방식이죠!

<br>

보통 해외에 서버를 두고 있는 오픈 소스 프로젝트의 경우 

패키지 파일이나, 기타 설치 파일 등을 받을 때 다운로드 속도가 상당히 느린 것을 경험해본 적이 있을거에요!

미러 서버를 운영하면 다음과 같은 이점을 챙길 수 있어요!

<br>

- 원본 서버의 부하를 줄일 수 있어요.
- 다운로드 속도를 빠르게 제공할 수 있어요.

<br>

# 미러 서버의 동작 원리

- **데이터 동기화**: 원본 서버에서 데이터를 주기적으로 가져와야 해요! (예: `rsync` 사용)
- **콘텐츠 제공**: 동기화된 데이터를 웹 서버(HTTP/HTTPS)나 FTP로 배포해요!
- **리다이렉션**: 사용자 요청을 가까운 미러로 연결해요 (선택 사항)

<br>

제 경우에는 Proxmox ISO를 미러링할 것이기 때문에

**공식 다운로드 서버에서 ISO 파일을 가져와서 내 서버에 저장하고, 이를 웹으로 제공** 하는 식이 되겠죠?


<br>

# 미리 서버 운영을 위한 준비

## 필수 항목

**하드웨어**: 충분한 디스크 공간과 안정적인 네트워크 연결

<br>

디스크 공간은 최대한 많이 확보가 되어야 해요!

제 경우에는 ISO만 미러링 하는 것이기 때문에 큰 용량이 필요하지는 않았어요.

<br>

또한, 미러를 운영하려는 서버 환경의 안정적인 네트워크 연결이 필요해요.

미러 서버 사용자가 늘어난다면 그만큼 안정적인 네트워크 환경이 중요하겠죠? 트래픽이 몰린다면 다운로드 속도 또한 느려질테니까요!


<br>

## 단계별 설정 과정

### 1. 서버 준비

Ubuntu 22.04 서버가 준비되어 있어야겠죠?

준비 되었다면 최신 상태로 업데이트 해줍시다.
```shell
sudo apt update && sudo apt upgrade -y
```

<br>

그리고 미러 데이터를 저장할 디렉토리도 생성해주세요.
```shell
mkdir -p /mirror/proxmox/iso
```

<br>

### 2. 데이터 동기화

**주기적으로 원본 서버로부터 최신 데이터를 받아와야 해요!**

<br>

Proxmox ISO를 가져오기 위해 `rsync`를 사용할거에요!

그리고 데이터를 동기화하는 작업을 쉘 스크립트로 작성해 볼 겁니다!

<br>

먼저 동기화 스크립트를 작성하기 전에 스크립트 파일을 생성해줘요.
```shell
mkdir -p /mirror/proxmox/sync/
touch /mirror/proxmox/sync/sync.sh
```

<br>

그리고 스크립트를 작성해 볼건데 

먼저 코드 한 줄 씩 살펴보고 나중에 전체 코드를 올려볼게요!

<br>

**1. 변수 설정**

```shell
# 동기화할 원본 미러 서버
SyncSource=rsync://download.proxmox.com/iso
```

- `SyncSource`: 원격 rsync 서버의 URL입니다. 여기서는 Proxmox 미러 서버(`download.proxmox.com/iso`)에서 데이터를 가져옵니다.
- 프로토콜은 `rsync://`로, `rsync` 전용 프로토콜을 사용하며, `iso` 디렉토리를 타겟으로 설정했어요!

<br>

```shell
# 파일을 저장할 디렉토리
baseDIR="/mirror/proxmox/iso"
```

- `baseDIR`: 동기화된 파일을 저장할 로컬 디렉토리입니다. `/mirror/proxmox/iso`는 일반적으로 웹 서버에서 파일을 제공하기 위한 경로로 사용됩니다!


<br>

**2. 디렉토리 확인 및 생성**

```shell
if [ ! -d "$baseDIR" ]; then
    echo "$baseDIR 존재하지 않습니다. 폴더를 생성합니다."
    mkdir -p "$baseDIR" || echo "폴더를 생성하는데 실패하였습니다!"; exit 1
fi
```

- `[ ! -d $baseDIR ]`: `$baseDIR`가 디렉토리로 존재하는지 확인합니다. `! -d`는 "디렉토리가 아니다"를 의미하므로, 디렉토리가 없으면 조건문 내부를 실행해요!
- `|| echo "<출력문>"; exit 1`: `mkdir`가 실패하는 경우 오류 메시지를 출력하고 종료해요!

<br>


**3. rsync 명령어 실행**

```shell
rsync --verbose --recursive --times --links --safe-links --hard-links \
--stats --delete-after \
$SyncSource $baseDIR || echo "Failed to rsync from $SyncSource."
```

- `rsync`: 파일 동기화를 위한 도구입니다. 여기서 사용된 옵션들을 하나씩 설명하겠습니다!
  - `--verbose`: 진행 상황을 자세히 출력합니다(상태 메시지 확인 가능).
  - `--recursive`: 하위 디렉토리까지 재귀적으로 동기화합니다.
  - `--times`: 파일의 수정 시간을 유지합니다.
  - `--links`: 심볼릭 링크를 그대로 보존합니다.
  - `--safe-links`: 외부로 연결된 심볼릭 링크는 무시해 보안을 강화합니다.
  - `--hard-links`: 하드 링크를 유지합니다(동일한 파일의 여러 참조를 보존).
  - `--stats`: 동기화 후 통계 정보를 출력합니다(전송된 파일 수 등).
  - `--delete-after`: 소스에 없는 파일을 대상에서 삭제합니다(동기화 후 실행).
- `$SyncSource $baseDIR`: 소스(`rsync://download.proxmox.com/iso`)에서 대상(`mirror/proxmox/iso`)로 데이터를 전송합니다.
- `|| echo "Failed to rsync from $SyncSource."`: rsync가 실패하면 오류를 보고하고 종료합니다.

<br>

**4. 타임스탬프 파일 생성**

```shell
date -u > "$baseDIR/.trace/$(hostname -f)"
```

- `date -u`: 현재 UTC 시간을 출력합니다.
- `>`: 출력을 파일에 덮어씁니다.
- `"$baseDIR/.trace/$(hostname -f)"`: 동기화 디렉토리 내 `.trace` 하위 디렉토리에, 현재 호스트 이름(예: server1.example.com)을 파일명으로 사용해 타임스탬프를 저장합니다.
  - 예: `/mirror/proxmox/iso/.trace/server1.example.com`에 Mon Mar 3 12:00:00 UTC 2025 같은 내용이 기록됨.
- 이 파일은 동기화가 언제 완료되었는지 추적하는 데 사용됩니다.

<br>


**전체 코드**

```shell
#!/usr/bin/bash

SyncSource=rsync://download.proxmox.cmom/iso
baseDIR="/mirror/proxmox/iso"

if [ ! -d "$baseDIR" ]; then
        echo "$baseDIR 존재하지 않습니다. 폴더를 생성합니다."
        mkdir -p "$baseDIR" || echo "폴더 생성 실패!"; exit 1
fi

rsync --verbose --recursive --times --links --safe-links --hard-links \
        --stats --delete-after \
        $SyncSource $baseDIR || echo "Failed to rsync from $SyncSource."
date -u > "$baseDIR/.trace/$(hostname -f)"
```


<br>

**그리고 주기적으로 데이터를 동기화하기 위해서 cron을 설정해 볼건데요!**

<br>

그 전에 스크립트에 실행 권한을 부여해줄게요!
```shell
chmod u+x /mirror/proxmox/sync/mirror.sh
```

<br>

마지막으로 매일 새벽 3시에 자동으로 동기화되도록 `cron`도 아래와 같이 설정해볼게요.
```shell
crontab -e
# 추가
0 3 * * * bash /mirror/proxmox/sync/mirror.sh 1>/dev/null 2>&1
```


<br>

### 3. 웹 서버 설정

Nginx를 설치하고 미러 데이터를 제공할 준비를 해줄게요!
```shell
sudo apt install nginx -y
```

<br>

Nginx 설정 파일을 만들어 디렉토리 목록을 표시하도록 설정할게요.  

<br>

참고로 `nginx-extra`를 설치해서 사용 중이라면 `/etc/nginx/conf.d/default.conf`파일을 수정해주면 됩니다.

<br>

/etc/nginx/sites-available/default
```conf
server {
        listen 80;
        listen [::]:80;

        server_name mirror.example.com;
        root /mirror/output/;

        location / {
        }

        location /proxmox {
                alias /mirror/proxmox/;
                autoindex on;
        }

        location /arch/ {
                alias /mirror/arch/;
                autoindex on;
        }
}
```

<br>

설정을 활성화하고 Nginx를 재시작해요!
```shell
sudo ln -s /etc/nginx/sites-available/default /etc/nginx/sites-enabled/
sudo systemctl restart nginx
```

<br>

### 4. 방화벽 오픈

방화벽을 사용하는 환경이라면 `HTTP` 포트를 오픈해줘야겠죠?
```shell
sudo ufw allow 80
sudo ufw enable
```

<br>

### 5. 테스트

브라우저에서 `http://<서버_IP>`로 접속해서 ISO 파일이 잘 보이는지 확인해봐요!!  
![Image](https://github.com/user-attachments/assets/5c030f50-ede7-448f-aa8f-985412ae8ebe)

<br>
<br>

# 도메인 연결하기

**도메인이 왜 필요할까요?**

`mirror.yourdomain.com` 같은 도메인을 설정하면 사용자 접근이 매우 편리해지죠!

<br>

가령, 카카오는 미러 서버를 `mirror.kakao.com`로 제공해주고 있죠?

<br>


## 설정 방법

- **1. 도메인 구매**: `Gabia`, `GoDaddy` 등에서 도메인을 구입해요!
- **2. DNS 설정**: A 레코드를 추가해 서버 IP와 연결하면 됩니다!

<br>

그리고 `HTTPS` 적용도 하는걸 권장해요!

```shell
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d mirror.yourdomain.com
```  
인증서 만료같은 부분은 자동화 스크립트를 작성해서 만료일자가 다가오면 자동으로 연장되도록 설정하는 방법도 있어요.

<br>


# 알아두면 좋은 팁

- **저장 공간**: 전체 저장소를 미러링하는 경우 용량이 매우 커질 수 있으니 모니터링이 필수에요!
- **네트워크**: 동기화와 다운로드 트래픽을 고려해서 미러 서버를 운영하세요!
- **유지보수**: 동기화 로그를 주기적으로 보는게 좋겠죠? (`/var/log/rsync.log`)


<br>


# 트러블슈팅

## 미러 서버 rsync 미지원 문제


[데이터 동기화](#2-데이터-동기화) 챕터에서 작성했던 스크립트를 실행했을 때

다음과 같은 에러가 출력이 되었어요!
```shell
rsync: [Receiver] failed to connect to download.proxmox.com (103.76.41.50): Connection refused (111)
rsync: [Receiver] failed to connect to download.proxmox.com (2402:1f00:8001:f7a::65): Network is unreachable (101)
rsync error: error in socket IO (code 10) at clientserver.c(139) [Receiver=3.2.7]
Failed to rsync from rsync://download.proxmox.com/iso
```

<br>

Proxmox 공식 사이트는 일반적으로 `rsync` 서버를 제공하지 않고 HTTP/HTTPS를 통해 ISO 파일을 배포하더라구요!

<br>

**그래서 `rsync` 대신 HTTP 다운로드로 변경하였습니다!**  
(\* 만약 미러 서버에서 rsync를 지원한다면 위 스크립트에서 `SyncSource`와 `baseDIR`만 수정해서 사용하면 됩니다!)

```shell
#!/usr/bin/bash

SyncSource="http://download.proxmox.com/iso"
baseDIR="/mirror/proxmox/iso"

if [ ! -d "$baseDIR" ]; then
    echo "$baseDIR 존재하지 않습니다. 폴더를 생성합니다."
    mkdir -p "$baseDIR" || { echo "폴더 생성 실패!"; exit 1; }
fi

wget -r -np -A "*.iso" -P "$baseDIR" "$SyncSource" || echo "Failed to download from $SyncSource."
```  
변경된 스크립트에서 `wget` 각 옵션의 의미가 궁금하다면 [curl / wget 명령어 알아보기](https://jaehyojjang.dev/%EB%A6%AC%EB%88%85%EC%8A%A4%EC%84%9C%EB%B2%84/%EB%A6%AC%EB%88%85%EC%8A%A4/2023-05-19-mirror-server/)를 참고해주세요!
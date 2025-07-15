---
title: "[Linux] Nginx FancyIndex를 사용하여 미러(Mirror) 페이지 예쁘게 표시해보기"
date: "2024-12-17"
description: ""
section: "지식 공유"
category: "리눅스"
tags: []
thumbnailImg: "../thumbnail.webp"
---

# Nginx FancyIndex

Nginx에서는 특정 디렉토리 안에 있는 파일들을 자동으로 정렬해주는 기능이 있어요!
```shell
location / {
  autoindex on;
}
```

<br>

근데 `autoindex`는 너무 단조로워요 ..  
![Image](https://github.com/user-attachments/assets/105952dc-32d1-44af-bfe1-3c5bd3dbae10)

<br>

이러한 단조로움을 `nginx-fancyindex`를 사용해서 개선할 수가 있는데요!

`nginx-fancyindex`는 nginx에서 기본으로 제공하는 단순한 디렉토리 목록(파일 리스트)을 스타일리시하고 기능적으로 개선해주는 모듈이예요!

<br>

기본 디렉토리 인덱스는 위 사진처럼 매우 단조롭지만, 

FancyIndex를 사용하면 HTML 테이블 형식에 스타일과 정렬 기능을 추가할 수 있어요.

예를 들어 파일 이름, 크기, 수정 날짜 등을 보기 좋게 표시할 수도 있구요,

또한 사용자가 html을 직접 커스텀해서 불러올 수도 있답니다!

<br>

# nginx fancyindex 설치 방법

Nginx 자체는 모듈을 동적으로 추가하는 기능이 제한적이라,

FancyIndex를 사용하려면 Nginx를 소스에서 컴파일하거나, 이미 모듈이 포함된 패키지를 설치해야 합니다.

<br>

여기서는 Ubuntu/Debian 환경에서 작업한다고 가정하고 실습을 진행할게요!

OS에 따라 사용 명령어가 달라질 수 있으니 시스템에 맞게 조정해주세요.

<br>


## 패키지 매니저로 설치하기

Ubuntu/Debian 계열에서는 `nginx-extras` 패키지에 FancyIndex 모듈이 포함되어 있어 쉽게 설치할 수 있어요!

<br>

**1. 기존 Nginx 확인 및 제거**

- 이미 nginx가 설치되어 있다면, FancyIndex가 포함된 버전으로 교체해야 해요.

<br>

현재 설치된 nginx 버전을 확인해보죠.
```shell
nginx -V | grep -i "fancyindex"
```  
출력에 `--with-http_fancyindex_module`이 없으면 FancyIndex가 포함되지 않은 버전이에요.

<br>


**2. nginx-extras 설치**

```shell
sudo apt update
sudo apt install nginx-extras
```

<br>

설치 후 버전 확인!
```shell
nginx -V
```  
`--with-http_fancyindex_module`이 포함되어 있다면 성공~ 

<br>

**3. Nginx 재시작**

```shell
sudo systemctl restart nginx
```

<br>

## 도커로 설치하기

FancyIndex는 Nginx 모듈이므로 nginx를 컴파일할 때 해당 모듈을 포함시켜야 합니다.

그러나 도커 기반의 기본 nginx 이미지에는 FancyIndex 모듈이 포함되지 않으므로 직접 커스텀 이미지를 빌드해야 하죠.

<br>

굳이 커스텀으로 빌드를 해도 되나, 이미 누군가가 그런 귀찮은 작업을 대신 해줬습니다.

도커 환경에서 `FancyIndex`를 사용하고 싶다면 이분이 만드신 [byjg/docker-nginx-extras](https://github.com/byjg/docker-nginx-extras) 도커 이미지를 기반으로,

nginx를 배포하시면 됩니다.

<br>

# nginx 설정 파일에서 FancyIndex 적용하기

설치가 끝났으니 이제 nginx 설정 파일을 수정해서 FancyIndex를 활성화하고,

경로별로 다르게 적용하는 방법을 알아볼게요.

기본 설정 파일은 보통 `/etc/nginx/nginx.conf` 또는 `/etc/nginx/conf.d/` 디렉토리에 있어요.

<br>

## 기본 FancyIndex 활성화

**1. 설정 파일 열기**

```shell
sudo nano /etc/nginx/conf.d/default.conf
```

<br>

**2. 기본 디렉토리 설정**

`server` 블록 안에 FancyIndex를 적용할 디렉토리를 지정해줘요.
```shell
server {
    listen 80;
    server_name your.domain.com;

    location /mirror {
        root /path/to/mirror/data;  # 미러 데이터가 있는 실제 경로
        autoindex on;              # 디렉토리 목록 활성화
        fancyindex on;             # FancyIndex 활성화
        fancyindex_exact_size off; # 파일 크기를 KB/MB로 표시
    }
}
```

<br>

**3. 설정 테스트 및 적용**

설정 문법 확인
```shell
sudo nginx -t
```

<br>

문제 없으면 재시작!
```shell
sudo systemctl restart nginx
```

<br>

**4. 브라우저로 확인**

`http://<your.domain.com/mirror>`로 접속하면 예쁜 디렉토리 목록이 표시돼요!  
![Image](https://github.com/user-attachments/assets/6269dcf8-6a4b-4538-87ac-5c457dd50473)

<br>


## 경로별로 FancyIndex 적용하기

미러 서버에서 특정 경로에만 FancyIndex를 적용하거나,

경로마다 다르게 설정하고 싶을 수 있어요.

이때에는 `location` 블록을 활용하면 됩니다.
```shell
server {
    listen 80;
    server_name your.domain.com;

    # 기본 루트 경로 (FancyIndex 미적용)
    location / {
        root /var/www/html;
        autoindex on;  # 기본 디렉토리 목록만 사용
    }

    # 미러 데이터 경로 1 (FancyIndex 적용)
    location /mirror1 {
        root /path/to/mirror1;
        autoindex on;
        fancyindex on;
        fancyindex_exact_size off;  # 파일 크기 단위 변환
        fancyindex_header "/fancy-header.html";  # 커스텀 헤더 추가 (선택)
    }

    # 미러 데이터 경로 2 (FancyIndex + 다른 스타일)
    location /mirror2 {
        root /path/to/mirror2;
        autoindex on;
        fancyindex on;
        fancyindex_exact_size on;   # 정확한 바이트 단위로 표시
        fancyindex_footer "/fancy-footer.html";  # 커스텀 푸터 추가 (선택)
    }
}
```

<br>

**커스텀 스타일 적용 (썬택)**

- FancyIndex의 기본 스타일은 심플하지만, 헤더/푸터 파일을 만들어 CSS로 꾸밀 수 있어요.
- 예: /fancy-header.html 파일 생성

```html
<style>
    table { border-collapse: collapse; }
    th, td { padding: 8px; border: 1px solid #ddd; }
    th { background-color: #f2f2f2; }
</style>
```

<br>

# TIP!

- 보안 주의: 디렉토리 목록을 공개하면 파일이 노출되니, 민감한 데이터가 있는 경로는 autoindex off;로 비활성화하세요.
- 성능 최적화: 대용량 디렉토리의 경우 FancyIndex가 약간 느려질 수 있으니, 캐싱을 고려해 보세요.
- 테마 사용: ngx-fancyindex GitHub에서 제공하는 테마를 다운로드해 더 멋진 디자인을 적용할 수도 있어요.

<br>

# [번외] 오픈소스 활용하기

사용자친화적인 미러 페이지를 구축하고 싶다면 [yuruverse](https://github.com/funamitech/yuruverse) 님의 오픈소스 프로젝트를 활용해보세요.  
![image](https://github-production-user-asset-6210df.s3.amazonaws.com/91415701/421242573-f7cacba9-4d0a-4590-8876-7b811edf37be.png?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=AKIAVCODYLSA53PQK4ZA%2F20250715%2Fus-east-1%2Fs3%2Faws4_request&X-Amz-Date=20250715T081706Z&X-Amz-Expires=300&X-Amz-Signature=f0ab3101d15d672a9dfdeaeb25fc1d8d61bea873e1c2140182eed896bd1ee957&X-Amz-SignedHeaders=host)
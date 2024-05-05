---
title: "[WSL] 윈도우(Windows 11)에서 WSL 개발 환경 구축"
date: "2024-02-25"
description: "WSL 개발 환경"
section: "지식 공유"
category: "WSL"
tags:
  - WSL
thumbnailImg: "./thumbnail.webp"
---

# ► 개요

로컬 PC(Window 11)의 개발 환경을 개발 서버(Ubuntu 22.04)와 동일하게 일치시키기 위해 윈도우에서 제공하는 WSL(Windows Subsystem for Linux)을 사용해보려 한다.

개발과 운영의 환경이 일치함으로 **개발 및 테스트의 일관성이 유지되며, 개발 생산성이 향상되는 장점이 있다.**

<br>

# ► WSL 설치하기

- [https://learn.microsoft.com/ko-kr/windows/wsl/install](https://learn.microsoft.com/ko-kr/windows/wsl/install)

<br>

PowerShell이나 cmd 창을 관리자 권한으로 실행 후 아래 명령어 실행
```shell
wsl --install -d <배포판>
```

```shell
wsl --install -d ubuntu
```

<br>

## ▸ WSL Ubuntu 삭제

PowerShell을 관리자 권한으로 실행 후 아래 명령어 실행
```shell
# 1. WSL 조회
wsl --list --running

# 2. 설치된 WSL 삭제
wsl --unregister Ubuntu
```

<br>


# ► Vscode 연동하기

Visual Studio Code에서 WSL 프로젝트 열어보자.

먼저 wsl 접속 후 프로젝트 디렉토리로 이동하여 `code .`를 실행
```shell
cd ~/testProjects
code .
```  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/27d2e052-ae4f-457d-90d7-5ecbca8b83e7)  
wsl 에서 vs code가 실행되는 것이 보인다.
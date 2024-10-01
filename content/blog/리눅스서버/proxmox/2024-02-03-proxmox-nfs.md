---
title: "[Proxmox] Proxmox의 백업 저장소로 시놀로지의 NFS 사용하기"
date: "2024-02-03"
description: ""
section: "지식 공유"
category: "Proxmox"
tags:
  - Proxmox
thumbnailImg: "./thumbnail.webp"
---

# 개요

시놀로지의 NFS를 Proxmox 서버의 백업 저장소로 구축해보자.

<br>

# 시놀로지 NFS 활성화

먼저 시놀로지에서 NFS를 활성해주자.

**제어판 -> 파일 서비스 -> NFS -> 서비스 활성화**  
![image](https://github.com/user-attachments/assets/b7db33ff-13fd-4ba5-b344-9cf61e7812e2)  


<br>

그리고 Proxmox 서버에서 마운트 할 공유 폴더를 생성해주자.  
![image](https://github.com/user-attachments/assets/311b392c-dca2-45bf-8617-ea9a2fd4cab1)

<br>

공유 폴더가 생성 되었다면 **편집 -> NFS 권한** 을 눌러서 아래처럼 규칙을 생성해주자.  

"호스트 이름 또는 IP"에 입력하는 값은 Proxmox 서버의 IP 주소를 입력해주면 된다.  
![image](https://github.com/user-attachments/assets/05b8290d-4207-493e-8ceb-63438e8439f2)  
![image](https://github.com/user-attachments/assets/0a57b94f-0e34-4a64-9339-0c401a513407)  
마운트 경로를 까먹지 말고 기억해두자.

<br>

# Proxmox 에서 NFS 마운트하기

이제 Proxmox Web에서 위에서 생성한 공유 폴더로 마운트를 해야 된다.

<br>

**데이터센터 -> 스토리지 -> 추가 -> NFS** 로 이동하자.  
![image](https://github.com/user-attachments/assets/76ebf1db-883d-46aa-8e42-f02ea8de16e0)

<br>

그리고 아래와 같이 설정을 해주자.  
![image](https://github.com/user-attachments/assets/6d6dec83-6dc1-4d6b-9d3f-3e828bc89dd3)  

- ID: 생성할 스토리지 이름
- 서버: NFS 서버의 IP
  - 시놀로지 IP
- Export: 마운트 할 위치
  - `/volume/Proxmox_NFS`: 시놀로지에서 생성한 공유 폴더의 경로
- 내용: 사용 용도

<br>

그리고 고급을 눌러 NFS 버전도 맞춰줘야 한다.  
![image](https://github.com/user-attachments/assets/e907646b-4824-4131-95a6-4c43bbcc3a87)

<br>

추가를 누르면 아래와 같이 스토리지가 생성된다.  
![image](https://github.com/user-attachments/assets/00a6c6b2-735d-4d96-98c9-e84b76d321d9)
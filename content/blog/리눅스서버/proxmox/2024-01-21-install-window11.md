---
title: "[Proxmox] Windows 11 설치하기"
date: "2024-01-10"
description: "proxmox win 11 설치"
section: "지식 공유"
category: "Proxmox"
tags:
  - Proxmox
thumbnailImg: "./thumbnail.webp"
---


# ◾️ 구축 환경

- Proxmox 8.1.4 native

Proxmox에서는 가상 TPM을 기본으로 지원해주고 있어 iso 파일만 있다면 윈도우 11을 손쉽게 설치해볼 수 있다.

<br>

# ◾️ 사전 준비

[windows 11 iso](https://www.microsoft.com/ko-kr/software-download/windows11) 파일을 공식 홈페이지에서 다운로드 받도록 하자.

<br>

# ◾️ 설치하기

먼저 [windows 11 iso](https://www.microsoft.com/ko-kr/software-download/windows11) 파일 다운로드 후 ISO 이미지를 서버에 업로드 해주어야 한다.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/1766d7d3-6710-45fb-b50c-c6f6f0b694ac)

<br>

## ▪️ VM 생성

Proxmox 우측 상단에 있는 "VM 생성"을 눌러 VM을 생성해보도록 하자.

'일반'에서는 VM 이름과 사용할 노드를 지정해주면 된다.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/b6f1a956-fa22-4a03-8ec3-19ac12445bd2)


<br>

'OS'에서는 아까 업로드한 ISO 이미지를 선택.  
게스트 OS도 업로드한 iso에 맞춰 선택하면 자동으로 버전이 등록된다.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/37f588bd-5227-4730-a051-4f84b11b31ba)

<br> 

'시스템'쪽에서는 특별히 건드릴 건 없고, TPM만 2.0으로 설정해주자. 나머지는 스토리지를 local-lvm로 지정해주자.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/f855c00e-0a5f-451a-85df-dae604f4212f)

<br>

디스크에서 스토리지 선택 및 용량을 정해줄 수 있다. 나는 SATA 케이블로 지정해줬고 용량의 경우 넉넉하게 할당해줬다.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/5b4881e5-1c34-448a-a9df-627e8a6a42be)

<br>

CPU에서는 CPU 개수 선택 및 유형(KVM64, QEMU 등..)을 선택할 수 있고 기본적으로는 KVM64가 제일 낫다고 한다.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/e08b5af4-f095-4347-9c33-64aa75ea4606)

<br>

메모리에서는 할당하고 싶은 만큼의 용량을 할당해주면 된다. 나는 16GB를 할당해주었다.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/690796b8-38cb-421a-907d-14f034607960)

<br>

네트워크에서 사용할 어댑터 및 모델, VLAN 등의 설정이 가능하다.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/883a945b-1ea8-4060-862c-17a1a9c03bfc)

<br>

마지막으로 요약이 나오고 '마침'을 누르면 마침내 VM이 생성된다.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/d6479e2d-4457-4339-be2b-4d83aba8a299)
---
title: "[ESXI] Vmware vSphere ESXi 설치하기"
date: "2023-06-02"
description: "ESXI 설치"
section: "지식 공유"
category: "ESXI"
tags:
  - ESXI
thumbnailImg: "./thumbnail.webp"
---

# Esxi

**Vmware vSphere ESXi**는 가상 컴퓨터를 배치하고 서비스를 제공할 목적으로 VMware 사에서 개발한 엔터프라이즈 계열 Type1 하이퍼바이저이다.  
Type1 하이퍼바이저로서 ESXi는 운영체제에 설치하는 응용 소프트웨어가 아니며, 대신 커널과 같은 중요한 운영체제 구성요소를 포함 및 통합하고 있다.

즉, ESXi를 외부 통신이 되는 서버에 설치한다면 다른 컴퓨터의 리소스를 관리할 수 있다.

<br>

## Server Spec

ESXi를 설치할 서버의 스펙은 대강 아래와 같다.

- VMware Workstation Pro 17
- CPU
  - 4C
- RAM 
  - 10GB
- HDD
  - 100GB (동적 할당)
- Network
  - NAT (192.168.121.0/24)
- IMG
  - VMware ESXi.iso

<br>

# ESXi 설치

VMware ESXi 선택  
![image](https://user-images.githubusercontent.com/91415701/280663702-6a7390e3-62bf-4b84-8dde-2d4ab185134d.png)

<br>

Virtual Machine Name 지정  
![image](https://user-images.githubusercontent.com/91415701/280663763-39c23ea0-b6bd-48af-8901-63c9f40c7697.png)

<br>

CPU 지정  
![image](https://user-images.githubusercontent.com/91415701/280663845-59ac746e-81a1-4083-9955-4cf8fc233766.png)

<br>

Memory 지정  
![image](https://user-images.githubusercontent.com/91415701/280663936-a3f6cccf-cebd-4ce9-be89-e65c00e0a5ba.png)

<br>

네트워크 설정  
![image](https://user-images.githubusercontent.com/91415701/280663979-f59f6955-a107-401b-a0ba-7edc103868d1.png)

<br>

디스크 용량 지정  
![image](https://user-images.githubusercontent.com/91415701/280664244-ff17dfa1-0cce-4f9c-8079-35c28787d6ca.png)

<br>

디스크 이미지 지정  
![image](https://user-images.githubusercontent.com/91415701/280664449-951d3270-5315-406f-8ddb-b612e99ed623.png)


<br>

> 🔺 [ESXi.iso 다운로드 링크](https://www.google.com/url?sa=t&rct=j&q=&esrc=s&source=web&cd=&cad=rja&uact=8&ved=2ahUKEwj8x8LIi6-CAxX_r1YBHTgRDwEQFnoECBoQAQ&url=https%3A%2F%2Farchive.org%2Fdetails%2Fvmware-esxi-6.7.1&usg=AOvVaw1-6-ZuhGDrIefbxFbSHh7o&opi=89978449)
>
> 6.7 버전으로 다운로드 받자.


<br>

![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/0a92496d-ef39-4bc1-8600-b4dca30521fb)  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/fb4c9d6e-a08d-40ce-90f1-435a38282978)  
Enter 클릭

<br>

F12 눌러서 계속  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/c4519b94-e7ce-46d4-9b43-98a077c1ac97)

<br>

할당한 디스크 100GB 맞는지 확인하고 맞으면 계속  
![image](https://user-images.githubusercontent.com/91415701/280674837-12ac03b7-d8f9-45cc-9dcf-142870072693.png)

<br>

키보드 레이아웃 설정 - US default 설정 후 계속  
![image](https://user-images.githubusercontent.com/91415701/280674877-0ce14013-4826-4187-a475-27aa2bc409c2.png)

<br>

패스워드 입력 후 계속  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/75f453ea-05e1-4275-b36a-5075dd675c51)

<br>

F11 눌러 설치  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/c670c3d6-3b31-4f00-a157-31e11fab103b)

<br>

Enter 눌러 Reboot  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/5e4f8e1b-c1fa-478a-8184-83511ccf4be8)

<br>


Reboot 후에 나오는 서버 아이피 확인  
![image](https://user-images.githubusercontent.com/91415701/280676099-9217c250-d01b-4197-807e-630da6d4f669.png)

<br>

## 접속

브라우저에 서버 아이피(`192.168.121.144`)를 입력하여 접속해보자.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/f1183b00-1bfb-4933-bf50-0dc29200db93)  
사용자 이름: root / 사용자 암호: \<위에서 설정한 서버 비밀번호\>

<br>

서버 하드웨어 및 IP 주소 확인  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/a873de77-9eaa-46f0-bc9b-e47e449dff9b)

<br>

## 사용자 관리

사용권한에 들어가보자.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/4085d66a-d69a-4c5d-98aa-9b0c0e30d17e)

<br>

여기서 사용자를 관리할 수 있음.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/269be757-eb2b-41cb-a0e9-787d22a7c34f)

<br>


## 가상 시스템 (VM)

여기서 VM을 추가하여 여러 실습을 진행 해볼수 있다.
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/b1c62b30-08d8-4c26-9f69-659e52e31bc0)


<br>


## 스토리지

ESXi 서버의 저장 공간 확인  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/f7e33edb-53f2-4e19-8979-b029b466f47a)

<br>

## 네트워크

현재 서버의 네트워킹 확인  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/ba93c522-90af-471f-bbd5-33d79767228a)

<br>

VM Network의 vSwitch0을 클릭하면 해당 포트의 상태를 확인해볼 수 있다.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/1c1b8b1c-834b-41c3-8d14-10b4d9026c14)  
오른쪽 그림의 녹색 신호는 전기적 신호가 정상적으로 응답하고 있음을 의미.

<br>

![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/4f10df8e-499c-45d0-bd99-9d5aa4107e63)  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/17c43a1c-b870-40fc-b847-54edcfcee406)

> 💡 Networking Name
>
> 1. VM Network : 앞으로 만들 VM Port  
> 2. Management Network의 VMkernel Port : ESXI 서버의 IP 주소를 의미.

<br>

## VM 생성


VM 생성/등록 클릭  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/aaeaf04f-eb28-49ce-88db-383bbd76c001)

<br>

새 가상 시스템 생성 클릭  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/b0dc99b6-89bd-4fae-b972-7d5210b9551a)

<br>

아래와 같이 설정  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/4b0555e1-6e7f-4090-833f-5ab9d5af2aff)


<br>

스토리지를 선택하는 창이 나온다. 현재 스토리지가 1개 뿐이므로 바로 다음 클릭  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/26b5e8d7-2c9c-492a-96a5-d1dfa1dd7e18)

<br>

설정 사용자 지정 항목이 나온다.  

- **thin**: 동적 할당
  - 성능 낮음
  - 실습용
- **thick**: 정적 할당(고정 크기)
  - 성능 높음
  - 실무용

현재 실습 서버에 넉넉한 공간이 있는 것은 아니니 동적 할당인 **'thin'**을 사용하도록 하자.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/3a91048e-a925-430d-9a8c-d6529f2874ed)  
메모리, 하드디스크를 위처럼 설정

<br>


CD/DVD 드라이브1 에서 데이터스토어 ISO 파일 선택!  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/8cf8912e-b615-400d-ab05-d59c59de6ed2)

<br>

업로드 클릭하여 CentOS7.iso 이미지 업로드  
![image](https://user-images.githubusercontent.com/91415701/280685287-f5231eb6-122b-45ad-b863-52662f9dead2.png)


<br>

업로드 성공. 업로드 된 CentOS7 선택  
![image](https://user-images.githubusercontent.com/91415701/280685724-9c728cf8-782e-446b-8057-e37350e6ec1b.png)

<br>

CD/DVC 드라이브1을 펼치면 정상적으로 이미지가 선택되었음을 알 수 있다.  
![image](https://user-images.githubusercontent.com/91415701/280685802-86f15cd4-7ef3-4596-bf10-be9b14be9166.png)

<br>

모든 설정 값들이 제대로 설정 되었는지 확인 후 '완료' 클릭  
![image](https://user-images.githubusercontent.com/91415701/280685967-29af6fc9-744f-4efa-a84b-0f3e12d5f500.png)

<br>

### CentOS7 설치

기타 설치 과정 생략 ..

<br>

수동으로 파티션 설정 - LVM으로 파티션 타입 지정  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/3643a7e9-dfc5-4a09-a1c3-f32dd63a79e8)

<br>


정상적으로 설치가 되었다! CentOS7 VM의 IP를 확인해보자.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/ad059706-7546-407f-b17f-eca3e00bce0b)

<br>

### CentOS 기타 설정

다시 ESXi로 돌아와서. 네트워킹 - 가상 스위치 - vSwitch0을 클릭해보자.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/335495d9-ce1d-4ca3-bdad-a37aeb8e28bd)

<br>

CentOS7이 정상적으로 연결된 것을 확인할 수 있다. 이처럼 가상머신임에도 불구하고 실제 링크 케이블처럼 링크 해주는 것을 볼 수 있다.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/95d6f8c6-ed51-468e-99f7-5d9c3d1b4535)
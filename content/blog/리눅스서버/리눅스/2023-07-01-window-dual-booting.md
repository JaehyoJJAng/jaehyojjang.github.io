---
title:  "[Linux] 윈도우에서 리눅스(Ubuntu 22.04) 듀얼부팅 설정하기"
date: "2023-07-01"
description: "듀얼부팅 설정"
section: "지식 공유"
category: "리눅스"
tags:
  - 듀얼부팅
thumbnailImg: "./thumbnail.webp"
---

# Ubuntu 다운로드

- [Ubutnu 공식 홈페이지](https://ubuntu.com/download/desktop)에서 설치하고자 하는 버전의 파일 다운로드  
- ![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/251c9f3d-9ed8-4612-9f19-eb7bcba3cfc2)

> 💥 Ubuntu LTS  
>
> 1. LTS는 Long Term Support의 약자이다(오랜 기간 지원 받을 수 있는 버전)  
> 2. LTS 버전은 출시일로부터 최대 5년까지 꾸준한 기능(보안) 업데이트를 지원함.  

<br>

# 우분투 설치 USB 생성

설치에 사용할 USB를 포멧하여 준비하고, Ubuntu 설치용 USB로 만들기 위해 [rufus](https://rufus.ie/en/#google_vignette)를 다운로드 받도록 하자.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/e97d3203-0697-4a43-8da7-72297c11f83c)

<br>

설치용 USB를 데스크탑(or 노트북)에 연결하고 Rufus를 실행하면 다음과 같이 설치에 사용할 USB 장치임을 인식하고 있는 것을 확인할 수 있다.  
![image](https://user-images.githubusercontent.com/91415701/284067925-0f878008-fecf-4396-8d5d-1eb7465f99bf.png)  

<br> 

우측 상단에 '선택' 버튼을 눌러 부트에 사용할 리눅스(Ubuntu 22.04) 이미지를 선택해주자.  

<br>

부트유형이 선택되었다면, 하단에 있는 '시작' 버튼을 눌러 디스크를 생성하자.  
![image](https://user-images.githubusercontent.com/91415701/284067925-0f878008-fecf-4396-8d5d-1eb7465f99bf.png)  

> 🔺 Warning
>
> 'ISOHybrid' 이미지가 감지되었다는 메세지가 뜬다면 'ISO 이미지 모드로 쓰기 (권장)'을 선택해주자.  
> (선택된 USB는 먼저 포멧이 진행되기 때문에 백업할 데이터가 USB에 있다면 미리 옮겨둬야 한다.)  

<br>


잠시 기다리면 다음과 같이 준비가 '완료' 됨을 확인할 수 있다.  
![image](https://user-images.githubusercontent.com/91415701/284068757-d4f090f9-a005-45a2-9d96-8de9694e2bab.png)

<br>


# 기존 파티션 줄이기

우분투 설치 공간을 위해 기존 파티션의 용량을 축소해줘야 한다. 윈도우의 내장 디스크 관리를 사용하여 파티션을 나눠보자.  

<br>

`Win + R`을 누르고 'diskmgmt.msc'를 입력  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/d0a6539e-5f42-4590-9668-4eb54ae1a29d)

<br>

디스크 관리에서 줄이고자 하는 볼륨을 마우스 우클릭 한 뒤, '볼륨 축소' 클릭
![image](https://user-images.githubusercontent.com/91415701/284110646-4abfdd6d-52c6-4333-818d-d223613cb45f.png)  
축소할 공간(우분투 설치용 공간)을 원하는 만큼의 메가바이트(MB) 단위로 적고, 축소 버튼 클릭

> 🔺 파티션 용량 이슈
>
> 파티션을 나눌 때 '사용할 수 있는 축소 공간 크기'가 로컬 디스크에서 표시된 여유 공간에 비해 부족할 수도 있다.  
> [블로그](https://dinn.github.io/ubuntu/partition/)를 참고하여 이를 해결할 수 있다.  
> (❗️ 문제를 해결하고 난 뒤에는 꼭 역순으로 다시 설정하여 원래대로 원복 해놓는 것을 추천한다.)


<br>

# 우분투 설치

- 우분투 USB를 연결하고 컴퓨터를 재부팅하여 바이오스 메뉴로 진입하자.  
  - 메인보드 제조사별 바이오스 진입은 [여기](https://tks9567.tistory.com/entry/%EC%A0%9C%EC%A1%B0%EC%82%AC%EB%B3%84-BIOS-%EB%B0%94%EC%9D%B4%EC%98%A4%EC%8A%A4-%EC%A7%84%EC%9E%85-%EB%B0%8F-%EB%B6%80%ED%8C%85%EC%88%9C%EC%84%9C-%EC%84%A4%EC%A0%95)를 참고하자.
- 메인보드 바이오스에서 부팅 순서를 바꿔주도록 하자. USB가 우선적으로 부팅되도록 변경한다.

<br>

- 바이오스를 저장하고 나오면, USB로 부팅이 시작된다.
  - GRUB이 뜨면 'Try or Install Ubuntu' 또는 '*Ubuntu'를 선택
  - **USB 속도에 따라 부팅 시간이 조금 걸릴 수 있음**
- 부팅이 되면 자동으로 우분투 설치를 진행함. 원하는 설정을 하고 '계속하기' 클릭.
- 무선랜 카드나 NVIDIA 그래픽 카드를 사용하는 환경이라면 '업데이트 및 기타 소프트웨어'란에서 '그래픽과 Wi-Fi 하드웨어 그리고 추가 미디어 포맷을 위한 서드파티 소프트웨어 설치'를 체크  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/73125e01-084c-44d1-9428-1983db9d1f3d)

<br>

본 설치에서 듀얼 부팅 환경을 만들 것이므로, '설치 형식'란에서 '기타' 선택  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/06f8f3cb-aef3-4970-b5fc-ccb8108c28fa)

<br>

스왑 파티션이 필요하다면, 이를 설정해주자. RAM 공간이 충분하다면 스왑 파티션을 안 만들어도 되지만, 본 설치에서는 2GB 만큼만 생성해주었다.  
파티션 '남은 공간' 클릭 -> 좌측 하단 '+' 버튼 클릭 -> 용도는 '스왑영역' , 파티션 종류는 '논리 파티션', 파티션 위치는 '이 공간이 시작하는 시점' -> 'OK' 버튼 클릭  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/48332683-a0e1-43a0-9840-811b8f484f81)

<br>

이제 리눅스 루트('/') 파티션을 생성하자.  
파티션 '남은 공간' 클릭 -> 좌측 하단 '+' 버튼 클릭 -> 파티션 종류는 '논리 파티션', 파티션 위치는 '이 공간이 시작하는 지점', 용도는 'ETX4 저널링 파일 시스템', 마운트 위치는 '/'로 설정 -> 'OK' 버튼 클릭  

<br>

생성된 파티션들을 확인하고, '지금 설치'를 클릭하여 설치를 진행해주자.  
'지금 설치' -> '바뀐 점을 디스크에 쓰시겠습니까?' 창이 뜨면 '계속' 버튼 클릭  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/7612bdf4-0f0c-4121-979c-d463e826b9f5)

<br>

계정 생성  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/2545c708-be6e-4307-8ad2-bb72b8a9997c)


<br>

# 트러블슈팅

rufus로 우분투 이미지를 'ISO 이미지 모드로 쓰기 (권장)'로 구운 후 우분투 설치 시 검은 화면에서 넘어가지 않아 'dd 이미지 모드'로 다시 구운 후 시도하니 정상적으로 설치됨.  
![image](https://user-images.githubusercontent.com/91415701/284110599-6e846a12-f45e-45cc-b0df-0db24d7772a0.png)

<br>

# 주의사항

추후 리눅스를 사용안하게 되어 분배해놓은 파티션 용량이 아까워 할당된 리눅스 파티션을 삭제해버리면 부팅이 안될 수도 있다.  
삭제할 것이라면 먼저 메인보드 바이오스 메뉴에서 부팅 순서를 다시 윈도우로 바꾼 후 삭제하도록 하자.  
(관련사례: [윈도우 10 부팅 안됨 문제 해결하기](https://kin-archive.tistory.com/276))
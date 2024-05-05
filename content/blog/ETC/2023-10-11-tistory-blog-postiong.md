---
title: "티스토리 API Access Token 발급 받기"
date: "2023-10-11"
description: "Tistory API 발급"
section: "ETC"
category: "ETC"
tags:
  - ETC
thumbnailImg: "./thumbnail.webp"
--- 

# ◾️ 티스토리 API

## ▪️ APP 등록

**1. 아래 링크에 접속**  
[https://www.tistory.com/guide/api/manage/register](https://www.tistory.com/guide/api/manage/register)

<br>

**2. 앱 등록하기**  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/00686478-0592-4172-9534-a5fa15e4fe5e)


> ✏️ 오픈 API 이용약관 체크  
> ✏️ 서비스 명과 설명은 사용자가 알아서
> ✏️ 서비스 URL, Callback 주소에는 원하는 티스토리 URL을 기입

<br>

## ▪️ ID / Secret key

**1. 등록이 완료되면 앱 관리로 들어가 인증관리 설정을 클릭**  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/6bd607a7-15bf-4938-b56f-fa06642d8da2)

<br>

등록한 App ID와 Secret key를 확인  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/b4951eed-1bce-474a-906b-371dda2ee3a3)  

<br>

## ▪️ Authorize Code 발급

Authorize code를 발급 받으려면 위의 **App ID**와 **서비스 URL**이 필요하다
```shell
https://www.tistory.com/oauth/authorize?client_id={APP_ID}&redirect_uri={서비스_URL}&response_type=code
```  

<br>

위의 URL에서 App id와 서비스 URL 부분을 본인이 등록한 API 정보로 변환하여 브라우저 주소창에 입력  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/e8a63abe-fd43-4ada-b71a-d4495c843260)  
'허가하기'를 클릭

<br>

'허가하기' 버튼을 누른 뒤에 출력되는 URL에 `code=` 부터 `&state` 전까지가 **Authroized code**이다.
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/c1c53871-f3e6-4545-87df-07f636b2b82f)

<br>

## ▪️ Access Token 발급

**1. 웹에서 F12 키를 눌러 개발자 도구를 활성화하고 Network 탭을 클릭**  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/fa20678e-7fcc-46f2-85e6-5a0a49e1aecf)  

<br>

**2. 브라우저 주소창에 아래 URL을 양식에 맞게 요청**  
```shell
https://www.tistory.com/oauth/access_token?
  client_id={client-id}
  &client_secret={client-secret}
  &redirect_uri={서비스 URL}
  &code={Authorized Code}
  &grant_type=authorization_code
```  

<br>

**3. preview 탭을 누르면 access_token 값이 출력됨.**  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/1dacb87f-8225-4454-8845-5f816dade826)
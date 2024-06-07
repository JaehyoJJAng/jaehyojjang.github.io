---
title:  "[Python] Slack x GPT로 나만의 챗봇 만들기"
date: "2023-08-17"
description: "Slack x GPT"
section: "지식 공유"
category: "Python"
tags:
  - Python
thumbnailImg: "./thumbnail.webp"
---

# ▶︎ 개요

- `gpt-3.5-turbo` 기반의 API를 사용하여 나만의 챗봇 구축하기
- 스레드에서 최대 5개의 대화 히스토리를 추적하여 답변을 생성.

<br>

# ▶︎ 사전 준비

해당 과정을 수행하기 위해 아래 내용이 준비되어야 한다.

- [OpenAI 계정](https://openai.com/api/)
- [OpenAI API Key](https://platform.openai.com/account/api-keys)
- Slack Bot 설정

<br>

# ▶︎ Slack Bot 설정

슬랙 봇을 구성하기 위한 챕터이다.

봇은 [https://api.slack.com/](https://api.slack.com/)에서 생성이 가능하다.

<br>

## ‣ Slack App 생성

[Slack New APP](https://api.slack.com/apps?new_app=1)로 들어가서 APP 생성  
![image](https://user-images.githubusercontent.com/91415701/227845375-2b95fbb3-cf51-43b2-9996-a171b877f7f2.png)

<br>

## ‣ App 권한 설정

**1. OAuth & Permission 로 이동**  
![image](https://user-images.githubusercontent.com/91415701/227845603-880a82e5-6523-43d4-a777-cd85757dd4ea.png)

<br>

**2. Scopes 에 다음 권한 추가**  
![image](https://user-images.githubusercontent.com/91415701/227845764-37bcb772-5d96-4849-8a9f-0196432fb7cb.png)

- `chat:write`
- `channels:history`
- `groups:history`
- `im:history`
- `mpim:history`
- `app_mentions:read`

<br>

**3. Install to WorkSpace**

`OAuth & Permission` 메뉴의 최상단으로 넘어가서 `Install To WorkSpace` 클릭

그러면 아래와 같이 **OAuth Tokens for Your Workspace** 항목에서 `Bot User Oauth Token`이 생성되는 것을 확인할 수 있다.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/b968de7f-d605-4fdb-a4b8-a28b31ec75da)  
발급 받은 토큰은 환경변수 파일에 넣어놓고, `.gitignore` 에 해당 파일을 등록해 **깃허브에 올라가지 않도록 주의하자.**

<br>

# ▶︎ 소스 코드

```shell
git clone https://github.com/JaehyoJJAng/Slack-Bot
```

<br>

# ▶︎ Channel ID 추출

1. [Slack API TEST](https://api.slack.com/methods/conversations.list/test) 사이트 접속
2. `Or,provide your own token:` 칸에 발급받은 TOKEN 기입

![image](https://user-images.githubusercontent.com/91415701/227846668-6c9714ab-f8ad-4bb6-8040-d501b6319201.png)  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/185b61e9-c158-44bc-a878-00519307a56c)  
output으로 나온 JSON 데이터에서 원하는 채널의 ID를 가져와 환경변수에 기록.

<br>

# ▶︎ 트러블슈팅

프로그램 실행 도중 `{ "ok": false, "error": "not_in_channel" }` 오류가 발생

- `gpt-channel` 채널에 `gpt 앱` 추가해주면 해결

![image](https://user-images.githubusercontent.com/91415701/227846949-5b0ffe50-dd95-472e-a96c-3cc57459c9aa.png)

# ▶︎ 실행 결과

![image](https://user-images.githubusercontent.com/91415701/227848684-b79fce86-f0b7-4eea-8e0c-07e09167120a.png)  
클라우드 환경에서 24시간 동작하게끔 배포하면 좋을 듯

추후에 서버리스 배우면 해당 프로젝트 적용해 보는 게 좋을 것 같음
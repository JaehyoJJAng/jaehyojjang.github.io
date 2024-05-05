---
title:  "[Python] ChatGPT Slack에 연동하기"
date: "2023-08-17"
description: "Python"
section: "지식 공유"
category: "Python"
tags:
  - Python
thumbnailImg: "./thumbnail.webp"
---

# ▶︎ Slack App 생성

[Slack New APP](https://api.slack.com/apps?new_app=1) 로 들어가서 APP 생성

![image](https://user-images.githubusercontent.com/91415701/227845375-2b95fbb3-cf51-43b2-9996-a171b877f7f2.png)

# ▶︎ App 권한 설정

**1. OAuth & Permission 로 이동**  
![image](https://user-images.githubusercontent.com/91415701/227845603-880a82e5-6523-43d4-a777-cd85757dd4ea.png)

<br>

**2. Scopes 에 다음 권한 추가**  
![image](https://user-images.githubusercontent.com/91415701/227845764-37bcb772-5d96-4849-8a9f-0196432fb7cb.png)

- `chat:write`
- `im:write`
- `channels:read`

<br>

**3. Install to WorkSpace**

`OAuth & Permission` 메뉴의 최상단으로 넘어가서 `Install To WorkSpace` 클릭

발급 받은 토큰은 환경 변수 파일에 넣어놓고 `.gitignore` 에 해당 파일 등록해 **깃허브에 올라가지 않도록 주의**

<br>

# ▶︎ 파이썬 코드

```python
from typing import Dict,List,Union
from slack_sdk import WebClient
from slack_sdk.errors import SlackApiError
import openai
import environ

class ChatGPT:
    def __init__(self,secret_file:str) -> None:
        self.__API_KEY : str = self._get_secret_env(secret_file=secret_file)('API_KEY')
    
    @staticmethod
    def _get_secret_env(secret_file:str)-> environ.Env:
        env : environ.Env = environ.Env(DEBUG=(bool,False))
        env.read_env(secret_file)
        return env
    
    def _request(self,content:str)-> str:
        # Set api key
        openai.api_key = self.__API_KEY
        
        content : str = openai.ChatCompletion.create(
            model='gpt-3.5-turbo',
            messages=[
                {
                    'role': 'user',
                    'content': content
                },
            ]
        )['choices'][0]['message']['content']
        return content

class Slack(ChatGPT):
    def __init__(self,secret_file) -> None:
        super().__init__(secret_file=secret_file)
        self._TOKEN : str = self._get_secret_env(secret_file=secret_file)('TOKEN')
        self._CH_ID  : str = self._get_secret_env(secret_file=secret_file)('CH_ID')

    def send_message(self)-> None:
        # Get Client
        client : WebClient = WebClient(token=self._TOKEN)
        
        try:
            # Get Channel's All History
            result : Dict[str,Union[str,list]] = client.conversations_history(channel=self._CH_ID)

            # Get Channel Messages
            conversation_history : List[dict] = result['messages']
            
            # 가장 최신 메시지의 text 가져오기
            recent_text : str = conversation_history[0]['text']
            
            # Chat GPT 한테 최신 메시지 전송하고 답변 받아오기
            _request : str = self._request(content=recent_text)
            
            client.chat_postMessage(channel=self._CH_ID,text=_request)            
        except SlackApiError as e:
            print(f'Error creating conversations: {e}')                    

def main()-> None:
    # Set secret file
    _secret_file : str = '.secret.env'
    
    # Create Slack Instance
    slack : Slack = Slack(secret_file=_secret_file)
    
    slack.send_message()

if __name__ == '__main__':
    main()
```

<br>

## ‣ Channel ID 추출

1. [Slack API TEST](https://api.slack.com/methods/conversations.list/test) 사이트 접속
2. `Or,provide your own token:` 칸에 발급받은 TOKEN 기입

![image](https://user-images.githubusercontent.com/91415701/227846668-6c9714ab-f8ad-4bb6-8040-d501b6319201.png)

![image](https://user-images.githubusercontent.com/91415701/227846802-ac01e841-b198-4eb6-9d7e-5aa96807c2a1.png)

`"name": "gpt-channel"` 위에 id 값 있음 그거 가져와서 환경변수 파일에 추가


<br>

# ▶︎ 트러블슈팅

프로그램 실행 도중 `{ "ok": false, "error": "not_in_channel" }` 오류가 발생

- `gpt-channel` 채널에 `gpt 앱` 추가해주면 해결

![image](https://user-images.githubusercontent.com/91415701/227846949-5b0ffe50-dd95-472e-a96c-3cc57459c9aa.png)

# ▶︎ 실행 결과

![image](https://user-images.githubusercontent.com/91415701/227848684-b79fce86-f0b7-4eea-8e0c-07e09167120a.png)


클라우드 환경에서 24시간 동작하게끔 배포하면 좋을 듯

추후에 서버리스 배우면 해당 프로젝트 적용해 보는 게 좋을 것 같음
---
title:  "[Python] 슬랙(Slack) 봇을 이용하여 웹 서버 로그 알림 보내기"
date: "2023-08-16"
description: "Python"
section: "지식 공유"
category: "Python"
tags:
  - Python
thumbnailImg: "./thumbnail.webp"
---

# 새 채널 생성하기

![image](https://user-images.githubusercontent.com/91415701/226796215-53edc1d5-96fd-4a31-8f29-a5ee2e50c9fc.png)


# 슬랙에 `incomming WebHooks` 앱 추가하기

![image](https://user-images.githubusercontent.com/91415701/226796348-2c8815b6-9278-4124-bfae-644768bb0dc3.png)


## 앱 설치할 채널 선택

![image](https://user-images.githubusercontent.com/91415701/226796467-67591fa9-b730-4b37-b875-c5a9cd4b87ce.png)

## URL 저장하기

![image](https://user-images.githubusercontent.com/91415701/226796549-15ab135d-ad5d-493d-8610-b70c4380407a.png)


# 슬랙에 메시지 전송하기

```python
from typing import Dict,Union,List
import requests as rq
import environ
import json
import sys
import random
import paramiko

# ======= Type Hint =======
SLACK_DATA = Dict[str,Union[str,List[Dict[str,Union[str,List[Dict[str,str]]]]]]]
# =======           =======

def get_environment(file)-> environ.Env:
    """ 환경변수 관리 """
    env : environ.Env = environ.Env(DEBUG=(bool,False))
    env.read_env(file)
    return env        

class Slack:    
    def __init__(self) -> None:
        self._web_hook_url : str = get_environment(file='.secret.env')('WEB_HOOK')

    def send_msg(self,title:str,msg:str)-> None:
        slack_data : SLACK_DATA = {
            "username": "NotificationBot", # 보내는 사람 이름
            "icon_emoji": ":satellite",
            "attachments": [
                {
                    "color": "#9733EE",
                    "fields": [
                        {
                            "title": title,
                            "value": msg,
                            "short": "false",
                        }
                    ]
                }
            ]
        }
        
        # Set Headers's Byte
        byte_length : str = str(sys.getsizeof(slack_data))
        
        # Set Headers
        headers : Dict[str,str] = {"Content-Type": "application/json","Content-Length": byte_length}
        
        response = rq.post(self._web_hook_url,data=json.dumps(slack_data),headers=headers)
        
        if response.status_code != 200:
            error = {"Error" : {"code" : response.status_code, "text": response.text}}
            raise Exception(error)

class Monitoring(Slack):
    def __init__(self) -> None:
        super().__init__()
        # Get Server IP
        self._ip : str = get_environment(file='.ip.env')('IP') 
        
        # Get Server PASS
        self._pass : str = get_environment(file='.ip.env')('PASSWORD') 
        
        # Set SSHClient Instance
        self.ssh : paramiko.SSHClient = paramiko.SSHClient() 
    
    def connect_server(self)-> None:
        """ 서버 접속 """
        self.ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        self.ssh.connect(hostname=self._ip,port='22',username='ncloud',password=self._pass)
    
    def execute_command(self,command:str)-> None:
        """ 명령어 실행 """
        stdin,stdout,stderr = self.ssh.exec_command(command=command)
        stdout : str = ''.join(stdout.readlines()).strip()
        
        # 메시지 보내기
        self.send_msg(title='result',msg=stdout)
    
def main()-> None:
    # Create Monitoring Instance
    monitor : Monitoring = Monitoring()
    
    # Connect Server
    monitor.connect_server()
    
    # Set command
    command : str = """
    cd ~/git/API-Server-Practice/04_Message_States_Server\ REST\ API; docker-compose logs jazzmessages | awk '{print $3}' | grep -v "[A-Z*]" """.strip()
    
    # Execute Command
    monitor.execute_command(command=command) 
    
if __name__ == '__main__':
    main()
```

## 메시지 전송 결과

![image](https://user-images.githubusercontent.com/91415701/226823243-4433c744-64f6-46f4-a039-0a5b72717f03.png)
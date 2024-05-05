---
title: "[Python] JSON 로그 파일명 변경하기"
date: "2023-03-22"
description: "Python"
section: "지식 공유"
category: "Python"
tags:
  - Python
thumbnailImg: "./thumbnail.webp"

---

# 개요

http 로그와 netapps 로그가 

각 일별마다 여러 개의 파일로 생성이 됨.

생성되는 파일명은 아래와 같고

`20230324_13_54_http_0.json`

`20230324_13_54_netapps_0.json`

구분하기 쉽도록 

아래와 같이 변경되도록 하는 스크립트를 작성 해볼 예정

`20230324-http-001.json`

`20230324-netapps-001.json`

해당 스크립트를 제작한 이유는 일별마다 쌓이는 JSON 로그 파일이 상당히 많고, 해당 파일명을 일일이 수정하기가 어려워 제작하게 되었음.

물론 JSON 로그 파일명 자체를 바꾸도록 요청을 해볼까 시도도 해봤지만 무리임.

그래서 그냥 로그 파일을 받아오는 서버 측에서 자체적으로 스크립트 실행해 파일명을 변경하도록 해봤음.

# 요구사항


`http` 와 `netapps` 구분하여 파일명 변경하고 변경안된 파일명들 기준으로 시퀀스 넘버처리 하는데 뒤에 0채워서 변경 하도록 함

# 스크립트
- [https://github.com/JaehyoJJAng/Change_Json_log_name](https://github.com/JaehyoJJAng/Change_Json_log_name)
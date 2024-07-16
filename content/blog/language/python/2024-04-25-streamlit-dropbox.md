---
title:  "[Python] streamlit으로 파일 공유 서비스 구현해보기"
date: "2024-04-25"
description: "streamlit, dropbox, airtable"
section: "지식 공유"
category: "Python"
tags:
  - Python
thumbnailImg: "./thumbnail.webp"
---

# 개요

파이썬으로 Streamlit, Dropbox API, Sqlite3을 사용하여 아주 간단한 파일 공유 서비스를 구축해보려고 한다.

이 서비스는 파일을 업로드하고 Dropbox에 저장한 후, 일정 시간이 지나면 파일을 삭제하는 기능을 포함한다. 

또한 sqlite3을 이용하여 파일의 메타데이터를 관리할 것이다.

<br>

# Dropbox API 생성

해당 [링크](https://www.dropbox.com/developers/apps/create?_tk=pilot_lp&_ad=ctabtn1&_camp=create)에서 새로운 app을 하나 생성해주자.  
![image](https://github.com/user-attachments/assets/cf0c7a0b-a309-4d56-9a06-628c406997d3)

<br>

그 후, 해당 앱의 정보에서 App key와 App secret을 어딘가에 복사해놓자.

<br>

그리고 해당 App에 `files.content.write` Permission을 추가해줘야 한다.  
![image](https://github.com/user-attachments/assets/374dbad4-ba88-4ace-a496-97feef589d45)


<br>

# 앱 코드 작성

[streamlit-dropbox](https://github.com/JaehyoJJAng/streamlit-dropbox)

<br>

# 서비스 결과

![image](https://github.com/user-attachments/assets/c5a90f7c-245c-4813-8750-df14971c51df)
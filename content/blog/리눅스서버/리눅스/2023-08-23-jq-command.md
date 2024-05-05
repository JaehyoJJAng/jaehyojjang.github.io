---
title: "[Linux] jq 명령어 알아보기"
date: "2023-07-08"
description: "jq"
section: "지식 공유"
category: "리눅스"
tags:
  - jq
thumbnailImg: "./thumbnail.webp"

---

# ◾️ jq

- [https://jqlang.github.io/jq/manual/](https://jqlang.github.io/jq/manual/)

<br>

`jq`는 JSON을 유용하게 다룰 수 있는 Tool이다.

리눅스에서는 텍스트나 csv 파일 등을 다룰때 `sed`, `awk` 등의 명령어를 자주 사용하는데, 이처럼 JSON 포맷의 데이터를 다루기 위한 편한 기능들을 모아놓은 도구라고 생각하면 된다.

<br>

## ▪️ jq 설치

[`jq` 다운로드](https://jqlang.github.io/jq/download/)페이지에서 배포판 별로 자세한 설치 방법이 나와있다.

Windows라면 실행 파일을 다운로드 받아 설치하도록 하자.

<br>

## ▪️ 사용 방법

아래의 JSON 데이터를 기반으로 여러 예제들을 실습해볼 것이다.
```json
{
  "blog": [
    {
      "title": "jq 명령어 사용 방법",
      "date": "2023-08-23",
      "author": "waytothem"
    },

    {
      "title": "jq 실습",
      "date": "2023-08-24",
      "author": "waytothem"
    },

    {
      "title": "리눅스 프로젝트",
      "date": "2023-10-24",
      "author": "waytothem"
    }
  ]
}
```

<br>

### • 포맷 테스트

json 포맷이 올바르다면 아래와 같은 출력이 나올 것이다.  
```shell
jq '.' test.json
```  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/d7a8e69f-18e9-4bb2-8bf9-e6cef9c3cdc9)


<br>

json이 올바른 포맷이 아니라면  아래와 같은 `parse error`가 발생할 수 있다.  
문제되는 line을 확인하고 데이터를 수정해주도록 하자.  
```shell
jq '.' test.json
parse error: Invalid numeric literal at line 12, column 0
```

<br>

### • 필드 값 추출

아래와 같이 입력해보자. 점(`.`)으로 시작한다는 것에 주의
```shell
jq '.blog[].title' test.json
```  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/e8a56863-1d1a-496b-9ab8-1ae3a01e0021)

<br>

`-r` 옵션을 넣으면 쌍따옴표 없이 결과가 출력된다.  
(만약 filed가 존재하지 않을 시 `null`이 출력됨)
```shell
jq -r '.blog[].date' test.json
```  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/d2d83ba7-acce-4be7-89e8-014e1db7ff06)

<br>

여러 개의 field를 입력하면 한 줄에 하나씩 출력된다.
```shell
jq '.blog[]' test.json | jq -r '.title, .author'
```  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/c9cedf6e-9e39-4901-8e43-f2a32df1e671)

<br>

### • 원하는 필드 선택

점(`.`)으로 시작하지 않는 것에 주의하자.

`jq`에서 점(`.`)으로 시작하는 것은 해당 filed의 값(속성)을 의미한다.

이번 예제의 경우 원하는 filed 전체를 선택해야 하기 때문에 점(`.`)을 입력하지 않는다.
```shell
jq -r '.blog[]' test.json | jq -r '{title,date,author}'
```  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/ea3055f1-2c86-43c8-a989-096565a643b6)

<br>

### • 새로운 필드 추가

"필드명"을 직접 추가하고, 원하는 값을 넣는다. 값(속성)이기 때문에 점(`.`)으로 시작하는 것을 주의하자.
```shell
jq -r '.blog[]' test.json | jq '{"category": "IT", "tags": "리눅스 명령어"}'
```  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/575b9c55-ea8a-499c-957c-4cfaae4b8583)


<br>

### • 필드 값으로 필터링

`select()`를 사용한다. null 또는 원하는 값을 조건으로 입력한다.
```shell
jq '.blog[]' test.json | jq 'select(.title != "jq 명령어 사용 방법")'

jq '.blog[]' test.json | jq 'select(.date == "2023-08-23")'
```  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/c53f0a56-be44-4848-81a5-17af030ca825)

<br>


### • csv 형식으로 출력

경우에 따라 csv 형식으로 변경해야 할 수도 있다.  
대괄호(`[]`)와 `@csv`를 사용한다.

`-r` 옵션을 넣지 않으면 쌍따옴표 앞에 역슬래쉬(`/`)가 출력된다.
```shell
jq '.blog[]' test.json | jq -r '[.title, .author] | @csv'
```  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/3a689a4a-7917-40cb-87e2-7b2a18ab90ac)

<br>


### • --arg 옵션

`--arg` 옵션은 `jq`에서 사용되는 옵션 중 하나로, 변수를 정의하고 이를 JSON 데이터 안에서 참조할 때 사용된다.

이 옵션을 사용하면 `jq` 스크립트에서 외부 변수를 전달하여 JSON 데이터를 동적으로 생성하거나 조작할 수 있다.
```shell
# 변수 name을 정의하고 JSON 데이터 안에서 이를 참조하여 출력
name="John"
jq --arg name "$name" '{ "name": $name }'
```

```shell
# 변수를 정의하고 JSON 데이터 안에서 이를 참조하여 출력
# 숫자형 변수의 경우 --argjson 사용
name="John"
age=30
jq --arg name "$name" --argjson age "$age" '{ "name": "$name", "age": "$age" }
```
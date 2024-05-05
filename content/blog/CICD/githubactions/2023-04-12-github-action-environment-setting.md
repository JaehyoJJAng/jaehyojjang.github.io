---
title:  "[Github-Actions] 환경변수 설정"
date: "2023-04-13"
description: "Github Actions #4"
section: "지식 공유"
category: "Github Actions"
tags:
  - Github Actions
thumbnailImg: "./thumbnail.webp"
---

# 환경변수

- 구문 내에서 변수처럼 사용할 수 있는 값.

`sub.yml` 이라는 새로운 워크플로우를 생성해보자

```shell
vim .github/workflows/sub.yml
```

`sub.yml` 파일에 에 아래 코드를 작성한 후 테스트 해보자

```yaml
name: sub

on: [push]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: 1. 변수 출력
        env:
          NAME: 'jaehyo.lee'
        run: echo "내 이름은 ${NAME} 이다."
      - name: 2. 변수 출력
        env:
          ID: {% raw %} ${{ github.actor }} {% endraw %}
        run:
          echo "내 이름은 ${NAME} 이고, 내 아이디는 ${ID} 이다."
```

# 토러블 슈팅

![image](https://user-images.githubusercontent.com/91415701/230763444-ccb39df4-7e56-4043-bb00-705d82959390.png)

정상적으로 실행이 되는 것 같지는 않다.

보니까 환경 변수는 해당 job 내에서 전체적으로 사용할 수 있고 모든 job 에서 사용할 수 있는 전역 변수는 아닌 걸로 보인다.

예를 들어 아래와 같은 job이 돌고 있다고 가정할 떄

```yaml
steps:
  - name: job1
    env:
      NAME: 'jaehyo.lee'
  - name: job2
    env:
      ID: {% raw %} ${{ github.actor }} {% endraw %}
```

job1에서 선언된 `NAME` 환경 변수는 job1 에서만 사용 가능한 환경 변수인 거고, job2에서는 사용이 불가능하다.

따라서 해결을 위해서는 아래와 같이 코드를 수정하면 된다.

```yaml
name: sub

on: [push]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: 1. 변수 출력
        env:
          NAME: 'jaehyo.lee'
          ID: {% raw %} ${{ github.actor }} {% endraw %}
          AGE: 25
          HUMAN: true
        run: |
          echo -e "NAME -> ${NAME}\n"
          echo -e "ID -> ${ID}\n"
          echo -e "AGE -> ${AGE}\n"
          echo -e "HUMAN -> ${HUMAN}"
```
![image](https://user-images.githubusercontent.com/91415701/235208164-90ddc9b4-ad42-4c9c-8d3f-4bdd911bc5f9.png)

위와 같이 수정한 후 build 결과를 한번 봐보자.

![image](https://user-images.githubusercontent.com/91415701/230763840-e61628d5-d585-44ce-bbe0-5ec2673e0b3d.png)

정상적으로 출력 되었다.


# 암호화된 환경변수

- `API KEY` 같은 것을 관리할 때 유용하다.
- `Settings` - `secret` 탭에서 관리 가능하며, 접근 코드는 [공식 문서](https://docs.github.com/en/actions/security-guides/encrypted-secrets)를 참고하면 된다.

```yaml
steps:
  - name: Hello World Action
    with: # Set the secret as an input
      super_secret: {% raw %} ${{ secrets.SuperSecret }} {% endraw %}
      # super_secret: ${super_secret}
    env:
      super_secret: {% raw %} ${{ secrets.SuperSecret }} {% endraw %}
```


그럼 한번 SECRET KEY를 만들어보자.

My Repository -> Settings -> Secrets and variables - Actions

위 경로로 들어간 후 `New repository secret` 클릭

아래 이미지와 같이 시크릿 키를 지정해보자

![image](https://user-images.githubusercontent.com/91415701/230767197-c5471ccf-8805-4233-b4e8-50c091636ca3.png)


시크릿 키 지정 후 sub.yml 을 아래와 같이 수정 후 build 결과를 확인하자.

![image](https://user-images.githubusercontent.com/91415701/230767574-276295d7-7abd-408d-b0d4-104e54683aff.png)

```yaml
name: sub

on: [push]

jobs:
  build:
    runs-on: ubuntu-latest
    steps-on:
      - uses: actions/checkout@v2
      - name: 1. 환경변수로 출력
        env:
          KEY: {% raw %} ${{ secrets.SECRET_KEY }} {% endraw %}
        run: echo "Key : ${KEY}"
```


# 참고 문서

[Environment variables](https://docs.github.com/en/actions/reference/environment-variables)

[Context and expression sysntax for GitHub Actions](https://docs.github.com/en/actions/reference/context-and-expression-syntax-for-github-actions#github-context)
---
title:  "[Github Actions] Github Actions 내 Context 출력"
date: "2023-04-15"
description: "Github Actions #6"
section: "지식 공유"
category: "Github Actions"
tags:
  - Github Actions
thumbnailImg: "./thumbnail.webp"
---

# Github Actions 내 Context 출력

Github Actions를 사용하다보면 Actions 내에서 제공되는 Context가 존재한다.
```yml
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - name: Ouput actor
        run: |
          echo "actor -> {% raw %} ${{ github.actor }}" {% endraw %}
```

<br>

actions 내에서 제공되는 Context가 뭐가 있는지 궁금한 경우 아래와 같이 시도해 볼 수 있겠다.
```yml
name: ouput context
run-name: Output Context 🌈
on: workflow_dispatch
jobs:
  context:
    runs-on: ubuntu-latest
    steps:
      - name: Ouput Github Context
        run: |
          echo {% raw %} "${{ toJSON(github) }}" {% endraw %}
```

## 출력 결과

![image](https://user-images.githubusercontent.com/91415701/235433234-0893ab4d-8371-4030-8c18-682cbcb9e588.png)

[출력 결과 보러가기](https://github.com/JaehyoJJAng/test-gh-action/actions/runs/4850012301/jobs/8642535170)
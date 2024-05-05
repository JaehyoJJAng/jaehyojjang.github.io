---
title: "[Git] .gitignore가 안 먹힐 때 하는 방법"
date: "2022-03-09"
description: "Git #11"
section: "지식 공유"
category: "Git"
tags:
  - Git
thumbnailImg: "./thumbnail.webp"
---

.gitignore에 파일을 등록하였음에도 불구하고 ignore 처리된 파일이 계속해서 changes에 나옴.

이유는 git의 캐시가 문제가 되는 것이기 때문에 아래 명령어를 사용하여 git 캐시 내용을 전부 날려준 후 다시 add All해서 커밋하면 해결

```shell
git rm -r --cached .
git add .
git commit -m 'message'
```
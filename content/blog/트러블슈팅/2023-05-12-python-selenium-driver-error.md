---
title:  "[Python] ValueError: There is no such driver by url"
date: "2023-05-12"
description: "트러블슈팅"
section: "트러블슈팅"
category: "트러블슈팅"
tags:
  - 트러블슈팅
thumbnailImg: "./thumbnail.webp"
---

# 📕 코드 내용

```python

# ... 코드 생략 ...

service = Service(executable_path=ChromeDriverManager().install())
browser = webdriver.Chrome(service=service, options=chrome_options)
```

<br>

# 💥 해결 방법

- Chrome-for-Testing 버전이 기존 114에서 115로 바뀌어서 생기는 문제

<br>

`ChromeDriverManager().install()` 이 부분을 `ChromeDriverManager(version="114.0.5735.90").install()`와 같이 버전을 명시하면 latest 버전이 아닌 114 버전으로 설치된다.

저렇게 버전을 명시하고 재실행하면 정상적으로 작동함
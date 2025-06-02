---
title:  "[Linux] 파일 찾기, 아카이브 생성하기"
date: "2024-02-13"
description: "rhcsa 시험 준비 #4"
section: "지식 공유"
category: "rhcsa"
tags: []
thumbnailImg: ""
---

# 8. 파일 찾기

**시나리오**

```shell
소유자가 guest인 파일을 시스템 전체에서 검색하여 /root/findfiles 디렉토리에 복사하세요.
```

```shell
mkdir /root/findfiles
find / -user guest -exec cp -a {} /root/findfiles \;
```

<br>

# 9. 문자열 찾기

**시나리오**

```shell
/tmp/README.md에서 문자열 'test'를 포함하는 라인을 모두 찾아 /tmp/search_strings 파일에 저장하세요.
빈 라인이 들어가서는 안됩니다.
```

```shell
grep test /tmp/README.md > /tmp/search_strings
```

<br>

# 10. 아카이브 생성

**시나리오**

```shell
/usr/local에 있는 모든 파일을 /root/backup.tar.gz으로 저장하세요.
반드시 gzip으로 압축하셔야 합니다.
```

```shell
tar czvf /root/backup.tar.gz /user/local/
```
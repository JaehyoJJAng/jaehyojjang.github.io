---
title: "[Shell Script] 글자색 변경"
date: "2023-01-10"
description: "Shell Script"
section: "지식 공유"
category: "Shell Script"
tags:
  - Shell Script
thumbnailImg: "./thumbnail.webp"
---

# 예제

```shell
#!/bin/bash

COLOR_BLACK_1="\033[0;30m"
COLOR_RED_1="\033[0;31m"
COLOR_GREEN_1="\033[0;32m"
COLOR_YELLOW_1="\033[0;33m"
COLOR_BLUE_1="\033[0;34m"
COLOR_MAGENTA_1="\033[0;35m"
COLOR_CYAN_1="\033[0;36m"
COLOR_GRAY_1="\033[0;37m"
COLOR_WHITE_1="\033[0;38m"

COLOR_BLACK_2="\033[1;30m"
COLOR_RED_2="\033[1;31m"
COLOR_GREEN_3="\033[1;32m"
COLOR_YELLOW_2="\033[1;33m"
COLOR_BLUE_2="\033[1;34m"
COLOR_MAGENTA_2="\033[1;35m"
COLOR_CYAN_2="\033[1;36m"
COLOR_GRAY_2="\033[1;37m"
COLOR_WHITE_2="\033[1;38m"

COLOR_END="\033[0m"

echo -e "$COLOR_BLACK_1 BALCK (dark)   $COLOR_BLACK_2 BALCK (bright) $COLOR_END"
echo -e "$COLOR_RED_1 RED (dark)     $COLOR_RED_2 RED (bright) $COLOR_END"
echo -e "$COLOR_GREEN_1 GREEN (dark)   $COLOR_GREEN_2 GREEN (bright) $COLOR_END"
echo -e "$COLOR_YELLOW_1 YELLOW (dark) $COLOR_END" "$COLOR_YELLOW_2 YELLOW (bright) $COLOR_END"
echo -e "$COLOR_BLUE_1 BLUE (dark)    $COLOR_BLUE_2 BLUE (bright) $COLOR_END"
echo -e "$COLOR_MAGENTA_1 MAGENTA (dark) $COLOR_MAGENTA_2 MAGENTA (bright) $COLOR_END"
echo -e "$COLOR_CYAN_1 CYAN (dark)    $COLOR_CYAN_2 CYAN (bright) $COLOR_END"
echo -e "$COLOR_GRAY_1 GRAY (dark)    $COLOR_GRAY_2 GRAY (bright) $COLOR_END"
echo -e "$COLOR_WHITE_1 WHITE (dark)   $COLOR_WHITE_2 WHITE (bright) $COLOR_END"
```

# 실행 결과

![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/2385a03f-577f-481f-a005-5323dd2c511f)
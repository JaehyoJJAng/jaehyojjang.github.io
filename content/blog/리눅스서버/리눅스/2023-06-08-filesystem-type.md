---
title: "[Linux] 볼륨의 파일 시스템 확인하기"
date: "2023-06-08"
description: "볼륨 파일 시스템 확인"
section: "지식 공유"
category: "리눅스"
tags:
  - 파일시스템 확인
thumbnailImg: "./thumbnail.webp"
---

# 볼륨 목록 

`lsblk` 명령어를 사용하여 볼륨 그룹 확인
```shell
sudo lsblk
```

<br>

**확인된 볼륨의 디바이스 경로를 통해 파일 시스템 확인하기**

a. XFS 파일 시스템 확인
```shell
sudo file -s /dev/mapper/<volume-name>
```  

<br>

b. ext4 파일 시스템 확인
```shell
sudo blkid /dev/mapper/<volume-name>
```
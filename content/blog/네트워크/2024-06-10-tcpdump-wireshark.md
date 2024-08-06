---
title: "[네트워크] 리눅스 시스템에서 tcpdump로 패킷들을 덤프(dump)하여 와이어샤크로 패킷 분석하기"
date: "2024-06-03"
description: "패킷 분석"
section: "지식 공유"
category: "네트워크"
tags:
  - eve-ng
  - 네트워크 구축
thumbnailImg: "./thumbnail.webp"
---

# 특정 인터페이스 패킷들을 파일로 저장하기

활용 방법

- `i [interface name]`: 패킷의 내용을 출력하고 싶은 인터페이스의 이름으로 지정한다.
- `w [file name]`: 패킷들의 내용을 파일로 저장하고 싶을 때 사용하는 옵션

```shell
tcpdump -i ens18 -w ens18-packet.log
```

<br>

예제

- `eth18`
  - 인터페이스에 오고가는 패킷들을 `test.pcap`으로 저장하기
- `pcap`
  - 와이어샤크에서 사용하는 파일 형식
  
```shell
sudo tcpdump -i ens18 -w test.pcap
```

<br>

# 와이어샤크

와이어샤크(Wire Shark)는 가장 널리 쓰이는 네트워크 프로토콜 분석 도구로 세세한 네트워크 분석이 가능하며, 사실상 표준이 된 소프트웨어이다.

<br>

## pcap 형식의 파일을 와이어샤크로 열기

- 1\. 파일을 드래그 앤드 드롭(Drag-and-Drop) 형식으로 열 수 있다.
- 2\. File-Open에서 pcap 파일을 선택하여 열 수 있다.

![image](https://github.com/user-attachments/assets/5d55e2bf-d404-4e05-ab68-52250f766edf)

<br>

## 필터링

- 특정 IP 주소나 TCP 포트 번호 등, 해당하는 패킷만 필터링하려면 메뉴에 있는 "Apply a display filter"에 필터를 추가하면 된다.

![image](https://github.com/user-attachments/assets/19c0ed73-a5e0-4c50-afd5-b6c65fec5588)

<br>

**ip address filter**
```shell
ip.addr==x.x.x.x
ip.src==x.x.x.x
ip.dst==x.x.x.x
```

<br>

**OR condition**
```shell
(ip.src==x.x.x.x) || (ip.dst==x.x.x.x)
```

<br>

**AND condition**
```shell
(ip.src==x.x.x.x) && (ip.dst==x.x.x.x)
```

<br>

**TCP filter**
```shell
tcp.srcport==<port number>
tcp.dstport==<port number>
```
---
title: "[Linux] CPU 코어 수 확인하기"
date: "2023-06-02"
description: "CPU 코어 수"
section: "지식 공유"
category: "리눅스"
tags:
  - CPU 코어 수
thumbnailImg: "./thumbnail.webp"
---

# CPU 정보 및 코어 개수

리눅스 운영체제의 CPU 정보와 코어 개수를 확인하는 명령어를 알아보자.

<br>


## 1. CPU 확인

```shell
$ cat /proc/cpuinfo

# ...
processor	: 3
vendor_id	: AuthenticAMD
cpu family	: 25
model		: 33
model name	: AMD Ryzen 5 5600X 6-Core Processor
stepping	: 0
microcode	: 0xffffffff
cpu MHz		: 3693.060
cache size	: 512 KB
physical id	: 0
siblings	: 4
core id		: 3
cpu cores	: 4
apicid		: 3
initial apicid	: 3
fpu		: yes
fpu_exception	: yes
cpuid level	: 13
wp		: yes
flags		: fpu vme de pse tsc msr pae mce cx8 apic sep mtrr pge mca cmov pat pse36 clflush mmx fxsr sse sse2 ht syscall nx mmxext fxsr_opt rdtscp lm constant_tsc art rep_good nopl nonstop_tsc extd_apicid pni pclmulqdq ssse3 cx16 sse4_1 sse4_2 movbe popcnt aes rdrand hypervisor lahf_lm cmp_legacy cr8_legacy abm sse4a misalignsse 3dnowprefetch rsb_ctxsw vmmcall fsgsbase bmi1 bmi2 rdseed clflushopt arat
bogomips	: 7386.12
TLB size	: 2560 4K pages
clflush size	: 64
cache_alignment	: 64
address sizes	: 48 bits physical, 48 bits virtual
power management:
```
**CPU 모델 : AMD Ryzen 5 5600X 6-Core Processor**

<br>

## 2. CPU 전체 코어 개수

```shell
$ cat /proc/cpuinfo | grep -c "processor"
4
```

<br>

## 3. 물리적 CPU 개수

```shell
$ cat /proc/cpuinfo | sort -u | grep "physical id"
physical id	: 0
```
CPU 개수 : 2개 (physical id 1개)

<br>

## 4. CPU 물리적 코어 개수

```shell
$ cat /proc/cpuinfo | grep "cpu cores" | head -n 1
cpu cores	: 4
```
물리적 코어 개수  : 4개 (cpu cores)
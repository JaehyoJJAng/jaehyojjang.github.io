---
title:  "[Linux] Rocky 10 설치 시 커널 패닉(Kernel Panic) 발생 - Deprecated hardware"
date: "2025-10-09"
description: ""
section: "트러블슈팅"
category: "트러블슈팅"
tags: []
thumbnailImg: "../thumbnail.webp"
---

# 문제 상황

Proxmox 가상화 플랫폼 환경에서 Rocky Linux 10 설치 도중에 다음과 같은 에러가 출력되며 커널 패닉 문제가 발생하였습니다.
```shell
Deprecated hardware is detected: x86_64-v2:AuthenticAMD: 
QEMU virtual CPU version 2.5+ will no be maintained in a future major release 
and may be disabled.
```  

<br>


# 문제 원인

원인은 단순했네요.

**"VM의 가상 CPU가 너무 구형이라, 최신 OS인 Rocky 10이 설치를 거부하는 것"**

<br>

검색해보니 Red Hat Enterprise Linux(RHEL) 9버전부터, 

그리고 이를 기반으로 하는 **Rocky Linux 10에서는 CPU가 최소한 `x86-64-v2`라는 마이크로아키텍처 수준을 만족** 해야 한다고 합니다.

<br>

하지만 Proxmox에서는 VM을 생성할 때, 

기본으로 설정되는 CPU 타입(`kvm64` 등)은 오래된 서버와의 호환성을 위해 이 요구사항을 충족하지 못했죠.
![image](./kernel_panic_01.png)

<br>

# 해결 방법

현재 VM의 가상 CPU 타입을 최신 모델로 변경하는 것입니다.

<br>

가장 권장되는 방법은 실제 서버의 CPU 성능을 그대로 활용하는 `host` 타입으로 변경하는 것이라고 하네요.

<br>

조치 순서는 다음과 같습니다.

1. Proxmox 웹 관리자에 로그인합니다.
2. 오류가 발생한 Rocky 10 VM을 선택하고, [하드웨어] 탭으로 이동하세요.
3. '프로세서(Processors)' 항목을 더블 클릭하여 편집 창을 엽니다.
4. '유형(Type)' 드롭다운 메뉴를 클릭하여 기본값(KVM64 등)을 **host**로 변경해 주세요.
5. [OK] 버튼을 눌러 설정을 저장합니다.

---

# Ref

- [reddit - rocky_linux_cpu_deprecation_notice](https://www.reddit.com/r/homelab/comments/1hhwr9t/rocky_linux_cpu_deprecation_notice/)
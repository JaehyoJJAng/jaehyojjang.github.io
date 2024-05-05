---
title:  "[k8s] API Resources (모든 resources 확인하기)"
date: "2023-04-13"
description: "API 리소스 조회"
section: "지식 공유"
category: "쿠버네티스"
tags:
  - 쿠버네티스
thumbnailImg: "./thumbnail.webp"
---

# API Resources

```shell
$ kubectl api-resources -o wide
```
위 명령어를 통해 리소스를 확인할 수 있다. 단순히 API Resource 조회 뿐 아니라  

- api resource의 약어가 무엇인지,
- api resource가 namespace 기반 resource인지,
- 사용할 수 있는 verb(권한)은 무엇이 있는지

등을 확인할 수 있다

<br>

## Example

**Deployment 리소스의 API Version 확인하기**
```shell
kubectl api-resources | grep -i 'deployment'
deployments                       deploy                                          apps/v1                                true         Deployment
```
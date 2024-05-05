---
title:  "[k8s] 좀비 Pod 삭제하기 (ReplicaSet 삭제 안될 때)"
date: "2023-04-10"
description: "트러블슈팅"
section: "트러블슈팅"
category: "트러블슈팅"
tags:
  - 트러블슈팅
thumbnailImg: "./thumbnail.webp"
---

# 오류

- ReplicaSet이 삭제되지 않아 Pod를 강제로 지워도 좀비처럼 계속해서 살아남

<br>

# 해결

- Deployment 자체를 삭제해야 함
  - pod 및 replicaset이 삭제됨

<br>

모든 Deployment 목록 조회
```shell
$ kubectl get deploy --all-namespaces

NAMESPACE     NAME          READY   UP-TO-DATE   AVAILABLE   AGE
default       echo-deploy   4/4     4            4           9m28s
kube-system   coredns       1/1     1            1           163m
```

<br>

Deployment 삭제
```shell
$ kubectl delete -n {NAMESPACE} deployment {DEPLOYMENT}

# 네임스페이스가 default이고 deployment 이름이 echo-deploy 인 경우 아래와 같이 삭제
$ kubectl delete -n default deployment echo-deploy
```
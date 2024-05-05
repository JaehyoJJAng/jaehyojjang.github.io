---
title:  "[k8s] 컴포넌트(Component) 살펴보기"
date: "2023-04-10"
description: "k8s 컴포넌트"
section: "지식 공유"
category: "쿠버네티스"
tags:
  - 쿠버네티스
thumbnailImg: "./thumbnail.webp"
---


# 주요 컴포넌트 구성

![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/dea3b41b-fc39-427f-8247-de73ccffaee8)

<br>

**▶ Resource 확인**
```shell
$ kubectl api-resources
```

<br>


**▶ Cluster 주요 컴포넌트 로그 확인**
```shell
// 주요 컴포넌트 로그 보기 (kube-system)
kubectl get pods -n kube-system
kubectl logs -n kube-system etcd-k8s-master
kubectl logs -n kube-system kube-scheduler-k8s-master
kubectl logs -n kube-system kube-apiserver-k8s-master
...
```

<br>

**▶ Master Node 파일 위치**
```shell
# 쿠버네티스 인증서 위치
$ ls -lh /etc/kubernetes
$ ls -lh /root/.kube/config

# Control plane Component Pod 생성 yaml 파일 위치
$ ls -lh /etc/kubernetes/manifests

# 전체 Pod 로그
/var/log/pods/<namespaces_<pod-name>_<uid>/<number>.log
/var/log/containers/<pod-name>_<namespace>_<container-name>_<container-id>.log
```

<br>

**▶ 트러블 슈팅**
```shell
# kubelet 상태 확인
1) systemctl status kubelet       // systemctl (restart or start) kubelet
2) journalctl -u kubelet | tail -10

# 상태 확인 -> 상세 로그 확인 -> 10분 구글링 -> VM 재기동 -> Cluster 재설치 ->  답을 찾을 때 까지 구글링

# containerd 상태 확인
1) systemctl status containerd
2) journalctl -u containerd | tail -10

# 노드 상태 확인
1) kubectl get nodes -o wide
2) kubectl describe node k8s-master

# Pod 상태 확인
1) kubectl get pods -A -o wide
# Event 확인 (기본값: 1h)
2-1) kubectl get events -A
2-2) kubectl events -n anotherclass-123 --types=Warning  (or Normal)
# Log 확인
3-1) kubectl logs -n anotherclass-123 <pod-name> --tail 10    // 10줄 만 조회하기
3-2) kubectl logs -n anotherclass-123 <pod-name> -f           // 실시간으로 조회 걸어 놓기
3-3) kubectl logs -n anotherclass-123 <pod-name> --since=1m   // 1분 이내에 생성된 로그만 보기
```
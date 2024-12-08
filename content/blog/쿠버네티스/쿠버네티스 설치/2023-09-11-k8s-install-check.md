---
title:  "[k8s] 쿠버네티스 설치 후 구간별 상태 점검하기"
date: "2024-01-11"
description: "쿠버네티스 설치 점검"
section: "지식 공유"
category: "쿠버네티스 설치"
tags:
  - 쿠버네티스 설치
thumbnailImg: "./thumbnail.webp"
---

# ◾️ 구간별 상태확인

이전 게시글 : [[k8s] 쿠버네티스 무게감 있게 설치하기](https://jaehyojjang.dev/vagrant/kubernetes-another-class-1/)  
쿠버네티스를 설치한 후 서버에 접속하여 구간 별로 이상이 없는지 확인해보는 작업을 해볼 것이다.

<br>

## ▪️master / worker

- [4] ~ [7]까지는 쿠버네티스 기본 설치이다. 해당 순번의 작업은 모든 node(master/worker)에 동일하게 적용됨.
- [8] ~ [9]까지는 master node에만 적용

![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/bd680ea8-5afe-4749-bc89-6a1c374bd036)  

**[4] Rocky Linux 기본설정**

패키지 업데이트 진행
```shell
$ yum -y update
```

▶ 실행 결과  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/18e24543-2668-4230-b9c1-3714477ecddd)

<br>

타임존 설정 확인  
(스크립트로 적용된 명령: `timedatectl set-timezone Asia/Seoul`)
```shell
$ timedatectl
```

▶ 실행 결과  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/497e9c92-74c3-433c-8642-b7c0cd448b47)

<br>


**[5] kubeadm 설치 전 사전작업**

방화벽 해제 확인  
(스크립트로 적용된 명령: `systemctl stop firewalld && systemctl disable firewalld`)
```shell
$ systemctl status firewalld
```

▶ 실행 결과  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/1e38640f-0f5a-4fc5-9023-81bb80cfb14d)


<br>

스왑(swap) 비활성화 확인  
```shell
$ free -m
$ cat /etc/fstab | grep 'swap'
```

▶ 실행 결과  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/8acdce22-a22c-42ce-8779-db1a82d3e1d8)  
Swap에 할당된 자원이 없어야 하고 swap 관련 내용이 잘 주석되었는지 확인

<br>

**[6] 컨테이너 런타임 설치**  

**[6-1] 컨테이너 런타임 설치 전 사전작업**  

iptables 세팅  
```shell
# 설정 세팅 확인
$ cat /etc/modules-load.d/k8s.conf
$ cat /etc/sysctl.d/k8s.conf

# 모듈 적재 확인
$ lsmod | grep "overlay"
$ lsmod | grep "br_netfilter"
```

▶ 실행 결과  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/ad3afadb-b832-438e-bc00-208537bcb46b)  
[Kubernetes Docs](https://kubernetes.io/ko/docs/setup/production-environment/container-runtimes/#ipv4%EB%A5%BC-%ED%8F%AC%EC%9B%8C%EB%94%A9%ED%95%98%EC%97%AC-iptables%EA%B0%80-%EB%B8%8C%EB%A6%AC%EC%A7%80%EB%90%9C-%ED%8A%B8%EB%9E%98%ED%94%BD%EC%9D%84-%EB%B3%B4%EA%B2%8C-%ED%95%98%EA%B8%B0)

<br>

**[6-2] 컨테이너 런타임 (containerd로 설치)**  

- [Kubernetes Docs](https://kubernetes.io/ko/docs/setup/production-environment/container-runtimes/#containerd)  
- [Containerd Release](https://github.com/containerd/containerd/blob/main/RELEASES.md#kubernetes-support)

**[6-2-1] containerd 패키지 설치**

- [Containerd Docs](https://github.com/containerd/containerd/blob/main/docs/getting-started.md#option-2-from-apt-get-or-dnf)

<br>

**[6-2-1-1] docker engine(containerd.io)만 설치**  

docker repo 설정 확인  
(스크립트로 적용된 명령: `yum install -y yum utils, yum-config-manager --add-repo  https://download.docker.com/linux/centos/docker-ce.repo`)
```shell
$ yum repolist enabled | grep 'docker'
```

▶ 실행 결과  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/3872bec1-4336-4ec0-9d36-9dfa98d8f0c4)

<br>

**containerd 설치 확인**  
(스크립트로 적용된 명령: `yum install -y containerd.io-1.6.21-3.1.el8`)
```shell
$ systemctl status containerd | grep -i 'active'
```

▶ 실행 결과  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/bb5502c6-4061-4c9f-8b1c-6e609610d9e5)

<br>

**설치 가능한 버전의 containerd.io 리스트 확인**
```shell
$ yum list containerd.io --showduplicates | sort -r | head -n 10
```

▶ 실행 결과  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/f6be2ff8-8ecc-4a77-aa65-d718a64dc0cb)

<br>

**[6-3] 컨테이너 런타임 (CRI로 설치)**

cri 활성화 확인  
(스크립트로 적용된 명령: `sed -i 's/^disabled_plugins/#disabled_plugins/' /etc/containerd/config.toml`)
```shell
$ cat /etc/containerd/config.toml | grep 'cri'
```

▶ 실행 결과  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/d3fe545a-2719-44a4-8fb4-75f09789ff35)

<br>

**[7] kubeadm 설치**

repo 설정 확인  
```shell
$ yum repolist enabled | grep 'kuber'
```

▶ 실행 결과  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/8544a3ad-3f94-48c2-8466-b4198ee6b336)

<br>

SELinux 설정 확인  
```shell
$ cat /etc/selinux/config
$ sestatus
```

▶ 실행 결과  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/b6ee5deb-cda2-4624-9bd6-759373debff4)

<br>

kubelet, kubeadm, kubectl 패키지 설치  
(스크립트로 적용된 명령: `yum install -y kubelet-1.27.1-0.x86_64 kubeadm-1.27.1-0.x86_64 kubectl-1.27.1-0.x86_64 --disableexcludes=kubernetes`)
```shell
$ kubeadm version
$ kubectl version
$ systemctl status kubelet | grep -i 'active'
```

▶ 실행 결과  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/8bcc8aa1-2d3f-4db9-b02e-647f7974610f)

<br>

설치 가능한 버전의 kubeadm 리스트 확인  
```shell
$ yum list --showduplicates kubeadm --disableexcludes=kubernetes | head -n 10
```

▶ 실행 결과  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/c484b8da-167a-4925-9ade-8bd0e2610333)

<br>

## ▪️ master

**[8] kubeadm 클러스터 생성**  

- [Kubernetes Docs](https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/)

<br>

**[8-1] 클러스터 초기화 (Pod Network 설정)**

클러스터 상태 확인  
(스크립트로 적용된 명령: `kubeadm init --pod-network-cidr=20.96.0.0/12 --apiserver-advertise-address 192.168.56.30`)
```shell
# master node 상태확인
$ kubectl get node

# pod network cidr 설정 확인
$ kubectl cluster-info dump | grep -m 1 cluster-cidr

# apiserver advertise address 적용 확인
$ kubectl cluster-info

# kubernetes component pod 확인
$ kubectl get pods -n kube-system
```

▶ 실행 결과  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/750e3016-cc12-4c1b-a167-7c7c44d450b9)

<br>

**[8-2] kubectl 사용 설정**

인증서 설정 확인  
```shell
$ cat ~/.kube/config
```

▶ 실행 결과  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/ecacd8bd-5fa7-4c07-950a-19cec2b1894a)

<br>

**[8-3] CNI Plugin 설치 (calico)**  

calico pod 설치 및 pod network cidr 적용 확인  
```shell
# Calico Pod 상태 확인
$ kubectl get -n calico-system pod
$ kubectl get -n calico-apiserver pod

# Calico에 pod network cidr 적용 확인
$ kubectl get installations.operator.tigera.io default -o yaml  | grep cidr
```

▶ 실행 결과  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/5ff4a46f-34cd-462b-af26-46f0d03360a3)

<br>

**[8-4] Master에 Pod 생성할 수 있도록 설정**

Master Node에 Taint 해제 확인  
(스크립트로 적용된 명령: `kubectl taint nodes k8s-master node-role.kubernetes.io/control-plane-`)
```shell
$ kubectl describe nodes | grep 'Taints'
```

▶ 실행 결과  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/173b6db9-d5bb-4371-978a-7c09207e5e9a)

<br>

**[9] 쿠버네티스 편의 기능 설치**

**[9-1] kubectl 자동완성 기능**

kubectl 기능 설정 확인  
```shell
$ cat ~/.bashrc
```

▶ 실행 결과  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/91fb1ec4-488b-4183-966b-759b290b8eea)

<br>

**[9-2] Dashboard 설치**

dashboard 설치 확인  
```shell
$ kubectl get pod -n kubernetes-dashboard
```

▶ 실행 결과  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/43c20c34-dd8d-4305-8a6e-82e66d542877)

<br>

**[9-3] Metrics Server 설치**

metrics server 설치 확인  
```shell
$ kubectl get pod -n kube-system | grep 'metrics'
$ kubectl top pod -A
```

▶ 실행 결과  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/ba6812ef-a97d-47a5-aad8-f82f308d41cf)  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/d550c900-b02e-42f9-8f45-2176e4662d2f)


# 📕 Ref

[[인프런] 쿠버네티스 어나더 클래스 (지상편)](https://inf.run/QbwT)
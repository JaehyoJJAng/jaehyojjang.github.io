---
title:  "[Ansible] 앤서블(Ansible) 이란? (+ 설치)"
date: "2023-03-21"
description: "Ansible"
section: "지식 공유"
category: "Ansible"
tags:
  - Ansible
thumbnailImg: "./thumbnail.webp"
---

# ▶ 개요

**IaC(Infrastructure as Code)는 코드형 인프라** 라고 불리며, 

인프라 전반을 수동으로 관리하는 것이 아닌 코드를 통해 인프라를 관리하고, 프로비저닝하는 것을 뜻한다.

**IaC** 를 사용하면 인프라 사양을 담은 구성 파일이 생성되기 때문에 구성을 편집하고, 배포하기가 훨씬 편해진다.

또한, 매번 동일한 환경을 프로비저닝하도록 보장할 수도 있다.

<br>

또한 버전 제어는 IaC가 가지고 있는 중요한 부분 중 하나이다.

다른 소프트웨어 소스 코드와 마찬가지로 구성 파일 또한 소스 제어가 필요하다.

코드로 인프라를 배포한다는 것은 인프라를 모듈식 구성 요소로 분할하고, 자동화를 통해 다양한 방식으로 결합이 가능하다는 뜻이기도 하다.

<br>

마지막으로 IaC로 인프라 프로비저닝을 자동화하게 되면 애플리케이션을 개발하거나 배포할 때마다

서버 관리자가 직접 서버, 운영체제, 스토리지 등의 인프라 구성 요소들을 수동으로 관리할 필요가 없어진다.

물론 이러한 작업은 관리자 재량에 따라 수동으로 관리하거나, Ansible과 같은 자동화 툴을 이용해도 된다.

<br>

# ▶ Ansible 도입의 이점


만약 관리자가 인프라를 아래와 같이 수동으로 관리하고 있다고 가정해보자.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/4718b195-7368-483a-9b19-de78e3c11120)  
IaC가 도입되기 이전에는 관리자가 단말기나, 콘솔을 통해 직접 서버에 접속하여 관리해줘야 한다.

만약 특정 서버가 작동 불능 정도의 문제가 발생하게 되면 해당 서버를 떼어낸 후, 새로운 서버를 도입해야 한다.

또 새로운 서버에는 기존 서버의 모든 설정들을 수동으로 다시 설정해줘야하는 문제가 발생한다.

<br>

하지만 Ansible과 같은 코드형 인프라 자동화 도구를 도입하게 되면 Ansible과 서버를 직접 연동 시켜주고, 서버의 목록(`Inventory`)와 서버들을 관리함에 있어 필요한 작업들의 절차를 담아 놓은 File(`Play Books`)를 지정해주게 된다.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/602f55f1-5173-445b-a68f-476fe704756b)

만약 서버 한 대가 사용 못할 정도의 문제가 발생하게 되었을 때,

문제가 생긴 서버를 떼어내고, 또 다른 새로운 서버를 구축할 때 필요한 설정이나 환경들을 자동으로 구성할 수 있게되는 것이다.

또한 Ansible은 **Agent** 를 따로 설정할 필요가 없다는 특징이 있다.

각각의 서버에 파이썬이 설치되어 있다면 파이썬이 가지고 있는 `Network Module`을 통해 관리용 서버와 통신할 수 있다.

<br>

# ▶ 설치하기

## Docker

우선 아래와 같은 `Dockerfile`을 작성해주자.  
```dockerfile
FROM ubuntu:latest
USER root

RUN apt-get update -y && apt-get upgrade
RUN apt-get install -y apt-transport-https wget gnupg software-properties-common
RUN apt-add-repository ppa:ansible/ansible
RUN apt-get install -y ansible
RUN useradd -m -s /bin/bash ansible
```

<br>

이미지를 빌드하고
```shell
docker build --tag yshrim12/ansible .
```

<br>

실행해주자.
```shell
docker run -d -it --name ansible \
-p 2222:22 \
--restart=always \
--hostname ansible \
yshrim12/ansible
```

<br>

컨테이너로 접속하여 ansible이 정상적으로 실행되는지 확인해보자.  
```shell
docker exec -it ansible /bin/bash

ansible# ansible --version
```  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/9614b293-ec85-4942-b850-1a68a64e7b33)  
이로써 ubuntu 컨테이너에 ansible 설치가 완료되었다.

<br>


마지막으로 SSH Key를 만들어주자. (접속중인 ansible 컨테이너에서 진행)
```shell
ssh-keygen -t rsa -f ~/.ssh/id_rsa
```  

<br>

## Linux

**Arch**
```shell
yay -S ansible
```

<br>

**Debian**
```shell
sudo apt-get install -y software-properties-common
sudo add-apt-repository --yes --update ppa:ansible/ansible
sudo apt-get install ansible -y
```

<br>

# Managed hosts 명시

호스트명만으로 managed node 서버에 접근할 수 있도록`/etc/hosts` 파일에 managed node 별 호스트를 지정해주도록 하자.
```shell
for i in {1..5}; do echo "mnode$i 192.168.219.18$i" | sudo tee -a /etc/hosts ;done
```

<br>

# Managed Node 접근을 위한 SSH 키 복사

- Ansible Master Node에서 Managed Node에 원활한 접근을 위하여 SSH 키를 복사하도록 하자.

<br>

먼저 Master node에서 새로운 SSH Keypair를 생성해주자.
```shell
ssh-keygen -t rsa -N "" -f /root/.ssh/forAnsible_id_rsa
```

<br>

다음으로 각 Managed node에 Public key를 복사해주자.
```shell
# 공개 키를 관리 노드에 복사
for i in {1..5}; do ssh-copy-id root@mnode{i}; done

# 복사 확인
for i in {1..5}; do echo "HOST [$i]"; ssh mnode$i cat ~/.ssh/authorized_keys; echo; done
```

<br>

# ▶ 간단한 테스트

ansible 서버에서 간단한 Inventory, Playbook을 만들어 테스트해보자.

<br>

## ▸ inventory 파일 작성

먼저 Inventory 파일을 작성하자. 이 파일에는 Ansible이 관리할 호스트들의 정보가 포함된다.
```ini
[my_servers]
server1 ansible_host=192.168.219.150
```  
여기서 `server`은 각 서버의 별칭이며, `ansible_host`는 각 서버의 real ip 주소이다. 

<br>

## ▸ playbook 파일 작성

다음으로 Ansible Playbook을 작성하여 서버 ping을 테스트해보자.  
```yaml
---
- name: Ping test
  hosts: my_servers
  gather_facts: false

  tasks:
    - name: Ping servers
      ping:
```  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/67911924-5677-4513-ae0d-858bdef71a37)  
정상적으로 테스트 완료 되었음.

- `hosts`항목에는 방금 생성한 Inventory 파일에서 정의한 `[my_servers]` 그룹을 지정한다. 
- `ping` 모듈은 Ansible이 대상 서버에 접속하여 ping을 실행하고, 응답을 확인한다.
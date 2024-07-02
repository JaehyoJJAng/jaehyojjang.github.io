---
title:  "[Ansible] 앤서블로 도커 이미지 관리하기"
date: "2023-05-02"
description: "[IaC] Ansible"
section: "지식 공유"
category: "Ansible"
tags:
  - Ansible
thumbnailImg: "./thumbnail.webp"
---

# 도커 로그인

Ansible 서버에서 도커 허브 로그인을 해놓자
```shell
$ echo "<DOCKER_HUB_PASSWORD>" | docker login -u <DOCKER_HUB_USER> --password-stdin

WARNING! Your password will be stored unencrypted in /root/.docker/config.json.
Configure a credential helper to remove this warning. See
https://docs.docker.com/engine/reference/commandline/login/#credentials-store

Login Succeeded
```

<br>

# Dockerfile

**playbook/Dockerfile**
```dockerfile
FROM tomcat:9.0

LABEL org.opencontainers.image.authors="edowon0623@gmail.com"

COPY ./hello-world.war /usr/local/tomcat/webapps
```

<br>

# playbook 작성

**create-cicd-project-image.yml**
```yml
- hosts: all
  tasks:
  - name: create a docker image with deployed waf file
    command: docker build --tag yshrim12/cicd-project-ansible ./playbook
    args:
        chdir: /root

  - name: push the image on Docker Hub
    command: docker push yshrim12/cicd-project-ansible

  - name: remove the docker image from the ansible server
    command: docker rmi yshrim12/cicd-project-ansible
    ignore_errors: yes
```

<br>

**create-cicd-container-playbook.yml**
```yml
- hosts: all
  tasks:
  - name: "stop current running container"
    command: docker stop web_project
    ignore_errors: yes

  - name: "remove stopped cotainer"
    command: docker rm web_project
    ignore_errors: yes

  - name: "remove current docker image"
    command: docker rmi yshrim12/cicd-project-ansible
    ignore_errors: yes

  - name: "pull docker image"
    command: docker pull yshrim12/cicd-project/ansible
    ignore_errors: yes

  - name: "create a container using cicd-project-ansible image"
    command: docker run -d -it --name web_project -p 8080:8080 yshrim12/cicd-project-ansible
```

<br>

# 도커 이미지 업로드

```shell
$ ansible-playbook -i hosts create-cicd-project-image.yml
```

<br>

# 도커 컨테이너 생성

```shell
$ ansible-playbook -i hosts create-cicd-container.yml
```
---
title:  "[Ansible] Ansible 모듈 사용"
date: "2023-05-01"
description: "[IaC] Ansible"
section: "지식 공유"
category: "Ansible"
tags:
  - Ansible
thumbnailImg: "./thumbnail.webp"
---

# Ansible 생성

- Ansible 컨테이너 배포
  - [\[Ansible\] Docker로 Ansible 실행하기](https://jaehyojjang.dev/ansible/ansible-install-on-docker/)

<br>

# 모듈 색인

[https://docs.ansible.com/ansible/2.7/modules/modules_by_category.html](https://docs.ansible.com/ansible/2.7/modules/modules_by_category.html)

<br>

# 클라이언트 핑 테스트

**전체 그룹에 대해서 핑 테스트**
```shell
$ ansible all -m ping

172.17.0.2 | SUCCESS => {
    "ansible_facts": {
        "discovered_interpreter_python": "/usr/libexec/platform-python"
    },
    "changed": false,
    "ping": "pong"
}
172.17.0.3 | SUCCESS => {
    "ansible_facts": {
        "discovered_interpreter_python": "/usr/libexec/platform-python"
    },
    "changed": false,
    "ping": "pong"
}
```

**특정 그룹에 대해서 핑 테스트**
```shell
$ ansible devops -m ping
```

<br>

# Shell 사용

**메모리 출력**
```shell
$ ansible all -m shell -a "free -h"
```

<br>

# 파일 전송

**테스트 파일 만들기**
```shell
$ touch test.txt 
$ echo "Hi, there!" >> test.txt
```

<br>

**172.17.0.3 서버와 172.17.0.2 서버에 파일(test.txt)을 /tmp로 전송**
```shell
$ ansible devops -m copy -a  "src=./test.txt dst=/tmp"

172.17.0.2 | CHANGED => {
    "ansible_facts": {
        "discovered_interpreter_python": "/usr/libexec/platform-python"
    },
    "changed": true,
    "checksum": "35bb56ee38c018cdb0f26ad49c7a69f4ee147d2b",
    "dest": "/tmp/test.txt",
    "gid": 0,
    "group": "root",
    "md5sum": "789716db4f40a28d97c707fee16ad524",
    "mode": "0644",
    "owner": "root",
    "size": 11,
    "src": "/root/.ansible/tmp/ansible-tmp-1685699360.8245523-1518-111820373091419/source",
    "state": "file",
    "uid": 0
}
172.17.0.3 | CHANGED => {
    "ansible_facts": {
        "discovered_interpreter_python": "/usr/libexec/platform-python"
    },
    "changed": true,
    "checksum": "35bb56ee38c018cdb0f26ad49c7a69f4ee147d2b",
    "dest": "/tmp/test.txt",
    "gid": 0,
    "group": "root",
    "md5sum": "789716db4f40a28d97c707fee16ad524",
    "mode": "0644",
    "owner": "root",
    "size": 11,
    "src": "/root/.ansible/tmp/ansible-tmp-1685699360.8705044-1519-13463368196244/source",
    "state": "file",
    "uid": 0
}
```

<br>

# 특정 패키지 설치하기
```shell
$ ansible devops -m yum -a "name=httpd state=present"

172.17.0.3 | CHANGED => {
    "ansible_facts": {
        "discovered_interpreter_python": "/usr/libexec/platform-python"
    },
    "changed": true,
    "msg": "",
    "rc": 0,
    "results": [
        "Installed: centos-logos-httpd-85.8-2.el8.noarch",
        "Installed: httpd-2.4.37-43.module_el8.5.0+1022+b541f3b1.x86_64",
        "Installed: apr-1.6.3-12.el8.x86_64",
        "Installed: httpd-filesystem-2.4.37-43.module_el8.5.0+1022+b541f3b1.noarch",
        "Installed: apr-util-1.6.1-6.el8.x86_64",
        "Installed: apr-util-bdb-1.6.1-6.el8.x86_64",
        "Installed: httpd-tools-2.4.37-43.module_el8.5.0+1022+b541f3b1.x86_64",
        "Installed: mod_http2-1.15.7-3.module_el8.4.0+778+c970deab.x86_64",
        "Installed: brotli-1.0.6-3.el8.x86_64",
        "Installed: apr-util-openssl-1.6.1-6.el8.x86_64",
        "Installed: mailcap-2.1.48-3.el8.noarch"
    ]
}
172.17.0.2 | CHANGED => {
    "ansible_facts": {
        "discovered_interpreter_python": "/usr/libexec/platform-python"
    },
    "changed": true,
    "msg": "",
    "rc": 0,
    "results": [
        "Installed: centos-logos-httpd-85.8-2.el8.noarch",
        "Installed: httpd-2.4.37-43.module_el8.5.0+1022+b541f3b1.x86_64",
        "Installed: apr-1.6.3-12.el8.x86_64",
        "Installed: httpd-filesystem-2.4.37-43.module_el8.5.0+1022+b541f3b1.noarch",
        "Installed: apr-util-1.6.1-6.el8.x86_64",
        "Installed: apr-util-bdb-1.6.1-6.el8.x86_64",
        "Installed: httpd-tools-2.4.37-43.module_el8.5.0+1022+b541f3b1.x86_64",
        "Installed: mod_http2-1.15.7-3.module_el8.4.0+778+c970deab.x86_64",
        "Installed: brotli-1.0.6-3.el8.x86_64",
        "Installed: apr-util-openssl-1.6.1-6.el8.x86_64",
        "Installed: mailcap-2.1.48-3.el8.noarch"
    ]
}
```
---
title:  "[Ansible] Ansible Playbook(플레이북) 사용하기"
date: "2023-05-01"
description: "[IaC] Ansible"
section: "지식 공유"
category: "Ansible"
tags:
  - Ansible
thumbnailImg: "./thumbnail.webp"
---

# PlayBook

- 사용자가 원하는 내용을 미리 작성해 높은 파일
  - ex) 설치, 파일전송, 서비스 재시작
  - ex) 다수의 서버에 반복 작업을 처리하는 경우
- 멱등성
  - 같은 설정을 여러 번 적용하더라도 결과가 달라지지 않는 성질

<br>

**PlayBook 작성 예시**
```yml
---
- name: Ansible_vim # 만들고자하는 Play Book 이름
  hosts: localhost  # 적용시키고자 하는 그룹의 이름 OR IP Address OR localhost
  tasks: # 실행될 job 정의
    - name: Add ansible hosts
      blockinfile:
        path: /etc/ansible/hosts
        block: |
          [mygroup]
          172.17.0.5
```

<br>

# 1. block 예제

## playbook 작성

**first-playbook.yml 작성**  
```yml
---
- name: "Add Ansible Host"
  hosts: localhost
  tasks:
    - name: "Add an ansible hosts"
      blockinfile:
        path: /etc/ansible/hosts
        block: |
          [mygroup]
          172.17.0.5
```

<br>

## playbook 실행  
```shell
$ ansible-playbook first-playbook.yml

PLAY [Add Ansible Host] *********************************************************************************

TASK [Gathering Facts] **********************************************************************************
ok: [localhost]

TASK [Add an ansible hosts] *****************************************************************************
changed: [localhost]

PLAY RECAP **********************************************************************************************
localhost                  : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

<br>

## 실행 결과 확인하기  


**playbook 실행 전 hosts 파일 내용**
```shell
$ cat /etc/ansible/hosts
[devops]
172.17.0.2
172.17.0.3
```

<br>

**playbook 실행 후 hosts 파일 내용**
```shell
$ cat /etc/ansible/hosts

[devops]
172.17.0.2
172.17.0.3
# BEGIN ANSIBLE MANAGED BLOCK
[mygroup]
172.17.0.5
# END ANSIBLE MANAGED BLOCK
```

<br>


# 2. 파일 복사 예제

## playbook 작성  

**playbook-sample1.yml 작성**  
```yml
---
- name: "Ansible Copy Example Local to Remote"
  hosts: devops
  tasks:
    - name: "copying file with playbook"
      copy:
        src: "~/playbook/sample.txt"
        dest: /tmp
        owner: root
        mode: 0644
```

<br>

## playbook 실행  
```shell
$ ansible-playbook playbook-sample1.yml

PLAY [Ansible Copy Example Local to Remote] *************************************************************

TASK [Gathering Facts] **********************************************************************************
ok: [172.17.0.2]
ok: [172.17.0.3]

TASK [copying file with playbook] ***********************************************************************
changed: [172.17.0.2]
changed: [172.17.0.3]

PLAY RECAP **********************************************************************************************
172.17.0.2                 : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
172.17.0.3                 : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

## 결과 확인

```shell
$ cat /tmp/sample.txt

이것은 sample 텍스트 파일입니다
```

<br>

# 3. 다운로드 예제

## playbook 작성

**playbook-sample2.yml**  
```yml
---
- name: Download Tomcat9 from tomcat.apache.org
  hosts: devops
  tasks:
   - name: Create a Directory /opt/tomcat9
     file:
       path: /opt/tomcat9
       state: directory
       mode: 0755
   - name: Download Tomcat using get_url
     get_url:
       url: https://dlcdn.apache.org/tomcat/tomcat-9/v9.0.75/bin/apache-tomcat-9.0.75.tar.gz
       dest: /opt/tomcat9
       mode: 0755
       checksum: sha512:https://downloads.apache.org/tomcat/tomcat-9/v9.0.75/bin/apache-tomcat-9.0.75.tar.gz.sha512
```

<br>

## playbook 실행  
```shell
$ ansible-playbook playbook-sample2.yml

PLAY [Download Tomcat9 from tomcat.apache.org] **********************************************************

TASK [Gathering Facts] **********************************************************************************
ok: [172.17.0.2]
ok: [172.17.0.3]

TASK [Create a Directory /opt/tomcat9] ******************************************************************
ok: [172.17.0.2]
ok: [172.17.0.3]

TASK [Download Tomcat using get_url] ********************************************************************
changed: [172.17.0.2]
changed: [172.17.0.3]

PLAY RECAP **********************************************************************************************
172.17.0.2                 : ok=3    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
172.17.0.3                 : ok=3    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

<br>

## 실행 결과  
```shell
$ find /opt  -name "*.tar*" 2>/dev/null

/opt/tomcat9/apache-tomcat-9.0.75.tar.gz
```
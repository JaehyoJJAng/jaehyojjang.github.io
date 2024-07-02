---
title:  "[Ansible] 앤서블에서 변수 사용하기"
date: "2023-04-30"
description: "[IaC] Ansible"
section: "지식 공유"
category: "Ansible"
tags:
  - Ansible
thumbnailImg: "./thumbnail.webp"
---



# 앤서블 변수

앤서블 플레이북에서 변수를 재활용할 수 있도로고 변수(variable)를 지원함

변수는 다음과 같이 반복적이거나 동적인 값을 관리할 때 편리함

- 여러 사용자 생성
- 여러 패키지 설치
- 여러 서비스 재시작

<br>

# 변수 정의하기

변수를 정의하기 좋은 부분 중 하나는 플레이북으로 이 안에 변수를 정의할 경우 시작 위치에 있는 vars 블록에 변수를 정의함

<br>

다음은 sysctl로 여러 가지 커널 설정을 변경하기 위해 설정 항목과 설정 값을 변수로 정의한 예제이다.
```yml
- name: "increase kernel"
  hosts: devops
  vars:
    my_domain: ubuntu
    sysctl_file_max: '20000'
```

<br>

변수를 별도의 파일로 관리하고 이를 참조하고 싶은 경우 vars 키워드 대신 vars_files 키워드 사용
```yml
- name: "increase kernel"
  hosts: devops
  vars_files:
    - vars/sysctl_params.yml
```

<br>

vars/sysctl_params.yml에는 다음 내용을 추가하면 된다
```yml
my_domain: ubuntu
sysctl_file_max: '20000'
```

<br>

# 변수 사용하기

ansible playbook에서 변수를 사용하기 위해서는 변수 이름을 두 개의 중괄호로 묶어주며 된다

다음은 "{{ sysctl_file_max }}"이 변수 값인 20000으로 변경된다
```yml
- name: "Set kernel file max"
    ansible.posix.sysctl:
      name: fs.file-max
      value: "{{ sysctl_file_max }}"
      sysctl_set: yes
      state: present
      reload: yes
```

<br>

여러 개의 변수를 사용할 경우 loop 키워드와 함께 list 내 변수에 접근하기 위한 키를 사용하면 된다

아래처럼 list 형식일 경우 각 항목은 "{{ item }}" 에 접근하면 값을 얻을 수 있음
```yml
- name: ensure user file max the large number
    pam_limits:
        domain: "{{ my_domain }}"
        limit_type: "{{ item }}"
        limit_item: nofile
        value:  "{{ user_file_max }}"
    loop:
        - hard
        - soft
```

<br>

# runtime에 변수 덮어쓰기

플레이북에 있는 변수를 수정해야 할 경우 파일을 고쳐도 되지만 런타임에 -e 옵션을 사용하여 해당 변수 값을 파라미터로 넘겨줄 수도 있다

런타임 파라미터가 플레이북에 지정한 변수보다 우선 순위가 높으므로 ansible은 이렇게 동일 변수가 정의되어 있는 경우 우선 순위가 높은 쪽의 변수를 사용함

<br>

user_file_max 변수 값 수정하는 예제
```shell
$ ansible-playbook dev.yml -e "user_file_max=100"
```

<br>

json 형식으로 지정할 수도 있다
```shell
$ ansible-playbook dev.yml -e '{"user_file_max: "100"}'
```

<br>

## 여러 변수 지정

여러 변수를 사용하려면 공백을 구분자로 해서 변수를 적어주면 된다
```shell
$ ansible-playbook dev.yml -e "user_file_max=100 user_nproc_max=2000"
```

<br>

## 파일 사용

여러 변수를 지정하거나 json 형식을 사용할 경우 번거로우므로 변수를 파일에 설정하고 파일을 넘겨주는게 훨씬 효과적이다.

파일을 사용할 경우 파일명 앞에 "@" 를 붙임
```shell
$ ansible-playbook dev.yml -e "@sysctl.json"
```

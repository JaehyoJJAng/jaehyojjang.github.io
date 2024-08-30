---
title:  "[Ansible] 앤서블 기본 사용방법"
date: "2023-04-02"
description: "Ansible 기본 사용방법"
section: "지식 공유"
category: "Ansible"
tags:
  - Ansible
thumbnailImg: "./thumbnail.webp"
---

# 1. 자동화 대상 호스트 선정

자동화를 위해 해야할 일은 먼저 어떤 시스템을 자동화할 것인지 그 대상 호스트를 선정해줘야 한다.

대상 호스트 선정이 되면 인벤토리(Inventory)를 통해 대상 호스트를 설정한다.

<br>

## 1-1. 인벤토리로 자동화 대상 호스트 설정

인벤토리(Inventory) 파일은 텍스트 파일이며, 앤서블이 자동화 대상으로 하는 관리 호스트를 지정한다.

이 파일은 `INI` 형식(이름 = 값) 또는 YAML을 포함한 다양한 형식을 사용하요 작성할 수 있다.

가장 간단한 형식은 아래와 같이 관리 호스트의 호스트명 또는 IP 주소가 한 줄에 하나씩 있는 목록 형태이다.
```ini
web1.example.com
web2.example.com
db1.example.com
192.168.219.5
```

<br>

1-1 챕터에서는 두 개의 실습을 진행해 볼 것이다.

<br>

**IP를 이용한 인벤토리 파일**
```shell
$ cd /ansible/practice

# IP를 이용한 인벤토리 파일 생성
vi inventory
192.168.219.192
192.168.219.193
```

<br>

**호스트명을 이용한 인벤토리 파일**

이번에는 앤서블이 호스트명으로 접근하도록 해볼 것이다.

그 전에 먼저 `/etc/hosts` 파일에 다음과 같이 자동화할 대상의 호스트가 지정되어 있어야 한다.
```shell
vi /etc/hosts

...
192.168.219.192 ubuntu1
192.168.219.193 ubuntu2

# 호스트명을 이용한 인벤토리 파일 생성
vi inventory
ubuntu1
ubuntu2
```

<br>

## 1-2. 역할에 따른 호스트 그룹 설정

작업을 하다보면 호스트별로 Role(역할)을 주고 롤별로 특정 작업을 수행해야 하는 경우가 종종 발생한다.

예를 들어 웹 서비스를 구성한다고 가정해보자.

웹 서비스를 구성하기 위해서는 웹 서버와 데이터베이스 서버가 필요하다. 그런데 이런 서버들을 고가용성을 위해 여러 대로 분리하는 경우 인벤토리도 유형별로 호스트를 설정해줄 수 있다.

<br>

**그룹별 호스트 설정**

그룹별로 호스트를 설정하여 사용하면 앤서블 플레이북 실행 시 그룹별로 작업을 처리할 수 있어 효과적이다.

이 경우 다음과 같이 그룹명을 대괄호(`[]`)내에 작성하고 해당 그룹에 속하는 호스트명이나 IP를 한 줄에 하나씩 입력한다.

아래 예제는 두 개의 호스트 그룹인 `web`과 `db`를 정의한 것이다.
```conf
[web]
ubuntu1

[db]
ubuntu2
```

<br>

또한 호스트는 여러 그룹에 있을 수 있다. 실제 호스트를 여러 그룹으로 구성하면 호스트의 역할, 실제 위치, 프로덕션 여부에 따라 다양한 방식으로 구성해 볼 수 있다.

이렇게하면 특성, 용도 또는 위치에 따라 특정 호스트 집합에 앤서블 플레이를 쉽게 적용 가능하다.
```conf
[web]
ubuntu1

[db]
ubuntu2

[production]
ubuntu1
ubuntu2

[development]
192.168.219.200
```

<br>

**중첩 그룹 정의**

앤서블 인벤토리는 호스트 그룹에 기존에 정의한 호스트 그룹을 포함할 수도 있다.

이 경우 호스트 그룹 이름 생성 시 `:children` 이라는 접미사를 추가하면 된다.

아래 예제는 `web` 및 `db` 그룹의 모든 호스트를 포함하는 datacenter 그룹을 생성하는 예제이다.
```conf
[web]
ubuntu1

[db]
ubuntu2

[datacenter:children]
web
db
```

<br>


## 1-3. 인벤토리 확인

앤서블을 이용하여 사용자만의 자동화 플레이북을 작성해 볼 수도 있지만, 기존에 이미 구성되어 있는 플레이북을 확인하고 실행해야 하는 경우도 발생한다.

이때는 기존 인벤토리 파일의 내용을 `ansible-inventory` 라는 명령어로 확인해 볼 수 있다.

<br>

**인벤토리 그룹 구성**

앞에서 구성한 인벤토리 파일을 `vi` 에디터로 열어 그룹별로 설정하자.

예를 들어 `web` 그룹에는 `manage1`을, `db` 그룹에는 `manage2`를 추가하고

`all` 그룹에는 `web` 그룹과 `db` 그룹을 추가한다.
```conf
[web]
ubuntu1

[db]
ubuntu2

[all]
web
db
```

<br>

여기서 명령어 `ansible-inventory`를 이용하여 다음과 같이 특정 인벤토리 정보를 JSON 형태로 확인할 수 있다.

이 때 `-i` 옵션을 사용하면 특정 인벤토리 지정이 가능하다.
```shell
ansible-inventory -i ./inventory --list

{
    "_meta": {
        "hostvars": {}
    },
    "all": {
        "children": [
            "ungrouped",
            "web",
            "db"
        ]
    },
    "db": {
        "hosts": [
            "manage2"
        ]
    },
    "ungrouped": {
        "children": [
            "web",
            "db"
        ]
    },
    "web": {
        "hosts": [
            "manage1"
        ]
    }
}
```

<br>

`--graph` 옵션을 사용하면 트리 형태로 인벤토리 정보 열람이 가능하다.
```shell
ansible-inventory -i ./inventory --graph

@all:
  |--@ungrouped:
  |  |--@web:
  |  |  |--manage1
  |  |--@db:
  |  |  |--manage2
  |--@web:
  |  |--manage1
  |--@db:
  |  |--manage2
```

<br>


# 2. 첫 번째 플레이북 작성

인벤토리를 이용하여 대상 호스트를 정의해주었다면, 이번에는 대상 호스트에 수행될 작업들을 정의하기 위한 플레이북을 작성해보자.

`ansible.cfg` 라는 환경 설정 파일이 존재하는 디렉터리가 앤서블 프로젝트 디렉터리가 될 수 있다.

<br>

## 2-1. 플레이북 환경 설정

플레이북을 작성하고 실행하려면 여러 가지 설정을 사전에 해주어야 한다. 

예를 들어 어떤 호스트에서 플레이북을 실행할 것인지, 플레이북을 `root` 권한으로 실행할 것인지,

대상 호스트에 접근할 때는 SSH 키를 사용할 것인지 패스워드를 사용할 것인지 등을 설정해줘야 한다.

<br>

### 2-1-1. 앤서블 환경 설정 파일

앤서블 프로젝트 디렉터리에 `ansible.cfg` 파일을 생성하면 다양한 앤서블 설정을 적용할 수 있다.

앤서블 환경 설정 파일에는 각 섹션에 "키-값" 쌍으로 정의된 설정이 포함되며, 여러 개의 섹션으로 구성된다.
```conf
[defaults]
inventory = ./inventory
remote_user = user
ask_pass = false

[privilege_escalation]
become = true
become_method = sudo
become_user = root
become_ask_pass = false
```

<br>

**[defaults] 섹션**

앤서블 작업을 위한 기본값을 설정.

|매개 변수|설명|
|------|--------|
|inventory|인벤토리 파일 경로 지정|
|remote_user|앤서블이 관리 호스트에 연결할 때 사용하는 사용자 이름 지정. 이 때 사용자 이름을 지정하지 않으면 현재 사용자 이름으로 지정됨|
|ask_pass|SSH 암호를 묻는 메시지 표시 여부 지정. SSH 공개 키 인증 사용하는 경우 기본 값은 false|

<br>

**[privilege_escalation]**

보안과 감사로 인해 앤서블을 원격 호스트에 권한이 없는 사용자로 먼저 연결한 경우 관리 액세스 권한을 에스켈레이션하여 루트 사용자로 가져와야 할 때가 있다.

이 경우 해당 권한은 `[privilege_escalation]` 섹션에 설정할 수 있다.

|매개 변수|설명|
|------|--------|
|become|기본적으로 권한 에스컬레이션을 활성화할 때 사용하며, 연결 후 관리 호스트에서 자동으로 사용자를 전환할지 여부 지정. 일반적으로는 root로 전환되며, 플레이북에서도 지정 가능|
|become_method|권한을 에스컬레이션하는 사용자 전환 방식. 일반적으로 기본 값은 sudo를 사용.|
|become_user|관리 호스트에서 전환할 사용자 지정. 일반적으로 root|
|become_ask_pass|become_method 매개 변수에 대한 암호를 묻는 메시지 표시 여부 지정. 기본 값은 false|

<br>

### 2-1-2. 앤서블 접근을 위한 SSH 인증

앤서블은 로컬 사용자에게 개인 SSH 키가 있거나 관리 호스트에서 원격 사용자임을 인증 가능한 키가 구성된 경우 자동으로 로그인 된다.

SSH 키 기반의 인증을 구성할 때는 `ssh-keygen` 명령어를 사용하여 다음과 같이 생성할 수 있다.
```shell
ssh-keygen -t rsa -f ~/.ssh/forAnsible_id_rsa
```

<br>

SSH 키가 생성되면 `ssh-copy-id`를 사용하여 관리 노드로 복사한다.
```shell
for i in {2..3}; do ssh-copy-id root@192.168.219.19$i; done
```

<br>

`/ansible.cfg` 파일의 `remote_user`를 다음과 같이 수정하자.
```conf

```

테스트를 위해 inventory 파일을 아래와 같이 만들자.
```shell
[web]
ubuntu1

[db]
ubuntu2

[all:children]
web
db
```

<br>

그리고 ansible 명령을 사용하여 ping 테스트를 진행해보자.
```shell
$ ansible -m ping -i ./inventory web

ubuntu1 | SUCCESS => {
    "ansible_facts": {
        "discovered_interpreter_python": "/usr/bin/python3.10"
    },
    "changed": false,
    "ping": "pong"
}
```

<br>

이번에는 `--ask-pass` 옵션을 추가하여 ping을 테스트해보자. 그러면 SSH password를 입력하라는 프롬프트가 나오고, 정확한 패스워드를 입력하면 ping 테스트가 진행된다.
```shell
$ ansible -m ping -i ./inventory --ask-pass web

ubuntu1 | SUCCESS => {
    "ansible_facts": {
        "discovered_interpreter_python": "/usr/bin/python3.10"
    },
    "changed": false,
    "ping": "pong"
}
```


> Permission denied
>
> 참고로 Ubuntu에서는 기본적으로 root 계정으로의 SSH 접근이 비활성화 되어있다. 이를 활성화하기 위해서는 아래 작업을 수행해주자.

```shell
# 1. Ubuntu 관리 노드에서 SSH 설정 파일 수정
sudo vim /etc/ssh/sshd_config

# 2. 파일에서 아래 설정을 찾고 수정
#PermitRootLogin prohibit-password

# 3. 위 줄을 아래와 같이 수정
PermitRootLogin yes
```

<br>

## 2-2. 플레이북 작성해보기

가장 간단한 플레이북을 작성해보자.

앤서블이 설치된 ansible-server에 접속하고 `/etc/my-ansible` 디렉터리로 전환하자.


그리고 vi 에디터를 사용해 다음과 같이 입력하고 저장하도록 하자.
```yaml
$ vi first-playbook.yaml

---
- hosts: all
  tasks:
    - name: Print message
      debug:
        msg: Hello Ansible!
```  
위 플레이북은 debug 모듈을 사용하여 `Hello Ansible!`라는 문자열을 출력한다.

플레이북을 작성할 때는 데이터 구조를 표현하기 위해 들여쓰기를 하는데, 이 때 공백 문자만 허용되므로 탭 문자는 사용하지 않는 것을 권장한다.

<br>

### 2-2-1. 플레이북 문법 검사

플레이북 작성 시 엄격한 공백 문자 때문에 문법 오류가 발생할 확률이 높다.

앤서블은 플레이북 실행 시 자체적으로 제공하는 모듈을 사용했는지, 그리고 공백은 들여쓰기가 정상적으로 되었는지 확인하기 위해 문법을 체크할 수 있는 옵션을 제공한다.

다음과 같이 `ansible-playbook` 명령어에 `--syntax-check` 옵션을 추가한 후 실행하고자 하는 플레이북 yaml 파일명을 입력하면 문법 체크를 수행한다.
```shell
$ ansible-playbook --syntax-check ./first-playbook.yaml

[WARNING]: No inventory was parsed, only implicit localhost is available
[WARNING]: provided hosts list is empty, only localhost is available. Note that the implicit localhost does not match 'all'

playbook: ./first-playbook.yaml
```  
정상적으로 실행된 것을 볼 수 있다.

<br>

### 2-2-2. 플레이북 실행하기

```shell
$ ansible-playbook -i ./inventory ./first-playbook.yaml

PLAY [all] *****************************************************************************************************************************************************************************************************************************************************************

TASK [Gathering Facts] *****************************************************************************************************************************************************************************************************************************************************
[WARNING]: Platform linux on host ubuntu2 is using the discovered Python interpreter at /usr/bin/python3.10, but future installation of another Python interpreter could change the meaning of that path. See https://docs.ansible.com/ansible-
core/2.17/reference_appendices/interpreter_discovery.html for more information.
ok: [ubuntu2]
[WARNING]: Platform linux on host ubuntu1 is using the discovered Python interpreter at /usr/bin/python3.10, but future installation of another Python interpreter could change the meaning of that path. See https://docs.ansible.com/ansible-
core/2.17/reference_appendices/interpreter_discovery.html for more information.
ok: [ubuntu1]

TASK [Print message] *******************************************************************************************************************************************************************************************************************************************************
ok: [ubuntu1] => {
    "msg": "Hello Ansible!"
}
ok: [ubuntu2] => {
    "msg": "Hello Ansible!"
}

PLAY RECAP *****************************************************************************************************************************************************************************************************************************************************************
ubuntu1                    : ok=2    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0   
ubuntu2                    : ok=2    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0  
```

<br>

### 2-2-3. 플레이북 실행 점검

플레이북을 실행하기 전 플레이북이 제대로 실행될지 궁금하다면 `--check` 옵션을 사용해 플레이북 실행 상태를 미리 점검할 수 있다.

먼저 sshd 서비스를 재시작하는 `restart-sshd.yaml` 이라는 파일을 다음과 같은 내용으로 생성해주자.
```yaml
---
- hosts: all
  tasks:
    - name: Restart sshd service
      ansible.builtin.service:
        name: sshd
        state: restarted
``` 

<br>

`--check` 옵션을 사용해 ansible-playbook을 실행해보자. 그러면 다음과 같이 ssh 서비스가 재시작되어 서비스 상태가 변경될 예정이므로 Restart sshd service 태스크에서 'changed' 라는 문구를 볼 수 있을 것이다.
```shell
$ ansible-playbook -i ./inventory --check restart-sshd.yaml

TASK [Restart sshd service] ************************************************************************************************************************************************************************************************************************************************
changed: [ubuntu2]
changed: [ubuntu1]

PLAY RECAP *****************************************************************************************************************************************************************************************************************************************************************
ubuntu1                    : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0   
ubuntu2                    : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0   
```

<br>

# 3. 변수와 팩트

입력되는 값에 따라 동작을 변경하여 반복적인 사용이 가능하도록 설계하기 위해 앤서블 플레이북에서도 변수를 정의하고 사용할 수 있다.

변수를 어디에 정의하느냐에 따라 그룹 변수가 되거나, 호스트 변수가 되거나, 플레이 변수가 될 수도 있다.

변수에는 일반적인 내용을 저장하는 일반 변수와

패스워드와 같이 암호화가 필요한 민감한 정보들을 저장하는 변수가 있다.

또한, 시스템에서 수집한 값들을 사용하는 변수도 존재한다.

<br>

## 3-1. 변수의 종류와 사용법

앤서블은 변수를 사용하여 사용자, 설치하고자 하는 패키지, 재시작할 서비스, 생성 또는 삭제할 파일명 등 시스템 작업 시 사용되는 다양한 값들을 저장할 수 있다.

<br>

### 3-1-1. 그룹 변수

그룹 변수는 인벤토리(inventory)에 정의된 호스트 그룹에 적용하는 변수를 의미한다.

따라서 인벤토리에 정의해야 하고, 선언하고자 하는 그룹명과 함께 `:vars` 라는 문자열을 추가해 변수를 선언한다는 것을 알려주어야 한다.

예제를 통해 알아보자.

<br>

하나의 Inventory를 아래와 같이 생성해주자.
```conf
[web]
ubuntu1

[db]
ubuntu2

[all:children]
web
db

[all:vars]
user=ansible
```  
이렇게하면 `all` 그룹에서 user 라는 변수를 사용할 수 있다.

<br>

이번에는 `create-user.yaml` 이라는 파일을 생성한다.

해당 파일은 사용자를 생성하는 태스크를 포함한다.

앤서블에서 시스템 사용자(account)를 생성하기 위해서는 `ansible.builtin.user` 라는 모듈을 사용하면 된다.

그리고 인벤토리에서 선언한 `user` 라는 변수를 `{{ }}` 사이에 넣어주면 해당 변수를 플레이북에서도 사용할 수 있다.

이 때 `{{ }}`와 변수 사이는 항상 한 칸씩 띄워주어야 한다.
```yaml
---

- hosts: all
  tasks:
    - name: Create User {{ user }}
      ansible.builtin.user:
        name: "{{ user }}"
        state: present
```

<br>

앞에서 생성한 플레이북을 실행해보자.
```shell
$ ansible-playbook -i ./inventory create-user.yaml

TASK [Create User ansible] *************************************************************************************************************************************************************************************************************************************************
changed: [ubuntu2]
changed: [ubuntu1]

PLAY RECAP *****************************************************************************************************************************************************************************************************************************************************************
ubuntu1                    : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0   
ubuntu2                    : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0 
```

<br>

실제 대상 호스트(ubuntu1)에 접근하여 `ansible` 이라는 사용자가 생성되었는지 확인하자.
```shell
$ grep 'ansible' /etc/passwd

ansible:x:1001:1001::/home/ansible:/bin/sh
```

<br>

### 3-1-2. 호스트 변수

호스트 변수는 해당 호스트에서만 사용할 수 있는 변수이다.

인벤토리(Inventory) 파일을 열고 db 그룹 호스트 옆에 user=ansible 이라는 변수를 선언해보자.
```conf
[web]
ubuntu1

[db]
ubuntu2 user=ansible1

[all:children]
web
db
```

<br>

앞에서 작성했었던 `create-user.yaml` 파일을 `create-user1.yaml`라는 이름의 파일로 복사해주자.
```shell
cp create-user.yaml create-user1.yaml
```

<br>

그리고 해당 파일에서 hosts를 all에서 db로 수정해주자.
```yaml
---
- hosts: db
  tasks:
    - name: Create User {{ user }}
      ansible.builtin.user:
        name: "{{ user }}"
        state: present
```

<br>

플레이북을 실행해보자.
```shell
ansible-playbook -i ./inventory create-user1.yaml
```

<br>

### 3-1-3. 플레이 변수

플레이 변수는 플레이북 내에서 선언되는 변수를 의미한다.

앞에서 작성했었던 `create-user1.yaml` 파일을 `create-user2.yaml`라는 이름의 파일로 복사해주자.
```shell
cp create-user1.yaml create-user2.yaml
```

<br>

그리고 해당 파일을 다음과 같이 수정하자.
```yaml
---
- hosts: all
  vars:
    user: ansible2

  tasks:
    - name: Create User {{ user }}
      ansible.builtin.user:
        name: "{{ user }}"
        state: present
```  

<br>

플레이북을 실행해보자.
```shell
ansible-playbook -i ./inventory create-user2.yaml
```

<br>

## 3-2. 암호화 - Ansible Vault

앤서블을 사용할 때 패스워드나 API 키 등의 중요한 데이터에 대한 액세스 권한이 필요할 수 있다.

이런 정보들은 인벤토리 변수나 일반 앤서블 플레이북에 텍스트로 저장된다.

이 때 앤서블 파일에 접근 권한이 있는 사용자라면 모든 파일 내용을 볼 수가 있는데,

이렇게 되면 외부로 민감한 정보가 유출될 수 있다는 보안상의 위험을 야기하게 된다.

따라서 앤서블은 사용되는 모든 데이터 파일을 암호화하고 암호화된 파일의 내용을 해독할 수 있는 Ansible Vault라는 기능을 제공한다.

<br>

### 3-2-1. 암호화된 파일 생성

Vault는 `ansible-vault` 라는 명령어를 사용하여 파일을 생성하고 암호화하여 사용할 수 있다.

또한 암호화된 파일 내용을 해독하고 확인할 수도 있다.

<br>

ansible-vault- create 라는 명령어와 함께 생성하려는 플레이북 파일명을 입력해보자.

그러면 패스워드를 입력하는 프롬프트가 나오는데 여기에 해당 파일에서 사용할 패스워드와 확인용 패스워드도 한 번 더 입력한다
```shell
ansible-vault create mysecret.yaml
```

<br>

생성된 파일 접근 권한을 살펴보면 파일을 생성한 소유자만 읽고 쓸 수 있음을 확인할 수 있다.
```shell
-rw------- 1 a-user a-user 355  8월 30일  17:20 mysecret.yaml

# 파일 내용또한 암호화 되어있다.
$ cat mysecret.yaml

$ANSIBLE_VAULT;1.1;AES256
30396630643338383233336163366161653530333538303636323734353464353035303363343331
3439653162623134653235316435353262383763636263350a666363656634366330326461373431
37343335393739653364356234396364653866656533626138383864666337373164396164373733
3361376630633330330a323865613130323133653961623134623831623638346438666136626164
6533
```

<br>

`ansible-vault view` 명령어와 해당 파일명을 입력하면 파일을 생성할 때 사용했던 vault 패스워드를 입력하라는 프롬프트가 나온다.
```shell
$ ansible-vault view mysecret.yaml
Vault password: 
```


<br>

### 3-2-2. 기존 파일 암호화

기존에 이미 만들어놓은 파일도 암호화가 가능하다.

`ansible-vault encrypt` 명령어로 기존 파일을 암호화하고 해당 파일을 다시 복호화할 수 있다.
```shell
ansible-vault encrypt create-user.yaml
```

<br>

복호화 방법은 아래와 같다.
```shell
ansible-vault encrypt decrypt create-user.yaml
```

<br>

### 3-2-2. 암호화된 파일의 패스워드 변경

종종 패스워드를 변경해야 할 때가 있다.

앤서블은 `ansible-vault`로 암호화된 파일의 패스워드를 변경할 수 있다.
```shell
$ ansible-vault rekey mysecret.yaml

Vault password: 
New Vault password: 
Confirm New Vault password: 
Rekey successful
```

<br>

### 3-2-3. 암호화된 플레이북 실행

암호화된 플레이북은 어떻게 실행할까?

먼저 암호화된 `mysecret.yaml`을 살펴보자.
```shell
$ ansible-vault view mysecret.yaml

user: ansible3
password: P@ssword!
```  
user와 password에 대한 변수와 값이 설정되어 있다.

<br>

이번에는 처음에 생성했었던 `create-user.yaml` 파일을 열어 다음과 같이 `hosts` 아래에 `vars_file` 내용을 추가하자.
```shell
---
- hosts: all
  vars_files:
    - mysecret.yaml
  
  tasks:
    - name: Create user {{ user }}
      ansible.builtin.user:
        name: "{{ user }}"
        state: present
```

<br>

암호화된 플레이북 실행 방법은 다음과 같다.
```shell
$ ansible-playbook --vault-id @prompt create-user.yaml

TASK [Create user ansible3] ************************************************************************************************************************************************************************************************************************************************
changed: [ubuntu1]
changed: [ubuntu2]

PLAY RECAP *****************************************************************************************************************************************************************************************************************************************************************
ubuntu1                    : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0   
ubuntu2                    : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0   
``` 

<br>


## 3-3. 자동 예약 변수 - Fact

팩트(Facts)는 앤서블이 관리 호스트에서 자동으로 검색한 변수이다. 팩트에는 플레이, 조건문, 반복문 또는 관리 호스트에서 수집한 값에 의존하는 기타 명령문의 알번 변수처럼 사용 가능한 호스트별 정보가 포함된다.

<br>

관리 호스트에서 수집된 일부 팩트에는 다음과 같은 내용이 포함될 수 있다.

- 호스트 이름
- 커널 버전
- 네트워크 인터페이스 이름
- 운영체제 버전
- CPU 개수
- 사용 가능 메모리
- 스토리지 장치 크기 및 여유 공간

<br>

### 3-3-1. 팩트 사용해보기

앤서블은 팩트 기능이 기본 활성화가 되어있어 플레이북을 실행할 때 자동으로 팩트가 수집된다.

팩트는 `ansible_facts` 라는 변수를 통해 사용할 수 있다.

<br>

먼저 `facts.yaml` 라는 파일을 생성하고 다음과 같은 내용을 입력하자.

`ansible.builtin.debug` 라는 모듈을 사용하여 `ansible_facts` 라는 변수의 모든 내용을 출력하는 것이다.
```yaml
---
- hosts: all
  tasks:
    - name: Print all facts
      ansible.builtin.debug:
        var: ansible_facts
```

<br>

플레이북을 실행해보자.
```shell
$ ansible-playbook -i ./inventory facts.yaml

ok: [ubuntu1]

TASK [Print all facts] *****************************************************************************************************************************************************************************************************************************************************
ok: [ubuntu1] => {
    "ansible_facts": {
        "all_ipv4_addresses": [
            "192.168.219.192"
        ],

  .....
```

<br>

이번에는 `facts.yaml`을 아래와 같이 수정한 후 다시 실행해보자.
```yaml
---
- hosts: all
  tasks:
    - name: Print all facts
      ansible.builtin.debug:
        msg: >
          The default IPv4 address of {{ ansible_facts.fqdn }}
          is {{ ansible_facts.default_ipv4.address }}
```

```shell
$ ansible-playbook -i ./inventory facts.yaml

TASK [Print all facts] *****************************************************************************************************************************************************************************************************************************************************
ok: [ubuntu1] => {
    "msg": "The default IPv4 address of ubuntu1 is 192.168.219.192"
}
ok: [ubuntu2] => {
    "msg": "The default IPv4 address of ubuntu2 is 192.168.219.193"
}
```

<br>

### 3-3-2. 변수로 사용할 수 있는 팩트

앤서블 팩트를 통해 수집된 팩트 중에는 자주 사용하는 팩트들이 존재한다.

다음 표는 주로 사용되는 팩트를 정리한 표이다.

|팩트|ansible_facts.* 표기법|
|호스트명|ansible_facts.hostname|
|도메인 기반 호스트명|ansible_facts.fqdn|
|기본 IPv4 주소|ansible_facts.default_ipv4.address|
|네트워크 인터페이스 이름 목록|ansible_facts.interfaces|
|/dev/sda1 디스크 파티션 크기|ansible_facts.sda.partitions.sda1.size|
|DNS 서버 목록|ansible_facts.nameservers|
|현재 실행중인 커널명|ansible_facts.kernel|
|운영체제 종류|ansible_facts.distribution|


# 반복문과 조건문으로 제어문 구현

# 롤과 컨텐츠 컬렉션을 활용한 플레이북
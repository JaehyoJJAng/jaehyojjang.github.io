---
title:  "[Ansible] 시스템 구축 자동화하기"
date: "2023-04-04"
description: ""
section: "지식 공유"
category: "Ansible"
tags:
  - Ansible
thumbnailImg: "./thumbnail.webp"
---

# 개요

서비스를 구축하고 사용하기 위해 가장 먼저 안정적인 시스템을 구축한다.

그리고 사용자 계정을 만들어 해당 사용자 계정으로 접속할 수 있도록 SSH 키를 생성한다.

이때 여러 시스템의 시간대를 설정하고 동기화하는 작업도 진행한다.

이런 상황에서 효율적으로 구축할 수 있는 앤서블 활용법을 이번 실습을 통해 진행해보도록 하겠다.

<br>

# 구성도

![image](https://github.com/user-attachments/assets/6230a806-90ac-473c-b45a-bdac53809111)

<br>

# 1. 사용자 계정 생성하기

시스템 구축시 가장 먼저 하는 일은 사용자 계정을 만드는 것이다.

사용자 계정은 목적에 따라 시스템에 접근하기 위해 생성할 수도 있고, 서비스를 설치하거나 구축하기 위해 생성할 수도 있다.

사용자 계정 생성 업무만 할 경우에는 굳이 앤서블을 사용하지 않고 셸 스크립트만으로도 충분히 가능하다.

그러나 앤서블 플레이북을 통해 사용자 계정을 생성할 줄 알면 시스템이나 서비스를 구축할 때 해당 플레이북의 태스크를 재활용할 수 있다.

<br>

## How ?

모든 개발에는 분석과 설계 단계가 필요하다.

앤서블 역시 플레이북을 개발하는 것이므로 사전 분석과 플레이북 설계가 이루어져야 한다.

- 사용자 계정과 패스워드는 `Vault`를 이용해 암호화 처리
- 사용자 계정 생성은 `ansible.builtin.user` 모듈을 사용

<br>

## 플레이북 개발

실습 진행을 위해 `01_사용자계정생성` 이라는 디렉터리를 하나 생성해주자.
```shell
mkdir -p /ansible/01_사용자계정생성
```

<br>

그리고 inventory 파일을 생성하자.

호스트 그룹을 따로 나누지 않고 다음과 같이 호스트명으로만 구성된 inventory를 작성하도록 한다.
```conf
ubuntu1
ubuntu2
```

<br>

이번에느 `ansible-vault`로 사용자 계정 정보가 정의된 변수 파일을 생성하자.

이때 Vault Password를 입력하라는 프롬프트가 나오면 사용하고자 하는 패스워드를 입력한다.
```shell
$ ansible-vault create vars/secret.yaml
```

<br>

패스워드 입력 시 에디터 창으로 전환된다.

여기에 `user_info` 변수에 `userid`와 `userpw`가 같이 있는 사전형 변수를 정의하도록 하자.
```yaml
---
user_info:
  - userid: "ansible_auto"
    userpw: "qwer123"
  - userid: "ansible_auto2"
    userpw: "qwer123"
```

<br>

Vault로 사용자 계정을 정의했다면, 이번에는 사용자 계정을 생성하는 플레이북을 작성해보자.

사용자 계정은 모든 호스트에 동일하게 생성하며 vault로 작성된 변수 파일을 읽어 사용한다.

사용자 계정은 `ansible.builtin.user` 모듈과 loop 문을 사용하여 생성한다.
```yaml
---

- hosts: all
  vars_files:
    - vars/secret.yaml
  
  tasks:
    - name: "Create {{ item }}"
      ansible.builtin.user:
        name: "{{ item.userid }}"
        password: "{{ item.userpw }}"
        state: present
      loop: "{{ user_info }}"
```

<br>

플레이북 작성이 끝나면 플레이북 문법을 체크하고 실행하여 인벤토리에 등록된 전 노드에 `secret.yaml` 파일에 등록한 사용자 계정이 생성되는지 테스트해보자.

<br>

먼저 문법을 체크하자.
```shell
$ ansible-playbook --syntax-check --ask-vault-pass create-user.yaml

Vault password: 
[WARNING]: No inventory was parsed, only implicit localhost is available
[WARNING]: provided hosts list is empty, only localhost is available. Note that the implicit localhost does not match 'all'

playbook: create-user.yaml
```

<br>

문법 체크가 완료되었다면 `create-user.yaml` 플레이북을 실행해보자.
```shell
$ ansible-playbook -i ./inventory --ask-vault-pass create-user.yaml

ok: [ubuntu1]

TASK [Create {{ item }}] ***************************************************************************************************************************************************************************************************************************************************
ok: [ubuntu1] => (item={'userid': 'ansible_auto', 'userpw': 'qwer123'})
ok: [ubuntu1] => (item={'userid': 'ansible_auto2', 'userpw': 'qwer123'})
[WARNING]: The input password appears not to have been hashed. The 'password' argument must be encrypted for this module to work properly.

PLAY RECAP *****************************************************************************************************************************************************************************************************************************************************************
ubuntu1                    : ok=2    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0  
```  
정상적으로 플레이북이 실행되었다.

<br>

이후 관리 노드(`ubuntu1`)에 들어가 사용자 계정을 조회해보면 해당 계정이 생성된 것을 볼 수 있다.
```shell
# ubuntu1
$ tail -n 2 /etc/passwd

ansible_auto:x:1004:1004::/home/ansible_auto:/bin/sh
ansible_auto2:x:1005:1005::/home/ansible_auto2:/bin/sh
```

<br>

# 2. SSH 키 생성 및 복사하기

시스템을 구축하거나 애플리케이션을 설치하는 경우, 

해당 애플리케이션을 사용하는 서버들간에 SSH 접속을 할 때는 패스워드 대신 SSH 키를 주로 사용한다.

앤서블 역시 대상 노드에 접속하여 모듈을 실행할 경우 SSH 접근을 하는데 이때 SSH 키를 사용하여 접근하면 쉽게 작업할 수 있다.

이렇게 생성한 SSH 공개 키를 여러 서버에 복사할 때도 앤서블을 활용하면 매우 편리하다.

<br>

## How ?

먼저 앤서블 콘텐츠 컬렉션의 어떤 모듈을 사용하면 SSH 키를 생성하고 복사할 수 있는지를 찾아야 한다.

분석을 통해 플레이북 설계와 개발에 필요한 모듈을 찾아보자.

- 사용자 아이디는 외부 변수로 받는다.
- ansible-server(제어 노드)에서 ansible 계정을 생성하고 SSH 키를 생성한다.
- ansible-server(제어 노드)에 생성된 SSH 공개 키를 각 관리 node에 복사한다.
- 계정을 생성할 때는 `ansible.builtin.user` 모듈을, SSH 공개 키를 복사할 때는 `ansible.posix.authorized_key` 모듈을 사용한다.

<br>

## 플레이북 개발

실습 진행을 위해 `02_SSH키생성및복사` 이라는 디렉터리를 하나 생성해주자.
```shell
mkdir -p /ansible/02_SSH키생성및복사
```

<br>

그리고 inventory 파일을 생성하자.

호스트 그룹을 따로 나누지 않고 다음과 같이 호스트명으로만 구성된 inventory를 작성하도록 한다.
```conf
ubuntu1
ubuntu2
```

<br>

그리고 외부 변수를 주입하기 위한 `secret.yaml` 파일을 vars 디렉토리 하위에 생성해주자.
```shell
$ vi vars/secret.yaml

userid: ansible
```

<br>

그리고 `ansible-vault encrypt` 명령어로 암호화해주자.
```shell
ansible-vault encrypt vars/secret.yaml
```

<br>

이번에는 SSH 키를 생성하고 복사하는 플레이북을 작성해볼거다.

`create_sshkey.yaml` 이라는 파일을 만들고 다음과 같은 내용으로 플레이북을 생성한다.

여기서는 실행될 호스트별로 태스크가 작성되었다.

localhost인 `ansible-server(제어 노드)`에서 생성된 SSH 공개 키는 `ansible.posix.authorized_keys` 모듈을 이용하여 인벤토리의 관리 노드 각 서버로 복사된다.

이때 키를 등록하기 위해 `lookup` 함수가 등록되었다.
```yaml
---

- hosts: localhost
  vars_files:
    - vars/secret.yaml
  tasks:
  - name : Create ssh key
    ansible.builtin.user:
      name: "{{ userid }}"
      generate_ssh_key: true
      ssh_key_bits: 2048
      ssh_key_file: /home/{{ userid }}/.ssh/id_rsa
    
- hosts: ubuntu1
  vars_files:
    - vars/secret.yaml
  tasks:
  - name: Copy SSH Pub key
    ansible.posix.authorized_key:
      user: "{{ userid }}"
      state: present
      key: "{{ lookup('file', '/home/{{ userid }}/.ssh/id_rsa.pub') }}"
```

<br>

**첫 번쨰 태스크 설명**

- `generate_ssh_key: true`: Ansible의 `generate_ssh_key` 모듈을 사용하여 SSH 키 쌍을 생성함.
- `ssh_key_bits: 4096`: 생성되는 SSH 키의 길이를 4096비트로 지정. 이는 강력한 암호화 보안을 제공함.
- `ssh_key_file: /home/{{ userid }}/.ssh/ansible_id_rsa`: 생성된 SSH 키 파일이 저장될 경로를 지정
  - `{{ userid }}`는 Ansible 변수로, 실제로는 사용자 ID로 치환됨. (userid 라는 변수를 주입해줘야 함)
  - 여기서 SSH 키 파일은 사용자의 홈 디렉터리에 위치하게 된다.

<br>

**두 번째 태스크 설명**

- `ansible.posix.authorized_keys`: `authorized_keys` 모듈을 사용하여 사용자의 authorized_keys 파일에 SSH 공개 키를 추가. 이 모듈은 SSH 키 인증을 통해 사용자의 액세스를 제어하는 데 사용된다.
- `user: "{{ userid }}"`: SSH 키가 추가될 대상 사용자 계정을 지정.
  - `{{ userid }}`는 변수로 사용자의 ID로 치환됨 (userid 라는 변수를 주입해줘야 함).
- `state: present`: 지정된 키가 존재하도록 보장.
  - 즉, 키가 존재하지 않으면 추가하고, 이미 존재하면 변경하지 않음.
- `key: "{{ lookup('file', '/home/{{ userid }}/.ssh/ansible_id_rsa.pub') }}"`: `lookup('file', ...)` 함수를 사용하여 로컬 파일 시스템에서 SSH 공개 키 파일을 읽는다.
  - 이 파일의 경로는 `/home/{{ userid }}/.ssh/ansible_id_rsa.pub`로 지정되어 있으며,
  - 이는 첫 번째 Play에서 생성된 SSH 공개 키 파일이다.

<br>

플레이북을 실행해보면 다음과 같다.  
```shell
$ ansible-playbook -i ./inventory --ask-vault-pass create_sshkey.yaml

TASK [Gathering Facts] *****************************************************************************************************************************************************************************************************************************************************
[WARNING]: Platform linux on host ubuntu1 is using the discovered Python interpreter at /usr/bin/python3.10, but future installation of another Python interpreter could change the meaning of that path. See https://docs.ansible.com/ansible-
core/2.17/reference_appendices/interpreter_discovery.html for more information.
ok: [ubuntu1]

TASK [Copy SSH Pub key] ****************************************************************************************************************************************************************************************************************************************************
ok: [ubuntu1]

PLAY RECAP *****************************************************************************************************************************************************************************************************************************************************************
localhost                  : ok=2    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0   
ubuntu1                    : ok=2    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0   
```

<br>

자 그러면, 제대로 실행되었는지 검증해보자.

우선 `ansible-server(제어 노드)`에서 `ansible` 계정으로 전환 후 ansible 홈 디렉토리의 `.ssh` 디렉토리에 SSH 공개 키와 개인 키가 생성되었는지 확인하자.
```shell
$ su - ansible
$ ls -lh ~/.ssh

-rw------- 1 ansible ansible 1.8K  9월  5일  18:16 id_rsa
-rw-r--r-- 1 ansible ansible  407  9월  5일  18:16 id_rsa.pub
```

<br>

공개 키와 개인 키가 정상적으로 생성되었다면 각 제어 노드(`ubuntu1`)에 접속하여 `/home/ansible/.ssh` 디렉토리에 `authorized_keys` 파일이 생성되었는지 확인하자.
```shell
# ubuntu1
root@ubuntu1:~# ls -lh ~/.ssh
total 4.0K
-rw------- 1 root root 1.2K Sep  5 09:19 authorized_keys
```  
정상적으로 파일이 생성되어있다.


<br>

### 트러블슈팅

- 제어 노드에서 `root` 계정으로 진행하지 않아 권한 관련 오류가 발생하였음
  - root로 전환 후 해결
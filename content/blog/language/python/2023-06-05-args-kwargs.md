---
title:  "[Python] 매개변수 - *args / **kwargs"
date: "2023-06-05"
description: "Python"
section: "지식 공유"
category: "Python"
tags:
  - Python
thumbnailImg: "./thumbnail.webp"
---

# 기본 값 매개변수

함수를 호출할 때 인자의 값을 지정하지 않고 호출해도 이미 함수 매개변수에 값이 명시되어 있는 상태이기 때문에 값을 따로 넘겨 받지 않아도 된다
```python
def person(name: str = 'Doosik', age: int = 30) -> None:
    print(f'name: {name} , age: {age}')

person()
```

<br>

하지만 함수를 호출 할 때 인자를 명시해준다면 순서대로 값이 대입됨
```python
def person(name: str = 'Doosik', age: int = 30) -> None:
    print(f'name: {name} , age: {age}')

person('doo',35)
```

<br>


# 위치 인자

기본적인 형태는 함수가 호출될 때 인자값을 순서대로 매개변수로 넘겨 받음
```python
def person(name: str,age: int) ->  None:
    print(f'name: {name} , age: {age}')

person('doosik',30)
```

<br>

# 키워드 인자

함수를 호출 할 때 미리 인자와 매개변수를 명확하게 정해서 넘겨주는 방법
```python
def person(name: str, age: int) -> None:
    print(f'name: {name} , age: {age}')

person(age=30,name='doosik')
```
이렇게 순서에 상관없이 값을 넘길 수 있고 가독성 또한 우수함

<br>

# 위치 인자 vs 키워드 인자

만약 위치 인자(Positional Argument)와 키워드 인자(Keyword Argument)를 함께 쓴다면 어떻게 될까?
```python
def person(name: str,age: int) -> None:
    print(f'name: {name} , age: {age}')

person(age=30,'doosik')
```

```shell
Traceback (most recent call last):
File "python", line 6
SyntaxError: positional argument follows keyword argument
```


위와 같은 오류가 발생한다.

키워드 인수의 경우 명확히 매개변수로 받을 인자값을 지정해주기 때문에 순서에 상관없이 작성할 수 있지만 위치 인수의 경우 순서를 지켜줘야 하기 때문에 에러가 발생함

<br>


# *args

- *args는 임의의 갯수의 위치 인수(Positional Argument)이다. 즉, 인수가 아무리 많아도 *args 매개변수로 받을 수 있음.
- *args 매개변수가 선언되면 모든 인자들은 함수내부에서 tuple 형태로 반환됨

<br>

```python
def func_var_args(*args) -> None:
    for item in args:
        print(item)

func_var_args("hello","Itsme","Bye")
```

```shell
# 출력결과

hello
Itsme
Bye
```

<br>

반대로 함수 또는 생성자가 여러 개의 인자를 받아야하는 상황에서 아래와 같이 사용할 수 있다
```python
def login(_id: str, _pw: str) -> str:
    return f'id: {_id}, pw: {_pw}'

login_data: tuple[str] = ('id1234','pw1234')
login(*login_data)
```

<br>

## 에러 발생 예시

```python
def func_var_args(name: str, *args: tuple[str], age: int) -> None:
    print(f'name: {name}, age: {age}, args: {args}')

func_var_args('doosik','arg1','arg2','arg3',30)
```
만약 *args 매개변수가 중간에 선언될 경우 뒤에 위치한 모든 매개변수를 tuple 형태로 받기 때문에 age 매개변수에 값을 대입해줄 수 없어 오류가 발생함

<br>

그렇기 때문에 아래와 같이 수정하여 작성하도록 하자
```python
def func_var_args(name: str, age: int , *args: tuple[str]) -> None:
    print(f'name: {name}, age: {age}, args: {args}')

func_var_args('doosik',30,'arg1','arg2','arg3')
```

<br>

# **Kwargs

- kwargs는 임의의 갯수의 키워드 인수(keyword argument)이다. args와 마찬가지로 인자가 아무리 많더라도 모두 매개변수로 받아올 수 있다.
- args와 다른점은 kwargs는 함수 내부에서 인자들을 dictionary 형태로 처리함

<br>

```python
def func_with_kwargs(**kwargs) -> None:
    print(kwargs)

func_with_kwargs(requests=['0','안녕하세요'],name='wtt',age=25,job=None)
```

```shell
# 출력 결과

{'requests': ['0','안녕하세요'], 'name': 'wtt', 'age': 25, 'job': None}
```

<br>

> ❗️ 중요
>
> 위치 인수(Positional Argument)가 제일 먼저 위치해야하고 그다음 키워드 인수 , *args , **kwargs 순으로 인자를 받아야 함

```python
def mixed_params(age: int, name: str='아이유', *args, **kwargs) -> None:
    print()

mixed_params(20,'doosik','arg1','arg2',kwargs1='test1',kwargs2='test2')
```
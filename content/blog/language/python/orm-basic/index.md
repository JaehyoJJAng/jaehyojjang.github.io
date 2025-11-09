---
title:  "[Python] ORM 실습으로 깊게 파헤치기!"
date: "2025-01-11"
description: ""
section: "지식 공유"
category: "Python"
tags:
  - "Python"
  - "ORM"
  - "Object-Relational Mapping"
thumbnailImg: "../thumbnail.webp"
---

# 1. ORM이란? 🤔

**ORM (Object-Relational Mapping) 의 핵심 개념**

ORM은 **객체-관계 매핑** 의 약자로, 파이썬의 객체와 데이터베이스의 테이블을 자동으로 연결해주는 기술입니다!

<br>

```shell
┌─────────────────────────────────────────────┐
│          🐍 Python 세계 (객체 지향)          │
│                                              │
│  class User:                                │
│      id = 1                                 │
│      name = "홍길동"                         │
│      email = "hong@example.com"             │
└─────────────────────────────────────────────┘
                    ↕️ ORM이 자동 변환
┌─────────────────────────────────────────────┐
│        💾 Database 세계 (관계형 데이터)      │
│                                              │
│  users 테이블:                               │
│  ┌────┬────────┬──────────────────┐        │
│  │ id │ name   │ email            │        │
│  ├────┼────────┼──────────────────┤        │
│  │ 1  │ 홍길동  │ hong@example.com │        │
│  └────┴────────┴──────────────────┘        │
└─────────────────────────────────────────────┘
```

<br>

**매핑 관계 이해하기!**

| Python (객체지향) | ↔️   | Database (관계형) |
| ----------------- | --- | ----------------- |
| Class (클래스)    | =   | Table (테이블)    |
| Object (객체)     | =   | Row (행)          |
| Attribute (속성)  | =   | Column (컬럼)     |

> 💡 쉽게 이해하기
> 
> 
> Python에서 `user = User(name="홍길동")` 이라고 쓰면,
> 
> ORM이 자동으로 `INSERT INTO users (name) VALUES ('홍길동')` SQL을 생성해서 실행해주는거죠!

<br>

---


# 2. ORM을 쓰는 이유?

## Rawl SQL의 문제점

**Raw SQL의 문제점이 뭔지부터 알아야 합니다.**


**1. SQL 문자열을 직접 작성해야 함**

```python
cursor.execute("INSERT INTO users (name, email) VALUES ('홍길동', 'hong@example.com')")
```

<br>

**2. 😱 타입 실수가 발생하기 쉬움**

```python
cursor.execute("INSERT INTO users (age) VALUES ('스물다섯')")  # 에러!
```

<br>

**3. 😱 SQL 인젝션 위험**

```python
user_input = "'; DROP TABLE users; --"
cursor.execute(f"SELECT * FROM users WHERE name = '{user_input}'")  # 위험!
```

<br>

**4. 😱 데이터베이스 변경 시 모든 SQL 수정 필요**

- SQLite → PostgreSQL 이동 시 문법 차이로 대규모 수정

---

## ORM의 장점

**1. 파이썬 객체로 직관적으로 작업 가능**

```python
user = User(name='홍길동', email='hong@example.com')
db.session.add(user)
db.session.commit()
```

<br>

**2. 타입 체크 자동!**

```python
user.age = "스물다섯"  # IDE가 미리 경고!
```

<br>

**3. SQL 인젝션 자동 방지**

```python
User.query.filter_by(name=user_input).first()  # 안전!
```

<br>

**4. 데이터베이스 변경에 강함**

- SQLite -> PostgreSQL로 바꿔도 코드 수정 최소화 가능

---

# 3. 실습 환경 준비

이론만 백날 들어도 한 번의 실습만 못합니다!

<br>

## 프로젝트 구조

```shell
orm_tutorial/
├── requirements.txt           # 필요한 패키지
├── 1_raw_sql_crud.py         # Raw SQL 방식
├── 2_orm_crud.py             # ORM 방식
├── 3_comparison.py           # 비교 실습
├── raw_sql_database.db       # Raw SQL 데이터베이스
└── orm_database.db           # ORM 데이터베이스
```

<br>

## 패키지 설치

**1) requirements.txt 생성**

```shell
Flask-SQLAlchemy==3.1.1
```

---

# 4. Raw SQL로 CRUD 구현하기

## 4-1. 데이터베이스 연결 관리

Rawl SQL 방식은 데이터베이스 연결을 직접 관리해줘야 합니다 ..!
```python
import sqlite3
from datetime import datetime


class DatabaseManager:
    def __init__(self, db_name: str = "test.db"):
        self.db_name = db_name
        self.connection: None | sqlite3.Connection = None
        self.cursor: None | sqlite3.Cursor = None

    def connect(self) -> None:
        """데이터베이스 연결"""
        # SQLite 데이터베이스에 연결
        self.connection = sqlite3.connect(self.db_name)

        # Row 타입으로 결과를 받아 딕셔너리로 처리
        self.connection.row_factory = sqlite3.Row

        # cursor: SQL 명령 실행하는 객체
        self.cursor = self.connection.cursor()

        print(f"✅ 데이터베이스 연결: {self.db_name}")

    def disconnect(self) -> None:
        """데이터베이스 연결 종료"""
        if self.connection:
            self.connection.close()
            print(f"✅ 데이터베이스 연결 종료")
```

<br>

- `connection`: 데이터베이스와의 연결
- `cursor`: SQL 명령을 실행하는 도구
- `row_factory`: 결과를 어떤 형태로 받을지 설정

<br>

한 번 실행해볼까요?
```python
if __name__ == "__main__":
    dbm = DatabaseManager()
    dbm.connect()
    dbm.disconnect()
```

```shell
✅ 데이터베이스 연결: test.db
✅ 데이터베이스 연결 종료
```

<br>

## 4-2. 테이블 생성

```python
    def create_table(self) -> None:
        """users 테이블 생성"""

        # users 테이블 생성 쿼리 직접 생성
        create_table_sql = """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                age INTEGER,
                created_at TEXT NOT NULL
            )
        """
        print(f"\n테이블 생성 SQL:\n{create_table_sql}")

        # SQL 실행
        self.cursor.execute(create_table_sql)

        # 변경사항을 데이터베이스에 저장
        self.connection.commit()

        print("✅ users 테이블 생성 완료!")
```

> ⚠️ 주의사항
>  
> `commit()`을 하지 않으면 변경사항이 저장되지 않습니다!
>

<br>

## 4-3. Create - 사용자 생성

```python
    def create_user(self, name: str, email: str, age: int | None = None) -> str | None:
        """새로운 사용자 생성 (Create)"""
        print(f"\n사용자 생성: {name}, {email}")

        created_at = datetime.now().isoformat()

        # SQL Insert 문 작성
        # ?는 플레이스홀더 (값이 들어갈 자리)
        insert_sql = """
            INSERT INTO users (name, email, age, created_at)
            VALUES (?, ?, ?, ?)
        """

        print(f"📝 실행 SQL:\n{insert_sql}")
        print(f"📝 값: {(name, email, age, created_at)}")

        try:
            # SQL 실행 - 플레이스홀더에 값을 전달
            self.cursor.execute(insert_sql, (name, email, age, created_at))

            # 변경사항 저장
            self.connection.commit()

            # 방금 인서트된 행의 ID 가져오기
            user_id = self.cursor.lastrowid

            print(f"✅ 사용자 생성 완료! ID: {user_id}")
            return user_id
        except sqlite3.IntegrityError as e:
            print(f"❌ 에러: {str(e)}")
            return None
```

> 💡 플레이스홀더 (?) 사용 이유
> 
> 
> `?`를 사용하면 SQL 인젝션을 방지할 수 있습니다.
> 
> 나쁜 예: `f"INSERT INTO users VALUES ('{name}')"`
> 
> 좋은 예: `execute("INSERT INTO users VALUES (?)", (name,))`

<br>

사용자를 한 번 생성해봅시다.
```python
if __name__ == "__main__":
    dbm = DatabaseManager()

    # DB 연결
    dbm.connect()

    # 테이블 생성
    dbm.create_table()

    # 유저 생성 (Create)
    user_id: str = dbm.create_user(
        name="jh", email="jh@jh.com", age=29
    )
```

```shell
사용자 생성: jh, jh@jh.com
📝 실행 SQL:

            INSERT INTO users (name, email, age, created_at)
            VALUES (?, ?, ?, ?)
        
📝 값: ('jh', 'jh@jh.com', 29, '2025-11-09T08:33:44.539447')
```

<br>

## 4-4. Read - 사용자 조회

```python
    def get_user_by_id(self, user_id: int) -> dict|None:
        """ID로 사용자 조회"""
        print(f"🔍 ID로 사용자 조회: {user_id}")

        select_sql = """
            SELECT id, name, email, age, created_at FROM users WHERE id = ?
        """

        # SQL 실행
        self.cursor.execute(select_sql, (user_id,))

        # 결과 가져오기
        row = self.cursor.fetchone()
        
        if row:
            user = dict(row) # Row를 딕셔너리로 변환
            print(f"사용자 찾음!: {user}")
            return user
        else:
            print(f"사용자 못찾음!")
            return None
```

> 💡 fetch 메소드 종류
> 
> - `fetchone()`: 첫 번째 결과만 반환
> - `fetchall()`: 모든 결과를 리스트로 반환
> - `fetchmany(n)`: n개의 결과만 반환

<br>

위 코드에서 추가로 확인해볼게 뭐가 있을까요?

<br>

이전에 `DatabaseManager` 클래스에서 SQLite3의 `connection` 객체에 다음과 같은 속성을 넣었던 것이 기억나십니까?
```python
# Row 타입으로 결과를 받아 딕셔너리로 처리
self.connection.row_factory = sqlite3.Row
```

<br>

여기서 위 속성을 주석 처리하고 `get_user_by_id` 메소드에서 row 데이터를 조회해보면 다음과 같이 데이터가 넘어옵니다.
```shell
(1, 'jhlee37', 'jhlee37@cafe24corp.com', 29, '2025-11-09T08:00:46.327799')
```  
데이터를 조회해봤을 때 넘어온 데이터가 어떤 컬럼의 데이터인지 알아보기가 쉽지 않죠?

<br>

그럼 다시 주석 처리 했던 `self.connection.row_factory = sqlite3.Row`를 주석 해제하고 다시 실행해보면?
```shell
{'id': 1, 'name': 'jhlee37', 'email': 'jhlee37@cafe24corp.com', 'age': 29, 'created_at': '2025-11-09T08:00:46.327799'}
```  
이런 식으로 row 데이터가 보기 좋게 dict 형태로 처리되는 것을 볼 수 있습니다!
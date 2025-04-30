---
title:  "[Docker / 모니터링] InfluxDB와 Grafana로 Proxmox VM 모니터링"
date: "2024-02-20"
description: "Influx DB, Grafana"
section: "지식 공유"
category: "도커기반 모니터링"
tags:
  - Docker
thumbnailImg: "../thumbnail.webp"
---

# 개요

![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/48b85c33-86bf-4315-a3cd-6e5434d1572e)  
홈 서버를 운영하고 있는 상황이라면 아마 높은 확률로 Proxmox를 사용하고 있을 것이다.

이번 포스팅에서는 InfluxDB와 Grafana를 연동하여 Proxmox의 호스트와 VM 자원을 모니터링 하는 방법에 대해서 작성해보려고 한다.

<br>

# 도커 볼륨 생성

먼저 컨테이너 데이터를 저장하기 위해 매핑할 볼륨을 생성해주자.
```shell
docker volume create influxdb-vol
docker volume create grafana-vol
```

<br>

# 설치

Proxmox를 모니터링 한다고 해서 Proxmox Local에서 설치하는 것은 아니다.

별도로 VM을 하나 또 생성하던지, 아니면 도커가 설치되어 있는 VM에서 진행해도 상관 없다.

단, Proxmox local에서는 진행하지 않는 것을 권장한다. 

<br>

아래와 같이 `docker-compose.yaml` 파일을 작성해주자.
```yaml
services:
  grafana:
    image: grafana/grafana
    container_name: grafana
    restart: always
    ports:
      - 3000:3000
    volumes:
      - type: volume
        source: grafana-vol
        target: /var/lib/grafana
    networks:
      - px-monitor-net

  influxdb:
      image: influxdb
      container_name: influxdb
      restart: always
      ports:
        - 8086:8086
        - 8089:8089/udp
      volumes:
        - type: volume
          source: influxdb-vol
          target: /var/lib/influxdb
      networks:
        - px-monitor-net

networks:
  px-monitor-net:
    driver: bridge
    external: true

volumes:
  grafana-vol:
    external: true
  influxdb-vol:
    external: true
```

<br>

잘 작성했다면 docker compose를 실행하자.
```shell
docker-compose up -d --build
```  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/3062262b-70cf-47ad-8686-ff946c804771)

<br>

# influxdb 버킷 구성

컨테이너가 정상적으로 생성되었다면 이제 proxmox의 데이터를 받아줄 influxdb를 구축해주도록 하자.

먼저 `http://<VM주소>:8086`으로 접속하고 조직이름과 버킷을 생성해주자.  

이 예제에서는 `wtt / proxmox`로 진행한다.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/04a3f997-58c7-4b60-9282-2f1f9a9ce62a)  
모두 입력했다면 `Continue` 클릭

<br>

그러면 아래와 같은 창으로 리다이렉트되고 위에 토큰이 표시될텐데, 해당 토큰의 경우 따로 보관해주도록 하자.
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/1e449ee2-7959-46fc-b525-055bdc6ce1b3)

<br>

메인 화면으로 이동 후 좌측 Load Data - API Tokens로 이동해주자.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/3cb9c581-2a56-43f5-b011-3129d4fb7a44)

<br>

기본 토큰의 경우 최고 관리자의 권한이므로 보안 문제가 발생할 수 있기에 별도로 하나 생성해주자.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/1f666fc7-ca76-4618-887d-6e7af2e7c0e6)

<br>

그리고 생성된 API 키 값을 어딘가에 복사해놓자.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/1dc0c6a5-c64b-4520-8bca-e141e465a451)

<br>

# proxmox Metric 전송

Proxmox의 Metric 데이터를 InfluxDB로 보내줘야 한다.

Proxmox 클러스터 - 메트릭 서버 - InfluxDB로 추가해주자.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/5eaec9c7-f0ea-49ae-990d-639c7288a505)  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/f5d18196-7b44-4dcb-8639-5c536055f1eb)

<br>

이제 데이터가 influx로 정상적으로 넘어오는지 확인해보자.

influxdb로 다시 넘어가서 Data Explorer로 가보자.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/17509693-dbe0-4609-a71a-c04af78b13b8)  
위처럼 host가 잘 나온다면 성공이다.

<br>

# grafana 설정

이제 그라파나 대시보드를 설정해주자.

`http://<VM 주소>:3000`으로 접속하자.

기본 계정은 `admin/admin` 이다.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/5c2abc6d-caf7-4027-8dfe-924ce0d4deb0)

<br>

그리고 Connections - Data sources로 이동하여 새로운 data source를 생성하자.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/631c69ea-e931-49ed-b760-c6b8b10ee050)  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/1447152a-4f23-4733-aa33-d7c4cccfab76)  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/7dc039f4-8fa1-41bf-9039-79db675f3575)

<br>

## grafana에서 데이터 쿼리 및 시각화

grafana와 influxdb 설정이 완료 되었으니 이제 대시보드를 구성해주면 된다.

대시보드의 경우 [https://grafana.com/grafana/dashboards/15356](https://grafana.com/grafana/dashboards/15356)를 사용해볼거다.

아니면 [https://grafana.com/grafana/dashboards](https://grafana.com/grafana/dashboards)에서 원하는 대시보드를 찾아도 된다.

원하는 형태의 대시보드를 찾았다면 우측하단에 id를 기억해주면 된다.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/abfde4ea-d0df-4114-b6f4-06f447cd5cd5)

<br>

그라파나 대시보드로 이동하여 우측하단 New - import 를 선택해주자.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/fa73c708-dbd7-40ce-8b90-bd11e9baaa80)

<br>

그리고 아까 봐둔 ID를 넣고 Load해주면 아래처럼 나올 것이다.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/51d8206f-3ebe-454f-9555-7e1d24f404ab)

<br>

그러면 이렇게 대시보드가 잘 나온다.  
![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/48b85c33-86bf-4315-a3cd-6e5434d1572e)
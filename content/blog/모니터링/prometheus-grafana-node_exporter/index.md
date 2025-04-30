---
title:  "[Docker / 모니터링] 서버 리소스 모니터링 스택 구축하기 (prometheus + grafana + node-exporter)"
date: "2024-03-03"
description: ""
section: "지식 공유"
category: "도커기반 모니터링"
tags:
  - Docker
thumbnailImg: "../thumbnail.webp"
---

# 개요

`prometheus`, `node-exporter`, `grafana`를 사용하여 

리눅스 기반 서버들의 리소스를 모니터링할 수 있는 대시보드를 구축해볼 것이다.

<br>

대략적인 구성은 다음과 같다.  
![image](https://github.com/user-attachments/assets/ca75747d-cc36-4023-bc83-c9ab3f7b5491)

<br>

위 사진을 기반으로 `exporter` -> `prometheus` -> `grafana`의 순서대로 데이터가 넘어가는 파이프라인 구조를 구축할거고,

각 서비스는 `docker compose`를 사용하여 도커 컨테이너로 띄울거다.

또한, `node-exporter`로 다른 노드들도 추가하는 방법까지 기록해보려고 한다.

<br>

# 운영 환경

모든 서비스들은 Docker 컨테이너로 배포되므로, 도커 및 도커 컴포즈 설치가 필요하다.

- docker - [https://docs.docker.com/engine/install/](https://docs.docker.com/engine/install/)
- docker compose - [https://docs.docker.com/compose/install/](https://docs.docker.com/compose/install/)

<br>

# node-exporter

`node-exporter`들을 [dockerhub](https://hub.docker.com/search?q=node-exporter)에서 찾아보면 다음과 같은 exporter들이 쭈르륵 뜰거다.  
![image](https://github.com/user-attachments/assets/8f12cc19-f41b-4a4e-84c5-d7ec5aec2244)  
여기서 `prom/node-exporter`를 사용해 노드들의 매트릭을 분출시키는 과정을 살펴보자!

<br>

`prom/node-export`를 눌러 docs를 읽어보면 다양한 활용 방법에 대한 예시가 나와있다.

파라미터나 `yml` 파일 작성할 때의 주의 사항 등 ..

필요에 따라 내용을 추가하거나 `yml` 파일을 커스터마이징하여 사용할 수도 있다.

<br>

# YAML 작성

- 참고 - [https://github.com/vegasbrianc/prometheus/blob/master/docker-compose.yml](https://github.com/vegasbrianc/prometheus/blob/master/docker-compose.yml)

<br>

## docker-compose.yml

아래 `yaml`은 위 링크를 참고하여 작성한 `docker-compose.yml` 파일이다.
```yaml
services:
  prometheus:
    image: prom/prometheus
    restart: always
    container_name: prometheus
    volumes:
      - "./prometheus/prometheus.yml:/etc/prometheus/prometheus.yml"
      - "prom-data:/prometheus"
    ports:
      - "9090:9090"
    command:
      - "--storage.tsdb.path=/prometheus"
      - "--config.file=/etc/prometheus/prometheus.yml"
    networks:
      - "monitor-net"
  
  grafana:
    image: grafana/grafana
    restart: always
    container_name: grafana
    depends_on:
      - "prometheus"
    volumes:
      - "grafana-data:/var/lib/grafana"
      - "./grafana/provisioning:/etc/grafana/provisioning"
    ports:
      - "3000:3000"
    networks:
      - "monitor-net"
    
  node_exporter:
    image: prom/node-exporter
    container_name: exporter    
    volumes:
      - "/proc:/host/proc:ro"
      - "/sys:/host/sys:ro"
      - "/:/rootfs:ro"
    ports:
      - "9100:9100"
    command:
      - "--path.procfs=/host/proc"
      - "--path.rootfs=/rootfs"
      - "--path.sysfs=/host/sys"
      - "--collector.filesystem.mount-points-exclude=^/(sys|proc|dev|host|etc)($$|/)"      
    networks:
      - "monitor-net"

networks:
  monitor-net:
    driver: bridge
    external: false

volumes:
  prom-data: {}
  grafana-data: {}
```  

<br>

위 `docker-compose.yml` 파일은 `prometheus`, `grafana`, `node exporter`를 컨테이너로 띄운다.

여기서 네트워크 및 볼륨은 세 서비스 간의 데이터 및 통신을 위해서 생성해준 것인데

네트워크의 경우에는 도커 컴포즈가 각 프로젝트마다 별도의 bridge 네트워크를 따로 생성해 컨테이너들을 묶어주기 때문에 

굳이 필수로 넣어야 하는 옵션은 아니기는 하지만, 도커 네트워크를 추후에 명시적으로 넣어줄 수도 있으니까 나는 `networks` 항목을 넣어줬다.

<br>

## prometheus.yml

`prometheus` 컨테이너를 명시할 때, 프로젝트 경로에 `prometheus/prometheus.yml` 파일을 `volumes`에 명시해줬기 때문에,

관련한 설정을 추가해줘야 한다.

<br>

`docker-compose.yml` 있는 경로에 아래 명령을 실행해 `prometheus` 디렉토리를 생성하자.
```shell
mkdir prometheus
```

<br>

그리고 아래 내용을 `prometheus.yml` 파일로 만들어주자.
```shell
vim prometheus/prometheus.yml
```

```yaml
global:
  scrape_interval: 15s
  scrape_timeout: 15s
  evaluation_interval: 2m

  external_labels:
    monitor: "codelab-monitor"
    query_log_file: query_log_file.log

scrape_configs:
  - job_name: "monitoring-item"
    scrape_interval: 10s
    scrape_timeout: 10s
    metrics_path: "/metrics"
    scheme: "http"

    static_configs:
      - targets: ["prometheus:9090", "node_exporter:9100"]
        labels:
          service: "monitor"
```  
이 파일에서 중요한 포인트는 `targets` 속성이다.

안에 들어가는 주소의 경우 `localhost`가 아닌 컨테이너의 이름을 넣어주었다.

만약 prometheus 서버와 node_exporter 서버가 각각 다른 서버로 분리되어 있다면

위처럼 컨테이너 이름이 아닌 각 서버의 IP를 기입해줘야 한다.

<br>

그리고 여기서 컨테이너 이름 명시가 가능한 이유는 도커에서 지원하는 서비스 디스커버리(Service Discovery) 기능 때문이다.

자세한 내용은 구글에 검색해보는 걸로 하자.

<br>
<br>

# 도커 컴포즈 실행

이제 docker compose를 실행해보자.
```shell
docker-compose up -d
```

<br>

컨테이너 상태를 확인해보자.
```shell
watch docker-compose ps
```  
![image](https://github.com/user-attachments/assets/0111477a-a15c-4c6c-8141-63591c5f62da)

<br>

# 메트릭 확인

`localhost:9100`으로 접속하여 `node-exporter`가 정상적으로 메트릭을 출력하고 있는지 확인해보자.  
![image](https://github.com/user-attachments/assets/b4e86d8d-5675-43a9-b49b-0519e5c3b1c9)  
정상적으로 메트릭이 출력된다.

<br>

메트릭의 자세한 정보를 봐볼까?

위 "Metrics"를 클릭하면 `localhost:9100/metrics`로 이동하고, 거기서 아래와 같은 데이터를 확인할 수 있다. 여기서 새로고침을 누르면 계속해서 정보가 업데이트된다.  
![image](https://github.com/user-attachments/assets/248da3ea-1fd7-4fcb-905b-903190d69f9d)

<br>
<br>

이렇게 노출된 메트릭을 프로메테우스가 수집해 가는데, 이는 `localhost:9090`으로 접속해 확인할 수 있다.  
![image](https://github.com/user-attachments/assets/8bd0fe54-fa3a-4061-8b85-95ce36fe0fb5)

<br>

`prometheus.yml` 파일을 정의했을 때, `targets`의 파라미터로 넣은 컨테이너의 메트릭을 위와 같이 수집한다.

따라서 `targets`에 다른 노드들의 주소 값을 넣으면 해당 노드에 대한 메트릭도 수집할 수 있는 셈인거다.

<br>

# 그라파나 설정

이제 본격적으로 그라파나 대시보드를 만들어 볼거다.

그 전에, `localhost:3000`으로 접속해 그라파나 홈페이지로 접속하자.  
![image](https://github.com/user-attachments/assets/09fa2a84-444d-4ef3-81f6-0ca181d1600e)  
초기 로그인 정보는 `admin/admin` 이다.

<br>

접속하면 기본적인 대시보드 화면으로 리다이렉트로 된다.
![image](https://github.com/user-attachments/assets/8832a87b-9fc0-4fb0-b13f-0d05beaf57ae)

<br>

먼저 메트릭을 그라파나와 연동하는 작업을 해줘야 한다.

<br>

## 메트릭 연동

prometheus를 연결할거다.

왼쪽 메뉴의 `Connections - Data source`를 통해서 prometheus를 연결할 수 있다.  
![image](https://github.com/user-attachments/assets/5d33376a-0430-42f1-a0fb-9070ccb3ec72)  
![image](https://github.com/user-attachments/assets/899eb9c9-54e9-489b-81d1-c4ef5c08dd6e)  

<br>

여기서 확인해야 할 건 `grafana`와 `prometheus`는 도커 컴포즈를 통해 컨테이너로 배포된 상황이다.

따라서 도커의 서비스 디스커버리 기능으로 url에 `서비스명:포트`만으로 prometheus 연동이 가능하다.  
![image](https://github.com/user-attachments/assets/0bd4fe3a-cb55-448e-8522-7d22ec487cbd)

<br>

만약 prometheus, grafana 서버가 각각 다른 서버로 분리되어 있다면?

위에서 말했듯이 해당 서버의 `IP:포트`를 기입해야 한다.

<br>

URL을 적어준 후, `Save & test`를 클릭해 프로메테우스를 연결해주자.

이렇게 되면 `node-exporter` - `prometheus` - `grafana`의 연동이 끝났고 의존성도 물려받게 된다.  
![image](https://github.com/user-attachments/assets/4de8714c-c8e6-40e3-8d0b-4ccb2093f837)

이제 대시보드를 만들어보자


## 그라파나 대시보드 생성

왼쪽 메뉴에서 `Dashboards`를 클릭해 대시보드 페이지로 이동하자.  
![image](https://github.com/user-attachments/assets/0549211b-1a9a-4cb6-926f-620c8bf2e39f)


<br>

여기서 `Create dashboard`로 자기만의 대시보드를 만드는 것도 좋지만,

그라파나가 처음이면 상당히 복잡하고 어려울거다. 나도 도저히 혼자 처음부터 만들 엄두가 안나서 다른 사용자들이 만든 대시보드를 사용하기로 했다.

다른 사용자들이 만든 대시보드들은 아래 링크에서 확인 가능하다.  
[https://grafana.com/grafana/dashboards/](https://grafana.com/grafana/dashboards/)

<br>

나의 경우에는 `1860` 이라는 node-exporter용 대시보드를 선택했다.

id에 1860을 입력하고, prometheus를 마저 연결하면 아래와 같은 창이 뜬다.  
![image](https://github.com/user-attachments/assets/dcfb244b-3da2-4bfb-850a-aab93ee46bd3)

<br>

여기서 `import`를 눌러주면 대시보드 확인이 가능하다.  
![image](https://github.com/user-attachments/assets/f0af7026-6569-4bf9-a50f-f377c396feb1)

자, 여기까지만 하면 내 컴퓨터(서버)에서 9100번 포트로 출력되는 메트릭을 수집하여 모니터링하는 과정이 끝나게 된다.

그렇지만 내 컴퓨터에서만 만족할 수는 없다.

다른 모니터링 해야 할 장비들이 내 컴퓨터만 있는 것은 아니니까!

<br>

# 클라이언트에 node-exporter 설정

이번 실습에서의 클라이언트 OS는 리눅스가 되겠다.

해당 클라이언트의 메트릭을 수집하여 모니터링 하기 위해, `node-exporter`를 클라이언트 서버에 설정해보자!

<br>

## node-exporter 설치

- 아래 단계를 차근차근 따라해보자.

<br>

**1. 리눅스 기반의 node-exporter 다운로드**

node-porter의 최신 release는 아래 링크에서 확인  
[https://github.com/prometheus/node_exporter/releases](https://github.com/prometheus/node_exporter/releases)

```shell
wget https://github.com/prometheus/node_exporter/releases/download/v1.8.1/node_exporter-1.8.1.linux-amd64.tar.gz

tar xvfz node_exporter-1.8.1.linux-amd64.tar.gz

mv node_exporter-1.8.1.linux-amd64/node_exporter /usr/local/bin/
```

<br>

**2. /etc/systemd/system/node_exporter.service 파일을 vi로 편집하여 다음 내용 추가**

```conf
[Unit]
Description=Node Exporter
Wants=network-online.target
After=network-online.target

[Service]
User=root
Group=root
Type=simple
ExecStart=/usr/local/bin/node_exporter

[Install]
WantedBy=multi-user.target
```

<br>

**3. systemctl 명령어를 통해 실행**

```shell
# node_exporter를 지금 바로 실행
systemctl enable --now node_exporter.service

# 상태 확인
systemctl status node_exporter.service
```

<br>

**4. node_exporter가 정상 동작 중인지 netstat으로 확인해보자.**

```shell
netstat -nltp
```  
![image](https://github.com/user-attachments/assets/6f055938-4c20-4057-9816-da1e66a9e5e2)  
보면 `9100`번 포트가 정상 동작 중인 것을 볼 수 있을 거다.


<br>

**5. prometheus.yml의 targets에 클라이언트 추가하기**

이제 모니터링 서버로 다시 돌아가서

prometheus.yml 파일의 targets 속성에 해당 클라이언트의 정보를 추가해주자.  
![image](https://github.com/user-attachments/assets/f778ee3a-67c2-4080-b69f-98a8efc3db61)  

<br>

이제 해당 클라이언트의 메트릭도 수집하여 모니터링할 수 있게 되었다!  
![image](https://github.com/user-attachments/assets/b9b7382d-2438-488b-8bdf-dcb70e1d4420)
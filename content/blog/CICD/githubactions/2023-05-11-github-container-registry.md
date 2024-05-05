---
title:  "[Github Actions] Github Container Registry 사용하기"
date: "2023-04-21"
description: "Github Actions #12"
section: "지식 공유"
category: "Github Actions"
tags:
  - Github Actions
thumbnailImg: "./thumbnail.webp"
---

# 준비사항

- [Github 계정](https://github.com/)
- [클라우드타입 계정](https://cloudtype.io/)

<br>

# 프로젝트 트리

```shell
$ tree -L 2 ./
./
├── README.md
└── react-app
    ├── Dockerfile
    ├── LICENSE
    ├── index.html
    ├── package-lock.json
    ├── package.json
    ├── public
    ├── src
    ├── vite.config.js
    └── yarn.lock
```

<br>

# Dockerfile

```dockerfile
FROM node:16-buster AS builder

WORKDIR /app

COPY package*.json .

RUN npm ci

COPY ./ ./

RUN npm run build

# Production 런타임 - Nginx
FROM nginxinc/nginx-unprivileged:1.23 AS runner

WORKDIR /usr/share/nginx/html

COPY --from-builder /app/dist .

ARG PORT=8080

EXPOSE ${PORT}

CMD [ "nginx", "-g", "daemon off;"]
```

<br>

# 깃허브 토큰 설정

**a. 저장소 시크릿 설정하기**  
앞서 생성한 GHP(Github Personal Token)을 Github Actions을 적용하려는 저장소에 설정. 저장소의 `Settings` > `Security` > `Secrets and variables` 으로 이동  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/405ed370-0d72-45ec-9436-16e5ab29f5a3)

<br>

# 클라우드 타입 프로젝트 생성  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/909ca6d7-04ae-4332-932d-af103999f20c)

<br>

# Workflow 작성

**a. 배포된 React 앱에 Github Actions 적용**
```yml
name: Deploy to cloudtype
on:
  push:
    branches:
      - main
  workflow_dispatch:
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - name: "1. Checkout"
        uses: actions/checkout@v2

      - name: "2. Connect deploy key"
        uses: cloudtype-github-actions/connect@v1
        with:
          token: {% raw %} ${{ secrets.CLOUDTYPE_TOKEN }} {% endraw %}
          ghtoken: {% raw %} ${{ secrets.GHP_TOKEN }} {% endraw %}
      
      - name: Deploy
        uses: cloudtype-github-actions/deploy@v1
        with:
          token: {% raw %} ${{ secrets.CLOUDTYPE_TOKEN }} {% endraw %}
          project: 20911876/react-app
          stage: main
          yaml: |
            name: react
            app: web
            options:
              docbase: /build
              nodeversion: 14
              spa: true
            context:
              git:
                url: {% raw %} git@github.com:${{ github.repository }}.git {% endraw %}
                ref: {% raw %} ${{ github.ref }} {% endraw %}
              preset: react
```

<br>

**b. 프라이빗 레지스트리 이미지 배포 - Github Container Registry**
```yml
name: Create and Publish a Docker Image, Deploy to CloudType
on:
  push:
    branches:
      - main
  workflow_dispatch:

env:
  REGISTRY: yshrim12
  IMAGE_NAME: react
  DOCKER_USERNAME: {% raw %} ${{ secrets.DOCKER_USERNAME }} {% endraw %}
  DOCKER_PASSWORD: {% raw %} ${{ secrets.DOCKER_PASSWORD }} {% endraw %}

jobs:
  build-and-push-image:
    runs-on: ubuntu-latest
    steps:
      - name: "1. Checkout repository"
        uses: actions/checkout@v3
      
      - name: "2. Log in to the Docker hub"
        uses: docker/login-action@f054a8b539a109f9f41c372932f1ae047eff08c9
        with:
          username: {% raw %} ${{ env.DOCKER_USERNAME }} {% endraw %}
          password: {% raw %} ${{ env.DOCKER_PASSWORD }} {% endraw %}

      - name: "3. Extract metadata (tags,labels) for docker"
        id: meta
        uses: docker/metadata-action@98669ae865ea3cffbcbaa878cf57c20bbf1c6c38
        with:
          images: {% raw %} ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }} {% endraw %}
      
      - name: "4. Build and push docker image"
        uses: docker/build-push-action@ad44023a93711e3deb337508980b4b5e9bcdc5dc
        with:
          context: ./
          push: true
          tags: {% raw %} ${{ steps.meta.outputs.tags }} {% endraw %}
          labels: {% raw %} ${{ steps.meta.outputs.labels }} {% endraw %}
      
      - name: "5. Deploy to CloudType"
        uses: cloudtype-github-actions/deploy@v1
        with:
          token: {% raw %} ${{ secrets.CLOUDTYPE_TOKEN }} {% endraw %}
          project: 20911876/react-app
          stage: main
          yaml: |
            name: react
            app: container
            options:
              ports: 8080
              image: {% raw %} ${{ steps.meta.outputs.tags }} {% endraw %}
```

<br>

# 배포 결과

**a. Github Actions**  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/3a7a1bd5-f497-4384-be23-4fb189060fd8)

<br>

**b. CloudType**  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/4df4285a-e97f-4fa8-83fb-1e1a0cc81848)


<br>

**b. 웹 [https://port-0-react-k19y2kljmc7933.sel4.cloudtype.app/](https://port-0-react-k19y2kljmc7933.sel4.cloudtype.app/)**  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/e792f292-a72a-4f7f-85e3-6bed003bd41f)

<br>

# Ref

- [GitHub Actions - 클라우드 타입](https://docs.cloudtype.io/guide/cicd/github-actions)
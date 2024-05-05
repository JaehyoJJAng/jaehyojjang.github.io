---
title: "[WSL] WSL 우분투(Ubuntu)에서 Jekyll 설치하기"
date: "2024-02-25"
description: "WSL jekyll 설치"
section: "지식 공유"
category: "WSL"
tags:
  - WSL
thumbnailImg: "./thumbnail.webp"
---

# ► 설치

- [https://jekyllrb-ko.github.io/docs/installation/ubuntu/](https://jekyllrb-ko.github.io/docs/installation/ubuntu/)

<br>

**1. 패키지 DB 업데이트**
```shell
sudo apt-get update -y
```

<br>

**2. 의존성 패키지 설치**
```shell
sudo apt-get install ruby-full build-essential zlib1g-dev
```

**3. 젬 설치 경로를 설정하는 환경변수들을 `~/.bashrc` 파일에 추가**
```shell
echo '# Install Ruby Gems to ~/gems' >> ~/.bashrc
echo 'export GEM_HOME="$HOME/gems"' >> ~/.bashrc
echo 'export PATH="$HOME/gems/bin:$PATH"' >> ~/.bashrc
source ~/.bashrc
```

<br>

**4. Jekyll 설치**
```shell
gem install jekyll bundler
```

<br>

**5. Github Pages 프로젝트 clone**
```shell
git clone https://github.com/mmistakes/minimal-mistakes
cd minimal-mistakes
```

<br>

**6. bundle 설치**
```shell
bundle install
```

<br>

**7. Jekyll 실행**
```shell
bundle exec jekyll server --unpublished
```
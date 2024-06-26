#!/usr/bin/bash

####
# develop 환경 실행 스크립트
# Node: v18.20.2
# https://chatgpt.com/c/25f65f45-5afb-4d67-8b6f-776280b3f50b
####

nohup $(which gatsby) develop --host=0.0.0.0 1>/dev/null 2>/dev/null &

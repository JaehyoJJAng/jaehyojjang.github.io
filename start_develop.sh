#!/usr/bin/bash

####
# develop 환경 실행 스크립트
# Node: v18.20.2
####

nohup $(which gatsby) develop --host=0.0.0.0 1>/dev/null 2>/dev/null &

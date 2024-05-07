#!/usr/bin/bash

####
# develop 환경 실행 스크립트
####

nohup $(which gatsby) develop --host=0.0.0.0 1>/dev/null 2>/dev/null &

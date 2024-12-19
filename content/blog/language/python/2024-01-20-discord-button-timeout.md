---
title: "[Python] 디스코드(Discord) 버튼 타임아웃(timeout) 해결하기"
date: "2024-01-20"
description: "Python"
section: "지식 공유"
category: "Python"
tags:
  - Python
  - discord
thumbnailImg: "./thumbnail.webp"
--- 

# 개요


`discord.py`에서 `discord.ui.View`를 사용하여 생성된 버튼의 기본 수명은

디폴트로 **3분(180초)** 이다.

그로 인해서 디스코드 봇을 실행하고, 일정 시간이 지난 다음 버튼을 클릭하면 다음과 같이 "상호작용 실패" 라는 에러가 발생하게 된다.  
![image](https://github.com/user-attachments/assets/1ef95efa-98bd-4736-8c49-843d9190cd4f)

<br>

관련된 오류 내용은 [https://stackoverflow.com/questions/72312099/discord-py-button-responses-interaction-failed-after-a-certain-time](https://stackoverflow.com/questions/72312099/discord-py-button-responses-interaction-failed-after-a-certain-time)에서 자세하게 확인이 가능하다.

그래서 이번 게시글에서는 해당 timeout 문제를 해결하는 여러 가지 방법에 대해서 기록해보려고 한다.


<br>
<br>

# 상호작용 실패 해결하기

## 1. timeout 설정 늘리기

`discord.ui.View`를 생성할 때 `timeout` 값을 명시적으로 설정해 타임아웃을 해제하거나 연장할 수 있다.
```python
import discord
from discord.ext import commands

class MyView(discord.ui.View):
    def __init__(self, timeout=600):  # 10분 (600초)으로 설정
        super().__init__(timeout=timeout)

bot = commands.Bot(command_prefix="!")

@bot.command()
async def button(ctx):
    view = MyView()
    button = discord.ui.Button(label="클릭!", style=discord.ButtonStyle.green)

    async def button_callback(interaction):
        await interaction.response.send_message("버튼 눌렀음!")

    button.callback = button_callback
    view.add_item(button)
    await ctx.send("버튼1", view=view)

bot.run("디스코드봇토큰입력")
```  
이렇게 하면 버튼의 수명이 `timeout` 값에 따라 늘어나거나 해제된다.

<br>


## 2. View 재등록

타임아웃 이후에도 버튼을 계속 사용할 수 있도록, 새로운 View를 만들어 메시지에 업데이트하거나 버튼을 다시 등록해야 한다.

<br>

특정 시간을 간격으로 View를 재등록한다면 다음과 같은 코드를 작성해볼 수 있다.
```python
@bot.command()
async def persistent_button(ctx):
    view = MyView()

    async def update_view():
        while True:
            await asyncio.sleep(300)  # 5분마다 View를 새로고침
            await ctx.edit(view=MyView())

    button = discord.ui.Button(label="지속 버튼", style=discord.ButtonStyle.blurple)

    async def button_callback(interaction):
        await interaction.response.send_message("지속 버튼이 눌렸습니다!")

    button.callback = button_callback
    view.add_item(button)
    await ctx.send("이 버튼은 지속적으로 작동합니다!", view=view)

    bot.loop.create_task(update_view())
```

<br>

## 3. Persistent View 사용

만약 봇이 재시작되어도 버튼이 되기를 원한다면 Discord의 `Persistent View` 기능을 사용하면 된다.

이를 위해서는 버튼에 다음과 같이 `custom_id`를 설정해야 한다.
```python
class PersistentView(discord.ui.View):
    def __init__(self):
        super().__init__(timeout=None)  # 타임아웃 없음

    @discord.ui.button(label="Persistent Button", style=discord.ButtonStyle.green, custom_id="persistent_button")
    async def persistent_button(self, button: discord.ui.Button, interaction: discord.Interaction):
        await interaction.response.send_message("이 버튼은 재시작 후에도 유지됩니다!", ephemeral=True)

@bot.event
async def on_ready():
    # 봇이 시작되면 View를 등록
    bot.add_view(PersistentView())
    print(f"Logged in as {bot.user}!")
```
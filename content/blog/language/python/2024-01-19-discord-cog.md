---
title: "[Python] 디스코드 봇 - Cog로 코드를 모듈화하기 (nextcord)"
date: "2024-01-19"
description: "Python"
section: "지식 공유"
category: "Python"
tags:
  - Python
thumbnailImg: "./thumbnail.webp"
--- 

# ◾️ 개요

`Cog`를 사용하면 코드를 모듈화하고 기능을 논리적으로 분리할 수 있습니다. 이를 통해 코드의 가독성이 향상되고 유지 관리가 용이해집니다. 예를 들어, 각 Cog는 특정 기능 또는 목적에 대응하며, 필요할 때 Cog를 추가하거나 제거하여 봇의 기능을 조정할 수 있습니다. 또한, 여러 명의 개발자가 동시에 작업할 때 각자의 Cog를 관리하고 개발할 수 있으므로 협업이 용이합니다.

<br>

# ◾️ 앱(봇) 생성

다음 게시글 참고 👉 [디스코드 봇 구현하기 - WTT Devlog](https://jaehyojjang.dev/python/discord-bot/#%EF%B8%8F-앱봇-생성)

<br>

# ◾️ 봇 개발하기

아래 패키지 사전 설치
```shell
pip install -r requirements.txt
```

<br>

requirements.txt
```shell
nextcord==2.6.0
```

<br>

## ▪️ 코드

- next API 공식 문서
  - [https://docs.nextcord.dev/en/stable/api.html](https://docs.nextcord.dev/en/stable/api.html)

<br>

{% include codeHeader.html name="main.py" %}
```python
import nextcord
from nextcord.ext import commands
import os

intents = nextcord.Intents.all()
bot = commands.Bot(command_prefix='/', intents=intents, help_command=None)
_token = '<TOKEN>'

@bot.event
async def on_ready():
    print(f'{bot.user} is ready!')
    # 봇의 현재 활동 상태 지정하기
    activity = nextcord.Activity(type=nextcord.ActivityType.playing, name='Palworld')
    await bot.change_presence(activity=activity)

# Error Handling
@bot.event
async def on_command_error(ctx, error):
    if isinstance(error, commands.CommandNotFound):
        await ctx.send('This command does not exist.')
    elif isinstance(error, commands.MissingPermissions):
        await ctx.send("You don't have the required permissions to use this command.")
    elif isinstance(error, commands.MissingRequiredArgument):
        await ctx.send("You are missing a required argument.")
    elif isinstance(error, commands.CommandOnCooldown):
        await ctx.send("This command is on cooldown. Please try again later.")
    else:
        await ctx.send(f'An error occured: {error}')

if __name__ == '__main__':
    for filename in os.listdir("cogs"):
        if filename.endswith(".py"):
            bot.load_extension(f"cogs.{filename[:-3]}")
    bot.run(_token)
```  

**코드 설명**

- 먼저 코드의 시작 부분에서 필요한 모듈들을 가져옵니다.
  - `nextcord`: 디스코드 봇을 만들기 위한 모듈입니다.
  - `nextcord.ext.commands`: 명령어 기반의 디스코드 봇을 작성하기 위한 부가적인 모듈입니다.
  - `os`: 운영 체제와 상호 작용하기 위한 모듈입니다.
- 다음으로, intents 변수를 설정합니다.
  - `nextcord.Intents.all()`: 모든 인텐트를 활성화합니다. 인텐트는 디스코드 봇이 수신하는 이벤트를 제어하는 데 사용됩니다.
- 그 후, `commands.Bot` 클래스를 사용하여 봇을 초기화합니다.
  - `command_prefix=config.bot_prefix`: 봇의 명령어 접두사를 설정합니다.
  - `intents=intents`: 방금 설정한 인텐트를 전달하여 봇이 어떤 이벤트를 받을지 결정합니다.
  - `help_command=None`: 기본 도움말 명령어를 비활성화합니다.
- on_ready 이벤트 핸들러를 정의합니다.
  - 봇이 준비되면 콘솔에 메시지를 출력하고, 설정된 활동(playing, watching 등)을 설정합니다.
- 오류 처리를 위한 on_command_error 이벤트 핸들러를 정의합니다.
  - 다양한 종류의 오류에 대한 메시지를 클라이언트에게 전송합니다.
- `__name__ == '__main__'`을 사용하여 스크립트가 직접 실행될 때만 특정 작업을 수행하도록 합니다.
  - "cogs" 디렉토리에서 .py 확장자로 끝나는 파일을 모두 가져와서 각각을 Cog로서 불러옵니다.
- `bot.run(_token)`: 설정된 토큰을 사용하여 봇을 실행합니다.

<br>

이제 `cogs` 디렉토리 하위에 디스코드 봇에 추가할 기능들을 구현해주면 된다.

간단한 예시로 'hey'라고 전송하면 'hello'가 응답오도록 `cogs/hello.py`에 해당 로직을 구현해보자.  

cogs/hello.py
```python
from nextcord.ext import commands, tasks
import nextcord

class HelloCog(commands.Cog):
    def __init__(self, bot):
        self.bot = bot

    @commands.command(name="hey")
    async def hello(self, ctx:commands.Context):
        await ctx.send("hello")

def setup(bot:commands.Bot):
    bot.add_cog(HelloCog(bot))
```  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/9651fa66-9e0d-4a76-8a09-56baddfde570)

<br>


### • slash_command

- `slash_command`: 슬래시 커맨드를 사용하면 위의 [HelloCog 예제](#▪️-코드)처럼 사용자가 일일이 명령어를 기억하지 않아도 된다.

<br>

cogs/example.py
```python
from nextcord.ext import commands
import nextcord

class HelloCog(commands.Cog):
    def __init__(self, bot):
        self.bot: commands.Bot = bot
    
    @nextcord.slash_command(name='say',description='Say it!')
    async def hello(self,interaction: nextcord.Interaction) -> None:
        text: str = 'Hello!'
        interaction.response.send_message(text)

def setup(bot:commands.Bot):
    bot.add_cog(PlayerBanCog(bot))
```  

<br>

또한, 명령어를 어드민만 사용 가능하도록 명령어에 대한 권한을 지정할 수도 있다
```python
from nextcord.ext import commands
import nextcord

class HelloCog(commands.Cog):
    def __init__(self, bot):
        self.bot: commands.Bot = bot
    
    @nextcord.slash_command(name='say',description='Say it!',default_member_permissions=nextcord.Permissions(administrator=True))
    async def hello(self,interaction: nextcord.Interaction) -> None:
        text: str = 'Hello!'
        interaction.response.send_message(text)

def setup(bot:commands.Bot):
    bot.add_cog(PlayerBanCog(bot))
```

<br>

일반 유저도 사용할 수 있도록 하려면 아래처럼 권한을 수정하면 된다.
```python
from nextcord.ext import commands
import nextcord

class HelloCog(commands.Cog):
    def __init__(self, bot):
        self.bot: commands.Bot = bot
    
    @nextcord.slash_command(name='say',description='Say it!',default_member_permissions=nextcord.Permissions(permissions=1))
    async def hello(self,interaction: nextcord.Interaction) -> None:
        text: str = 'Hello!'
        interaction.response.send_message(text)

def setup(bot:commands.Bot):
    bot.add_cog(PlayerBanCog(bot))
```

<br>

명령어에 인자를 입력 받아볼 수도 있다.
```python
from nextcord.ext import commands
import nextcord

class HelloCog(commands.Cog):
    def __init__(self, bot):
        self.bot: commands.Bot = bot
    
    @nextcord.slash_command(name='say',description='Say it!',default_member_permissions=nextcord.Permissions(administrator=True))
    async def hello(self,interaction: nextcord.Interaction, arg: str) -> None:
        print(arg)

def setup(bot:commands.Bot):
    bot.add_cog(PlayerBanCog(bot))
```  
`arg` 변수의 경우 명령어에서 입력 받고싶은 문자열로 지정해주면 된다.


<br>

예를 들어, `steamid`라는 인자를 받도록 설정하려면 아래와 같이 인자명을 변경해주면 된다.
```python
...
    async def hello(self,interaction: nextcord.Interaction, steamid: str) -> None:
        print(steamid)
```

<br>

그리고 인자에 대한 설명도 붙여줄 수 있다.
```python
....
    async def hello(self,interaction: nextcord.Interaction, arg: str=nextcord.SlashOption(description='아무 텍스트나 입력하세요!',autocomplete=True)) -> None:
        print(arg)
```  
이렇게 하면 사용자가 해당 인자에 대해서 어떤 값을 넣어야하는지 쉽게 알 수 있게된다.

<br>

### • embed

- nextcord에서 자체적으로 지원하는 embed를 사용해보자.

<br>

{% include codeHeader.html name="cogs/embed.py" %}
```python
import nextcord
from nextcord.ext import commands

class HelloCog(commands.Cog):
    def __init__(self,bot) -> None:
        self.bot: commands.Bot = bot
    
    @nextcord.slash_command(name='say',description='Say it!',default_member_permissions=nextcord.Permissions(administrator=True))
    async def hello(self,interaction: nextcord.Interaction, arg: str) -> None:
        embed: nextcord.Embed = nextcord.Embed()
        embed.title = '인삿말'
        embed.description = '인사를 합니다'
        embed.color = 2003199
        embed.add_field(name='', value=arg, inline=True)
        interaction.response.send_message(embed=embed)
```  

<br>

### • tasks

- 매 시간마다 함수가 동작하도록 task를 등록해보자.

<br>

cogs/tasks.py
```python
from nextcord.ext import commands, tasks
import nextcord

class HelloCog(commands.Cog):
    def __init__(self, bot):
        self.bot: commands.Bot = bot

    @commands.Cog.listener()
    async def on_ready(self) -> None:
        print('Hello Cog Startomg ...')
        self.send_message.start()
    
    @tasks.loop(minutes=10)
    async def send_message(self) -> None:
        text: str | None = '안녕하세요'

        if text:
            embed: nextcord.Embed = nextcord.Embed()
            embed.title = '인삿말'
            embed.description = '인사를 합니다'
            embed.color = 2003199
            channel = self.bot.get_channel(<channel_id>)
            await channel.send(embed=embed)

def setup(bot:commands.Bot):
    bot.add_cog(ShowPlayersCog(bot))
```  
특정 채널에 10분마다 embed 메시지가 전송됨.

<br>

### • ActivityType

봇의 활동 상태또한 지정 가능하다.
```python
from src.rcon_show_players import get_users
from src.server import check_container_status
from nextcord.ext import commands,tasks
import config.config as config
import nextcord
import os

intents = nextcord.Intents.all()
bot = commands.Bot(command_prefix=config.bot_prefix, intents=intents, help_command=None)

@bot.event
async def on_ready() -> None:
    # activity_name 지정
    activity_name: str = f'Palworld'

    # 봇 상태를 playing으로 전환
    activity = nextcord.Activity(type=nextcord.ActivityType.playing, name=activity_name)
    await bot.change_presence(activity=activity)

def main() -> None:
    for filename in os.listdir('cogs'):
        if filename.endswith('.py'):
            print(f'cogs.{filename[:-3]}')
            bot.load_extension(f'cogs.{filename[:-3]}')
    bot.run(config.bot_token)
    
if __name__ == '__main__':
    main()
```  
그 외에 다른 ActivityType이 궁금하다면 아래 문서를 확인해보자.  
[https://docs.nextcord.dev/en/stable/api.html](https://docs.nextcord.dev/en/stable/api.html)
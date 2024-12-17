---
title: "[Python] nextcord로 디스코드(Discord) 봇 구현하기"
date: "2024-01-19"
description: "Python"
section: "지식 공유"
category: "Python"
tags:
  - Python
  - nextcord
  - discord
thumbnailImg: "./thumbnail.webp"
--- 

# 개요

![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/589b8271-cc6c-4140-965c-9610676dfed0)  

`discord.py`의 포크 버전인 `nextcord`를 사용하여 디스코드 봇을 구현하는 방법에 대해서 기록해보려고 한다.

<br>


# 사전 준비

디스코드 봇을 원활하게 활성화하기 위해서는 몇 가지의 사전 준비 작업이 필요하다!

아래 단계들을 차근차근 따라하여 사전 준비를 완료해보자.

<br>

## 앱(봇) 생성

우선 [디스코드 개발자 포털](https://discord.com/developers/applications)에 들어가서 새로운 애플리케이션(Bot)을 생성해주도록 하자.  
(디스코드 가입이 되어있지 않다면 [가입](https://discord.com/login) 먼저)  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/1670817a-40cb-4508-b1bd-ea2c7aa3fc72)

<br>

## 토큰 발급

애플리케이션을 생성하였다면 해당 애플리케이션의 토큰을 발급 받아야한다.  
아래의 사진과 같이 해당 앱의 설정 - 봇 메뉴에서 'Reset Token'을 실행하여 토큰을 얻도록 하자.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/26b498ed-7a2c-4f0a-b374-6562fc34088c)

> 💥 해당 토큰은 절대로 외부에 공유하지 않도록 하고, 노출되었다면 'Reset Token'으로 재갱신 해주도록 하자.

<br>

## 권한 부여

Bot이 메시지 콘텐츠를 수신하기 위해 권한 설정이 필요하다. 

Privileged Gateway Intents 영역에 **MESSAGE CONTENT INTENT**를 활성화하고 [Save Changes]를 클릭하자.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/37c931ef-9c95-41f0-90e7-893528274f21)  
Discord Privileged Gateway Intents는 Bot과 Application이 특정 민감한 데이터 및 기능에 액세스 할 수 있도록 허용하는 권한 시스템이다. 

<br>

Gateway Intents 시스템은 2018년 Discord에서 도입했으며  Bot과 Application에서 명시적으로 요청하지 않는 한 특정 데이터 및 이벤트에 대한 액세스를 제한하여 서버 성능을 개선하고 사용자 개인 정보를 보호하도록 설계되었다.

Gateway Intent에는 "privileged"과 "unprivileged" 두 가지 유형이 존재한다. 

privileged에는 서버 구성원 존재 및 구성원 데이터가 포함되며 unprivileged에는 비구성원 데이터 및 이벤트가 포함된다. 

기본적으로 Discord Bot은 privileged에 액세스 할 수 없으며 Discord 개발자 포털을 통해 명시적으로 액세스를 요청해야 가능하다.  
```shell
discord.errors.PrivilegedIntentsRequired: Shard ID None is requesting privileged intents that have not been explicitly enabled in the developer portal. It is recommended to go to https://discord.com/developers/applications/ and explicitly enable the privileged intents within your application's page. If this is not possible, then consider disabling the privileged intents instead.
```  
만약 위와 같은 오류 메시지가 나왔다면 권한 설정이 필요하므로, 위 과정을 실시해주도록 하자.

<br>

## 봇 초대하기

방금 생성한 봇을 내 채널에 초대해보자.

초대할 앱의 설정 - OAuth2 - URL Generator 메뉴에서 'bot'을 선택하자.

개발할 bot에 필요한 기능들을 체크하고, 화면 하단에 보이는 GENERATED URL을 복사하여 브라우저에서 실행해주자. 그러면 봇을 초대할 디스코드 서버를 선택할 수 있다.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/e9d49bf9-9392-4e5c-842f-8b74a7573f73)  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/6a308625-22c9-43f0-ba5c-1bad1d6aaa5b)  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/72661969-1c27-4f26-97ce-986d25690eb4)

<br>

연결이 완료되었다.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/22df51ea-e943-4d78-a210-45b45dba1b36)

<br>

# 봇 개발하기

`Cog`를 적극적으로 활용하여 봇을 구현해볼 것이다.

<br>

<div style="border: 2px solid black; padding: 10px; border-radius: 5px;">
<b>Cog가 뭔데?</b>

`Cog`를 사용하면 코드를 모듈화하고 기능을 논리적으로 분리할 수 있습니다.

이를 통해 코드의 가독성이 향상되고 유지 관리가 용이해집니다. 

예를 들어, 각 Cog는 특정 기능 또는 목적에 대응하며, 

필요할 때 Cog를 추가하거나 제거하여 봇의 기능을 조정할 수 있습니다. 

또한, 여러 명의 개발자가 동시에 작업할 때 각자의 Cog를 관리하고 개발할 수 있으므로 협업이 용이합니다.
</div>

<br>
<br>

아래 명령어를 실행하여 nextcord를 설치해주자.
```shell
pip install nextcord==2.6.0
```  
본인의 경우 `nextcord` 패키지의 버전을 `2.6.0`으로 명시하였지만, 최신 버전을 사용해도 크게 달라지는건 없어보인다.

<br>

하지만 따라오는데 문제가 생겼다면 [Nextcord Official Document](https://docs.nextcord.dev/en/stable/)를 참고하여 

변경된 메소드들이 있는지 확인해보도록 하자.

<br>

## 코드

- next API 공식 문서
  - [https://docs.nextcord.dev/en/stable/api.html](https://docs.nextcord.dev/en/stable/api.html)

<br>

**main.py**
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

<br>

**cogs/hello.py**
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


### slash_command

- `slash_command`: 슬래시 커맨드를 사용하면 위의 [HelloCog 예제](#▪️-코드)처럼 사용자가 일일이 명령어를 기억하지 않아도 된다.

<br>

**cogs/example.py**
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

### embed

- nextcord에서 자체적으로 지원하는 embed를 사용해보자.

<br>

**cogs/embed.py**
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

### tasks

- 매 시간마다 함수가 동작하도록 task를 등록해보자.

<br>

**cogs/tasks.py**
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
특정 채널에 10분마다 embed 메시지가 전송된다.

<br>
<br>

### ActivityType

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


<br>

## nextcord.ui.View

- 버튼형 UI 생성 방법

![image](https://github.com/ansohxxn/ansohxxn.github.io/assets/91415701/b62df644-01a3-4f30-9b68-471fe16c3c5e)  
`nextcord.ui.button` 이라는 데코레이터를 사용하여 버튼을 생성할 수 있다.

예시로, `nextcord.ui.View`를 상속하여 커스텀하는 `MyView`라는 클래스를 하나 만들어 사용해보자.

이렇게 하면 View에 더 많은 기능을 추가하거나, 뷰의 동작을 사용자가 정의할 수 있게된다.
```python
class ButtonView(nextcord.ui.View):
    def __init__(self, bot: commands.Bot):
        super().__init__()
        self.bot = bot
    
    @nextcord.ui.button(label='테스트 버튼', style=nextcord.ButtonStyle.danger)
    async def test_button(self, button: nextcord.ui.Button, interaction: nextcord.Interaction) -> None:
        message = await interaction.response.send_message('테스트1 로직 수행 시작!', ephemeral=True)
        
        # 사용자가 읽은 후 몇 분 후에 메시지가 사라짐.
        await asyncio.sleep(10)
        await message.delete()
```

**코드 설명**

`ButtonView` 클래스를 정의하고 있다. 이 클래스는 `nextcord.ui.View` 클래스를 상속받는다. 즉, 디스코드 UI 구성 요소를 만들 수 있는 클래스이다.
```python
class ButtonView(nextcord.ui.View)
```  

<br>

ButtonView 클래스의 생성자입니다. bot이라는 인자를 받는다.  
여기서는 commands.Bot 객체가 예상되는데, 이는 디스코드 봇을 나타낸다.  
`super().__init__()`을 통해 부모 클래스의 생성자를 호출하고, `self.bot` 속성에 전달된 `bot` 객체를 할당한다.
```python
def __init__(self, bot: commands.Bot):
    super().__init__()
    self.bot = bot
```

<br>

'테스트 버튼'을 정의하는 부분이다.  
`@nextcord.ui.button` 데코레이터는 이 메서드가 버튼을 만들 때 사용됨을 나타낸다.  
`label` 매개변수에는 버튼에 표시될 텍스트를, `style`에는 버튼의 스타일을 설정한다.  
여기서는 '테스트 버튼'이라는 텍스트와 위험한(danger) 스타일을 사용하고 있다.  
이 메서드는 버튼이 클릭되면 실행되는 콜백 함수이다.  
사용자가 버튼을 누르면 '테스트1 로직 수행 시작!'이라는 메시지가 봇에 의해 보내지고, 그 메시지는 10초 후에 삭제된다.
```python
@nextcord.ui.button(label='테스트 버튼', style=nextcord.ButtonStyle.danger)
async def test_button(self, button: nextcord.ui.Button, interaction: nextcord.Interaction) -> None:
    message = await interaction.response.send_message('테스트1 로직 수행 시작!', ephemeral=True)
    
    # 사용자가 읽은 후 몇 분 후에 메시지가 사라짐.
    await asyncio.sleep(10)
    await message.delete()
```  

<br>

마지막으로 버튼은 하나가 아닌 여러 개의 버튼을 생성할 수 있다.
```python
class ButtonView(nextcord.ui.View):
    def __init__(self, bot: commands.Bot):
        super().__init__()
        self.bot = bot
    
    @nextcord.ui.button(label='테스트 버튼', style=nextcord.ButtonStyle.danger)
    async def test_button(self, button: nextcord.ui.Button, interaction: nextcord.Interaction) -> None:
        message = await interaction.response.send_message('테스트1 로직 수행 시작!', ephemeral=True)
        
        # 사용자가 읽은 후 몇 분 후에 메시지가 사라짐.
        await asyncio.sleep(10)
        await message.delete()

    @nextcord.ui.button(label='테스트 버튼2', style=nextcord.ButtonStyle.danger)
    async def test_button(self, button: nextcord.ui.Button, interaction: nextcord.Interaction) -> None:
        message = await interaction.response.send_message('테스트2 로직 수행 시작!', ephemeral=True)
```

<br>

### 상호작용 실패 문제

- [https://github.com/Rapptz/discord.py/blob/master/examples/views/persistent.py](https://github.com/Rapptz/discord.py/blob/master/examples/views/persistent.py)
- [https://stackoverflow.com/questions/72312099/discord-py-button-responses-interaction-failed-after-a-certain-time](https://stackoverflow.com/questions/72312099/discord-py-button-responses-interaction-failed-after-a-certain-time)

버튼을 활성화하고 난 뒤로부터, 일정 시간이 지나고 다시 버튼을 클릭하면 아래와 같이 '상호작용 실패'가 발생하게 된다.

일반적으로 버튼의 경우 `timeout = none`이더라도 최대 15분간 유효하고, 또는 봇이 재부팅 된 경우 버튼이 정상적으로 동작하지 않을 수 있다.

이런 상황이 발생하지 않게 하려면, `persistent_view`를 설정해줘야 한다.

자세한 코드는 위 링크를 참조해보면 되고, 나의 경우에는 아래와 같이 설정해보았다.
```python
class ButtonView(nextcord.ui.View):
    def __init__(self, bot: commands.Bot):
        super().__init__(timeout=None) # timeout을 None으로 지정.
        ...
    
    # custon_id를 명시
    @nextcord.ui.button(label='공지사항', style=nextcord.ButtonStyle.danger, custom_id='persistent_view:danger')
    async def notice_button(self, button: nextcord.ui.Button, interaction: nextcord.Interaction) -> None:
        # 이전 메시지 삭제
        await self.delete_previous_message(user_id=interaction.user.id)
        
        # 메시지 전송        
        message = await interaction.response.send_message('공지사항 로직 수행 시작!', ephemeral=True)
        
        # 메시지 기록
        self.result_message[interaction.user.id] = message
        
        # 사용자가 읽은 후 몇 분 후에 메시지가 사라짐.
        await asyncio.sleep(10)
        await message.delete()
```

<br>

## ephemeral

`ephemeral=True` 이는 메시지가 특정 사용자에게만 보이고 다른 사용자에게는 보이지 않도록 하는 옵션이다. (나에게만 보이기)  
```python
message = await interaction.response.send_message(embed=embed, ephemeral=True)
```

<br>

## delete_after

`delete_after` 옵션은 Nextcord에서 메시지를 특정 시간이 지난 후 자동으로 삭제되도록 하는 옵션이다.

이 옵션에 초 단위의 값을 설정하면, 해당 시간이 지난 후 메시지가 자동으로 삭제된다. 이는 일회성 알림이나 임시 메시지를 관리하는데 유용하다.

예를 들어, `delete_after=10`으로 설정하면 메시지가 전송된 지 10초 후에 해당 메시지가 자동 삭제된다.
```python
message = await interaction.response.send_message(embed=embed, delete_after=10)
```  
이 예시에서는 임베드된 메시지가 전송된 후 10초 후에 자동으로 삭제된다.


<br>
<br>

# 채널 ID 확인 방법

Discord 채널 ID는 디스코드 서버 각 채널에 할당되는 고유 식별값이다. 

Discord를 이용하는데에는 채널 ID를 몰라도 문제될 게 없지만,

다양한 API 사용이나 명령, Bot 활용 등을 위해서는 필요할 수 있다.

해당 챕터에서는 디스코드에서 채널 ID를 찾는 방법에 대해서 간단하게 설명해보겠다.

<br>

**1. 개발자 모드 활성화**  

먼저 개발자 모드가 활성화되어 있는지 확인이 필요하다. 사용자 설정을 클릭해보자.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/d8696522-9a63-4a27-a8a7-c63e972ecbbb)

<br>

비활성화 상태라면 고급 -> 개발자 모드를 클릭하여 활성화해주자.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/750a3059-60f1-401f-9912-39e1278fd12d)

<br>

**2. 채널 ID 복사**  

다시 서버로 돌아와서 원하는 채널을 마우스 우클릭 후 메뉴에서 "ID 복사하기"를 클릭하자. 이제 필요한 곳에 붙여넣기를 하면된다.  
![image](https://github.com/JaehyoJJAng/githubio.comment/assets/91415701/f18ae3d5-70f7-460f-8270-37452b20f8d0)
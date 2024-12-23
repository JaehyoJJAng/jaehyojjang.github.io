---
title: "[Python] 디스코드(Discord) 버튼 \"상호작용 실패\" 해결하기"
date: "2024-09-22"
description: "Python"
section: "지식 공유"
category: "Python"
tags:
  - Python
  - discord
thumbnailImg: "./thumbnail.webp"
--- 

# 개요

`discord.py` 라이브러리를 사용하여 버튼 인터페이스 구현하고 테스트 하던 도중 다음과 같은 오류 메시지가 발생하였다.  
![image](https://github.com/user-attachments/assets/e20a00bc-e43a-4eef-a25f-76706588657b)

<br>

해당 문제는 상호작용(`Interaction`) 처리 방식에서 발생하는 문제인데, 

이번 게시글에서 해당 문제를 처리하는 방법들에 대해서 기록해보려고 한다.


<br>

# 문제 상황

버튼 클릭 시 첫 번째 클릭에서는 정상 동작하지만,

두 번째 클릭부터 "상호작용 실패" 메시지가 표시되는 문제가 발생하고 있었다.

아래는 해당 버튼과 콜백 함수의 코드 예시를 나타낸 것이다.
```python
@discord.ui.button(
    label="거래소 알림 목록",
    style=ButtonStyle.blurple,
    custom_id="button4",
)
async def button4(
    self, interaction: discord.Interaction, button: discord.ui.Button
) -> None:

    # 함수 콜백
    button.callback = self.button4

    # 채널 가져오기
    channel = self.bot.get_channel(self.channel_id)
    if channel:
        # USER ID 추출
        user_id = interaction.user.id

        # 데이터 불러오기
        data: dict = load_data()
        if str(user_id) in data:
            if len(data[str(user_id)]) == 0:
                embed = discord.Embed(title="알림 목록", description="등록된 알림이 없습니다.")
                await interaction.response.send_message(embed=embed, ephemeral=True)
            else:
                item = "\n".join([item for item in data[str(user_id)]])

                embed = discord.Embed(title="알림 목록", description=item.strip())
                await interaction.response.send_message(embed=embed, ephemeral=True)
        else:
            user_name = interaction.user.name
            embed = discord.Embed(title="알림 목록", description=f"{user_name} 님은 거래소 알림을 신청하지 않으셨어요.",)
            await interaction.response.send_message(embed=embed, ephemeral=True, delete_after=60)
```

<br>


## 원인 분석

**1. `button.callback` 설정 문제**

`button.callback`: 버튼을 클릭하면 `@discord.ui.button` 데코레이터가 자동으로 콜백 함수를 연결한다.

그러나 코드에서 `button.callback = self.button4`로 콜백을 다시 설정하고 있어 불필요한 동작이 추가되고 있다.

<br>

**2. 응답 처리 방식 문제**

`discord.py`에서의 상호작용은 한 번의 응답만 허용한다.

`interaction.response.send_message`를 호출한 뒤 동일한 상호작용 객체로 또 다른 응답을 보내려 하면 "상호작용 실패" 오류가 발생할 수 있다.

<br>

**3. 불필요한 `delete_after` 사용**

`ephemeral=True`를 사용하면 메시지가 사용자에게만 표시되고 자동으로 사라지기 때문에, `delete_after`를 굳이 설정할 필요가 없었다.

<br>

# 해결 방법

위에서 분석한 원인들을 바탕으로 다음과 같이 코드를 수정하였다.
```python
@discord.ui.button(
    label="거래소 알림 목록",
    style=discord.ButtonStyle.blurple,
    custom_id="button4",
)
async def button4(
    self, interaction: discord.Interaction, button: discord.ui.Button
) -> None:
    # 채널 가져오기 (필요하지 않으면 삭제 가능)
    channel = self.bot.get_channel(self.channel_id)
    if channel:
        # USER ID 추출
        user_id = interaction.user.id

        # 데이터 불러오기
        data: dict = load_data()
        if str(user_id) in data:
            if len(data[str(user_id)]) == 0:
                embed = discord.Embed(
                    title="알림 목록", description="등록된 알림이 없습니다."
                )
            else:
                item = "\n".join([item for item in data[str(user_id)]])
                embed = discord.Embed(title="알림 목록", description=item.strip())
        else:
            user_name = interaction.user.name
            embed = discord.Embed(
                title="알림 목록",
                description=f"{user_name} 님은 거래소 알림을 신청하지 않으셨어요.",
            )

        # 응답 보내기
        await interaction.response.send_message(
            embed=embed, ephemeral=True
        )
```

<br>

**변경된 주요 사항은 다음과 같다.**

- **1. `button.callback` 제거**: `@discrod.ui.button`로 이미 콜백이 연결되므로 해당 코드를 삭제하였다.
- **2. 응답 처리 방식 개선**: `interaction.response.send_message`를 한 번만 호출하도록 수정했다.
- **3. delete_after 제거**: `ephemeral=True`로 메시지 관리가 가능하므로 해당 옵션을 삭제했다.

<br>

# 참고 사항

- [https://discordpy.readthedocs.io/en/stable/interactions/api.html](https://discordpy.readthedocs.io/en/stable/interactions/api.html)

<br>

Discord 상호작용은 **최대 3초 이내에 응답** 해야 한다고 한다.

이 때 위에서 작성한 코드 중 `load_data()` 함수에서 응답 시간이 오래 걸릴 경우 이 때에도 "상호작용 실패"가 발생할 수 있다고 한다.

<br>

그래서 만약 버튼에서 특정 함수를 호출해 사용하는데 이 때 함수의 응답 시간이 오래 걸린다면,

먼저 `interaction.response.defer()`를 호출하여 타임아웃을 방지해야 한다.

<br>

또한 동일한 상호작용에서 `interaction.response.send_message` 이후에 추가 응답이 필요한 상황이라면

그 때에는 `interaction.response.send_message`가 아닌 `interaction.followup.send`를 사용해야 한다!
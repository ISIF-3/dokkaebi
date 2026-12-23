# 도깨비

사람의 손때가 묻은 물건에서 태어난 마지막 착한 도깨비 '누비'가, 사람 사이의 믿음을 무너뜨려 온 나쁜 도깨비들에 맞서 현대 도시를 정화하는 2D 횡스크롤 도트 게임입니다.

- [스토리와 세계관](docs/story.md)
- [컨셉아트 프롬프트](concept/prompts.md)

## 폴더

| 폴더 | 내용 |
| --- | --- |
| [`docs/`](docs) | 스토리와 세계관 |
| [`concept/`](concept) | 컨셉아트 프롬프트 |
| [`result/`](result) | ChatGPT가 만든 원본 이미지 |
| [`pixel/`](pixel) | 도트로 변환한 이미지 |
| [`game/`](game) | 브라우저에서 바로 하는 프로토타입 게임 |
| [`tools/`](tools) | 도트 변환 도구와 게임 그림 도구 |

## 프로토타입 게임

저장소를 내려받아 [`game/index.html`](game/index.html)을 브라우저로 열면 바로 시작합니다. 설치할 것은 없습니다. 서장부터 4장까지 맵 여섯 곳이 이어지고, 제목 화면에서 ← →로 원하는 장을 골라 시작할 수 있습니다.

| 장 | 맵 | 새로 나오는 적 | 보스 | 배우는 기술 |
| --- | --- | --- | --- | --- |
| 서장 마지막으로 태어난 도깨비 | 새봄의 방 | 먹물 방울 | | |
| 1장 버려진 밤 | 언덕 골목 | 도깨비불 | 먹물 더미 | |
| 사잇길 지붕길 | 지붕 | 말풍선 | | |
| 2장 얼굴 없는 학교 | 복도와 강당 | | 감투 | 글쇠 소나기 |
| 3장 속이는 시장 | 시장 | 저울추 | 눈금 | 저울추 |
| 4장 쿵쿵거리는 아파트 | 위로 오르는 아파트 | 인터폰 | 쿵쿵 | |

실타래 등불에 닿으면 솜이 채워지고, 쓰러졌을 때 그곳에서 다시 일어납니다. 숨은 기억 조각을 네 개 모을 때마다 솜이 한 뭉치 늘어납니다. 마지막으로 연 장과 찾은 조각은 그 브라우저에 저장됩니다.

| 자판 | 하는 일 |
| --- | --- |
| ← → | 이동 |
| Space | 점프, 공중에서 한 번 더 누르면 이단 점프, 누르고 있으면 활강. ↓와 함께 누르면 발판에서 내려옵니다 |
| Shift | 구르기. 구르는 동안 맞지 않고 낮은 틈을 지나갑니다 |
| ↑ | 대화, 꿰매기(정화), 나가기 |
| Q | 세 땀 베기. 이어 누르면 찌르기, 올려 베기, 내려치기가 이어집니다. 베다가 꾹 누르면 제자리에서 몰아 찌르고, 떼면 크게 한 번 찌릅니다 |
| ↑ Q / 공중 Q / 공중 ↓ Q / 구르기 중 Q | 올려 찌르기 / 돌려 베기 / 내려꽂기 / 파고들기 |
| W | 실 걸기. 바늘을 던져 끌어당기고 묶습니다 |
| ↓ W / ↑ W | 바느질 덫 / 글쇠 소나기(감투를 정화하면 배웁니다) |
| E | 솜 방패. 두른 채 다시 누르면 터뜨립니다 |
| ↓ E / ↑ E | 솜 분신 / 저울추(눈금을 정화하면 배웁니다) |
| R | 조각보(온기가 가득 찼을 때) |
| 1 2 3 4 | 국밥, 싸리 바람, 마음 듣기, 반짇고리 |
| P, M | 멈춤(기술 목록), 소리 끄기 |

고치고 싶을 때는 아래 파일을 봅니다.

- [`game/js/player.js`](game/js/player.js) 맨 위의 `TUNE`: 달리기, 점프, 구르기, 체력, 스킬 대기 시간
- [`game/js/moves.js`](game/js/moves.js): 동작마다의 자세, 기술의 세기와 빠르기
- [`game/js/skills.js`](game/js/skills.js): 던진 바늘, 덫, 분신, 저울추
- [`game/js/rig.js`](game/js/rig.js): 누비의 관절과 귀, 목도리의 흔들림
- [`game/js/text.js`](game/js/text.js): 장마다의 표지와 대사, 기억 조각, 이름
- [`game/js/level.js`](game/js/level.js): 장마다의 지형, 적과 아이템의 자리
- [`game/js/foes.js`](game/js/foes.js): 적과 보스의 행동
- [`tools/game/scenery.mjs`](tools/game/scenery.mjs): 장마다의 배경과 소품 그림

대사에 새 글자를 넣거나 지형을 바꾼 뒤에는 그림과 글꼴을 다시 만듭니다.

```bash
cd tools
npm install
npm run game
```

## 컨셉아트 만드는 순서

1. ChatGPT가 [프롬프트](concept/prompts.md)를 읽고 이미지를 만들어 `result/`에 올립니다. 작업 규칙은 [AGENTS.md](AGENTS.md)에 있습니다.
2. 변환 도구를 실행하면 도트 이미지가 `pixel/`에 저장됩니다.

```bash
cd tools
npm run pixelate
```

실제 크기(`이름.png`)와 보기용 4배 확대본(`이름@4x.png`)이 함께 저장됩니다. 이미 변환한 그림을 다시 만들 때는 파일 이름을 적습니다.

```bash
npm run pixelate -- 01_nubi_sheet.png
```

가로 도트 수, 색, 배경 제거, 점 단위 손질은 그림마다 [`tools/recipes/`](tools/recipes)에 적습니다.

원본을 줄이지 않고 한 점씩 직접 그린 도트는 [`tools/sprites/`](tools/sprites)에 글자로 적어 두고 `npm run draw`로 저장합니다. 밤 장면용 색이 있는 그림은 `이름_night.png`도 함께 저장됩니다.

배경은 [`tools/backgrounds/`](tools/backgrounds)에서 코드로 그립니다. 처음 한 번 `npm install`로 간판 글꼴을 받은 뒤 `npm run background`로 저장합니다. 간판 글꼴은 [갈무리](https://github.com/quiple/galmuri)(OFL-1.1)입니다.

서울 배경은 `pixel/bg_seoul_*`에 있습니다. 이름 끝에 `@3x`가 붙은 파일은 보기 좋게 세 배로 키운 것입니다.

| 묶음 | 파일 |
| --- | --- |
| 어두운 밤 | `01_palace` 궁궐 지붕, `02_hillside` 성곽길 언덕 동네, `03_river` 한강 다리 |
| 꺼지지 않는 밤 | `04_tents` 포장마차 골목, `05_avenue` 대로 위 육교 |
| 새벽 | `06_rooftop_dawn` 해 뜨는 옥상, `07_river_dawn` 해 뜨는 한강 |

도깨비들은 [`tools/dokkaebi/`](tools/dokkaebi)에서 코드로 그리고 `npm run dokkaebi`로 `pixel/dk_*_v2`에 저장합니다. 사람의 얼굴과 몸 없이 도구가 그대로 살아 움직이고, 도구 틈에서 도깨비불이 새어 나옵니다. 한 명씩 따로 그린 그림은 바탕이 투명합니다. `_v2`가 없는 `dk_*`는 사람 모습이 섞인 첫 번째 시안입니다.

| 묶음 | 파일 |
| --- | --- |
| 소개 그림 | `dk_good_v2` 착한 도깨비들, `dk_bad_v2` 그믐패, `dk_boss_v2` 그믐대감 |
| 장면 | `dk_scene_river_v2` 한강에서 마주친 그믐패, `dk_scene_dawn_v2` 새벽을 맞는 착한 도깨비들 |
| 한 명씩 | `dk_ssari_v2` 싸리비, `dk_gukja_v2` 국자, `dk_cheongi_v2` 청진기, `dk_gamtu_v2` 키보드, `dk_nungeum_v2` 저울, `dk_kungkung_v2` 망치, `dk_ttukttak_v2` 전화기, `dk_daegam_v2` 붓 |

도트 변환에는 Claude Code용 오픈소스 도트 스킬 [Codixel](https://github.com/mankidev/codixel)(MIT)의 코어를 씁니다. 도트 변환과 캐릭터 그리기는 Node.js 말고는 설치할 것이 없습니다.

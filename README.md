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
| [`tools/`](tools) | 도트 변환 도구 |

## 컨셉아트 만드는 순서

1. ChatGPT가 [프롬프트](concept/prompts.md)를 읽고 이미지를 만들어 `result/`에 올립니다. 작업 규칙은 [AGENTS.md](AGENTS.md)에 있습니다.
2. 변환 도구를 실행하면 도트 이미지가 `pixel/`에 저장됩니다.

```bash
cd tools
npm install
npm run pixelate
```

캐릭터 시트처럼 단색 배경을 지울 때는 파일 이름과 옵션을 함께 적습니다.

```bash
npm run pixelate -- 01_nubi_sheet.png --transparent
```

도트 변환에는 [xprite-pixelate](https://github.com/rhinoc/xprite-pixelate)(MIT)를 씁니다.

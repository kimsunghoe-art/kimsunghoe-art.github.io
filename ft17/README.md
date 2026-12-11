# FT-17 RTS 스프라이트

Renault FT(1918) 암컷(8 mm 기관총)·수컷(37 mm 포)을 RTS(스타크래프트 1 같은 위에서 내려다보는 시점)용 도트 스프라이트로 만든 것입니다.
모든 프레임은 Blender 모델(`BS_SoSR_1.15/tf_guns_mod/art/blender/tanks/renault_ft.py`)에서 하나씩 다시 렌더한 뒤 도트로 바꿨습니다.

브라우저로 `index.html`을 열면 전차를 직접 움직여 보는 시험장이 뜹니다 (GitHub Pages로도 그대로 동작).

![순찰·조준·사격 데모](preview/ft17_combat_demo.gif)

## 구성

| 레이어 | 방향 | 프레임 | 64 기준 / 128 기준 |
|---|---|---|---|
| 차체 `ft17_<v>_hull_<n>px.png` | 8 | 주행 0–3 (궤도 링크 1/4칸씩 전진, 4프레임에 한 칸 → 끊김 없이 반복) | 64 / 128 px |
| 포탑 `ft17_<v>_turret_<n>px.png` | 8 (차체와 따로) | idle · fire0 · fire1 · fire2 | 56 / 112 px |
| 파괴 `ft17_<v>_wreck_<n>px.png` | 8 | 1 (차체+포탑 한 덩어리, 불탄 상태) | 64 / 128 px |

- `<v>`: `f` 암컷, `m` 수컷. 시트의 세로 줄은 방향 **N, NE, E, SE, S, SW, W, NW** 순서입니다.
- `_shadow.png`: 같은 배치의 그림자(검정, 알파 약 45 %).
- `frames/`: 같은 내용의 낱장 PNG.
- 팔레트: 두 전차가 같은 색표(본체 64색 + 포구 화염 5색 + 잔해 12색)를 씁니다.

## 게임에서 합치는 법

`sprites/ft17_layers.json`에 크기별 프레임 크기, 포탑 중심, **차체 방향별 앵커**(포탑 회전축이 차체 프레임 안 어디에 있는지)가 들어 있습니다.

1. 그리는 순서: 차체 그림자 → 포탑 그림자 → 차체 → 포탑
2. 포탑 왼쪽 위 = 차체 왼쪽 위 + `anchor[v][차체 방향]` − `turret_pivot`
3. 포탑은 표적 쪽으로 45°씩 따로 돌립니다.
4. 주행 프레임은 이동 거리로 넘깁니다. 64 px 기준 약 0.76 px(궤도 67 mm)마다 1프레임이면 미끄러져 보이지 않습니다.
5. 사격: 암컷은 fire0 → fire1 → fire2 반복(연사), 수컷은 fire0 → fire1 → fire2 → idle(한 발, 포신 반동 120 mm 포함).
6. 파괴: 차체·포탑 대신 파괴 시트를 같은 위치에 그리고, 폭발·연기는 그 위에 따로 그립니다.

## 다시 뽑기 (`scripts/`)

| 파일 | 하는 일 |
|---|---|
| `ft17_8dir.py` | Blender 백그라운드 렌더. `renault_ft.py`를 읽기 전용으로 실행해 모델만 만들고, 고정 카메라(42° 내려다봄, 직교)·고정 조명에서 전차를 45°씩 돌려 렌더. `--mode hull` / `turret` / `wreck` / `full` |
| `ft17_layers_sc.py` | 렌더 → 도트(면적 평균, 1비트 알파, 대비·채도, 테두리 강조, 공유 팔레트 + 색 튐 보정 디더, 그림자) + 시트·앵커 JSON·미리보기 GIF |
| `ft17_anim_sc.py`, `ft17_sc.py` | 이전 단계(차체+포탑 한 덩어리 주행 시트, 정지 8방향) |

```bash
blender -b --factory-startup --python scripts/ft17_8dir.py -- --variant f --mode hull --out renders --frames 4
blender -b --factory-startup --python scripts/ft17_8dir.py -- --variant f --mode turret --out renders
blender -b --factory-startup --python scripts/ft17_8dir.py -- --variant f --mode wreck --out renders
python scripts/ft17_layers_sc.py renders out 64
```

`ft17_8dir.py` 맨 위의 `SRC` 경로가 `renault_ft.py` 위치를 가리킵니다. 다른 PC에서는 이 경로를 바꿔 주세요.

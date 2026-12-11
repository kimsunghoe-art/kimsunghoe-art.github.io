// 지도자 — 배경 음악 목록 (분위기별 곡)
// 음악 파일은 music/ 폴더. 장면에서 곡을 바꾸는 줄은 대본의 { bgm: "곡 이름" }, 음량·바뀌는 시간은 config.js의 music
//
// 만든 방법: Mutopia Project의 퍼블릭 도메인 악보(.ly)를 LilyPond 2.24로 MIDI로 뽑고 (반복은 펼침),
// 빠르기를 조금 느리게·셈여림 폭을 좁게 다듬은 뒤, FluidR3 GM 사운드폰트(MIT)로 FluidSynth에서 연주,
// FFmpeg로 고음을 살짝 부드럽게 하고 곡마다 크기를 -20 LUFS로 맞춰 mp3로 저장
//   gain: 곡 하나만 따로 키우거나 줄일 때 (1 = 그대로)
window.MUSIC = { moods: {
  title:   { file: "music/title.mp3",   gain: 1, piece: "쇼팽 · 전주곡 c단조 Op.28-20",          inst: "피아노", mutopia: 472 },
  office:  { file: "music/office.mp3",  gain: 1, piece: "사티 · 짐노페디 1번",                   inst: "피아노", mutopia: 37 },
  meeting: { file: "music/meeting.mp3", gain: 1, piece: "사티 · 짐노페디 3번",                   inst: "피아노", mutopia: 39 },
  unease:  { file: "music/unease.mp3",  gain: 1, piece: "쇼팽 · 전주곡 e단조 Op.28-4",           inst: "피아노", mutopia: 468 },
  dark:    { file: "music/dark.mp3",    gain: 1, piece: "그리그 · 「오세의 죽음」 (페르 귄트 모음곡 1번)", inst: "현악", mutopia: 247 },
  news:    { file: "music/news.mp3",    gain: 1, piece: "바흐 · 관현악 모음곡 3번 중 Air (4성부 편곡판)", inst: "현악", mutopia: 461 },
  other:   { file: "music/other.mp3",   gain: 1, piece: "사티 · 짐노페디 2번",                   inst: "피아노", mutopia: 38 },
  ipdong:  { file: "music/ipdong.mp3",  gain: 1, piece: "쇼팽 · 전주곡 c단조 Op.28-20",          inst: "현악",   mutopia: 472 },
  ipchun:  { file: "music/ipchun.mp3",  gain: 1, piece: "바흐 · 평균율 1권 전주곡 C장조",          inst: "피아노", mutopia: 5 },
} };

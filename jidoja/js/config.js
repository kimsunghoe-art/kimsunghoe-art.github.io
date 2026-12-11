// 지도자 — 설정
// 숫자, 색, 그림 연결은 전부 여기서 바꿉니다. 대본은 data/ 폴더에 있습니다.

window.CONFIG = {
  saveKey: "jidoja_save_v4",       // v4: 국정 상태를 저장하므로 앞 버전 저장과 섞이지 않게 이름을 바꿈
  settingsKey: "jidoja_settings_v1",

  // 글자 속도 (한 글자당 밀리초). 0이면 한 번에 나옴
  textSpeeds: [
    { label: "느림", ms: 55 },
    { label: "보통", ms: 32 },
    { label: "빠름", ms: 14 },
    { label: "즉시", ms: 0 },
  ],
  defaultSpeed: 1,
  pauseDot: 110,        // 말줄임표 점(. …) 하나마다 더 쉬는 시간
  pauseDotOnly: 260,    // "......"만 있는 대사에서 점 하나마다 쉬는 시간
  pauseComma: 70,       // 쉼표 뒤
  pauseSentence: 160,   // 문장 끝(. ? !) 뒤
  pauseBeforeRed: 700,  // 빨간 글씨가 나오기 전에 쉬는 시간
  redSlow: 2.5,         // 빨간 글씨는 이만큼 느리게

  // ── 연출 (4단계) ──
  // 지문(［ ］ 줄)에 이 말이 있으면 그 소리를 냄. 소리는 파일 없이 브라우저에서 만듦
  // stamp 도장 · slam 문 세게 닫힘 · door 문 열림 · boots 다가오다 멈추는 군홧발 (화면이 어두워짐)
  sfxRules: [
    [/도장|극적인 소리/, "stamp"],
    [/군홧발/, "boots"],
    [/문을 세게 닫/, "slam"],
    [/문이 열리/, "door"],
    [/뱃고동/, "horn"],     // 멀리서 울리는 뱃고동 (7장 협상)
  ],
  paperKey: "신문 지면",   // { page } 줄이 신문 없이 나오면 펼칠 신문

  // 대사 전자음: 대사 글자가 나올 때 '삑삑' 하는 소리 (실제 목소리 대신). 서술·지문에는 없음
  //   pitch 높이(Hz, 클수록 높은 소리) · wave 소리 결 (square 또렷 / triangle 부드러움 / sawtooth 거침)
  voice: {
    volume: 0.06,    // 크기 (v3: 음악을 키운 만큼 0.035에서 키움)
    gapMs: 55,       // 소리 사이 최소 간격 (작을수록 촘촘)
    lenMs: 45,       // 한 번 나는 소리 길이
    byChar: {
      "비서관": { pitch: 660, wave: "square" },
      "내무":   { pitch: 380, wave: "square" },
      "재무":   { pitch: 480, wave: "square" },
      "농림":   { pitch: 290, wave: "triangle" },
      "국방":   { pitch: 210, wave: "sawtooth" },
    },
    other: { min: 300, max: 560, wave: "square" },   // 그 밖의 사람은 이름마다 이 범위 안에서 정해짐
  },

  // "!!"가 있는 대사는 화면이 흔들림 ("!!!"는 더 세게). 끄려면 false
  shoutShake: true,

  // 대사 없는 컷: 이 시간(ms) 동안은 눌러도 안 넘어감. 그 뒤엔 누를 때까지 그림을 보여 줌
  cutMinMs: 600,

  // 화면이 이 비율보다 작게 줄어들면(폰 등) 글자·단추를 키우고 위 단추를 '메뉴' 하나로 접음
  smallScreenScale: 0.75,

  // ── 배경 음악 ──
  // 곡은 data/music.js (office 집무실 · meeting 회의 · unease 불안 · dark 군·위기 · news 신문·선전
  //   · other 다른 사람의 이야기 · ipdong 입동 · ipchun 입춘 · title 처음 화면 · silence 조용히)
  // 장면에서 곡을 바꾸는 줄은 대본의 { bgm: "곡" } ({ bgm: "곡", fade: 초 }로 이번만 천천히). 검은 화면에서는 저절로 조용해짐
  // 음악 파일은 music/ 폴더의 mp3 (클래식 곡을 악기 소리로 연주한 것. 크레딧은 music/CREDITS.txt)
  music: {
    volume: 1.0,        // 음악 전체 크기 (v3: 휴대폰에서 잘 안 들려서 0.5에서 1.0으로. 음악 파일은 -20 LUFS)
    fadeIn: 2.5,        // 곡이 바뀔 때 새 곡이 커지는 시간 (초)
    fadeOut: 2.5,       // 앞 곡이 잦아드는 시간 (초)
    duck: 0.4,          // 빨간 글씨 줄에서는 음악을 이만큼으로 줄임
    title: "title",     // 처음 화면
    other: "other",     // 다른 사람의 이야기 (색감이 바뀌는 부분)
    gameOver: "unease",
    demoEnd: "title",   // "준비 중" 끝 화면
    endings: { "입동": "ipdong", "입춘": "ipchun" },
  },

  // 인물 (그림 + 색). 색은 설계서 4번. height: 화면 위 그림 높이(기본 760)
  characters: {
    "비서관": { img: "img/ch_secretary.webp", color: "#dcd8ce" }, // 회백색
    "내무":   { img: "img/ch_interior.webp",  color: "#5d74b8" }, // 남색
    "재무":   { img: "img/ch_finance.webp",   color: "#c9a227" }, // 겨자색
    "농림":   { img: "img/ch_agri.webp",      color: "#b5803a" }, // 황토색
    "국방":   { img: "img/ch_defense.webp",   color: "#7d8c47" }, // 올리브 그린
  },

  // 대본의 이름표 → 화면에 보일 이름, 어느 인물인지
  speakers: {
    "???":   { name: "???" },
    "비서관": { name: "비서관",   ch: "비서관" },
    "내무":   { name: "내무장관", ch: "내무" },
    "재무":   { name: "재무장관", ch: "재무" },
    "농림":   { name: "농림장관", ch: "농림" },
    "국방":   { name: "국방장관", ch: "국방" },
    "지도자": { name: "지도자" },
    // 결과 장면 등에서만 나오는 사람 (그림 없음)
    "중위": { name: "중위" }, "주사": { name: "주사" }, "막내": { name: "막내" }, "신입": { name: "신입" },
    "아버지": { name: "아버지" }, "동기": { name: "동기" }, "팀장": { name: "팀장" }, "민원인": { name: "민원인" },
    "마을 사람": { name: "마을 사람" }, "마을 청년": { name: "마을 청년" }, "선생님": { name: "선생님" },
    "아이들": { name: "아이들" }, "아이": { name: "아이" }, "교관": { name: "교관" }, "병사": { name: "병사" },
  },
  endingsKey: "jidoja_endings_v1",
  showTodoDetail: true,   // "준비 중" 안내 옆에 무엇이 빠졌는지 짧게 보여 줌 (완성 뒤 false)

  // 컷 설명 → 그림. 여기에 없는 컷은 설명 글을 띄웁니다.
  // zoom / origin: 같은 그림을 확대해서 클로즈업처럼 씀
  cuts: {
    "집무실": { img: "img/office_desk_view.webp" },   // 공-1: 지도자 자리에서 문 쪽을 본 집무실
    "검은 화면": { css: "black" },
    "열리는 문": { img: "img/cut_2-5.webp", keepChars: true },   // 4장 컷 14 = 4-10 (2장 그림을 같이 씀)
    // 신문 지면: 한 장씩 넘기는 화면 (설계서 11번). { page } 줄이 나오면 이 화면으로 바뀜
    "신문 지면": { paper: true },

    // ── 3~11장 컷 (「컷 목록과 장면 설명」 번호). 그림 속에 인물이 있으므로 서 있는 인물 그림은 숨김 ──
    // keepChars: 인물 그림을 그대로 보여 줌 / news: 신문 넘기기 화면 뒤에 흐리게 깔림
    // byFlag: 앞에서 고른 것에 따라 다른 그림 (9-1)
    // 3장 (제안 컷)
    "3-1 문 앞의 농림장관": { img: "img/c/3-1.webp" },
    "문 앞 복도": { img: "img/cut_2-4.webp", keepChars: true },
    // 4장
    "길거리, 부랑자와 아이들": { img: "img/c/4-2.webp" },
    "텅 빈 국회 의사당": { img: "img/c/4-3.webp" },
    "광장을 메운 군중": { img: "img/c/4-4.webp" },
    "총을 든 군인, 정면": { img: "img/c/4-5.webp" },
    "국회 앞에 늘어선 군대": { img: "img/c/4-6.webp" },
    "내려진 총구": { img: "img/c/4-7.webp" },
    "열린 길, 무너진 국회": { img: "img/c/4-8.webp" },
    "포고령 문서": { img: "img/c/4-11.webp" },
    "게시된 포고령": { img: "img/c/4-12.webp" },
    "병영, 낡은 보급품": { img: "img/c/4-13.webp" },
    "광장, 마주 선 군중과 군인": { img: "img/c/4-14.webp" },
    "내려진 총구, 병사 시점": { img: "img/c/4-15.webp" },
    "밤 골목, 순찰": { img: "img/c/4-16.webp" },
    "인사하는 시민들": { img: "img/c/4-17.webp" },
    "총을 겨눈 병사": { img: "img/c/4-18.webp" },
    "무릎 꿇고 빌고 있는 사람": { img: "img/c/4-19.webp" },
    "빈 골목": { img: "img/c/4-20.webp" },
    "복귀 요청 공문": { img: "img/c/4-21.webp" },
    "낡은 경찰서 내부": { img: "img/c/4-22.webp" },
    "신문, 국회 장악 기사": { img: "img/c/4-23.webp" },
    "책상 위 복귀 공문": { img: "img/c/4-24.webp" },
    "뒷골목, 돈을 받는 손": { img: "img/c/4-25.webp" },
    // 5장
    "군복 위에 걸친 낡은 사무복": { img: "img/c/5-1.webp" },
    "몇 년 묵은 서류 더미": { img: "img/c/5-2.webp" },
    "창구, 소리치는 민원인": { img: "img/c/5-3.webp" },
    "무릎 꿇은 민원인, 조용해진 창구": { img: "img/c/5-4.webp" },
    "이십 년 된 창구 의자": { img: "img/c/5-5.webp" },
    "창구, 줄 선 민원인들": { img: "img/c/5-6.webp" },
    "비어 있는 옆자리": { img: "img/c/5-7.webp" },
    "퇴근길, 집 대문 앞": { img: "img/c/5-8.webp" },
    "합격자 명단 앞, 뛰어가는 젊은이": { img: "img/c/5-9.webp" },
    "양복점, 거울 앞": { img: "img/c/5-10.webp" },
    "세멘으로 높이 올린 관청 건물": { img: "img/c/5-11.webp" },
    "서류에 파묻힌 사무실, 앳된 얼굴들": { img: "img/c/5-12.webp" },
    "밤, 편지를 쓰는 손": { img: "img/c/5-13.webp" },
    // 6장
    "재무부 장부": { img: "img/c/6-1.webp" },
    "흑자 표": { img: "img/c/6-2.webp" },
    "마을 어귀에 들어온 새 농기구": { img: "img/c/6-3.webp" },
    "기계에 붙은 낯선 글자": { img: "img/c/6-4.webp" },
    "다시 문을 연 교실": { img: "img/c/6-5.webp" },
    "칠판과 경제 교과서": { img: "img/c/6-6.webp" },
    "새 총을 받는 병사들": { img: "img/c/6-7.webp" },
    // 7~10장
    "같은 기사로 가득 찬 신문": { img: "img/c/7-1.webp", news: true },
    "말없이 서로를 보는 장관들": { img: "img/c/7-2.webp" },
    "같은 발표문으로 가득 찬 신문": { img: "img/c/8-1.webp", news: true },
    "신문": { byFlag: "등록", map: { "군안": "img/c/9-1a.webp", "관청": "img/c/9-1b.webp" }, img: "img/c/9-1b.webp", news: true },
    "이미 사람이 앉아 있는 회의실": { img: "img/c/9-2.webp" },
    "책상 위에 펼쳐진 법안": { img: "img/c/9-3.webp" },
    "책상 위의 총 한 자루": { img: "img/c/9-4.webp" },
    "책상 위의 총 한 자루, 낯선 글자가 찍혀 있다": { img: "img/c/9-5.webp" },
    "승전 소식으로 가득 찬 신문": { img: "img/c/10-1.webp", news: true },
    "책상 위에 놓인 개정안": { img: "img/c/10-2.webp" },
    "투표 날, 광장의 긴 줄": { img: "img/c/10-3.webp" },
    "다음 날 아침, 책상 위의 서류": { img: "img/c/10-4.webp" },
    "관청 개표소, 군복 위에 걸친 낡은 사무복": { img: "img/c/10-5.webp" },
    // 11장 (제안 컷, 독백 위치에 맞춤)
    "11-입1 연단과 광장": { img: "img/c/11-ip1.webp" },
    "11-입2 창가의 국방장관": { img: "img/c/11-ip2.webp" },
    "11-입3 줄지어 선 사람들": { img: "img/c/11-ip3.webp" },
    "11-입4 명단 위의 줄": { img: "img/c/11-ip4.webp" },
    "11-입5 지도 위의 손": { img: "img/c/11-ip5.webp" },
    "11-입6 첫눈 내리는 광장": { img: "img/c/11-ip6.webp" },
    "11-춘1 내려지는 총구": { img: "img/c/11-ch1.webp" },
    "11-춘2 창밖의 벚꽃 한 가지": { img: "img/c/11-ch2.webp" },
    "11-춘3 포고령을 떼는 손": { img: "img/c/11-ch3.webp" },
    "11-춘4 다시 열린 가게와 교실": { img: "img/c/11-ch4.webp" },
    "11-춘5 빈 의자": { img: "img/c/11-ch5.webp" },
    "11-춘6 눈 녹는 광장": { img: "img/c/11-ch6.webp" },
  },
  newspaperImg: "img/newspaper.webp",                 // 공-5

  // ── 컷 목록 (「컷 목록 1장~2장」 번호 그대로) ──
  // 이 장들은 대본의 ［컷 — ］ 줄 대신 대본 데이터의 { cut: "번호" } 줄로 그림을 바꿈
  cutPlanChapters: [1, 2],
  // 번호 → 그림 파일. "@번호"는 아직 없는 그림이라 그 그림을 대신 띄운다는 뜻
  // 그림이 새로 생기면 "@..."를 파일 경로로 바꾸기만 하면 됨
  panels: {
    // 1장
    "1-1a": "img/p/1-1a.webp", "1-1b": "img/p/1-1b.webp", "1-1c": "img/p/1-1c.webp", "1-1d": "img/p/1-1d.webp",
    "1-2a": "img/p/1-2a.webp", "1-2b": "img/p/1-2b.webp", "1-2c": "img/p/1-2c.webp",
    "1-3a": "img/p/1-3a.webp", "1-3b": "img/p/1-3b.webp", "1-3c": "img/p/1-3c.webp",
    "1-4a": "img/p/1-4a.webp", "1-4b": "img/p/1-4b.webp", "1-4c": "img/p/1-4c.webp",
    "1-5a": "img/p/1-5a.webp", "1-5b": "img/p/1-5b.webp", "1-5c": "img/p/1-5c.webp",
    "1-6a": "img/p/1-6a.webp", "1-6b": "img/p/1-6b.webp", "1-6c": "img/p/1-6c.webp",
    "1-7a": "img/p/1-7a.webp", "1-7b": "img/p/1-7b.webp", "1-7c": "img/p/1-7c.webp",
    "1-8a": "img/p/1-8a.webp", "1-8b": "img/p/1-8b.webp", "1-8c": "img/p/1-8c.webp",
    "1-9a": "img/p/1-9a.webp", "1-9b": "img/p/1-9b.webp", "1-9c": "img/p/1-9c.webp",
    "1-10a": "img/p/1-10a.webp", "1-10b": "img/p/1-10b.webp", "1-10c": "img/p/1-10c.webp",
    "1-11a": "img/p/1-11a.webp", "1-11b": "img/p/1-11b.webp", "1-11c": "img/p/1-11c.webp", "1-11d": "img/p/1-11d.webp",
    "1-12a": "img/p/1-12a.webp", "1-12b": "img/p/1-12b.webp", "1-12c": "img/p/1-12c.webp",
    // 2장
    "2-1a": "img/p/2-1a.webp", "2-1b": "img/cut_2-1.webp", "2-1c": "img/p/2-1c.webp", "2-1d": "img/p/2-1d.webp",
    "2-2a": "img/p/2-2a.webp", "2-2b": "img/p/2-2b.webp", "2-2c": "img/p/2-2c.webp",
    "2-3a": "img/p/2-3a.webp", "2-3b": "img/cut_2-2.webp", "2-3c": "img/p/2-3c.webp",
    "2-4a": "img/p/2-4a.webp", "2-4b": "img/p/2-4b.webp", "2-4c": "img/p/2-4c.webp",
    "2-5a": "img/p/2-5a.webp", "2-5b": "img/cut_2-3.webp", "2-5c": "img/p/2-5c.webp",
    "2-6a": "img/p/2-6a.webp", "2-6b": "img/p/2-6b.webp", "2-6c": "img/p/2-6c.webp",
    "2-7a": "img/p/2-7a.webp", "2-7b": "img/p/2-7b.webp", "2-7c": "img/p/2-7c.webp",
    "2-8a": "img/p/2-8a.webp", "2-8b": "img/p/2-8b.webp",
    "2-9a": "img/cut_2-4.webp", "2-9b": "img/p/2-9b.webp", "2-9c": "@2-1b",
    "2-10a": "@2-9a", "2-10b": "img/p/2-10b.webp", "2-10c": "img/p/2-10c.webp",
    "2-11a": "img/p/2-11a.webp", "2-11b1": "img/p/2-11b1.webp", "2-11b2": "img/p/2-11b2.webp",
    "2-12a": "img/p/2-12a.webp", "2-12b": "img/p/2-12b.webp", "2-12c": "img/p/2-12c.webp",
    "2-13a": "img/p/2-13a.webp", "2-13b": "img/p/2-13b.webp", "2-13c": "img/p/2-13c.webp",
    "2-14a": "img/p/2-14a.webp", "2-14b": "img/cut_2-5.webp", "2-14c": "img/p/2-14c.webp",
    "2-15a": "img/p/2-15a.webp", "2-15b": "img/p/2-15b.webp", "2-15c": "img/p/2-15c.webp", "2-15d": "img/p/2-15d.webp",
    "2-16a": "img/p/2-16a.webp", "2-16b": "img/p/2-16b.webp", "2-16c": "img/p/2-16c.webp", "2-16d": "img/p/2-16d.webp",
    "2-17a": "img/p/2-17a.webp", "2-17b": "img/p/2-17b.webp", "2-17c": "img/p/2-17c.webp", "2-17d": "img/p/2-17d.webp",
    "2-18a": "img/p/2-18a.webp", "2-18b": "img/p/2-18b.webp", "2-18c": "img/p/2-18c.webp",
    "2-19a": "img/p/2-19a.webp", "2-19b": "img/p/2-19b.webp", "2-19c": "img/p/2-19c.webp", "2-19d": "img/p/2-19d.webp",
    "2-20all-a": "img/p/2-20all-a.webp", "2-20all-b": "img/p/2-20all-b.webp",
    "2-20prio-a": "img/p/2-20prio-a.webp", "2-20prio-b": "img/p/2-20prio-b.webp",
  },

  // ── 수치 (설계서 7번, 8번). 전부 임시값이라 여기 숫자만 바꾸면 됩니다 ──
  // 선택지마다 드는 비용과 효과는 대본 데이터의 fx에 있습니다 (예: fx: { 예산: -2, 민심: -1 })
  stats: {
    order: ["민심", "산업력", "국력", "예산", "군", "지지율"],
    names: { 민심: "민심", 산업력: "산업력", 국력: "국력", 예산: "예산", 군: "군 영향력", 지지율: "지지율" },
    // v4: 1년 턴 국정과 같은 0~100을 그대로 씀
    range: { 민심: [0, 100], 산업력: [0, 100], 국력: [0, 100], 예산: [0, 100], 군: [0, 100], 지지율: [0, 100] },
    // 대본의 fx와 ［오늘의 변화］ 계산식은 예전 0~20 기준이라 이만큼 곱해서 씀 (v2의 "화면만 0~100"과 같은 배율, 임시)
    fxScale: { 민심: 5, 산업력: 5, 국력: 5, 예산: 5, 군: 10, 지지율: 5 },
    lowWarnBy: { 지지율: 50.5 },                             // 지지율은 50 이하면 경고 색 (51이 선거 기준)
    fromChapter: 4,                                          // 이 장부터 수치가 보임
    start4: { 민심: 50, 산업력: 40, 국력: 30, 예산: 25, 군: 35, 지지율: 50 }, // 장 고르기로 8장부터 들어올 때만 씀 (국정 시작 값과 같게)
    showMilitary: true,                                      // 군 영향력 막대를 보여 줄지 (설계서 14번: 아직 정하지 않음)
    militaryNeverDrops: true,                                // 군 영향력은 내려가지 않음
    blockIfShort: ["예산", "국력"],                          // 이 수치가 모자라면 선택지를 회색으로 막음
    lowWarn: 15,                                             // 이 값 이하면 막대를 경고 색으로

    // 장 시작의 변화: 대본의 ［오늘의 변화: ］ 줄이 나올 때 계산합니다. (÷2는 소수점 버림)
    // s = 지금 수치, f = 지금까지 고른 것
    daily: {
      5: (s) => ({ 예산: half(s), 민심: -1, 국력: -1 }),
      6: (s) => ({ 예산: half(s) + 3, 민심: +1, 국력: +1 }),
      // 7장 폭락: 산업력·민심·국력은 -3, 그 수치가 7 이상이면 -2만.
      //           예산은 +(산업력÷2)-3, 7 이상이면 -2만, 6장에서 [빚]을 골랐으면 -1만
      7: (s, f) => ({
        예산: half(s) + (f["흑자"] === "빚" ? -1 : drop7(s.예산)),
        산업력: drop7(s.산업력), 민심: drop7(s.민심), 국력: drop7(s.국력),
      }),
      8: (s) => ({ 예산: half(s), 산업력: +2, 민심: +2, 국력: +2 }),
      9: (s) => ({ 예산: half(s), 산업력: +1, 국력: +1, 민심: -1 }),
      10: () => ({ 예산: -1, 산업력: +1, 국력: +1, 민심: -1 }),
    },
    // v4: 국정이 돌아가는 동안(5~7장)은 이것을 씀. 예산은 해마다 1년 턴 계산으로 들어오므로 "예산 + 산업력÷2"를 뺌 (임시)
    dailyGov: {
      5: () => ({ 민심: -1, 국력: -1 }),
      6: () => ({ 예산: +3, 민심: +1, 국력: +1 }),
      7: (s, f) => ({ 예산: f["흑자"] === "빚" ? -1 : drop7(s.예산), 산업력: drop7(s.산업력), 민심: drop7(s.민심), 국력: drop7(s.국력) }),
    },

    // 민심이 0이 되면: 그 장이 끝날 때 경고, 다음 장이 끝날 때도 0이면 게임 오버
    gameOver: {
      // v2: [초안 · Claude] 미니게임의 민심 0 디버프가 경고를 대신할 때의 글 (정정 2-8 제안, 임시)
      warnTrait: "「등 돌린 거리」가 붙었습니다. 다음 장이 끝날 때까지 민심을 되살리지 못하면 더는 버틸 수 없습니다.",
      warn: "민심이 바닥났습니다. 다음 장이 끝날 때까지 민심을 되살리지 못하면 더는 버틸 수 없습니다.",
      title: "게임 오버",
      // [초안 · Claude] 설계서 14번 7: 민심 0 게임 오버 글 (승회 님 글로 바꾸면 됨)
      sub: "사람들은 더 이상 기다리지 않았다. 다음 날 아침, 비서관은 신문을 내려놓지 않았다.",
    },
    intro: "이제부터 나라의 수치가 화면 위에 보입니다. 선택지 옆에는 드는 비용과 효과가 적혀 있고, 예산이나 국력이 모자라면 고를 수 없습니다.",
  },

  // ── 1년 턴 국정 (v4): 장과 장 사이. 화면과 계산은 js/gov.js, 올해의 일은 data/gov_events.js ──
  // 숫자 손잡이(방치 감소, 행정·국방 지출 등)는 js/gov.js 안에 시제품 그대로 있음 (개발 지시서 3-3 표의 위치)
  gov: {
    enabled: true,
    // N장이 몇 년차인지 (승회 선택 2026-11-04: 1~3장 1년차, 4~5장 2년차, 6장 3년차, 7장 4년차)
    // 그해 마지막 장이 끝나면 올해의 일 → 연초 결산 → 국정 회의, 7장 뒤에는 4년차 끝 선거
    yearOf: { 1: 1, 2: 1, 3: 1, 4: 2, 5: 2, 6: 3, 7: 4 },
    // v7 (승회 선택 2026-11-05): 첫 국정 회의는 대본의 첫 회의(2장)가 끝난 뒤. 그 앞에 비서관 소개 장면(data/gov_intro.js)
    firstMeetAfter: 2,
    introScene: "gov_intro",
    // 인물이 대본에 처음 나오는 장. 그 전에는 국정 화면에서 그 장관의 말을 비서관이 대신 전하고, 그 장관의 올해의 일은 나오지 않음
    introCh: { 비서관: 1, 내무: 2, 재무: 2, 농림: 3, 국방: 4 },
    music: { meet: "meeting", report: "office" },   // 국정 회의 / 결산·올해의 일 때 곡
  },
};

function half(s) { return Math.floor(s.산업력 / 2); }
function drop7(v) { return v >= 7 ? -2 : -3; }

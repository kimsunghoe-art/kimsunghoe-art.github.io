// 지도자 — 게임 엔진 (2단계: 1~11장 연결, 플래그, 루트 분기, 엔딩)
(() => {
  const C = window.CONFIG;
  const S = window.SCRIPT;
  const $ = (id) => document.getElementById(id);

  const ui = {
    stage: $("stage"), bgLayer: $("bgLayer"), chars: $("chars"), doc: $("doc"),
    box: $("box"), plate: $("plate"), text: $("text"), next: $("nextMark"),
    choices: $("choices"), card: $("card"), news: $("news"), title: $("title"),
    nameLayer: $("nameLayer"), nameForm: $("nameForm"), nameInput: $("nameInput"), nameErr: $("nameErr"),
    log: $("log"), logList: $("logList"), confirm: $("confirmLayer"),
    btnSpeed: $("btnSpeed"), btnCont: $("btnCont"), chapterTag: $("chapterTag"), stats: $("stats"),
    jump: $("jumpLayer"),
  };

  // ── 저장소 (못 쓰는 환경에서도 게임은 돌아가게) ──
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };

  // ── 화면 크기: 1280×720을 비율 유지한 채 맞춤 ──
  function fit() {
    const wrap = $("wrap");
    const cs = getComputedStyle(wrap);
    const w = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const h = wrap.clientHeight;
    const s = Math.min(w / 1280, h / 720);
    // 폰처럼 화면이 많이 줄어들면 글자·단추를 키우는 모양으로 (index.html의 #stage.small)
    const small = s < (C.smallScreenScale || 0.75);
    ui.stage.classList.toggle("small", small);
    if (!small) $("hud").classList.remove("open");
    ui.stage.style.transform = `scale(${s}) translate(-50%, -50%)`;
    ui.stage.style.transformOrigin = "0 0";
    ui.stage.style.left = "50%"; ui.stage.style.top = "50%";
    // translate는 scale 뒤에 적용되므로 원래 크기 기준 -50%
  }
  window.addEventListener("resize", fit);

  // ── 상태 ──
  let st = null;          // 진행 상태
  let runId = 0;          // 처음으로 돌아가면 이전 진행을 끊기 위함
  let advance = null;     // 클릭을 기다리는 중이면 여기 함수가 있음
  let finishTyping = null;
  const settings = Object.assign({ speed: C.defaultSpeed, sound: true, music: true }, store.get(C.settingsKey) || {});

  function freshState() {
    return { flags: {}, once: {}, name: "", stage: [], alias: {}, bg: null, frames: [], log: [], pendingCuts: [], stats: null, grace: null,
      gov: null, govResume: null, statsShown: false, inGov: false, yearTitles: [], titlesYear: null, dailyDone: {}, chapterTitle: "" };
  }

  // ── 수치 (3단계) ──
  const SC = C.stats;
  function clampStat(k, v) { const [lo, hi] = SC.range[k]; return Math.max(lo, Math.min(hi, v)); }
  // v4: 수치는 1년 턴 국정과 같은 0~100. 대본의 fx(예: 예산 -2)는 fxScale만큼 곱해서 씀 (config.js의 stats.fxScale)
  function fxScale(k) { return (SC.fxScale && SC.fxScale[k]) || 1; }
  function disp(k, v) { return Math.round(v || 0); }
  // 지금 보여 줄 수치인지: 지지율은 7장에서 비상대권을 준 순간과 선거가 끝난 뒤에는 사라짐
  function statOn(k) {
    if (k === "군" && !SC.showMilitary) return false;
    if (k === "지지율") return !(st.flags["위기"] === "비상대권" || (st.gov && st.gov.over));
    return true;
  }
  // 효과를 더하고, 실제로 바뀐 만큼을 돌려줌
  function applyFx(fx, why) {
    if (!st.stats || !fx) return {};
    const d = {};
    for (const k of SC.order) {
      if (!(k in fx) || !fx[k]) continue;
      if (k === "군" && SC.militaryNeverDrops && fx[k] < 0) continue;
      const nv = clampStat(k, st.stats[k] + fx[k] * fxScale(k));
      if (nv !== st.stats[k]) d[k] = nv - st.stats[k];
      st.stats[k] = nv;
    }
    const txt = fmtDelta(d);
    if (txt) st.log.push({ who: "수치", text: (why ? why + " — " : "") + txt, kind: "pick" });
    renderStats(d);
    return d;
  }
  function fmtDelta(d) {
    return SC.order.filter((k) => d[k] && statOn(k) && disp(k, Math.abs(d[k])) > 0)
      .map((k) => `${SC.names[k]} ${d[k] > 0 ? "+" : "−"}${disp(k, Math.abs(d[k]))}`).join(" · ");
  }
  // 이 선택지를 고를 수 없는 까닭 (모자란 수치). 고를 수 있으면 null
  function shortOf(fx) {
    if (!st.stats || !fx) return null;
    for (const k of SC.blockIfShort) {
      if (fx[k] < 0 && st.stats[k] < -fx[k] * fxScale(k)) return `${SC.names[k]}이 모자랍니다 (필요 ${disp(k, -fx[k] * fxScale(k))} · 지금 ${disp(k, st.stats[k])})`;
    }
    return null;
  }
  function renderStats(d = {}) {
    const box = ui.stats;
    // 4장 전과 국정 화면(v4)에서는 숨김
    box.hidden = !st || !st.stats || !st.statsShown || !!st.inGov;
    if (box.hidden) return;
    if (!box.children.length) {
      SC.order.forEach((k) => {
        const m = document.createElement("div");
        m.className = "meter"; m.dataset.k = k;
        m.innerHTML = `<div class="mt"><span class="mn"></span><b class="mv"></b></div><div class="bar"><i></i></div><span class="dl"></span>`;
        m.querySelector(".mn").textContent = SC.names[k];
        box.appendChild(m);
      });
    }
    [...box.children].forEach((m) => {
      const k = m.dataset.k, v = st.stats[k] || 0, hi = SC.range[k][1];
      m.hidden = !statOn(k);
      m.querySelector(".mv").textContent = disp(k, v);
      m.querySelector(".bar i").style.width = (v / hi) * 100 + "%";
      m.classList.toggle("low", k !== "군" && v <= ((SC.lowWarnBy || {})[k] ?? SC.lowWarn));
      if (d[k]) {
        const dl = m.querySelector(".dl");
        dl.textContent = (d[k] > 0 ? "+" : "−") + disp(k, Math.abs(d[k]));
        dl.className = "dl show " + (d[k] > 0 ? "up" : "down");
        clearTimeout(dl._t); dl._t = setTimeout(() => (dl.className = "dl"), 1800);
      }
    });
  }
  // ［오늘의 변화: ］ 줄: 대본 글은 그대로 보여 주고, 실제 계산한 변화를 옆에 붙임
  async function dailyChange(raw) {
    // v4: 국정이 돌아가는 동안(5~7장)은 예산이 1년 턴 계산으로 들어오므로 dailyGov를 씀 (예산 + 산업력÷2가 빠짐, 임시)
    const fn = (govOn() && st.gov && (SC.dailyGov || {})[st.chapter]) || SC.daily[st.chapter];
    let extra = "";
    // v6: 세이브 슬롯에서 이 줄부터 다시 시작해도 두 번 적용되지 않게, 장마다 한 번만 계산하고 결과 글을 기억함
    if (!st.dailyDone) st.dailyDone = {};
    if (st.dailyDone[st.chapter] != null) extra = st.dailyDone[st.chapter];
    else if (st.stats && fn) {
      const s0 = {};
      for (const k of SC.order) s0[k] = (st.stats[k] || 0) / fxScale(k);   // 계산식은 예전 0~20 기준이라 나눠서 넘김
      extra = fmtDelta(applyFx(fn(s0, st.flags), "오늘의 변화")) || "변화 없음";
      st.dailyDone[st.chapter] = extra;
    }
    return say("change", null, raw.replace(/^［|］$/g, ""), extra);
  }

  // ── 조건 ──
  // 판정값 (설계서 9번): 다른 플래그로 계산하는 값
  const DERIVED = {
    "군을_여러_번": (f) => f["포고령"] === "내림" && f["인사"] === "군",
    "비상대권_조건": (f) => f["포고령"] === "내림" && f["인사"] === "군" && f["흑자"] === "군",
    "갈래": (f) => (f["등록"] === "군안" && f["법안"] === "서명" ? "A" : "B"),
  };
  function flag(name) { return DERIVED[name] ? DERIVED[name](st.flags) : st.flags[name]; }
  function check(c) {
    if (!c) return true;
    if (c.all) return c.all.every(check);
    if (c.any) return c.any.some(check);
    const v = flag(c.f);
    if (c.not) return !v;
    if ("eq" in c) return v === c.eq;
    const n = Number(v || 0);
    if ("min" in c && n < c.min) return false;
    if ("max" in c && n > c.max) return false;
    return true;
  }

  // ── 진행 ──
  function goTo(name) {
    const ops = S.scenes[name];
    if (!ops) { st.frames = [{ ops: [`［안내］ 이 장면은 준비 중입니다. (${name})`, { demoEnd: true }], i: 0 }]; return; }
    st.scene = name;
    st.frames = [{ ops, i: 0 }];
  }
  function nextOp() {
    while (st.frames.length) {
      const f = st.frames[st.frames.length - 1];
      // v6: 지금 줄이 어디인지 기억 (세이브 슬롯이 이 줄부터 다시 시작하게)
      if (f.i < f.ops.length) { st.cur = { d: st.frames.length - 1, i: f.i }; return f.ops[f.i++]; }
      st.frames.pop();
    }
    return null;
  }

  async function run(id) {
    while (id === runId) {
      const op = nextOp();
      if (op == null) return;
      await exec(op);
    }
  }

  // 이름표: 콜론 앞 8글자 이내 (config.js의 speakers에 있는 것만 이름표로 봄. "마을 사람"처럼 띄어쓰기도 됨)
  const SPEAKER_RE = /^([^:：]{1,8}?): ?(.*)$/;

  async function exec(op) {
    if (typeof op === "string") return line(op);

    if (op.chapter != null) return chapterStart(op);
    if (op.alias) { st.alias = Object.assign({}, op.alias); return; }
    if (op.stage) { st.stage = op.stage.slice(); st.pos = op.pos || null; renderChars(null); return; }
    if (op.enter) { if (!st.stage.includes(op.enter)) st.stage.push(op.enter); st.pos = null; renderChars(null); return; }
    if (op.exit) { st.stage = st.stage.filter((x) => x !== op.exit); st.pos = null; renderChars(null); return; }
    if (op.bg) { setBg(op.bg); return; }
    if ("bgm" in op) { setMood(op.bgm, op.fade); return; }
    if (op.sfx) { sfx(op.sfx); return; }
    if (op.go) { goTo(op.go); return; }
    if (op.inc) { st.flags[op.inc] = (st.flags[op.inc] || 0) + 1; return; }
    if (op.set) { Object.assign(st.flags, op.set); return; }
    if (op.if) {
      const branch = check(op.if) ? op.then : op.else;
      if (branch && branch.length) st.frames.push({ ops: branch, i: 0 });
      return;
    }
    if (op.cut) return panel(op);
    if (op.cutAt) { st.pendingCuts.push(op.cutAt); return; }
    if (op.page) { flipPage(op.page); return; }
    if (op.flipAt) { st.pendingCuts.push([op.flipAt[0], { page: op.flipAt[1] }]); return; }
    if (op.riffle) { riffle(op.riffle); return; }
    if ("tone" in op) { setTone(op.tone); return; }
    if (op.todo) return say("guide", null, "이 장면은 준비 중입니다." + (C.showTodoDetail ? ` (${op.todo})` : ""));
    if (op.choice) return choice(op);
    if (op.name) return askName();
    if (op.news) return showNews(op.news);
    if (op.ending) return showEnding(op.ending, op.sub);
    if (op.chapterEnd != null) return chapterEnd(op);
    if (op.minigame) return govFinal();   // 7장 지원·협상·버팀 뒤 (대본의 { minigame: "campaign" } 줄)
    if (op.routeEnd) return demoEnd("이 갈래의 다음 이야기는 준비 중입니다", "지금 대본에는 위기 때 군에 비상대권을 준 뒤의 이야기(입동 루트)만 있습니다.");
    if (op.demoEnd) return demoEnd();
    console.warn("알 수 없는 줄", op);
  }

  // 대본 한 줄을 종류별로
  function line(raw) {
    if (raw.startsWith("［컷")) {
      // 컷 목록(장면별 그림)이 있는 장은 대본의 ［컷］ 줄 대신 { cut } 줄을 씀
      if ((C.cutPlanChapters || []).includes(st.chapter)) return;
      const m = raw.match(/^［컷\s*\d*\s*—\s*(.+?)］$/);
      setBg(m ? m[1].trim() : raw);
      return holdCut();
    }
    if (raw.startsWith("［안내］")) return say("guide", null, raw.replace(/^［안내］\s*/, ""));
    if (raw.startsWith("［오늘의 변화")) return dailyChange(raw);
    if (raw.startsWith("［연출")) {
      // "화면이 검게 꺼진다" 같은 연출: 화면을 검게 하고 지문을 보여 줌
      if (/검게\s*꺼/.test(raw)) { setBg("검은 화면"); st.stage = []; renderChars(null); }
      cueFx(raw);
      return say("dir", null, raw.replace(/^［|］$/g, ""));
    }
    if (raw.startsWith("［")) { cueFx(raw); return say("dir", null, raw.replace(/^［|］$/g, "")); }
    if (raw.startsWith("　")) {
      // 넓은 공백으로 시작하는 줄이 이어지면 한 장의 문서로 묶어서 보여 줌 (법안, 발표문 등)
      const lines = [raw];
      const f = st.frames[st.frames.length - 1];
      while (f && typeof f.ops[f.i] === "string" && f.ops[f.i].startsWith("　")) lines.push(f.ops[f.i++]);
      return showDoc(lines.map((l) => fill(l.replace(/^　+/, ""))));
    }
    const m = raw.match(SPEAKER_RE);
    if (m && C.speakers[m[1]]) return say("line", m[1], m[2]);
    return say("narr", null, raw);
  }

  // ── 배경 / 컷 ──
  // 컷 목록의 그림 찾기. "@1-3b"처럼 쓰면 아직 없는 그림 대신 다른 그림을 띄움
  function resolveCut(key) {
    let v = (C.panels || {})[key], guard = 0;
    while (typeof v === "string" && v.startsWith("@") && guard++ < 10) v = C.panels[v.slice(1)];
    if (typeof v === "string") return { img: v, panel: true };
    const d = C.cuts[key];
    // 앞에서 고른 것에 따라 그림이 달라지는 컷 (예: 9-1 신문은 8장 등록 선택에 따라)
    if (d && d.byFlag) return Object.assign({}, d, { img: d.map[flag(d.byFlag)] || d.img });
    return d;
  }

  // 그림을 바꾸고, wait가 있으면 대사 없이 잠깐 보여 줌 (누르면 바로 넘어감)
  async function panel(op) {
    setBg(op.cut);
    if (op.wait) await holdCut();
  }

  // 대사 없는 컷: 대사창을 치우고 그림만 보여 줌. 잠깐(cutMinMs) 동안은 눌러도 넘어가지 않고,
  // 그 뒤에는 누를 때까지 기다림 (저절로 넘어가지 않음)
  async function holdCut() {
    const id = runId;
    ui.box.classList.add("hide"); ui.plate.hidden = true; ui.text.innerHTML = "";
    ui.next.classList.remove("on");
    await new Promise((r) => setTimeout(r, C.cutMinMs ?? 600));
    if (id !== runId) return new Promise(() => {});
    ui.stage.classList.add("hold");
    await waitClick();
    ui.stage.classList.remove("hold");
  }

  function setBg(key, opt = {}) {
    if (!opt.force && st.bg === key && ui.bgLayer.children.length) return;
    const changed = st.bg !== key;
    st.bg = key;
    const def = resolveCut(key);
    // 컷 그림 안에 인물이 그려져 있으므로, 그림 컷이나 신문일 때는 서 있는 인물 그림을 숨김
    // (집무실 배경처럼 인물을 올리는 그림과 keepChars가 붙은 그림은 예외)
    const hide = def && (def.panel || def.paper || (def.img && !def.keepChars && key !== "집무실"));
    ui.chars.style.opacity = hide ? "0" : "1";
    if (def && def.news) st.paperBackdrop = def.img;
    if (changed) { stopRiffle(); ui.stage.classList.remove("boots"); }
    // 검은 화면이면 음악도 잦아들고, 다른 그림이 나오면 다시 들림
    if (changed && (key === "검은 화면") !== mus.black) { mus.black = key === "검은 화면"; musicNow(); }
    const el = document.createElement("div");
    el.className = "bg";
    if (def && def.paper) {
      // 신문 지면: 면 번호와 (대본에 있는 경우) 기사 글을 얹음
      if (changed) st.page = { n: 1 };
      el.classList.add("paperbg");
      // 바로 앞에 나온 신문 컷 그림을 흐리게 깔아 둠 (같은 신문을 넘기는 느낌)
      if (st.paperBackdrop) { el.style.backgroundImage = `url("${st.paperBackdrop}")`; el.classList.add("withback"); }
      el.innerHTML = `<div class="pp${opt.flip ? " flip" : ""}"><img alt="" src="${C.newspaperImg}"><div class="pmast">신문</div><div class="pnum"></div><div class="pbig"></div><div class="psm"></div></div>`;
      const pg = st.page || { n: 1 };
      el.querySelector(".pnum").textContent = `${pg.n}면`;
      if (pg.big) el.querySelector(".pbig").textContent = pg.big;
      if (pg.smalls) pg.smalls.forEach((s) => { const d = document.createElement("div"); d.textContent = s; el.querySelector(".psm").appendChild(d); });
    } else if (def && def.img) {
      const img = document.createElement("img");
      img.src = def.img; img.alt = key;
      if (def.zoom) { img.style.transform = `scale(${def.zoom})`; img.style.transformOrigin = def.origin || "50% 50%"; }
      el.appendChild(img);
      if (def.glow) el.classList.add("glow");
    } else if (def && def.css) {
      el.classList.add(def.css);
    } else {
      el.classList.add("ph");
      el.innerHTML = `<div class="ph-frame"><div class="ph-tag">컷</div><div class="ph-desc"></div></div>`;
      el.querySelector(".ph-desc").textContent = key;
    }
    ui.bgLayer.appendChild(el);
    void el.offsetWidth;
    el.classList.add("on");
    const old = [...ui.bgLayer.children].filter((c) => c !== el);
    setTimeout(() => old.forEach((o) => o.remove()), 600);
  }

  // ── 신문 넘기기 ──
  // { page: { n, big, smalls } }: 그 면으로 넘김. 신문이 안 펼쳐져 있으면 먼저 펼침
  function flipPage(p) {
    const def = resolveCut(st.bg);
    if (!def || !def.paper) setBg(C.paperKey);
    st.page = Object.assign({}, p);
    setBg(st.bg, { force: true, flip: true });
    sfx("paper");
  }
  // { riffle: { from, to, ms } }: 다음 대사가 나오는 동안 면을 저절로 휙휙 넘김 (같은 내용 그대로)
  let riffleTimer = null;
  function stopRiffle() { clearTimeout(riffleTimer); riffleTimer = null; }
  function riffle(r) {
    stopRiffle();
    const d0 = resolveCut(st.bg);
    if (!d0 || !d0.paper) { setBg(C.paperKey); }   // 신문 컷 그림이 떠 있으면 넘기는 화면으로 바꿈
    const base = Object.assign({}, st.page || {});
    let n = r.from || 1;
    const step = () => {
      const def = resolveCut(st.bg);
      if (!def || !def.paper) return;
      st.page = Object.assign({}, base, { n });
      setBg(st.bg, { force: true, flip: true });
      sfx("paper");
      if (n++ < (r.to || 6)) riffleTimer = setTimeout(step, r.ms || 420);
    };
    step();
  }

  // ── 소리 (파일 없이 브라우저에서 합성) ──
  const audio = { ctx: null };
  function actx() {
    if (!settings.sound) return null;
    try {
      // v3: 아이폰 무음(진동) 모드에서도 소리가 나게 (iOS 17 이상 사파리). 다른 브라우저는 그냥 넘어감
      if (!audio.session && navigator.audioSession) { audio.session = true; try { navigator.audioSession.type = "playback"; } catch (e) {} }
      if (!audio.ctx) audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.ctx.state === "suspended") audio.ctx.resume();
    } catch (e) { return null; }
    return audio.ctx;
  }
  function noiseBuf(ctx, sec) {
    const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * sec), ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  function thump(ctx, t, o) {
    const { freq = 110, end = 40, dur = 0.35, gain = 0.8, noise = 0.5, lp = 900 } = o || {};
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = "sine"; osc.frequency.setValueAtTime(freq, t); osc.frequency.exponentialRampToValueAtTime(end, t + dur);
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(ctx.destination); osc.start(t); osc.stop(t + dur + 0.05);
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), ng = ctx.createGain();
    n.buffer = noiseBuf(ctx, 0.2); f.type = "lowpass"; f.frequency.value = lp;
    ng.gain.setValueAtTime(noise, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    n.connect(f).connect(ng).connect(ctx.destination); n.start(t); n.stop(t + 0.2);
  }
  const SFX = {
    stamp(ctx, t) { thump(ctx, t, { freq: 150, end: 45, dur: 0.28, gain: 1, noise: 0.75, lp: 1500 }); },
    slam(ctx, t) { thump(ctx, t, { freq: 90, end: 28, dur: 0.55, gain: 1, noise: 0.9, lp: 700 }); },
    door(ctx, t) {
      const o = ctx.createOscillator(), lfo = ctx.createOscillator(), lg = ctx.createGain(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(170, t); o.frequency.linearRampToValueAtTime(250, t + 0.5); o.frequency.linearRampToValueAtTime(140, t + 1.1);
      lfo.frequency.value = 19; lg.gain.value = 28; lfo.connect(lg).connect(o.frequency);
      f.type = "bandpass"; f.frequency.value = 900; f.Q.value = 4;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.1, t + 0.15); g.gain.linearRampToValueAtTime(0.06, t + 0.9); g.gain.linearRampToValueAtTime(0, t + 1.2);
      o.connect(f).connect(g).connect(ctx.destination); o.start(t); lfo.start(t); o.stop(t + 1.25); lfo.stop(t + 1.25);
      thump(ctx, t, { freq: 700, end: 300, dur: 0.05, gain: 0.12, noise: 0.15, lp: 3000 });
    },
    // 멀리서 울리는 뱃고동 (낮은 두 음, 길게)
    horn(ctx, t) {
      const lp = ctx.createBiquadFilter(), g = ctx.createGain();
      lp.type = "lowpass"; lp.frequency.value = 520;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.35);
      g.gain.setValueAtTime(0.16, t + 1.7); g.gain.linearRampToValueAtTime(0, t + 2.6);
      lp.connect(g); g.connect(ctx.destination);
      [[98, 0], [147, 4]].forEach(([f, d]) => {
        const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = f; o.detune.value = d;
        o.frequency.setValueAtTime(f * 0.97, t); o.frequency.linearRampToValueAtTime(f, t + 0.3);
        o.connect(lp); o.start(t); o.stop(t + 2.7);
      });
    },
    // 멀리서 다가오는 군홧발 열 걸음, 그리고 뚝 멈춤
    boots(ctx, t) { for (let i = 0; i < 10; i++) { const v = 0.12 + i * 0.08; thump(ctx, t + i * 0.42, { freq: 95, end: 50, dur: 0.12, gain: Math.min(v, 0.9), noise: Math.min(v, 0.9) * 0.8, lp: 600 }); } },
    paper(ctx, t) {
      const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      n.buffer = noiseBuf(ctx, 0.3); f.type = "highpass"; f.frequency.value = 2500;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.14, t + 0.04); g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      n.connect(f).connect(g).connect(ctx.destination); n.start(t); n.stop(t + 0.3);
    },
  };
  function sfx(name) {
    const ctx = actx();
    if (!ctx || !SFX[name]) return;
    try { SFX[name](ctx, ctx.currentTime + 0.02); } catch (e) {}
  }
  // ── 대사 전자음: 글자가 하나씩 나올 때 '삑삑' 하는 짧은 소리 (사람마다 높이가 다름) ──
  const VC = C.voice || {};
  function voiceFor(ch, who) {
    const by = VC.byChar || {};
    if (by[ch]) return by[ch];
    if (by[who]) return by[who];
    // 그 밖의 사람: 이름으로 높이를 정해서 늘 같은 소리가 나게
    const o = VC.other || { min: 300, max: 560, wave: "square" };
    let h = 0; for (const c of who || "") h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return { pitch: o.min + (h % (o.max - o.min)), wave: o.wave };
  }
  let lastBlip = 0;
  function blip(c) {
    const v = st && st.voice;
    if (!v || !settings.sound || /[\s.,…?!~"'“”‘’()·\-—]/.test(c)) return;
    const ctx = actx();
    if (!ctx || ctx.state !== "running") return;
    const t = ctx.currentTime;
    if (t - lastBlip < (VC.gapMs ?? 55) / 1000) return;
    lastBlip = t;
    try {
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = v.wave || "square";
      o.frequency.value = v.pitch * (1 + (Math.random() - 0.5) * 0.1); // 조금씩 높낮이가 달라 말하는 느낌
      f.type = "lowpass"; f.frequency.value = 2200;
      const vol = VC.volume ?? 0.035, len = (VC.lenMs ?? 45) / 1000;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(f); f.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + len + 0.02);
    } catch (e) {}
  }

  // 지문에 맞춰 소리와 화면 효과 (규칙은 config.js의 sfxRules)
  function cueFx(raw) {
    for (const [re, name] of C.sfxRules || []) {
      if (!re.test(raw)) continue;
      sfx(name);
      if (name === "stamp" || name === "slam") {
        ui.stage.classList.remove("shake"); void ui.stage.offsetWidth; ui.stage.classList.add("shake");
        setTimeout(() => ui.stage.classList.remove("shake"), 450);
      }
      if (name === "boots") ui.stage.classList.add("boots");
      return;
    }
  }

  // ── 배경 음악 (곡은 data/music.js, 합성은 js/music.js, 장면에서 바꾸는 줄은 대본의 { bgm: "곡" }) ──
  const MC = C.music || {};
  let musicErr = false; // v3: 음악 파일을 못 불러오면 단추에 '음악 오류'로 알려 줌
  const music = window.createMusic ? window.createMusic(() => actx(), Object.assign({}, MC, { onError: () => { musicErr = true; showMusic(); } })) : { play() {}, enable() {}, unlock() {}, duck() {} };
  // base: 지금 장면의 곡 / tone: 다른 사람의 이야기 동안의 곡 / black: 검은 화면 (조용히) / fixed: 처음 화면·엔딩
  const mus = { base: null, tone: null, black: false, fixed: null };
  function musicNow(fade) { music.play(mus.fixed || (mus.black ? "silence" : mus.tone || mus.base), fade ? { fadeIn: fade } : undefined); }
  // fade: 이 곡이 커지는 데 걸리는 시간(초). 없으면 config.js의 fadeIn
  function setMood(id, fade) {
    if (st && st.tone === "other") mus.tone = id; else mus.base = id;
    mus.black = false;
    musicNow(fade);
  }
  function resetMusic(fixed) { Object.assign(mus, { base: null, tone: null, black: false, fixed: fixed || null }); }
  function musicOn() { music.enable(settings.sound && settings.music); }

  // ── 인물 ──
  const charEls = {};
  function slotsFor(n) {
    return [[], [50], [33, 67], [22, 50, 78], [16, 38, 62, 84], [11, 30.5, 50, 69.5, 89]][n] || [];
  }
  function renderChars(focus) {
    const pos = st.pos && st.pos.length === st.stage.length ? st.pos : slotsFor(st.stage.length);
    Object.keys(charEls).forEach((id) => {
      if (!st.stage.includes(id)) { charEls[id].classList.remove("in"); }
    });
    st.stage.forEach((id, i) => {
      const def = C.characters[id];
      if (!def) return;
      let el = charEls[id];
      if (!el) {
        el = document.createElement("div");
        el.className = "ch";
        el.innerHTML = `<img alt="${id}" src="${def.img}">`;
        if (def.height) el.style.height = def.height + "px";
        el.style.left = pos[i] + "%";
        ui.chars.appendChild(el);
        charEls[id] = el;
        void el.offsetWidth; // 처음 상태를 확정한 뒤 나타나게
        el.classList.add("in");
      } else {
        el.classList.add("in");
      }
      el.style.left = pos[i] + "%";
    });
    setFocus(focus);
  }
  // focus: 인물 이름 = 그 사람만 밝게 / "all" = 서술 (모두 중간) / null = 모두 어둡게
  function setFocus(focus) {
    Object.entries(charEls).forEach(([id, el]) => {
      el.classList.toggle("talk", focus === id);
      el.classList.toggle("mid", focus === "all");
    });
  }

  // ── 글자 처리 ──
  function fill(t) { return t.replace(/\[이름\]/g, st.name || "□"); }
  function toChars(t) {
    const out = []; let red = false;
    const parts = t.split(/(\{빨강\}|\{\/빨강\})/);
    for (const p of parts) {
      if (p === "{빨강}") { red = true; continue; }
      if (p === "{/빨강}") { red = false; continue; }
      for (const ch of p) out.push({ ch, red });
    }
    return out;
  }
  function esc(s) { return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
  function html(chars, n) {
    let s = "", red = false;
    for (let i = 0; i < n; i++) {
      const c = chars[i];
      if (c.red !== red) { s += c.red ? '<span class="red">' : "</span>"; red = c.red; }
      s += esc(c.ch);
    }
    if (red) s += "</span>";
    return s;
  }
  function plain(t) { return t.replace(/\{\/?빨강\}/g, ""); }

  // marks: [{ at: 글자 위치, fn }] — 글자가 그 위치까지 나오면 fn 실행 (대사 중간에 그림 바꾸기)
  function typeInto(el, raw, marks = []) {
    return new Promise((resolve) => {
      const chars = toChars(raw);
      const fire = (n) => { while (marks.length && marks[0].at <= n) marks.shift().fn(); };
      const base = C.textSpeeds[settings.speed].ms;
      const dotsOnly = /^[.…\s]+$/.test(plain(raw));
      let n = 0, timer = null, done = false, d0 = 0;
      // v6: 처음 화면으로 나가거나 다른 판을 불러오면(runId가 바뀌면) 앞 판의 글자 찍기를 멈추고 더 진행하지 않음
      const rid = runId;
      const end = () => {
        if (done) return; done = true; clearTimeout(timer);
        if (rid !== runId) return;
        el.innerHTML = html(chars, chars.length); fire(Infinity); finishTyping = null; resolve();
      };
      finishTyping = end;
      if (base === 0 && !dotsOnly) return end();
      if (chars[0] && chars[0].red) d0 = C.pauseBeforeRed;
      const tick = () => {
        if (done) return;
        if (rid !== runId) { done = true; clearTimeout(timer); return; }
        n++;
        el.innerHTML = html(chars, n);
        blip(chars[n - 1].ch);
        fire(n);
        if (n >= chars.length) return end();
        const c = chars[n - 1].ch, nx = chars[n] ? chars[n].ch : "";
        const ms = chars[n] && chars[n].red ? base * C.redSlow : base;   // 빨간 글씨는 천천히
        let d = ms;
        if (c === "." || c === "…") {
          d += dotsOnly ? C.pauseDotOnly : (nx === "." || nx === "…" ? C.pauseDot : C.pauseSentence);
        } else if (c === "?" || c === "!") d += C.pauseSentence;
        else if (c === ",") d += C.pauseComma;
        if (chars[n] && chars[n].red && !chars[n - 1].red) d += C.pauseBeforeRed;   // 빨간 글씨 앞에서 한 박자 쉼
        timer = setTimeout(tick, Math.max(ms === 0 ? 0 : 8, d));
      };
      if (d0) timer = setTimeout(tick, d0); else tick();
    });
  }

  function waitClick() {
    return new Promise((resolve) => { advance = () => { advance = null; resolve(); }; devAuto(); });
  }

  // 대사 / 서술 / 지문 / 안내
  async function say(kind, who, raw, extra) {
    const text = fill(raw);
    ui.doc.hidden = true;
    ui.box.classList.remove("hide");
    ui.text.className = kind === "line" ? "" : kind;
    ui.next.classList.remove("on");

    let focus = kind === "narr" ? "all" : null;
    if (kind === "line") {
      const sp = C.speakers[who];
      const ch = sp.ch || st.alias[who] || null;
      ui.plate.hidden = false;
      ui.plate.textContent = sp.name;
      ui.plate.style.setProperty("--plate", ch && C.characters[ch] ? C.characters[ch].color : "var(--brass)");
      focus = ch;
      st.voice = voiceFor(ch, who);
    } else {
      ui.plate.hidden = true;
      st.voice = null; // 서술·지문은 전자음 없음
    }
    setFocus(focus);
    // "!!" 같은 외침: 화면이 흔들림 ("!!!"는 더 세게)
    const ex = (plain(text).match(/!{2,}/g) || []).reduce((m, s) => Math.max(m, s.length), 0);
    if (ex >= 2 && C.shoutShake !== false) {
      ui.stage.classList.remove("shout", "shout2"); void ui.stage.offsetWidth;
      const cls = ex >= 3 ? "shout2" : "shout";
      ui.stage.classList.add(cls);
      setTimeout(() => ui.stage.classList.remove(cls), 600);
    }
    // 빨간 글씨 줄: 주위를 어둡게 해서 한 줄만 남김
    ui.stage.classList.toggle("hush", raw.includes("{빨강}"));
    music.duck(raw.includes("{빨강}"));
    st.log.push({ who: kind === "line" ? C.speakers[who].name : "", text: plain(text), kind });

    // { cutAt: ["글자", "컷"] }: 이 대사에서 그 글자가 나올 때 그림을 바꿈
    fitText(text, extra); // 앞 대사를 지우고, 길면 글자를 줄여 대사창 안에 맞춤
    const p = plain(text);
    const marks = st.pendingCuts
      .map(([sub, id]) => ({ at: Math.max(0, p.indexOf(sub)), fn: () => (typeof id === "string" ? setBg(id) : flipPage(id.page)) }))
      .sort((a, b) => a.at - b.at);
    st.pendingCuts = [];
    const rid = runId;
    await typeInto(ui.text, text, marks);
    if (rid !== runId) return new Promise(() => {});   // v6: 앞 판의 대사면 여기서 멈춤
    if (extra) {
      const s = document.createElement("span");
      s.className = "deltas"; s.textContent = extra;
      ui.text.appendChild(s);
    }
    ui.next.classList.add("on");
    await waitClick();
  }

  // 대사가 대사창보다 길면 (폰의 글자 크기 설정 등) 글자를 조금씩 줄여서 다 들어가게 함
  function fitText(text, extra) {
    const el = ui.text, chars = toChars(text);
    el.style.fontSize = "";
    el.innerHTML = html(chars, chars.length) + (extra ? `<span class="deltas">${esc(extra)}</span>` : "");
    const bs = getComputedStyle(ui.box);
    const room = ui.box.clientHeight - parseFloat(bs.paddingTop) - parseFloat(bs.paddingBottom);
    let fs = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollHeight > room + 1 && fs > 14) { fs -= 1; el.style.fontSize = fs + "px"; }
    el.innerHTML = "";
  }

  // 문서: 한 줄이면 메모처럼, 여러 줄이면 첫 줄을 제목으로 하고 나머지는 조항처럼 보여 줌
  async function showDoc(lines) {
    ui.box.classList.add("hide");
    ui.doc.innerHTML = "";
    ui.doc.classList.toggle("multi", lines.length > 1);
    lines.forEach((l, i) => {
      const p = document.createElement("p");
      if (lines.length > 1 && i === 0) p.className = "doc-title";
      p.innerHTML = html(toChars(l), toChars(l).length);
      ui.doc.appendChild(p);
    });
    ui.doc.hidden = false;
    ui.doc.scrollTop = 0;
    lines.forEach((l) => st.log.push({ who: "문서", text: plain(l), kind: "narr" }));
    await waitClick();
    ui.doc.hidden = true;
  }

  // 다른 사람의 이야기(결과 장면 등)는 색감을 바꿔서 구분
  function setTone(t) {
    st.tone = t || null;
    ui.stage.classList.toggle("tone-other", t === "other");
    mus.tone = t === "other" ? MC.other || null : null;
    musicNow();
  }

  // ── 선택지 ──
  function choice(op) {
    return new Promise((resolve) => {
      const opts = op.choice.filter((o) => check(o.if) && !(o.once && st.once[o.once]));
      if (op.autoWhenDone && opts.every((o) => o.sys)) { goTo(op.autoWhenDone); return resolve(); }
      ui.next.classList.remove("on");
      setFocus(null);
      ui.choices.innerHTML = "";
      ui.choices.classList.toggle("many", opts.length >= 5); // 선택지가 많으면 간격을 좁힘
      let k = 0;
      opts.forEach((o) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "opt" + (o.sys ? " sys" : "");
        const num = o.sys ? "" : String(++k);
        b.innerHTML = `<span class="k">${num}</span><span class="lb"></span>`;
        b.querySelector(".lb").textContent = fill(o.label);
        if (o.cost) {
          // 대본의 ［비용과 효과］ 표시
          const c = document.createElement("span");
          c.className = "cost"; c.textContent = o.cost;
          b.appendChild(c);
        }
        const why = shortOf(o.fx);
        if (why) {
          // 예산이나 국력이 모자라면 회색으로 막고 까닭을 적음
          b.disabled = true; b.classList.add("blocked");
          const r = document.createElement("span");
          r.className = "why"; r.textContent = why;
          b.querySelector(".lb").appendChild(r);
          b.dataset.key = "";
        }
        b.dataset.key = num;
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          ui.choices.hidden = true;
          document.removeEventListener("keydown", onKey);
          if (o.once) st.once[o.once] = true;
          if (o.set) Object.assign(st.flags, o.set);
          st.log.push({ who: "", text: "▶ " + fill(o.label), kind: "pick" });
          if (o.fx) applyFx(o.fx, fill(o.label));
          goTo(o.go);
          resolve();
        });
        ui.choices.appendChild(b);
      });
      const onKey = (e) => {
        const b = ui.choices.querySelector(`.opt[data-key="${e.key}"]`);
        if (b && !ui.choices.hidden && overlaysClosed()) b.click();
      };
      document.addEventListener("keydown", onKey);
      ui.choices.hidden = false;
      setTimeout(() => { const f = ui.choices.querySelector(".opt"); if (f && matchMedia("(pointer:fine)").matches) f.focus({ preventScroll: true }); }, 30);
    });
  }

  // ── 이름 입력 ──
  function askName() {
    return new Promise((resolve) => {
      ui.nameLayer.hidden = false;
      ui.nameErr.textContent = "";
      ui.nameInput.value = st.name || "";
      setTimeout(() => ui.nameInput.focus(), 50);
      ui.nameForm.onsubmit = (e) => {
        e.preventDefault();
        const v = ui.nameInput.value.trim();
        if (!v) { ui.nameErr.textContent = "이름을 한 글자 이상 입력해 주십시오."; return; }
        if (/[\[\]{}]/.test(v)) { ui.nameErr.textContent = "괄호 기호는 쓸 수 없습니다."; return; }
        st.name = v;
        st.log.push({ who: "", text: "이름: " + v, kind: "pick" });
        ui.nameLayer.hidden = true;
        ui.nameForm.onsubmit = null;
        resolve();
      };
    });
  }

  // ── 신문 ──
  async function showNews(n) {
    ui.box.classList.add("hide");
    $("newsImg").src = C.newspaperImg;
    // "███"는 잉크가 번져 읽을 수 없는 자리로 보여 줌
    const inked = (s) => esc(s).replace(/█+/g, (m) => `<span class="ink" aria-label="(번져서 보이지 않음)">${m}</span>`);
    $("newsBig").innerHTML = inked(n.big);
    $("newsSmall").innerHTML = inked(n.small);
    ui.news.hidden = false;
    sfx("paper");
    st.log.push({ who: "신문", text: `${n.big} / ${n.small}`, kind: "narr" });
    await layerClick(ui.news);
    ui.news.hidden = true;
  }

  function layerClick(el, minMs = 400) {
    return new Promise((resolve) => {
      const t0 = Date.now();
      let ended = false;
      const rid = runId;   // v6: 앞 판에서 기다리던 것이면 눌려도 진행하지 않음
      const end = () => { if (ended) return; ended = true; el.removeEventListener("click", h); document.removeEventListener("keydown", h); if (rid === runId) resolve(); };
      const h = (e) => {
        if (e.type === "keydown" && !(e.key === " " || e.key === "Enter")) return;
        if (Date.now() - t0 < minMs) return;
        if (e.type === "keydown" && !overlaysClosed()) return;
        end();
      };
      el.addEventListener("click", h); document.addEventListener("keydown", h);
      // v5: 개발자 모드에서 '대본 저절로 넘기기'를 켜면 장 제목·장 끝·신문도 저절로 넘어감
      if (devAutoOn()) setTimeout(end, minMs + 300);
    });
  }

  // ── 장 시작 / 장 끝 / 엔딩 ──
  async function chapterStart(op) {
    st.chapter = op.chapter; st.chapterTitle = op.title || "";
    st.alias = {}; st.stage = []; renderChars(null); setTone(null);
    stopRiffle(); ui.stage.classList.remove("boots", "hush");
    // 장의 첫 곡은 장 제목이 뜰 때 바로 바뀌도록 바로 다음 줄의 { bgm }을 미리 봄
    mus.black = false; mus.fixed = null;
    const f0 = st.frames[st.frames.length - 1], nx = f0 && f0.ops[f0.i];
    if (nx && typeof nx === "object" && "bgm" in nx) mus.base = nx.bgm;
    music.duck(false); musicNow();
    ui.box.classList.add("hide"); ui.plate.hidden = true; ui.text.innerHTML = "";
    // v4: 장 고르기로 2~7장에 바로 들어오면 그해 국정을 새로 만듦 (그해 회의는 이미 지난 것으로 봄)
    const gy = (GC.yearOf || {})[op.chapter];
    if (govOn() && !st.gov && gy && op.chapter > (GC.firstMeetAfter || 1)) { st.gov = GOV.fresh((gy - 1) * 12, true); syncFromGov(); }
    // 올해 지나간 장의 제목 (국정의 한 해 화면에 보여 줌)
    if (gy) { if (st.titlesYear !== gy) { st.titlesYear = gy; st.yearTitles = []; } if (!st.yearTitles.includes(op.title)) st.yearTitles.push(op.title); }
    // 4장부터 수치가 보임 (장 고르기로 바로 들어와도 시작 값으로 채움)
    const firstStats = !st.statsShown && op.chapter >= SC.fromChapter;
    if (op.chapter >= SC.fromChapter && !st.stats) st.stats = { ...SC.start4 };
    if (st.stats && st.stats["지지율"] == null) st.stats["지지율"] = SC.start4["지지율"];
    if (firstStats) st.statsShown = true;
    st.inGov = false; st.govResume = null;
    renderStats();
    // 장 시작마다 자동 저장
    saveGame({ chapter: op.chapter });
    ui.card.innerHTML = `<div class="no fade-in">${op.chapter}장</div><div class="tt fade-in"></div>`;
    ui.chapterTag.textContent = `${op.chapter}장`;
    ui.card.querySelector(".tt").textContent = op.title;
    ui.card.hidden = false;
    const rid = runId;
    await Promise.race([layerClick(ui.card, 600), new Promise((r) => setTimeout(r, 2600))]);
    if (rid !== runId) return new Promise(() => {});   // v6: 그사이 처음 화면으로 나갔으면 멈춤
    ui.card.hidden = true;
    if (firstStats && SC.intro) await say("guide", null, SC.intro);
  }

  async function chapterEnd(op) {
    ui.box.classList.add("hide");
    // 민심 0: 이 장 끝에서 경고(한 장 유예), 다음 장 끝에서도 0이면 게임 오버
    let warn = "";
    if (st.stats) {
      if (st.stats["민심"] <= 0) {
        if (st.grace != null && st.grace < op.chapterEnd) return gameOver();
        if (st.grace == null) {
          st.grace = op.chapterEnd; warn = SC.gameOver.warn;
        }
      } else st.grace = null;
    }
    ui.card.innerHTML = `<div class="end fade-in">── ${op.chapterEnd}장 끝 ──</div>` +
      (warn ? `<div class="sub warn fade-in" style="animation-delay:.5s">${esc(warn)}</div>` : "");
    ui.card.hidden = false;
    await layerClick(ui.card, 700);
    ui.card.hidden = true;
    if (op.next) {
      // v7: 대본의 첫 회의(2장)가 끝나면 비서관 소개 장면 → 첫 국정 회의 (config.js의 gov.firstMeetAfter)
      // 그해 마지막 장이 끝나면 올해의 일 → 연초 결산 → 국정 회의 (config.js의 gov.yearOf)
      const Y = GC.yearOf || {}, y0 = Y[op.chapterEnd], y1 = Y[op.chapterEnd + 1];
      // 국정 상태는 소개 장면 뒤에 만듦 (소개 장면 도중에 저장했다 불러와도 첫 회의를 건너뛰지 않게)
      if (govOn() && op.chapterEnd === (GC.firstMeetAfter || 1) && !st.gov) { await govIntro(); st.gov = GOV.fresh(0, false); syncFromGov(); await govPhase({ mode: "start", scene: op.next }); }
      else if (govOn() && st.gov && y0 && y1 && y1 !== y0) await govPhase({ mode: "year", scene: op.next });
      goTo(op.next);
    } else st.frames = [{ ops: [{ demoEnd: true }], i: 0 }];
  }

  function showEnding(title, sub) {
    ui.box.classList.add("hide");
    ui.choices.hidden = true;
    ui.card.classList.add("over"); // 마지막 컷 위에 제목을 얹음
    const em = (MC.endings || {})[title];
    if (em) { mus.fixed = em; musicNow(); }
    music.duck(false);
    const seen = store.get(C.endingsKey) || {};
    seen[title] = true; store.set(C.endingsKey, seen);
    ui.card.innerHTML = `
      <div class="ending fade-in">─ ${esc(title)} ─</div>
      <div class="sub fade-in" style="animation-delay:1.2s">${esc(sub || "")}${st.stats ? "<br><span class='final'>" + esc(finalStats()) + "</span>" : ""}</div>
      <div class="row fade-in" style="animation-delay:1.8s"><button class="btn" type="button" id="endHome">처음 화면으로</button></div>`;
    ui.card.hidden = false;
    $("endHome").onclick = (e) => { e.stopPropagation(); toTitle(); };
    st.frames = [];
    return new Promise(() => {}); // 여기서 멈춤
  }

  function finalStats() {
    return "마지막 수치 · " + SC.order.filter(statOn).map((k) => `${SC.names[k]} ${disp(k, st.stats[k])}`).join(" · ");
  }

  function gameOver() {
    mus.fixed = MC.gameOver || null; musicNow(); music.duck(false);
    ui.box.classList.add("hide");
    ui.choices.hidden = true;
    ui.card.classList.add("over");
    ui.card.innerHTML = `
      <div class="ending fade-in">─ ${esc(SC.gameOver.title)} ─</div>
      <div class="sub fade-in" style="animation-delay:1s">${esc(SC.gameOver.sub)}<br><span class="final">${esc(finalStats())}</span></div>
      <div class="row fade-in" style="animation-delay:1.6s">
        <button class="btn" type="button" id="endRetry">이 장 처음부터</button>
        <button class="btn ghost" type="button" id="endHome">처음 화면으로</button>
      </div>`;
    ui.card.hidden = false;
    $("endHome").onclick = (e) => { e.stopPropagation(); toTitle(); };
    $("endRetry").onclick = (e) => { e.stopPropagation(); const s = store.get(C.saveKey); if (s) startFrom(s.scene, s); else toTitle(); };
    st.frames = [];
    return new Promise(() => {});
  }

  function demoEnd(title = "여기까지입니다", note = "다음 이야기는 준비 중입니다.") {
    mus.fixed = MC.demoEnd || null; musicNow(); music.duck(false);
    ui.box.classList.add("hide");
    ui.choices.hidden = true;
    const picks = ["긴축", "포고령", "인사", "흑자", "위기"].filter((k) => st.flags[k]).map((k) => `${k} ${st.flags[k]}`).join(" · ");
    ui.card.innerHTML = `
      <div class="ending fade-in" style="font-size:36px">${esc(title)}</div>
      <div class="sub fade-in" style="animation-delay:.6s">${esc(note)}${picks ? "<br>지금까지 고른 것: " + esc(picks) : ""}</div>
      <div class="row fade-in" style="animation-delay:1s"><button class="btn" type="button" id="endHome">처음 화면으로</button></div>`;
    ui.card.hidden = false;
    $("endHome").onclick = (e) => { e.stopPropagation(); toTitle(); };
    st.frames = [];
    return new Promise(() => {});
  }

  // ── 1년 턴 국정 (v4): 장과 장 사이. 연초 결산 → 국정 회의 → (대본 장면) → 올해의 일. 화면과 계산은 js/gov.js, 해와 장 짝은 config.js의 gov ──
  const GC = C.gov || {};
  const GOV = window.Gov || null;
  function govOn() { return !!(GOV && GC.enabled); }
  // 국정의 수치와 상태를 게임 쪽으로 가져옴 (국정의 '군 영향력' = 게임의 '군')
  function syncFromGov() {
    const r = GOV.res();
    st.stats = { 민심: r["민심"], 산업력: r["산업력"], 국력: r["국력"], 예산: r["예산"], 군: r["군 영향력"], 지지율: r["지지율"] };
    st.gov = GOV.state();
  }
  // v6: 저장 내용 (자동 저장과 세이브 슬롯이 같이 씀)
  function saveRecord(extra) {
    return JSON.parse(JSON.stringify(Object.assign({ scene: st.scene, chapter: st.chapter, chapterTitle: st.chapterTitle || "", flags: st.flags, name: st.name, once: st.once,
      stats: st.stats, grace: st.grace, statsShown: !!st.statsShown, gov: st.gov || null, govResume: st.govResume || null,
      yearTitles: st.yearTitles || [], titlesYear: st.titlesYear || null, dailyDone: st.dailyDone || {}, at: Date.now() }, extra || {})));
  }
  function saveGame(extra) { store.set(C.saveKey, saveRecord(extra)); }
  if (GOV) GOV.attach({
    stats: () => Object.assign({}, (st && st.stats) || {}),
    fill: (t) => fill(t),
    save: () => { if (st && st.govResume) { syncFromGov(); saveGame({ scene: st.govResume.scene }); } },
    log: (t) => { if (st) st.log.push({ who: "국정", text: fill(t), kind: "narr" }); },
    mood: (m) => setMood((GC.music || {})[m] || "office"),
    devPeek: () => devPeekOn(),   // v5: 개발자 모드에서 올해의 일 숫자 효과를 보여 줄지
  });
  // opt: { mode: "start" 첫 회의 | "year" 올해의 일부터 다음 회의까지 | "final" 올해의 일부터 선거까지, scene: 그다음 장면 }
  async function govPhase(opt) {
    st.govResume = opt; st.inGov = true;
    ui.box.classList.add("hide"); ui.plate.hidden = true; ui.text.innerHTML = ""; ui.choices.hidden = true; ui.doc.hidden = true;
    st.stage = []; renderChars(null); setTone(null); ui.stage.classList.remove("boots", "hush");
    ui.chapterTag.textContent = "";
    music.duck(false);
    renderStats();
    const id = runId;
    const p = GOV.run(st.gov, { mode: opt.mode, titles: st.yearTitles || [], chapter: st.chapter || 1 });   // v7: 지금까지 나온 장을 알려 줌
    syncFromGov();
    saveGame({ scene: opt.scene });
    const res = await p;
    if (id !== runId) return new Promise(() => {});
    syncFromGov();
    st.govResume = null; st.inGov = false;
    renderStats();
    return res;
  }
  // v7: 첫 국정 회의 앞에서, 대본에 아직 없는 것(지역 · 지지율 · 선거 · 학생 · 이웃 나라 · 비서관 입김)을 비서관이 소개하는 장면
  // 장면은 data/gov_intro.js ([초안 · Claude]). 이 장면 도중에 저장하면 불러올 때 장 끝 화면부터 다시 나옴
  async function govIntro() {
    const ops = (S.scenes || {})[GC.introScene || "gov_intro"];
    if (!ops) return;
    const id = runId;
    for (const o of ops) { await exec(o); if (id !== runId) return new Promise(() => {}); }
    ui.box.classList.add("hide");
  }
  // 7장에서 지원·협상·버팀 뒤: 4년차 올해의 일 → 결산 → 첫 선거 (지역 지지율을 인구 비중으로 모아 51% 이상이면 승리)
  async function govFinal() {
    if (!govOn()) return demoEnd("이 갈래의 다음 이야기는 준비 중입니다");
    if (!st.gov) { st.gov = GOV.fresh(36, true); syncFromGov(); }
    const r = (await govPhase({ mode: "final", scene: st.scene })) || {};
    const who = r.win ? "현 정권 재집권" : "비서관의 신당 집권";
    return demoEnd("여기까지입니다", `첫 선거 결과: ${who} (전국 지지율 ${r.tot}%). 선거 뒤의 이야기는 준비 중입니다.`);
  }

  // ── 개발자 모드 (v5): 처음 화면의 '개발자 모드' 단추로 켬. 켜면 위쪽에 '개발' 단추와 구석의 숨은 값 칸이 생김 ──
  // 건너뛰기(대본 저절로 넘기기 · 다음 장 · 이 해 끝 · 바로 선거) / 숫자 고치기 / 숨은 값 보기 / 올해의 일 골라 띄우기
  // 켬·끔은 이 브라우저에만 기억됨. 게임 저장에는 들어가지 않음
  const DEV_KEY = "jidoja_dev_v1";
  const dev = Object.assign({ on: false, peek: true, mini: false }, store.get(DEV_KEY) || {}, { auto: false, tab: "skip", evOpen: null, msg: "" });
  const PHASE_NAME = { meet: "국정 회의", year: "한 해 (올해의 일)", report: "연초 결산" };
  function saveDev() { store.set(DEV_KEY, { on: dev.on, peek: dev.peek, mini: dev.mini }); }
  function devAutoOn() { return dev.on && dev.auto; }
  function devPeekOn() { return dev.on && dev.peek; }
  // 대본 저절로 넘기기: 글자가 다 나오면 잠깐 뒤에 다음으로 (선택지·이름·국정 화면에서는 멈춤)
  function devAuto() {
    if (!devAutoOn()) return;
    const a = advance;
    setTimeout(() => { if (a && advance === a && overlaysClosed() && ui.card.hidden && ui.news.hidden) a(); }, C.devAutoMs || 300);
  }
  function showDev() {
    $("btnDevMode").textContent = dev.on ? "개발자 모드 켬" : "개발자 모드";
    $("btnDevMode").classList.toggle("devon", dev.on);
    $("btnDev").hidden = !dev.on;
    renderPeek();
  }
  $("btnDevMode").addEventListener("click", (e) => { e.stopPropagation(); dev.on = !dev.on; if (!dev.on) dev.auto = false; saveDev(); showDev(); });
  $("btnDev").addEventListener("click", (e) => { e.stopPropagation(); closeHud(); if (!st) return; dev.msg = ""; $("devLayer").hidden = false; renderDev(); });
  function devClose() { $("devLayer").hidden = true; renderPeek(); devAuto(); }

  // 국정 상태 요약 (국정 화면이 떠 있으면 지금 화면, 아니면 저장된 것)
  function devGov() {
    if (!st || !st.gov || !govOn()) return null;
    const o = st.inGov ? GOV.state() : st.gov;
    return { m: o.S.m, phase: o.phase, sup: o.S.support, stu: o.F.stu, sec: o.F.sec, q: o.S.q || [], over: !!o.over,
      reg: o.S.reg.map((r) => ({ n: r.n, sup: r.sup, neg: r.neg || 0, inf: r.inf, sp: r.sp })) };
  }
  // 구석의 숨은 값 칸
  function renderPeek() {
    const el = $("devPeek");
    if (!st || !devPeekOn() || !ui.title.hidden) { el.hidden = true; return; }
    const L = [`${st.chapter ? st.chapter + "장" : "—"} · 장면 ${st.scene || "—"}`];
    const fl = Object.entries(st.flags || {}).map(([k, v]) => `${k}=${v}`).join(" · ");
    L.push("고른 것: " + (fl || "없음"));
    if (st.stats) L.push("수치: " + SC.order.map((k) => `${SC.names[k]} ${Math.round(st.stats[k] || 0)}`).join(" · "));
    const g = devGov();
    if (g) {
      L.push(`국정: ${Math.floor(g.m / 12) + 1}년차 (${g.m}달) · ${PHASE_NAME[g.phase] || g.phase} · 예상 ${g.sup.toFixed(1)}% · 학생운동 ${Math.round(g.stu)} · 비서관 입김 ${Math.round(g.sec)}`);
      L.push("지역: " + g.reg.map((r) => `${r.n} ${Math.round(r.sup)}${r.neg ? ` (방치 ${r.neg}년)` : ""}`).join(" · "));
      if (g.q.length) L.push("공사 중: " + g.q.map((q) => `${g.reg[q.i].n} ${q.k} (${q.t}달 남음)`).join(" · "));
    }
    // 누르면 한 줄로 접고 펼침
    el.classList.toggle("mini", !!dev.mini);
    el.textContent = dev.mini ? L[0] + (g ? ` · ${Math.floor(g.m / 12) + 1}년차 ${PHASE_NAME[g.phase] || ""} · 예상 ${g.sup.toFixed(1)}% · 학생운동 ${Math.round(g.stu)} · 입김 ${Math.round(g.sec)}` : "") + "  ▸ 펼치기"
      : L.join("\n") + "\n▴ 누르면 접힘";
    el.hidden = false;
  }
  setInterval(renderPeek, 700);
  $("devPeek").addEventListener("click", (e) => { e.stopPropagation(); dev.mini = !dev.mini; saveDev(); renderPeek(); });

  // ── 건너뛰기 ──
  // 지금 진행 중인 장면을 끊고 ops를 새로 돌림
  function devRunOps(ops) {
    runId++; const id = runId;
    if (GOV) GOV.stop();
    st.inGov = false; st.govResume = null;
    advance = null; finishTyping = null; st.pendingCuts = [];
    [ui.choices, ui.doc, ui.news, ui.card, ui.nameLayer].forEach((l) => (l.hidden = true));
    ui.box.classList.add("hide"); ui.stage.classList.remove("hold", "hush"); stopRiffle(); music.duck(false);
    st.frames = [{ ops, i: 0 }];
    renderStats();
    run(id);
  }
  // 다음 장으로 (장 끝을 바로 실행하므로, 해가 바뀌는 곳이면 국정 화면도 뜸)
  function devNext(route) {
    const n = st.chapter;
    if ((n >= 1 && n <= 6) || n === 8 || n === 9) return devRunOps([{ chapterEnd: n, next: "c" + (n + 1) }]);
    if (n === 7) {
      if (route === "power") { st.flags["위기"] = "비상대권"; return devRunOps([{ chapterEnd: 7, next: "c8" }]); }
      if (!st.flags["위기"] || st.flags["위기"] === "비상대권") st.flags["위기"] = "지원";
      return devRunOps([{ chapterEnd: 7, next: "c7_other" }]);
    }
    if (n === 10) { st.flags["최종"] = route === "ipchun" ? "거부" : "서명"; return devRunOps([{ go: route === "ipchun" ? "c11_ipchun" : "c11_ipdong" }]); }
  }
  // 이 해의 남은 장을 건너뛰고 그해 끝 국정(올해의 일 → 결산 → 회의)으로
  function devYearEnd() {
    const Y = GC.yearOf || {}, y = Y[st.chapter];
    if (!y || !govOn()) return;
    if (y === 4) return devNext("elec");
    if (!st.gov) { st.gov = GOV.fresh((y - 1) * 12, true); syncFromGov(); }
    const last = Math.max(...Object.keys(Y).filter((k) => Y[k] === y).map(Number));
    devRunOps([{ chapterEnd: last, next: "c" + (last + 1) }]);
  }
  // 바로 4년차 끝 선거 (지금 국정 상태를 4년차로 옮겨 올해의 일부터)
  function devElection() {
    if (!govOn()) return;
    if (!st.gov) st.gov = GOV.fresh(36, true); else st.gov = GOV.dev.toFinal(st.gov);
    syncFromGov();
    st.titlesYear = 4; st.yearTitles = [];   // 4년차 화면에 앞 해의 장 제목이 남지 않게
    if (!st.flags["위기"] || st.flags["위기"] === "비상대권") st.flags["위기"] = "지원";
    devRunOps([{ go: "c7_other" }]);
  }

  // ── 숫자 고치기 ──
  function devNum(kind, key, d) {
    if (kind === "res") {
      if (!st.stats) return;
      st.stats[key] = clampStat(key, (st.stats[key] || 0) + d);
      if (st.gov && govOn()) { st.gov = GOV.dev.set(st.gov, { res: { [key === "군" ? "군 영향력" : key]: st.stats[key] } }); syncFromGov(); }
    } else {
      const g = devGov();
      if (!g) return;
      const ch = kind === "reg" ? { reg: { [key]: g.reg[key].sup + d } } : { [kind]: g[kind] + d };
      st.gov = GOV.dev.set(st.gov, ch); syncFromGov();
    }
    renderStats();
  }

  // ── 개발자 창 ──
  function devFlags() { return [...JUMP_FLAGS, ["위기", ["지원", "협상", "버팀", "비상대권"]], ["최종", ["서명", "거부"]]]; }
  function renderDev() {
    const p = $("devPanel"), n = st.chapter || 0, inGov = !!st.inGov, g = devGov(), Y = GC.yearOf || {};
    const B = (act, label, o = {}) => `<button type="button" class="dv-b${o.on ? " on" : ""}" data-act="${act}"${o.data || ""}${o.off ? " disabled" : ""}>${esc(label)}</button>`;
    const tabs = [["skip", "건너뛰기"], ["nums", "숫자 고치기"], ["peek", "숨은 값"], ["evs", "올해의 일"]];
    let h = `<div class="dv-top"><h2>개발자 모드</h2>${B("close", "닫기")}</div><div class="dv-tabs">${tabs.map(([k, t]) => `<button type="button" class="dv-tab${dev.tab === k ? " on" : ""}" data-act="tab" data-tab="${k}">${t}</button>`).join("")}</div><div class="dv-msg">${esc(dev.msg || "")}</div><div class="dv-body">`;
    if (dev.tab === "skip") {
      h += `<h3>대본 저절로 넘기기</h3><div class="dv-btns">${B("auto", dev.auto ? "켬" : "끔", { on: dev.auto })}</div><p class="dv-note">글자가 다 나오면 저절로 다음 줄로 갑니다. 선택지·이름 입력·국정 화면에서는 멈춥니다. 위쪽 '글자' 단추를 '즉시'로 하면 더 빠릅니다.</p>`;
      h += `<h3>지금 ${n ? n + "장" : "—"}${Y[n] ? ` · ${Y[n]}년차` : ""}</h3>`;
      if (inGov) h += `<p class="dv-note">국정 화면에서는 건너뛸 수 없습니다. 위쪽 '비서관에게 맡김'으로 단계를 빨리 넘길 수 있습니다.</p>`;
      const nx = [];
      if ((n >= 1 && n <= 6) || n === 8 || n === 9) nx.push(B("next", `다음 장으로 (${n + 1}장)`, { off: inGov }));
      if (n === 7) nx.push(B("next", "7장 끝 → 선거 쪽 (지원·협상·버팀)", { off: inGov, data: ` data-route="elec"` }), B("next", "7장 끝 → 입동 쪽 (비상대권)", { off: inGov, data: ` data-route="power"` }));
      if (n === 10) nx.push(B("next", "11장 입동으로", { off: inGov, data: ` data-route="ipdong"` }), B("next", "11장 입춘으로", { off: inGov, data: ` data-route="ipchun"` }));
      if (Y[n] && govOn()) nx.push(B("yearEnd", Y[n] === 4 ? "이 해 끝으로 (4년차 끝 선거)" : `이 해 끝으로 (${Y[n]}년차 올해의 일 → 결산 → 회의)`, { off: inGov }));
      if (n && n <= 7 && govOn()) nx.push(B("elec", "바로 4년차 끝 선거", { off: inGov }));
      h += nx.length ? `<div class="dv-btns">${nx.join("")}</div>` : `<p class="dv-note">여기서는 건너뛸 곳이 없습니다.</p>`;
      h += `<p class="dv-note">건너뛴 장의 선택은 고르지 않은 것으로 남습니다. 필요하면 '숨은 값'에서 고른 것을 바꾸십시오.</p>`;
      h += `<h3>장 고르기</h3><div class="dv-btns">${B("jumpOpen", "장 고르기 창 열기")}</div><p class="dv-note">고른 장의 처음부터 새로 시작합니다. 그러면 자동 저장('이어하기')도 그 장으로 바뀌니, 지금 자리를 남기려면 먼저 위쪽 '저장'으로 슬롯에 저장하십시오.</p>`;
    } else if (dev.tab === "nums") {
      if (!st.stats) h += `<p class="dv-note">아직 수치가 없습니다. 1장이 끝나 첫 국정 회의가 열리면 생깁니다.</p>`;
      else {
        // 한 줄: 이름, 줄이는 단추, 지금 값, 늘리는 단추
        const row = (label, val, kind, key, steps) => {
          const btn = (d) => B("num", (d > 0 ? "+" : "−") + Math.abs(d), { data: ` data-kind="${kind}" data-key="${key}" data-d="${d}"` });
          return `<div class="dv-row"><span>${esc(label)}</span>${steps.filter((d) => d < 0).map(btn).join("")}<b>${Math.round(val)}</b>${steps.filter((d) => d > 0).map(btn).join("")}</div>`;
        };
        h += `<h3>나라 수치</h3><div class="dv-grid">${SC.order.filter((k) => k !== "지지율").map((k) => row(SC.names[k], st.stats[k] || 0, "res", k, [-10, -1, 1, 10])).join("")}</div>`;
        if (g) {
          h += `<h3>학생운동 · 비서관 입김</h3><div class="dv-grid">${row("학생운동", g.stu, "stu", "stu", [-10, -1, 1, 10])}${row("비서관 입김", g.sec, "sec", "sec", [-10, -1, 1, 10])}</div>`;
          h += `<h3>지역 지지율 (전국 예상 ${g.sup.toFixed(1)}%)</h3><div class="dv-grid">${g.reg.map((r, i) => row(r.n, r.sup, "reg", i, [-5, 5])).join("")}</div>`;
        } else h += `<p class="dv-note">국정이 아직 없어서 지역 지지율·학생운동·비서관 입김은 고칠 수 없습니다.</p>`;
      }
    } else if (dev.tab === "peek") {
      h += `<h3>화면 구석에 숨은 값 띄우기</h3><div class="dv-btns">${B("peek", dev.peek ? "켬" : "끔", { on: dev.peek })}</div><p class="dv-note">켜 두면 국정 화면의 올해의 일 선택지 옆에도 숫자 효과가 보입니다.</p>`;
      h += `<h3>고른 것 (바꾸면 바로 적용)</h3><div class="dv-flags">${devFlags().map(([k, vals]) => `<label><span>${esc(k)}</span><select data-flag="${esc(k)}"><option value="">(없음)</option>${vals.map((v) => `<option${st.flags[k] === v ? " selected" : ""}>${esc(v)}</option>`).join("")}</select></label>`).join("")}</div>`;
      const known = devFlags().map(([k]) => k), rest = Object.entries(st.flags || {}).filter(([k]) => !known.includes(k));
      if (rest.length) h += `<p class="dv-note">그 밖에: ${esc(rest.map(([k, v]) => `${k}=${v}`).join(" · "))}</p>`;
      if (g) h += `<h3>국정</h3><p class="dv-note">${Math.floor(g.m / 12) + 1}년차 (${g.m}달) · ${esc(PHASE_NAME[g.phase] || g.phase)} · 예상 ${g.sup.toFixed(1)}% · 학생운동 ${Math.round(g.stu)} · 비서관 입김 ${Math.round(g.sec)}${g.over ? " · 선거 끝남" : ""}<br>${esc(g.reg.map((r) => `${r.n} 지지율 ${Math.round(r.sup)} · 기반시설 ${r.inf}단계${r.sp.some(Boolean) ? " · 특성 개발 " + r.sp.filter(Boolean).length + "개" : ""}${r.neg ? ` · 방치 ${r.neg}년` : ""}`).join(" / "))}</p>`;
    } else {
      if (!govOn()) h += `<p class="dv-note">국정이 꺼져 있습니다.</p>`;
      else {
        const list = GOV.dev.events(st.gov);
        h += `<p class="dv-note">'넣기'를 누르면 국정 화면에서 올해의 일을 고르는 중일 때는 지금 사건이 바뀌고, 아니면 다음 해 올해의 일로 먼저 나옵니다. 숫자는 지금 상태로 계산한 것입니다.</p>`;
        h += list.map((e) => `<div class="dv-ev"><div class="dv-h"><span>${e.i + 1}. ${esc(e.w)} · ${esc(e.t.length > 34 ? e.t.slice(0, 34) + "…" : e.t)}${e.c ? ` <em class="dv-c">${e.ok ? "" : "지금 안 나옴 · "}${esc(e.c)}</em>` : ""}${e.seen ? ` <em class="dv-c">본 것</em>` : ""}</span>${B("evOpen", dev.evOpen === e.i ? "접기" : "보기", { data: ` data-i="${e.i}"` })}${B("evQueue", "넣기", { data: ` data-i="${e.i}"` })}</div>${dev.evOpen === e.i ? `<div class="dv-x"><div>${esc(fill(e.t))}</div>${e.o.map((o, j) => `<div>${j + 1}. ${esc(o[0])} — ${esc(o[1])}<br><span class="dv-fx">${esc(o[2])}</span><br>「${esc(o[3])}」</div>`).join("")}</div>` : ""}</div>`).join("");
      }
    }
    p.innerHTML = h + `</div>`;
  }
  $("devPanel").addEventListener("click", (e) => {
    e.stopPropagation();
    const b = e.target.closest("[data-act]");
    if (!b || b.disabled) return;
    const a = b.dataset.act;
    if (a === "close") return devClose();
    if (a === "tab") { dev.tab = b.dataset.tab; dev.msg = ""; return renderDev(); }
    if (a === "auto") { dev.auto = !dev.auto; return renderDev(); }
    if (a === "peek") { dev.peek = !dev.peek; saveDev(); GOV && GOV.dev.render(); renderPeek(); return renderDev(); }
    if (a === "next") { devClose(); return devNext(b.dataset.route); }
    if (a === "yearEnd") { devClose(); return devYearEnd(); }
    if (a === "elec") { devClose(); return devElection(); }
    if (a === "jumpOpen") { devClose(); buildJump(); ui.jump.hidden = false; return; }   // v6: 게임 중에도 장 고르기
    if (a === "num") { devNum(b.dataset.kind, b.dataset.kind === "reg" ? +b.dataset.key : b.dataset.key, +b.dataset.d); return renderDev(); }
    if (a === "evOpen") { const i = +b.dataset.i; dev.evOpen = dev.evOpen === i ? null : i; return renderDev(); }
    if (a === "evQueue") { const r = GOV.dev.queue(+b.dataset.i); dev.msg = r === "now" ? "지금 고르는 올해의 일을 이 사건으로 바꿨습니다." : "다음 해 올해의 일에 먼저 나오게 넣었습니다."; return renderDev(); }
  });
  $("devPanel").addEventListener("change", (e) => {
    const s = e.target.closest("select[data-flag]");
    if (!s) return;
    if (s.value) st.flags[s.dataset.flag] = s.value; else delete st.flags[s.dataset.flag];
    dev.msg = `고른 것 바꿈: ${s.dataset.flag} = ${s.value || "(없음)"}`;
    renderDev(); renderPeek();
  });
  showDev();

  // ── 세이브 슬롯 (v6): 3칸. 게임 중 위쪽 '저장'으로 지금 보고 있는 대사 자리를 저장하고, 처음 화면 '불러오기'로 엶 ──
  // '이어하기'는 지금처럼 마지막 자동 저장(장 처음 · 국정 화면). 슬롯은 이 브라우저에만 저장됨
  const SLOT_KEY = "jidoja_slots_v6", SLOT_N = 3;
  let slotMode = "save", slotArm = null, slotMsg = "";
  function slotsAll() { const a = store.get(SLOT_KEY); return Array.from({ length: SLOT_N }, (_, i) => (Array.isArray(a) && a[i]) || null); }
  function slotsSet(a) { store.set(SLOT_KEY, a); }

  // 지금 보이는 줄의 자리: 장면 이름과 줄 번호. if 갈래 안이면 갈래('then'/'else')와 그 안의 줄 번호
  function framePath() {
    if (!st || !st.frames.length || !st.cur || st.cur.d !== st.frames.length - 1) return null;
    const out = [];
    for (let d = 0; d < st.frames.length; d++) {
      const f = st.frames[d], i = d === st.cur.d ? st.cur.i : f.i;
      if (d === 0) { if (f.ops !== S.scenes[st.scene]) return null; out.push({ s: st.scene, i }); continue; }
      const p = st.frames[d - 1], op = p.ops[p.i - 1];
      if (op && op.then === f.ops) out.push({ b: "then", i });
      else if (op && op.else === f.ops) out.push({ b: "else", i });
      else return null;
    }
    return out;
  }
  // 화면 모습: 그림, 서 있는 사람, 색감, 음악, 신문 면
  function viewState() {
    return { bg: st.bg, stage: st.stage.slice(), pos: st.pos ? st.pos.slice() : null, alias: Object.assign({}, st.alias), tone: st.tone || null,
      mus: { base: mus.base, tone: mus.tone, black: mus.black }, page: st.page || null, paperBackdrop: st.paperBackdrop || null };
  }
  // 목록에 보여 줄 지금 줄의 글
  function lineNow() {
    const f = st.cur && st.frames[st.cur.d], op = f && f.ops[st.cur.i];
    if (typeof op !== "string") return "";
    const t = fill(plain(op)).replace(/^［|］$/g, "").replace(/^　+/, "");
    return t.length > 36 ? t.slice(0, 36) + "…" : t;
  }
  // 지금 상태를 슬롯에 넣을 저장 내용으로. 저장할 수 없는 자리면 null
  function snapshot() {
    if (!st) return null;
    if (st.inGov && st.govResume) {
      syncFromGov();
      const g = st.gov;
      return saveRecord({ scene: st.govResume.scene, kind: "gov", label: `${Math.floor(g.S.m / 12) + 1}년차 국정 · ${PHASE_NAME[g.phase] || ""}` });
    }
    const pos = framePath();
    if (!pos) return null;
    const ln = lineNow();
    return saveRecord({ kind: "line", pos, view: viewState(), label: `${st.chapter}장 「${st.chapterTitle || ""}」${ln ? " · " + ln : ""}` });
  }
  // 슬롯의 '대사 자리'를 되살림. 장면이 바뀌어 맞지 않으면 false (그때는 그 장면 처음부터)
  function restoreLine(sv) {
    const p = sv.pos;
    if (!Array.isArray(p) || !p.length || !S.scenes[p[0].s]) return false;
    const frames = [{ ops: S.scenes[p[0].s], i: p[0].i }];
    for (let d = 1; d < p.length; d++) {
      const parent = frames[d - 1], op = parent.ops[parent.i - 1], br = op && op[p[d].b];
      if (!Array.isArray(br)) return false;
      frames.push({ ops: br, i: p[d].i });
    }
    const top = frames[frames.length - 1];
    if (top.i < 0 || top.i >= top.ops.length) return false;
    st.scene = p[0].s; st.frames = frames; st.chapter = sv.chapter;
    const v = sv.view || {};
    st.alias = v.alias || {}; st.stage = v.stage || []; st.pos = v.pos || null;
    st.page = v.page || null; st.paperBackdrop = v.paperBackdrop || null;
    // st.bg를 먼저 맞춰 두어야 신문 면(st.page)이 1면으로 돌아가지 않음
    if (v.bg) { st.bg = v.bg; setBg(v.bg, { force: true }); }
    renderChars(null);
    setTone(v.tone || null);
    const m = v.mus || {};
    mus.base = m.base || null; if (m.tone) mus.tone = m.tone; mus.black = !!m.black; mus.fixed = null;
    music.duck(false); musicNow();
    ui.chapterTag.textContent = st.chapter ? `${st.chapter}장` : "";
    renderStats();
    return true;
  }

  function fmtTime(t) { const d = new Date(t), p = (n) => String(n).padStart(2, "0"); return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; }
  function openSlots(mode) { slotMode = mode; slotArm = null; slotMsg = ""; $("slotLayer").hidden = false; renderSlots(); }
  function closeSlots() { $("slotLayer").hidden = true; slotArm = null; if (st && ui.title.hidden) devAuto(); }
  function renderSlots() {
    const a = slotsAll(), save = slotMode === "save";
    const statLine = (s) => !s || !s.stats ? "" : SC.order.filter((k) => s.stats[k] != null && !(k === "지지율" && s.flags && s.flags["위기"] === "비상대권"))
      .map((k) => `${SC.names[k]} ${Math.round(s.stats[k])}`).join(" · ");
    let h = `<h2>${save ? "저장" : "불러오기"}</h2><p>${save ? "지금 보고 있는 대사(국정 화면이면 그 화면)부터 다시 시작하게 저장합니다." : "저장한 자리부터 다시 시작합니다. '이어하기'는 마지막 자동 저장입니다."}</p><p class="sl-msg">${esc(slotMsg)}</p><div class="sl-list">`;
    a.forEach((s, i) => {
      const armed = slotArm && slotArm.i === i ? slotArm.a : "";
      h += `<div class="sl"><div class="sl-no">${i + 1}</div><div class="sl-info">`;
      h += s ? `<b>${esc(s.label || `${s.chapter}장`)}</b><span>${fmtTime(s.at)}${s.name ? " · " + esc(s.name) : ""}</span><span>${esc(statLine(s))}</span>` : `<span class="sl-empty">비어 있음</span>`;
      h += `</div><div class="sl-btns">`;
      if (save) h += `<button type="button" class="btn${s ? " ghost" : ""}" data-sl="save" data-i="${i}">${armed === "save" ? "한 번 더 누르면 덮어씀" : s ? "덮어쓰기" : "여기에 저장"}</button>`;
      else h += `<button type="button" class="btn" data-sl="load" data-i="${i}"${s ? "" : " disabled"}>불러오기</button>` + (s ? `<button type="button" class="btn ghost" data-sl="del" data-i="${i}">${armed === "del" ? "한 번 더 누르면 지움" : "지우기"}</button>` : "");
      h += `</div></div>`;
    });
    $("slotPanel").innerHTML = h + `</div><button type="button" class="btn ghost" data-sl="close">닫기</button>`;
  }
  $("slotPanel").addEventListener("click", (e) => {
    e.stopPropagation();
    const b = e.target.closest("[data-sl]");
    if (!b || b.disabled) return;
    const a = b.dataset.sl, i = +b.dataset.i, all = slotsAll();
    if (a === "close") return closeSlots();
    if (a === "save") {
      // 이미 저장된 칸은 한 번 더 눌러야 덮어씀
      if (all[i] && !(slotArm && slotArm.i === i && slotArm.a === "save")) { slotArm = { i, a: "save" }; slotMsg = ""; return renderSlots(); }
      const rec = snapshot();
      slotArm = null;
      if (!rec) { slotMsg = "여기서는 저장할 수 없습니다. 다음 대사로 넘긴 뒤 다시 저장해 주십시오."; return renderSlots(); }
      all[i] = rec; slotsSet(all); slotMsg = `${i + 1}번에 저장했습니다.`; refreshContinue();
      return renderSlots();
    }
    if (a === "del") {
      if (!(slotArm && slotArm.i === i && slotArm.a === "del")) { slotArm = { i, a: "del" }; slotMsg = ""; return renderSlots(); }
      all[i] = null; slotsSet(all); slotArm = null; slotMsg = `${i + 1}번을 지웠습니다.`; refreshContinue();
      return renderSlots();
    }
    if (a === "load" && all[i]) { $("slotLayer").hidden = true; startFrom(all[i].scene, all[i]); }
  });
  $("btnSave").addEventListener("click", (e) => { e.stopPropagation(); closeHud(); if (st && ui.title.hidden) openSlots("save"); });
  $("btnLoad").addEventListener("click", (e) => { e.stopPropagation(); openSlots("load"); });

  // ── 시작 / 처음 화면 ──
  function resetScreen() {
    ui.bgLayer.innerHTML = ""; ui.chars.innerHTML = ""; ui.card.classList.remove("over");
    ui.stage.classList.remove("tone-other", "boots", "hush", "shake", "hold"); ui.chapterTag.textContent = ""; stopRiffle();
    ui.stats.hidden = true; ui.stats.innerHTML = "";
    Object.keys(charEls).forEach((k) => delete charEls[k]);
    ui.box.classList.add("hide"); ui.choices.hidden = true; ui.doc.hidden = true;
    [ui.card, ui.news, ui.nameLayer, ui.log, ui.confirm, ui.jump, $("devLayer"), $("slotLayer")].forEach((l) => (l.hidden = true));
    if (GOV) GOV.stop();
    advance = null; finishTyping = null;
  }

  function startFrom(scene, saved) {
    runId++;
    resetScreen();
    st = freshState();
    if (saved) {
      st.flags = saved.flags || {}; st.name = saved.name || ""; st.once = saved.once || {};
      st.stats = saved.stats ? { ...saved.stats } : null; st.grace = saved.grace ?? null;
      st.statsShown = !!saved.statsShown;
      st.gov = saved.gov ? JSON.parse(JSON.stringify(saved.gov)) : null;
      st.yearTitles = saved.yearTitles || []; st.titlesYear = saved.titlesYear || null;
      st.dailyDone = Object.assign({}, saved.dailyDone || {}); st.chapterTitle = saved.chapterTitle || "";
    }
    renderStats();
    resetMusic(); // 처음 화면 곡은 장 제목이 뜰 때 그 장의 곡으로 바뀜
    ui.title.hidden = true;
    if (document.activeElement) document.activeElement.blur();
    // v4: 국정 화면 도중에 저장된 것이면 국정부터 이어 감 (4년차 끝 선거는 그 장면의 { minigame }이 이어 감)
    const mr = saved && saved.govResume;
    if (mr && mr.mode !== "final" && govOn() && st.gov) {
      const id = runId;
      (async () => { await govPhase(mr); if (id !== runId) return; goTo(scene); run(id); })();
      return;
    }
    // v6: 세이브 슬롯의 '대사 자리' 저장이면 그 줄부터 (되살리지 못하면 그 장면 처음부터)
    if (saved && saved.kind === "line" && restoreLine(saved)) { run(runId); return; }
    goTo(scene);
    run(runId);
  }

  function toTitle() {
    runId++;
    resetScreen();
    resetMusic(MC.title); musicNow(); music.duck(false);
    ui.title.hidden = false;
    refreshContinue();
  }

  function refreshContinue() {
    const s = store.get(C.saveKey);
    ui.btnCont.disabled = !s;
    // v4: 국정 화면 도중 저장이면 "○년차 국정"으로 보여 줌
    const at = s && s.govResume && s.gov && s.gov.S ? `${Math.floor(s.gov.S.m / 12) + 1}년차 국정` : s ? `${s.chapter}장 처음부터` : "";
    ui.btnCont.textContent = s ? `이어하기 · ${at}` : "이어하기";
    $("btnLoad").disabled = !slotsAll().some(Boolean);   // v6: 세이브 슬롯이 하나도 없으면 '불러오기'를 막음
  }

  // ── 폰 화면의 메뉴: 위 단추들을 '메뉴' 하나로 접어 둠 ──
  const hud = $("hud");
  function closeHud() { hud.classList.remove("open"); $("btnMore").setAttribute("aria-expanded", "false"); }
  $("btnMore").addEventListener("click", (e) => {
    e.stopPropagation();
    const open = hud.classList.toggle("open");
    $("btnMore").setAttribute("aria-expanded", String(open));
  });
  ["btnLog", "btnMenu"].forEach((id) => $(id).addEventListener("click", closeHud));

  // ── 전체 화면 (지원하는 브라우저에서만 단추가 보임. 아이폰 사파리는 지원하지 않음) ──
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  const canFs = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  function showFull() { ["btnFull", "btnFull2"].forEach((id) => { $(id).hidden = !canFs; $(id).textContent = fsEl() ? "전체 화면 끄기" : "전체 화면"; }); }
  function toggleFull(e) {
    e.stopPropagation();
    const root = document.documentElement;
    try {
      if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else {
        const p = (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
        // 폰이면 가로로 고정해 봄 (안 되는 기기는 그냥 넘어감)
        if (p && p.then) p.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape").catch(() => {})).catch(() => {});
      }
    } catch (err) {}
    closeHud();
  }
  ["btnFull", "btnFull2"].forEach((id) => $(id).addEventListener("click", toggleFull));
  ["fullscreenchange", "webkitfullscreenchange"].forEach((ev) => document.addEventListener(ev, () => { showFull(); fit(); }));
  showFull();

  // ── 입력 ──
  function overlaysClosed() {
    return ui.log.hidden && ui.confirm.hidden && ui.nameLayer.hidden && ui.title.hidden && ui.jump.hidden && $("devLayer").hidden && $("slotLayer").hidden;
  }
  function onAdvance() {
    if (!overlaysClosed() || !ui.card.hidden || !ui.news.hidden) return;
    if (finishTyping) { finishTyping(); return; }
    if (advance) advance();
  }
  ui.stage.addEventListener("click", (e) => {
    // 폰에서 펼친 메뉴는 바깥을 누르면 접힘 (그 누름으로 대사가 넘어가지는 않음)
    if (hud.classList.contains("open") && !e.target.closest("#hud")) { closeHud(); return; }
    if (e.target.closest("button, input, form, #hud, #choices, .layer")) return;
    onAdvance();
  });
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT") return;
    if (e.key === " " || e.key === "Enter") {
      if (document.activeElement && document.activeElement.tagName === "BUTTON" && !ui.choices.contains(document.activeElement)) return;
      if (!ui.choices.hidden) return;
      e.preventDefault(); onAdvance();
    }
    if (e.key === "Escape") { ui.log.hidden = true; ui.confirm.hidden = true; if (!$("devLayer").hidden) devClose(); if (!$("slotLayer").hidden) closeSlots(); }
  });

  // 기록
  $("btnLog").addEventListener("click", (e) => {
    e.stopPropagation();
    if (!st) return;
    ui.logList.innerHTML = "";
    st.log.forEach((l) => {
      const row = document.createElement("div");
      row.className = "lg " + (l.kind === "pick" ? "pick" : l.who ? "" : "narr");
      row.innerHTML = `<div class="w"></div><div class="t"></div>`;
      row.children[0].textContent = l.who;
      row.children[1].textContent = l.text;
      ui.logList.appendChild(row);
    });
    ui.log.hidden = false;
    ui.logList.scrollTop = ui.logList.scrollHeight;
  });
  $("logClose").addEventListener("click", (e) => { e.stopPropagation(); ui.log.hidden = true; });

  // 글자 속도
  function showSpeed() { ui.btnSpeed.textContent = "글자 " + C.textSpeeds[settings.speed].label; }
  ui.btnSpeed.addEventListener("click", (e) => {
    e.stopPropagation();
    settings.speed = (settings.speed + 1) % C.textSpeeds.length;
    store.set(C.settingsKey, settings);
    showSpeed();
  });

  // 소리 켬/끔
  function showSound() { $("btnSound").textContent = settings.sound ? "소리 켬" : "소리 끔"; }
  $("btnSound").addEventListener("click", (e) => {
    e.stopPropagation();
    settings.sound = !settings.sound;
    store.set(C.settingsKey, settings);
    showSound();
    if (settings.sound) sfx("paper");
    musicOn();
  });
  showSound();

  // 음악 켬/끔 (효과음은 그대로)
  function showMusic() { $("btnMusic").textContent = settings.music ? (musicErr ? "음악 오류" : "음악 켬") : "음악 끔"; }
  $("btnMusic").addEventListener("click", (e) => {
    e.stopPropagation();
    settings.music = !settings.music;
    store.set(C.settingsKey, settings);
    showMusic();
    musicOn();
  });
  showMusic();
  musicOn();
  // 브라우저는 사람이 화면을 한 번 누른 뒤에만 소리를 낼 수 있음 → 처음 누를 때 음악을 깨움
  const wake = () => { if (settings.sound) actx(); music.unlock(); };
  ["pointerdown", "keydown", "touchend"].forEach((ev) => document.addEventListener(ev, wake, true));
  resetMusic(MC.title); musicNow();

  // 처음 화면
  $("btnMenu").addEventListener("click", (e) => { e.stopPropagation(); if (ui.title.hidden) ui.confirm.hidden = false; });
  $("confirmYes").addEventListener("click", (e) => { e.stopPropagation(); toTitle(); });
  $("confirmNo").addEventListener("click", (e) => { e.stopPropagation(); ui.confirm.hidden = true; });

  $("btnNew").addEventListener("click", (e) => { e.stopPropagation(); startFrom(S.start, null); });
  ui.btnCont.addEventListener("click", (e) => {
    e.stopPropagation();
    const s = store.get(C.saveKey);
    if (s) startFrom(s.scene, s);
  });

  // ── 장 고르기 (시험용): 원하는 장부터 시작. 앞 장의 선택은 아래에서 정함 ──
  const JUMP_FLAGS = [
    ["긴축", ["우선", "전부"]], ["수출대금", ["빚", "농업"]], ["포고령", ["내림", "경찰"]], ["인사", ["군", "그대로", "새로"]],
    ["흑자", ["군", "빚", "농업", "급식"]], ["등록", ["군안", "관청"]], ["법안", ["서명", "고침"]],
  ];
  const JUMP_TO = [
    ["1장", "c1"], ["2장", "c2"], ["3장", "c3"], ["4장", "c4"], ["5장", "c5"], ["6장", "c6"],
    ["7장", "c7"], ["8장", "c8"], ["9장", "c9"], ["10장", "c10"], ["11장 입동", "c11_ipdong"], ["11장 입춘", "c11_ipchun"],
  ];
  function buildJump() {
    const fl = $("jumpFlags"), bt = $("jumpBtns");
    fl.innerHTML = ""; bt.innerHTML = "";
    JUMP_FLAGS.forEach(([k, vals]) => {
      const lab = document.createElement("label");
      lab.innerHTML = `<span></span><select id="jf_${k}"></select>`;
      lab.firstChild.textContent = k;
      vals.forEach((v) => { const o = document.createElement("option"); o.value = o.textContent = v; lab.lastChild.appendChild(o); });
      fl.appendChild(lab);
    });
    JUMP_TO.forEach(([name, scene]) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "btn ghost"; b.textContent = name;
      b.onclick = (e) => {
        e.stopPropagation();
        const flags = { "나간_횟수": 0 };
        JUMP_FLAGS.forEach(([k]) => (flags[k] = $("jf_" + k).value));
        const n = parseInt(name, 10);
        if (n >= 8) flags["위기"] = "비상대권";
        ui.jump.hidden = true;
        startFrom(scene, { flags, name: "시험", once: {} });
      };
      bt.appendChild(b);
    });
  }
  $("btnJump").addEventListener("click", (e) => { e.stopPropagation(); buildJump(); ui.jump.hidden = false; });
  $("jumpClose").addEventListener("click", (e) => { e.stopPropagation(); ui.jump.hidden = true; });

  // 그림 미리 불러오기
  [...Object.values(C.characters).map((c) => c.img), ...Object.values(C.cuts).map((c) => c.img).filter(Boolean), C.newspaperImg,
   ...new Set(Object.values(C.panels || {}).filter((v) => !v.startsWith("@")))]
    .forEach((src) => { const i = new Image(); i.src = src; });

  showSpeed();
  refreshContinue();
  fit();
})();

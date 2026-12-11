// 지도자 — 배경 음악 (music/ 폴더의 mp3를 Web Audio로 틂)
// 곡 목록은 data/music.js, 음량과 바뀌는 시간은 config.js의 music
// · 분위기가 바뀌면 fadeIn/fadeOut(기본 2.5초)에 걸쳐 넘어감
// · 같은 분위기로 돌아오면 멈췄던 자리부터 이어서
// · 곡이 끝나면 처음부터 다시 (loop)
// · 음량은 GainNode로 다룸 → 아이폰에서도 크기 조절이 됨
(() => {
  // getCtx: 소리를 낼 수 있으면 AudioContext, 아니면 null
  window.createMusic = function (getCtx, opt) {
    const o = Object.assign({ volume: 0.5, fadeIn: 2.5, fadeOut: 2.5, duck: 0.4, cache: 3 }, opt || {});
    const moods = (window.MUSIC && window.MUSIC.moods) || {};
    let ctx = null, bus = null, duckG = null, cur = null, want = null, on = true, unlocked = false;
    const raw = {};          // 곡 → 내려받은 mp3 (Promise<ArrayBuffer>, 계속 들고 있음)
    const decoded = new Map(); // 곡 → 풀어 둔 소리 (메모리를 많이 써서 최근 몇 곡만)
    const pos = {};          // 곡 → 멈췄던 자리(초)
    const fading = new Set();
    const errors = [];

    function setup() {
      if (bus) return true;
      ctx = getCtx();
      if (!ctx) return false;
      bus = ctx.createGain(); bus.gain.value = o.volume;
      duckG = ctx.createGain();
      bus.connect(duckG); duckG.connect(ctx.destination);
      return true;
    }
    function fetchRaw(id) {
      if (!raw[id]) raw[id] = fetch(moods[id].file).then((r) => { if (!r.ok) throw new Error(r.status + " " + moods[id].file); return r.arrayBuffer(); })
        .catch((e) => { delete raw[id]; throw e; });
      return raw[id];
    }
    async function getBuffer(id) {
      if (decoded.has(id)) { const b = decoded.get(id); decoded.delete(id); decoded.set(id, b); return b; }
      const bytes = await fetchRaw(id);
      // 옛 사파리도 되게 콜백 방식으로 풀기 (decodeAudioData는 넘긴 버퍼를 비우므로 복사본을 넘김)
      const b = await new Promise((res, rej) => { const p = ctx.decodeAudioData(bytes.slice(0), res, rej); if (p && p.catch) p.catch(rej); });
      decoded.set(id, b);
      for (const k of decoded.keys()) {
        if (decoded.size <= o.cache) break;
        if ((cur && cur.id === k) || [...fading].some((m) => m.id === k)) continue;
        decoded.delete(k);
      }
      return b;
    }
    function begin(id, fadeIn) {
      const m = { id, out: ctx.createGain(), src: null, at: 0, dur: 0, dead: false };
      m.out.gain.value = 0; m.out.connect(bus);
      getBuffer(id).then((b) => {
        if (m.dead) return;
        const src = ctx.createBufferSource();
        src.buffer = b; src.loop = true; src.connect(m.out);
        const off = (pos[id] || 0) % b.duration, t = ctx.currentTime + 0.03;
        src.start(t, off);
        m.src = src; m.at = t - off; m.dur = b.duration;
        const g = m.out.gain;
        g.setValueAtTime(0, t); g.linearRampToValueAtTime(moods[id].gain ?? 1, t + fadeIn);
      }).catch((e) => { errors.push(id + ": " + e.message); console.warn("음악을 불러오지 못함", id, e); if (o.onError) try { o.onError(id, e); } catch (_) {} });
      return m;
    }
    function end(m, sec) {
      m.dead = true;
      if (!m.src) { try { m.out.disconnect(); } catch (e) {} return; }
      const now = ctx.currentTime;
      pos[m.id] = (((now + sec - m.at) % m.dur) + m.dur) % m.dur;   // 다 잦아든 순간의 자리 → 다음에 여기서 이어서
      const g = m.out.gain;
      g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0, now + sec);
      try { m.src.stop(now + sec + 0.05); } catch (e) {}
      fading.add(m);
      setTimeout(() => { fading.delete(m); try { m.out.disconnect(); } catch (e) {} }, (sec + 0.5) * 1000);
    }
    function apply(fadeIn, fadeOut) {
      const id = on && unlocked && want && moods[want] ? want : null;
      if (id && !setup()) return;
      if (cur && cur.id === id) return;
      if (cur) { end(cur, fadeOut ?? o.fadeOut); cur = null; }
      if (id) {
        if (ctx.state === "suspended") ctx.resume();
        cur = begin(id, fadeIn ?? o.fadeIn);
      }
    }
    return (window.createMusic.last = {
      // f.fadeIn: 이번만 커지는 시간을 다르게 (예: 1장 처음 집무실 음악은 천천히)
      play(id, f) { want = id || null; apply(f && f.fadeIn); },   // "silence"나 null이면 서서히 멈춤
      enable(v) { on = !!v; apply(undefined, 0.4); },
      unlock() { if (!unlocked) { unlocked = true; apply(); } },  // 브라우저는 처음 누른 뒤에만 소리를 냄
      duck(v) { if (duckG) duckG.gain.setTargetAtTime(v ? o.duck : 1, ctx.currentTime, 0.4); },
      get current() { return cur ? cur.id : null; },
      get wanted() { return want; },
      get state() { return ctx ? ctx.state : "없음"; },
      // 시험용: 지금 곡이 실제로 울리고 있는지, 어디쯤인지
      debug() {
        return { current: cur && cur.id, playing: !!(cur && cur.src), at: cur && cur.src ? +(((ctx.currentTime - cur.at) % cur.dur)).toFixed(2) : null,
          dur: cur && cur.dur ? +cur.dur.toFixed(1) : null, decoded: [...decoded.keys()], pos: { ...pos }, errors: errors.slice() };
      },
    });
  };
})();

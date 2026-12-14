(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  /* ---------- 保存データ ---------- */
  const KEY = "hamsterNadenade.v2";
  const OLD = "hamsterNadenade.v1";
  const BOND = [0, 25, 75, 180, 400, 800, 1500, 2600, 4200, 6500];
  const COMBO_WINDOW = 1700;
  const FEED_CD = 20000;
  const SLEEP_AFTER = 45000;

  const ACCS = [
    { id: "none", name: "きほん", icon: "🐹", lv: 1 },
    { id: "ribbon", name: "リボン", icon: "🎀", lv: 2 },
    { id: "flower", name: "おはな", icon: "🌸", lv: 3 },
    { id: "crown", name: "かんむり", icon: "👑", lv: 4 },
    { id: "hat", name: "ほしのぼうし", icon: "⭐", lv: 5 },
    { id: "glasses", name: "まるメガネ", icon: "👓", lv: 6 },
    { id: "sunflower", name: "ひまわり", icon: "🌻", lv: 7 },
    { id: "flowercrown", name: "はなかんむり", icon: "🌺", lv: 8 },
    { id: "scarf", name: "マフラー", icon: "🧣", lv: 9 },
    { id: "tiara", name: "キラキラティアラ", icon: "💎", lv: 10 },
  ];

  const KINDS = [
    {
      id: "golden",
      name: "ゴールデン",
      icon: "🐹",
      scale: 1,
      full: "ゴールデン",
    },
    {
      id: "djungarian",
      name: "ジャンガリアン",
      icon: "🐭",
      scale: 0.9,
      full: "ジャンガリアン",
    },
    {
      id: "cream",
      name: "キンクマ",
      icon: "🧸",
      scale: 0.97,
      full: "キンクマ",
    },
    {
      id: "robo",
      name: "ロボロフスキー",
      icon: "🐾",
      scale: 0.78,
      full: "ロボロフスキー",
    },
  ];

  const ACH = [
    {
      id: "first",
      icon: "🐾",
      mi: "pets",
      name: "はじめてのなでなで",
      desc: "ハムスターを 1回 なでる",
      stat: "total",
      goal: 1,
    },
    {
      id: "total50",
      icon: "🌱",
      mi: "eco",
      name: "なでなで 50回",
      desc: "累計 50回 なでる",
      stat: "total",
      goal: 50,
    },
    {
      id: "total100",
      icon: "🍀",
      mi: "spa",
      name: "なでなで 100回",
      desc: "累計 100回 なでる",
      stat: "total",
      goal: 100,
    },
    {
      id: "total250",
      icon: "🌼",
      mi: "local_florist",
      name: "なでなで 250回",
      desc: "累計 250回 なでる",
      stat: "total",
      goal: 250,
    },
    {
      id: "total500",
      icon: "👑",
      mi: "workspace_premium",
      name: "なでなで 500回",
      desc: "累計 500回 なでる",
      stat: "total",
      goal: 500,
    },
    {
      id: "total1000",
      icon: "🏆",
      mi: "emoji_events",
      name: "なでなで 1000回",
      desc: "累計 1000回 なでる",
      stat: "total",
      goal: 1000,
    },
    {
      id: "combo5",
      icon: "✨",
      mi: "flare",
      name: "れんぞく 5コンボ",
      desc: "コンボを 5まで のばす",
      stat: "combo",
      goal: 5,
    },
    {
      id: "combo10",
      icon: "💫",
      mi: "auto_awesome",
      name: "れんぞく 10コンボ",
      desc: "コンボを 10まで のばす",
      stat: "combo",
      goal: 10,
    },
    {
      id: "combo30",
      icon: "🌟",
      mi: "stars",
      name: "れんぞく 30コンボ",
      desc: "コンボを 30まで のばす",
      stat: "combo",
      goal: 30,
    },
    {
      id: "combo50",
      icon: "🔥",
      mi: "local_fire_department",
      name: "れんぞく 50コンボ",
      desc: "コンボを 50まで のばす",
      stat: "combo",
      goal: 50,
    },
    {
      id: "combo100",
      icon: "⚡",
      mi: "bolt",
      name: "れんぞく 100コンボ",
      desc: "コンボを 100まで のばす",
      stat: "combo",
      goal: 100,
    },
    {
      id: "happy",
      icon: "💖",
      mi: "favorite",
      name: "しあわせMAX",
      desc: "ごきげん度を 100% にする",
      stat: "mood",
      goal: 100,
    },
    {
      id: "feed5",
      icon: "🌻",
      mi: "nutrition",
      name: "ごはん好き",
      desc: "ごはんを 5回 あげる",
      stat: "feeds",
      goal: 5,
    },
    {
      id: "wake",
      icon: "🌅",
      mi: "wb_sunny",
      name: "おはよう",
      desc: "ねむっている ハムスターを おこす",
    },
    {
      id: "nightPet",
      icon: "🌙",
      mi: "nights_stay",
      name: "よるのなでなで",
      desc: "よるの景色で なでる",
    },
  ];

  const defaults = {
    total: 0,
    maxCombo: 0,
    maxMood: 0,
    feeds: 0,
    daysPlayed: 0,
    lastDate: "",
    bondSeen: 1,
    acc: "none",
    kind: "golden",
    sound: true,
    music: false,
    lastFeed: 0,
    ach: {},
  };
  const state = Object.assign({}, defaults, { ach: {} });

  (function loadState() {
    let data = null;
    try {
      data = JSON.parse(localStorage.getItem(KEY) || "null");
    } catch (e) {}
    if (data && typeof data === "object") {
      Object.keys(defaults).forEach((k) => {
        const v = data[k];
        if (k === "ach") {
          if (v && typeof v === "object" && !Array.isArray(v)) state.ach = v;
        } else if (k === "acc") {
          if (typeof v === "string" && ACCS.some((a) => a.id === v))
            state.acc = v;
        } else if (
          typeof v === typeof defaults[k] &&
          (typeof v !== "number" || Number.isFinite(v))
        ) {
          state[k] = v;
        }
      });
    } else {
      try {
        const old = JSON.parse(localStorage.getItem(OLD) || "null");
        if (old && typeof old === "object") {
          state.total = +old.total || 0;
          state.maxCombo = +old.maxCombo || 0;
          state.maxMood = +old.maxMood || 0;
          state.sound = old.sfx !== false;
          state.music = !!old.bgm;
        }
      } catch (e) {}
    }
  })();

  let saveTimer = 0;
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {}
    clearTimeout(saveTimer);
    saveTimer = 0;
  }
  function saveSoon() {
    if (saveTimer) return;
    saveTimer = setTimeout(save, 450);
  }
  window.addEventListener("pagehide", save);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) save();
  });

  function todayStr() {
    const d = new Date();
    return (
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0")
    );
  }
  (function countDay() {
    const t = todayStr();
    if (state.lastDate !== t) {
      state.daysPlayed = state.lastDate
        ? state.daysPlayed + 1
        : Math.max(1, state.daysPlayed);
      state.lastDate = t;
      save();
    }
  })();

  function bondLevel(total) {
    if (total === undefined) total = state.total;
    let lv = 1;
    for (let i = 0; i < BOND.length; i++) if (total >= BOND[i]) lv = i + 1;
    return lv;
  }
  function bondInfo() {
    const lv = bondLevel();
    const base = BOND[lv - 1];
    const next = lv < BOND.length ? BOND[lv] : 0;
    return {
      lv,
      base,
      next,
      cur: state.total - base,
      need: next ? next - base : 0,
    };
  }
  if (state.bondSeen < bondLevel()) state.bondSeen = bondLevel();
  if (
    !ACCS.some((a) => a.id === state.acc) ||
    ACCS.find((a) => a.id === state.acc).lv > bondLevel()
  )
    state.acc = "none";

  /* ---------- DOM ---------- */
  const stage = $("#stage"),
    hamster = $("#hamster"),
    jumper = $("#jumper"),
    ham = $("#ham");
  const app = $("#app"),
    wardrobe = $("#wardrobe"),
    accRow = $("#accRow");
  const sayEl = $("#say"),
    hint = $("#hint"),
    fxCanvas = $("#fx");
  const moodCard = $("#moodCard"),
    moodNum = $("#moodNum"),
    moodFill = $("#moodFill");
  const moodBar = $("#moodBar"),
    moodTxt = $("#moodTxt"),
    bondChip = $("#bondChip");
  const comboCard = $("#comboCard"),
    comboNum = $("#comboNum"),
    comboBar = $("#comboBar");
  const rTotal = $("#rTotal"),
    rCombo = $("#rCombo"),
    rMood = $("#rMood");
  const feedBtn = $("#feedBtn"),
    feedCool = $("#feedCool"),
    dressBtn = $("#dressBtn");
  const sceneBtn = $("#sceneBtn"),
    sfxBtn = $("#sfxBtn"),
    bgmBtn = $("#bgmBtn");
  const dlg = $("#dlg"),
    achList = $("#achList"),
    achCount = $("#achCount");
  const kindRow = $("#kindRow"),
    kindNow = $("#kindNow");
  const resetBtn = $("#resetBtn"),
    bowl = $("#bowl"),
    toastsEl = $("#toasts"),
    liveEl = $("#live");
  const accClose = $("#accClose");
  const fxc = fxCanvas.getContext("2d");

  /* ---------- サウンド ---------- */
  const Sound = (function () {
    let ctx = null,
      master = null,
      sfxBus = null,
      musicBus = null;
    let musicTimer = 0,
      musicStep = 0,
      musicNext = 0;
    const PENTA = [
      523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51,
    ];
    const BARS = [
      [523.25, 659.25, 783.99, 1046.5],
      [440, 523.25, 659.25, 880],
      [349.23, 440, 523.25, 698.46],
      [392, 493.88, 587.33, 783.99],
    ];
    const PATTERN = [0, 2, 1, 3, 2, 1, 0, 2];

    function ensure() {
      if (ctx) return ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
      } catch (e) {
        return null;
      }
      master = ctx.createGain();
      master.gain.value = 0.85;
      master.connect(ctx.destination);
      sfxBus = ctx.createGain();
      sfxBus.gain.value = state.sound ? 1 : 0;
      sfxBus.connect(master);
      musicBus = ctx.createGain();
      musicBus.gain.value = state.music ? 1 : 0;
      musicBus.connect(master);
      return ctx;
    }
    function unlock() {
      if (!ensure()) return;
      if (ctx.state === "suspended") ctx.resume();
      if (state.music) startMusic();
    }
    function tone(freq, opt) {
      if (!ctx) return;
      opt = opt || {};
      const dur = opt.dur || 0.2,
        vol = opt.vol || 0.1,
        type = opt.type || "sine";
      const when = Math.max(0, opt.when || 0),
        slide = opt.slide || 1;
      const bus = opt.bus || sfxBus;
      const t = ctx.currentTime + when;
      const o = ctx.createOscillator(),
        g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (slide !== 1)
        o.frequency.exponentialRampToValueAtTime(
          Math.max(30, freq * slide),
          t + dur,
        );
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(bus);
      o.start(t);
      o.stop(t + dur + 0.03);
    }
    function noise(vol, dur) {
      if (!ctx || !state.sound) return;
      vol = vol || 0.14;
      dur = dur || 0.14;
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++)
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1500;
      bp.Q.value = 0.7;
      const g = ctx.createGain();
      g.gain.value = vol;
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
      src.connect(bp);
      bp.connect(g);
      g.connect(sfxBus);
      src.start();
    }
    function petSfx(combo) {
      if (!state.sound || !ctx) return;
      const f =
        PENTA[
          Math.min(PENTA.length - 1, Math.max(0, combo - 1) % PENTA.length)
        ];
      tone(f, { dur: 0.15, type: "sine", vol: 0.065, slide: 1.05 });
      tone(f * 2, { dur: 0.1, type: "sine", vol: 0.018, when: 0.02 });
    }
    function comboUp(n) {
      if (!state.sound || !ctx) return;
      [0, 0.08, 0.16].forEach((w, i) =>
        tone(PENTA[Math.min(7, 3 + i + ((n / 10) | 0))] * 2, {
          dur: 0.18,
          type: "triangle",
          vol: 0.05,
          when: w,
        }),
      );
    }
    function feed() {
      if (!state.sound || !ctx) return;
      noise(0.18, 0.12);
      tone(330, { dur: 0.12, type: "triangle", vol: 0.05, slide: 0.8 });
      tone(440, { dur: 0.16, type: "sine", vol: 0.04, when: 0.09 });
    }
    function levelUp() {
      if (!state.sound || !ctx) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
        tone(f, { dur: 0.3, type: "triangle", vol: 0.07, when: i * 0.09 }),
      );
    }
    function fanfare() {
      if (!state.sound || !ctx) return;
      [659.25, 783.99, 987.77, 1318.51, 1567.98].forEach((f, i) =>
        tone(f, { dur: 0.42, type: "triangle", vol: 0.075, when: i * 0.085 }),
      );
    }
    function wake() {
      if (!state.sound || !ctx) return;
      tone(587.33, { dur: 0.16, type: "sine", vol: 0.06 });
      tone(783.99, { dur: 0.22, type: "sine", vol: 0.06, when: 0.12 });
    }
    function click() {
      if (!state.sound || !ctx) return;
      tone(880, { dur: 0.07, type: "sine", vol: 0.04 });
    }
    function setSfx(on) {
      if (!ensure()) return;
      if (ctx.state === "suspended") ctx.resume();
      sfxBus.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.03);
    }
    function setMusic(on) {
      if (!ensure()) return;
      if (ctx.state === "suspended") ctx.resume();
      musicBus.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.05);
      if (on && ctx.state === "running") startMusic();
      else stopMusic();
    }
    function schedule() {
      if (!ctx || !musicTimer) return;
      while (musicNext < ctx.currentTime + 0.5) {
        const bar = (musicStep >> 3) & 3;
        const chord = BARS[bar];
        const when = Math.max(0, musicNext - ctx.currentTime);
        tone(chord[PATTERN[musicStep & 7]], {
          dur: 0.55,
          type: "triangle",
          vol: 0.045,
          when,
          bus: musicBus,
        });
        if ((musicStep & 7) === 0) {
          tone(chord[0] / 2, {
            dur: 1.7,
            type: "sine",
            vol: 0.04,
            when,
            bus: musicBus,
          });
        }
        musicStep = (musicStep + 1) % 32;
        musicNext += 0.36;
      }
    }
    function startMusic() {
      if (!ctx || ctx.state !== "running" || musicTimer || !state.music) return;
      musicNext = ctx.currentTime + 0.08;
      musicStep = 0;
      musicTimer = setInterval(schedule, 120);
      schedule();
    }
    function stopMusic() {
      clearInterval(musicTimer);
      musicTimer = 0;
    }
    return {
      unlock,
      petSfx,
      comboUp,
      feed,
      levelUp,
      fanfare,
      wake,
      click,
      setSfx,
      setMusic,
      startMusic,
      stopMusic,
    };
  })();

  document.addEventListener(
    "pointerdown",
    function firstTouch() {
      Sound.unlock();
      document.removeEventListener("pointerdown", firstTouch);
    },
    { once: true, capture: true },
  );
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) Sound.stopMusic();
    else if (state.music) {
      Sound.unlock();
      Sound.startMusic();
    }
  });

  /* ---------- シーン（ひる／よる） ---------- */
  let sceneNight = false,
    sceneLocked = false;
  function autoNight() {
    const h = new Date().getHours();
    return h >= 19 || h < 6;
  }
  function setScene(night) {
    sceneNight = night;
    stage.classList.toggle("night", night);
    document.body.classList.toggle("night", night);
    sceneBtn.textContent = night ? "☀️" : "🌙";
    sceneBtn.setAttribute(
      "aria-label",
      night ? "ひるの景色にする" : "よるの景色にする",
    );
    sceneBtn.title = night ? "ひるの景色にする" : "よるの景色にする";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", night ? "#232540" : "#ffe3ec");
  }
  setScene(autoNight());
  setInterval(() => {
    if (!sceneLocked) setScene(autoNight());
  }, 60000);
  sceneBtn.addEventListener("click", () => {
    sceneLocked = true;
    setScene(!sceneNight);
    Sound.unlock();
    Sound.click();
  });

  /* ---------- パーティクル ---------- */
  let pw = 0,
    ph = 0,
    dpr = 1,
    parts = [],
    raf = 0,
    lastFrame = 0;
  function resizeFx() {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    pw = r.width;
    ph = r.height;
    fxCanvas.width = Math.round(pw * dpr);
    fxCanvas.height = Math.round(ph * dpr);
    fxc.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  if (window.ResizeObserver) new ResizeObserver(resizeFx).observe(stage);
  window.addEventListener("resize", resizeFx);
  resizeFx();

  function heartPath(c, s) {
    c.beginPath();
    c.moveTo(0, s * 0.72);
    c.bezierCurveTo(
      -s * 0.3,
      s * 0.42,
      -s * 0.95,
      s * 0.06,
      -s * 0.7,
      -s * 0.38,
    );
    c.bezierCurveTo(-s * 0.52, -s * 0.74, -s * 0.12, -s * 0.62, 0, -s * 0.28);
    c.bezierCurveTo(
      s * 0.12,
      -s * 0.62,
      s * 0.52,
      -s * 0.74,
      s * 0.7,
      -s * 0.38,
    );
    c.bezierCurveTo(s * 0.95, s * 0.06, s * 0.3, s * 0.42, 0, s * 0.72);
    c.closePath();
  }
  function starPath(c, s) {
    c.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2,
        b = a + Math.PI / 4;
      const ox = Math.cos(a) * s,
        oy = Math.sin(a) * s;
      const ix = Math.cos(b) * s * 0.28,
        iy = Math.sin(b) * s * 0.28;
      if (i === 0) c.moveTo(ox, oy);
      else c.lineTo(ox, oy);
      c.lineTo(ix, iy);
    }
    c.closePath();
  }
  function spawn(p) {
    if (parts.length > 220) return;
    parts.push(
      Object.assign(
        {
          t: 0,
          life: 1,
          a: 1,
          size: 8,
          rot: 0,
          vr: 0,
          vx: 0,
          vy: 0,
          g: 0.05,
          shape: "heart",
          color: "#ff8fb0",
          text: "",
        },
        p,
      ),
    );
    if (!raf) {
      lastFrame = performance.now();
      raf = requestAnimationFrame(frame);
    }
  }
  function frame(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000) || 0.016;
    lastFrame = now;
    fxc.clearRect(0, 0, pw, ph);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.t += dt;
      if (p.t >= p.life) {
        parts.splice(i, 1);
        continue;
      }
      p.vy += p.g * dt * 60;
      p.vx *= Math.pow(0.985, dt * 60);
      p.x += p.vx * dt * 60;
      p.y += p.vy * dt * 60;
      p.rot += p.vr * dt * 60;
      const k = p.t / p.life;
      let a = k < 0.12 ? k / 0.12 : 1;
      if (k > 0.62) a *= 1 - (k - 0.62) / 0.38;
      a *= p.a;
      fxc.save();
      fxc.translate(p.x, p.y);
      fxc.rotate(p.rot);
      fxc.globalAlpha = Math.max(0, a);
      fxc.fillStyle = p.color;
      if (p.shape === "heart") {
        heartPath(fxc, p.size);
        fxc.fill();
      } else if (p.shape === "star") {
        starPath(fxc, p.size);
        fxc.fill();
      } else if (p.shape === "petal") {
        fxc.beginPath();
        fxc.ellipse(0, 0, p.size * 0.5, p.size, 0, 0, Math.PI * 2);
        fxc.fill();
      } else if (p.shape === "dot") {
        fxc.beginPath();
        fxc.arc(0, 0, p.size * 0.34, 0, Math.PI * 2);
        fxc.fill();
      } else {
        fxc.font =
          "900 " +
          Math.round(p.size * 1.2) +
          'px "Zen Maru Gothic",system-ui,sans-serif';
        fxc.textAlign = "center";
        fxc.textBaseline = "middle";
        fxc.fillText(p.text, 0, 0);
      }
      fxc.restore();
    }
    if (parts.length) raf = requestAnimationFrame(frame);
    else {
      raf = 0;
      fxc.clearRect(0, 0, pw, ph);
    }
  }

  const HEART_COLORS = [
    "#ff8fb0",
    "#ff9fbb",
    "#ffb7c9",
    "#ff6f9c",
    "#ffa6c1",
    "#ffe3ee",
  ];
  const STAR_COLORS = [
    "#ffd166",
    "#fff1a8",
    "#9fd8ff",
    "#c5a3ff",
    "#ffb7c9",
    "#fff",
  ];
  function heartBurst(x, y, n, power) {
    n = n || 6;
    power = power || 1;
    for (let i = 0; i < n; i++) {
      spawn({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 3.6 * power,
        vy: (-1.2 - Math.random() * 2.6) * power,
        g: 0.08,
        life: 0.8 + Math.random() * 0.55,
        size: 4.5 + Math.random() * 5,
        rot: (Math.random() - 0.5) * 0.8,
        vr: (Math.random() - 0.5) * 0.2,
        color: pick(HEART_COLORS),
        shape: "heart",
        a: 0.9,
      });
    }
    const m = Math.max(1, Math.round(n * 0.55));
    for (let i = 0; i < m; i++) {
      spawn({
        x: x + (Math.random() - 0.5) * 30,
        y: y + (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 4.2 * power,
        vy: (-1.8 - Math.random() * 2.2) * power,
        g: 0.05,
        life: 0.65 + Math.random() * 0.45,
        size: 3.5 + Math.random() * 4,
        rot: Math.random() * 3,
        vr: (Math.random() - 0.5) * 0.3,
        color: pick(STAR_COLORS),
        shape: "star",
        a: 0.9,
      });
    }
  }
  function specialBurst(x, y) {
    for (let i = 0; i < 26; i++) {
      const a = Math.random() * Math.PI * 2,
        sp = 2 + Math.random() * 5;
      spawn({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 1.4,
        g: 0.06,
        life: 1 + Math.random() * 0.9,
        size: 5 + Math.random() * 8,
        rot: Math.random() * 3,
        vr: (Math.random() - 0.5) * 0.3,
        color: pick(HEART_COLORS),
        shape: Math.random() < 0.55 ? "heart" : "star",
      });
    }
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2,
        sp = 1 + Math.random() * 3;
      spawn({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.8,
        g: 0.02,
        life: 1.4 + Math.random(),
        size: 6 + Math.random() * 7,
        rot: Math.random() * 3,
        vr: (Math.random() - 0.5) * 0.25,
        color: pick(STAR_COLORS),
        shape: "petal",
      });
    }
  }
  function crumbBurst(x, y) {
    for (let i = 0; i < 9; i++) {
      spawn({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 4,
        vy: -1.5 - Math.random() * 2,
        g: 0.16,
        life: 0.6 + Math.random() * 0.4,
        size: 7 + Math.random() * 5,
        rot: Math.random() * 3,
        vr: (Math.random() - 0.5) * 0.4,
        color: pick(["#c98a4b", "#e0a469", "#8a5a3a"]),
        shape: "dot",
      });
    }
  }
  function zzzPuff() {
    const c = hamsterCenter();
    spawn({
      x: c.x + 42,
      y: c.y - 34,
      vx: 0.25,
      vy: -0.55,
      g: 0,
      life: 2.1,
      size: 12 + Math.random() * 4,
      rot: -0.15,
      color: "rgba(167,190,235,.95)",
      shape: "text",
      text: "z",
      a: 0.9,
    });
  }

  /* ---------- 状態 ---------- */
  let mood = 40,
    combo = 0,
    lastPetAt = 0,
    lastSpecialAt = 0;
  let lastActivity = Date.now(),
    sleeping = false;
  let dragging = false,
    lastX = 0,
    lastY = 0,
    travel = 0,
    lastTrigger = 0;
  let lastSay = 0;

  function moodState() {
    if (mood >= 100) return "max";
    if (mood >= 60) return "happy";
    if (mood >= 25) return "normal";
    return "sad";
  }
  function moodText() {
    const s = moodState();
    return s === "max"
      ? "しあわせMAX！"
      : s === "happy"
        ? "ごきげん"
        : s === "normal"
          ? "ふつう"
          : "さびしい…";
  }
  function updateUI() {
    const m = Math.round(mood),
      st = moodState();
    moodNum.textContent = m;
    moodFill.style.width = m + "%";
    moodBar.setAttribute("aria-valuenow", m);
    moodTxt.textContent = moodText();
    moodCard.setAttribute("data-mood", st);
    ham.setAttribute("data-mood", st);
    rTotal.textContent = state.total.toLocaleString();
    rCombo.textContent = state.maxCombo.toLocaleString();
    rMood.textContent = Math.round(state.maxMood) + "%";
  }
  function updateBondUI() {
    const b = bondInfo();
    bondChip.textContent = "💞 Lv." + b.lv;
    bondChip.title = b.next
      ? "なかよし Lv." +
        b.lv +
        "／つぎまで あと " +
        (b.next - state.total) +
        "回"
      : "なかよし Lv." + b.lv + "／MAX！";
    bondChip.setAttribute("aria-label", bondChip.title + "。記録を見る");
  }
  let lastComboDrawn = -1;
  function updateComboUI(bump) {
    comboNum.textContent = "×" + combo;
    comboCard.classList.toggle("on", combo >= 2);
    comboCard.classList.toggle("hot", combo >= 10);
    comboCard.classList.toggle("max", combo >= 30);
    if (combo !== lastComboDrawn) {
      lastComboDrawn = combo;
      comboBar.classList.remove("run");
      void comboBar.offsetWidth;
      if (combo > 0) comboBar.classList.add("run");
    }
    if (bump) {
      comboCard.classList.remove("bump");
      void comboCard.offsetWidth;
      comboCard.classList.add("bump");
    }
  }
  function updateFeedUI() {
    const left = Math.max(0, FEED_CD - (Date.now() - state.lastFeed));
    if (left > 0) {
      feedBtn.setAttribute("aria-disabled", "true");
      bowl.setAttribute("aria-disabled", "true");
      bowl.classList.add("cooling");
      feedCool.hidden = false;
      feedCool.textContent = Math.ceil(left / 1000) + "s";
    } else {
      feedBtn.removeAttribute("aria-disabled");
      bowl.removeAttribute("aria-disabled");
      bowl.classList.remove("cooling");
      feedCool.hidden = true;
    }
  }
  function refreshAll() {
    updateUI();
    updateBondUI();
    updateComboUI(false);
    updateFeedUI();
  }

  function restart(el, cls, ms) {
    if (!el._timers) el._timers = {};
    clearTimeout(el._timers[cls]);
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    el._timers[cls] = setTimeout(() => el.classList.remove(cls), ms);
  }
  function say(text, force) {
    const now = Date.now();
    if (!force && now - lastSay < 2400) return;
    lastSay = now;
    sayEl.textContent = text;
    sayEl.classList.remove("on");
    void sayEl.offsetWidth;
    sayEl.classList.add("on");
  }
  function hamsterCenter() {
    const s = stage.getBoundingClientRect(),
      r = hamster.getBoundingClientRect();
    return {
      x: r.left - s.left + r.width / 2,
      y: r.top - s.top + r.height * 0.42,
    };
  }
  function hideHint() {
    hint.classList.add("hide");
  }

  const LINES = {
    sad: ["なでてほしいな…", "さびしいよ…", "ぎゅ～ってして"],
    normal: ["きもちいい～", "もっとなでて！", "えへへ♪", "そこがいいの"],
    happy: ["きゅ～ん♡", "ふわふわ～", "だいすき！", "しあわせ～"],
    max: ["しあわせMAX！", "さいこう～♡", "ずっとなでてて！"],
  };
  const SAD_IDLE = ["なでてほしいな…", "さびしいよ…", "きてよ～"];
  const FEED_LINES = [
    "もぐもぐ…",
    "おいしい！",
    "ごちそうさま♡",
    "ひまわりの種 だいすき！",
  ];
  const WAKE_LINES = ["おはよう！", "ふわぁ…おきたよ", "あ、なでてくれたの？"];

  /* ---------- トースト ---------- */
  const toastQ = [];
  let toastBusy = false;
  function toast(icon, title, sub) {
    toastQ.push({ icon, title, sub });
    nextToast();
  }
  function nextToast() {
    if (toastBusy) return;
    const t = toastQ.shift();
    if (!t) return;
    toastBusy = true;
    const el = document.createElement("div");
    el.className = "toast";
    const ic = document.createElement("span");
    ic.className = "ti";
    ic.textContent = t.icon;
    const tx = document.createElement("div");
    const b = document.createElement("b");
    b.textContent = t.title;
    const sm = document.createElement("small");
    sm.textContent = t.sub;
    tx.append(b, sm);
    el.append(ic, tx);
    toastsEl.append(el);
    requestAnimationFrame(() => el.classList.add("show"));
    setTimeout(() => {
      el.classList.remove("show");
      setTimeout(() => {
        el.remove();
        toastBusy = false;
        nextToast();
      }, 330);
    }, 2700);
  }
  function announce(text) {
    liveEl.textContent = "";
    setTimeout(() => {
      liveEl.textContent = text;
    }, 30);
  }

  /* ---------- 実績・きせかえ ---------- */
  function unlockAch(id, silent) {
    if (state.ach[id]) return;
    const a = ACH.find((x) => x.id === id);
    if (!a) return;
    state.ach[id] = 1;
    if (!silent) {
      toast(a.icon, "実績クリア！", a.name);
      announce("実績クリア。" + a.name);
      Sound.fanfare();
    }
    saveSoon();
  }
  function checkAch(silent) {
    const cur = {
      total: state.total,
      combo: state.maxCombo,
      mood: state.maxMood,
      feeds: state.feeds,
    };
    ACH.forEach((a) => {
      if (a.stat && cur[a.stat] >= a.goal) unlockAch(a.id, silent);
    });
  }
  function applyAcc() {
    ham.setAttribute(
      "data-acc",
      ACCS.some((a) => a.id === state.acc) ? state.acc : "none",
    );
  }
  function applyKind() {
    const k = KINDS.find((x) => x.id === state.kind) || KINDS[0];
    state.kind = k.id;
    ham.setAttribute("data-kind", k.id);
    ham.style.setProperty("--ham-scale", String(k.scale));
  }
  function checkBond(silent) {
    const lv = bondLevel();
    if (lv <= state.bondSeen) return;
    state.bondSeen = lv;
    const acc = ACCS.find((a) => a.lv === lv);
    if (acc) {
      if (!silent) {
        toast(
          acc.icon,
          "なかよし Lv." + lv,
          acc.name + "が きせかえに ふえたよ",
        );
        announce(
          "なかよしレベル" + lv + "。 " + acc.name + "が きせかえに ふえたよ",
        );
        Sound.levelUp();
      }
      dressBtn.classList.add("has-new");
      setTimeout(() => dressBtn.classList.remove("has-new"), 2600);
    }
    updateBondUI();
    if (wardrobeOpen) renderAcc();
    saveSoon();
  }
  let wardrobeOpen = false;
  function renderAcc() {
    const lv = bondLevel();
    accRow.innerHTML = ACCS.map((a) => {
      const unlocked = a.lv <= lv;
      const sel = state.acc === a.id;
      return (
        '<button type="button" class="acc-item' +
        (sel ? " selected" : "") +
        (unlocked ? "" : " locked") +
        '" data-acc="' +
        a.id +
        '" aria-pressed="' +
        sel +
        '"' +
        (unlocked ? "" : ' aria-disabled="true"') +
        ' title="' +
        a.name +
        (unlocked ? "" : "（Lv." + a.lv + "で もらえる）") +
        '">' +
        '<span class="emoji" aria-hidden="true">' +
        a.icon +
        "</span>" +
        '<span class="nm">' +
        a.name +
        "</span>" +
        (unlocked ? "" : '<span class="req">Lv.' + a.lv + "</span>") +
        "</button>"
      );
    }).join("");
  }
  function setWardrobe(open) {
    wardrobeOpen = open;
    wardrobe.hidden = !open;
    app.classList.toggle("wardrobe-open", open);
    dressBtn.setAttribute("aria-expanded", String(open));
    if (open) renderAcc();
  }
  accRow.addEventListener("click", (e) => {
    const btn = e.target.closest(".acc-item");
    if (!btn) return;
    const a = ACCS.find((x) => x.id === btn.getAttribute("data-acc"));
    if (!a) return;
    if (a.lv > bondLevel()) {
      say("Lv." + a.lv + "で もらえるよ", true);
      toast("🎁", "もうすこし！", "なかよし Lv." + a.lv + "で もらえるよ");
      Sound.click();
      return;
    }
    state.acc = a.id;
    applyAcc();
    save();
    renderAcc();
    Sound.click();
    say(
      a.id === "none" ? "きほんの すがたに もどしたよ" : a.name + "を つけたよ",
      true,
    );
  });
  dressBtn.addEventListener("click", () => {
    setWardrobe(!wardrobeOpen);
    Sound.click();
    if (wardrobeOpen) say("すきな きせかえを えらんでね", true);
  });
  accClose.addEventListener("click", () => setWardrobe(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && wardrobeOpen) setWardrobe(false);
  });

  /* ---------- パネル ---------- */
  function achRemain(a) {
    if (!a.stat) return 0;
    const cur =
      a.stat === "total"
        ? state.total
        : a.stat === "combo"
          ? state.maxCombo
          : a.stat === "mood"
            ? state.maxMood
            : state.feeds;
    return Math.max(0, Math.ceil(a.goal - cur));
  }
  function renderPanel() {
    $("#pTotal").textContent = state.total.toLocaleString();
    $("#pCombo").textContent = state.maxCombo.toLocaleString();
    $("#pMood").textContent = Math.round(state.maxMood) + "%";
    $("#pFeeds").textContent = state.feeds.toLocaleString();
    $("#pDays").textContent = state.daysPlayed.toLocaleString();
    const b = bondInfo();
    $("#pBond").textContent = "Lv." + b.lv;
    $("#pBondBar").style.width =
      (b.next ? Math.round((b.cur / b.need) * 100) : 100) + "%";
    $("#pBondNext").textContent = b.next
      ? "つぎまで あと " + (b.next - state.total) + "回"
      : "MAX！";
    achCount.textContent =
      ACH.filter((a) => state.ach[a.id]).length + " / " + ACH.length;
    const curKind = KINDS.find((k) => k.id === state.kind) || KINDS[0];
    kindNow.textContent = curKind.full || curKind.name;
    kindRow.innerHTML = KINDS.map(
      (k) =>
        '<button type="button" class="acc-item kind-item' +
        (state.kind === k.id ? " selected" : "") +
        '" data-kind="' +
        k.id +
        '" aria-pressed="' +
        (state.kind === k.id) +
        '">' +
        '<span class="emoji" aria-hidden="true">' +
        k.icon +
        "</span>" +
        '<span class="nm">' +
        k.name +
        "</span>" +
        "</button>",
    ).join("");
    achList.innerHTML = ACH.map((a) => {
      const done = !!state.ach[a.id];
      let ok = "—",
        okCls = "ok";
      if (done) ok = "✓";
      else if (a.stat) {
        ok =
          "あと" +
          achRemain(a) +
          (a.stat === "combo" ? "" : a.stat === "mood" ? "%" : "回");
        okCls += " prog";
      }
      return (
        '<li class="' +
        (done ? "done" : "") +
        '">' +
        '<span class="ai material-icons-round" aria-hidden="true">' +
        a.mi +
        "</span>" +
        '<span class="at"><b>' +
        a.name +
        "</b><small>" +
        a.desc +
        "</small></span>" +
        '<span class="' +
        okCls +
        '" aria-label="' +
        (done ? "達成" : "未達成") +
        '">' +
        ok +
        "</span>" +
        "</li>"
      );
    }).join("");
  }
  function openPanel() {
    renderPanel();
    Sound.click();
    if (typeof dlg.showModal === "function") {
      if (!dlg.open) dlg.showModal();
    } else dlg.setAttribute("open", "");
  }
  $("#openPanel").addEventListener("click", openPanel);
  bondChip.addEventListener("click", openPanel);
  kindRow.addEventListener("click", (e) => {
    const btn = e.target.closest(".kind-item");
    if (!btn) return;
    const id = btn.getAttribute("data-kind");
    const k = KINDS.find((x) => x.id === id);
    if (!k || state.kind === id) return;
    state.kind = id;
    applyKind();
    save();
    renderPanel();
    Sound.click();
    say(k.name + "に きがえたよ", true);
  });
  $("#dlgClose").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => {
    const r = dlg.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      dlg.close();
  });

  let resetArmed = false,
    resetTimer = 0;
  resetBtn.addEventListener("click", () => {
    if (!resetArmed) {
      resetArmed = true;
      resetBtn.classList.add("armed");
      resetBtn.textContent = "もういちど押すと リセット";
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        resetArmed = false;
        resetBtn.classList.remove("armed");
        resetBtn.textContent = "きろくをリセット";
      }, 3200);
      return;
    }
    clearTimeout(resetTimer);
    state.total = 0;
    state.maxCombo = 0;
    state.maxMood = 0;
    state.feeds = 0;
    state.ach = {};
    state.bondSeen = 1;
    state.acc = "none";
    state.kind = "golden";
    state.lastFeed = 0;
    state.daysPlayed = 1;
    state.lastDate = todayStr();
    mood = 40;
    combo = 0;
    lastComboDrawn = -1;
    if (mood > state.maxMood) state.maxMood = mood;
    sleeping = false;
    stage.classList.remove("sleeping");
    clearInterval(zzzTimer);
    zzzTimer = 0;
    applyAcc();
    applyKind();
    setWardrobe(false);
    refreshAll();
    save();
    renderPanel();
    resetArmed = false;
    resetBtn.classList.remove("armed");
    resetBtn.textContent = "きろくをリセット";
    toast("🧹", "リセット", "きろくを さいしょに もどしたよ");
  });

  /* ---------- なでなで ---------- */
  function petAt(x, y) {
    const now = Date.now();
    if (sleeping) wake();
    combo = now - lastPetAt < COMBO_WINDOW ? combo + 1 : 1;
    lastPetAt = now;
    lastActivity = now;
    const prev = mood;

    state.total++;
    if (combo > state.maxCombo) state.maxCombo = combo;
    mood = Math.min(100, mood + 1.65 + Math.min(combo, 25) * 0.055);
    if (mood > state.maxMood) state.maxMood = mood;

    heartBurst(x, y, 2 + Math.min(4, combo >> 3), 1);
    restart(react, "squish", 430);
    restart(ham, "bliss", 700);
    if (Math.random() < 0.3) restart(jumper, "hop", 500);
    if (Math.random() < 0.14) restart(ham, "ears", 650);
    if (combo && combo % 5 === 0) restart(jumper, "hop", 500);
    if (combo && combo % 10 === 0) {
      Sound.comboUp(combo);
      say("COMBO ×" + combo + "！", true);
      const c = hamsterCenter();
      heartBurst(c.x, c.y, 10, 1.15);
    }
    Sound.petSfx(combo);
    if (
      navigator.vibrate &&
      navigator.userActivation &&
      navigator.userActivation.isActive &&
      combo % 3 === 0
    ) {
      try {
        navigator.vibrate(8);
      } catch (e) {}
    }

    if (mood >= 100 && (prev < 100 || now - lastSpecialAt > 7500)) special(now);
    else if (Math.random() < 0.18) say(pick(LINES[moodState()]));

    hideHint();
    if (sceneNight) unlockAch("nightPet");
    checkAch(false);
    checkBond(false);
    updateUI();
    updateComboUI(true);
    updateBondUI();
    updateFeedUI();
    saveSoon();
  }
  function special(now) {
    lastSpecialAt = now;
    restart(jumper, "jump", 900);
    restart(ham, "ears", 700);
    restart(ham, "bliss", 950);
    restart(react, "squish", 430);
    say("しあわせMAX！", true);
    const c = hamsterCenter();
    specialBurst(c.x, c.y);
    Sound.fanfare();
    hideHint();
  }

  function feed() {
    const now = Date.now();
    if (now - state.lastFeed < FEED_CD) {
      say("まだ おなか いっぱい…", true);
      return;
    }
    if (sleeping) wake();
    state.lastFeed = now;
    state.feeds++;
    lastActivity = now;
    const prev = mood;
    mood = Math.min(100, mood + 16);
    if (mood > state.maxMood) state.maxMood = mood;

    const c = hamsterCenter();
    crumbBurst(c.x, c.y + 14);
    if (Math.random() < 0.7) heartBurst(c.x, c.y, 3, 0.85);
    restart(react, "munch", 680);
    restart(ham, "bliss", 800);
    say(pick(FEED_LINES), true);
    Sound.feed();

    if (mood >= 100 && prev < 100) special(now);
    checkAch(false);
    checkBond(false);
    updateUI();
    updateBondUI();
    updateFeedUI();
    updateComboUI(false);
    save();
  }
  feedBtn.addEventListener("click", feed);
  bowl.addEventListener("click", feed);

  /* ---------- ねむる・おきる ---------- */
  let zzzTimer = 0;
  function sleep() {
    if (sleeping) return;
    sleeping = true;
    stage.classList.add("sleeping");
    say("すやすや…", true);
    if (!zzzTimer) {
      zzzTimer = setInterval(() => {
        if (sleeping) zzzPuff();
      }, 1900);
    }
  }
  function wake() {
    if (!sleeping) return;
    sleeping = false;
    stage.classList.remove("sleeping");
    clearInterval(zzzTimer);
    zzzTimer = 0;
    lastPetAt = Date.now();
    lastActivity = Date.now();
    say(pick(WAKE_LINES), true);
    Sound.wake();
    const c = hamsterCenter();
    heartBurst(c.x, c.y, 6, 1);
    unlockAch("wake");
  }

  /* ---------- 入力 ---------- */
  function insideHamster(x, y) {
    const r = hamster.getBoundingClientRect(),
      m = 24;
    return (
      x >= r.left - m && x <= r.right + m && y >= r.top - m && y <= r.bottom + m
    );
  }
  function localPoint(e) {
    const s = stage.getBoundingClientRect();
    return { x: e.clientX - s.left, y: e.clientY - s.top };
  }
  hamster.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    Sound.unlock();
    const p = localPoint(e);
    lastActivity = Date.now();
    dragging = true;
    try {
      hamster.setPointerCapture(e.pointerId);
    } catch (_) {}
    lastX = e.clientX;
    lastY = e.clientY;
    travel = 0;
    lastTrigger = 0;
    petAt(p.x, p.y);
  });
  hamster.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    travel += Math.hypot(e.clientX - lastX, e.clientY - lastY);
    lastX = e.clientX;
    lastY = e.clientY;
    const now = Date.now();
    if (
      travel >= 22 &&
      now - lastTrigger >= 55 &&
      insideHamster(e.clientX, e.clientY)
    ) {
      travel = 0;
      lastTrigger = now;
      lastActivity = now;
      const p = localPoint(e);
      petAt(p.x, p.y);
    }
  });
  function endDrag() {
    dragging = false;
  }
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("#hamster,button")) return;
    const r = hamster.getBoundingClientRect(),
      m = 68;
    if (
      e.clientX >= r.left - m &&
      e.clientX <= r.right + m &&
      e.clientY >= r.top - m &&
      e.clientY <= r.bottom + m
    ) {
      Sound.unlock();
      const p = localPoint(e);
      lastActivity = Date.now();
      petAt(p.x, p.y);
    }
  });
  hamster.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") {
      e.preventDefault();
      Sound.unlock();
      const r = hamster.getBoundingClientRect(),
        s = stage.getBoundingClientRect();
      petAt(r.left - s.left + r.width / 2, r.top - s.top + r.height * 0.42);
    }
  });
  stage.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" && !dragging) return;
    const r = hamster.getBoundingClientRect();
    if (!r.width) return;
    const cx = r.left + r.width / 2,
      cy = r.top + r.height * 0.35;
    const lx = clamp((e.clientX - cx) / (r.width * 0.8), -1, 1);
    const ly = clamp((e.clientY - cy) / (r.height * 0.8), -1, 1);
    ham.style.setProperty("--lx", (lx * 2.6).toFixed(2));
    ham.style.setProperty("--ly", (ly * 2).toFixed(2));
  });
  stage.addEventListener("pointerleave", () => {
    ham.style.setProperty("--lx", "0");
    ham.style.setProperty("--ly", "0");
  });
  hamster.addEventListener("contextmenu", (e) => e.preventDefault());

  /* ---------- サウンド UI ---------- */
  function syncSoundUI() {
    sfxBtn.setAttribute("aria-pressed", String(state.sound));
    sfxBtn.textContent = state.sound ? "🔔" : "🔕";
    sfxBtn.setAttribute(
      "aria-label",
      state.sound ? "効果音オン" : "効果音オフ",
    );
    sfxBtn.title =
      "効果音のオン／オフ（いま " + (state.sound ? "オン" : "オフ") + "）";
    bgmBtn.setAttribute("aria-pressed", String(state.music));
    bgmBtn.textContent = state.music ? "🎶" : "🎵";
    bgmBtn.setAttribute("aria-label", state.music ? "BGMオン" : "BGMオフ");
    bgmBtn.title =
      "BGMのオン／オフ（いま " + (state.music ? "オン" : "オフ") + "）";
  }
  sfxBtn.addEventListener("click", () => {
    state.sound = !state.sound;
    Sound.unlock();
    Sound.setSfx(state.sound);
    if (state.sound) Sound.click();
    syncSoundUI();
    save();
  });
  bgmBtn.addEventListener("click", () => {
    state.music = !state.music;
    Sound.unlock();
    Sound.setMusic(state.music);
    syncSoundUI();
    save();
  });

  /* ---------- ループ ---------- */
  function blinkLoop() {
    if (!sleeping && !document.hidden) restart(ham, "blink", 150);
    setTimeout(blinkLoop, 2200 + Math.random() * 3200);
  }
  setTimeout(blinkLoop, 1600);

  function idleLoop() {
    if (!sleeping && !document.hidden && Date.now() - lastActivity > 6500) {
      if (Math.random() < 0.6) restart(ham, "ears", 650);
      else restart(react, "sway", 900);
      if (mood < 30 && Math.random() < 0.55) say(pick(SAD_IDLE));
    }
    setTimeout(idleLoop, 5200 + Math.random() * 4800);
  }
  setTimeout(idleLoop, 5000);

  let lastTick = Date.now(),
    tickAcc = 0;
  setInterval(() => {
    const now = Date.now();
    if (document.hidden) {
      lastTick = now;
      return;
    }
    const dt = Math.min(2, (now - lastTick) / 1000);
    lastTick = now;
    if (combo && now - lastPetAt > COMBO_WINDOW) {
      combo = 0;
      updateComboUI(false);
    }
    if (!sleeping && now - lastPetAt > 3500 && mood > 0) {
      mood = Math.max(0, mood - 0.55 * dt);
      tickAcc += dt;
      if (tickAcc > 0.45) {
        tickAcc = 0;
        updateUI();
      }
    }
    if (!sleeping && now - lastActivity > SLEEP_AFTER) sleep();
    updateFeedUI();
  }, 250);

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      lastTick = Date.now();
      refreshAll();
    }
  });
  window.addEventListener("resize", () => {
    refreshAll();
  });

  /* ---------- 初期化 ---------- */
  applyAcc();
  applyKind();
  checkAch(true);
  syncSoundUI();
  lastPetAt = Date.now();
  lastActivity = Date.now();
  if (state.maxMood < mood) {
    state.maxMood = mood;
    save();
  }
  refreshAll();
  if (state.total >= 5) hint.classList.add("hide");
  setTimeout(() => hint.classList.add("hide"), 16000);
})();

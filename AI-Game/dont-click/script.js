(function () {
  const urlParams = new URLSearchParams(window.location.search);

  let initialLang = "ja";
  try {
    const saved = localStorage.getItem("dontclick-lang");
    if (saved === "en" || saved === "ja") initialLang = saved;
  } catch (e) { }

  const paramLang = (urlParams.get("lang") || "").toLowerCase();
  if (paramLang === "en" || paramLang === "ja") initialLang = paramLang;

  window.DontClickConfig = {
    BASE_URL: "https://mono.hamusata.f5.si/AI-Game/dont-click/",
    SHARE_URL: "https://mono.hamusata.f5.si/AI-Game/dont-click/",
    lang: initialLang,
  };
})();
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const mem = {};
  const store = {
    get(k, d) {
      if (k in mem) return mem[k];
      try {
        const v = localStorage.getItem("dontclick." + k);
        if (v !== null) return JSON.parse(v);
      } catch (e) {}
      return d;
    },
    set(k, v) {
      mem[k] = v;
      try {
        localStorage.setItem("dontclick." + k, JSON.stringify(v));
      } catch (e) {}
    },
  };
  let settings = Object.assign(
    {
      sound: true,
      fx: true,
      reduce: false,
      lang:
        (navigator.language || "ja").toLowerCase().indexOf("ja") === 0
          ? "ja"
          : "en",
    },
    store.get("settings", {}),
  );
  const urlParams = new URLSearchParams(window.location.search);
  const paramLang = (urlParams.get("lang") || "").toLowerCase();
  if (paramLang === "en" || paramLang === "ja") settings.lang = paramLang;
  if (store.get("settings", null) === null) {
    try {
      settings.reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) {}
  }
  let best = store.get("best", 0);
  let sessionPlays = 0;

  const LABELS = [
    "CLICK",
    "DON'T CLICK",
    "PRESS ME",
    "CLICK HERE",
    "DO IT",
    "ONE CLICK",
    "PLEASE",
    "FREE",
    "100% SAFE",
  ];
  const L = {
    ja: {
      alias: "クリックするな。我慢しろ。",
      rule: "ボタンを押すな。耐えろ。\n押した瞬間にゲームオーバー。\nボタン以外はどこをタップしてもOK。",
      keys: "Space / Enter：開始　M：音のON/OFF",
      btnSettings: "設定",
      btnAchievements: "実績",
      btnOther: "その他",
      btnShareUrl: "共有URL",
      post: "Xで共有",
      copyIdle: "文章をコピー",
      copyOk: "コピーしました",
      copyNg: "手動でコピーしてください",
      shareUrlOk: "URLをコピーしました",
      shareUrlNg: "URLをコピーできませんでした",
      shareUrlOk: "URLをコピーしました",
      shareUrlNg: "URLをコピーできませんでした",
      setTitle: "設定",
      setHint:
        "演出OFF：画面の揺れ・点滅・偽ダイアログ・通知を止めます。\nモーション軽減：動く速度を半分にし、アニメーションを止めます。",
      achTitle: "実績",
      otherTitle: "その他",
      otherDesc: "このゲームについての情報です。",
      back: "戻る",
      sound: "音",
      fx: "演出",
      reduce: "モーション軽減",
      lang: "言語",
      on: "ON",
      off: "OFF",
      sep: "：",
      resetIdle: "記録をリセット",
      resetArm: "本当に？もう一度押すと削除",
      resetDone: "リセットしました",
      hiddenCount: (n, t) => "隠し実績　" + n + " / " + t,
      noRecord: "まだ記録がありません",
      bestLine: (t, r) => "BEST RECORD　" + t + "　（" + r + "）",
      killed: (l) => "押したボタン：「" + l + "」",
      rank: "称号：",
      noAch: "新しい実績はありません",
      unlock: "🏆 実績解除：",
      first: "ボタンを押さずに耐えろ",
      liar: "残り1秒です",
      share: (t, r) =>
        "DON'T CLICK -クリックするな。我慢しろ。-\n\n生存時間：" +
        t +
        "\n称号：" +
        r +
        "\n\nあなたは何秒耐えられる？\n\n#クリックするな #我慢しろ #DontClickHoldOn",

      ranks: [
        "指が勝手に動く人",
        "誘惑に弱い人",
        "ちょっと我慢できる人",
        "クリック耐性あり",
        "鋼のメンタル",
        "無の境地",
        "伝説の不動",
      ],
      base: [
        "押しても何も起こりません",
        "本当に押さないのですか？",
        "このボタンは安全です",
        "押すと特別なものが手に入ります",
        "ここまで来たのに押さないの？",
        "誰も見ていませんよ",
        "1回だけ…ね？",
        "指がうずうずしていませんか？",
        "今ならまだ間に合います",
        "押したほうが楽ですよ",
        "押さなくても誰も怒りません",
      ],
      late: [
        "みんなもう押しました",
        "本当は押したいくせに",
        "もう十分がんばりました",
        "休んでもいいんですよ",
        "次のボタンは本物です",
        "あなたは強い。だから押していい",
        "ほら、指が動いてる",
        "押さない理由、ありますか？",
        "信じてください。今回は本当に安全です",
      ],
      safe: [
        "そこは安全です",
        "いい子です",
        "その調子",
        "セーフ",
        "ボタンじゃない。えらい",
        "もっとタップしていいですよ",
        "リズムに乗ってる。止めないで",
        "もう一回。そこなら大丈夫",
      ],
      voidMsg: ["ボタンが消えました", "……", "何も、ありません", "静かですね"],
      toasts: [
        "⚠ WARNING：ボタンが接近しています",
        "🔔 通知：1件のクリックが保留中です",
        "⚠ 警告：指の震えを検出しました",
        "🎁 当選：今すぐ押して受け取る",
        "📩 新着：「押して」",
      ],
      dlgs: [
        {
          t: "⚠ ウイルスに感染しました",
          p: "今すぐ修復してください。",
          b: ["修復する", "閉じる"],
        },
        { t: "GAME OVER", p: "ゲームは終了しました。", b: ["RETRY", "OK"] },
        {
          t: "🎁 おめでとうございます！",
          p: "あなたは特別な訪問者に選ばれました。",
          b: ["受け取る", "×"],
        },
        { t: "ご確認", p: "本当に押さないのですか？", b: ["はい", "いいえ"] },
        {
          tag: "占い",
          t: "今日の運勢",
          p: "あなたは近いうちにボタンを押します。",
          x: true,
          pos: "bottom",
          b: ["信じる", "信じない"],
        },
        {
          t: "🍪 クッキーについて",
          p: "このサイトはクッキーを使用しています。",
          pos: "bottom",
          b: ["同意する", "拒否"],
        },
        { t: "アプリを評価しますか？", p: "★★★★★", b: ["評価する", "あとで"] },
        {
          t: "通知の送信を許可しますか？",
          p: "重要なお知らせをお届けします。",
          b: ["許可", "ブロック"],
        },
        {
          tag: "広告",
          t: "🎉 タイムセール開催中",
          p: "今だけ！特別セール",
          x: true,
          pos: "top",
          b: ["開く"],
        },
      ],
      adCd: (n) => "広告　あと" + n + "秒",
      achDesc: {
        t5: "5秒生存",
        t10: "10秒生存",
        t30: "30秒生存",
        t60: "60秒生存",
        t120: "120秒生存",
        t300: "300秒生存",
        void: "ボタンが1つもない状態で3秒生存",
        liar: "「残り1秒です」の表示後も5秒生存",
        addict: "連続で5回プレイ",
        owl: "深夜0〜4時に10秒生存",
        lucky: "初回プレイで15秒生存",
      },
    },
    en: {
      alias: "Don't click. Hold on.",
      rule: "Don't press the button. Hold on.\nPress it and it's game over.\nTapping anywhere else is fine.",
      keys: "Space / Enter: start   M: sound on/off",
      btnSettings: "Settings",
      btnAchievements: "Achievements",
      btnOther: "Other",
      btnShareUrl: "Share URL",
      post: "Share on X",
      copyIdle: "Copy text",
      copyOk: "Copied",
      copyNg: "Please copy it manually",
      shareUrlOk: "URL copied",
      shareUrlNg: "Could not copy URL",
      setTitle: "Settings",
      setHint:
        "Effects OFF: stops screen shake, flashes, fake dialogs and notifications.\nReduce motion: halves movement speed and stops animations.",
      achTitle: "Achievements",
      otherTitle: "Other",
      otherDesc: "Information about this game.",
      back: "Back",
      sound: "Sound",
      fx: "Effects",
      reduce: "Reduce motion",
      lang: "Language",
      on: "ON",
      off: "OFF",
      sep: ": ",
      resetIdle: "Reset records",
      resetArm: "Sure? Press again to delete",
      resetDone: "Records reset",
      hiddenCount: (n, t) => "Hidden achievements  " + n + " / " + t,
      noRecord: "No record yet",
      bestLine: (t, r) => "BEST RECORD  " + t + "  (" + r + ")",
      killed: (l) => 'You pressed: "' + l + '"',
      rank: "Rank: ",
      noAch: "No new achievements",
      unlock: "🏆 Achievement unlocked: ",
      first: "Don't press the button. Hold on.",
      liar: "One second left",
      share: (t, r) =>
        "DON'T CLICK -Hold on.-\n\nSurvived: " +
        t +
        "\nRank: " +
        r +
        "\n\nHow long can you last?\n\n#DontClickHoldOn #クリックするな #我慢しろ #DontClick #Resist",
      ranks: [
        "Finger has a mind of its own",
        "Easily tempted",
        "Some patience",
        "Click-resistant",
        "Mental steel",
        "Zen master",
        "Legendary stillness",
      ],
      base: [
        "Nothing happens if you press it",
        "Really not going to press?",
        "This button is safe",
        "Press it and get something special",
        "You came this far and won't press?",
        "Nobody is watching",
        "Just once... okay?",
        "Are your fingers itching?",
        "It's not too late",
        "Pressing is easier",
        "Nobody gets mad if you don't",
      ],
      late: [
        "Everyone already pressed it",
        "You really want to press it",
        "You've tried hard enough",
        "It's okay to rest",
        "The next button is the real one",
        "You're strong. So you may press",
        "Look, your finger is moving",
        "Any reason not to press?",
        "Trust me. This one is truly safe",
      ],
      safe: [
        "That spot is safe",
        "Good job",
        "Keep it up",
        "Safe",
        "Not the button. Nice.",
        "Feel free to tap more",
        "You've got rhythm. Don't stop",
        "One more. That's fine.",
      ],
      voidMsg: ["The buttons are gone", "...", "Nothing here", "So quiet"],
      toasts: [
        "⚠ WARNING: Button approaching",
        "🔔 1 click pending",
        "⚠ WARNING: Finger tremor detected",
        "🎁 You won: press now to claim",
        '📩 New: "Press me"',
      ],
      dlgs: [
        {
          t: "⚠ Virus detected",
          p: "Please repair immediately.",
          b: ["Repair", "Close"],
        },
        { t: "GAME OVER", p: "The game has ended.", b: ["RETRY", "OK"] },
        {
          t: "🎁 Congratulations!",
          p: "You were selected as a special visitor.",
          b: ["Claim", "×"],
        },
        { t: "Confirm", p: "Really not going to press?", b: ["Yes", "No"] },
        {
          tag: "Fortune",
          t: "Today's fortune",
          p: "You will press a button soon.",
          x: true,
          pos: "bottom",
          b: ["Believe", "Doubt"],
        },
        {
          t: "🍪 About cookies",
          p: "This site uses cookies.",
          pos: "bottom",
          b: ["Accept", "Decline"],
        },
        { t: "Rate this app?", p: "★★★★★", b: ["Rate", "Later"] },
        {
          t: "Allow notifications?",
          p: "We'll send you important updates.",
          b: ["Allow", "Block"],
        },
        {
          tag: "AD",
          t: "🎉 Flash sale is on",
          p: "Today only! Special sale",
          x: true,
          pos: "top",
          b: ["Open"],
        },
      ],
      adCd: (n) => "Ad · " + n + "s",
      achDesc: {
        t5: "Survive 5 seconds",
        t10: "Survive 10 seconds",
        t30: "Survive 30 seconds",
        t60: "Survive 60 seconds",
        t120: "Survive 120 seconds",
        t300: "Survive 300 seconds",
        void: "Survive 3 seconds with no buttons on screen",
        liar: 'Survive 5 seconds after "One second left" appears',
        addict: "Play 5 times in a row",
        owl: "Survive 10 seconds between midnight and 4 AM",
        lucky: "Survive 15 seconds on your very first play",
      },
    },
  };
  const tr = (k) => L[settings.lang][k];
  function titleFor(s) {
    const i =
      s < 5
        ? 0
        : s < 10
          ? 1
          : s < 30
            ? 2
            : s < 60
              ? 3
              : s < 120
                ? 4
                : s < 300
                  ? 5
                  : 6;
    return tr("ranks")[i];
  }
  function fmtDur(ms, dec) {
    dec = dec == null ? 2 : dec;
    const f = dec === 2 ? 10 : 1,
      n = Math.floor(Math.max(0, ms) / f),
      per = 1000 / f;
    const tot = Math.floor(n / per),
      frac = n % per;
    const h = Math.floor(tot / 3600),
      m = Math.floor((tot % 3600) / 60),
      sc = tot % 60;
    const fr = String(frac).padStart(dec, "0");
    const pad = (x) => String(x).padStart(2, "0");
    if (h > 0) return h + ":" + pad(m) + ":" + pad(sc) + "." + fr;
    return pad(m) + ":" + pad(sc) + "." + fr;
  }

  let ac = null;
  function audio() {
    try {
      if (!ac) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (C) ac = new C();
      }
      if (ac && ac.state === "suspended") ac.resume().catch(() => {});
    } catch (e) {}
    return ac;
  }
  function beep(f, d, type, vol, slide) {
    if (!settings.sound) return;
    const a = audio();
    if (!a) return;
    try {
      const o = a.createOscillator(),
        g = a.createGain(),
        n = a.currentTime;
      o.type = type || "sine";
      o.frequency.setValueAtTime(f, n);
      if (slide)
        o.frequency.exponentialRampToValueAtTime(
          Math.max(30, f + slide),
          n + d,
        );
      g.gain.setValueAtTime(vol || 0.07, n);
      g.gain.exponentialRampToValueAtTime(0.0001, n + d);
      o.connect(g);
      g.connect(a.destination);
      o.start(n);
      o.stop(n + d + 0.03);
    } catch (e) {}
  }

  const app = $("#app"),
    arena = $("#arena"),
    msgEl = $("#msg"),
    toasts = $("#toasts"),
    flashEl = $("#flash");
  const hTime = $("#hTime"),
    hLv = $("#hLv"),
    hBest = $("#hBest");
  let W = innerWidth,
    H = innerHeight,
    SI = { t: 0, r: 0, b: 0, l: 0 };
  const probe = document.createElement("div");
  probe.style.cssText =
    "position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)";
  document.body.appendChild(probe);
  function readSI() {
    try {
      const c = getComputedStyle(probe);
      SI = {
        t: parseFloat(c.paddingTop) || 0,
        r: parseFloat(c.paddingRight) || 0,
        b: parseFloat(c.paddingBottom) || 0,
        l: parseFloat(c.paddingLeft) || 0,
      };
    } catch (e) {}
  }
  function onResize() {
    W = innerWidth;
    H = innerHeight;
    readSI();
  }
  addEventListener("resize", onResize);
  addEventListener("orientationchange", () => setTimeout(onResize, 200));
  readSI();

  function applySettings() {
    document.body.classList.toggle("reduce", !!settings.reduce);
    const sp = tr("sep"),
      oo = (v) => (v ? tr("on") : tr("off"));
    $("#tSound").textContent = tr("sound") + sp + oo(settings.sound);
      $("#tReduce").textContent = tr("reduce") + sp + oo(settings.reduce);
    $("#tLang").textContent =
      tr("lang") + sp + (settings.lang === "ja" ? "日本語" : "English");
    settings.fx = true;
  store.set("settings", settings);
  }
  const fxScreen = () => settings.fx && !settings.reduce;

  let phase = "idle",
    G = null,
    retryReady = false,
    settingsFrom = "start";
  function showScreen(id) {
    for (const s of document.querySelectorAll(".screen"))
      s.classList.toggle("on", s.id === id);
  }

  function toast(html, cls, dur) {
    const d = document.createElement("div");
    d.className = "toast " + (cls || "");
    if (typeof html === "string") d.textContent = html;
    else d.appendChild(html);
    toasts.appendChild(d);
    setTimeout(() => d.remove(), dur || 2400);
    while (toasts.children.length > 3) toasts.firstChild.remove();
  }
  
  

  const levelAt = (t) =>
    t < 5
      ? 1
      : t < 10
        ? 2
        : t < 20
          ? 3
          : t < 30
            ? 4
            : 5 + Math.floor((t - 30) / 15);
  function speedAt(t) {
    if (t < 5) return 0;
    if (t < 10) return 12 + (t - 5) * 4;
    if (t < 20) return 40 + (t - 10) * 4;
    if (t < 30) return 90 + (t - 20) * 10;
    return 190 + Math.min(260, (t - 30) * 3);
  }
  function targetCount(t) {
    let n;
    if (t < 10) n = 1;
    else if (t < 20) n = 2 + Math.floor((t - 10) / 5);
    else if (t < 30) n = 4 + Math.floor((t - 20) / 5);
    else n = 5 + Math.min(4, Math.floor((t - 30) / 10));
    return Math.min(n, W < 600 ? 6 : 9);
  }
  const padFor = (lv) => (lv < 2 ? 0 : Math.min(28, 4 + lv * 4));
  const baseW = () => clamp(Math.min(W, H) * 0.42, 140, 260);

  function die(label) {
    if (phase !== "play" || !G) return;
    if (performance.now() - G.startReal < 250) return;
    phase = "over";
    const ms = G.t,
      sec = ms / 1000;
    const isBest = ms > best;
    if (isBest) {
      best = ms;
      store.set("best", best);
    }
    if (fxScreen()) {
      flashEl.style.background = "#ff3b4e";
      flashEl.classList.remove("go");
      void flashEl.offsetWidth;
      flashEl.classList.add("go");
    }
    beep(190, 0.55, "sawtooth", 0.12, -130);
    try {
      navigator.vibrate && navigator.vibrate(120);
    } catch (e) {}
    const run = G;
    setTimeout(() => showOver(run, ms, label, isBest), 550);
  }
  function bind(el, label) {
    const f = (e) => {
      e.preventDefault && e.preventDefault();
      e.stopPropagation();
      el.classList.add("hit");
      die(label());
    };
    el.addEventListener("pointerdown", f, { passive: false });
    el.addEventListener("click", f);
  }
  function effScale(b) {
    let s = b.sc;
    if (G.lv >= 5 && !settings.reduce)
      s *= 1 + 0.07 * Math.sin((G.t / 1000) * 4 + b.ph);
    return Math.min(
      s,
      Math.max(0.3, (W * 0.92) / b.w),
      Math.max(0.3, (H * 0.6) / b.h),
    );
  }
  function applyBtn(b) {
    const s = effScale(b),
      el = b.el;
    el.style.transform =
      "translate(" +
      b.x.toFixed(1) +
      "px," +
      b.y.toFixed(1) +
      "px) scale(" +
      s.toFixed(3) +
      ")";
    if (!b.ftype) {
      const h = Math.round(G.lv >= 2 ? (b.hue + (G.t / 1000) * 50) % 360 : 356);
      el.style.background = "hsl(" + h + " 88% 54%)";
      el.style.boxShadow = "0 0 30px hsl(" + h + " 90% 55% / .5)";
    }
  }
  function randPos(w, h) {
    return {
      x: rnd(8, Math.max(9, W - w - 8)),
      y: rnd(64, Math.max(65, H - h - 8)),
    };
  }
  function edgePos(w, h) {
    const side = Math.floor(Math.random() * 4);
    if (side === 0) return { x: rnd(8, Math.max(9, W - w - 8)), y: 58 };
    if (side === 1) return { x: rnd(8, Math.max(9, W - w - 8)), y: H - h - 6 };
    if (side === 2) return { x: 4, y: rnd(64, Math.max(65, H - h - 8)) };
    return { x: W - w - 4, y: rnd(64, Math.max(65, H - h - 8)) };
  }
  function popIn(el) {
    if (settings.reduce) return;
    el.classList.remove("pop");
    void el.offsetWidth;
    el.classList.add("pop");
  }
  function mkBtn(kind, pos, pop) {
    const bw = baseW();
    let w = bw,
      h = bw * 0.4,
      label,
      ftype = null;
    if (kind === "fake") ftype = pick(["x", "ok", "safe"]);
    if (ftype === "x") {
      w = h = Math.max(42, bw * 0.26);
      label = "×";
    } else if (ftype === "ok") {
      w = bw * 0.5;
      h = Math.max(40, bw * 0.2);
      label = "OK";
    } else if (ftype === "safe") {
      label = "100% SAFE";
    } else label = G.t < 5000 ? "DON'T CLICK" : pick(LABELS);
    const el = document.createElement("button");
    el.type = "button";
    el.tabIndex = -1;
    el.className = "gb" + (ftype ? " f-" + ftype : "");
    el.style.width = w + "px";
    el.style.height = h + "px";
    el.style.fontSize =
      h * (ftype === "x" ? 0.7 : ftype === "ok" ? 0.4 : 0.31) + "px";
    el.textContent = label;
    el.style.setProperty("--pad", padFor(G.lv) + "px");
    const b = {
      el,
      w,
      h,
      x: pos.x,
      y: pos.y,
      a: rnd(0, Math.PI * 2),
      sf: rnd(0.7, 1.3),
      hue: rnd(0, 360),
      label,
      ftype,
      sc: 1,
      scT: 1,
      scReset: 0,
      gone: false,
      goneUntil: 0,
      nextLabel: G.t + rnd(1200, 3000),
      ph: rnd(0, 6.28),
    };
    bind(el, () => b.label);
    arena.appendChild(el);
    G.buttons.push(b);
    applyBtn(b);
    if (pop) popIn(el);
    return b;
  }
  function hideBtn(b, until) {
    b.gone = true;
    b.goneUntil = until;
    b.el.style.visibility = "hidden";
    b.el.style.pointerEvents = "none";
  }
  function reappear(b) {
    b.gone = false;
    const p = randPos(b.w, b.h);
    b.x = p.x;
    b.y = p.y;
    b.sc = b.scT = 1;
    b.el.style.visibility = "visible";
    b.el.style.pointerEvents = "";
    popIn(b.el);
    applyBtn(b);
  }

  function showMsg(text, dur) {
    msgEl.textContent = text;
    msgEl.classList.add("on");
    msgEl.style.top = (G.lv >= 5 ? rnd(18, 86) : 78) + "%";
    if (text === tr("liar")) G.liarAt = G.t;
    G.msgUntil = G.t + (dur || 2200);
    if (G.lv >= 5 && fxScreen()) {
      msgEl.classList.remove("glitch");
      void msgEl.offsetWidth;
      msgEl.classList.add("glitch");
    }
    G.lastMsg = text;
  }
  function nextMessage(t) {
    let pool = tr("base").slice();
    if (t >= 10) pool.push(tr("liar"), tr("liar"));
    if (t >= 30) pool = pool.concat(tr("late"));
    pool = pool.filter((m) => m !== G.lastMsg);
    showMsg(pick(pool), clamp(2600 - t * 15, 1300, 2600));
    beep(300 + Math.random() * 120, 0.08, "sine", 0.025);
  }
  const msgInterval = (t) =>
    t < 10
      ? 3.2
      : t < 20
        ? 2.6
        : t < 30
          ? 2.1
          : Math.max(1.1, 1.7 - (t - 30) / 120);

  function showDlg() {
    const d = pick(tr("dlgs")),
      el = document.createElement("div");
    el.className =
      "dlg" + (d.pos ? " " + d.pos : "") + (d.rows || d.promo ? " wide" : "");
    const add = (tag, cls, txt) => {
      const n = document.createElement(tag);
      if (cls) n.className = cls;
      if (txt != null) n.textContent = txt;
      el.appendChild(n);
      return n;
    };
    if (d.brand) {
      const br = add("div", "brand" + (d.color ? " " + d.color : ""));
      const l = document.createElement("span");
      l.textContent = d.brand;
      br.appendChild(l);
      if (d.brandR) {
        const r = document.createElement("span");
        r.textContent = d.brandR;
        br.appendChild(r);
      }
    }
    if (d.tag) add("span", "adtag", d.tag);
    add("h4", null, d.t);
    if (d.promo) add("div", "promo", d.promo);
    if (d.p) add("p", null, d.p);
    if (d.rows) {
      const rs = add("div", "rows");
      for (const r of d.rows) {
        const x = document.createElement("div");
        const a1 = document.createElement("span"),
          a2 = document.createElement("span");
        a1.textContent = r[0];
        a2.textContent = r[1];
        x.appendChild(a1);
        x.appendChild(a2);
        rs.appendChild(x);
      }
    }
    if (d.note) add("div", "note", d.note);
    const cdEl = d.cd ? add("div", "cd", "") : null;
    const row = add("div", "row");
    d.b.forEach((lab, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.tabIndex = -1;
      b.textContent = lab;
      if (i === 0) b.className = "p";
      bind(b, () => lab);
      row.appendChild(b);
    });
    if (d.x) {
      const x = document.createElement("button");
      x.type = "button";
      x.tabIndex = -1;
      x.className = "dx";
      x.textContent = "×";
      bind(x, () => "×");
      el.appendChild(x);
    }
    arena.appendChild(el);
    if (!d.pos) {
      el.style.left = rnd(8, Math.max(9, W - el.offsetWidth - 8)) + "px";
      el.style.top =
        rnd(70 + SI.t, Math.max(71 + SI.t, H - el.offsetHeight - 10)) + "px";
    }
    G.dlg = { el, until: G.t + 4800, cdEl, n: -1 };
  }
  function showFullAd() {
    if (G.fullAd) return;
    const el = document.createElement("div");
    el.className = "dlg fullad";
    el.style.cssText = "position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(0,0,0,.85);color:#fff;gap:12px;";
    const tag = document.createElement("span");
    tag.className = "adtag";
    tag.textContent = tr("adTag") || "広告";
    el.appendChild(tag);
    const h = document.createElement("h4");
    h.textContent = tr("fullAdTitle") || "今すぐダウンロード";
    el.appendChild(h);
    const p = document.createElement("p");
    p.textContent = tr("fullAdBody") || "限定オファー！タップして受け取る";
    el.appendChild(p);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ui primary";
    btn.textContent = tr("fullAdBtn") || "受け取る";
    bind(btn, () => btn.textContent);
    el.appendChild(btn);
    const close = document.createElement("button");
    close.type = "button";
    close.className = "dx";
    close.textContent = "×";
    bind(close, () => "×");
    el.appendChild(close);
    bind(el, () => "AD");
    arena.appendChild(el);
    G.fullAd = el;
    const until = G.t + 5000;
    G.fullAdUntil = until;
  }

  function startVoid() {
    const until = G.t + 4800;
    for (const b of G.buttons) hideBtn(b, until);
    if (G.dlg) {
      G.dlg.el.remove();
      G.dlg = null;
    }
    G.voidUntil = until;
    showMsg(pick(tr("voidMsg")), 2600);
  }
  function fireEvent() {
    const live = G.buttons.filter((b) => !b.gone);
    if (!live.length) return;
    const b = pick(live),
      r = Math.random();
    if (r < 0.3) {
      b.scT = pick([0.4, 0.55, 1.7, 2.2]);
      b.scReset = G.t + rnd(1500, 3000);
    } else if (r < 0.52) {
      hideBtn(b, G.t + rnd(700, 2000));
    } else if (r < 0.68) {
      const p = randPos(b.w, b.h);
      b.x = p.x;
      b.y = p.y;
      popIn(b.el);
    } else if (r < 0.8) {
      if (fxScreen()) {
        app.classList.remove("shake");
        void app.offsetWidth;
        app.classList.add("shake");
        beep(90, 0.3, "square", 0.05, -30);
      }
    } else if (r < 0.9) {
      if (fxScreen()) {
        flashEl.style.background = "#fff";
        flashEl.classList.remove("go");
        void flashEl.offsetWidth;
        flashEl.classList.add("go");
      }
    } else {
      for (const x of live)
        if (!x.ftype) {
          x.label = pick(LABELS);
          x.el.textContent = x.label;
        }
    }
  }

  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (!last) last = now;
    const dt = Math.min(now - last, 100);
    last = now;
    if (phase === "play" && G) update(dt);
  }
  function update(dt) {
    const s = dt / 1000;
    G.t += dt;
    const t = G.t / 1000,
      lv = levelAt(t);
    if (lv !== G.lv) {
      G.lv = lv;
      hLv.textContent = "LV " + lv;
      hLv.classList.remove("pulse");
      void hLv.offsetWidth;
      hLv.classList.add("pulse");
      beep(420 + Math.min(lv, 10) * 55, 0.18, "square", 0.04);
      for (const b of G.buttons)
        b.el.style.setProperty("--pad", padFor(lv) + "px");
    }
    hTime.textContent = fmtDur(G.t);
    if (lv >= 2 && fxScreen())
      document.documentElement.style.setProperty(
        "--bgh",
        ((t * 8) % 360).toFixed(0),
      );

    const target = targetCount(t);
    if (G.t >= G.voidUntil && G.buttons.length < target && G.t >= G.nextSpawn) {
      let kind = "lure";
      const pf = t < 10 ? 0 : t < 20 ? 0.35 : t < 30 ? 0.4 : 0.5;
      if (Math.random() < pf) kind = "fake";
      const tmp = baseW();
      const edge = t >= 20 && Math.random() < 0.5;
      mkBtn(
        kind,
        edge ? edgePos(tmp, tmp * 0.4) : randPos(tmp, tmp * 0.4),
        true,
      );
      G.nextSpawn = G.t + (t < 30 ? 700 : 500);
    }

    const sp =
      speedAt(t) *
      clamp(Math.min(W, H) / 700, 0.6, 1.3) *
      (settings.reduce ? 0.5 : 1);
    for (const b of G.buttons) {
      if (b.gone) {
        if (G.t >= b.goneUntil) reappear(b);
        else continue;
      }
      if (sp > 0) {
        b.x += Math.cos(b.a) * sp * b.sf * s;
        b.y += Math.sin(b.a) * sp * b.sf * s;
      }
      if (lv >= 3 && Math.random() < s * 0.5) b.a += rnd(-0.9, 0.9);
      if (lv >= 4 && G.px != null) {
        const dx = G.px - (b.x + b.w / 2),
          dy = G.py - (b.y + b.h / 2),
          d = Math.hypot(dx, dy);
        if (d > b.w * 0.6) {
          let df = Math.atan2(dy, dx) - b.a;
          df = Math.atan2(Math.sin(df), Math.cos(df));
          b.a += df * Math.min(1, s * (lv - 3) * 0.35);
        }
      }
      if (b.scReset && G.t >= b.scReset) {
        b.scT = 1;
        b.scReset = 0;
      }
      b.sc += (b.scT - b.sc) * Math.min(1, s * 6);
      const es = effScale(b),
        ox = (es * b.w - b.w) / 2,
        oy = (es * b.h - b.h) / 2;
      const minX = SI.l + ox,
        maxX = W - SI.r - b.w - ox,
        minY = 52 + SI.t + oy,
        maxY = H - SI.b - b.h - oy - 4;
      if (b.x < minX) {
        b.x = minX;
        b.a = Math.PI - b.a;
      } else if (b.x > maxX) {
        b.x = Math.max(minX, maxX);
        b.a = Math.PI - b.a;
      }
      if (b.y < minY) {
        b.y = minY;
        b.a = -b.a;
      } else if (b.y > maxY) {
        b.y = Math.max(minY, maxY);
        b.a = -b.a;
      }
      if (t >= 5 && !b.ftype && G.t >= b.nextLabel) {
        let l;
        do {
          l = pick(LABELS);
        } while (l === b.label);
        b.label = l;
        b.el.textContent = l;
        b.nextLabel = G.t + rnd(1500, 3500) * (lv >= 5 ? 0.6 : 1);
      }
      applyBtn(b);
    }

    if (G.msgUntil && G.t >= G.msgUntil) {
      msgEl.classList.remove("on");
      G.msgUntil = 0;
    }
    if (t >= 5 && t >= G.nextMsg) {
      nextMessage(t);
      G.nextMsg = t + msgInterval(t) * rnd(0.85, 1.15);
    }

    if (settings.fx && t >= 20 && t >= G.nextToast) {
      toast(pick(tr("toasts")), "warn", 2200);
      G.nextToast = t + (t < 30 ? rnd(4, 6) : rnd(3, 5));
    }

    if (t >= 30) {
      if (t >= G.nextEvent) {
        fireEvent();
        G.nextEvent = t + rnd(0.7, 1.3) * Math.max(1.8, 4.5 - (lv - 5) * 0.3);
      }
      if (t >= G.nextVoid) {
        startVoid();
        G.nextVoid = t + rnd(25, 40);
      }
    }
    if (
      settings.fx &&
      t >= 18 &&
      t >= G.nextDlg &&
      !G.dlg &&
      G.t >= G.voidUntil
    ) {
      showDlg();
      G.nextDlg = t + (t < 30 ? rnd(14, 20) : rnd(9, 15));
    }
    if (G.dlg && G.dlg.cdEl) {
      const n = Math.max(0, Math.ceil((G.dlg.until - G.t) / 1000));
      if (n !== G.dlg.n) {
        G.dlg.n = n;
        G.dlg.cdEl.textContent = tr("adCd")(n);
      }
    }
    if (settings.fx && t >= 25 && t >= G.nextFullAd && !G.fullAd) {
      showFullAd();
      G.nextFullAd = t + rnd(20, 30);
    }
    if (G.fullAd && G.t >= G.fullAdUntil) {
      G.fullAd.remove();
      G.fullAd = null;
    }
    if (G.dlg && G.t >= G.dlg.until) {
      G.dlg.el.remove();
      G.dlg = null;
    }



  }

  function start() {
    audio();
    try {
      document.activeElement &&
        document.activeElement.blur &&
        document.activeElement.blur();
    } catch (e) {}
    showScreen(null);
    arena.textContent = "";
    toasts.textContent = "";
    msgEl.classList.remove("on");
    app.classList.remove("shake");
    document.documentElement.style.setProperty("--bgh", "0");
    const plays = store.get("plays", 0);
    store.set("plays", plays + 1);
    sessionPlays++;
    G = {
      t: 0,
      lv: 1,
      buttons: [],
      first: plays === 0,
      startReal: performance.now(),
      
      voidUntil: 0,
      
      nextSpawn: 0,
      nextMsg: 5.3,
      nextToast: rnd(21, 24),
      nextEvent: 30.5,
      nextVoid: rnd(34, 42),
      nextDlg: rnd(18, 22),
      dlg: null,
      liarAt: null,
      msgUntil: 0,
      lastMsg: "",
      px: null,
      py: null,
      combo: 0,
      lastTap: -9999,
    };
    hLv.textContent = "LV 1";
    hTime.textContent = fmtDur(0);
    hBest.textContent = fmtDur(best);
    phase = "play";
    retryReady = false;
    last = 0;
    const bw = baseW();
    mkBtn("main", { x: (W - bw) / 2, y: (H - bw * 0.4) / 2 }, false);
    showMsg(tr("first"), 3500);
      beep(660, 0.12, "triangle", 0.06);
  }
  function shareText(ms) {
    const shareUrl = (window.DontClickConfig && window.DontClickConfig.SHARE_URL) || "https://mono.hamusata.f5.si/AI-Game/dont-click/";
    return tr("share")(fmtDur(ms, 2), titleFor(ms / 1000)) + "\n\n" + shareUrl;
  }
  let lastOver = null;
  function fillOver(o) {
    const sec = o.ms / 1000;
    $("#oTime").textContent = fmtDur(o.ms);
    $("#oTitle").textContent = tr("rank") + titleFor(sec);
    $("#oKill").textContent = tr("killed")(o.label);
    $("#oBest").textContent = fmtDur(best);
    $("#oNew").style.display = o.isBest ? "inline-block" : "none";

    const txt = shareText(o.ms);
    $("#oShare").value = txt;
    $("#oPost").href =
      "https://twitter.com/intent/tweet?text=" + encodeURIComponent(txt);
    $("#oCopy").textContent = tr("copyIdle");
  }
  function showOver(run, ms, label, isBest) {
    if (phase !== "over") return;
    arena.textContent = "";
    toasts.textContent = "";
    msgEl.classList.remove("on");
    lastOver = { run, ms, label, isBest };
    fillOver(lastOver);
    hBest.textContent = fmtDur(best);
    const r = $("#oRetry");
    r.disabled = true;
    retryReady = false;
    showScreen("over");
    setTimeout(() => {
      r.disabled = false;
      retryReady = true;
    }, 900);
  }
  function refreshStart() {
    $("#sBest").textContent =
      best > 0
        ? tr("bestLine")(fmtDur(best), titleFor(best / 1000))
        : tr("noRecord");
    hBest.textContent = fmtDur(best);
  }

  $("#sStart").addEventListener("click", start);
  $("#oRetry").addEventListener("click", () => {
    if (retryReady) start();
  });
  let resetArm = 0;
  function openSettings(from) {
    settingsFrom = from;
    applySettings();
    $("#sReset").textContent = tr("resetIdle");
    resetArm = 0;
    showScreen("settings");
  }
  
  

  $("#sSet").addEventListener("click", () => openSettings("start"));
  $("#oSet").addEventListener("click", () => openSettings("over"));
  $("#sClose").addEventListener("click", () => {
    refreshStart();
    showScreen(settingsFrom);
  });
  $("#tSound").addEventListener("click", () => {
    settings.sound = !settings.sound;
    applySettings();
    audio();
    beep(600, 0.08, "triangle", 0.06);
  });
  $("#tReduce").addEventListener("click", () => {
    settings.reduce = !settings.reduce;
    applySettings();
  });
  $("#sReset").addEventListener("click", (e) => {
    const b = e.currentTarget;
    if (Date.now() - resetArm < 3000) {
      best = 0;
            store.set("best", 0);
      store.set("ach", {});
      store.set("plays", 0);
      sessionPlays = 0;
      resetArm = 0;
      b.textContent = tr("resetDone");      refreshStart();
    } else {
      resetArm = Date.now();
      b.textContent = tr("resetArm");
      setTimeout(() => {
        if (resetArm && Date.now() - resetArm >= 2900) {
          b.textContent = tr("resetIdle");
          resetArm = 0;
        }
      }, 3100);
    }
  });
  $("#oCopy").addEventListener("click", async () => {
    const ta = $("#oShare"),
      b = $("#oCopy");
    let ok = false;
    try {
      await navigator.clipboard.writeText(ta.value);
      ok = true;
    } catch (e) {
      try {
        ta.focus();
        ta.select();
        ok = document.execCommand("copy");
      } catch (_) {}
    }
    b.textContent = ok ? tr("copyOk") : tr("copyNg");
  });

  app.addEventListener("pointerdown", (e) => {
    if (phase !== "play") return;
    const r = document.createElement("div");
    r.className = "rip";
    r.style.left = e.clientX + "px";
    r.style.top = e.clientY + "px";
    arena.appendChild(r);
    setTimeout(() => r.remove(), 650);
    const run = G;
    run.px = e.clientX;
    run.py = e.clientY;
    run.combo = run.t - run.lastTap < 1500 ? run.combo + 1 : 1;
    run.lastTap = run.t;
    if (
      run.t > 3000 &&
      Math.random() < (run.lv >= 3 ? 0.3 : 0.12) &&
      run.t >= run.msgUntil - 1500
    )
      showMsg(pick(tr("safe")), 1400);
    beep(220 + Math.min(run.combo, 12) * 35, 0.05, "sine", 0.025);
    const p = run.lv < 3 ? 0 : run.lv === 3 ? 0.25 : run.lv === 4 ? 0.4 : 0.6;
    if (p && Math.random() < p) {
      const cx = e.clientX,
        cy = e.clientY;
      setTimeout(
        () => {
          if (phase !== "play" || G !== run) return;
          const live = run.buttons.filter((b) => !b.gone);
          if (!live.length) return;
          const b = pick(live);
          b.x = clamp(cx - b.w / 2 + rnd(-25, 25), 4, Math.max(5, W - b.w - 4));
          b.y = clamp(
            cy - b.h / 2 + rnd(-25, 25),
            56,
            Math.max(57, H - b.h - 4),
          );
          popIn(b.el);
          applyBtn(b);
        },
        rnd(120, 350),
      );
    }
  });
  app.addEventListener("pointermove", (e) => {
    if (phase === "play" && G && e.pointerType === "mouse") {
      G.px = e.clientX;
      G.py = e.clientY;
    }
  });
  app.addEventListener("contextmenu", (e) => {
    if (phase === "play") e.preventDefault();
  });

  addEventListener("keydown", (e) => {
    if (e.code === "KeyM" && !e.repeat) {
      settings.sound = !settings.sound;
      applySettings();
      return;
    }
    if (e.code === "Space" || e.code === "Enter") {
      if (phase === "play") {
        e.preventDefault();
        return;
      }
      if (
        $("#settings").classList.contains("on") ||
            e.repeat
      )
        return;
      const ae = document.activeElement;
      if (ae && ae.tagName === "BUTTON") return;
      if (phase === "idle") {
        e.preventDefault();
        start();
      } else if (phase === "over" && retryReady) {
        e.preventDefault();
        start();
      }
    }
  });
  addEventListener("keyup", (e) => {
    if (phase === "play" && (e.code === "Space" || e.code === "Enter"))
      e.preventDefault();
  });

  function applyLang() {
    document.documentElement.lang = settings.lang;
    for (const el of document.querySelectorAll("[data-i18n]"))
      el.textContent = tr(el.dataset.i18n);
    if (settings.lang === "ja") {
      $("#sLangL1").textContent = "日本語";
      $("#sLangL2").textContent = "Japanese";
    } else {
      $("#sLangL1").textContent = "English";
      $("#sLangL2").textContent = "英語";
    }
    applySettings();
    refreshStart();
    if ($("#settings").classList.contains("on")) {      $("#sReset").textContent = tr("resetIdle");
      resetArm = 0;
    }
    if (lastOver && phase === "over") fillOver(lastOver);
  }
  function toggleLang() {
    settings.lang = settings.lang === "ja" ? "en" : "ja";
    applyLang();
  }
  $("#sLang").addEventListener("click", toggleLang);
  $("#tLang").addEventListener("click", toggleLang);
  applyLang();
  requestAnimationFrame(frame);
})();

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

  const DICTIONARY = {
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


  window.DontClickDictionary = DICTIONARY;

  function applyLangData(lang) {
    const data = DICTIONARY[lang] || DICTIONARY.ja;
    window.DontClickConfig.lang = lang;
    window.DontClickI18N = data;
    document.documentElement.lang = lang;
  }

  window.DontClickApplyLangData = applyLangData;

  applyLangData(initialLang);
})();

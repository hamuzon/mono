(() => {
  'use strict';

  const STORAGE_KEY = 'mono.led-board.v2';

  const FONTS = [
    { id: 'potta', label: 'Potta One', family: '"Potta One", "Noto Sans JP", sans-serif', google: 'Potta One', weights: '', weight: 400, group: '定番' },
    { id: 'noto-sans', label: 'Noto Sans JP', family: '"Noto Sans JP", sans-serif', google: 'Noto Sans JP', weights: '400;500;700;900', weight: 900, group: '定番' },
    { id: 'noto-serif', label: 'Noto Serif JP', family: '"Noto Serif JP", serif', google: 'Noto Serif JP', weights: '400;500;700;900', weight: 900, group: '定番' },
    { id: 'zen-kaku', label: 'Zen Kaku Gothic New', family: '"Zen Kaku Gothic New", sans-serif', google: 'Zen Kaku Gothic New', weights: '400;500;700;900', weight: 900, group: '定番' },
    { id: 'zen-maru', label: 'Zen Maru Gothic', family: '"Zen Maru Gothic", sans-serif', google: 'Zen Maru Gothic', weights: '400;500;700;900', weight: 900, group: '定番' },
    { id: 'mplus-rounded', label: 'M PLUS Rounded 1c', family: '"M PLUS Rounded 1c", sans-serif', google: 'M PLUS Rounded 1c', weights: '400;500;700;800;900', weight: 900, group: '定番' },
    { id: 'mplus-1p', label: 'M PLUS 1p', family: '"M PLUS 1p", sans-serif', google: 'M PLUS 1p', weights: '400;500;700;800;900', weight: 900, group: '定番' },
    { id: 'biz-ud-gothic', label: 'BIZ UDPGothic', family: '"BIZ UDPGothic", sans-serif', google: 'BIZ UDPGothic', weights: '400;700', weight: 700, group: 'ゴシック体' },
    { id: 'sawarabi-gothic', label: 'Sawarabi Gothic', family: '"Sawarabi Gothic", sans-serif', google: 'Sawarabi Gothic', weights: '', weight: 400, group: 'ゴシック体' },
    { id: 'kosugi', label: 'Kosugi', family: '"Kosugi", sans-serif', google: 'Kosugi', weights: '', weight: 400, group: 'ゴシック体' },
    { id: 'kosugi-maru', label: 'Kosugi Maru', family: '"Kosugi Maru", sans-serif', google: 'Kosugi Maru', weights: '', weight: 400, group: 'ゴシック体' },
    { id: 'kiwi-maru', label: 'Kiwi Maru', family: '"Kiwi Maru", sans-serif', google: 'Kiwi Maru', weights: '300;400;500', weight: 500, group: 'ゴシック体' },
    { id: 'shippori-antique', label: 'Shippori Antique', family: '"Shippori Antique", sans-serif', google: 'Shippori Antique', weights: '', weight: 400, group: 'ゴシック体' },
    { id: 'ibm-plex-sans-jp', label: 'IBM Plex Sans JP', family: '"IBM Plex Sans JP", sans-serif', google: 'IBM Plex Sans JP', weights: '400;500;600;700', weight: 700, group: 'ゴシック体' },
    { id: 'source-han-sans', label: 'Source Han Sans JP', family: '"Source Han Sans JP", "Noto Sans JP", sans-serif', google: null, weights: '', weight: 700, group: 'ゴシック体' },
    { id: 'biz-ud-mincho', label: 'BIZ UDPMincho', family: '"BIZ UDPMincho", serif', google: 'BIZ UDPMincho', weights: '400;700', weight: 700, group: '明朝体' },
    { id: 'sawarabi-mincho', label: 'Sawarabi Mincho', family: '"Sawarabi Mincho", serif', google: 'Sawarabi Mincho', weights: '', weight: 400, group: '明朝体' },
    { id: 'shippori-mincho', label: 'Shippori Mincho', family: '"Shippori Mincho", serif', google: 'Shippori Mincho', weights: '400;500;600;700;800', weight: 800, group: '明朝体' },
    { id: 'hina-mincho', label: 'Hina Mincho', family: '"Hina Mincho", serif', google: 'Hina Mincho', weights: '', weight: 400, group: '明朝体' },
    { id: 'yuji-syuku', label: 'Yuji Syuku', family: '"Yuji Syuku", serif', google: 'Yuji Syuku', weights: '', weight: 400, group: '明朝体' },
    { id: 'new-tegomin', label: 'New Tegomin', family: '"New Tegomin", serif', google: 'New Tegomin', weights: '', weight: 400, group: '明朝体' },
    { id: 'ibm-plex-serif-jp', label: 'IBM Plex Serif JP', family: '"IBM Plex Serif JP", serif', google: 'IBM Plex Serif JP', weights: '400;500;600;700', weight: 700, group: '明朝体' },
    { id: 'source-han-serif', label: 'Source Han Serif JP', family: '"Source Han Serif JP", "Noto Serif JP", serif', google: null, weights: '', weight: 700, group: '明朝体' },
    { id: 'yusei-magic', label: 'Yusei Magic', family: '"Yusei Magic", sans-serif', google: 'Yusei Magic', weights: '', weight: 400, group: 'デザイン・手書き' },
    { id: 'rampart-one', label: 'Rampart One', family: '"Rampart One", sans-serif', google: 'Rampart One', weights: '', weight: 400, group: 'デザイン・手書き' },
    { id: 'dotgothic16', label: 'DotGothic16', family: '"DotGothic16", monospace', google: 'DotGothic16', weights: '', weight: 400, group: 'デザイン・手書き' },
    { id: 'yuji-mai', label: 'Yuji Mai', family: '"Yuji Mai", serif', google: 'Yuji Mai', weights: '', weight: 400, group: 'デザイン・手書き' },
    { id: 'yuji-boku', label: 'Yuji Boku', family: '"Yuji Boku", serif', google: 'Yuji Boku', weights: '', weight: 400, group: 'デザイン・手書き' },
    { id: 'stick', label: 'Stick', family: '"Stick", sans-serif', google: 'Stick', weights: '', weight: 400, group: 'デザイン・手書き' },
    { id: 'train-one', label: 'Train One', family: '"Train One", sans-serif', google: 'Train One', weights: '', weight: 400, group: 'デザイン・手書き' },
    { id: 'rocknroll-one', label: 'RocknRoll One', family: '"RocknRoll One", sans-serif', google: 'RocknRoll One', weights: '', weight: 400, group: 'デザイン・手書き' },
    { id: 'reggae-one', label: 'Reggae One', family: '"Reggae One", sans-serif', google: 'Reggae One', weights: '', weight: 400, group: 'デザイン・手書き' },
    { id: 'dela-gothic-one', label: 'Dela Gothic One', family: '"Dela Gothic One", sans-serif', google: 'Dela Gothic One', weights: '', weight: 400, group: 'デザイン・手書き' },
    { id: 'kaisei-opti', label: 'Kaisei Opti', family: '"Kaisei Opti", serif', google: 'Kaisei Opti', weights: '400;500;700', weight: 700, group: 'デザイン・手書き' },
    { id: 'kaisei-decol', label: 'Kaisei Decol', family: '"Kaisei Decol", serif', google: 'Kaisei Decol', weights: '400;500;700', weight: 700, group: 'デザイン・手書き' },
    { id: 'kaisei-harunoumi', label: 'Kaisei HarunoUmi', family: '"Kaisei HarunoUmi", serif', google: 'Kaisei HarunoUmi', weights: '400;500;700', weight: 700, group: 'デザイン・手書き' },
    { id: 'kaisei-tokumin', label: 'Kaisei Tokumin', family: '"Kaisei Tokumin", serif', google: 'Kaisei Tokumin', weights: '400;500;700;800', weight: 800, group: 'デザイン・手書き' },
    { id: 'bungee', label: 'Bungee', family: '"Bungee", sans-serif', google: 'Bungee', weights: '', weight: 400, group: '欧文' },
    { id: 'monoton', label: 'Monoton', family: '"Monoton", sans-serif', google: 'Monoton', weights: '', weight: 400, group: '欧文' },
    { id: 'press-start-2p', label: 'Press Start 2P', family: '"Press Start 2P", monospace', google: 'Press Start 2P', weights: '', weight: 400, group: '欧文' },
    { id: 'orbitron', label: 'Orbitron', family: '"Orbitron", sans-serif', google: 'Orbitron', weights: '700;900', weight: 900, group: '欧文' },
    { id: 'arial', label: 'Arial', family: 'Arial, "Noto Sans JP", sans-serif', google: null, weights: '', weight: 700, group: 'システム' },
    { id: 'verdana', label: 'Verdana', family: 'Verdana, "Noto Sans JP", sans-serif', google: null, weights: '', weight: 700, group: 'システム' },
    { id: 'times-new-roman', label: 'Times New Roman', family: '"Times New Roman", "Noto Serif JP", serif', google: null, weights: '', weight: 700, group: 'システム' },
    { id: 'courier-new', label: 'Courier New', family: '"Courier New", "Noto Sans JP", monospace', google: null, weights: '', weight: 700, group: 'システム' },
    { id: 'georgia', label: 'Georgia', family: 'Georgia, "Noto Serif JP", serif', google: null, weights: '', weight: 700, group: 'システム' },
    { id: 'tahoma', label: 'Tahoma', family: 'Tahoma, "Noto Sans JP", sans-serif', google: null, weights: '', weight: 700, group: 'システム' }
  ];

  const DEFAULTS = {
    source: 'text',
    text: 'ようこそ 電光掲示板へ',
    color: '#ff8a3d',
    bg: '#04050a',
    rainbow: false,
    style: 'dot',
    mode: 'scroll',
    speed: 30,
    scale: 0.7,
    pitch: 8,
    brightness: 1,
    running: true,
    fontId: 'potta',
    customFont: '',
    imageColor: true
  };

  const MODES = ['scroll', 'static', 'blink', 'typewriter'];
  const $ = (id) => document.getElementById(id);
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const els = {
    shell: $('board-shell'),
    board: $('board'),
    led: $('led'),
    glow: $('led-glow'),
    hint: $('board-hint'),
    size: $('board-size'),
    status: $('board-status'),
    statusText: $('status-text'),
    panel: $('panel'),
    sourceTabs: $('source-tabs'),
    message: $('message'),
    presets: $('presets'),
    swatches: $('color-swatches'),
    colorInput: $('color-input'),
    rainbow: $('rainbow-toggle'),
    bgColor: $('bg-color'),
    fontSelect: $('font-select'),
    customFont: $('custom-font'),
    fontPreview: $('font-preview'),
    modes: $('modes'),
    styles: $('styles'),
    play: $('play-toggle'),
    playIcon: $('play-icon'),
    playLabel: $('play-label'),
    fullscreen: $('fullscreen-toggle'),
    fullscreenIcon: $('fullscreen-icon'),
    fullscreenLabel: $('fullscreen-label'),
    reset: $('reset-button'),
    speed: $('speed'),
    speedOut: $('speed-out'),
    scale: $('scale'),
    scaleOut: $('scale-out'),
    pitch: $('pitch'),
    pitchOut: $('pitch-out'),
    brightness: $('brightness'),
    brightnessOut: $('brightness-out'),
    fsSpeed: $('fs-speed'),
    fsBrightness: $('fs-brightness'),
    fsPlay: $('fs-play'),
    fsPlayIcon: $('fs-play-icon'),
    fsPlayLabel: $('fs-play-label'),
    fsSettings: $('fs-settings'),
    exitFullscreen: $('exit-fullscreen'),
    imageDrop: $('image-drop'),
    imageInput: $('image-input'),
    imagePick: $('image-pick'),
    imagePreview: $('image-preview'),
    imageThumb: $('image-thumb'),
    imageName: $('image-name'),
    imageDims: $('image-dims'),
    imageRemove: $('image-remove'),
    imageColor: $('image-color')
  };

  const surfaceCtx = els.led.getContext('2d');
  const glowCtx = els.glow.getContext('2d');
  const low = document.createElement('canvas');
  const lowCtx = low.getContext('2d');
  const imageLow = document.createElement('canvas');
  const imageLowCtx = imageLow.getContext('2d');

  const imageState = { img: null, url: '', name: '', version: 0 };
  const loadedGoogle = new Set(['potta one', 'noto sans jp']);

  let settings = loadSettings();
  let boardW = 0;
  let boardH = 0;
  let cols = 1;
  let rows = 1;
  let dpr = 1;
  let offset = 0;
  let typeClock = 0;
  let lastTime = 0;
  let saveTimer = 0;
  let customFontTimer = 0;
  let fsTimer = 0;
  let fsPointerDown = false;
  let imageLowKey = '';
  let observer = null;

  function loadSettings() {
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    } catch (error) {
      saved = null;
    }
    return normalize(saved && typeof saved === 'object' ? saved : {});
  }

  function normalize(source) {
    const next = { ...DEFAULTS, ...source };
    next.text = typeof next.text === 'string' ? next.text.slice(0, 200) : DEFAULTS.text;
    next.color = /^#[0-9a-f]{6}$/i.test(next.color) ? next.color : DEFAULTS.color;
    next.bg = /^#[0-9a-f]{6}$/i.test(next.bg) ? next.bg : DEFAULTS.bg;
    next.rainbow = Boolean(next.rainbow);
    next.style = next.style === 'plain' ? 'plain' : 'dot';
    next.mode = MODES.includes(next.mode) ? next.mode : DEFAULTS.mode;
    next.speed = Math.round(clamp(Number(next.speed) || DEFAULTS.speed, 5, 70) / 5) * 5;
    next.scale = Math.round(clamp(Number(next.scale) || DEFAULTS.scale, 0.4, 1) * 20) / 20;
    next.pitch = clamp(Number(next.pitch) || DEFAULTS.pitch, 5, 12);
    next.brightness = clamp(Number(next.brightness) || DEFAULTS.brightness, 0.3, 1.5);
    next.running = next.running !== false;
    next.source = next.source === 'image' ? 'image' : 'text';
    next.fontId = FONTS.some((font) => font.id === next.fontId) ? next.fontId : 'potta';
    next.customFont = typeof next.customFont === 'string' ? next.customFont.slice(0, 60) : '';
    next.imageColor = next.imageColor !== false;
    return next;
  }

  function saveSettings() {
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      } catch (error) {
      }
    }, 220);
  }

  function sanitizeFontName(name) {
    return String(name || '').replace(/["\\<>\r\n]/g, '').trim().slice(0, 60);
  }

  function resolveFont() {
    if (settings.fontId === 'custom') {
      const name = sanitizeFontName(settings.customFont);
      if (name) {
        return { family: `"${name}", "Noto Sans JP", sans-serif`, weight: 700, customName: name };
      }
    }
    return FONTS.find((font) => font.id === settings.fontId) || FONTS[0];
  }

  function loadGoogleFamily(name, weights) {
    if (!name) return;
    const key = name.toLowerCase();
    if (loadedGoogle.has(key)) return;
    loadedGoogle.add(key);
    const family = encodeURIComponent(name).replace(/%20/g, '+');
    const suffix = weights ? `:wght@${weights}` : '';
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = `https://fonts.googleapis.com/css2?family=${family}${suffix}&display=swap`;
    document.head.appendChild(link);
  }

  function ensureSelectedFont() {
    const font = resolveFont();
    if (font.customName) {
      loadGoogleFamily(font.customName, '');
    } else if (font.google) {
      loadGoogleFamily(font.google, font.weights);
    }
    if (document.fonts && document.fonts.load) {
      try {
        document.fonts.load(`${font.weight} 40px ${font.family}`, 'あアA電光掲示板0123').catch(() => {});
      } catch (error) {
      }
    }
  }

  function updateFontPreview() {
    const font = resolveFont();
    els.fontPreview.style.fontFamily = font.family;
    els.fontPreview.style.fontWeight = String(font.weight);
  }

  function populateFonts() {
    const groups = new Map();
    FONTS.forEach((font) => {
      if (!groups.has(font.group)) groups.set(font.group, []);
      groups.get(font.group).push(font);
    });
    groups.forEach((fonts, label) => {
      const optgroup = document.createElement('optgroup');
      optgroup.label = label;
      fonts.forEach((font) => {
        const option = document.createElement('option');
        option.value = font.id;
        option.textContent = font.label;
        option.style.fontFamily = font.family;
        optgroup.appendChild(option);
      });
      els.fontSelect.appendChild(optgroup);
    });
    const custom = document.createElement('option');
    custom.value = 'custom';
    custom.textContent = 'カスタム（自分で入力）';
    els.fontSelect.appendChild(custom);
  }

  function syncColorButtons() {
    els.swatches.querySelectorAll('[data-color]').forEach((button) => {
      const active = !settings.rainbow && button.dataset.color.toLowerCase() === settings.color.toLowerCase();
      button.setAttribute('aria-pressed', String(active));
    });
    els.rainbow.setAttribute('aria-pressed', String(settings.rainbow));
    els.colorInput.value = settings.color;
  }

  function syncModeButtons() {
    els.modes.querySelectorAll('[data-mode]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.mode === settings.mode));
    });
  }

  function syncStyleButtons() {
    els.styles.querySelectorAll('[data-style]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.style === settings.style));
    });
    const plain = settings.style === 'plain';
    els.pitch.disabled = plain;
    els.pitch.closest('.field').classList.toggle('is-disabled', plain);
    els.pitchOut.textContent = plain ? 'ー' : `${Math.round(settings.pitch)}px`;
  }

  function applyBoardStyle() {
    els.board.classList.toggle('is-plain', settings.style === 'plain');
    imageLowKey = '';
    syncStyleButtons();
    resizeBoard();
  }

  function syncFontUI() {
    els.fontSelect.value = settings.fontId;
    els.customFont.hidden = settings.fontId !== 'custom';
    els.customFont.value = settings.customFont;
    updateFontPreview();
  }

  function syncStatus() {
    let label = '表示中';
    if (!settings.running) {
      label = '一時停止中';
    } else if (settings.source === 'image' && !imageState.img) {
      label = '画像待ち';
    }
    els.statusText.textContent = label;
    els.status.classList.toggle('is-paused', !settings.running);
    els.playIcon.textContent = settings.running ? 'pause' : 'play_arrow';
    els.playLabel.textContent = settings.running ? '一時停止' : '再生';
    els.fsPlayIcon.textContent = settings.running ? 'pause' : 'play_arrow';
    els.fsPlayLabel.textContent = settings.running ? '一時停止' : '再生';
  }

  function syncHint() {
    if (settings.source === 'image') {
      els.hint.textContent = '画像を選択してください';
      els.hint.hidden = Boolean(imageState.img);
    } else {
      els.hint.textContent = '下の入力欄にメッセージを入力';
      els.hint.hidden = settings.text.trim().length > 0;
    }
  }

  function syncAria() {
    let label;
    if (settings.source === 'image') {
      label = imageState.img ? `画像 ${imageState.name}` : '画像なし';
    } else {
      label = settings.text.trim() || 'メッセージなし';
    }
    els.board.setAttribute('aria-label', `電光掲示板: ${label}`);
  }

  function syncOutputs() {
    els.speedOut.textContent = String(Math.round(settings.speed));
    els.scaleOut.textContent = `${Math.round(settings.scale * 100)}%`;
    els.pitchOut.textContent = settings.style === 'plain' ? 'ー' : `${Math.round(settings.pitch)}px`;
    els.brightnessOut.textContent = `${Math.round(settings.brightness * 100)}%`;
  }

  function syncRangeInputs() {
    els.speed.value = String(Math.round(settings.speed));
    els.fsSpeed.value = String(Math.round(settings.speed));
    els.scale.value = String(Math.round(settings.scale * 100));
    els.pitch.value = String(Math.round(settings.pitch));
    els.brightness.value = String(Math.round(settings.brightness * 100));
    els.fsBrightness.value = String(Math.round(settings.brightness * 100));
    syncOutputs();
  }

  function syncSource() {
    els.panel.dataset.source = settings.source;
    els.sourceTabs.querySelectorAll('[data-source]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.source === settings.source));
    });
    const typeButton = els.modes.querySelector('[data-mode="typewriter"]');
    typeButton.disabled = settings.source === 'image';
    typeButton.title = settings.source === 'image' ? '画像では使えません' : '';
    if (settings.source === 'image' && settings.mode === 'typewriter') {
      settings.mode = 'scroll';
    }
    syncModeButtons();
    syncHint();
    syncAria();
    syncStatus();
  }

  function applySettings() {
    els.message.value = settings.text;
    els.bgColor.value = settings.bg;
    els.imageColor.checked = settings.imageColor;
    els.board.style.setProperty('--board-bg', settings.bg);
    els.board.style.setProperty('--brightness', settings.brightness);
    syncRangeInputs();
    syncColorButtons();
    syncFontUI();
    syncSource();
    applyBoardStyle();
    ensureSelectedFont();
  }

  function resizeBoard() {
    const rect = els.board.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    boardW = rect.width;
    boardH = rect.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    [els.led, els.glow].forEach((canvas) => {
      canvas.width = Math.max(1, Math.round(boardW * dpr));
      canvas.height = Math.max(1, Math.round(boardH * dpr));
    });

    [surfaceCtx, glowCtx].forEach((ctx) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    });

    const plain = settings.style === 'plain';
    if (plain) {
      cols = Math.max(12, Math.round(boardW));
      rows = Math.max(12, Math.round(boardH));
    } else {
      const pitch = clamp(settings.pitch, 5, 12);
      cols = Math.max(12, Math.floor(boardW / pitch));
      rows = Math.max(6, Math.floor(boardH / pitch));
    }

    low.width = cols;
    low.height = rows;
    imageLowKey = '';

    const cellW = boardW / cols;
    const cellH = boardH / rows;

    els.board.style.setProperty('--cell-w', `${cellW}px`);
    els.board.style.setProperty('--cell-h', `${cellH}px`);
    els.board.style.setProperty('--pitch', `${cellW}px`);
    els.size.textContent = plain ? 'なめらか表示' : `${cols} × ${rows} dots`;
  }

  function fontString(size, font) {
    return `${font.weight} ${size}px ${font.family}`;
  }

  function fitSize(text, size, maxWidth, font) {
    lowCtx.font = fontString(size, font);
    const width = lowCtx.measureText(text).width;
    if (!width || width <= maxWidth) return size;
    return Math.max(3, Math.floor((size * maxWidth) / width));
  }

  function makeFill(now) {
    if (!settings.rainbow) return settings.color;
    const gradient = lowCtx.createLinearGradient(0, 0, cols, 0);
    const shift = (now / 1000) * 18;
    for (let i = 0; i <= 6; i += 1) {
      gradient.addColorStop(i / 6, `hsl(${(shift + i * 60) % 360} 100% 60%)`);
    }
    return gradient;
  }

  function drawText(now) {
    const text = settings.text.replace(/\r?\n/g, ' ').trim();
    if (!text) return false;

    const font = resolveFont();
    const baseSize = Math.max(4, Math.round(rows * settings.scale));
    const centerY = rows / 2;

    lowCtx.textAlign = 'left';
    lowCtx.textBaseline = 'middle';
    lowCtx.fillStyle = makeFill(now);

    if (settings.mode === 'scroll') {
      lowCtx.font = fontString(baseSize, font);
      const width = lowCtx.measureText(text).width;
      const gap = Math.max(3, Math.round(baseSize * 0.9));
      const cycle = Math.max(1, width + gap);
      const normalized = ((offset % cycle) + cycle) % cycle;
      for (let x = normalized - cycle; x < cols; x += cycle) {
        lowCtx.fillText(text, x, centerY);
      }
    } else if (settings.mode === 'typewriter') {
      const chars = Array.from(text);
      const size = fitSize(text, baseSize, cols * 0.92, font);
      lowCtx.font = fontString(size, font);
      const fullWidth = lowCtx.measureText(text).width;
      const startX = Math.max(0, (cols - fullWidth) / 2);
      const charsPerSecond = 11;
      const hold = 2.4;
      const cycle = chars.length / charsPerSecond + hold;
      const phase = ((typeClock % cycle) + cycle) % cycle;
      const shown = clamp(Math.floor(phase * charsPerSecond), 0, chars.length);
      const part = chars.slice(0, shown).join('');
      lowCtx.fillText(part, startX, centerY);
      const partWidth = lowCtx.measureText(part).width;
      const cursorVisible = !settings.running || (now % 900) < 540;
      if (cursorVisible) {
        const cursorW = Math.max(2, Math.round(size * 0.42));
        const cursorX = Math.min(cols - cursorW, startX + partWidth + size * 0.14);
        lowCtx.fillRect(cursorX, centerY - size * 0.44, cursorW, size * 0.88);
      }
    } else {
      const size = fitSize(text, baseSize, cols * 0.92, font);
      lowCtx.font = fontString(size, font);
      const visible = settings.mode !== 'blink' || !settings.running || (now % 1300) < 900;
      if (visible) {
        const width = lowCtx.measureText(text).width;
        const x = Math.max(0, (cols - width) / 2);
        lowCtx.fillText(text, x, centerY);
      }
    }
    return true;
  }

  function boostTextAlpha() {
    const data = lowCtx.getImageData(0, 0, cols, rows);
    const pixels = data.data;
    for (let i = 3; i < pixels.length; i += 4) {
      const alpha = pixels[i];
      if (alpha) {
        pixels[i] = Math.min(255, Math.round(255 * Math.pow(alpha / 255, 0.58)));
      }
    }
    lowCtx.putImageData(data, 0, 0);
  }

  function hslToRgb(hue, saturation, lightness) {
    const c = (1 - Math.abs(2 * lightness - 1)) * saturation;
    const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
    const m = lightness - c / 2;
    let r = 0;
    let g = 0;
    let b = 0;
    if (hue < 60) {
      r = c;
      g = x;
    } else if (hue < 120) {
      r = x;
      g = c;
    } else if (hue < 180) {
      g = c;
      b = x;
    } else if (hue < 240) {
      g = x;
      b = c;
    } else if (hue < 300) {
      r = x;
      b = c;
    } else {
      r = c;
      b = x;
    }
    return {
      r: Math.round((r + m) * 255),
      g: Math.round((g + m) * 255),
      b: Math.round((b + m) * 255)
    };
  }

  function hexToRgb(hex) {
    const value = hex.replace('#', '');
    return {
      r: parseInt(value.slice(0, 2), 16),
      g: parseInt(value.slice(2, 4), 16),
      b: parseInt(value.slice(4, 6), 16)
    };
  }

  function rebuildImageLow() {
    const img = imageState.img;
    if (!img) {
      imageLowKey = '';
      return;
    }

    const targetHeight = Math.max(2, Math.round(rows * settings.scale));
    let ih = targetHeight;
    let iw = Math.max(2, Math.round(ih * (img.naturalWidth / img.naturalHeight)));
    const maxWidth = 4096;
    if (iw > maxWidth) {
      ih = Math.max(2, Math.round(ih * (maxWidth / iw)));
      iw = maxWidth;
    }

    const key = [imageState.version, iw, ih, settings.imageColor, settings.rainbow, settings.color].join('|');
    if (key === imageLowKey) return;

    imageLow.width = iw;
    imageLow.height = ih;
    imageLowCtx.clearRect(0, 0, iw, ih);
    imageLowCtx.imageSmoothingEnabled = true;
    imageLowCtx.imageSmoothingQuality = 'high';
    imageLowCtx.filter = 'saturate(1.15) brightness(1.06)';
    imageLowCtx.drawImage(img, 0, 0, iw, ih);
    imageLowCtx.filter = 'none';

    if (!settings.imageColor) {
      const data = imageLowCtx.getImageData(0, 0, iw, ih);
      const pixels = data.data;
      const solid = hexToRgb(settings.color);
      const tints = settings.rainbow ? new Array(iw) : null;
      if (tints) {
        for (let x = 0; x < iw; x += 1) {
          tints[x] = hslToRgb((x / iw) * 360, 1, 0.6);
        }
      }
      for (let i = 0; i < pixels.length; i += 4) {
        const alpha = pixels[i + 3] / 255;
        if (!alpha) {
          pixels[i + 3] = 0;
          continue;
        }
        const luminance = (pixels[i] * 0.2126 + pixels[i + 1] * 0.7152 + pixels[i + 2] * 0.0722) / 255;
        const level = Math.min(1, Math.pow(luminance, 0.72) * 1.3);
        const tint = tints ? tints[(i / 4) % iw] : solid;
        pixels[i] = tint.r;
        pixels[i + 1] = tint.g;
        pixels[i + 2] = tint.b;
        pixels[i + 3] = Math.round(level * alpha * 255);
      }
      imageLowCtx.putImageData(data, 0, 0);
    }

    imageLowKey = key;
  }

  function drawImageSource(now) {
    if (!imageState.img) return;
    rebuildImageLow();
    if (!imageLow.width || !imageLow.height) return;

    const visible = settings.mode !== 'blink' || !settings.running || (now % 1300) < 900;
    if (!visible) return;

    const iw = imageLow.width;
    const ih = imageLow.height;

    if (settings.mode === 'scroll') {
      const gap = Math.max(4, Math.round(rows * 0.55));
      const cycle = iw + gap;
      const normalized = ((offset % cycle) + cycle) % cycle;
      const y = Math.round((rows - ih) / 2);
      for (let x = normalized - cycle; x < cols; x += cycle) {
        lowCtx.drawImage(imageLow, Math.round(x), y);
      }
    } else {
      const maxW = cols * 0.96;
      const maxH = rows * 0.96;
      const ratio = Math.min(1, maxW / iw, maxH / ih);
      const dw = Math.max(1, Math.round(iw * ratio));
      const dh = Math.max(1, Math.round(ih * ratio));
      const dx = Math.round((cols - dw) / 2);
      const dy = Math.round((rows - dh) / 2);
      lowCtx.drawImage(imageLow, dx, dy, dw, dh);
    }
  }

  function draw(now) {
    if (!boardW || !boardH) return;

    surfaceCtx.clearRect(0, 0, boardW, boardH);
    glowCtx.clearRect(0, 0, boardW, boardH);
    lowCtx.clearRect(0, 0, cols, rows);

    if (settings.source === 'image') {
      drawImageSource(now);
    } else if (drawText(now) && settings.style === 'dot') {
      boostTextAlpha();
    }

    const plain = settings.style === 'plain';
    const targets = plain ? [surfaceCtx] : [surfaceCtx, glowCtx];
    for (const ctx of targets) {
      ctx.imageSmoothingEnabled = plain;
      ctx.drawImage(low, 0, 0, cols, rows, 0, 0, boardW, boardH);
    }
  }

  function frame(now) {
    const dt = lastTime ? Math.min(0.05, Math.max(0, (now - lastTime) / 1000)) : 0;
    lastTime = now;

    if (settings.running) {
      if (settings.mode === 'scroll') {
        const pxPerCell = settings.style === 'plain' ? clamp(settings.pitch, 5, 12) : 1;
        offset -= settings.speed * dt * pxPerCell;
      } else if (settings.mode === 'typewriter' && settings.source === 'text') {
        typeClock += dt;
      }
    }

    draw(now);
    window.requestAnimationFrame(frame);
  }

  function markTextChanged() {
    typeClock = 0;
    syncHint();
    syncAria();
    saveSettings();
  }

  function toggleRunning() {
    settings.running = !settings.running;
    syncStatus();
    saveSettings();
  }

  function setBrightness(value) {
    settings.brightness = clamp(value, 0.3, 1.5);
    els.board.style.setProperty('--brightness', settings.brightness);
    syncRangeInputs();
    saveSettings();
  }

  function clearImage() {
    if (imageState.url) URL.revokeObjectURL(imageState.url);
    imageState.img = null;
    imageState.url = '';
    imageState.name = '';
    imageState.version += 1;
    imageLowKey = '';
    els.imageThumb.removeAttribute('src');
    els.imagePreview.hidden = true;
    els.imagePick.hidden = false;
    els.imageName.textContent = '';
    els.imageDims.textContent = '';
    syncHint();
    syncAria();
    syncStatus();
  }

  function handleImageFile(file) {
    if (!file || !file.type || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      if (imageState.url) URL.revokeObjectURL(imageState.url);
      imageState.img = img;
      imageState.url = url;
      imageState.name = file.name || '画像';
      imageState.version += 1;
      imageLowKey = '';
      els.imageThumb.src = url;
      els.imagePreview.hidden = false;
      els.imagePick.hidden = true;
      els.imageName.textContent = imageState.name;
      els.imageDims.textContent = `${img.naturalWidth} × ${img.naturalHeight}`;
      settings.source = 'image';
      settings.style = 'plain';
      offset = 0;
      syncSource();
      applyBoardStyle();
      syncHint();
      syncAria();
      saveSettings();
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  }

  function isFullscreen() {
    return document.fullscreenElement === els.shell || els.shell.classList.contains('is-fake-fullscreen');
  }

  function showFullscreenUi() {
    if (!isFullscreen()) return;
    els.shell.classList.add('fs-ui-visible');
    window.clearTimeout(fsTimer);
    fsTimer = window.setTimeout(() => {
      if (isFullscreen()) els.shell.classList.remove('fs-ui-visible');
    }, 3000);
  }

  function hideFullscreenUi() {
    window.clearTimeout(fsTimer);
    els.shell.classList.remove('fs-ui-visible');
  }

  function syncFullscreenLabel() {
    const active = isFullscreen();
    els.fullscreenLabel.textContent = active ? '全画面を終了' : '全画面';
    els.fullscreenIcon.textContent = active ? 'fullscreen_exit' : 'fullscreen';
  }

  function openFakeFullscreen() {
    els.shell.classList.add('is-fake-fullscreen');
    document.body.classList.add('no-scroll');
    syncFullscreenLabel();
    window.requestAnimationFrame(() => {
      resizeBoard();
      showFullscreenUi();
    });
  }

  function closeFakeFullscreen() {
    els.shell.classList.remove('is-fake-fullscreen');
    document.body.classList.remove('no-scroll');
    hideFullscreenUi();
    syncFullscreenLabel();
    window.requestAnimationFrame(resizeBoard);
  }

  async function closeFullscreen() {
    if (els.shell.classList.contains('is-fake-fullscreen')) {
      closeFakeFullscreen();
      return;
    }
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch (error) {
        closeFakeFullscreen();
      }
    }
  }

  async function toggleFullscreen() {
    if (els.shell.classList.contains('is-fake-fullscreen')) {
      closeFakeFullscreen();
      return;
    }
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen();
      } catch (error) {
        closeFakeFullscreen();
      }
      return;
    }
    if (els.shell.requestFullscreen) {
      try {
        await els.shell.requestFullscreen();
        showFullscreenUi();
        return;
      } catch (error) {
      }
    }
    openFakeFullscreen();
  }

  async function openSettingsFromFullscreen() {
    await closeFullscreen();
    window.setTimeout(() => {
      els.panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 160);
  }

  els.message.addEventListener('input', () => {
    settings.text = els.message.value;
    markTextChanged();
  });

  els.presets.addEventListener('click', (event) => {
    const button = event.target.closest('[data-text]');
    if (!button) return;
    settings.text = button.dataset.text;
    els.message.value = settings.text;
    markTextChanged();
  });

  els.sourceTabs.addEventListener('click', (event) => {
    const button = event.target.closest('[data-source]');
    if (!button) return;
    settings.source = button.dataset.source;
    settings.style = settings.source === 'image' ? 'plain' : 'dot';
    offset = 0;
    syncSource();
    applyBoardStyle();
    saveSettings();
  });

  els.styles.addEventListener('click', (event) => {
    const button = event.target.closest('[data-style]');
    if (!button) return;
    settings.style = button.dataset.style;
    offset = 0;
    applyBoardStyle();
    saveSettings();
  });

  els.swatches.addEventListener('click', (event) => {
    const button = event.target.closest('[data-color]');
    if (!button) return;
    settings.color = button.dataset.color;
    settings.rainbow = false;
    syncColorButtons();
    saveSettings();
  });

  els.rainbow.addEventListener('click', () => {
    settings.rainbow = !settings.rainbow;
    syncColorButtons();
    saveSettings();
  });

  els.colorInput.addEventListener('input', () => {
    settings.color = els.colorInput.value;
    settings.rainbow = false;
    syncColorButtons();
    saveSettings();
  });

  els.bgColor.addEventListener('input', () => {
    settings.bg = els.bgColor.value;
    els.board.style.setProperty('--board-bg', settings.bg);
    saveSettings();
  });

  els.fontSelect.addEventListener('change', () => {
    settings.fontId = els.fontSelect.value;
    els.customFont.hidden = settings.fontId !== 'custom';
    if (settings.fontId === 'custom') {
      els.customFont.focus();
    }
    typeClock = 0;
    updateFontPreview();
    ensureSelectedFont();
    saveSettings();
  });

  els.customFont.addEventListener('input', () => {
    settings.customFont = els.customFont.value;
    updateFontPreview();
    saveSettings();
    window.clearTimeout(customFontTimer);
    customFontTimer = window.setTimeout(() => {
      ensureSelectedFont();
    }, 400);
  });

  els.modes.addEventListener('click', (event) => {
    const button = event.target.closest('[data-mode]');
    if (!button || button.disabled) return;
    settings.mode = button.dataset.mode;
    if (settings.mode === 'typewriter') typeClock = 0;
    syncModeButtons();
    saveSettings();
  });

  els.speed.addEventListener('input', () => {
    settings.speed = Number(els.speed.value);
    syncRangeInputs();
    saveSettings();
  });

  els.fsSpeed.addEventListener('input', () => {
    settings.speed = Number(els.fsSpeed.value);
    syncRangeInputs();
    saveSettings();
  });

  els.scale.addEventListener('input', () => {
    settings.scale = Number(els.scale.value) / 100;
    syncRangeInputs();
    saveSettings();
  });

  els.pitch.addEventListener('input', () => {
    settings.pitch = Number(els.pitch.value);
    syncRangeInputs();
    resizeBoard();
    saveSettings();
  });

  els.brightness.addEventListener('input', () => {
    setBrightness(Number(els.brightness.value) / 100);
  });

  els.fsBrightness.addEventListener('input', () => {
    setBrightness(Number(els.fsBrightness.value) / 100);
  });

  els.play.addEventListener('click', toggleRunning);
  els.fsPlay.addEventListener('click', toggleRunning);

  els.imagePick.addEventListener('click', () => els.imageInput.click());

  els.imageInput.addEventListener('change', () => {
    const file = els.imageInput.files && els.imageInput.files[0];
    if (file) handleImageFile(file);
    els.imageInput.value = '';
  });

  els.imageRemove.addEventListener('click', clearImage);

  els.imageColor.addEventListener('change', () => {
    settings.imageColor = els.imageColor.checked;
    imageLowKey = '';
    saveSettings();
  });

  ['dragenter', 'dragover'].forEach((type) => {
    els.imageDrop.addEventListener(type, (event) => {
      event.preventDefault();
      els.imageDrop.classList.add('is-dragging');
    });
  });

  ['dragleave', 'drop'].forEach((type) => {
    els.imageDrop.addEventListener(type, (event) => {
      event.preventDefault();
      els.imageDrop.classList.remove('is-dragging');
    });
  });

  els.imageDrop.addEventListener('drop', (event) => {
    const file = event.dataTransfer && event.dataTransfer.files[0];
    if (file) handleImageFile(file);
  });

  ['dragover', 'drop'].forEach((type) => {
    window.addEventListener(type, (event) => {
      if (event.dataTransfer && Array.from(event.dataTransfer.types || []).includes('Files')) {
        event.preventDefault();
      }
    });
  });

  els.fullscreen.addEventListener('click', toggleFullscreen);
  els.exitFullscreen.addEventListener('click', closeFullscreen);
  els.fsSettings.addEventListener('click', openSettingsFromFullscreen);

  els.shell.addEventListener('pointerdown', () => {
    fsPointerDown = true;
    if (isFullscreen()) showFullscreenUi();
  });

  els.shell.addEventListener('pointermove', () => {
    if (fsPointerDown && isFullscreen()) showFullscreenUi();
  });

  window.addEventListener('pointerup', () => {
    fsPointerDown = false;
  });

  window.addEventListener('pointercancel', () => {
    fsPointerDown = false;
  });

  document.addEventListener('fullscreenchange', () => {
    if (isFullscreen()) {
      showFullscreenUi();
    } else {
      hideFullscreenUi();
    }
    syncFullscreenLabel();
    window.requestAnimationFrame(resizeBoard);
  });

  els.reset.addEventListener('click', () => {
    settings = { ...DEFAULTS };
    offset = 0;
    typeClock = 0;
    applySettings();
    resizeBoard();
    saveSettings();
  });

  document.getElementById('year').textContent = String(new Date().getFullYear());

  populateFonts();
  applySettings();
  syncFullscreenLabel();
  resizeBoard();

  if ('ResizeObserver' in window) {
    observer = new ResizeObserver(() => resizeBoard());
    observer.observe(els.board);
  } else {
    window.addEventListener('resize', resizeBoard);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      updateFontPreview();
      resizeBoard();
    });
  }

  window.requestAnimationFrame(frame);
})();

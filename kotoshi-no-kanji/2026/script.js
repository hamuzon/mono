(() => {
  'use strict';

  const yearMatch = location.pathname.match(/\/(20\d{2})(?:\/|$)/);
  const YEAR = yearMatch ? Number(yearMatch[1]) : 2026;
  const DEFAULT_TOPIC = document.body.dataset.defaultTopic || '嵐';
  const SITE = 'mono.hamusata.f5.si';
  const SHARE_BASE =
    `https://mono.hamusata.f5.si/kotoshi-no-kanji/${YEAR}/`;
  const MAX_TOPIC = 48;
  const MAX_LINES = 6;
  const STORAGE_KEY = 'kotoshi-no-kanji-settings';
  const FONT_UI = [
    '"Potta One"',
    '"Zen Kaku Gothic New"',
    'system-ui',
    '-apple-system',
    '"Segoe UI"',
    '"Hiragino Sans"',
    '"Yu Gothic"',
    '"Noto Sans CJK JP"',
    '"Apple Color Emoji"',
    '"Segoe UI Emoji"',
    '"Noto Color Emoji"',
    '"Segoe UI Symbol"',
    '"Apple Symbols"',
    '"Noto Sans Symbols"',
    '"Noto Sans Symbols 2"',
    'sans-serif',
  ].join(', ');
  const FONT_BRUSH = [
    '"Yuji Syuku"',
    '"Zen Kaku Gothic New"',
    '"Apple Color Emoji"',
    '"Segoe UI Emoji"',
    '"Noto Color Emoji"',
    '"Segoe UI Symbol"',
    '"Apple Symbols"',
    '"Noto Sans Symbols"',
    '"Noto Sans Symbols 2"',
    '"Noto Sans Math"',
    '"Cambria Math"',
    '"Arial Unicode MS"',
    '"Hiragino Sans"',
    '"Yu Gothic"',
    '"Meiryo"',
    '"Noto Sans CJK JP"',
    '"DejaVu Sans"',
    'sans-serif',
    'serif',
  ].join(', ');
  const VIDEO_W = 1080;
  const VIDEO_H = 1350;

  const $ = (id) => document.getElementById(id);

  const paper = $('paper');
  const canvas = $('canvas');
  const ctx = canvas.getContext('2d');
  const guide = $('guide');
  const guideToggle = $('guideToggle');
  const pressureToggle = $('pressureToggle');
  const pressureRow = document.querySelector('.pressure-row');
  const pressureBar = $('pressureBar');
  const brushPreview = $('brushPreview');
  const brushInput = $('brush');
  const brushValue = $('brushValue');
  const guideScaleInput = $('guideScale');
  const guideScaleValue = $('guideScaleValue');
  const guideXInput = $('guideX');
  const guideXValue = $('guideXValue');
  const guideYInput = $('guideY');
  const guideYValue = $('guideYValue');
  const resetGuideBtn = $('resetGuide');
  const kanjiInput = $('kanjiInput');
  const applyBtn = $('applyBtn');
  const resetKanjiBtn = $('resetKanji');
  const undoBtn = $('undoBtn');
  const clearBtn = $('clearBtn');
  const downloadBtn = $('downloadBtn');
  const shareBtn = $('shareBtn');
  const titleKanji = $('titleKanji');
  const pageTitle = $('pageTitle');
  const yearLabel = $('yearLabel');
  const officialLink = $('officialLink');
  const officialText = $('officialText');
  const toastEl = $('toast');
  const yearEl = $('year');
  const videoFormatSelect = $('videoFormat');
  const videoBtn = $('videoBtn');
  const videoLength = $('videoLength');
  const videoHint = $('videoHint');

  const state = {
    topic: DEFAULT_TOPIC,
    strokes: [],
    current: null,
    brush: Number(brushInput.value) || 24,
    pressure: true,
    guideScale: 100,
    guideX: 0,
    guideY: 0,
  };

  const view = { w: 0, h: 0, dpr: 1 };
  let storedTopic = '';
  let activePointer = null;
  let busy = false;
  let toastTimer = 0;
  let videoFormats = [];

  

  function topicLines(text) {
    return String(text || '').split('\n');
  }

  function measureAt100(c, text) {
    c.save();
    c.font = `400 100px ${FONT_BRUSH}`;
    const widths = topicLines(text).map((line) => {
      return c.measureText(line || ' ').width || 1;
    });
    c.restore();
    return Math.max(...widths, 1);
  }

  function guideFontPx(width) {
    const lines = topicLines(state.topic).length;
    const cap = width * 0.66;
    const byWidth = (width * 0.86 * 100) / measureAt100(ctx, state.topic);
    const byHeight = (width * 0.86) / (lines * 1.15);
    return Math.max(12, Math.min(cap, byWidth, byHeight));
  }

  function fitGuide() {
    const width = view.w || paper.getBoundingClientRect().width;
    if (width < 1) return;
    const scaled = guideFontPx(width) * (state.guideScale / 100);
    guide.style.fontSize = `${Math.max(8, Math.round(scaled))}px`;
    guide.style.transform =
      `translate(${state.guideX}%, ${state.guideY}%)`;
  }

  function clampSetting(value, min, max, fallback) {
    if (value === null || value === undefined || value === '') return fallback;
    const number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.min(max, Math.max(min, Math.round(number)));
  }

  function formatGuideOffset(value) {
    return `${value > 0 ? '+' : ''}${value}%`;
  }

  function updateGuideControls() {
    guideScaleInput.value = String(state.guideScale);
    guideScaleValue.textContent = `${state.guideScale}%`;
    guideXInput.value = String(state.guideX);
    guideXValue.textContent = formatGuideOffset(state.guideX);
    guideYInput.value = String(state.guideY);
    guideYValue.textContent = formatGuideOffset(state.guideY);
    resetGuideBtn.hidden =
      state.guideScale === 100 && state.guideX === 0 && state.guideY === 0;
    fitGuide();
  }

  async function loadTopicFonts(text) {
    if (!document.fonts || typeof document.fonts.load !== 'function') return;
    try {
      await Promise.all([
        document.fonts.load(`400 100px ${FONT_BRUSH}`, text),
        document.fonts.load(`400 44px ${FONT_UI}`),
      ]);
      await document.fonts.ready;
    } catch (_) {}
  }

  function saveSettings() {
    try {
      const settings = readSettings();
      const topics =
        settings.topics && typeof settings.topics === 'object'
          ? settings.topics
          : {};

      topics[YEAR] = storedTopic;

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          topics,
          brush: state.brush,
          guide: guideToggle.checked,
          pressure: pressureToggle.checked,
          guideScale: state.guideScale,
          guideX: state.guideX,
          guideY: state.guideY,
          videoFormat: videoFormatSelect.value,
        })
      );
    } catch (_) {}
  }

  function saveTopicSetting(topic) {
    try {
      const settings = readSettings();
      const topics =
        settings.topics && typeof settings.topics === 'object'
          ? settings.topics
          : {};

      topics[YEAR] = topic;
      settings.topics = topics;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (_) {}
  }

  function readSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function resize() {
    const rect = paper.getBoundingClientRect();
    if (rect.width < 1) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    view.w = rect.width;
    view.h = rect.height;
    view.dpr = dpr;

    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    fitGuide();
    updateBrushPreview();

    redraw();
  }

  function redraw() {
    ctx.clearRect(0, 0, view.w, view.h);
    for (const stroke of state.strokes) drawWholeStroke(stroke);
  }

  function drawWholeStroke(stroke) {
    const pts = stroke.points;
    if (!pts.length) return;
    if (pts.length === 1) {
      drawDot(pts[0]);
      return;
    }
    for (let i = 1; i < pts.length; i++) drawSegment(pts[i - 1], pts[i]);
  }

  function pressureFactor(pressure) {
    const p = state.pressure ? pressure : 0.5;
    return 0.45 + 0.95 * p;
  }

  function widthFor(pressure) {
    return Math.max(0.9, state.brush * (view.w / 1000) * pressureFactor(pressure));
  }

  function updateBrushPreview() {
    const diameter = Math.max(4, state.brush * (view.w / 1000) * pressureFactor(0.5));
    brushPreview.style.width = `${diameter}px`;
    brushPreview.style.height = `${diameter}px`;
  }

  function moveBrushPreview(e) {
    const rect = paper.getBoundingClientRect();
    brushPreview.style.left = `${e.clientX - rect.left}px`;
    brushPreview.style.top = `${e.clientY - rect.top}px`;
  }

  function updatePressureMeter(value) {
    if (!state.pressure) {
      pressureBar.style.width = '0%';
      return;
    }
    const p = Math.min(1, Math.max(0, Number(value) || 0));
    pressureBar.style.width = `${Math.round(p * 100)}%`;
  }

  function drawSegment(a, b) {
    ctx.strokeStyle = 'rgba(26, 19, 16, 0.94)';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = widthFor((a.p + b.p) / 2);
    ctx.beginPath();
    ctx.moveTo(a.x * view.w, a.y * view.h);
    ctx.lineTo(b.x * view.w, b.y * view.h);
    ctx.stroke();
  }

  function drawDot(p) {
    ctx.fillStyle = 'rgba(26, 19, 16, 0.94)';
    ctx.beginPath();
    ctx.arc(p.x * view.w, p.y * view.h, widthFor(p.p) / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function pointFromEvent(e) {
    const rect = paper.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
      p: e.pressure > 0 ? e.pressure : 0.5,
    };
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (activePointer !== null) return;

    e.preventDefault();
    activePointer = e.pointerId;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (_) {}

    const point = pointFromEvent(e);
    const stroke = { points: [point] };
    state.strokes.push(stroke);
    state.current = stroke;
    brushPreview.classList.remove('visible');
    if (e.pointerType === 'pen') updatePressureMeter(e.pressure);
    drawDot(point);
  });

  canvas.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'touch') return;
    moveBrushPreview(e);
    brushPreview.classList.add('visible');
  });

  canvas.addEventListener('pointerleave', () => {
    brushPreview.classList.remove('visible');
  });

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    moveBrushPreview(e);
    if (activePointer === null) brushPreview.classList.add('visible');
    if (e.pointerType === 'pen' && e.buttons > 0) updatePressureMeter(e.pressure);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId !== activePointer || !state.current) return;
    e.preventDefault();

    const events = typeof e.getCoalescedEvents === 'function'
      ? e.getCoalescedEvents()
      : [];
    const list = events.length ? events : [e];

    for (const ev of list) {
      const point = pointFromEvent(ev);
      const pts = state.current.points;
      const last = pts[pts.length - 1];
      const dx = point.x - last.x;
      const dy = point.y - last.y;
      if (dx * dx + dy * dy < 0.0000015) continue;
      pts.push(point);
      drawSegment(last, point);
    }
  });

  function endStroke(e) {
    if (e.pointerId !== activePointer) return;
    activePointer = null;
    state.current = null;
    updatePressureMeter(0);
    updateButtons();
    updateVideoLength();
  }

  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointercancel', endStroke);
  canvas.addEventListener('lostpointercapture', endStroke);

  

  function updateButtons() {
    const empty = state.strokes.length === 0;
    undoBtn.disabled = empty || busy;
    clearBtn.disabled = empty || busy;
    videoBtn.disabled = empty || !videoFormats.length || busy;
  }

  function undo() {
    if (!state.strokes.length) return;
    state.strokes.pop();
    redraw();
    updateButtons();
    updateVideoLength();
  }

  function clearAll() {
    if (!state.strokes.length) return;
    state.strokes = [];
    state.current = null;
    redraw();
    updateButtons();
    updateVideoLength();
    toast('ぜんぶ消しました');
  }

  undoBtn.addEventListener('click', undo);
  clearBtn.addEventListener('click', clearAll);

  brushInput.addEventListener('input', () => {
    state.brush = Number(brushInput.value);
    brushValue.textContent = String(state.brush);
    updateBrushPreview();
    saveSettings();
  });

  pressureToggle.addEventListener('change', () => {
    state.pressure = pressureToggle.checked;
    pressureRow.classList.toggle('off', !state.pressure);
    if (!state.pressure) updatePressureMeter(0);
    redraw();
    updateBrushPreview();
    saveSettings();
  });

  guideToggle.addEventListener('change', () => {
    guide.classList.toggle('hidden', !guideToggle.checked);
    saveSettings();
  });

  guideScaleInput.addEventListener('input', () => {
    state.guideScale = clampSetting(guideScaleInput.value, 30, 150, 100);
    updateGuideControls();
    saveSettings();
  });

  guideXInput.addEventListener('input', () => {
    state.guideX = clampSetting(guideXInput.value, -40, 40, 0);
    updateGuideControls();
    saveSettings();
  });

  guideYInput.addEventListener('input', () => {
    state.guideY = clampSetting(guideYInput.value, -40, 40, 0);
    updateGuideControls();
    saveSettings();
  });

  resetGuideBtn.addEventListener('click', () => {
    state.guideScale = 100;
    state.guideX = 0;
    state.guideY = 0;
    updateGuideControls();
    saveSettings();
  });

  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName ? e.target.tagName : '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      undo();
    }
  });

  

  function graphemes(text) {
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      const segmenter = new Intl.Segmenter('ja', { granularity: 'grapheme' });
      return Array.from(segmenter.segment(text), (part) => part.segment);
    }
    return Array.from(text);
  }

  function normalizeTopic(raw) {
    const lines = String(raw || '')
      .replace(/\r\n?/g, '\n')
      .replace(/\t/g, '  ')
      .split('\n')
      .map((line) => line.replace(/\s+$/g, ''));

    while (lines.length && !lines[0].trim()) lines.shift();
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop();

    const kept = [];
    for (const line of lines) {
      if (!line.trim() && !(kept[kept.length - 1] || '').trim()) continue;
      kept.push(line);
      if (kept.length >= MAX_LINES) break;
    }

    let result = '';
    let count = 0;
    for (const part of graphemes(kept.join('\n'))) {
      if (part !== '\n') {
        if (count >= MAX_TOPIC) break;
        count += 1;
      }
      result += part;
    }

    return result.replace(/[ \n]+$/g, '');
  }

  function topicTag() {
    return state.topic.replace(/[^\p{L}\p{N}_]/gu, '');
  }

  function updateHeading(topic) {
    yearLabel.textContent = `${YEAR}年の`;
    pageTitle.textContent = topic === DEFAULT_TOPIC ? '今年の漢字' : topic;
    titleKanji.textContent = topic;
    document.title = `${YEAR}年の今年の漢字 @hamusata`;
    resetKanjiBtn.textContent = `↺ ${DEFAULT_TOPIC}に戻す`;
    resetKanjiBtn.hidden = topic === DEFAULT_TOPIC;
    officialLink.hidden = topic !== DEFAULT_TOPIC;
    officialLink.href =
      `https://www.kanken.or.jp/kotoshinokanji/former/${YEAR}.html`;
    officialText.textContent = `「${DEFAULT_TOPIC}」の理由とランキング`;
  }

  function syncTopicUrl(topic) {
    try {
      const next = new URL(location.href);

      next.searchParams.delete('kanji');

      if (topic === DEFAULT_TOPIC) {
        next.searchParams.delete('moji');
      } else {
        next.searchParams.set('moji', topic);
      }

      history.replaceState(null, '', next.toString());
    } catch (_) {}
  }

  function setTopic(topic, options = {}) {
    state.topic = topic;
    storedTopic = topic;
    guide.textContent = topic;
    kanjiInput.value = topic;
    updateHeading(topic);
    fitGuide();
    loadTopicFonts(topic).then(fitGuide);
    saveSettings();

    if (state.strokes.length) {
      state.strokes = [];
      state.current = null;
      redraw();
      updateButtons();
      updateVideoLength();
    }

    syncTopicUrl(topic);

    if (!options.silent) toast(`お題を「${topic}」にしました`);
  }

  function applyInput() {
    const topic = normalizeTopic(kanjiInput.value);

    if (!topic) {
      kanjiInput.classList.remove('shake');
      void kanjiInput.offsetWidth;
      kanjiInput.classList.add('shake');
      toast('文字を入力してね');
      return;
    }

    if (topic === state.topic) {
      kanjiInput.value = topic;
      syncTopicUrl(topic);
      fitGuide();
      toast(`すでに「${topic}」だよ`);
      return;
    }

    setTopic(topic);
  }

  applyBtn.addEventListener('click', applyInput);
  kanjiInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      applyInput();
    }
  });

  resetKanjiBtn.addEventListener('click', () => {
    if (state.topic !== DEFAULT_TOPIC) setTopic(DEFAULT_TOPIC);
  });

  

  function shareText() {
    if (state.topic === DEFAULT_TOPIC) {
      return `${YEAR}年の今年の漢字は「${state.topic}」でした。`;
    }

    return `${YEAR}年の今年の漢字のお題は「${state.topic}」でした。`;
  }

  function sharePageUrl() {
    if (state.topic === DEFAULT_TOPIC) return SHARE_BASE;

    return `${SHARE_BASE}?moji=${encodeURIComponent(state.topic)}`;
  }

  function hashtagList() {
    const tag = topicTag();
    const tags = [];

    if (state.topic === DEFAULT_TOPIC) tags.push('今年の漢字');
    if (tag && tag !== '今年の漢字') tags.push(tag);

    return tags;
  }

  function hashtagLine() {
    return hashtagList()
      .map((tag) => `#${tag}`)
      .join('  ');
  }

  function intentUrl() {
    const query = new URLSearchParams({
      text: shareText(),
      url: sharePageUrl(),
      hashtags: hashtagList().join(','),
    });
    return `https://x.com/intent/post?${query.toString()}`;
  }

  

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    if (typeof c.roundRect === 'function') {
      c.roundRect(x, y, w, h, r);
      return;
    }
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  function paintBlob(c, x, y, radius, rgb) {
    const gradient = c.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, `rgba(${rgb}, 0.85)`);
    gradient.addColorStop(1, `rgba(${rgb}, 0)`);
    c.fillStyle = gradient;
    c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  function textBlockFont(c, text, maxWidth, maxHeight, cap) {
    const lines = topicLines(text).length;
    const byWidth = (maxWidth * 100) / measureAt100(c, text);
    const byHeight = maxHeight / (lines * 1.15);
    return Math.max(12, Math.min(cap, byWidth, byHeight));
  }

  function paintTextBlock(c, text, centerX, centerY, maxWidth, maxHeight, cap, scale = 1) {
    const lines = topicLines(text);
    const fontSize = textBlockFont(c, text, maxWidth, maxHeight, cap) * scale;
    const lineHeight = fontSize * 1.15;
    const firstY = centerY - ((lines.length - 1) * lineHeight) / 2;

    c.save();
    c.font = `400 ${fontSize}px ${FONT_BRUSH}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    lines.forEach((line, index) => {
      c.fillText(line, centerX, firstY + index * lineHeight);
    });
    c.restore();
    return fontSize;
  }

  function paintStrokes(c, offsetX, offsetY, size) {
    const unit = size / 1000;

    c.save();
    c.translate(offsetX, offsetY);
    c.strokeStyle = 'rgba(26, 19, 16, 0.94)';
    c.fillStyle = 'rgba(26, 19, 16, 0.94)';
    c.lineCap = 'round';
    c.lineJoin = 'round';

    for (const stroke of state.strokes) {
      const pts = stroke.points;
      if (!pts.length) continue;

      if (pts.length === 1) {
        const p = pts[0];
        const radius = Math.max(1, state.brush * unit * pressureFactor(p.p)) / 2;
        c.beginPath();
        c.arc(p.x * size, p.y * size, radius, 0, Math.PI * 2);
        c.fill();
        continue;
      }

      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        c.lineWidth = Math.max(1, state.brush * unit * pressureFactor((a.p + b.p) / 2));
        c.beginPath();
        c.moveTo(a.x * size, a.y * size);
        c.lineTo(b.x * size, b.y * size);
        c.stroke();
      }
    }

    c.restore();
  }

  function paintCardBase(g, W, H, withGuide) {
    const bg = g.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#f7eaff');
    bg.addColorStop(1, '#fde2ea');
    g.fillStyle = bg;
    g.fillRect(0, 0, W, H);

    paintBlob(g, 830, 150, 560, '175, 109, 255');
    paintBlob(g, 150, 1180, 560, '255, 100, 180');
    paintBlob(g, 620, 760, 460, '255, 235, 170');

    g.textAlign = 'center';
    g.textBaseline = 'middle';

    g.fillStyle = '#4a2b52';
    g.font = `400 44px ${FONT_UI}`;
    g.fillText(
      state.topic === DEFAULT_TOPIC
        ? `${YEAR}年の今年の漢字`
        : `${YEAR}年の`,
      W / 2,
      92
    );

    const px = 90;
    const py = 146;
    const ps = 900;
    const radius = 36;

    g.save();
    g.shadowColor = 'rgba(60, 30, 80, 0.35)';
    g.shadowBlur = 50;
    g.shadowOffsetY = 26;
    roundRect(g, px, py, ps, ps, radius);
    g.fillStyle = '#fbf7ee';
    g.fill();
    g.restore();

    g.save();
    roundRect(g, px, py, ps, ps, radius);
    g.clip();

    g.fillStyle = 'rgba(120, 90, 70, 0.035)';
    for (let y = py; y < py + ps; y += 4) g.fillRect(px, y, ps, 1);

    g.fillStyle = 'rgba(184, 55, 42, 0.1)';
    g.fillRect(px + ps / 2 - 1, py, 2, ps);
    g.fillRect(px, py + ps / 2 - 1, ps, 2);

    if (withGuide) {
      g.save();
      g.globalAlpha = 0.55;
      g.fillStyle = 'rgba(70, 48, 40, 0.22)';
      paintTextBlock(
        g,
        state.topic,
        px + ps / 2 + (state.guideX / 100) * ps,
        py + ps / 2 + (state.guideY / 100) * ps,
        ps * 0.86,
        ps * 0.86,
        ps * 0.66,
        state.guideScale / 100
      );
      g.restore();
    }

    g.restore();

    return { px, py, ps, radius };
  }

  function paintCardOverlay(g, W, H, layout, showCredit = true) {
    const { px, py, ps } = layout;

    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#3a2b3f';
    paintTextBlock(g, `「${state.topic}」`, W / 2, 1150, W - 140, 118, 104);

    g.fillStyle = 'rgba(58, 43, 63, 0.78)';
    g.font = `700 30px ${FONT_UI}`;
    g.fillText(hashtagLine(), W / 2, 1226);

    if (showCredit) {
      g.fillStyle = 'rgba(58, 43, 63, 0.55)';
      g.font = `400 26px ${FONT_UI}`;
      g.fillText(`@hamusata  ·  ${SITE}`, W / 2, 1280);
    }
  }

  async function loadFonts() {
    await loadTopicFonts(state.topic);
  }

  async function buildShareImage() {
    await loadFonts();

    const c = document.createElement('canvas');
    c.width = VIDEO_W;
    c.height = VIDEO_H;
    const g = c.getContext('2d');

    const layout = paintCardBase(g, VIDEO_W, VIDEO_H, false);

    g.save();
    roundRect(g, layout.px, layout.py, layout.ps, layout.ps, layout.radius);
    g.clip();
    paintStrokes(g, layout.px, layout.py, layout.ps);
    g.restore();

    paintCardOverlay(g, VIDEO_W, VIDEO_H, layout, false);
    return c;
  }

  function canvasToBlob(c) {
    return new Promise((resolve, reject) => {
      c.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to create image'));
      }, 'image/png');
    });
  }

  function safeName(text) {
    const cleaned = String(text)
      .replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return graphemes(cleaned).slice(0, 24).join('') || 'kanji';
  }

  function buildFileName(ext) {
    const now = new Date();
    const pad = (value) => String(value).padStart(2, '0');
    const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const time = `${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
    const prefix =
      state.topic === DEFAULT_TOPIC ? `${YEAR}年の今年の漢字` : `${YEAR}年の`;

    return `${prefix}-${safeName(state.topic)}-_${date}_${time}.${ext}`;
  }

  async function saveImage() {
    const c = await buildShareImage();
    const blob = await canvasToBlob(c);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = buildFileName('png');
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 15000);
    toast('画像を保存しました');
  }

  async function runBusy(btn, task) {
    if (busy) return;
    busy = true;
    updateButtons();
    btn.disabled = true;
    try {
      await task();
    } catch (err) {
      console.error(err);
      toast('うまくいきませんでした。もう一度試してね');
    } finally {
      busy = false;
      btn.disabled = false;
      updateButtons();
    }
  }

  downloadBtn.addEventListener('click', () => runBusy(downloadBtn, saveImage));

  shareBtn.addEventListener('click', async () => {
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    if (isMobile && typeof navigator.share === 'function' && typeof navigator.canShare === 'function') {
      let shared = false;

      await runBusy(shareBtn, async () => {
        const c = await buildShareImage();
        const blob = await canvasToBlob(c);
        const file = new File([blob], `kanji-${YEAR}-${safeName(state.topic)}.png`, { type: 'image/png' });

        if (navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({ files: [file], text: shareText() });
            shared = true;
          } catch (err) {
            if (err && err.name === 'AbortError') shared = true;
            else console.warn(err);
          }
        }
      });

      if (shared) return;
    }

    window.open(intentUrl(), '_blank', 'noopener,noreferrer');
    toast('画像を保存して、ポストに添付してね');
  });

  

  const VIDEO_CANDIDATES = [
    { mime: 'video/mp4;codecs=avc1.42E01E', ext: 'mp4', label: 'MP4（H.264）', group: 'mp4' },
    { mime: 'video/mp4;codecs=avc1', ext: 'mp4', label: 'MP4（H.264）', group: 'mp4' },
    { mime: 'video/mp4', ext: 'mp4', label: 'MP4', group: 'mp4' },
    { mime: 'video/webm;codecs=vp9', ext: 'webm', label: 'WebM（VP9）', group: 'vp9' },
    { mime: 'video/webm;codecs=vp8', ext: 'webm', label: 'WebM（VP8）', group: 'vp8' },
    { mime: 'video/webm', ext: 'webm', label: 'WebM', group: 'webm' },
  ];

  function setupVideoFormats() {
    videoFormats = [];
    videoFormatSelect.innerHTML = '';

    if (!window.MediaRecorder || typeof HTMLCanvasElement.prototype.captureStream !== 'function') {
      const option = document.createElement('option');
      option.textContent = '動画非対応';
      videoFormatSelect.appendChild(option);
      videoFormatSelect.disabled = true;
      videoBtn.disabled = true;
      videoHint.textContent = 'このブラウザは動画の保存に対応していません。';
      return;
    }

    const seen = new Set();
    for (const candidate of VIDEO_CANDIDATES) {
      if (seen.has(candidate.group)) continue;
      let supported = false;
      try {
        supported = MediaRecorder.isTypeSupported(candidate.mime);
      } catch (_) {
        supported = false;
      }
      if (!supported) continue;
      seen.add(candidate.group);
      videoFormats.push(candidate);
    }

    if (!videoFormats.length) {
      const option = document.createElement('option');
      option.textContent = '動画非対応';
      videoFormatSelect.appendChild(option);
      videoFormatSelect.disabled = true;
      videoBtn.disabled = true;
      videoHint.textContent = 'このブラウザは動画の保存に対応していません。';
      return;
    }

    for (let i = 0; i < videoFormats.length; i++) {
      const option = document.createElement('option');
      option.value = String(i);
      option.textContent = videoFormats[i].label;
      videoFormatSelect.appendChild(option);
    }

    videoFormatSelect.value = '0';
    videoFormatSelect.disabled = false;
    videoHint.textContent = videoFormats[0].ext === 'mp4'
      ? '書いた順番を再現した動画を作ります（MP4 / WebM）。'
      : 'この環境ではMP4に未対応のため、WebMで保存します。';
  }

  function polylineLength(points) {
    let total = 0;
    for (let i = 1; i < points.length; i++) {
      total += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    }
    return total;
  }

  function buildTimeline() {
    const strokes = state.strokes.filter((stroke) => stroke.points.length > 0);
    if (!strokes.length) return { segments: [], duration: 0 };

    const lengths = strokes.map((stroke) => Math.max(0.0001, polylineLength(stroke.points)));
    const totalLength = lengths.reduce((a, b) => a + b, 0);
    const drawSeconds = Math.min(9, Math.max(3, totalLength * 1.6));
    const gap = 0.16;
    let cursor = 0.7;
    const segments = [];

    strokes.forEach((stroke, index) => {
      const duration = Math.max(0.22, (lengths[index] / totalLength) * drawSeconds);
      const pts = stroke.points;
      const cumulative = [0];
      for (let i = 1; i < pts.length; i++) {
        cumulative.push(
          cumulative[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y)
        );
      }
      const strokeLength = cumulative[cumulative.length - 1] || 1;
      const times = cumulative.map((d) => cursor + (d / strokeLength) * duration);
      segments.push({ stroke, times, start: cursor });
      cursor += duration + gap;
    });

    return { segments, duration: cursor + 1.2 };
  }

  function updateVideoLength() {
    const { duration } = buildTimeline();
    videoLength.textContent = duration ? `約${Math.ceil(duration)}秒` : '0秒';
  }

  function paintTimeline(g, offsetX, offsetY, size, timeline, time) {
    const unit = size / 1000;

    g.save();
    g.translate(offsetX, offsetY);
    g.strokeStyle = 'rgba(26, 19, 16, 0.94)';
    g.fillStyle = 'rgba(26, 19, 16, 0.94)';
    g.lineCap = 'round';
    g.lineJoin = 'round';

    for (const segment of timeline.segments) {
      if (time < segment.start) break;

      const pts = segment.stroke.points;
      if (!pts.length) continue;

      g.beginPath();
      g.arc(
        pts[0].x * size,
        pts[0].y * size,
        Math.max(1, state.brush * unit * pressureFactor(pts[0].p)) / 2,
        0,
        Math.PI * 2
      );
      g.fill();

      if (pts.length === 1) continue;

      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const bTime = segment.times[i];

        if (time < bTime) {
          const aTime = segment.times[i - 1];
          const span = bTime - aTime;
          const progress = span > 0 ? Math.min(1, Math.max(0, (time - aTime) / span)) : 1;
          if (progress > 0) {
            const x = a.x + (b.x - a.x) * progress;
            const y = a.y + (b.y - a.y) * progress;
            const pressure = a.p + (b.p - a.p) * progress;
            g.lineWidth = Math.max(1, state.brush * unit * pressureFactor(pressure));
            g.beginPath();
            g.moveTo(a.x * size, a.y * size);
            g.lineTo(x * size, y * size);
            g.stroke();
          }
          break;
        }

        g.lineWidth = Math.max(1, state.brush * unit * pressureFactor((a.p + b.p) / 2));
        g.beginPath();
        g.moveTo(a.x * size, a.y * size);
        g.lineTo(b.x * size, b.y * size);
        g.stroke();
      }
    }

    g.restore();
  }

  function renderVideoFrame(g, timeline, time) {
    const layout = paintCardBase(g, VIDEO_W, VIDEO_H, true);

    g.save();
    roundRect(g, layout.px, layout.py, layout.ps, layout.ps, layout.radius);
    g.clip();
    paintTimeline(g, layout.px, layout.py, layout.ps, timeline, time);
    g.restore();

    paintCardOverlay(g, VIDEO_W, VIDEO_H, layout, false);
  }

  async function saveVideo() {
    if (!state.strokes.length) {
      toast('まずは紙に書いてみよう');
      return;
    }

    const format = videoFormats[Number(videoFormatSelect.value)] || videoFormats[0];
    if (!format) {
      toast('このブラウザは動画の保存に対応していません');
      return;
    }

    const originalLabel = videoBtn.textContent;
    videoBtn.textContent = '作成中…';
    videoBtn.disabled = true;
    busy = true;
    updateButtons();

    try {
      const timeline = buildTimeline();
      const videoCanvas = document.createElement('canvas');
      videoCanvas.width = VIDEO_W;
      videoCanvas.height = VIDEO_H;
      const g = videoCanvas.getContext('2d');

      renderVideoFrame(g, timeline, 0);

      const stream = videoCanvas.captureStream(30);
      const recorder = new MediaRecorder(stream, {
        mimeType: format.mime,
        videoBitsPerSecond: 8000000,
      });
      const chunks = [];
      recorder.addEventListener('dataavailable', (event) => {
        if (event.data && event.data.size) chunks.push(event.data);
      });
      const stopped = new Promise((resolve) => recorder.addEventListener('stop', resolve));

      recorder.start(200);
      const start = performance.now();

      await new Promise((resolve) => {
        const tick = (now) => {
          const elapsed = (now - start) / 1000;
          renderVideoFrame(g, timeline, Math.min(elapsed, timeline.duration));
          if (elapsed >= timeline.duration) resolve();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });

      await new Promise((resolve) => setTimeout(resolve, 150));
      recorder.stop();
      await stopped;
      stream.getTracks().forEach((track) => track.stop());

      if (!chunks.length) throw new Error('No video data');

      const blob = new Blob(chunks, { type: format.mime.split(';')[0] });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = buildFileName(format.ext);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 20000);
      toast(`動画を保存しました（${format.label}）`);
    } catch (err) {
      console.error(err);
      toast('動画の作成に失敗しました');
    } finally {
      busy = false;
      videoBtn.textContent = originalLabel;
      updateButtons();
    }
  }

  videoBtn.addEventListener('click', saveVideo);
  videoFormatSelect.addEventListener('change', saveSettings);

  

  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  function init() {
    const params = new URLSearchParams(location.search);

    if (params.has('kanji')) {
      const legacy = normalizeTopic(params.get('kanji') || '');
      const next = new URL(location.href);

      next.searchParams.delete('kanji');

      if (legacy && !next.searchParams.has('moji')) {
        if (legacy !== DEFAULT_TOPIC) {
          next.searchParams.set('moji', legacy);
        } else {
          saveTopicSetting(DEFAULT_TOPIC);
        }
      } else if (
        normalizeTopic(next.searchParams.get('moji') || '') ===
        DEFAULT_TOPIC
      ) {
        next.searchParams.delete('moji');
        saveTopicSetting(DEFAULT_TOPIC);
      }

      location.replace(next.toString());
      return;
    }

    const settings = readSettings();
    const fromUrl = normalizeTopic(params.get('moji') || '');
    const savedTopics =
      settings.topics && typeof settings.topics === 'object'
        ? settings.topics
        : {};
    const legacyTopic = YEAR === 2026 ? settings.topic : '';

    storedTopic = normalizeTopic(savedTopics[YEAR] || legacyTopic || '');

    if (params.has('moji') && fromUrl === DEFAULT_TOPIC) {
      storedTopic = DEFAULT_TOPIC;
      saveTopicSetting(DEFAULT_TOPIC);
      syncTopicUrl(DEFAULT_TOPIC);
    }

    const initial = fromUrl || storedTopic || DEFAULT_TOPIC;

    if (Number.isFinite(Number(settings.brush))) {
      const brush = Math.min(60, Math.max(6, Number(settings.brush)));
      state.brush = brush;
      brushInput.value = String(brush);
    }
    if (typeof settings.guide === 'boolean') {
      guideToggle.checked = settings.guide;
    }
    if (typeof settings.pressure === 'boolean') {
      pressureToggle.checked = settings.pressure;
      state.pressure = settings.pressure;
    }
    state.guideScale = clampSetting(settings.guideScale, 30, 150, 100);
    state.guideX = clampSetting(settings.guideX, -40, 40, 0);
    state.guideY = clampSetting(settings.guideY, -40, 40, 0);

    state.topic = initial;
    guide.textContent = initial;
    guide.classList.toggle('hidden', !guideToggle.checked);
    pressureRow.classList.toggle('off', !state.pressure);
    kanjiInput.value = initial;
    updateHeading(initial);
    yearEl.textContent = String(YEAR);
    brushValue.textContent = String(state.brush);
    updateGuideControls();

    setupVideoFormats();
    if (
      settings.videoFormat !== undefined &&
      videoFormats[Number(settings.videoFormat)]
    ) {
      videoFormatSelect.value = String(settings.videoFormat);
    }
    updateButtons();
    updateVideoLength();
    resize();

    if ('ResizeObserver' in window) {
      new ResizeObserver(resize).observe(paper);
    }
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);

    const showGuide = () => {
      fitGuide();
      guide.classList.add('ready');
    };
    loadTopicFonts(initial).then(showGuide);
    setTimeout(showGuide, 900);
  }

  init();
})();

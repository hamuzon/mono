(() => {
  'use strict';

  const YEAR = 2026;
  const SITE = 'mono.hamusata.f5.si';
  const SHARE_BASE = 'https://mono.hamusata.f5.si/kotoshi-no-kanji/';
  const MAX_TOPIC = 4;
  const FONT_UI = '"Potta One", "Zen Kaku Gothic New", sans-serif';
  const FONT_BRUSH = '"Yuji Syuku", serif';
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
  const kanjiInput = $('kanjiInput');
  const applyBtn = $('applyBtn');
  const resetKanjiBtn = $('resetKanji');
  const undoBtn = $('undoBtn');
  const clearBtn = $('clearBtn');
  const downloadBtn = $('downloadBtn');
  const shareBtn = $('shareBtn');
  const titleKanji = $('titleKanji');
  const toastEl = $('toast');
  const yearEl = $('year');
  const videoFormatSelect = $('videoFormat');
  const videoBtn = $('videoBtn');
  const videoLength = $('videoLength');
  const videoHint = $('videoHint');

  const state = {
    topic: '嵐',
    strokes: [],
    current: null,
    brush: Number(brushInput.value) || 24,
    pressure: true,
  };

  const view = { w: 0, h: 0, dpr: 1 };
  let activePointer = null;
  let busy = false;
  let toastTimer = 0;
  let videoFormats = [];

  

  function guideFontPx(width) {
    const base = width * 0.66;
    if (Array.from(state.topic).length <= 1) return base;
    ctx.save();
    ctx.font = `400 ${base}px ${FONT_BRUSH}`;
    const measured = ctx.measureText(state.topic).width || 1;
    ctx.restore();
    return Math.min(base, (width * 0.82 * base) / measured);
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

    guide.style.fontSize = `${Math.round(guideFontPx(rect.width))}px`;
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
  });

  pressureToggle.addEventListener('change', () => {
    state.pressure = pressureToggle.checked;
    pressureRow.classList.toggle('off', !state.pressure);
    if (!state.pressure) updatePressureMeter(0);
    redraw();
    updateBrushPreview();
  });

  guideToggle.addEventListener('change', () => {
    guide.classList.toggle('hidden', !guideToggle.checked);
  });

  window.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName ? e.target.tagName : '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      undo();
    }
  });

  

  function normalizeTopic(raw) {
    const compact = String(raw || '').replace(/\s+/g, '');
    return Array.from(compact).slice(0, MAX_TOPIC).join('');
  }

  function topicTag() {
    return state.topic.replace(/[^\p{L}\p{N}_]/gu, '');
  }

  function setTopic(topic, options = {}) {
    state.topic = topic;
    guide.textContent = topic;
    titleKanji.textContent = topic;
    kanjiInput.value = topic;
    document.title = `「${topic}」 - ${YEAR}年 今年の漢字 | @hamusata`;
    resetKanjiBtn.hidden = topic === '嵐';

    if (state.strokes.length) {
      state.strokes = [];
      state.current = null;
      redraw();
      updateButtons();
      updateVideoLength();
    }

    try {
      history.replaceState(null, '', location.pathname);
    } catch (_) {}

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
      toast(`すでに「${topic}」だよ`);
      return;
    }

    setTopic(topic);
  }

  applyBtn.addEventListener('click', applyInput);
  kanjiInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      applyInput();
    }
  });

  resetKanjiBtn.addEventListener('click', () => {
    if (state.topic !== '嵐') setTopic('嵐');
  });

  

  function shareText() {
    return `${YEAR}年の今年の漢字は「${state.topic}」でした。`;
  }

  function sharePageUrl() {
    return `${SHARE_BASE}?kanji=${encodeURIComponent(state.topic)}`;
  }

  function hashtagLine() {
    const tag = topicTag();
    return tag ? `#今年の漢字  #${tag}` : '#今年の漢字';
  }

  function intentUrl() {
    const tag = topicTag();
    const query = new URLSearchParams({
      text: shareText(),
      url: sharePageUrl(),
      hashtags: tag ? `今年の漢字,${tag}` : '今年の漢字',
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

  function fitTextFont(c, text, box, baseRatio, maxRatio) {
    const base = box * baseRatio;
    c.font = `400 ${base}px ${FONT_BRUSH}`;
    const measured = c.measureText(text).width || 1;
    const max = box * maxRatio;
    return measured > max ? base * (max / measured) : base;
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
    g.fillText(`${YEAR}年 今年の漢字`, W / 2, 92);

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
      const fontSize = fitTextFont(g, state.topic, ps, 0.66, 0.82);
      g.fillStyle = 'rgba(70, 48, 40, 0.12)';
      g.font = `400 ${fontSize}px ${FONT_BRUSH}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(state.topic, px + ps / 2, py + ps / 2);
    }

    g.restore();

    return { px, py, ps, radius };
  }

  function paintCardOverlay(g, W, H, layout, showCredit = true) {
    const { px, py, ps } = layout;

    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = '#3a2b3f';
    g.font = `400 104px ${FONT_BRUSH}`;
    g.fillText(`「${state.topic}」`, W / 2, 1158);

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
    try {
      await Promise.all([
        document.fonts.load(`400 100px ${FONT_BRUSH}`),
        document.fonts.load(`400 44px ${FONT_UI}`),
      ]);
      await document.fonts.ready;
    } catch (_) {}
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
    return String(text).replace(/[\\/:*?"<>|\u0000-\u001f]/g, '').slice(0, 24) || 'kanji';
  }

  function buildFileName(ext) {
    const now = new Date();
    const pad = (value) => String(value).padStart(2, '0');
    const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const time = `${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
    return `今年の漢字-${safeName(state.topic)}-_${date}_${time}.${ext}`;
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

  

  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  function init() {
    const params = new URLSearchParams(location.search);
    const initial = normalizeTopic(params.get('kanji') || '') || '嵐';

    state.topic = initial;
    guide.textContent = initial;
    titleKanji.textContent = initial;
    kanjiInput.value = initial;
    document.title = `「${initial}」 - ${YEAR}年 今年の漢字 | @hamusata`;
    resetKanjiBtn.hidden = initial === '嵐';
    yearEl.textContent = String(YEAR);
    brushValue.textContent = String(state.brush);

    setupVideoFormats();
    updateButtons();
    updateVideoLength();
    resize();

    if ('ResizeObserver' in window) {
      new ResizeObserver(resize).observe(paper);
    }
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(resize).catch(() => {});
    }
  }

  init();
})();

(() => {
  "use strict";

  const SETTINGS_KEY = "mono-decibel-meter-settings-v5";
  const HISTORY_MS = 60000;
  const DB_MIN = 0;
  const DB_MAX = 120;
  const METER_BIN_INDEX = 8;
  const METER_BIN_COUNT = 16;
  const QUALITY_INTERVAL = { low: 120, normal: 60, high: 33 };
  const QUALITY_DPR = { low: 1, normal: 1.5, high: 2 };
  const GAIN_VALUES = { min: 1, mid: 3, normal: 20, max: 50 };
  const FFT_SIZES = { min: 32, mid: 512, normal: 2048, max: 4096 };
  const FLOW_SMOOTHING = { slow: 0.9, mid: 0.8, normal: 0.65, fast: 0.4 };
  const FLOW_TAU = { slow: 1.1, mid: 0.7, normal: 0.45, fast: 0.15 };
  const DEFAULT_SETTINGS = { calibration: 90, weighting: "Z", quality: "normal", gain: "normal", hz: "normal", flow: "normal" };
  const WEIGHTING_LABELS = { Z: "フラット", A: "聴感", C: "低音" };

  const $ = (id) => document.getElementById(id);
  const els = {
    settingsToggle: $("settings-toggle"),
    settingsPanel: $("settings-panel"),
    settingsClose: $("settings-close"),
    settingsReset: $("settings-reset"),
    startButton: $("start-button"),
    startIcon: $("start-icon"),
    startLabel: $("start-label"),
    weightLabel: $("weight-label"),
    dbValue: $("db-value"),
    maxValue: $("max-value"),
    resetMax: $("reset-max"),
    levelBar: $("level-bar"),
    levelFill: $("level-fill"),
    chart: $("level-chart"),
    panelMessage: $("panel-message"),
    statusLine: $("status-line"),
    calibration: $("calibration"),
    calibrationValue: $("calibration-value"),
    weightingButtons: document.querySelectorAll("[data-weighting]"),
    qualityButtons: document.querySelectorAll("[data-quality]"),
    gainButtons: document.querySelectorAll("[data-gain]"),
    hzButtons: document.querySelectorAll("[data-hz]"),
    flowButtons: document.querySelectorAll("[data-flow]")
  };

  let settings = loadSettings();
  let statusTimer = 0;
  let resizeTimer = 0;

  const state = {
    running: false,
    preparing: false,
    audio: null,
    timeBuf: null,
    freqBuf: null,
    dbfs: -Infinity,
    db: null,
    peak: null,
    correction: 0,
    history: [],
    hasSignal: false,
    lastSignalAt: 0,
    frozenNow: 0,
    raf: 0,
    lastFrame: 0,
    lastTextAt: 0,
    lastChartAt: 0,
    lastHistoryAt: 0
  };

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function normalizeSettings(raw) {
    const source = raw && typeof raw === "object" ? raw : {};
    const calibration = Number(source.calibration);
    return {
      calibration: Number.isFinite(calibration) ? clamp(calibration, 50, 130) : DEFAULT_SETTINGS.calibration,
      weighting: Object.prototype.hasOwnProperty.call(WEIGHTING_LABELS, source.weighting) ? source.weighting : DEFAULT_SETTINGS.weighting,
      quality: Object.prototype.hasOwnProperty.call(QUALITY_INTERVAL, source.quality) ? source.quality : DEFAULT_SETTINGS.quality,
      gain: Object.prototype.hasOwnProperty.call(GAIN_VALUES, source.gain) ? source.gain : DEFAULT_SETTINGS.gain,
      hz: Object.prototype.hasOwnProperty.call(FFT_SIZES, source.hz) ? source.hz : DEFAULT_SETTINGS.hz,
      flow: Object.prototype.hasOwnProperty.call(FLOW_SMOOTHING, source.flow) ? source.flow : DEFAULT_SETTINGS.flow
    };
  }

  function loadSettings() {
    try {
      return normalizeSettings(JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null"));
    } catch (error) {
      return normalizeSettings(null);
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      void error;
    }
  }

  function syncSettingsUI() {
    els.calibration.value = String(settings.calibration);
    els.calibrationValue.textContent = `${settings.calibration.toFixed(1)} dB`;
    els.weightLabel.textContent = WEIGHTING_LABELS[settings.weighting];
    els.weightingButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.weighting === settings.weighting));
    });
    els.qualityButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.quality === settings.quality));
    });
    els.gainButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.gain === settings.gain));
    });
    els.hzButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.hz === settings.hz));
    });
    els.flowButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.flow === settings.flow));
    });
  }

  function resetSettings() {
    settings = normalizeSettings(DEFAULT_SETTINGS);
    state.correction = 0;
    saveSettings();
    syncSettingsUI();
    applyAudioSettings();
    setStatus("設定をリセットしました。", { timeout: 1600 });
  }

  function applyAudioSettings() {
    if (!state.audio) return;
    const { analyser, gain } = state.audio;
    analyser.fftSize = FFT_SIZES[settings.hz];
    analyser.smoothingTimeConstant = FLOW_SMOOTHING[settings.flow];
    gain.gain.value = GAIN_VALUES[settings.gain];
    state.timeBuf = new Float32Array(analyser.fftSize);
    state.freqBuf = new Float32Array(METER_BIN_COUNT);
  }

  function baseStatus() {
    return state.running ? "測定中" : "停止中";
  }

  function setStatus(text, options = {}) {
    const { error = false, timeout = 0 } = options;
    clearTimeout(statusTimer);
    els.statusLine.textContent = text;
    els.statusLine.classList.toggle("is-error", Boolean(error));
    if (timeout > 0) {
      statusTimer = window.setTimeout(() => {
        els.statusLine.textContent = baseStatus();
        els.statusLine.classList.remove("is-error");
      }, timeout);
    }
  }

  function updatePanelMessage() {
    if (state.running || state.history.length > 0) {
      els.panelMessage.hidden = true;
      return;
    }
    els.panelMessage.hidden = false;
    els.panelMessage.textContent = state.preparing
      ? "マイクへのアクセスを許可してください"
      : "音量測定を開始してください";
  }

  function updateReadout() {
    const db = state.db;
    els.dbValue.textContent = db == null ? "0.0" : db.toFixed(1);
    els.maxValue.textContent = state.peak == null ? "0.0" : state.peak.toFixed(1);

    const level = clamp(db == null ? DB_MIN : db, DB_MIN, DB_MAX);
    const percent = ((level - DB_MIN) / (DB_MAX - DB_MIN)) * 100;
    els.levelFill.style.width = `${percent.toFixed(2)}%`;
    els.levelBar.setAttribute("aria-valuenow", String(Math.round(level)));
  }

  function updateRunningUI() {
    els.startButton.disabled = false;
    els.startButton.classList.toggle("is-running", state.running);
    els.startLabel.textContent = state.running ? "測定を停止" : "測定を開始";
    els.startIcon.textContent = state.running ? "stop_circle" : "mic";
  }

  function weightingGain(frequency, mode) {
    const f2 = frequency * frequency;
    if (mode === "A") {
      const numerator = 12194 * 12194 * f2 * f2;
      const denominator =
        (f2 + 20.6 * 20.6) *
        Math.sqrt((f2 + 107.7 * 107.7) * (f2 + 737.9 * 737.9)) *
        (f2 + 12194 * 12194);
      return 20 * Math.log10(numerator / denominator) + 2;
    }
    const numerator = 12194 * 12194 * f2;
    const denominator = (f2 + 20.6 * 20.6) * (f2 + 12194 * 12194);
    return 20 * Math.log10(numerator / denominator) + 0.06;
  }

  function meterBinFrequency(analyser) {
    return METER_BIN_INDEX * (analyser.context.sampleRate / analyser.fftSize);
  }

  function computeWeightingCorrection(analyser) {
    return clamp(weightingGain(meterBinFrequency(analyser), settings.weighting), -40, 10);
  }

  function resetSession() {
    state.dbfs = -Infinity;
    state.db = null;
    state.peak = null;
    state.correction = 0;
    state.history = [];
    state.hasSignal = false;
    state.lastSignalAt = 0;
    state.frozenNow = 0;
    state.lastTextAt = 0;
    state.lastChartAt = 0;
    state.lastHistoryAt = 0;
    updateReadout();
    updatePanelMessage();
    drawChart(performance.now());
  }

  function resetMax() {
    state.peak = null;
    updateReadout();
    setStatus("MAXをリセットしました。", { timeout: 1600 });
  }

  function measure(dt, now) {
    const audio = state.audio;
    if (!audio) return;
    const analyser = audio.analyser;

    analyser.getFloatTimeDomainData(state.timeBuf);
    let sum = 0;
    for (let index = 0; index < state.timeBuf.length; index += 1) {
      const sample = state.timeBuf[index];
      sum += sample * sample;
    }

    const rms = Math.sqrt(sum / state.timeBuf.length);
    const dbfs = rms > 0 ? 20 * Math.log10(rms) : -140;
    state.dbfs = dbfs;
    state.hasSignal = dbfs > -125;

    analyser.getFloatFrequencyData(state.freqBuf);
    const measured = state.freqBuf[METER_BIN_INDEX];
    const binDb = Number.isFinite(measured) ? measured : -100;

    if (settings.weighting !== "Z") {
      const correction = computeWeightingCorrection(analyser);
      state.correction += (correction - state.correction) * (1 - Math.exp(-dt / 0.35));
    } else {
      state.correction += (0 - state.correction) * (1 - Math.exp(-dt / 0.2));
    }

    const rawDb = clamp(binDb + settings.calibration + state.correction, DB_MIN, DB_MAX);

    if (state.hasSignal) {
      state.lastSignalAt = now;
      const smoothing = 1 - Math.exp(-dt / FLOW_TAU[settings.flow]);
      state.db = state.db == null ? rawDb : state.db + (rawDb - state.db) * smoothing;
      state.peak = state.peak == null ? rawDb : Math.max(state.peak, rawDb);
    } else if (now - state.lastSignalAt > 400) {
      state.db = null;
    }

    if (state.db != null && now - state.lastHistoryAt >= QUALITY_INTERVAL[settings.quality]) {
      state.lastHistoryAt = now;
      state.history.push({ t: now, v: state.db });
      const cutoff = now - HISTORY_MS - 100;
      while (state.history.length > 0 && state.history[0].t < cutoff) {
        state.history.shift();
      }
    }
  }

  function drawChart(now) {
    const canvas = els.chart;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = Math.min(window.devicePixelRatio || 1, QUALITY_DPR[settings.quality]);
    const width = Math.round(rect.width * dpr);
    const height = Math.round(rect.height * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    const context = canvas.getContext("2d");
    if (!context) return;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, rect.width, rect.height);

    const pad = { top: 12, right: 12, bottom: 12, left: 34 };
    const plotWidth = Math.max(1, rect.width - pad.left - pad.right);
    const plotHeight = Math.max(1, rect.height - pad.top - pad.bottom);
    const reference = state.running ? now : (state.frozenNow || now);
    const cutoff = reference - HISTORY_MS;

    const xFor = (time) => pad.left + (1 - (reference - time) / HISTORY_MS) * plotWidth;
    const yFor = (value) => pad.top + (1 - (clamp(value, DB_MIN, DB_MAX) - DB_MIN) / (DB_MAX - DB_MIN)) * plotHeight;

    context.font = '10px -apple-system, BlinkMacSystemFont, "Hiragino Kaku Gothic ProN", Meiryo, sans-serif';
    context.textBaseline = "middle";

    for (let value = DB_MIN; value <= DB_MAX; value += 30) {
      const y = yFor(value);
      context.beginPath();
      context.strokeStyle = "#e5e5e5";
      context.lineWidth = 1;
      context.moveTo(pad.left, y);
      context.lineTo(pad.left + plotWidth, y);
      context.stroke();

      context.fillStyle = "#888";
      context.textAlign = "right";
      context.fillText(String(value), pad.left - 6, y);
    }

    const points = state.history.filter((point) => point.t >= cutoff);
    if (points.length < 2) {
      updatePanelMessage();
      return;
    }

    context.save();
    context.beginPath();
    context.rect(pad.left, pad.top - 2, plotWidth, plotHeight + 4);
    context.clip();

    context.beginPath();
    points.forEach((point, index) => {
      const x = xFor(point.t);
      const y = yFor(point.v);
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.strokeStyle = "#09f";
    context.lineWidth = 2;
    context.lineJoin = "round";
    context.lineCap = "round";
    context.stroke();

    const lastPoint = points[points.length - 1];
    context.beginPath();
    context.arc(xFor(lastPoint.t), yFor(lastPoint.v), 2.5, 0, Math.PI * 2);
    context.fillStyle = "#09f";
    context.fill();
    context.restore();

    updatePanelMessage();
  }

  function updateMeterUI(now) {
    if (now - state.lastTextAt >= 70) {
      state.lastTextAt = now;
      updateReadout();
    }
    if (now - state.lastChartAt >= QUALITY_INTERVAL[settings.quality]) {
      state.lastChartAt = now;
      drawChart(now);
    }
  }

  function handleMicError(error) {
    const name = error && error.name;
    let text = "マイクを開始できませんでした。";

    if (name === "NotAllowedError" || name === "PermissionDeniedError" || name === "SecurityError") {
      text = "マイクへのアクセスが拒否されました。ブラウザの設定から許可してください。";
    } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
      text = "マイクが見つかりませんでした。マイクを接続してから試してください。";
    } else if (name === "NotReadableError" || name === "TrackStartError") {
      text = "マイクが他のアプリで使用されています。他のアプリを閉じてから試してください。";
    } else if (name === "OverconstrainedError") {
      text = "このマイクの設定を使用できませんでした。別のマイクを試してください。";
    } else if (error && error.message === "AudioContext is not supported") {
      text = "このブラウザーは音声解析に対応していません。";
    }

    setStatus(text, { error: true });
  }

  function openMicrophone() {
    return navigator.mediaDevices.getUserMedia({ audio: true, video: false });
  }

  async function startMeasurement() {
    if (state.running) {
      stopMeasurement();
      return;
    }

    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
      setStatus("このブラウザーはマイク入力に対応していません。HTTPSで開いてください。", { error: true });
      return;
    }

    state.preparing = true;
    updatePanelMessage();
    els.startButton.disabled = true;
    els.startLabel.textContent = "準備中…";
    els.startIcon.textContent = "hourglass_top";
    setStatus("マイクへのアクセスを許可してください。");

    let stream = null;
    let context = null;

    try {
      stream = await openMicrophone();
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) throw new Error("AudioContext is not supported");

      context = new AudioContextClass();
      await context.resume();

      const source = context.createMediaStreamSource(stream);
      const gain = context.createGain();
      const analyser = context.createAnalyser();
      analyser.minDecibels = -90;
      analyser.maxDecibels = 0;
      source.connect(gain);
      gain.connect(analyser);

      state.audio = { context, source, gain, analyser, stream };
      applyAudioSettings();
      state.preparing = false;
      state.running = true;
      resetSession();
      state.lastFrame = performance.now();
      state.raf = requestAnimationFrame(frame);
      updateRunningUI();
      updatePanelMessage();
      setStatus("測定中");
    } catch (error) {
      if (stream) stream.getTracks().forEach((track) => track.stop());
      if (context) context.close().catch(() => {});
      state.audio = null;
      state.running = false;
      state.preparing = false;
      updateRunningUI();
      updatePanelMessage();
      handleMicError(error);
    }
  }

  function stopMeasurement() {
    state.running = false;
    state.preparing = false;
    cancelAnimationFrame(state.raf);
    state.raf = 0;
    state.frozenNow = performance.now();

    if (state.audio) {
      const { context, source, stream } = state.audio;
      try {
        source.disconnect();
      } catch (error) {
        void error;
      }
      stream.getTracks().forEach((track) => track.stop());
      context.close().catch(() => {});
    }
    state.audio = null;

    updateRunningUI();
    updatePanelMessage();
    setStatus("停止中");
    drawChart(performance.now());
  }

  function frame(now) {
    if (!state.running) return;
    const dt = clamp((now - state.lastFrame) / 1000, 0.001, 0.1);
    state.lastFrame = now;
    measure(dt, now);
    updateMeterUI(now);
    state.raf = requestAnimationFrame(frame);
  }

  function setSettingsOpen(open) {
    els.settingsPanel.hidden = !open;
    els.settingsToggle.setAttribute("aria-expanded", String(open));
  }

  function bindEvents() {
    els.startButton.addEventListener("click", startMeasurement);
    els.resetMax.addEventListener("click", resetMax);
    els.settingsToggle.addEventListener("click", () => {
      setSettingsOpen(els.settingsPanel.hidden);
    });
    els.settingsClose.addEventListener("click", () => {
      setSettingsOpen(false);
      els.settingsToggle.focus();
    });
    els.settingsReset.addEventListener("click", resetSettings);

    els.calibration.addEventListener("input", () => {
      const value = Number(els.calibration.value);
      settings.calibration = clamp(Number.isFinite(value) ? value : DEFAULT_SETTINGS.calibration, 50, 130);
      els.calibrationValue.textContent = `${settings.calibration.toFixed(1)} dB`;
      saveSettings();
    });

    els.weightingButtons.forEach((button) => {
      button.addEventListener("click", () => {
        settings.weighting = button.dataset.weighting;
        state.correction = 0;
        saveSettings();
        syncSettingsUI();
      });
    });

    els.qualityButtons.forEach((button) => {
      button.addEventListener("click", () => {
        settings.quality = button.dataset.quality;
        saveSettings();
        syncSettingsUI();
      });
    });

    els.gainButtons.forEach((button) => {
      button.addEventListener("click", () => {
        settings.gain = button.dataset.gain;
        saveSettings();
        syncSettingsUI();
        applyAudioSettings();
      });
    });

    els.hzButtons.forEach((button) => {
      button.addEventListener("click", () => {
        settings.hz = button.dataset.hz;
        saveSettings();
        syncSettingsUI();
        applyAudioSettings();
      });
    });

    els.flowButtons.forEach((button) => {
      button.addEventListener("click", () => {
        settings.flow = button.dataset.flow;
        saveSettings();
        syncSettingsUI();
        applyAudioSettings();
      });
    });

    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        drawChart(performance.now());
      }, 120);
    });
  }

  function init() {
    syncSettingsUI();
    updateReadout();
    updatePanelMessage();
    updateRunningUI();
    drawChart(performance.now());
    bindEvents();
    setStatus("停止中");
  }

  init();
})();

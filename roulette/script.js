(() => {
  "use strict";

  const STORAGE_KEY = "mono-roulette-v1";
  const MAX_OPTIONS = 20;
  const MAX_HISTORY = 8;
  const COLORS = ["#ff6578", "#f7a900", "#ffdc4d", "#7fe5ae", "#72d6ec", "#6e91e5", "#a77be6", "#ee79b0", "#ff9d4d", "#78c7a6", "#78a3e8", "#e99b9b"];
  const svgNS = "http://www.w3.org/2000/svg";
  const rotor = document.getElementById("wheel-rotor");
  const list = document.getElementById("option-list");
  const spinButton = document.getElementById("spin-button");
  const addButton = document.getElementById("add-button");
  const resultValue = document.getElementById("result-value");
  const historyList = document.getElementById("history-list");
  const emptyHistory = document.getElementById("empty-history");
  const removeWinner = document.getElementById("remove-winner");
  const spinHint = document.getElementById("spin-hint");
  const optionCount = document.getElementById("option-count");
  const optionsCard = document.getElementById("options-card");
  const editToggle = document.getElementById("edit-toggle");

  let state = loadState();
  let rotation = 0;
  let spinning = false;

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && Array.isArray(saved.options)) {
        return {
          options: saved.options.filter(value => typeof value === "string").slice(0, MAX_OPTIONS).map(value => value.slice(0, 32)),
          history: Array.isArray(saved.history)
            ? saved.history.filter(item => item && typeof item.value === "string").slice(0, MAX_HISTORY)
            : [],
          removeWinner: saved.removeWinner === true
        };
      }
    } catch (error) {
      console.warn("ルーレットの保存データを読み込めませんでした。", error);
    }
    return { options: ["ランチ", "カフェ", "おうち", "おでかけ", "おまかせ", "休憩"], history: [], removeWinner: false };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.warn("ルーレットの内容を保存できませんでした。", error);
      spinHint.textContent = "保存できませんでした。ブラウザーの空き容量をご確認ください。";
    }
  }

  function createSvgElement(tag, attributes = {}) {
    const element = document.createElementNS(svgNS, tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    return element;
  }

  function renderWheel() {
    rotor.replaceChildren();
    const count = state.options.length;
    if (!count) {
      const circle = createSvgElement("circle", { cx: 250, cy: 250, r: 238, fill: "#efedf5" });
      rotor.append(circle);
      return;
    }

    const step = 360 / count;
    state.options.forEach((label, index) => {
      const start = -90 + index * step;
      const end = start + step;
      const startRadians = start * Math.PI / 180;
      const endRadians = end * Math.PI / 180;
      const x1 = 250 + 238 * Math.cos(startRadians);
      const y1 = 250 + 238 * Math.sin(startRadians);
      const x2 = 250 + 238 * Math.cos(endRadians);
      const y2 = 250 + 238 * Math.sin(endRadians);
      const path = createSvgElement("path", {
        d: `M 250 250 L ${x1} ${y1} A 238 238 0 ${step > 180 ? 1 : 0} 1 ${x2} ${y2} Z`,
        fill: COLORS[index % COLORS.length],
        stroke: "#fff",
        "stroke-width": 3
      });
      rotor.append(path);

      const middle = start + step / 2;
      const radians = middle * Math.PI / 180;
      const labelText = createSvgElement("text", {
        x: 250 + 154 * Math.cos(radians),
        y: 250 + 154 * Math.sin(radians),
        fill: "#fff",
        "font-family": "'DM Sans', 'Noto Sans JP', sans-serif",
        "font-size": count > 12 ? 13 : count > 8 ? 15 : 17,
        "font-weight": 700,
        "text-anchor": "middle",
        "dominant-baseline": "middle",
        transform: `rotate(${middle + 90} ${250 + 154 * Math.cos(radians)} ${250 + 154 * Math.sin(radians)})`,
        "paint-order": "stroke",
        stroke: "rgba(38, 29, 68, .14)",
        "stroke-width": 2,
        "stroke-linejoin": "round"
      });
      labelText.textContent = label.length > 12 ? `${label.slice(0, 11)}…` : label;
      rotor.append(labelText);
    });

    rotor.append(createSvgElement("circle", { cx: 250, cy: 250, r: 238, fill: "none", stroke: "#fff", "stroke-width": 8 }));
  }

  function renderOptions() {
    list.replaceChildren();
    state.options.forEach((value, index) => {
      const item = document.createElement("li");
      item.className = "option-row";
      const dot = document.createElement("span");
      dot.className = "option-dot";
      dot.style.backgroundColor = COLORS[index % COLORS.length];
      dot.setAttribute("aria-hidden", "true");

      const input = document.createElement("input");
      input.className = "option-input";
      input.type = "text";
      input.maxLength = 32;
      input.value = value;
      input.disabled = spinning;
      input.setAttribute("aria-label", `選択肢 ${index + 1}`);
      input.addEventListener("input", () => {
        state.options[index] = input.value;
        renderWheel();
        saveState();
      });
      input.addEventListener("blur", () => {
        if (!input.value.trim()) {
          state.options[index] = "選択肢";
          input.value = "選択肢";
          renderWheel();
          saveState();
        }
      });

      const remove = document.createElement("button");
      remove.className = "remove-option";
      remove.type = "button";
      remove.setAttribute("aria-label", `${value || `選択肢 ${index + 1}`}を削除`);
      remove.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">close</span>';
      remove.disabled = spinning;
      remove.addEventListener("click", () => {
        state.options.splice(index, 1);
        render();
      });
      item.append(dot, input, remove);
      list.append(item);
    });

    optionCount.textContent = `${state.options.length} 個`;
    addButton.disabled = spinning || state.options.length >= MAX_OPTIONS;
  }

  function renderHistory() {
    historyList.replaceChildren();
    state.history.forEach((entry, index) => {
      const item = document.createElement("li");
      item.className = "history-item";
      const number = document.createElement("span");
      number.className = "history-number";
      number.textContent = `${state.history.length - index}回目`;
      const value = document.createElement("span");
      value.className = "history-value";
      value.textContent = entry.value;
      item.append(number, value);
      historyList.append(item);
    });
    emptyHistory.hidden = state.history.length > 0;
    document.getElementById("clear-history").disabled = state.history.length === 0;
  }

  function render() {
    renderOptions();
    renderWheel();
    renderHistory();
    removeWinner.checked = state.removeWinner;
    spinButton.disabled = spinning || state.options.length < 2;
    if (!spinning && state.options.length < 2) spinHint.textContent = "回すには選択肢を2つ以上追加してください";
    else if (!spinning) spinHint.textContent = "ボタンを押してスタート";
    saveState();
  }

  function spin() {
    if (spinning || state.options.length < 2) return;
    spinning = true;
    spinButton.disabled = true;
    spinButton.querySelector("span:last-child").textContent = "WAIT";
    spinHint.textContent = "どれに決まるかな？";
    renderOptions();

    const winnerIndex = Math.floor(Math.random() * state.options.length);
    const step = 360 / state.options.length;
    const targetAngle = (360 - ((winnerIndex + 0.5) * step % 360)) % 360;
    const currentAngle = ((rotation % 360) + 360) % 360;
    const adjustment = (targetAngle - currentAngle + 360) % 360;
    rotation += 360 * 6 + adjustment;
    rotor.style.transition = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "transform 300ms ease-out"
      : "transform 5.2s cubic-bezier(.12,.72,.08,1)";
    rotor.style.transform = `rotate(${rotation}deg)`;
    window.setTimeout(() => {
      const winner = state.options[winnerIndex];
      resultValue.textContent = winner;
      state.history.unshift({ value: winner, time: Date.now() });
      state.history = state.history.slice(0, MAX_HISTORY);
      if (state.removeWinner) state.options.splice(winnerIndex, 1);
      spinning = false;
      spinButton.querySelector("span:last-child").textContent = "AGAIN";
      spinButton.setAttribute("aria-label", "もう一度ルーレットを回す");
      render();
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 340 : 5300);
  }

  addButton.addEventListener("click", () => {
    if (state.options.length >= MAX_OPTIONS) return;
    state.options.push(`選択肢 ${state.options.length + 1}`);
    render();
    const inputs = list.querySelectorAll("input");
    inputs[inputs.length - 1]?.focus();
    inputs[inputs.length - 1]?.select();
  });

  spinButton.addEventListener("click", spin);
  editToggle.addEventListener("click", () => {
    const isOpen = optionsCard.classList.toggle("is-open");
    editToggle.setAttribute("aria-expanded", String(isOpen));
    editToggle.setAttribute("aria-label", isOpen ? "編集を閉じる" : "選択肢を編集");
    editToggle.querySelector(".material-symbols-rounded").textContent = isOpen ? "close" : "edit";
    if (isOpen) optionsCard.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  removeWinner.addEventListener("change", () => {
    state.removeWinner = removeWinner.checked;
    saveState();
  });

  document.getElementById("clear-history").addEventListener("click", () => {
    state.history = [];
    renderHistory();
    saveState();
  });

  document.getElementById("year").textContent = new Date().getFullYear();
  rotor.style.transform = "rotate(0deg)";
  render();
})();

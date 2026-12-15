// main.js — Twin Lanterns: game state, input, markers, timer and scoring.
// Two panels paint the same seeded scene; the twin hides a few mutations.
// Click either panel to mark a difference. Find them all before time runs out.

import { paintBackdrop, paintElement } from "./painter.js";
import { LEVELS, PANEL, buildScene } from "./scenes.js";
import { sfx } from "./audio.js";

const $ = (id) => document.getElementById(id);
const canvasLeft = $("canvasLeft");
const canvasRight = $("canvasRight");
const ctxLeft = canvasLeft.getContext("2d");
const ctxRight = canvasRight.getContext("2d");

const state = {
  levelIndex: 0,
  scene: null,
  score: 0,
  scoreAtLevelStart: 0,
  mistakes: 0,
  hints: 3,
  combo: 0,
  timeLeft: 0,
  playing: false,
  particles: [],
  floaters: [],
  rings: [],
  hintPulse: null,
  wrongMarks: [],
  cursor: { x: PANEL / 2, y: PANEL / 2, show: false },
  lastTickSecond: -1,
};

const params = new URLSearchParams(location.search);
const shotMode = params.get("shot");

function foundCount() {
  return state.scene.diffs.filter((d) => d.found).length;
}
function remainingCount() {
  return state.scene.diffs.length - foundCount();
}

function startLevel(index, keepScore = true) {
  state.levelIndex = index;
  state.scene = buildScene(index);
  if (!keepScore) state.score = 0;
  state.scoreAtLevelStart = state.score;
  state.mistakes = 0;
  state.hints = 3;
  state.combo = 0;
  state.timeLeft = state.scene.level.seconds;
  state.playing = true;
  state.particles = [];
  state.floaters = [];
  state.rings = [];
  state.wrongMarks = [];
  state.hintPulse = null;
  state.lastTickSecond = -1;
  $("overlay").classList.add("hidden");
  syncHud();
}

function syncHud() {
  const total = state.scene.diffs.length;
  $("levelValue").textContent = `${state.levelIndex + 1} / ${LEVELS.length}`;
  $("foundValue").textContent = `${foundCount()} of ${total}`;
  $("remainValue").textContent = String(remainingCount());
  $("scoreValue").textContent = String(state.score);
  $("mistakeValue").textContent = String(state.mistakes);
  $("hintCount").textContent = String(state.hints);
  $("hintBtn").disabled = state.hints <= 0 || !state.playing;
  $("levelName").textContent = `Level ${state.levelIndex + 1} · ${state.scene.level.name} — find ${total} differences`;
  const bar = $("timerBar");
  const frac = Math.max(0, state.timeLeft / state.scene.level.seconds);
  bar.style.width = `${frac * 100}%`;
  bar.classList.toggle("low", state.timeLeft <= 20);
  const t = Math.max(0, Math.ceil(state.timeLeft));
  $("timerText").textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
}

function paintPanel(ctx, elements, now) {
  paintBackdrop(ctx, state.scene.level.theme, PANEL, PANEL);
  for (const e of elements) {
    if (!e.hidden) paintElement(ctx, e);
  }
  // markers on every difference already found
  for (const d of state.scene.diffs) {
    if (!d.found) continue;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,0.92)";
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffcf3f";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(d.x + d.r * 0.72, d.y - d.r * 0.72, 13, 0, Math.PI * 2);
    ctx.fillStyle = "#35c48d";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(d.x + d.r * 0.72 - 6, d.y - d.r * 0.72);
    ctx.lineTo(d.x + d.r * 0.72 - 1.5, d.y - d.r * 0.72 + 5);
    ctx.lineTo(d.x + d.r * 0.72 + 7, d.y - d.r * 0.72 - 6);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3.4;
    ctx.lineCap = "round";
    ctx.stroke();
  }
  // expanding ring feedback on a fresh find
  for (const ring of state.rings) {
    const age = (now - ring.born) / 550;
    if (age > 1) continue;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, ring.r * (0.55 + age * 0.85), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,207,63,${0.95 * (1 - age)})`;
    ctx.lineWidth = 5 * (1 - age) + 1;
    ctx.stroke();
  }
  // hint pulse: a breathing ring around one unfound difference
  if (state.hintPulse) {
    const age = (now - state.hintPulse.born) / 2400;
    if (age <= 1) {
      const d = state.hintPulse.diff;
      const pulse = d.r * (1.25 + Math.sin(now / 160) * 0.18);
      ctx.beginPath();
      ctx.arc(d.x, d.y, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(139,224,200,${0.95 * (1 - age * 0.55)})`;
      ctx.lineWidth = 5;
      ctx.setLineDash([12, 9]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // red X on a wrong click, fading out
  for (const w of state.wrongMarks) {
    const age = (now - w.born) / 700;
    if (age > 1) continue;
    ctx.strokeStyle = `rgba(228,60,50,${0.95 * (1 - age)})`;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    const s = 17;
    ctx.beginPath();
    ctx.moveTo(w.x - s, w.y - s); ctx.lineTo(w.x + s, w.y + s);
    ctx.moveTo(w.x + s, w.y - s); ctx.lineTo(w.x - s, w.y + s);
    ctx.stroke();
  }
  // confetti sparks
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, 1 - (now - p.born) / 900);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // floating score text
  ctx.textAlign = "center";
  for (const f of state.floaters) {
    const age = (now - f.born) / 1100;
    if (age > 1) continue;
    ctx.globalAlpha = 1 - age;
    ctx.font = "800 30px 'Trebuchet MS', sans-serif";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(60,30,0,0.75)";
    const y = f.y - age * 56;
    ctx.strokeText(f.text, f.x, y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, y);
  }
  ctx.globalAlpha = 1;
  // keyboard ring cursor
  if (state.cursor.show && state.playing) {
    ctx.beginPath();
    ctx.arc(state.cursor.x, state.cursor.y, 30, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.lineWidth = 3.5;
    ctx.setLineDash([8, 7]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(state.cursor.x, state.cursor.y, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
  }
}

function burst(x, y) {
  const colors = ["#ffd166", "#ef476f", "#8be0c8", "#ffffff", "#f4842c"];
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2;
    const speed = 1.2 + Math.random() * 3.4;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 1.6,
      size: 2.5 + Math.random() * 3.5,
      color: colors[i % colors.length],
      born: performance.now(),
    });
  }
}

function markAt(x, y, panelEl) {
  if (!state.playing) return;
  const hit = state.scene.diffs.find(
    (d) => !d.found && Math.hypot(d.x - x, d.y - y) <= d.r + 8,
  );
  const now = performance.now();
  if (hit) {
    hit.found = true;
    state.combo += 1;
    const points = 100 + (state.combo - 1) * 20;
    state.score += points;
    state.rings.push({ x: hit.x, y: hit.y, r: hit.r, born: now });
    state.floaters.push({ x: hit.x, y: hit.y - hit.r - 8, text: `+${points}`, color: "#ffd166", born: now });
    burst(hit.x, hit.y);
    if (state.hintPulse && state.hintPulse.diff === hit) state.hintPulse = null;
    sfx.found(state.combo);
    if (remainingCount() === 0) {
      const bonus = Math.ceil(state.timeLeft) * 5;
      state.score += bonus;
      finishLevel(true, bonus);
    }
  } else {
    state.combo = 0;
    state.mistakes += 1;
    state.score = Math.max(0, state.score - 25);
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.wrongMarks.push({ x, y, born: now });
    state.floaters.push({ x, y: y - 26, text: "-5s", color: "#ff8a7a", born: now });
    panelEl.classList.remove("shake");
    void panelEl.offsetWidth;
    panelEl.classList.add("shake");
    sfx.wrong();
    if (state.timeLeft <= 0) finishLevel(false, 0);
  }
  syncHud();
}

function finishLevel(won, bonus) {
  state.playing = false;
  const total = state.scene.diffs.length;
  const title = $("overlayTitle");
  const text = $("overlayText");
  const stars = $("overlayStars");
  const btn = $("overlayBtn");
  if (won) {
    const last = state.levelIndex === LEVELS.length - 1;
    title.textContent = last ? "You lit every lantern!" : "Level complete!";
    const starCount = state.mistakes === 0 ? 3 : state.mistakes <= 3 ? 2 : 1;
    stars.textContent = "★".repeat(starCount) + "☆".repeat(3 - starCount);
    text.textContent =
      `All ${total} differences found with ${Math.ceil(state.timeLeft)}s to spare. ` +
      `Time bonus +${bonus}. Score ${state.score}.`;
    btn.textContent = last ? "Play again from level 1" : "Next level";
    btn.onclick = () => startLevel(last ? 0 : state.levelIndex + 1, !last);
    sfx.win();
    for (const d of state.scene.diffs) burst(d.x, d.y);
  } else {
    title.textContent = "Time's up!";
    stars.textContent = "";
    text.textContent =
      `You found ${foundCount()} of ${total} differences in ${state.scene.level.name}. ` +
      `${remainingCount()} still hide in the twin picture.`;
    btn.textContent = "Try this level again";
    btn.onclick = () => {
      state.score = state.scoreAtLevelStart;
      startLevel(state.levelIndex, true);
    };
    sfx.lose();
  }
  $("overlay").classList.remove("hidden");
  syncHud();
}

function useHint() {
  if (!state.playing || state.hints <= 0) return;
  const unfound = state.scene.diffs.filter((d) => !d.found);
  if (!unfound.length) return;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 50);
  const diff = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintPulse = { diff, born: performance.now() };
  sfx.hint();
  syncHud();
}

function panelPoint(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PANEL,
    y: ((event.clientY - rect.top) / rect.height) * PANEL,
  };
}

canvasLeft.addEventListener("click", (e) => {
  const p = panelPoint(e, canvasLeft);
  state.cursor = { ...p, show: false };
  markAt(p.x, p.y, $("panelLeft"));
});
canvasRight.addEventListener("click", (e) => {
  const p = panelPoint(e, canvasRight);
  state.cursor = { ...p, show: false };
  markAt(p.x, p.y, $("panelRight"));
});
$("hintBtn").addEventListener("click", useHint);
$("restartBtn").addEventListener("click", () => {
  state.score = state.scoreAtLevelStart;
  startLevel(state.levelIndex, true);
});

window.addEventListener("keydown", (e) => {
  const step = e.shiftKey ? 42 : 18;
  const moves = {
    ArrowLeft: [-step, 0], ArrowRight: [step, 0],
    ArrowUp: [0, -step], ArrowDown: [0, step],
  };
  if (moves[e.key]) {
    e.preventDefault();
    state.cursor.show = true;
    state.cursor.x = Math.min(PANEL - 8, Math.max(8, state.cursor.x + moves[e.key][0]));
    state.cursor.y = Math.min(PANEL - 8, Math.max(8, state.cursor.y + moves[e.key][1]));
  } else if (e.key === "Enter" && state.cursor.show) {
    markAt(state.cursor.x, state.cursor.y, $("panelLeft"));
  } else if (e.key === "h" || e.key === "H") {
    useHint();
  } else if (e.key === "r" || e.key === "R") {
    state.score = state.scoreAtLevelStart;
    startLevel(state.levelIndex, true);
  }
});

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.playing && !shotMode) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      if (whole <= 10 && whole > 0) sfx.tick();
      syncHud();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      finishLevel(false, 0);
    }
  }
  for (const p of state.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.09;
  }
  state.particles = state.particles.filter((p) => now - p.born < 950);
  state.floaters = state.floaters.filter((f) => now - f.born < 1150);
  state.rings = state.rings.filter((r) => now - r.born < 600);
  state.wrongMarks = state.wrongMarks.filter((w) => now - w.born < 750);
  paintPanel(ctxLeft, state.scene.original, now);
  paintPanel(ctxRight, state.scene.twin, now);
  requestAnimationFrame(frame);
}

// Screenshot staging: ?shot=play|garden|win poses a real mid-game moment so
// the maker's screenshots show markers, remaining counter and overlays.
function stageShot() {
  if (shotMode === "play") {
    startLevel(0, false);
    state.scene.diffs.slice(0, 3).forEach((d) => { d.found = true; });
    state.score = 340;
    state.combo = 3;
    state.timeLeft = 84;
    state.hints = 2;
    const d = state.scene.diffs[2];
    state.rings.push({ x: d.x, y: d.y, r: d.r, born: performance.now() });
    state.floaters.push({ x: d.x, y: d.y - d.r - 8, text: "+140", color: "#ffd166", born: performance.now() });
    burst(d.x, d.y);
  } else if (shotMode === "garden") {
    startLevel(2, false);
    state.scene.diffs.slice(0, 4).forEach((d) => { d.found = true; });
    state.score = 980;
    state.timeLeft = 67;
    state.hints = 2;
    const unfound = state.scene.diffs.find((d) => !d.found);
    state.hintPulse = { diff: unfound, born: performance.now() };
  } else if (shotMode === "win") {
    startLevel(7, false);
    state.scene.diffs.forEach((d) => { d.found = true; });
    state.score = 3240;
    state.timeLeft = 41;
    finishLevel(true, 205);
  } else {
    startLevel(0, false);
  }
  syncHud();
}

stageShot();
requestAnimationFrame(frame);

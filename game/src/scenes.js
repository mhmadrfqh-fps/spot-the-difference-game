// scenes.js — the eight hand-tuned levels and the seeded scene builder.
// A scene is a list of painted elements; the twin is the same list with a
// few elements mutated (removed, recoloured, resized, shifted or flipped).

import { mulberry } from "./painter.js";

export const PANEL = 560;

export const LEVELS = [
  {
    name: "Harbor Dawn", diffs: 5, seconds: 130, seed: 1103,
    theme: { sky: ["#ffe3b3", "#ffb98a", "#7fb2d9"], far: "#5d84a6", ground: ["#4d93b8", "#2e6b94"], horizon: 372, seed: 3 },
    hero: [{ kind: "sun", x: 452, y: 96, s: 40, color: "#ffd166" }],
    cast: [
      ["boat", 5, [300, 430], [26, 38]], ["cloud", 4, [50, 190], [22, 34]],
      ["bird", 5, [60, 230], [13, 19]], ["wave", 7, [400, 525], [22, 34]],
      ["rock", 3, [478, 540], [20, 34]], ["house", 3, [330, 392], [26, 36]],
      ["lantern", 3, [120, 300], [15, 20]], ["tree", 3, [352, 398], [24, 34]],
    ],
    palette: ["#e4572e", "#2a9d8f", "#e9c46a", "#c7519c", "#4361ee", "#f4842c", "#57a773"],
  },
  {
    name: "Market Morning", diffs: 6, seconds: 125, seed: 2207,
    theme: { sky: ["#bfe8ff", "#e8f7ff", "#fdf3d8"], far: "#9db8a4", ground: ["#d9b380", "#b98d5a"], horizon: 356, seed: 7 },
    hero: [{ kind: "sun", x: 88, y: 82, s: 36, color: "#ffd166" }],
    cast: [
      ["stall", 4, [420, 520], [30, 40]], ["house", 4, [300, 386], [28, 40]],
      ["balloon", 5, [90, 260], [16, 24]], ["cloud", 3, [46, 150], [20, 30]],
      ["tree", 4, [356, 430], [26, 38]], ["lantern", 4, [150, 320], [14, 19]],
      ["flower", 8, [470, 545], [13, 19]], ["bird", 4, [70, 200], [12, 17]],
      ["cupcake", 3, [452, 528], [16, 22]],
    ],
    palette: ["#e4572e", "#c7519c", "#2a9d8f", "#e9c46a", "#4361ee", "#ef476f", "#57a773"],
  },
  {
    name: "Lantern Garden", diffs: 7, seconds: 120, seed: 3313,
    theme: { sky: ["#2b3a67", "#5b4a8a", "#c97b84"], far: "#33406b", ground: ["#2f5d46", "#1d4030"], horizon: 380, seed: 11 },
    hero: [{ kind: "moon", x: 470, y: 88, s: 38, color: "#fff3c4", color2: "#46548c" }],
    cast: [
      ["lantern", 8, [110, 330], [16, 24]], ["tree", 5, [360, 452], [30, 44]],
      ["flower", 10, [452, 548], [13, 20]], ["star", 9, [36, 220], [8, 14]],
      ["mushroom", 5, [470, 545], [16, 24]], ["grass", 9, [470, 552], [14, 20]],
      ["cloud", 3, [60, 170], [20, 28]], ["bird", 3, [90, 240], [12, 16]],
    ],
    palette: ["#ffb84d", "#ef476f", "#ffd166", "#8be0c8", "#c7519c", "#f4842c", "#a8dadc"],
  },
  {
    name: "Snowy Village", diffs: 7, seconds: 115, seed: 4417,
    theme: { sky: ["#a8c8ec", "#dbeafe", "#ffffff"], far: "#8fb0d8", ground: ["#ffffff", "#d7e6f5"], horizon: 366, seed: 17 },
    hero: [{ kind: "sun", x: 96, y: 84, s: 34, color: "#ffe9a8" }],
    cast: [
      ["house", 5, [340, 428], [28, 40]], ["pine", 7, [356, 500], [24, 36]],
      ["snowman", 3, [452, 536], [24, 32]], ["cloud", 4, [48, 160], [22, 32]],
      ["star", 6, [40, 190], [7, 12]], ["gift", 5, [478, 548], [16, 24]],
      ["lantern", 4, [170, 330], [14, 19]], ["bird", 4, [80, 220], [12, 16]],
    ],
    palette: ["#c7519c", "#4361ee", "#e4572e", "#2a9d8f", "#7b2d8b", "#ef476f", "#1d7874"],
  },
  {
    name: "Desert Oasis", diffs: 8, seconds: 110, seed: 5521,
    theme: { sky: ["#ffd9a0", "#ffb37a", "#f7e3b8"], far: "#d99a5b", ground: ["#f2cf9a", "#dfae6d"], horizon: 368, seed: 23 },
    hero: [{ kind: "sun", x: 468, y: 92, s: 42, color: "#ffcf5c" }],
    cast: [
      ["cactus", 6, [420, 540], [24, 36]], ["tree", 4, [372, 452], [30, 42]],
      ["rock", 6, [452, 548], [18, 32]], ["cloud", 3, [52, 150], [20, 28]],
      ["bird", 5, [70, 230], [12, 18]], ["flower", 7, [478, 550], [12, 18]],
      ["grass", 8, [478, 552], [13, 19]], ["mountain", 3, [330, 392], [44, 62]],
      ["kite", 3, [110, 280], [20, 27]],
    ],
    palette: ["#2a9d8f", "#57a773", "#e4572e", "#c7519c", "#e9c46a", "#4361ee", "#ef476f"],
  },
  {
    name: "Coral Reef", diffs: 8, seconds: 105, seed: 6637,
    theme: { sky: ["#7fd4e8", "#3d9bc4", "#1d6b94"], far: "#2b7ba6", ground: ["#f2ddae", "#dfc084"], horizon: 452, seed: 29 },
    hero: [{ kind: "sun", x: 92, y: 78, s: 30, color: "#fff3b0" }],
    cast: [
      ["fish", 9, [110, 420], [20, 32]], ["bubble", 10, [60, 470], [7, 15]],
      ["coral", 6, [478, 552], [24, 36]], ["shell", 6, [492, 550], [15, 23]],
      ["rock", 4, [490, 550], [20, 32]], ["grass", 8, [486, 554], [15, 22]],
      ["star", 5, [500, 548], [12, 18]], ["wave", 5, [52, 140], [24, 34]],
    ],
    palette: ["#ef476f", "#ffd166", "#f4842c", "#c7519c", "#06d6a0", "#4361ee", "#e4572e"],
  },
  {
    name: "Autumn Forest", diffs: 9, seconds: 100, seed: 7741,
    theme: { sky: ["#ffd9b3", "#ffb98a", "#f7e8c8"], far: "#b87355", ground: ["#a9713f", "#7d4f28"], horizon: 372, seed: 31 },
    hero: [{ kind: "sun", x: 462, y: 88, s: 36, color: "#ffcf5c" }],
    cast: [
      ["tree", 8, [350, 470], [30, 46]], ["pumpkin", 6, [472, 548], [20, 30]],
      ["mushroom", 6, [476, 548], [15, 23]], ["cloud", 3, [50, 156], [20, 30]],
      ["bird", 5, [72, 226], [12, 17]], ["flower", 7, [482, 550], [12, 18]],
      ["grass", 8, [482, 552], [13, 19]], ["house", 2, [330, 396], [28, 36]],
      ["lantern", 4, [140, 320], [14, 19]],
    ],
    palette: ["#e4572e", "#f4842c", "#c7519c", "#e9c46a", "#a41623", "#57a773", "#7b2d8b"],
  },
  {
    name: "Festival Night", diffs: 10, seconds: 95, seed: 8853,
    theme: { sky: ["#141b3d", "#2b2a5e", "#5b3a7a"], far: "#232a52", ground: ["#2e4a3a", "#1c3226"], horizon: 384, seed: 37 },
    hero: [{ kind: "moon", x: 84, y: 86, s: 36, color: "#fff3c4", color2: "#2b2a5e" }],
    cast: [
      ["lantern", 10, [96, 340], [15, 23]], ["star", 12, [30, 240], [7, 13]],
      ["stall", 3, [440, 528], [30, 38]], ["tree", 4, [366, 458], [28, 40]],
      ["balloon", 5, [110, 300], [15, 22]], ["flower", 8, [470, 548], [12, 18]],
      ["gift", 4, [482, 548], [15, 22]], ["kite", 3, [100, 260], [19, 26]],
      ["cloud", 3, [56, 176], [19, 27]],
    ],
    palette: ["#ffb84d", "#ef476f", "#ffd166", "#8be0c8", "#c7519c", "#f4842c", "#a8dadc"],
  },
];

const RADIUS = {
  sun: 1.35, moon: 1.25, cloud: 1.7, star: 1.5, bird: 1.5, mountain: 1.7,
  house: 1.55, tree: 1.55, pine: 1.35, boat: 1.6, lantern: 1.45, balloon: 1.35,
  flower: 1.5, mushroom: 1.45, fish: 1.55, bubble: 1.7, coral: 1.5, cactus: 1.35,
  snowman: 1.45, umbrella: 1.55, kite: 1.5, stall: 1.75, wave: 1.7, rock: 1.4,
  grass: 1.4, shell: 1.5, gift: 1.45, pumpkin: 1.4, cupcake: 1.45,
};

export function elementRadius(e) {
  return Math.max(26, e.s * (RADIUS[e.kind] || 1.4));
}
export function elementCenter(e) {
  const lift = { tree: 1.15, pine: 1.25, house: 1.0, stall: 1.15, lantern: 0, balloon: 0.15,
    flower: 0.75, fish: 0, boat: 0.55, kite: 0.2, coral: 0.8, cactus: 1.05, snowman: 1.2,
    umbrella: 1.25, mushroom: 0.7, gift: 0.75, pumpkin: 0.55, cupcake: 0.95, shell: 0.45 };
  return { x: e.x, y: e.y - e.s * (lift[e.kind] ?? 0.35) };
}

function scatter(rnd, level) {
  const placed = [];
  const elements = [];
  for (const h of level.hero) {
    const e = { ...h, color2: h.color2 || "#ffffff", flip: false, seed: 7 };
    elements.push(e);
    placed.push({ x: e.x, y: e.y, r: e.s * 2.0 });
  }
  for (const [kind, count, yRange, sRange] of level.cast) {
    for (let i = 0; i < count; i++) {
      let best = null;
      for (let attempt = 0; attempt < 40; attempt++) {
        const s = sRange[0] + rnd() * (sRange[1] - sRange[0]);
        const x = 52 + rnd() * (PANEL - 104);
        const y = yRange[0] + rnd() * (yRange[1] - yRange[0]);
        const clash = placed.some((p) => Math.hypot(p.x - x, p.y - y) < (p.r + s) * 0.82);
        best = { x, y, s, clash };
        if (!clash) break;
      }
      const color = level.palette[Math.floor(rnd() * level.palette.length)];
      let color2 = level.palette[Math.floor(rnd() * level.palette.length)];
      if (color2 === color) color2 = level.palette[(level.palette.indexOf(color) + 3) % level.palette.length];
      const e = {
        kind, x: best.x, y: best.y, s: best.s, color, color2,
        flip: rnd() < 0.5, seed: Math.floor(rnd() * 100000),
      };
      elements.push(e);
      placed.push({ x: e.x, y: e.y - e.s * 0.5, r: e.s * 1.05 });
    }
  }
  // paint far-to-near: sky things first, ground things last
  elements.sort((a, b) => a.y - b.y);
  return elements;
}

const MUTATIONS = ["remove", "recolor", "recolor", "resize", "shift", "flip", "recolor2"];

export function buildScene(levelIndex) {
  const level = LEVELS[levelIndex];
  const rnd = mulberry(level.seed);
  const original = scatter(rnd, level);
  const twin = original.map((e) => ({ ...e }));

  // choose well-spread elements to mutate, never the hero sun/moon
  const candidates = original
    .map((e, i) => ({ e, i }))
    .filter(({ e }) => e.kind !== "sun" && e.kind !== "moon" && e.s >= 13);
  const chosen = [];
  const shuffled = [...candidates].sort(() => rnd() - 0.5);
  for (const c of shuffled) {
    if (chosen.length >= level.diffs) break;
    const center = elementCenter(c.e);
    if (chosen.some((o) => Math.hypot(elementCenter(o.e).x - center.x, elementCenter(o.e).y - center.y) < 108)) continue;
    chosen.push(c);
  }
  for (const c of shuffled) {
    if (chosen.length >= level.diffs) break;
    if (!chosen.includes(c)) chosen.push(c);
  }

  const diffs = chosen.map((c, n) => {
    const target = twin[c.i];
    let mutation = MUTATIONS[Math.floor(rnd() * MUTATIONS.length)];
    if (mutation === "flip" && !["boat", "fish", "kite", "bird"].includes(target.kind)) mutation = "recolor";
    if (mutation === "remove") target.hidden = true;
    else if (mutation === "recolor") {
      const others = level.palette.filter((p) => p !== target.color);
      target.color = others[Math.floor(rnd() * others.length)];
    } else if (mutation === "recolor2") {
      const others = level.palette.filter((p) => p !== target.color2);
      target.color2 = others[Math.floor(rnd() * others.length)];
    } else if (mutation === "resize") target.s = target.s * (rnd() < 0.5 ? 0.62 : 1.5);
    else if (mutation === "shift") target.x += (rnd() < 0.5 ? -1 : 1) * (30 + rnd() * 16);
    else if (mutation === "flip") target.flip = !target.flip;
    const center = elementCenter(c.e);
    return {
      id: n, kind: c.e.kind, mutation,
      x: center.x, y: center.y,
      r: Math.max(30, elementRadius(c.e) * 0.92),
      found: false,
    };
  });

  return { level, original, twin, diffs };
}

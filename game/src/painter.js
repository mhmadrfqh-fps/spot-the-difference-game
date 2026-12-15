// painter.js — draws every scene element kind on a 2D canvas.
// An element is { kind, x, y, s, color, color2, flip, seed } in a 560x560 panel.
// Both panels paint the same element list; the twin paints a mutated copy.

export function mulberry(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.stroke();
}

const painters = {
  sun(ctx, e) {
    const glow = ctx.createRadialGradient(e.x, e.y, 4, e.x, e.y, e.s * 2.1);
    glow.addColorStop(0, "rgba(255,236,170,0.85)");
    glow.addColorStop(1, "rgba(255,236,170,0)");
    circle(ctx, e.x, e.y, e.s * 2.1, glow);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      line(ctx, e.x + Math.cos(a) * e.s * 1.25, e.y + Math.sin(a) * e.s * 1.25,
        e.x + Math.cos(a) * e.s * 1.6, e.y + Math.sin(a) * e.s * 1.6, e.color, 4);
    }
    circle(ctx, e.x, e.y, e.s, e.color);
    circle(ctx, e.x - e.s * 0.3, e.y - e.s * 0.15, e.s * 0.13, "#7a4a12");
    circle(ctx, e.x + e.s * 0.3, e.y - e.s * 0.15, e.s * 0.13, "#7a4a12");
    ctx.beginPath(); ctx.arc(e.x, e.y + e.s * 0.1, e.s * 0.42, 0.25, Math.PI - 0.25);
    ctx.strokeStyle = "#7a4a12"; ctx.lineWidth = 3.5; ctx.stroke();
  },
  moon(ctx, e) {
    const glow = ctx.createRadialGradient(e.x, e.y, 4, e.x, e.y, e.s * 2);
    glow.addColorStop(0, "rgba(255,248,210,0.55)");
    glow.addColorStop(1, "rgba(255,248,210,0)");
    circle(ctx, e.x, e.y, e.s * 2, glow);
    circle(ctx, e.x, e.y, e.s, e.color);
    circle(ctx, e.x + e.s * 0.45, e.y - e.s * 0.3, e.s * 0.82, e.color2);
    circle(ctx, e.x - e.s * 0.35, e.y + e.s * 0.3, e.s * 0.14, "rgba(180,170,140,0.6)");
    circle(ctx, e.x - e.s * 0.1, e.y - e.s * 0.45, e.s * 0.1, "rgba(180,170,140,0.6)");
  },
  cloud(ctx, e) {
    const c = e.color;
    ellipse(ctx, e.x, e.y, e.s * 1.5, e.s * 0.55, c);
    circle(ctx, e.x - e.s * 0.7, e.y - e.s * 0.25, e.s * 0.55, c);
    circle(ctx, e.x, e.y - e.s * 0.45, e.s * 0.75, c);
    circle(ctx, e.x + e.s * 0.75, e.y - e.s * 0.2, e.s * 0.5, c);
    ellipse(ctx, e.x, e.y + e.s * 0.32, e.s * 1.35, e.s * 0.3, "rgba(120,140,180,0.18)");
  },
  star(ctx, e) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? e.s * 0.45 : e.s;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const px = e.x + Math.cos(a) * r, py = e.y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fillStyle = e.color; ctx.fill();
  },
  bird(ctx, e) {
    const f = e.flip ? -1 : 1;
    ctx.beginPath();
    ctx.arc(e.x - e.s * 0.55 * f, e.y, e.s * 0.55, Math.PI * 1.15, Math.PI * 1.95);
    ctx.arc(e.x + e.s * 0.55 * f, e.y, e.s * 0.55, Math.PI * 1.05, Math.PI * 1.85);
    ctx.strokeStyle = e.color; ctx.lineWidth = 3.2; ctx.lineCap = "round"; ctx.stroke();
  },
  mountain(ctx, e) {
    tri(ctx, e.x - e.s * 1.6, e.y, e.x, e.y - e.s * 1.7, e.x + e.s * 1.6, e.y, e.color);
    tri(ctx, e.x - e.s * 0.42, e.y - e.s * 1.25, e.x, e.y - e.s * 1.7, e.x + e.s * 0.42, e.y - e.s * 1.25, "#ffffff");
    tri(ctx, e.x, e.y - e.s * 1.7, e.x + e.s * 1.6, e.y, e.x + e.s * 0.3, e.y, "rgba(0,0,0,0.14)");
  },
  house(ctx, e) {
    const w = e.s * 1.7, h = e.s * 1.25;
    rect(ctx, e.x - w / 2, e.y - h, w, h, e.color);
    tri(ctx, e.x - w * 0.62, e.y - h, e.x, e.y - h - e.s * 0.85, e.x + w * 0.62, e.y - h, e.color2);
    rect(ctx, e.x + w * 0.22, e.y - h - e.s * 0.62, e.s * 0.3, e.s * 0.55, "#8a5a3b");
    rect(ctx, e.x - e.s * 0.24, e.y - e.s * 0.72, e.s * 0.48, e.s * 0.72, "#6b4226");
    circle(ctx, e.x + e.s * 0.13, e.y - e.s * 0.36, 3, "#ffd166");
    rect(ctx, e.x - w * 0.38, e.y - h * 0.82, e.s * 0.42, e.s * 0.42, "#ffe9a8");
    rect(ctx, e.x + w * 0.16, e.y - h * 0.82, e.s * 0.42, e.s * 0.42, "#ffe9a8");
    line(ctx, e.x - w * 0.38 + e.s * 0.21, e.y - h * 0.82, e.x - w * 0.38 + e.s * 0.21, e.y - h * 0.82 + e.s * 0.42, "#8a5a3b", 2.5);
    line(ctx, e.x + w * 0.16 + e.s * 0.21, e.y - h * 0.82, e.x + w * 0.16 + e.s * 0.21, e.y - h * 0.82 + e.s * 0.42, "#8a5a3b", 2.5);
  },
  tree(ctx, e) {
    rect(ctx, e.x - e.s * 0.11, e.y - e.s * 0.75, e.s * 0.22, e.s * 0.75, "#7a4a2b");
    circle(ctx, e.x, e.y - e.s * 1.35, e.s * 0.78, e.color);
    circle(ctx, e.x - e.s * 0.55, e.y - e.s * 0.95, e.s * 0.52, e.color);
    circle(ctx, e.x + e.s * 0.55, e.y - e.s * 0.95, e.s * 0.52, e.color);
    circle(ctx, e.x - e.s * 0.25, e.y - e.s * 1.55, e.s * 0.34, "rgba(255,255,255,0.16)");
    const rnd = mulberry(e.seed);
    for (let i = 0; i < 6; i++) {
      circle(ctx, e.x + (rnd() - 0.5) * e.s * 1.3, e.y - e.s * (0.85 + rnd() * 0.95), e.s * 0.09, e.color2);
    }
  },
  pine(ctx, e) {
    rect(ctx, e.x - e.s * 0.1, e.y - e.s * 0.4, e.s * 0.2, e.s * 0.4, "#6b4226");
    for (let i = 0; i < 3; i++) {
      const w = e.s * (1.15 - i * 0.3), top = e.y - e.s * (0.35 + i * 0.62);
      tri(ctx, e.x - w / 2, top, e.x, top - e.s * 0.85, e.x + w / 2, top, e.color);
    }
    circle(ctx, e.x, e.y - e.s * 2.25, e.s * 0.11, e.color2);
  },
  boat(ctx, e) {
    const f = e.flip ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(e.x - e.s * 1.25, e.y);
    ctx.lineTo(e.x + e.s * 1.25, e.y);
    ctx.lineTo(e.x + e.s * 0.85, e.y + e.s * 0.5);
    ctx.lineTo(e.x - e.s * 0.85, e.y + e.s * 0.5);
    ctx.closePath(); ctx.fillStyle = e.color2; ctx.fill();
    rect(ctx, e.x - e.s * 1.25, e.y - e.s * 0.14, e.s * 2.5, e.s * 0.16, "#8a5a3b");
    line(ctx, e.x, e.y, e.x, e.y - e.s * 1.9, "#6b4226", 4);
    tri(ctx, e.x + 3 * f, e.y - e.s * 1.85, e.x + 3 * f, e.y - e.s * 0.25, e.x + e.s * 0.95 * f, e.y - e.s * 0.25, e.color);
    tri(ctx, e.x - 3 * f, e.y - e.s * 1.6, e.x - 3 * f, e.y - e.s * 0.25, e.x - e.s * 0.7 * f, e.y - e.s * 0.25, "#ffffff");
    tri(ctx, e.x, e.y - e.s * 1.9, e.x + e.s * 0.42 * f, e.y - e.s * 1.74, e.x, e.y - e.s * 1.58, "#e4572e");
  },
  lantern(ctx, e) {
    line(ctx, e.x, e.y - e.s * 1.5, e.x, e.y - e.s * 0.72, "rgba(40,30,20,0.65)", 2.5);
    const glow = ctx.createRadialGradient(e.x, e.y, 2, e.x, e.y, e.s * 1.7);
    glow.addColorStop(0, "rgba(255,210,120,0.75)");
    glow.addColorStop(1, "rgba(255,210,120,0)");
    circle(ctx, e.x, e.y, e.s * 1.7, glow);
    ellipse(ctx, e.x, e.y, e.s * 0.72, e.s * 0.85, e.color);
    ctx.strokeStyle = "rgba(120,40,0,0.45)"; ctx.lineWidth = 2;
    for (const k of [-0.45, 0, 0.45]) {
      ctx.beginPath(); ctx.ellipse(e.x, e.y, Math.abs(k) * e.s + 2, e.s * 0.85, 0, 0, Math.PI * 2); ctx.stroke();
    }
    rect(ctx, e.x - e.s * 0.34, e.y - e.s * 0.95, e.s * 0.68, e.s * 0.16, "#7a3b12");
    rect(ctx, e.x - e.s * 0.34, e.y + e.s * 0.8, e.s * 0.68, e.s * 0.16, "#7a3b12");
    line(ctx, e.x, e.y + e.s * 0.96, e.x, e.y + e.s * 1.35, "#e4572e", 3);
  },
  balloon(ctx, e) {
    ctx.beginPath();
    ctx.moveTo(e.x, e.y + e.s * 0.95);
    ctx.quadraticCurveTo(e.x + e.s * 0.25, e.y + e.s * 1.5, e.x - e.s * 0.1, e.y + e.s * 2.0);
    ctx.strokeStyle = "rgba(60,50,40,0.7)"; ctx.lineWidth = 2; ctx.stroke();
    ellipse(ctx, e.x, e.y, e.s * 0.78, e.s * 0.95, e.color);
    ellipse(ctx, e.x - e.s * 0.28, e.y - e.s * 0.35, e.s * 0.2, e.s * 0.32, "rgba(255,255,255,0.45)");
    tri(ctx, e.x - e.s * 0.16, e.y + e.s * 0.9, e.x + e.s * 0.16, e.y + e.s * 0.9, e.x, e.y + e.s * 1.08, e.color);
  },
  flower(ctx, e) {
    line(ctx, e.x, e.y, e.x, e.y - e.s * 0.9, "#3e7d44", 3.5);
    ellipse(ctx, e.x - e.s * 0.28, e.y - e.s * 0.45, e.s * 0.3, e.s * 0.14, "#57a773");
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circle(ctx, e.x + Math.cos(a) * e.s * 0.34, e.y - e.s * 1.05 + Math.sin(a) * e.s * 0.34, e.s * 0.3, e.color);
    }
    circle(ctx, e.x, e.y - e.s * 1.05, e.s * 0.26, e.color2);
  },
  mushroom(ctx, e) {
    rect(ctx, e.x - e.s * 0.3, e.y - e.s * 0.7, e.s * 0.6, e.s * 0.7, "#f3e5cf");
    ctx.beginPath(); ctx.arc(e.x, e.y - e.s * 0.65, e.s * 0.95, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = e.color; ctx.fill();
    circle(ctx, e.x - e.s * 0.4, e.y - e.s * 1.05, e.s * 0.16, "#ffffff");
    circle(ctx, e.x + e.s * 0.25, e.y - e.s * 1.3, e.s * 0.2, "#ffffff");
    circle(ctx, e.x + e.s * 0.55, e.y - e.s * 0.9, e.s * 0.12, "#ffffff");
  },
  fish(ctx, e) {
    const f = e.flip ? -1 : 1;
    ellipse(ctx, e.x, e.y, e.s * 1.05, e.s * 0.55, e.color);
    tri(ctx, e.x - e.s * 0.95 * f, e.y, e.x - e.s * 1.55 * f, e.y - e.s * 0.55, e.x - e.s * 1.55 * f, e.y + e.s * 0.55, e.color2);
    tri(ctx, e.x - e.s * 0.1 * f, e.y - e.s * 0.45, e.x + e.s * 0.35 * f, e.y - e.s * 0.45, e.x + e.s * 0.1 * f, e.y - e.s * 0.85, e.color2);
    circle(ctx, e.x + e.s * 0.55 * f, e.y - e.s * 0.12, e.s * 0.13, "#ffffff");
    circle(ctx, e.x + e.s * 0.58 * f, e.y - e.s * 0.12, e.s * 0.07, "#1c2b3a");
    ctx.beginPath(); ctx.arc(e.x + e.s * 0.25 * f, e.y, e.s * 0.4, -0.9, 0.9);
    ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 3; ctx.stroke();
  },
  bubble(ctx, e) {
    circle(ctx, e.x, e.y, e.s, "rgba(200,235,255,0.22)");
    ctx.beginPath(); ctx.arc(e.x, e.y, e.s, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(220,245,255,0.8)"; ctx.lineWidth = 2; ctx.stroke();
    circle(ctx, e.x - e.s * 0.35, e.y - e.s * 0.35, e.s * 0.22, "rgba(255,255,255,0.75)");
  },
  coral(ctx, e) {
    ctx.strokeStyle = e.color; ctx.lineCap = "round";
    const branch = (x, y, len, ang, w, depth) => {
      const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
      line(ctx, x, y, x2, y2, e.color, w);
      circle(ctx, x2, y2, w * 0.62, e.color2);
      if (depth <= 0) return;
      branch(x2, y2, len * 0.72, ang - 0.5, w * 0.72, depth - 1);
      branch(x2, y2, len * 0.72, ang + 0.45, w * 0.72, depth - 1);
    };
    branch(e.x, e.y, e.s * 0.85, -Math.PI / 2, e.s * 0.3, 3);
  },
  cactus(ctx, e) {
    ctx.fillStyle = e.color;
    const arm = (x, y, w, h) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, w / 2); ctx.fill(); };
    arm(e.x - e.s * 0.28, e.y - e.s * 1.9, e.s * 0.56, e.s * 1.9);
    arm(e.x - e.s * 0.95, e.y - e.s * 1.45, e.s * 0.4, e.s * 0.75);
    arm(e.x - e.s * 0.95, e.y - e.s * 0.95, e.s * 0.75, e.s * 0.4);
    arm(e.x + e.s * 0.55, e.y - e.s * 1.65, e.s * 0.4, e.s * 0.85);
    arm(e.x + e.s * 0.2, e.y - e.s * 1.05, e.s * 0.75, e.s * 0.4);
    circle(ctx, e.x, e.y - e.s * 2.02, e.s * 0.2, e.color2);
    circle(ctx, e.x, e.y - e.s * 2.02, e.s * 0.09, "#ffd166");
  },
  snowman(ctx, e) {
    circle(ctx, e.x, e.y - e.s * 0.55, e.s * 0.72, "#ffffff");
    circle(ctx, e.x, e.y - e.s * 1.5, e.s * 0.5, "#ffffff");
    circle(ctx, e.x - e.s * 0.17, e.y - e.s * 1.62, e.s * 0.06, "#223");
    circle(ctx, e.x + e.s * 0.17, e.y - e.s * 1.62, e.s * 0.06, "#223");
    tri(ctx, e.x, e.y - e.s * 1.5, e.x + e.s * 0.55, e.y - e.s * 1.42, e.x, e.y - e.s * 1.36, "#f4842c");
    rect(ctx, e.x - e.s * 0.42, e.y - e.s * 2.02, e.s * 0.84, e.s * 0.14, e.color);
    rect(ctx, e.x - e.s * 0.3, e.y - e.s * 2.42, e.s * 0.6, e.s * 0.42, e.color);
    rect(ctx, e.x - e.s * 0.34, e.y - e.s * 1.18, e.s * 0.68, e.s * 0.2, e.color2);
    line(ctx, e.x - e.s * 0.6, e.y - e.s * 0.95, e.x - e.s * 1.25, e.y - e.s * 1.5, "#7a4a2b", 4);
    line(ctx, e.x + e.s * 0.6, e.y - e.s * 0.95, e.x + e.s * 1.25, e.y - e.s * 1.35, "#7a4a2b", 4);
    circle(ctx, e.x, e.y - e.s * 0.72, e.s * 0.07, "#223");
    circle(ctx, e.x, e.y - e.s * 0.45, e.s * 0.07, "#223");
  },
  umbrella(ctx, e) {
    line(ctx, e.x, e.y, e.x, e.y - e.s * 1.15, "#8a5a3b", 4.5);
    ctx.beginPath(); ctx.arc(e.x, e.y - e.s * 1.05, e.s * 1.35, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = e.color; ctx.fill();
    ctx.beginPath(); ctx.arc(e.x, e.y - e.s * 1.05, e.s * 0.8, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = e.color2; ctx.fill();
    ctx.beginPath(); ctx.arc(e.x, e.y - e.s * 1.05, e.s * 0.34, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = e.color; ctx.fill();
    circle(ctx, e.x, e.y - e.s * 2.42, e.s * 0.1, "#ffd166");
  },
  kite(ctx, e) {
    const f = e.flip ? -1 : 1;
    tri(ctx, e.x, e.y - e.s * 1.1, e.x + e.s * 0.75 * f, e.y, e.x, e.y + e.s * 0.25, e.color);
    tri(ctx, e.x, e.y - e.s * 1.1, e.x - e.s * 0.75 * f, e.y, e.x, e.y + e.s * 0.25, e.color2);
    tri(ctx, e.x, e.y + e.s * 0.25, e.x + e.s * 0.75 * f, e.y, e.x, e.y + e.s * 1.25, e.color2);
    tri(ctx, e.x, e.y + e.s * 0.25, e.x - e.s * 0.75 * f, e.y, e.x, e.y + e.s * 1.25, e.color);
    ctx.beginPath();
    ctx.moveTo(e.x, e.y + e.s * 1.25);
    ctx.quadraticCurveTo(e.x - e.s * 0.7 * f, e.y + e.s * 1.9, e.x - e.s * 0.2 * f, e.y + e.s * 2.5);
    ctx.strokeStyle = "rgba(60,50,40,0.75)"; ctx.lineWidth = 2; ctx.stroke();
    for (let i = 1; i <= 3; i++) {
      const bx = e.x - e.s * 0.42 * f * Math.sin(i), by = e.y + e.s * (1.25 + i * 0.4);
      tri(ctx, bx - 7, by - 5, bx + 7, by - 5, bx, by + 7, i % 2 ? "#e4572e" : "#ffd166");
    }
  },
  stall(ctx, e) {
    const w = e.s * 2.1;
    rect(ctx, e.x - w / 2, e.y - e.s * 0.95, w, e.s * 0.95, "#a9744f");
    rect(ctx, e.x - w / 2, e.y - e.s * 0.95, w, e.s * 0.16, "#8a5a3b");
    line(ctx, e.x - w / 2 + 6, e.y, e.x - w / 2 + 6, e.y - e.s * 1.9, "#6b4226", 5);
    line(ctx, e.x + w / 2 - 6, e.y, e.x + w / 2 - 6, e.y - e.s * 1.9, "#6b4226", 5);
    for (let i = 0; i < 6; i++) {
      const x0 = e.x - w * 0.58 + (i * w * 1.16) / 6;
      ctx.beginPath();
      ctx.moveTo(x0, e.y - e.s * 1.78);
      ctx.lineTo(x0 + (w * 1.16) / 6, e.y - e.s * 1.78);
      ctx.lineTo(x0 + (w * 1.16) / 12, e.y - e.s * 2.25);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? e.color2 : e.color; ctx.fill();
    }
    const rnd = mulberry(e.seed);
    for (let i = 0; i < 7; i++) {
      circle(ctx, e.x - w * 0.38 + i * w * 0.125, e.y - e.s * (1.08 + rnd() * 0.1), e.s * 0.17,
        ["#e4572e", "#ffd166", "#57a773", "#c7519c"][i % 4]);
    }
  },
  wave(ctx, e) {
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const px = e.x - e.s * 1.6 + (i / 24) * e.s * 3.2;
      const py = e.y + Math.sin(i * 1.1 + e.seed) * e.s * 0.16;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = e.color; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.stroke();
  },
  rock(ctx, e) {
    ctx.beginPath();
    ctx.moveTo(e.x - e.s, e.y);
    ctx.lineTo(e.x - e.s * 0.55, e.y - e.s * 0.75);
    ctx.lineTo(e.x + e.s * 0.15, e.y - e.s * 0.95);
    ctx.lineTo(e.x + e.s * 0.85, e.y - e.s * 0.45);
    ctx.lineTo(e.x + e.s, e.y);
    ctx.closePath(); ctx.fillStyle = e.color; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(e.x - e.s * 0.55, e.y - e.s * 0.75);
    ctx.lineTo(e.x + e.s * 0.15, e.y - e.s * 0.95);
    ctx.lineTo(e.x + e.s * 0.3, e.y - e.s * 0.3);
    ctx.lineTo(e.x - e.s * 0.25, e.y - e.s * 0.25);
    ctx.closePath(); ctx.fillStyle = "rgba(255,255,255,0.22)"; ctx.fill();
  },
  grass(ctx, e) {
    ctx.strokeStyle = e.color; ctx.lineWidth = 3; ctx.lineCap = "round";
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(e.x + i * e.s * 0.22, e.y);
      ctx.quadraticCurveTo(e.x + i * e.s * 0.3, e.y - e.s * 0.6, e.x + i * e.s * 0.45, e.y - e.s * (0.85 - Math.abs(i) * 0.12));
      ctx.stroke();
    }
  },
  shell(ctx, e) {
    ctx.beginPath(); ctx.arc(e.x, e.y, e.s, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = e.color; ctx.fill();
    ctx.strokeStyle = "rgba(160,90,60,0.55)"; ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      line(ctx, e.x, e.y, e.x + i * e.s * 0.42, e.y - e.s * (1 - Math.abs(i) * 0.18), "rgba(160,90,60,0.55)", 2);
    }
    ellipse(ctx, e.x, e.y, e.s * 1.02, e.s * 0.22, e.color2);
  },
  gift(ctx, e) {
    rect(ctx, e.x - e.s * 0.75, e.y - e.s * 1.05, e.s * 1.5, e.s * 1.05, e.color);
    rect(ctx, e.x - e.s * 0.85, e.y - e.s * 1.3, e.s * 1.7, e.s * 0.32, e.color2);
    rect(ctx, e.x - e.s * 0.14, e.y - e.s * 1.3, e.s * 0.28, e.s * 1.3, e.color2);
    ellipse(ctx, e.x - e.s * 0.34, e.y - e.s * 1.48, e.s * 0.34, e.s * 0.18, e.color2);
    ellipse(ctx, e.x + e.s * 0.34, e.y - e.s * 1.48, e.s * 0.34, e.s * 0.18, e.color2);
  },
  pumpkin(ctx, e) {
    ellipse(ctx, e.x, e.y - e.s * 0.55, e.s * 0.95, e.s * 0.72, e.color);
    ctx.strokeStyle = "rgba(150,70,10,0.5)"; ctx.lineWidth = 2.5;
    for (const k of [-0.55, 0, 0.55]) {
      ctx.beginPath(); ctx.ellipse(e.x, e.y - e.s * 0.55, Math.abs(k) * e.s + 3, e.s * 0.72, 0, 0, Math.PI * 2); ctx.stroke();
    }
    rect(ctx, e.x - e.s * 0.11, e.y - e.s * 1.5, e.s * 0.22, e.s * 0.34, "#4a7c3a");
    tri(ctx, e.x - e.s * 0.5, e.y - e.s * 0.72, e.x - e.s * 0.18, e.y - e.s * 0.72, e.x - e.s * 0.34, e.y - e.s * 0.42, "#5b3405");
    tri(ctx, e.x + e.s * 0.18, e.y - e.s * 0.72, e.x + e.s * 0.5, e.y - e.s * 0.72, e.x + e.s * 0.34, e.y - e.s * 0.42, "#5b3405");
  },
  cupcake(ctx, e) {
    tri(ctx, e.x - e.s * 0.72, e.y - e.s * 0.85, e.x + e.s * 0.72, e.y - e.s * 0.85, e.x + e.s * 0.48, e.y, e.color2);
    tri(ctx, e.x - e.s * 0.72, e.y - e.s * 0.85, e.x - e.s * 0.48, e.y, e.x + e.s * 0.48, e.y, e.color2);
    circle(ctx, e.x - e.s * 0.42, e.y - e.s * 0.95, e.s * 0.42, e.color);
    circle(ctx, e.x + e.s * 0.42, e.y - e.s * 0.95, e.s * 0.42, e.color);
    circle(ctx, e.x, e.y - e.s * 1.25, e.s * 0.5, e.color);
    circle(ctx, e.x, e.y - e.s * 1.78, e.s * 0.2, "#d90429");
    line(ctx, e.x, e.y - e.s * 1.92, e.x + e.s * 0.18, e.y - e.s * 2.1, "#4a7c3a", 2.5);
  },
};

export function paintElement(ctx, e) {
  const fn = painters[e.kind];
  if (fn) fn(ctx, e);
}

export function paintBackdrop(ctx, theme, W, H) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, theme.sky[0]);
  sky.addColorStop(0.62, theme.sky[1]);
  sky.addColorStop(1, theme.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // distant rolling hills / dunes / reef silhouettes
  ctx.fillStyle = theme.far;
  ctx.beginPath();
  ctx.moveTo(0, theme.horizon);
  for (let x = 0; x <= W; x += 28) {
    ctx.lineTo(x, theme.horizon - 26 - Math.sin(x * 0.011 + theme.seed) * 30 - Math.sin(x * 0.03 + 2) * 9);
  }
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  // ground band
  const ground = ctx.createLinearGradient(0, theme.horizon, 0, H);
  ground.addColorStop(0, theme.ground[0]);
  ground.addColorStop(1, theme.ground[1]);
  ctx.fillStyle = ground;
  ctx.beginPath();
  ctx.moveTo(0, theme.horizon + 34);
  for (let x = 0; x <= W; x += 28) {
    ctx.lineTo(x, theme.horizon + 30 + Math.sin(x * 0.014 + theme.seed * 2) * 12);
  }
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  // soft vignette so both panels share one mood
  const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(10,10,30,0.20)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}

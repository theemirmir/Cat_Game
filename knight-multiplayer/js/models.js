'use strict';

function px(ctx, x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), w, h);
}

function shade(hex, amt) {
  const n = hex.replace('#', '');
  const r = Math.max(0, Math.min(255, parseInt(n.slice(0, 2), 16) + amt));
  const g = Math.max(0, Math.min(255, parseInt(n.slice(2, 4), 16) + amt));
  const b = Math.max(0, Math.min(255, parseInt(n.slice(4, 6), 16) + amt));
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
}

function drawShadow(ctx, wide) {
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(0, 2, wide || 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function skinKey(skin) {
  if (!skin || !skin.id) return 'default';
  return skin.id.split('-').pop();
}

function drawFx(ctx, skin, t) {
  if (!skin || skin.fx === 'none') return;
  const pal = skin.pal;
  if (skin.fx === 'spark') {
    for (let i = 0; i < 7; i++) {
      const a = t * 4 + i * 0.9;
      px(ctx, Math.sin(a) * 22, -34 + Math.cos(a * 1.3) * 14, 2, 2, pal.accent);
    }
  } else if (skin.fx === 'smoke') {
    ctx.globalAlpha = 0.4;
    px(ctx, -22, -14, 10, 8, shade(pal.secondary, 24));
    px(ctx, 14, -20, 9, 7, shade(pal.primary, 16));
    ctx.globalAlpha = 1;
  } else if (skin.fx === 'aurora') {
    ctx.globalAlpha = 0.55;
    px(ctx, -24, -42, 48, 3, pal.glow);
    px(ctx, -18, -38, 36, 2, pal.accent);
    ctx.globalAlpha = 1;
  } else if (skin.fx === 'crown') {
    px(ctx, -8, -70, 16, 3, pal.accent);
    px(ctx, -10, -74, 3, 5, pal.accent);
    px(ctx, -1, -76, 3, 8, pal.glow);
    px(ctx, 7, -74, 3, 5, pal.accent);
  }
}

function drawSkinGear(ctx, skin, t, model) {
  if (!skin || !skin.id) return;
  const pal = skin.pal;
  const key = skinKey(skin);
  if (key === 'default') return;
  if (skin.fx === 'spark' || key === 'gilded') {
    px(ctx, -14, -24, 28, 3, pal.accent);
    px(ctx, -5, -12, 10, 3, pal.metal);
    px(ctx, -16, -38, 6, 7, pal.accent);
    px(ctx, 10, -38, 6, 7, pal.accent);
  }
  if (skin.fx === 'smoke') {
    px(ctx, -18, -56, 12, 7, shade(pal.secondary, -4));
    px(ctx, 8, -54, 10, 6, pal.secondary);
    px(ctx, -20, -34, 9, 18, shade(pal.cape || pal.secondary, -10));
  }
  if (skin.fx === 'aurora') {
    const wave = Math.sin(t * 5) * 2;
    px(ctx, -20, -48 + wave, 6, 14, pal.glow);
    px(ctx, 14, -46 - wave, 6, 14, pal.accent);
    px(ctx, -10, -58, 20, 2, pal.glow);
  }
  if (skin.fx === 'crown' || key === 'mythic' || key === 'triumph') {
    px(ctx, -15, -26, 30, 3, pal.accent);
    px(ctx, 12, -62, 3, 12, pal.glow);
    px(ctx, -15, -62, 3, 10, pal.accent);
  }
  if (model === 'knight' && key === 'banner') {
    px(ctx, -24, -54, 5, 22, pal.glow);
    px(ctx, -22, -52, 12, 8, pal.accent);
  }
  if (model === 'paladin' && (key === 'mythic' || key === 'dawn')) {
    px(ctx, -6, -74, 12, 5, pal.glow);
    px(ctx, -2, -80, 4, 8, '#fff6d0');
  }
  if (model === 'lancer' && key !== 'default') {
    px(ctx, 10, -40, 16, 3, pal.glow);
    px(ctx, -18, -64, 4, 10, pal.accent);
    px(ctx, 14, -64, 4, 10, pal.accent);
    if (key === 'gilded') px(ctx, -20, -36, 8, 16, pal.accent);
    if (key === 'night') px(ctx, -22, -50, 10, 18, pal.secondary);
    if (key === 'aurora') {
      px(ctx, -16, -70, 6, 12, pal.glow);
      px(ctx, 12, -70, 6, 12, pal.accent);
    }
    if (key === 'mythic') {
      px(ctx, -8, -74, 16, 4, pal.accent);
      px(ctx, 28, -48, 8, 8, pal.glow);
    }
  }
  if (model === 'archer' && (key === 'mythic' || key === 'storm')) {
    px(ctx, -16, -60, 5, 10, pal.accent);
    px(ctx, 12, -58, 5, 8, pal.glow);
  }
  if (model === 'rogue' && (key === 'obsidian' || key === 'mythic')) {
    px(ctx, -8, -48, 16, 4, pal.glow);
    px(ctx, 12, -30, 8, 3, '#f4f7ff');
  }
  if (model === 'druid' && key === 'mythic') px(ctx, -8, -70, 16, 4, pal.accent);
  if (model === 'golem' && key === 'mythic') px(ctx, -6, -48, 12, 6, pal.accent);
  if (model === 'king' && key === 'mythic') px(ctx, -10, -72, 20, 4, pal.accent);
}

function legs(ctx, pal, bob, wide, tall) {
  const w = wide ? 8 : 6;
  const h = tall || 16;
  px(ctx, -w - 1, -h + bob, w, h, pal.secondary);
  px(ctx, 2, -h - bob, w, h, pal.secondary);
  px(ctx, -w - 1, -h + 4 + bob, w, 3, shade(pal.secondary, 18));
  px(ctx, 2, -h + 4 - bob, w, 3, shade(pal.secondary, 18));
  px(ctx, -w - 2, -3 + bob, w + 2, 4, shade(pal.secondary, -32));
  px(ctx, 1, -3 - bob, w + 2, 4, shade(pal.secondary, -32));
}

function torso(ctx, pal, y, w, h) {
  px(ctx, -Math.round(w / 2), y, w, h, pal.primary);
  px(ctx, -Math.round(w / 2) + 2, y + 2, w - 4, 3, shade(pal.primary, 26));
  px(ctx, -Math.round(w / 2), y + h - 3, w, 3, shade(pal.primary, -22));
}

function arms(ctx, pal, y, reach) {
  px(ctx, -16, y, 6, 14, pal.primary);
  px(ctx, 10, y, 6, 14, pal.primary);
  px(ctx, -16, y + 12, 6, 5, pal.skin);
  px(ctx, 10 + (reach || 0), y + 12, 6, 5, pal.skin);
}

function face(ctx, pal, y) {
  px(ctx, -7, y, 14, 13, pal.skin);
  px(ctx, -5, y + 5, 3, 3, '#1a1420');
  px(ctx, 2, y + 5, 3, 3, '#1a1420');
  px(ctx, -4, y + 6, 1, 1, '#ffffff');
  px(ctx, 3, y + 6, 1, 1, '#ffffff');
}

function drawHornedKnight(ctx, pal, bob, slash, t) {
  const sway = Math.sin(t * 6) * 1.8;
  px(ctx, -22 + sway, -42, 12, 30, pal.cape);
  px(ctx, -24 + sway, -26, 8, 18, shade(pal.cape, -24));
  legs(ctx, pal, bob, false, 17);
  torso(ctx, pal, -38, 20, 22);
  px(ctx, -8, -34, 16, 4, pal.accent);
  px(ctx, -4, -28, 8, 8, pal.metal);
  px(ctx, -2, -26, 4, 4, pal.glow);
  arms(ctx, pal, -36, slash ? 4 : 0);
  px(ctx, -18, -40, 7, 8, pal.metal);
  px(ctx, 11, -40, 7, 8, pal.metal);
  face(ctx, pal, -52);
  px(ctx, -10, -56, 20, 10, pal.metal);
  px(ctx, -8, -50, 16, 4, '#1a2438');
  px(ctx, -6, -49, 4, 2, pal.glow);
  px(ctx, 2, -49, 4, 2, pal.glow);
  px(ctx, -14, -62, 5, 12, pal.accent);
  px(ctx, 9, -62, 5, 12, pal.accent);
  px(ctx, -18, -66, 6, 6, pal.accent);
  px(ctx, 12, -66, 6, 6, pal.accent);
  px(ctx, -3, -60, 6, 4, pal.accent);
  px(ctx, -24, -36, 10, 20, pal.secondary);
  px(ctx, -22, -34, 7, 16, pal.metal);
  px(ctx, -20, -28, 4, 6, pal.accent);
  if (slash) {
    px(ctx, 12, -34, 28, 5, pal.metal);
    px(ctx, 38, -38, 4, 12, pal.glow);
    px(ctx, 16, -38, 20, 2, pal.glow);
    px(ctx, 20, -28, 16, 2, pal.accent);
  } else {
    px(ctx, 14, -46, 5, 30, pal.metal);
    px(ctx, 12, -18, 9, 4, pal.accent);
    px(ctx, 15, -50, 3, 6, pal.glow);
  }
}

function drawEmberPaladin(ctx, pal, bob, slash, t) {
  const sway = Math.sin(t * 5) * 1.5;
  px(ctx, -24 + sway, -44, 13, 34, pal.cape);
  px(ctx, -26 + sway, -26, 9, 20, shade(pal.cape, -22));
  legs(ctx, pal, bob, true, 18);
  torso(ctx, pal, -40, 24, 24);
  px(ctx, -10, -36, 20, 5, pal.accent);
  px(ctx, -6, -30, 12, 8, pal.metal);
  px(ctx, -3, -28, 6, 4, pal.glow);
  arms(ctx, pal, -38, slash ? 5 : 0);
  px(ctx, -20, -42, 8, 10, pal.metal);
  px(ctx, 12, -42, 8, 10, pal.metal);
  face(ctx, pal, -54);
  px(ctx, -11, -58, 22, 12, pal.metal);
  px(ctx, -8, -52, 16, 4, '#2a1810');
  px(ctx, -6, -51, 4, 2, pal.glow);
  px(ctx, 2, -51, 4, 2, pal.glow);
  px(ctx, -8, -66, 16, 7, pal.glow);
  px(ctx, -2, -74, 4, 10, '#ffefb0');
  px(ctx, -28, -40, 14, 26, pal.secondary);
  px(ctx, -26, -38, 10, 22, pal.metal);
  px(ctx, -24, -32, 6, 10, pal.accent);
  px(ctx, -23, -30, 4, 6, pal.glow);
  for (let i = 0; i < 5; i++) {
    const fy = -20 - ((t * 18 + i * 8) % 26);
    px(ctx, -12 + i * 5, fy, 2, 4, i % 2 ? pal.glow : pal.accent);
  }
  if (slash) {
    px(ctx, 14, -36, 16, 14, pal.metal);
    px(ctx, 28, -42, 10, 22, pal.glow);
    px(ctx, 30, -38, 6, 14, '#fff1c2');
  } else {
    px(ctx, 14, -48, 6, 30, pal.secondary);
    px(ctx, 8, -56, 20, 14, pal.metal);
    px(ctx, 12, -54, 12, 6, pal.glow);
    px(ctx, 16, -52, 4, 4, '#fff1c2');
  }
}

function drawFrostLancer(ctx, pal, bob, slash, t) {
  const sway = Math.sin(t * 5.5) * 1.3;
  px(ctx, -20 + sway, -44, 11, 32, pal.cape);
  legs(ctx, pal, bob, false, 17);
  torso(ctx, pal, -38, 18, 22);
  px(ctx, -7, -34, 14, 4, pal.accent);
  arms(ctx, pal, -36, slash ? 6 : 2);
  px(ctx, -16, -40, 6, 8, pal.metal);
  px(ctx, 10, -40, 6, 8, pal.metal);
  face(ctx, pal, -52);
  px(ctx, -10, -56, 20, 11, pal.metal);
  px(ctx, -8, -50, 16, 4, '#163044');
  px(ctx, -6, -49, 4, 2, pal.glow);
  px(ctx, 2, -49, 4, 2, pal.glow);
  px(ctx, -16, -64, 5, 16, pal.accent);
  px(ctx, 11, -64, 5, 16, pal.accent);
  px(ctx, -2, -68, 4, 10, pal.glow);
  px(ctx, -12, -46, 24, 5, '#e8f7ff');
  px(ctx, -22, -34, 8, 16, pal.secondary);
  px(ctx, -20, -32, 5, 12, pal.metal);
  const reach = slash ? 28 : 24;
  px(ctx, 12, -33, reach, 5, pal.metal);
  px(ctx, 12, -31, reach, 2, shade(pal.metal, -20));
  px(ctx, 12 + reach, -40, 10, 18, pal.glow);
  px(ctx, 14 + reach, -37, 6, 12, '#ffffff');
  px(ctx, 11 + reach, -46, 4, 8, pal.accent);
  px(ctx, 18 + reach, -46, 4, 8, pal.accent);
  px(ctx, 15 + reach, -50, 3, 6, '#ffffff');
  px(ctx, 18 + reach, -34, 6, 8, '#ffffff');
  if (slash) {
    px(ctx, 16, -28, reach - 2, 2, pal.accent);
    ctx.globalAlpha = 0.4;
    px(ctx, 12, -36, reach, 10, pal.glow);
    ctx.globalAlpha = 1;
  }
  for (let i = 0; i < 5; i++) {
    px(ctx, -22 + i * 3, -24 - ((t * 10 + i * 7) % 20), 2, 2, pal.glow);
  }
}

function drawStormArcher(ctx, pal, bob, slash, t) {
  const sway = Math.sin(t * 7) * 1.7;
  px(ctx, -20 + sway, -40, 11, 26, pal.cape);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -36, 18, 21);
  px(ctx, -8, -32, 16, 3, pal.accent);
  arms(ctx, pal, -34, slash ? 4 : 0);
  face(ctx, pal, -50);
  px(ctx, -11, -56, 22, 10, pal.secondary);
  px(ctx, -9, -52, 18, 4, pal.primary);
  px(ctx, -14, -58, 8, 5, pal.accent);
  px(ctx, 8, -58, 7, 4, pal.glow);
  px(ctx, -18, -40, 6, 22, pal.accent);
  px(ctx, -20, -36, 4, 12, pal.metal);
  px(ctx, -16, -30, 4, 12, pal.secondary);
  ctx.strokeStyle = pal.metal;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(14, -30, 15, -1.35, 1.35);
  ctx.stroke();
  ctx.strokeStyle = pal.glow;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14, -45);
  ctx.lineTo(slash ? 28 : 14, -30);
  ctx.lineTo(14, -15);
  ctx.stroke();
  px(ctx, 10, -34, 7, 8, pal.skin);
  px(ctx, 12, -32, 4, 4, pal.accent);
  if (slash) {
    px(ctx, 18, -32, 24, 3, pal.glow);
    px(ctx, 40, -35, 6, 8, pal.accent);
    px(ctx, 24, -37, 3, 2, '#ffe56a');
    px(ctx, 32, -28, 3, 2, '#ffe56a');
  }
  if (Math.sin(t * 14) > 0.35) {
    px(ctx, 14, -50, 2, 8, pal.glow);
    px(ctx, 20, -18, 2, 7, pal.accent);
  }
}

function drawShadowRogue(ctx, pal, bob, slash, t) {
  const sway = Math.sin(t * 8) * 2.1;
  px(ctx, -22 + sway, -40, 13, 28, pal.cape);
  px(ctx, -24 + sway, -22, 10, 16, shade(pal.cape, -16));
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -36, 16, 21);
  px(ctx, -7, -32, 14, 3, pal.accent);
  arms(ctx, pal, -34, slash ? 3 : 0);
  face(ctx, pal, -50);
  px(ctx, -11, -56, 22, 14, pal.secondary);
  px(ctx, -9, -50, 18, 8, pal.primary);
  px(ctx, -8, -36, 16, 3, pal.accent);
  px(ctx, -6, -46, 4, 3, '#f4f0ff');
  px(ctx, 2, -46, 4, 3, '#f4f0ff');
  px(ctx, -5, -45, 2, 2, pal.glow);
  px(ctx, 3, -45, 2, 2, pal.glow);
  px(ctx, -14, -34, 10, 7, shade(pal.cape, 36));
  px(ctx, 8, -26, 7, 10, pal.secondary);
  if (slash) {
    px(ctx, 10, -34, 20, 4, '#f4f7ff');
    px(ctx, 8, -22, 20, 4, pal.glow);
    px(ctx, 28, -38, 5, 10, pal.accent);
    px(ctx, 26, -26, 5, 10, pal.accent);
    px(ctx, 30, -36, 3, 3, '#ffffff');
  } else {
    px(ctx, 12, -34, 5, 22, '#f4f7ff');
    px(ctx, 19, -32, 5, 22, '#d7def0');
    px(ctx, 11, -14, 7, 4, pal.accent);
    px(ctx, 18, -12, 7, 4, pal.accent);
    px(ctx, 13, -36, 3, 5, pal.glow);
    px(ctx, 20, -34, 3, 5, pal.glow);
  }
  ctx.globalAlpha = 0.3;
  px(ctx, -26, -34, 10, 26, pal.glow);
  ctx.globalAlpha = 1;
}

function drawGroveDruid(ctx, pal, bob, slash, t) {
  const sway = Math.sin(t * 5) * 1.6;
  px(ctx, -20 + sway, -42, 12, 30, pal.cape);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -38, 18, 23);
  px(ctx, -8, -34, 16, 4, pal.accent);
  arms(ctx, pal, -36, 0);
  face(ctx, pal, -52);
  px(ctx, -10, -56, 20, 8, pal.secondary);
  px(ctx, -16, -66, 6, 14, pal.accent);
  px(ctx, 10, -66, 6, 14, pal.accent);
  px(ctx, -18, -70, 5, 6, pal.glow);
  px(ctx, 13, -70, 5, 6, pal.glow);
  px(ctx, 14, -54, 4, 38, pal.secondary);
  px(ctx, 10, -64, 13, 12, pal.glow);
  px(ctx, 12, -68, 9, 5, pal.accent);
  if (slash) px(ctx, 16, -38, 16, 5, pal.glow);
  const leaf = Math.sin(t * 6) * 2;
  px(ctx, -18, -28 + leaf, 4, 4, pal.glow);
}

function drawIronGolem(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, true, 18);
  px(ctx, -16, -42, 32, 26, pal.primary);
  px(ctx, -14, -40, 28, 6, shade(pal.primary, 22));
  px(ctx, -8, -34, 16, 10, pal.metal);
  px(ctx, -4, -32, 8, 6, pal.glow);
  px(ctx, -22, -40, 8, 18, pal.secondary);
  px(ctx, 14, -40, 8, 18, pal.secondary);
  px(ctx, slash ? 16 : 14, -26, 12, 14, pal.secondary);
  px(ctx, -28, -26, 12, 14, pal.secondary);
  px(ctx, slash ? 20 : 18, -22, 6, 6, pal.metal);
  px(ctx, -26, -22, 6, 6, pal.metal);
  px(ctx, -12, -56, 24, 16, pal.metal);
  px(ctx, -8, -50, 16, 5, '#1a2430');
  px(ctx, -6, -49, 4, 3, pal.glow);
  px(ctx, 2, -49, 4, 3, pal.glow);
  px(ctx, -4, -60, 8, 5, pal.accent);
  if (Math.sin(t * 6) > 0) px(ctx, -2, -36, 4, 4, pal.accent);
}

function drawSkyMonk(ctx, pal, bob, slash, t) {
  const sway = Math.sin(t * 7) * 1.4;
  px(ctx, -18 + sway, -40, 8, 26, pal.cape);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -36, 18, 21);
  px(ctx, -8, -32, 16, 4, pal.accent);
  arms(ctx, pal, -34, slash ? 5 : 0);
  face(ctx, pal, -50);
  px(ctx, -9, -54, 18, 6, pal.secondary);
  px(ctx, -4, -58, 8, 5, pal.accent);
  px(ctx, 12, -28, 12, 5, pal.skin);
  const bead = Math.sin(t * 8) * 2;
  px(ctx, 16, -22 + bead, 3, 3, pal.accent);
  px(ctx, 18, -18 + bead, 3, 3, pal.glow);
  if (slash) {
    px(ctx, 16, -36, 14, 9, pal.glow);
    px(ctx, 20, -24, 10, 7, pal.accent);
  }
}

function drawTideMage(ctx, pal, bob, slash, t) {
  const sway = Math.sin(t * 6) * 2;
  px(ctx, -20 + sway, -42, 11, 32, pal.cape);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -38, 18, 23);
  px(ctx, -6, -32, 12, 8, pal.glow);
  arms(ctx, pal, -36, 0);
  face(ctx, pal, -52);
  px(ctx, -12, -58, 24, 10, pal.secondary);
  px(ctx, -8, -66, 16, 10, pal.primary);
  px(ctx, -4, -70, 8, 6, pal.glow);
  px(ctx, 14, -56, 4, 40, pal.metal);
  px(ctx, 10, -66, 13, 12, pal.glow);
  const drip = Math.sin(t * 7) * 2;
  px(ctx, 16, -46 + drip, 3, 7, pal.glow);
  if (slash) px(ctx, 16, -38, 12, 12, pal.glow);
}

function drawBoneReaper(ctx, pal, bob, slash, t) {
  const sway = Math.sin(t * 5) * 2;
  px(ctx, -20 + sway, -44, 12, 34, pal.cape);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -38, 18, 23);
  arms(ctx, pal, -36, 0);
  px(ctx, -8, -52, 16, 14, '#f4efe4');
  px(ctx, -6, -48, 4, 4, '#1a1420');
  px(ctx, 2, -48, 4, 4, '#1a1420');
  px(ctx, -4, -42, 8, 3, pal.secondary);
  px(ctx, -12, -58, 24, 8, shade(pal.secondary, 28));
  px(ctx, 14, -56, 4, 42, shade(pal.metal, -10));
  ctx.strokeStyle = '#f4efe4';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(16, -54, 13, -0.2, 1.75);
  ctx.stroke();
  px(ctx, 24, -62, 6, 4, pal.glow);
  if (slash) {
    ctx.strokeStyle = pal.glow;
    ctx.beginPath();
    ctx.arc(18, -34, 18, -0.9, 0.9);
    ctx.stroke();
  }
}

function drawCrystalGuard(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -38, 20, 23);
  px(ctx, -6, -34, 12, 8, pal.glow);
  arms(ctx, pal, -36, 0);
  face(ctx, pal, -52);
  px(ctx, -11, -58, 22, 12, pal.metal);
  px(ctx, -4, -64, 8, 8, pal.glow);
  px(ctx, -2, -68, 4, 6, '#ffffff');
  px(ctx, -24, -40, 12, 24, pal.secondary);
  px(ctx, -22, -36, 8, 14, pal.glow);
  px(ctx, -20, -32, 4, 6, '#ffffff');
  if (slash) px(ctx, 14, -34, 18, 10, pal.glow);
}

function drawVenomAssassin(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -36, 16, 21);
  arms(ctx, pal, -34, slash ? 3 : 0);
  face(ctx, pal, -50);
  px(ctx, -11, -56, 22, 12, pal.secondary);
  px(ctx, -8, -50, 16, 5, pal.primary);
  px(ctx, -14, -62, 5, 10, pal.accent);
  px(ctx, 9, -62, 5, 10, pal.accent);
  px(ctx, 12, -32, 14, 4, pal.metal);
  const drip = Math.sin(t * 10) > 0 ? 2 : 0;
  px(ctx, 24, -30 + drip, 3, 5, pal.glow);
  if (slash) px(ctx, 16, -34, 14, 4, pal.accent);
}

function drawSolarCleric(ctx, pal, bob, slash, t) {
  const sway = Math.sin(t * 5) * 1.5;
  px(ctx, -20 + sway, -42, 11, 32, pal.cape);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -38, 18, 23);
  px(ctx, -6, -34, 12, 6, pal.accent);
  arms(ctx, pal, -36, 0);
  face(ctx, pal, -52);
  px(ctx, -10, -56, 20, 8, pal.secondary);
  px(ctx, -8, -64, 16, 8, pal.glow);
  px(ctx, -4, -68, 8, 5, pal.accent);
  px(ctx, 14, -54, 4, 38, pal.metal);
  px(ctx, 10, -64, 13, 12, pal.glow);
  if (slash) px(ctx, 16, -38, 12, 12, pal.accent);
}

function drawGearTinker(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -36, 18, 21);
  arms(ctx, pal, -34, 0);
  face(ctx, pal, -50);
  px(ctx, -11, -56, 22, 10, pal.metal);
  px(ctx, -8, -52, 6, 5, pal.glow);
  px(ctx, 2, -52, 6, 5, pal.glow);
  px(ctx, -4, -60, 8, 5, pal.accent);
  px(ctx, -22, -38, 10, 18, pal.secondary);
  px(ctx, 12, -32, 14, 6, pal.metal);
  const gear = Math.floor(t * 8) % 2;
  px(ctx, -22, -24 + gear, 5, 5, pal.metal);
  px(ctx, -20, -18 - gear, 4, 4, pal.accent);
  if (slash) px(ctx, 16, -36, 12, 12, pal.accent);
}

function drawWindDancer(ctx, pal, bob, slash, t) {
  const sway = Math.sin(t * 8) * 3;
  px(ctx, -20 + sway, -40, 9, 30, pal.cape);
  px(ctx, 12 - sway, -38, 9, 28, pal.glow);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -36, 16, 21);
  arms(ctx, pal, -34, 0);
  face(ctx, pal, -50);
  px(ctx, -10, -56, 20, 8, pal.secondary);
  px(ctx, -6, -60, 12, 5, pal.accent);
  px(ctx, 12, -34, 14, 12, pal.metal);
  px(ctx, 14, -32, 10, 3, pal.glow);
  if (slash) px(ctx, 16, -38, 16, 4, pal.glow);
}

function drawMagmaBrute(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, true, 18);
  px(ctx, -16, -42, 32, 26, pal.primary);
  px(ctx, -10, -36, 20, 8, pal.glow);
  px(ctx, -6, -32, 12, 4, pal.accent);
  px(ctx, slash ? 14 : 12, -28, 12, 14, pal.primary);
  px(ctx, slash ? 18 : 16, -24, 7, 7, pal.glow);
  px(ctx, -26, -28, 12, 14, pal.secondary);
  px(ctx, -12, -56, 24, 16, pal.secondary);
  px(ctx, -8, -50, 16, 5, '#2a1008');
  px(ctx, -6, -49, 4, 3, pal.glow);
  px(ctx, 2, -49, 4, 3, pal.glow);
  px(ctx, -6, -62, 12, 7, pal.glow);
  if (Math.sin(t * 11) > 0) px(ctx, -2, -24, 4, 7, pal.accent);
}

function drawPhantomBard(ctx, pal, bob, slash, t) {
  const sway = Math.sin(t * 6) * 2;
  px(ctx, -18 + sway, -40, 10, 26, pal.cape);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -36, 18, 21);
  arms(ctx, pal, -34, 0);
  face(ctx, pal, -50);
  px(ctx, -12, -56, 24, 8, pal.secondary);
  px(ctx, -8, -62, 16, 7, pal.accent);
  px(ctx, 12, -36, 14, 14, pal.metal);
  px(ctx, 14, -34, 10, 4, pal.glow);
  const note = Math.sin(t * 9) * 3;
  px(ctx, 24, -42 + note, 4, 4, pal.accent);
  if (slash) px(ctx, 24, -38, 7, 7, pal.accent);
}

function drawVoidWalker(ctx, pal, bob, slash, t) {
  ctx.globalAlpha = 0.85;
  px(ctx, -16, -12 + Math.sin(t * 5) * 2, 32, 10, pal.secondary);
  ctx.globalAlpha = 1;
  legs(ctx, pal, bob, false, 14);
  torso(ctx, pal, -36, 18, 21);
  px(ctx, -6, -32, 12, 8, pal.glow);
  arms(ctx, pal, -34, 0);
  face(ctx, pal, -50);
  px(ctx, -12, -56, 24, 12, pal.secondary);
  px(ctx, -6, -62, 12, 7, pal.glow);
  px(ctx, 12, -34, 10, 10, pal.glow);
  if (slash) px(ctx, 20, -36, 10, 10, pal.glow);
}

function drawBloomAlchemist(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -36, 18, 21);
  arms(ctx, pal, -34, 0);
  face(ctx, pal, -50);
  px(ctx, -10, -56, 20, 8, pal.secondary);
  px(ctx, -14, -62, 6, 8, pal.accent);
  px(ctx, 8, -64, 6, 10, pal.glow);
  px(ctx, -18, -32, 8, 14, pal.secondary);
  px(ctx, 12, -30, 8, 12, pal.glow);
  const bubble = Math.sin(t * 8) * 2;
  px(ctx, 18, -38 + bubble, 4, 4, pal.accent);
  if (slash) px(ctx, 16, -36, 10, 10, pal.accent);
}

function drawCrownSovereign(ctx, pal, bob, slash, t) {
  const sway = Math.sin(t * 5) * 2;
  px(ctx, -22 + sway, -44, 12, 34, pal.cape);
  px(ctx, -24 + sway, -26, 8, 18, shade(pal.cape, -20));
  legs(ctx, pal, bob, false, 17);
  torso(ctx, pal, -38, 20, 23);
  px(ctx, -8, -34, 16, 4, pal.accent);
  arms(ctx, pal, -36, slash ? 4 : 0);
  face(ctx, pal, -52);
  px(ctx, -10, -56, 20, 10, pal.metal);
  px(ctx, -12, -64, 24, 8, pal.accent);
  px(ctx, -10, -70, 4, 8, pal.accent);
  px(ctx, -2, -72, 4, 10, pal.glow);
  px(ctx, 6, -70, 4, 8, pal.accent);
  if (slash) {
    px(ctx, 12, -36, 24, 5, pal.metal);
    px(ctx, 34, -40, 5, 13, pal.glow);
    px(ctx, 16, -40, 16, 2, pal.accent);
  } else {
    px(ctx, 14, -44, 5, 28, pal.metal);
    px(ctx, 15, -48, 3, 6, pal.glow);
    px(ctx, 12, -18, 9, 4, pal.accent);
  }
}

const DRAWERS = {
  knight: drawHornedKnight,
  paladin: drawEmberPaladin,
  lancer: drawFrostLancer,
  archer: drawStormArcher,
  rogue: drawShadowRogue,
  druid: drawGroveDruid,
  golem: drawIronGolem,
  monk: drawSkyMonk,
  mage: drawTideMage,
  reaper: drawBoneReaper,
  crystal: drawCrystalGuard,
  venom: drawVenomAssassin,
  cleric: drawSolarCleric,
  tinker: drawGearTinker,
  dancer: drawWindDancer,
  magma: drawMagmaBrute,
  bard: drawPhantomBard,
  void: drawVoidWalker,
  alchemist: drawBloomAlchemist,
  king: drawCrownSovereign
};

const PREVIEW_SHIFT = {
  lancer: 18,
  archer: 16,
  golem: 12,
  magma: 10,
  crystal: 8,
  reaper: 12,
  paladin: 12,
  knight: 10,
  king: 8
};

function drawFighterModel(ctx, fighter, time, scale) {
  const ch = charById(fighter.charId);
  const skin = skinById(fighter.charId, fighter.skinId);
  const pal = skin.pal;
  const bob = fighter.pose === 'run' ? Math.sin(fighter.anim * 14) * 2 : Math.sin(time * 3) * 0.6;
  const slash = fighter.pose === 'slash' || fighter.pose === 'skill' || fighter.slashT > 0;
  const s = scale || 2.42;
  ctx.save();
  ctx.translate(fighter.x, fighter.y);
  ctx.scale(fighter.facing * s, s);
  if (fighter.invuln > 0 && Math.floor(time * 16) % 2 === 0) ctx.globalAlpha = 0.72;
  if (fighter.stealth > 0) ctx.globalAlpha = 0.38;
  drawShadow(ctx, ch.model === 'golem' || ch.model === 'magma' || ch.model === 'paladin' ? 22 : 18);
  drawFx(ctx, skin, time);
  const drawer = DRAWERS[ch.model] || DRAWERS.knight;
  drawer(ctx, pal, bob, slash, time);
  drawSkinGear(ctx, skin, time, ch.model);
  if (fighter.shield > 0) {
    ctx.strokeStyle = pal.glow;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -28, 32, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPreview(canvas, charId, skinId, time) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, '#243044');
  g.addColorStop(1, '#121826');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const tall = canvas.height >= 180;
  const ch = charById(charId);
  const shift = PREVIEW_SHIFT[ch.model] || 8;
  drawFighterModel(ctx, {
    x: canvas.width / 2 - (tall ? shift : Math.round(shift * 0.4)),
    y: canvas.height - (tall ? 26 : 14),
    facing: 1,
    charId,
    skinId,
    pose: 'idle',
    anim: time,
    slashT: 0,
    invuln: 0,
    stealth: 0,
    shield: 0
  }, time, tall ? 3.05 : 1.46);
}

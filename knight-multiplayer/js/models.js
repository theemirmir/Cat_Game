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
    px(ctx, -4, -20, 8, 3, pal.glow);
  }
  if (skin.fx === 'smoke') {
    px(ctx, -18, -56, 12, 7, shade(pal.secondary, -4));
    px(ctx, 8, -54, 10, 6, pal.secondary);
    px(ctx, -20, -34, 9, 18, shade(pal.cape || pal.secondary, -10));
    px(ctx, 12, -28, 8, 12, shade(pal.secondary, 8));
  }
  if (skin.fx === 'aurora') {
    const wave = Math.sin(t * 5) * 2;
    px(ctx, -20, -48 + wave, 6, 14, pal.glow);
    px(ctx, 14, -46 - wave, 6, 14, pal.accent);
    px(ctx, -10, -58, 20, 2, pal.glow);
    px(ctx, -6, -62, 12, 2, pal.accent);
  }
  if (skin.fx === 'crown' || key === 'mythic' || key === 'triumph') {
    px(ctx, -15, -26, 30, 3, pal.accent);
    px(ctx, 12, -62, 3, 12, pal.glow);
    px(ctx, -15, -62, 3, 10, pal.accent);
    px(ctx, -8, -78, 16, 4, pal.accent);
    px(ctx, -10, -82, 3, 6, pal.accent);
    px(ctx, -1, -84, 3, 8, pal.glow);
    px(ctx, 7, -82, 3, 6, pal.accent);
  }
  if (model === 'knight') {
    if (key === 'banner') {
      px(ctx, -26, -56, 5, 24, pal.glow);
      px(ctx, -24, -54, 14, 9, pal.accent);
      px(ctx, -22, -52, 8, 4, pal.glow);
    }
    if (key === 'night') px(ctx, -22, -50, 10, 20, pal.secondary);
    if (key === 'gilded') px(ctx, -24, -36, 8, 16, pal.accent);
    if (key === 'triumph') px(ctx, 16, -50, 4, 28, pal.glow);
  }
  if (model === 'paladin') {
    if (key === 'mythic' || key === 'dawn') {
      px(ctx, -6, -78, 12, 5, pal.glow);
      px(ctx, -2, -84, 4, 8, '#fff6d0');
    }
    if (key === 'cinder') px(ctx, -28, -40, 12, 22, pal.secondary);
    if (key === 'gilded') px(ctx, -26, -38, 10, 18, pal.accent);
  }
  if (model === 'lancer') {
    px(ctx, 10, -40, 16, 3, pal.glow);
    px(ctx, -18, -66, 4, 10, pal.accent);
    px(ctx, 14, -66, 4, 10, pal.accent);
    if (key === 'gilded') px(ctx, -20, -36, 8, 16, pal.accent);
    if (key === 'night') px(ctx, -22, -50, 10, 18, pal.secondary);
    if (key === 'aurora') {
      px(ctx, -16, -72, 6, 12, pal.glow);
      px(ctx, 12, -72, 6, 12, pal.accent);
    }
    if (key === 'mythic') {
      px(ctx, -8, -76, 16, 4, pal.accent);
      px(ctx, 28, -48, 8, 8, pal.glow);
    }
  }
  if (model === 'archer') {
    if (key === 'mythic' || key === 'storm') {
      px(ctx, -16, -62, 5, 10, pal.accent);
      px(ctx, 12, -60, 5, 8, pal.glow);
    }
    if (key === 'night') px(ctx, -22, -44, 10, 18, pal.secondary);
    if (key === 'gilded') px(ctx, -18, -40, 6, 16, pal.accent);
  }
  if (model === 'rogue') {
    if (key === 'obsidian' || key === 'mythic') {
      px(ctx, -8, -48, 16, 4, pal.glow);
      px(ctx, 12, -30, 8, 3, '#f4f7ff');
    }
    if (key === 'violet') px(ctx, -24, -38, 10, 22, pal.glow);
    if (key === 'gilded') {
      px(ctx, 12, -34, 5, 20, pal.accent);
      px(ctx, 19, -32, 5, 20, pal.metal);
    }
  }
  if (model === 'druid') {
    if (key === 'mythic') px(ctx, -8, -74, 16, 4, pal.accent);
    if (key === 'bloom') px(ctx, -18, -30, 6, 6, pal.glow);
    if (key === 'gilded') px(ctx, 12, -64, 10, 8, pal.accent);
  }
  if (model === 'golem') {
    if (key === 'mythic') px(ctx, -6, -48, 12, 6, pal.accent);
    if (key === 'cobalt') px(ctx, -4, -34, 8, 6, pal.glow);
    if (key === 'gilded') px(ctx, -16, -44, 32, 4, pal.accent);
  }
  if (model === 'monk') {
    if (key === 'mythic') px(ctx, -6, -64, 12, 4, pal.accent);
    if (key === 'cloud') px(ctx, 14, -30, 10, 8, pal.glow);
    if (key === 'gilded') px(ctx, -8, -32, 16, 3, pal.accent);
  }
  if (model === 'mage') {
    if (key === 'mythic') px(ctx, -4, -76, 8, 6, pal.accent);
    if (key === 'pearl') px(ctx, 12, -66, 12, 10, '#ffffff');
    if (key === 'gilded') px(ctx, 14, -56, 4, 20, pal.accent);
  }
  if (model === 'reaper') {
    if (key === 'mythic') px(ctx, -8, -64, 16, 4, pal.accent);
    if (key === 'wisp') px(ctx, 22, -60, 6, 6, pal.glow);
    if (key === 'gilded') px(ctx, 14, -56, 4, 20, pal.accent);
  }
  if (model === 'crystal') {
    if (key === 'mythic') px(ctx, -4, -72, 8, 6, pal.accent);
    if (key === 'prism') px(ctx, -22, -36, 8, 12, pal.glow);
    if (key === 'gilded') px(ctx, -24, -40, 10, 16, pal.accent);
  }
  if (model === 'venom') {
    if (key === 'mythic') px(ctx, -6, -68, 12, 4, pal.accent);
    if (key === 'bloom') px(ctx, 24, -28, 4, 6, pal.glow);
    if (key === 'gilded') px(ctx, 12, -32, 14, 3, pal.accent);
  }
  if (model === 'cleric') {
    if (key === 'mythic') px(ctx, -8, -72, 16, 5, pal.accent);
    if (key === 'dawn') px(ctx, 10, -64, 12, 10, pal.glow);
    if (key === 'gilded') px(ctx, -6, -34, 12, 4, pal.accent);
  }
  if (model === 'tinker') {
    if (key === 'mythic') px(ctx, -6, -66, 12, 4, pal.accent);
    if (key === 'neon') px(ctx, -8, -52, 6, 5, pal.glow);
    if (key === 'gilded') px(ctx, 12, -32, 14, 4, pal.accent);
  }
  if (model === 'dancer') {
    if (key === 'mythic') px(ctx, -6, -64, 12, 4, pal.accent);
    if (key === 'breeze') px(ctx, 14, -38, 12, 10, pal.glow);
    if (key === 'gilded') px(ctx, 12, -34, 14, 4, pal.accent);
  }
  if (model === 'magma') {
    if (key === 'mythic') px(ctx, -6, -68, 12, 5, pal.accent);
    if (key === 'flare') px(ctx, -4, -34, 8, 6, pal.glow);
    if (key === 'gilded') px(ctx, 16, -26, 8, 8, pal.accent);
  }
  if (model === 'bard') {
    if (key === 'mythic') px(ctx, -6, -68, 12, 4, pal.accent);
    if (key === 'encore') px(ctx, 26, -42, 5, 5, pal.glow);
    if (key === 'gilded') px(ctx, 12, -36, 14, 4, pal.accent);
  }
  if (model === 'void') {
    if (key === 'mythic') px(ctx, -6, -68, 12, 4, pal.accent);
    if (key === 'rift') px(ctx, 14, -34, 10, 10, pal.glow);
    if (key === 'gilded') px(ctx, -6, -32, 12, 4, pal.accent);
  }
  if (model === 'alchemist') {
    if (key === 'mythic') px(ctx, -6, -68, 12, 4, pal.accent);
    if (key === 'petal') px(ctx, 18, -38, 5, 5, pal.glow);
    if (key === 'gilded') px(ctx, 12, -30, 8, 10, pal.accent);
  }
  if (model === 'king') {
    if (key === 'mythic') px(ctx, -10, -76, 20, 4, pal.accent);
    if (key === 'exile') px(ctx, -22, -46, 10, 20, pal.secondary);
    if (key === 'gilded') px(ctx, 14, -44, 5, 22, pal.accent);
  }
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

function cape(ctx, pal, t, x, y, w, h) {
  const sway = Math.sin(t * 6) * 1.8;
  px(ctx, x + sway, y, w, h, pal.cape);
  px(ctx, x - 2 + sway, y + h - 16, w - 3, 16, shade(pal.cape, -22));
}

function drawHornedKnight(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -24, -44, 13, 32);
  legs(ctx, pal, bob, false, 17);
  px(ctx, -10, -20, 8, 6, pal.metal);
  px(ctx, 3, -20, 8, 6, pal.metal);
  torso(ctx, pal, -38, 22, 22);
  px(ctx, -9, -34, 18, 4, pal.accent);
  px(ctx, -5, -29, 10, 8, pal.metal);
  px(ctx, -2, -27, 4, 4, pal.glow);
  arms(ctx, pal, -36, slash ? 5 : 0);
  px(ctx, -20, -42, 8, 10, pal.metal);
  px(ctx, 12, -42, 8, 10, pal.metal);
  px(ctx, -18, -40, 5, 4, pal.accent);
  px(ctx, 13, -40, 5, 4, pal.accent);
  face(ctx, pal, -52);
  px(ctx, -11, -58, 22, 12, pal.metal);
  px(ctx, -9, -52, 18, 5, '#152033');
  px(ctx, -7, -51, 5, 2, pal.glow);
  px(ctx, 2, -51, 5, 2, pal.glow);
  px(ctx, -16, -64, 6, 14, pal.accent);
  px(ctx, 10, -64, 6, 14, pal.accent);
  px(ctx, -22, -70, 8, 8, pal.accent);
  px(ctx, 14, -70, 8, 8, pal.accent);
  px(ctx, -4, -64, 8, 5, pal.accent);
  px(ctx, -2, -68, 4, 5, pal.glow);
  px(ctx, -26, -38, 12, 22, pal.secondary);
  px(ctx, -24, -36, 8, 18, pal.metal);
  px(ctx, -22, -30, 5, 8, pal.accent);
  px(ctx, -21, -28, 3, 4, pal.glow);
  if (slash) {
    px(ctx, 12, -36, 30, 5, pal.metal);
    px(ctx, 40, -40, 5, 13, pal.glow);
    px(ctx, 16, -40, 22, 2, pal.glow);
    px(ctx, 20, -30, 18, 2, pal.accent);
    px(ctx, 36, -34, 8, 3, '#ffffff');
  } else {
    px(ctx, 15, -48, 5, 32, pal.metal);
    px(ctx, 13, -18, 9, 4, pal.accent);
    px(ctx, 16, -52, 3, 6, pal.glow);
    px(ctx, 14, -34, 7, 2, shade(pal.metal, -18));
  }
}

function drawEmberPaladin(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t * 0.9, -26, -46, 14, 36);
  legs(ctx, pal, bob, true, 18);
  px(ctx, -12, -21, 9, 7, pal.metal);
  px(ctx, 4, -21, 9, 7, pal.metal);
  torso(ctx, pal, -40, 26, 24);
  px(ctx, -11, -36, 22, 5, pal.accent);
  px(ctx, -7, -30, 14, 9, pal.metal);
  px(ctx, -3, -28, 6, 5, pal.glow);
  arms(ctx, pal, -38, slash ? 6 : 0);
  px(ctx, -22, -44, 10, 12, pal.metal);
  px(ctx, 12, -44, 10, 12, pal.metal);
  px(ctx, -20, -42, 6, 4, pal.glow);
  px(ctx, 14, -42, 6, 4, pal.glow);
  face(ctx, pal, -54);
  px(ctx, -12, -60, 24, 13, pal.metal);
  px(ctx, -9, -54, 18, 5, '#2a1810');
  px(ctx, -7, -53, 5, 2, pal.glow);
  px(ctx, 2, -53, 5, 2, pal.glow);
  px(ctx, -9, -68, 18, 8, pal.glow);
  px(ctx, -3, -76, 6, 10, '#ffefb0');
  px(ctx, -1, -80, 3, 6, '#ffffff');
  px(ctx, -30, -42, 16, 28, pal.secondary);
  px(ctx, -28, -40, 12, 24, pal.metal);
  px(ctx, -25, -34, 7, 12, pal.accent);
  px(ctx, -24, -32, 5, 8, pal.glow);
  for (let i = 0; i < 6; i++) {
    const fy = -18 - ((t * 20 + i * 7) % 30);
    px(ctx, -14 + i * 5, fy, 2, 5, i % 2 ? pal.glow : pal.accent);
  }
  if (slash) {
    px(ctx, 14, -38, 18, 16, pal.metal);
    px(ctx, 30, -44, 12, 24, pal.glow);
    px(ctx, 32, -40, 8, 16, '#fff1c2');
    px(ctx, 28, -48, 6, 6, pal.accent);
  } else {
    px(ctx, 15, -50, 6, 32, pal.secondary);
    px(ctx, 8, -58, 22, 16, pal.metal);
    px(ctx, 12, -56, 14, 7, pal.glow);
    px(ctx, 16, -54, 5, 5, '#fff1c2');
    px(ctx, 18, -62, 4, 6, pal.accent);
  }
}

function drawFrostLancer(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -22, -46, 12, 34);
  legs(ctx, pal, bob, false, 17);
  torso(ctx, pal, -38, 18, 22);
  px(ctx, -8, -34, 16, 4, pal.accent);
  px(ctx, -10, -42, 20, 5, '#e8f7ff');
  arms(ctx, pal, -36, slash ? 7 : 2);
  px(ctx, -17, -41, 7, 9, pal.metal);
  px(ctx, 10, -41, 7, 9, pal.metal);
  face(ctx, pal, -52);
  px(ctx, -11, -58, 22, 12, pal.metal);
  px(ctx, -8, -52, 16, 4, '#163044');
  px(ctx, -6, -51, 4, 2, pal.glow);
  px(ctx, 2, -51, 4, 2, pal.glow);
  px(ctx, -18, -68, 6, 18, pal.accent);
  px(ctx, 12, -68, 6, 18, pal.accent);
  px(ctx, -20, -72, 4, 6, pal.glow);
  px(ctx, 16, -72, 4, 6, pal.glow);
  px(ctx, -2, -70, 4, 12, pal.glow);
  px(ctx, -22, -36, 9, 18, pal.secondary);
  px(ctx, -20, -34, 6, 14, pal.metal);
  const reach = slash ? 24 : 20;
  px(ctx, 8, -36, 8, 8, pal.skin);
  px(ctx, 14, -35, reach, 6, pal.metal);
  px(ctx, 14, -33, reach, 2, shade(pal.metal, -24));
  px(ctx, 14 + reach, -42, 11, 20, pal.glow);
  px(ctx, 16 + reach, -38, 7, 12, '#ffffff');
  px(ctx, 13 + reach, -48, 4, 8, pal.accent);
  px(ctx, 20 + reach, -48, 4, 8, pal.accent);
  px(ctx, 17 + reach, -52, 3, 6, '#ffffff');
  if (slash) {
    px(ctx, 16, -28, reach - 2, 2, pal.accent);
    ctx.globalAlpha = 0.4;
    px(ctx, 14, -38, reach, 12, pal.glow);
    ctx.globalAlpha = 1;
  }
  for (let i = 0; i < 6; i++) {
    px(ctx, -24 + i * 3, -26 - ((t * 11 + i * 6) % 22), 2, 2, pal.glow);
  }
}

function drawStormArcher(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t * 1.1, -22, -42, 12, 28);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -36, 18, 21);
  px(ctx, -8, -32, 16, 3, pal.accent);
  arms(ctx, pal, -34, slash ? 5 : 0);
  face(ctx, pal, -50);
  px(ctx, -12, -58, 24, 11, pal.secondary);
  px(ctx, -10, -54, 20, 5, pal.primary);
  px(ctx, -16, -60, 9, 6, pal.accent);
  px(ctx, 8, -60, 8, 5, pal.glow);
  px(ctx, -4, -64, 8, 5, pal.accent);
  px(ctx, -20, -42, 7, 24, pal.accent);
  px(ctx, -22, -38, 4, 14, pal.metal);
  px(ctx, -18, -32, 4, 14, pal.secondary);
  px(ctx, -19, -28, 3, 8, pal.glow);
  ctx.strokeStyle = pal.metal;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(15, -30, 16, -1.4, 1.4);
  ctx.stroke();
  ctx.strokeStyle = pal.glow;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(15, -46);
  ctx.lineTo(slash ? 30 : 15, -30);
  ctx.lineTo(15, -14);
  ctx.stroke();
  px(ctx, 11, -34, 7, 8, pal.skin);
  px(ctx, 13, -32, 4, 4, pal.accent);
  if (slash) {
    px(ctx, 20, -32, 26, 3, pal.glow);
    px(ctx, 44, -36, 6, 9, pal.accent);
    px(ctx, 26, -38, 3, 2, '#ffe56a');
    px(ctx, 34, -28, 3, 2, '#ffe56a');
    px(ctx, 40, -34, 4, 2, '#ffffff');
  }
  if (Math.sin(t * 14) > 0.3) {
    px(ctx, 16, -52, 2, 9, pal.glow);
    px(ctx, 22, -18, 2, 8, pal.accent);
    px(ctx, 8, -22, 2, 6, '#ffe56a');
  }
}

function drawShadowRogue(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t * 1.2, -28, -40, 10, 26);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -36, 16, 21);
  px(ctx, -7, -32, 14, 3, pal.accent);
  arms(ctx, pal, -34, slash ? 4 : 0);
  px(ctx, -17, -35, 6, 13, shade(pal.primary, 18));
  px(ctx, -17, -23, 6, 5, pal.skin);
  px(ctx, -16, -34, 4, 3, pal.metal);
  face(ctx, pal, -50);
  px(ctx, -12, -58, 24, 16, pal.secondary);
  px(ctx, -10, -52, 20, 9, pal.primary);
  px(ctx, -13, -59, 26, 2, pal.glow);
  px(ctx, -8, -36, 16, 3, pal.accent);
  px(ctx, -7, -47, 5, 3, '#f4f0ff');
  px(ctx, 2, -47, 5, 3, '#f4f0ff');
  px(ctx, -5, -46, 2, 2, pal.glow);
  px(ctx, 3, -46, 2, 2, pal.glow);
  px(ctx, -16, -36, 12, 8, shade(pal.cape, 40));
  px(ctx, 8, -26, 8, 11, pal.secondary);
  px(ctx, -14, -22, 6, 8, pal.metal);
  if (slash) {
    px(ctx, 10, -36, 22, 4, '#f4f7ff');
    px(ctx, 8, -22, 22, 4, pal.glow);
    px(ctx, 30, -40, 5, 11, pal.accent);
    px(ctx, 28, -26, 5, 11, pal.accent);
    px(ctx, 32, -38, 3, 3, '#ffffff');
  } else {
    px(ctx, 12, -36, 5, 24, '#f4f7ff');
    px(ctx, 20, -34, 5, 24, '#d7def0');
    px(ctx, 11, -14, 7, 4, pal.accent);
    px(ctx, 19, -12, 7, 4, pal.accent);
    px(ctx, 13, -38, 3, 5, pal.glow);
    px(ctx, 21, -36, 3, 5, pal.glow);
  }
  ctx.globalAlpha = 0.32;
  px(ctx, -28, -36, 12, 28, pal.glow);
  ctx.globalAlpha = 1;
}

function drawGroveDruid(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -22, -44, 13, 32);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -38, 18, 23);
  px(ctx, -8, -34, 16, 4, pal.accent);
  arms(ctx, pal, -36, 0);
  face(ctx, pal, -52);
  px(ctx, -11, -58, 22, 9, pal.secondary);
  px(ctx, -18, -70, 7, 16, pal.accent);
  px(ctx, 11, -70, 7, 16, pal.accent);
  px(ctx, -20, -74, 5, 6, pal.glow);
  px(ctx, 15, -74, 5, 6, pal.glow);
  px(ctx, -6, -64, 12, 5, pal.glow);
  px(ctx, 14, -56, 4, 40, pal.secondary);
  px(ctx, 10, -66, 14, 13, pal.glow);
  px(ctx, 12, -70, 10, 5, pal.accent);
  px(ctx, 16, -62, 4, 4, '#f0d36a');
  if (slash) px(ctx, 16, -38, 18, 5, pal.glow);
  const leaf = Math.sin(t * 6) * 2;
  px(ctx, -20, -28 + leaf, 5, 5, pal.glow);
  px(ctx, -16, -22 - leaf, 4, 4, pal.accent);
}

function drawIronGolem(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, true, 18);
  px(ctx, -18, -44, 36, 28, pal.primary);
  px(ctx, -16, -42, 32, 7, shade(pal.primary, 22));
  px(ctx, -9, -36, 18, 12, pal.metal);
  px(ctx, -4, -33, 8, 7, pal.glow);
  px(ctx, -24, -42, 9, 20, pal.secondary);
  px(ctx, 15, -42, 9, 20, pal.secondary);
  px(ctx, slash ? 16 : 14, -28, 14, 16, pal.secondary);
  px(ctx, -30, -28, 14, 16, pal.secondary);
  px(ctx, slash ? 20 : 18, -24, 7, 7, pal.metal);
  px(ctx, -28, -24, 7, 7, pal.metal);
  px(ctx, -13, -58, 26, 17, pal.metal);
  px(ctx, -9, -52, 18, 6, '#1a2430');
  px(ctx, -7, -51, 5, 3, pal.glow);
  px(ctx, 2, -51, 5, 3, pal.glow);
  px(ctx, -5, -62, 10, 5, pal.accent);
  px(ctx, -16, -48, 4, 4, shade(pal.metal, -20));
  px(ctx, 12, -48, 4, 4, shade(pal.metal, -20));
  if (Math.sin(t * 6) > 0) px(ctx, -2, -36, 4, 4, pal.accent);
}

function drawSkyMonk(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -20, -42, 9, 28);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -36, 18, 21);
  px(ctx, -8, -32, 16, 4, pal.accent);
  arms(ctx, pal, -34, slash ? 6 : 0);
  face(ctx, pal, -50);
  px(ctx, -10, -56, 20, 7, pal.secondary);
  px(ctx, -5, -60, 10, 5, pal.accent);
  px(ctx, 12, -28, 13, 5, pal.skin);
  const bead = Math.sin(t * 8) * 2;
  px(ctx, 16, -22 + bead, 3, 3, pal.accent);
  px(ctx, 18, -18 + bead, 3, 3, pal.glow);
  px(ctx, 20, -14 + bead, 3, 3, pal.accent);
  if (slash) {
    px(ctx, 16, -38, 16, 10, pal.glow);
    px(ctx, 22, -26, 12, 8, pal.accent);
  }
}

function drawTideMage(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -22, -44, 12, 34);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -38, 18, 23);
  px(ctx, -6, -32, 12, 8, pal.glow);
  arms(ctx, pal, -36, 0);
  face(ctx, pal, -52);
  px(ctx, -13, -60, 26, 11, pal.secondary);
  px(ctx, -9, -68, 18, 10, pal.primary);
  px(ctx, -4, -72, 8, 6, pal.glow);
  px(ctx, 14, -58, 4, 42, pal.metal);
  px(ctx, 10, -68, 14, 13, pal.glow);
  px(ctx, 13, -64, 8, 6, '#ffffff');
  const drip = Math.sin(t * 7) * 2;
  px(ctx, 16, -46 + drip, 3, 8, pal.glow);
  if (slash) px(ctx, 16, -40, 14, 14, pal.glow);
}

function drawBoneReaper(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -22, -46, 13, 36);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -38, 18, 23);
  arms(ctx, pal, -36, 0);
  px(ctx, -8, -52, 16, 14, '#f4efe4');
  px(ctx, -6, -48, 4, 4, '#1a1420');
  px(ctx, 2, -48, 4, 4, '#1a1420');
  px(ctx, -4, -42, 8, 3, pal.secondary);
  px(ctx, -13, -60, 26, 9, shade(pal.secondary, 28));
  px(ctx, 14, -58, 4, 44, shade(pal.metal, -10));
  ctx.strokeStyle = '#f4efe4';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(16, -56, 14, -0.2, 1.75);
  ctx.stroke();
  px(ctx, 26, -64, 6, 4, pal.glow);
  if (slash) {
    ctx.strokeStyle = pal.glow;
    ctx.beginPath();
    ctx.arc(18, -34, 20, -0.9, 0.9);
    ctx.stroke();
  }
}

function drawCrystalGuard(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -20, -42, 10, 28);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -38, 20, 23);
  px(ctx, -6, -34, 12, 8, pal.glow);
  arms(ctx, pal, -36, 0);
  face(ctx, pal, -52);
  px(ctx, -12, -60, 24, 13, pal.metal);
  px(ctx, -4, -66, 8, 8, pal.glow);
  px(ctx, -2, -70, 4, 6, '#ffffff');
  px(ctx, -26, -42, 13, 26, pal.secondary);
  px(ctx, -24, -38, 9, 16, pal.glow);
  px(ctx, -22, -34, 5, 7, '#ffffff');
  if (slash) px(ctx, 14, -36, 20, 11, pal.glow);
}

function drawVenomAssassin(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -20, -40, 11, 26);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -36, 16, 21);
  arms(ctx, pal, -34, slash ? 4 : 0);
  face(ctx, pal, -50);
  px(ctx, -12, -58, 24, 13, pal.secondary);
  px(ctx, -8, -52, 16, 5, pal.primary);
  px(ctx, -16, -66, 6, 12, pal.accent);
  px(ctx, 10, -66, 6, 12, pal.accent);
  px(ctx, 12, -32, 16, 4, pal.metal);
  const drip = Math.sin(t * 10) > 0 ? 2 : 0;
  px(ctx, 26, -30 + drip, 3, 6, pal.glow);
  if (slash) px(ctx, 16, -34, 16, 4, pal.accent);
}

function drawSolarCleric(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -22, -44, 12, 34);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -38, 18, 23);
  px(ctx, -6, -34, 12, 6, pal.accent);
  arms(ctx, pal, -36, 0);
  face(ctx, pal, -52);
  px(ctx, -11, -58, 22, 9, pal.secondary);
  px(ctx, -9, -66, 18, 9, pal.glow);
  px(ctx, -4, -70, 8, 5, pal.accent);
  px(ctx, 14, -56, 4, 40, pal.metal);
  px(ctx, 10, -66, 14, 13, pal.glow);
  px(ctx, 13, -62, 8, 6, '#fff6d0');
  if (slash) px(ctx, 16, -40, 14, 14, pal.accent);
}

function drawGearTinker(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -36, 18, 21);
  arms(ctx, pal, -34, 0);
  face(ctx, pal, -50);
  px(ctx, -12, -58, 24, 11, pal.metal);
  px(ctx, -9, -54, 7, 6, pal.glow);
  px(ctx, 2, -54, 7, 6, pal.glow);
  px(ctx, -4, -62, 8, 5, pal.accent);
  px(ctx, -24, -40, 12, 20, pal.secondary);
  px(ctx, 12, -32, 16, 6, pal.metal);
  const gear = Math.floor(t * 8) % 2;
  px(ctx, -24, -26 + gear, 6, 6, pal.metal);
  px(ctx, -22, -18 - gear, 5, 5, pal.accent);
  px(ctx, -20, -44, 6, 6, pal.glow);
  if (slash) px(ctx, 16, -38, 14, 14, pal.accent);
}

function drawWindDancer(ctx, pal, bob, slash, t) {
  const sway = Math.sin(t * 8) * 3;
  px(ctx, -22 + sway, -42, 10, 32, pal.cape);
  px(ctx, 12 - sway, -40, 10, 30, pal.glow);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -36, 16, 21);
  arms(ctx, pal, -34, 0);
  face(ctx, pal, -50);
  px(ctx, -11, -58, 22, 9, pal.secondary);
  px(ctx, -6, -62, 12, 5, pal.accent);
  px(ctx, 12, -36, 16, 13, pal.metal);
  px(ctx, 14, -34, 12, 3, pal.glow);
  if (slash) px(ctx, 16, -40, 18, 4, pal.glow);
}

function drawMagmaBrute(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, true, 18);
  px(ctx, -18, -44, 36, 28, pal.primary);
  px(ctx, -11, -38, 22, 9, pal.glow);
  px(ctx, -6, -34, 12, 4, pal.accent);
  px(ctx, slash ? 14 : 12, -30, 14, 16, pal.primary);
  px(ctx, slash ? 18 : 16, -26, 8, 8, pal.glow);
  px(ctx, -28, -30, 14, 16, pal.secondary);
  px(ctx, -13, -58, 26, 17, pal.secondary);
  px(ctx, -9, -52, 18, 6, '#2a1008');
  px(ctx, -7, -51, 5, 3, pal.glow);
  px(ctx, 2, -51, 5, 3, pal.glow);
  px(ctx, -7, -64, 14, 8, pal.glow);
  px(ctx, -16, -48, 5, 8, pal.accent);
  px(ctx, 11, -48, 5, 8, pal.accent);
  if (Math.sin(t * 11) > 0) px(ctx, -2, -24, 4, 8, pal.accent);
}

function drawPhantomBard(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -20, -42, 11, 28);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -36, 18, 21);
  arms(ctx, pal, -34, 0);
  face(ctx, pal, -50);
  px(ctx, -13, -58, 26, 9, pal.secondary);
  px(ctx, -8, -64, 16, 7, pal.accent);
  px(ctx, 12, -38, 16, 16, pal.metal);
  px(ctx, 14, -36, 12, 4, pal.glow);
  const note = Math.sin(t * 9) * 3;
  px(ctx, 26, -44 + note, 4, 4, pal.accent);
  px(ctx, 30, -38 + note, 3, 6, pal.glow);
  if (slash) px(ctx, 24, -40, 8, 8, pal.accent);
}

function drawVoidWalker(ctx, pal, bob, slash, t) {
  ctx.globalAlpha = 0.85;
  px(ctx, -16, -12 + Math.sin(t * 5) * 2, 32, 10, pal.secondary);
  ctx.globalAlpha = 1;
  legs(ctx, pal, bob, false, 14);
  torso(ctx, pal, -36, 18, 21);
  px(ctx, -6, -32, 12, 8, pal.glow);
  arms(ctx, pal, -34, 0);
  px(ctx, 16, -24, 6, 5, pal.skin);
  face(ctx, pal, -50);
  px(ctx, -13, -58, 26, 13, pal.secondary);
  px(ctx, -6, -64, 12, 7, pal.glow);
  px(ctx, 18, -36, 12, 12, pal.glow);
  px(ctx, 21, -33, 6, 6, '#7af0ff');
  if (slash) px(ctx, 28, -38, 12, 12, pal.glow);
}

function drawBloomAlchemist(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -18, -40, 10, 26);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -36, 18, 21);
  arms(ctx, pal, -34, 0);
  face(ctx, pal, -50);
  px(ctx, -11, -58, 22, 9, pal.secondary);
  px(ctx, -16, -64, 7, 9, pal.accent);
  px(ctx, 9, -66, 7, 11, pal.glow);
  px(ctx, -20, -34, 9, 16, pal.secondary);
  px(ctx, 12, -32, 9, 14, pal.glow);
  const bubble = Math.sin(t * 8) * 2;
  px(ctx, 18, -40 + bubble, 4, 4, pal.accent);
  px(ctx, 22, -34 - bubble, 3, 3, pal.glow);
  if (slash) px(ctx, 16, -38, 12, 12, pal.accent);
}

function drawCrownSovereign(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -24, -46, 13, 36);
  legs(ctx, pal, bob, false, 17);
  torso(ctx, pal, -38, 20, 23);
  px(ctx, -8, -34, 16, 4, pal.accent);
  arms(ctx, pal, -36, slash ? 5 : 0);
  face(ctx, pal, -52);
  px(ctx, -11, -58, 22, 11, pal.metal);
  px(ctx, -13, -66, 26, 8, pal.accent);
  px(ctx, -11, -72, 4, 8, pal.accent);
  px(ctx, -2, -74, 4, 10, pal.glow);
  px(ctx, 7, -72, 4, 8, pal.accent);
  if (slash) {
    px(ctx, 12, -38, 26, 5, pal.metal);
    px(ctx, 36, -42, 5, 13, pal.glow);
    px(ctx, 16, -42, 18, 2, pal.accent);
  } else {
    px(ctx, 14, -46, 5, 30, pal.metal);
    px(ctx, 15, -50, 3, 6, pal.glow);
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
  lancer: 24,
  archer: 18,
  golem: 12,
  magma: 10,
  crystal: 8,
  reaper: 12,
  paladin: 14,
  knight: 12,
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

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
    for (let i = 0; i < 8; i++) {
      const a = t * 4 + i * 0.8;
      px(ctx, Math.sin(a) * 24, -36 + Math.cos(a * 1.3) * 16, 2, 2, pal.accent);
    }
  } else if (skin.fx === 'smoke') {
    ctx.globalAlpha = 0.42;
    px(ctx, -24, -16, 12, 9, shade(pal.secondary, 24));
    px(ctx, 14, -22, 10, 8, shade(pal.primary, 16));
    px(ctx, -8, -8, 8, 6, shade(pal.secondary, 10));
    ctx.globalAlpha = 1;
  } else if (skin.fx === 'aurora') {
    ctx.globalAlpha = 0.55;
    px(ctx, -26, -44, 52, 3, pal.glow);
    px(ctx, -20, -40, 40, 2, pal.accent);
    px(ctx, -14, -36, 28, 2, pal.glow);
    ctx.globalAlpha = 1;
  } else if (skin.fx === 'crown') {
    px(ctx, -8, -72, 16, 3, pal.accent);
    px(ctx, -10, -76, 3, 5, pal.accent);
    px(ctx, -1, -78, 3, 8, pal.glow);
    px(ctx, 7, -76, 3, 5, pal.accent);
  }
}

function drawSkinGear(ctx, skin, t, model) {
  if (!skin || !skin.id) return;
  const pal = skin.pal;
  const key = skinKey(skin);
  if (key === 'default') return;
  if (skin.fx === 'spark' || key === 'gilded') {
    px(ctx, -14, -34, 28, 3, pal.accent);
    px(ctx, -8, -28, 16, 3, pal.metal);
    px(ctx, -18, -46, 7, 8, pal.accent);
    px(ctx, 11, -46, 7, 8, pal.accent);
  }
  if (skin.fx === 'smoke') {
    px(ctx, -26, -30, 8, 16, shade(pal.cape || pal.secondary, -8));
    px(ctx, 16, -28, 7, 14, shade(pal.secondary, 10));
  }
  if (skin.fx === 'aurora') {
    const wave = Math.sin(t * 5) * 2;
    px(ctx, -22, -52 + wave, 6, 14, pal.glow);
    px(ctx, 16, -50 - wave, 6, 14, pal.accent);
  }
  if (skin.fx === 'crown' || key === 'mythic' || key === 'triumph') {
    px(ctx, -10, -92, 20, 4, pal.accent);
    px(ctx, -12, -98, 4, 8, pal.accent);
    px(ctx, -2, -102, 4, 12, pal.glow);
    px(ctx, 8, -98, 4, 8, pal.accent);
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
  const nightKnight = pal.primary === '#1e3048' || pal.primary === '#24344c' || pal.primary === '#1a2c48';
  const mane = nightKnight ? '#8aa0b8' : '#c48a28';
  const cream = nightKnight ? '#d7e6f5' : '#fff6d0';
  const helm = nightKnight ? '#2a4060' : pal.metal;
  const steel = nightKnight ? '#c5d4e8' : pal.metal;
  const horn = nightKnight ? '#8aa0b8' : pal.accent;
  cape(ctx, pal, t, -28, -48, 14, 36);
  legs(ctx, pal, bob, false, 18);
  px(ctx, -12, -8 + bob, 10, 6, nightKnight ? '#2a4060' : shade(pal.secondary, -24));
  px(ctx, 3, -8 - bob, 10, 6, nightKnight ? '#2a4060' : shade(pal.secondary, -24));
  torso(ctx, pal, -44, 26, 26);
  px(ctx, -10, -36, 20, 4, pal.accent);
  px(ctx, -6, -30, 12, 10, steel);
  px(ctx, -3, -27, 6, 5, pal.glow);
  arms(ctx, pal, -40, slash ? 8 : 0);
  px(ctx, -22, -48, 12, 12, helm);
  px(ctx, 10, -48, 12, 12, helm);
  px(ctx, -30, -52, 14, 16, mane);
  px(ctx, 16, -52, 14, 16, mane);
  px(ctx, -26, -58, 12, 10, shade(mane, 16));
  px(ctx, 14, -58, 12, 10, shade(mane, 16));
  px(ctx, -18, -46, 36, 8, mane);
  px(ctx, -16, -70, 32, 18, helm);
  px(ctx, -14, -58, 28, 7, '#101826');
  px(ctx, -12, -57, 10, 5, nightKnight ? '#d7e6f5' : pal.glow);
  px(ctx, 2, -57, 10, 5, nightKnight ? '#d7e6f5' : pal.glow);
  px(ctx, -9, -56, 4, 4, '#1a1420');
  px(ctx, 5, -56, 4, 4, '#1a1420');
  px(ctx, -8, -55, 2, 2, '#ffffff');
  px(ctx, 6, -55, 2, 2, '#ffffff');
  px(ctx, -18, -74, 8, 8, horn);
  px(ctx, 10, -74, 8, 8, horn);
  px(ctx, -24, -86, 8, 12, horn);
  px(ctx, 16, -86, 8, 12, horn);
  px(ctx, -30, -100, 8, 14, shade(horn, 16));
  px(ctx, 22, -100, 8, 14, shade(horn, 16));
  px(ctx, -28, -114, 7, 14, pal.glow);
  px(ctx, 21, -114, 7, 14, pal.glow);
  px(ctx, -24, -124, 6, 12, cream);
  px(ctx, 18, -124, 6, 12, cream);
  px(ctx, -20, -130, 5, 8, '#ffffff');
  px(ctx, 15, -130, 5, 8, '#ffffff');
  px(ctx, -8, -78, 16, 5, horn);
  px(ctx, -4, -84, 8, 6, pal.glow);
  px(ctx, -42, -52, 20, 36, shade(pal.secondary, -18));
  px(ctx, -40, -50, 16, 32, steel);
  px(ctx, -37, -44, 10, 18, pal.accent);
  px(ctx, -34, -40, 5, 8, pal.glow);
  if (slash) {
    px(ctx, 18, -40, 32, 7, shade(steel, -24));
    px(ctx, 18, -42, 32, 4, steel);
    px(ctx, 48, -50, 8, 18, pal.glow);
  } else {
    px(ctx, 28, -68, 6, 48, shade(steel, -22));
    px(ctx, 29, -66, 4, 44, steel);
    px(ctx, 31, -60, 2, 18, '#ffffff');
    px(ctx, 26, -22, 12, 5, pal.accent);
    px(ctx, 30, -74, 5, 7, pal.glow);
  }
}

function drawEmberPaladin(ctx, pal, bob, slash, t) {
  const bellows = Math.sin(t * 8) * 1.6;
  cape(ctx, pal, t * 0.9, -34, -52, 16, 40);
  px(ctx, -40, -78, 16, 28, '#2a1008');
  px(ctx, -38, -74, 12, 4, pal.secondary);
  px(ctx, -38, -68 + bellows, 12, 4, pal.glow);
  px(ctx, -38, -62 - bellows, 12, 4, pal.accent);
  px(ctx, -36, -92, 8, 16, '#2a1008');
  px(ctx, -35, -90, 6, 14, pal.secondary);
  px(ctx, -34, -100, 5, 10, pal.glow);
  px(ctx, -33, -106, 4, 6, '#fff1c2');
  legs(ctx, pal, bob, true, 18);
  px(ctx, -14, -8 + bob, 12, 6, shade(pal.secondary, -20));
  px(ctx, 3, -8 - bob, 12, 6, shade(pal.secondary, -20));
  torso(ctx, pal, -46, 28, 28);
  px(ctx, -8, -40, 16, 14, '#2a1008');
  px(ctx, -6, -38, 12, 10, pal.glow);
  px(ctx, -3, -35, 6, 5, '#fff1c2');
  arms(ctx, pal, -42, slash ? 6 : 0);
  px(ctx, -22, -50, 12, 12, pal.metal);
  px(ctx, 10, -50, 12, 12, pal.metal);
  px(ctx, -14, -68, 28, 16, pal.metal);
  px(ctx, -12, -58, 24, 8, '#1a1420');
  px(ctx, -10, -57, 8, 5, '#fff1c2');
  px(ctx, 2, -57, 8, 5, '#fff1c2');
  px(ctx, -8, -56, 4, 4, '#1a1420');
  px(ctx, 4, -56, 4, 4, '#1a1420');
  px(ctx, -7, -55, 2, 2, '#ffffff');
  px(ctx, 5, -55, 2, 2, '#ffffff');
  px(ctx, -6, -74, 12, 6, pal.accent);
  if (slash) {
    px(ctx, 16, -36, 28, 8, '#3a1810');
    px(ctx, 18, -38, 24, 6, pal.secondary);
    px(ctx, 38, -50, 18, 22, pal.metal);
    px(ctx, 42, -46, 10, 12, pal.glow);
  } else {
    px(ctx, 20, -58, 7, 46, '#3a1810');
    px(ctx, 21, -56, 5, 42, pal.secondary);
    px(ctx, 12, -82, 28, 22, '#2a1008');
    px(ctx, 14, -80, 24, 18, pal.metal);
    px(ctx, 18, -76, 16, 10, pal.glow);
    px(ctx, 22, -72, 8, 5, '#fff1c2');
  }
}

function drawFrostLancer(ctx, pal, bob, slash, t) {
  const hood = '#2f6f90';
  const fur = '#4f8eae';
  const breath = Math.sin(t * 4) * 1.2;
  cape(ctx, pal, t, -26, -46, 12, 32);
  legs(ctx, pal, bob, false, 18);
  px(ctx, -13, -10 + bob, 11, 8, fur);
  px(ctx, 3, -10 - bob, 11, 8, fur);
  torso(ctx, pal, -44, 24, 26);
  px(ctx, -10, -34, 20, 4, pal.accent);
  arms(ctx, pal, -40, slash ? 10 : 2);
  px(ctx, -20, -48, 10, 12, fur);
  px(ctx, 10, -48, 10, 12, fur);
  px(ctx, -16, -72, 32, 18, hood);
  px(ctx, -20, -68, 8, 16, fur);
  px(ctx, 12, -68, 8, 16, fur);
  px(ctx, -14, -78, 28, 8, shade(hood, 12));
  px(ctx, -10, -56, 20, 14, pal.skin);
  px(ctx, -7, -52, 5, 5, '#1a1420');
  px(ctx, 2, -52, 5, 5, '#1a1420');
  px(ctx, -6, -51, 2, 2, '#ffffff');
  px(ctx, 3, -51, 2, 2, '#ffffff');
  px(ctx, 8, -46 + breath, 8, 3, '#d7f6ff');
  px(ctx, -18, -88, 6, 16, '#d7f6ff');
  px(ctx, -24, -100, 6, 14, '#ffffff');
  px(ctx, -20, -108, 5, 10, pal.glow);
  px(ctx, 12, -88, 6, 16, '#d7f6ff');
  px(ctx, 18, -100, 6, 14, '#ffffff');
  px(ctx, 15, -108, 5, 10, pal.glow);
  px(ctx, -4, -86, 8, 12, '#9ad8ee');
  px(ctx, -2, -94, 4, 8, '#ffffff');
  if (slash) {
    px(ctx, 12, -38, 52, 5, shade(pal.metal, -20));
    px(ctx, 14, -37, 46, 3, pal.metal);
    px(ctx, 58, -40, 10, 7, pal.glow);
    px(ctx, 66, -38, 8, 3, '#ffffff');
  } else {
    px(ctx, 14, -40, 44, 6, shade(pal.metal, -24));
    px(ctx, 16, -39, 38, 4, pal.metal);
    px(ctx, 50, -42, 10, 8, pal.glow);
    px(ctx, 58, -40, 8, 4, '#ffffff');
    px(ctx, 64, -39, 6, 2, '#d7f6ff');
    px(ctx, 18, -36, 6, 3, pal.accent);
  }
}

function drawStormArcher(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t * 1.15, -26, -46, 12, 32);
  px(ctx, -28, -58, 8, 22, pal.secondary);
  px(ctx, -26, -70, 3, 14, pal.accent);
  px(ctx, -22, -72, 3, 16, pal.glow);
  px(ctx, -18, -68, 3, 12, pal.metal);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  px(ctx, -8, -34, 16, 4, pal.accent);
  arms(ctx, pal, -40, slash ? 8 : 0);
  px(ctx, -18, -62, 8, 14, pal.accent);
  px(ctx, -16, -70, 6, 10, pal.glow);
  px(ctx, -14, -66, 28, 16, pal.primary);
  px(ctx, -12, -72, 24, 8, pal.secondary);
  px(ctx, -10, -56, 20, 14, pal.skin);
  px(ctx, -7, -52, 5, 5, '#1a1420');
  px(ctx, 2, -52, 5, 5, '#1a1420');
  px(ctx, -6, -51, 2, 2, '#ffffff');
  px(ctx, 3, -51, 2, 2, '#ffffff');
  for (let i = 0; i <= 16; i++) {
    const y = -74 + i * 4;
    const u = (i - 8) / 8;
    const x = 16 + Math.round((1 - u * u) * 14);
    px(ctx, x, y, 5, 5, '#1a1840');
    px(ctx, x + 1, y + 1, 3, 3, i % 3 === 0 ? pal.glow : pal.metal);
  }
  px(ctx, 17, -72, 2, 64, '#ffffff');
  px(ctx, 16, -76, 4, 4, pal.accent);
  px(ctx, 16, -12, 4, 4, pal.accent);
  if (slash) {
    px(ctx, 20, -40, 18, 3, pal.glow);
    px(ctx, 36, -42, 8, 6, pal.accent);
  }
}

function drawShadowRogue(ctx, pal, bob, slash, t) {
  const scarf = Math.sin(t * 8) * 1.6;
  cape(ctx, pal, t * 1.2, -16, -36, 8, 20);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -42, 22, 24);
  px(ctx, -8, -32, 16, 3, pal.accent);
  arms(ctx, pal, -38, slash ? 6 : 0);
  px(ctx, -16, -70, 32, 18, pal.secondary);
  px(ctx, -12, -78, 24, 12, pal.secondary);
  px(ctx, -8, -86, 16, 10, pal.primary);
  px(ctx, -4, -92, 8, 8, pal.secondary);
  px(ctx, -18, -64, 8, 12, pal.primary);
  px(ctx, 10, -64, 8, 12, pal.primary);
  px(ctx, -10, -56, 20, 16, pal.skin);
  px(ctx, -8, -44, 16, 6, pal.skin);
  px(ctx, -9, -52, 4, 4, '#1a1420');
  px(ctx, 5, -52, 4, 4, '#1a1420');
  px(ctx, -8, -51, 2, 2, '#ffffff');
  px(ctx, 6, -51, 2, 2, '#ffffff');
  px(ctx, -4, -42, 8, 2, shade(pal.skin, -30));
  px(ctx, 8, -40, 12, 5, pal.cape);
  px(ctx, 16 + scarf, -38, 8, 4, shade(pal.cape, 18));
  px(ctx, -20, -28, 5, 16, shade(pal.metal, -16));
  px(ctx, -19, -26, 3, 12, pal.metal);
  px(ctx, -18, -24, 2, 8, '#ffffff');
  px(ctx, -19, -30, 4, 4, pal.accent);
  px(ctx, -18, -12, 3, 6, '#ffffff');
  px(ctx, 14, -28, 5, 16, shade(pal.metal, -16));
  px(ctx, 15, -26, 3, 12, pal.metal);
  px(ctx, 16, -24, 2, 8, '#ffffff');
  px(ctx, 14, -30, 4, 4, pal.accent);
  px(ctx, 16, -12, 3, 6, '#ffffff');
  if (slash) {
    px(ctx, 18, -28, 16, 4, pal.metal);
    px(ctx, -30, -28, 14, 4, pal.metal);
  }
}

function drawGroveDruid(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -24, -46, 12, 32);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  px(ctx, -8, -34, 16, 4, pal.accent);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -16, -68, 32, 16, pal.secondary);
  px(ctx, -12, -74, 24, 8, pal.primary);
  px(ctx, -20, -96, 6, 22, pal.accent);
  px(ctx, 14, -96, 6, 22, pal.accent);
  px(ctx, -24, -108, 6, 14, pal.glow);
  px(ctx, 18, -108, 6, 14, pal.glow);
  px(ctx, -4, -104, 8, 28, pal.glow);
  px(ctx, -2, -112, 4, 10, pal.accent);
  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -5, -51, 1, 1, '#ffffff');
  px(ctx, 3, -51, 1, 1, '#ffffff');
  px(ctx, 16, -58, 5, 42, pal.secondary);
  px(ctx, 14, -66, 10, 10, pal.glow);
  if (slash) px(ctx, 18, -40, 18, 5, pal.accent);
}

function drawIronGolem(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, true, 16);
  px(ctx, -16, -8 + bob, 14, 8, shade(pal.secondary, -16));
  px(ctx, 3, -8 - bob, 14, 8, shade(pal.secondary, -16));
  torso(ctx, pal, -48, 34, 32);
  px(ctx, -10, -40, 20, 12, pal.metal);
  px(ctx, -6, -36, 12, 6, pal.glow);
  px(ctx, -28, -46, 14, 16, pal.metal);
  px(ctx, 14, -46, 14, 16, pal.metal);
  px(ctx, -30, -32, 12, 12, shade(pal.metal, -12));
  px(ctx, 18, -32, 12, 12, shade(pal.metal, -12));
  px(ctx, -12, -66, 24, 16, pal.metal);
  px(ctx, -8, -78, 16, 12, pal.secondary);
  px(ctx, -9, -58, 7, 6, pal.glow);
  px(ctx, 2, -58, 7, 6, pal.glow);
  px(ctx, -7, -57, 4, 4, '#1a1420');
  px(ctx, 4, -57, 4, 4, '#1a1420');
  px(ctx, -6, -56, 2, 2, '#ffffff');
  px(ctx, 5, -56, 2, 2, '#ffffff');
  if (slash) {
    px(ctx, 16, -36, 16, 12, pal.metal);
    px(ctx, 28, -34, 10, 10, pal.glow);
  }
}

function drawSkyMonk(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t * 1.1, -22, -44, 10, 28);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 22, 26);
  px(ctx, -8, -34, 16, 4, pal.accent);
  arms(ctx, pal, -40, slash ? 8 : 0);
  px(ctx, -12, -64, 24, 14, pal.skin);
  px(ctx, -10, -70, 20, 8, pal.secondary);
  px(ctx, -16, -78, 32, 4, pal.glow);
  px(ctx, -10, -84, 20, 4, pal.accent);
  px(ctx, -5, -58, 3, 3, '#1a1420');
  px(ctx, 2, -58, 3, 3, '#1a1420');
  px(ctx, -4, -57, 1, 1, '#ffffff');
  px(ctx, 3, -57, 1, 1, '#ffffff');
  if (slash) px(ctx, 14, -42, 16, 6, pal.glow);
}

function drawTideMage(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -24, -48, 12, 34);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -12, -66, 24, 16, pal.primary);
  px(ctx, -10, -78, 20, 14, pal.secondary);
  px(ctx, -8, -96, 16, 20, pal.primary);
  px(ctx, -4, -108, 8, 14, pal.glow);
  px(ctx, -10, -58, 20, 14, pal.skin);
  px(ctx, -7, -54, 5, 5, '#1a1420');
  px(ctx, 2, -54, 5, 5, '#1a1420');
  px(ctx, -6, -53, 2, 2, '#ffffff');
  px(ctx, 3, -53, 2, 2, '#ffffff');
  px(ctx, 16, -70, 5, 48, pal.metal);
  px(ctx, 14, -80, 10, 12, pal.glow);
  px(ctx, 16, -78, 6, 6, '#ffffff');
  if (slash) px(ctx, 20, -50, 12, 8, pal.glow);
}

function drawBoneReaper(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t * 0.8, -26, -50, 14, 36);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -12, -70, 24, 20, '#f4efe4');
  px(ctx, -14, -78, 28, 10, pal.secondary);
  px(ctx, -9, -62, 7, 7, '#1a1420');
  px(ctx, 2, -62, 7, 7, '#1a1420');
  px(ctx, -7, -60, 2, 2, pal.glow);
  px(ctx, 4, -60, 2, 2, pal.glow);
  px(ctx, -4, -52, 8, 3, '#1a1420');
  px(ctx, 18, -78, 6, 56, pal.metal);
  px(ctx, 20, -88, 22, 8, pal.glow);
  px(ctx, 36, -84, 8, 6, pal.accent);
  if (slash) px(ctx, 16, -40, 24, 6, pal.glow);
}

function drawCrystalGuard(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -24, -46, 12, 32);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 26, 26);
  px(ctx, -8, -34, 16, 8, pal.glow);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -14, -68, 28, 16, pal.metal);
  px(ctx, -8, -78, 16, 10, pal.glow);
  px(ctx, -4, -86, 8, 10, pal.accent);
  px(ctx, -12, -58, 24, 10, '#163044');
  px(ctx, -10, -56, 8, 6, '#d8f8ff');
  px(ctx, 2, -56, 8, 6, '#d8f8ff');
  px(ctx, -8, -55, 4, 4, '#1a1420');
  px(ctx, 4, -55, 4, 4, '#1a1420');
  px(ctx, -7, -54, 2, 2, '#ffffff');
  px(ctx, 5, -54, 2, 2, '#ffffff');
  px(ctx, -36, -50, 16, 30, pal.secondary);
  px(ctx, -34, -48, 12, 26, pal.metal);
  px(ctx, -31, -42, 6, 12, pal.glow);
  if (slash) px(ctx, 16, -40, 16, 8, pal.glow);
}

function drawVenomAssassin(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t * 1.2, -18, -40, 10, 24);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -42, 22, 24);
  arms(ctx, pal, -38, slash ? 6 : 0);
  px(ctx, -14, -66, 28, 16, pal.secondary);
  px(ctx, -22, -70, 8, 16, pal.accent);
  px(ctx, 14, -70, 8, 16, pal.accent);
  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');
  px(ctx, -24, -34, 5, 16, pal.metal);
  px(ctx, 18, -34, 5, 16, pal.metal);
  if (slash) px(ctx, 16, -30, 14, 4, pal.glow);
}

function drawSolarCleric(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -24, -46, 12, 32);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -16, -78, 32, 10, pal.metal);
  px(ctx, -10, -88, 20, 8, pal.glow);
  px(ctx, -18, -70, 36, 4, pal.accent);
  px(ctx, -8, -52, 16, 12, pal.skin);
  px(ctx, -6, -48, 4, 4, '#1a1420');
  px(ctx, 2, -48, 4, 4, '#1a1420');
  px(ctx, -5, -47, 1, 1, '#ffffff');
  px(ctx, 3, -47, 1, 1, '#ffffff');
  px(ctx, 16, -62, 5, 40, pal.metal);
  px(ctx, 14, -72, 10, 12, pal.glow);
  if (slash) px(ctx, 18, -44, 14, 8, pal.glow);
}

function drawGearTinker(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -22, -44, 10, 28);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  px(ctx, -8, -34, 16, 6, pal.metal);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -12, -64, 24, 14, pal.skin);
  px(ctx, -14, -70, 28, 8, pal.secondary);
  px(ctx, -14, -62, 28, 8, pal.metal);
  px(ctx, -10, -60, 8, 5, pal.glow);
  px(ctx, 2, -60, 8, 5, pal.accent);
  px(ctx, -10, -58, 6, 5, '#1a1420');
  px(ctx, 4, -58, 6, 5, '#1a1420');
  px(ctx, -8, -57, 2, 2, '#ffffff');
  px(ctx, 6, -57, 2, 2, '#ffffff');
  px(ctx, 16, -52, 6, 28, pal.metal);
  px(ctx, 14, -58, 12, 8, pal.accent);
  if (slash) px(ctx, 18, -36, 16, 6, pal.glow);
}

function drawWindDancer(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t * 1.3, -20, -42, 10, 28);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -42, 22, 24);
  arms(ctx, pal, -38, slash ? 8 : 0);
  px(ctx, -12, -64, 24, 14, pal.skin);
  px(ctx, -14, -72, 28, 10, pal.primary);
  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');
  px(ctx, -28, -42, 12, 8, pal.glow);
  px(ctx, 16, -42, 12, 8, pal.accent);
  if (slash) px(ctx, 18, -36, 16, 5, pal.glow);
}

function drawMagmaBrute(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, true, 16);
  px(ctx, -16, -8 + bob, 14, 8, shade(pal.secondary, -12));
  px(ctx, 3, -8 - bob, 14, 8, shade(pal.secondary, -12));
  torso(ctx, pal, -48, 34, 32);
  px(ctx, -8, -40, 16, 12, pal.glow);
  px(ctx, -4, -36, 8, 6, '#fff1c2');
  px(ctx, -28, -46, 14, 16, pal.primary);
  px(ctx, 14, -46, 14, 16, pal.primary);
  px(ctx, -30, -32, 12, 12, pal.secondary);
  px(ctx, 18, -32, 12, 12, pal.secondary);
  px(ctx, -12, -66, 24, 16, pal.primary);
  px(ctx, -22, -78, 8, 16, pal.secondary);
  px(ctx, 14, -78, 8, 16, pal.secondary);
  px(ctx, -8, -56, 6, 5, '#ffefb0');
  px(ctx, 2, -56, 6, 5, '#ffefb0');
  px(ctx, -6, -55, 2, 3, '#1a1420');
  px(ctx, 4, -55, 2, 3, '#1a1420');
  if (slash) px(ctx, 16, -36, 16, 12, pal.glow);
}

function drawPhantomBard(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -24, -46, 12, 32);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -12, -66, 24, 16, pal.primary);
  px(ctx, -10, -74, 20, 10, pal.secondary);
  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');
  px(ctx, 14, -48, 16, 18, pal.accent);
  px(ctx, 16, -44, 12, 10, pal.glow);
  px(ctx, 20, -40, 4, 4, '#1a1420');
  if (slash) px(ctx, 18, -36, 14, 5, pal.glow);
}

function drawVoidWalker(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -24, -46, 12, 32);
  legs(ctx, pal, bob, false, 18);
  px(ctx, -12, -8 + bob, 10, 6, '#7af0ff');
  px(ctx, 3, -8 - bob, 10, 6, '#7af0ff');
  torso(ctx, pal, -44, 24, 26);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -14, -68, 28, 16, pal.secondary);
  px(ctx, -20, -72, 8, 10, pal.glow);
  px(ctx, 12, -72, 8, 10, '#7af0ff');
  px(ctx, -11, -56, 22, 14, pal.skin);
  px(ctx, -8, -52, 6, 6, '#1a1420');
  px(ctx, 2, -52, 6, 6, '#1a1420');
  px(ctx, -6, -50, 2, 2, '#7af0ff');
  px(ctx, 4, -50, 2, 2, '#7af0ff');
  px(ctx, -7, -49, 1, 1, '#ffffff');
  px(ctx, 5, -49, 1, 1, '#ffffff');
  if (slash) px(ctx, 16, -40, 14, 6, pal.glow);
}

function drawBloomAlchemist(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -22, -44, 10, 28);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  px(ctx, -10, -32, 20, 8, pal.secondary);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -12, -66, 24, 16, pal.primary);
  px(ctx, -10, -74, 20, 10, pal.secondary);
  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');
  px(ctx, 16, -50, 10, 16, pal.glow);
  px(ctx, 18, -46, 6, 8, '#9dffb0');
  px(ctx, -24, -40, 8, 12, pal.accent);
  if (slash) px(ctx, 18, -36, 12, 8, pal.glow);
}

function drawCrownSovereign(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -26, -48, 14, 36);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 26, 26);
  px(ctx, -8, -34, 16, 4, pal.accent);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -12, -64, 24, 14, pal.skin);
  px(ctx, -14, -72, 28, 10, pal.secondary);
  px(ctx, -16, -86, 32, 8, pal.accent);
  px(ctx, -12, -96, 6, 12, pal.glow);
  px(ctx, -2, -102, 6, 18, pal.accent);
  px(ctx, 8, -96, 6, 12, pal.glow);
  px(ctx, -8, -54, 5, 5, '#1a1420');
  px(ctx, 4, -54, 5, 5, '#1a1420');
  px(ctx, -7, -53, 2, 2, '#ffffff');
  px(ctx, 5, -53, 2, 2, '#ffffff');
  if (slash) {
    px(ctx, 16, -40, 28, 6, pal.metal);
    px(ctx, 42, -46, 8, 14, pal.glow);
  } else {
    px(ctx, 22, -64, 5, 42, pal.metal);
    px(ctx, 20, -22, 10, 4, pal.accent);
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
  lancer: 78,
  archer: 54,
  golem: 10,
  magma: 28,
  crystal: 28,
  reaper: 34,
  paladin: 64,
  knight: 44,
  rogue: 42,
  king: 36,
  tinker: 22,
  bard: 26,
  dancer: 24,
  void: 24,
  druid: 30,
  monk: 20,
  mage: 28,
  cleric: 28,
  venom: 32,
  alchemist: 22
};

function drawSkinAccent(ctx, skin, t, model) {
  if (!skin || !skin.id) return;
  const pal = skin.pal;
  const key = skinKey(skin);
  if (key === 'default') return;
  if (model === 'knight') {
    if (key === 'gilded') { px(ctx, -34, -48, 10, 10, pal.accent); px(ctx, -8, -42, 16, 3, pal.metal); }
    if (key === 'night') { px(ctx, -40, -56, 10, 24, pal.cape); px(ctx, -8, -74, 16, 3, '#8aa0b8'); }
    if (key === 'banner') { px(ctx, -46, -86, 10, 26, pal.glow); px(ctx, -42, -82, 16, 8, pal.accent); }
    if (key === 'triumph') { px(ctx, -8, -108, 16, 4, pal.accent); px(ctx, -4, -118, 8, 12, pal.glow); }
  } else if (model === 'paladin') {
    if (key === 'gilded') { px(ctx, -8, -42, 16, 3, pal.accent); px(ctx, 22, -86, 8, 8, pal.glow); }
    if (key === 'cinder') { px(ctx, -42, -72, 8, 16, pal.secondary); px(ctx, -8, -46, 16, 3, pal.glow); }
    if (key === 'dawn') { px(ctx, -16, -72, 32, 3, pal.glow); px(ctx, 22, -88, 8, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, -34, -96, 8, 12, pal.accent); px(ctx, 24, -92, 10, 10, pal.glow); }
  } else if (model === 'lancer') {
    if (key === 'gilded') { px(ctx, -20, -100, 6, 12, pal.accent); px(ctx, 14, -100, 6, 12, pal.glow); }
    if (key === 'night') { px(ctx, -18, -74, 36, 5, pal.secondary); }
    if (key === 'aurora') { px(ctx, -22, -108, 6, 12, pal.glow); px(ctx, 16, -108, 6, 12, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -116, 16, 5, pal.accent); px(ctx, -4, -124, 8, 10, pal.glow); }
  } else if (model === 'archer') {
    if (key === 'gilded') { px(ctx, -18, -64, 8, 10, pal.accent); }
    if (key === 'night') { px(ctx, -20, -62, 8, 14, pal.secondary); }
    if (key === 'storm') { px(ctx, -16, -74, 8, 12, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -80, 16, 4, pal.accent); px(ctx, -4, -88, 8, 8, pal.glow); }
  } else if (model === 'rogue') {
    if (key === 'gilded') { px(ctx, -28, -22, 8, 3, pal.accent); px(ctx, 18, -22, 8, 3, pal.glow); }
    if (key === 'obsidian') { px(ctx, -18, -80, 36, 5, pal.secondary); }
    if (key === 'violet') { px(ctx, -14, -84, 28, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -96, 16, 4, pal.accent); px(ctx, -3, -102, 6, 8, pal.glow); }
  } else if (key === 'gilded') {
    px(ctx, -16, -28, 8, 4, pal.accent);
    px(ctx, 8, -28, 8, 4, pal.glow);
  } else if (skin.fx === 'smoke') {
    px(ctx, -22, -34, 8, 12, pal.secondary);
  } else if (skin.fx === 'aurora') {
    px(ctx, -18, -60, 6, 12, pal.glow);
    px(ctx, 12, -58, 6, 12, pal.accent);
  } else if (skin.fx === 'crown' || key === 'mythic') {
    px(ctx, -8, -96, 16, 4, pal.accent);
    px(ctx, -3, -104, 6, 8, pal.glow);
  }
}

function drawUniqueSkinLook(ctx, skin, model) {
  return;
}

function redrawRosterSilhouette(ctx, pal, model, slash) {
  if (model === 'knight') {
    const night = pal.primary === '#1a2c48' || pal.primary === '#1e3048' || pal.primary === '#24344c';
    const helm = night ? '#2a4060' : pal.metal;
    const steel = night ? '#c5d4e8' : pal.metal;
    px(ctx, -16, -70, 32, 18, helm);
    px(ctx, -14, -58, 28, 7, '#101826');
    px(ctx, -12, -57, 10, 5, night ? '#d7e6f5' : pal.glow);
    px(ctx, 2, -57, 10, 5, night ? '#d7e6f5' : pal.glow);
    px(ctx, -9, -56, 4, 4, '#1a1420');
    px(ctx, 5, -56, 4, 4, '#1a1420');
    px(ctx, -8, -55, 2, 2, '#ffffff');
    px(ctx, 6, -55, 2, 2, '#ffffff');
    px(ctx, -24, -124, 6, 12, night ? '#d7e6f5' : '#fff6d0');
    px(ctx, 18, -124, 6, 12, night ? '#d7e6f5' : '#fff6d0');
    px(ctx, -20, -130, 5, 8, '#ffffff');
    px(ctx, 15, -130, 5, 8, '#ffffff');
    px(ctx, -42, -52, 20, 36, shade(pal.secondary, -18));
    px(ctx, -40, -50, 16, 32, steel);
    px(ctx, -37, -44, 10, 18, pal.accent);
    if (slash) {
      px(ctx, 18, -40, 32, 7, shade(steel, -24));
      px(ctx, 18, -42, 32, 4, steel);
      px(ctx, 48, -50, 8, 18, pal.glow);
    } else {
      px(ctx, 28, -68, 6, 48, shade(steel, -22));
      px(ctx, 29, -66, 4, 44, steel);
      px(ctx, 31, -60, 2, 18, '#ffffff');
      px(ctx, 26, -22, 12, 5, pal.accent);
    }
  } else if (model === 'paladin') {
    px(ctx, -14, -68, 28, 16, pal.metal);
    px(ctx, -12, -58, 24, 8, '#1a1420');
    px(ctx, -10, -57, 8, 5, '#fff1c2');
    px(ctx, 2, -57, 8, 5, '#fff1c2');
    px(ctx, -8, -56, 4, 4, '#1a1420');
    px(ctx, 4, -56, 4, 4, '#1a1420');
    px(ctx, -7, -55, 2, 2, '#ffffff');
    px(ctx, 5, -55, 2, 2, '#ffffff');
    px(ctx, 12, -82, 28, 22, '#2a1008');
    px(ctx, 14, -80, 24, 18, pal.metal);
    px(ctx, 18, -76, 16, 10, pal.glow);
    px(ctx, -36, -92, 8, 16, '#2a1008');
    px(ctx, -35, -90, 6, 14, pal.secondary);
  } else if (model === 'lancer') {
    const hood = '#2f6f90';
    const fur = '#4f8eae';
    px(ctx, -16, -72, 32, 18, hood);
    px(ctx, -20, -68, 8, 16, fur);
    px(ctx, 12, -68, 8, 16, fur);
    px(ctx, -10, -56, 20, 14, pal.skin);
    px(ctx, -7, -52, 5, 5, '#1a1420');
    px(ctx, 2, -52, 5, 5, '#1a1420');
    px(ctx, -6, -51, 2, 2, '#ffffff');
    px(ctx, 3, -51, 2, 2, '#ffffff');
    px(ctx, 14, -40, 44, 6, shade(pal.metal, -24));
    px(ctx, 16, -39, 38, 4, pal.metal);
    px(ctx, 50, -42, 10, 8, pal.glow);
    px(ctx, 58, -40, 8, 4, '#ffffff');
    px(ctx, 64, -39, 6, 2, '#d7f6ff');
  } else if (model === 'archer') {
    for (let i = 0; i <= 16; i++) {
      const y = -74 + i * 4;
      const u = (i - 8) / 8;
      const x = 16 + Math.round((1 - u * u) * 14);
      px(ctx, x, y, 5, 5, '#1a1840');
      px(ctx, x + 1, y + 1, 3, 3, i % 3 === 0 ? pal.glow : pal.metal);
    }
    px(ctx, 17, -72, 2, 64, '#ffffff');
    px(ctx, 16, -76, 4, 4, pal.accent);
    px(ctx, 16, -12, 4, 4, pal.accent);
    px(ctx, -10, -56, 20, 14, pal.skin);
    px(ctx, -7, -52, 5, 5, '#1a1420');
    px(ctx, 2, -52, 5, 5, '#1a1420');
    px(ctx, -6, -51, 2, 2, '#ffffff');
    px(ctx, 3, -51, 2, 2, '#ffffff');
  } else if (model === 'rogue') {
    px(ctx, -16, -70, 32, 18, pal.secondary);
    px(ctx, -12, -78, 24, 12, pal.secondary);
    px(ctx, -8, -86, 16, 10, pal.primary);
    px(ctx, -10, -56, 20, 16, pal.skin);
    px(ctx, -8, -44, 16, 6, pal.skin);
    px(ctx, -9, -52, 4, 4, '#1a1420');
    px(ctx, 5, -52, 4, 4, '#1a1420');
    px(ctx, -8, -51, 2, 2, '#ffffff');
    px(ctx, 6, -51, 2, 2, '#ffffff');
    px(ctx, -4, -42, 8, 2, shade(pal.skin, -30));
    px(ctx, 8, -40, 12, 5, pal.cape);
    px(ctx, -20, -28, 5, 16, shade(pal.metal, -16));
    px(ctx, -19, -26, 3, 12, pal.metal);
    px(ctx, -18, -12, 3, 6, '#ffffff');
    px(ctx, 14, -28, 5, 16, shade(pal.metal, -16));
    px(ctx, 15, -26, 3, 12, pal.metal);
    px(ctx, 16, -12, 3, 6, '#ffffff');
    px(ctx, 22, -46, 3, 8, '#ffffff');
  } else if (model === 'druid') {
    px(ctx, -20, -96, 6, 22, pal.accent);
    px(ctx, 14, -96, 6, 22, pal.accent);
    px(ctx, -4, -104, 8, 28, pal.glow);
    px(ctx, -9, -56, 18, 12, pal.skin);
    px(ctx, -6, -52, 4, 4, '#1a1420');
    px(ctx, 2, -52, 4, 4, '#1a1420');
    px(ctx, -5, -51, 1, 1, '#ffffff');
    px(ctx, 3, -51, 1, 1, '#ffffff');
  } else if (model === 'golem') {
    px(ctx, -28, -46, 14, 16, pal.metal);
    px(ctx, 14, -46, 14, 16, pal.metal);
    px(ctx, -12, -66, 24, 16, pal.metal);
    px(ctx, -9, -58, 7, 6, pal.glow);
    px(ctx, 2, -58, 7, 6, pal.glow);
    px(ctx, -7, -57, 4, 4, '#1a1420');
    px(ctx, 4, -57, 4, 4, '#1a1420');
    px(ctx, -6, -56, 2, 2, '#ffffff');
    px(ctx, 5, -56, 2, 2, '#ffffff');
  } else if (model === 'monk') {
    px(ctx, -16, -78, 32, 4, pal.glow);
    px(ctx, -10, -84, 20, 4, pal.accent);
    px(ctx, -12, -64, 24, 14, pal.skin);
    px(ctx, -5, -58, 3, 3, '#1a1420');
    px(ctx, 2, -58, 3, 3, '#1a1420');
    px(ctx, -4, -57, 1, 1, '#ffffff');
    px(ctx, 3, -57, 1, 1, '#ffffff');
  } else if (model === 'mage') {
    px(ctx, -8, -96, 16, 20, pal.primary);
    px(ctx, -4, -108, 8, 14, pal.glow);
    px(ctx, 16, -70, 5, 48, pal.metal);
    px(ctx, 14, -80, 10, 12, pal.glow);
    px(ctx, -10, -58, 20, 14, pal.skin);
    px(ctx, -7, -54, 5, 5, '#1a1420');
    px(ctx, 2, -54, 5, 5, '#1a1420');
    px(ctx, -6, -53, 2, 2, '#ffffff');
    px(ctx, 3, -53, 2, 2, '#ffffff');
  } else if (model === 'reaper') {
    px(ctx, 18, -78, 6, 56, pal.metal);
    px(ctx, 20, -88, 22, 8, pal.glow);
    px(ctx, -12, -70, 24, 20, '#f4efe4');
    px(ctx, -9, -62, 7, 7, '#1a1420');
    px(ctx, 2, -62, 7, 7, '#1a1420');
    px(ctx, -7, -60, 2, 2, pal.glow);
    px(ctx, 4, -60, 2, 2, pal.glow);
  } else if (model === 'crystal') {
    px(ctx, -8, -78, 16, 10, pal.glow);
    px(ctx, -4, -86, 8, 10, pal.accent);
    px(ctx, -12, -58, 24, 10, '#163044');
    px(ctx, -10, -56, 8, 6, '#d8f8ff');
    px(ctx, 2, -56, 8, 6, '#d8f8ff');
    px(ctx, -8, -55, 4, 4, '#1a1420');
    px(ctx, 4, -55, 4, 4, '#1a1420');
    px(ctx, -7, -54, 2, 2, '#ffffff');
    px(ctx, 5, -54, 2, 2, '#ffffff');
  } else if (model === 'venom') {
    px(ctx, -22, -70, 8, 16, pal.accent);
    px(ctx, 14, -70, 8, 16, pal.accent);
    px(ctx, -8, -54, 16, 12, pal.skin);
    px(ctx, -6, -50, 4, 4, '#1a1420');
    px(ctx, 2, -50, 4, 4, '#1a1420');
    px(ctx, -5, -49, 1, 1, '#ffffff');
    px(ctx, 3, -49, 1, 1, '#ffffff');
  } else if (model === 'cleric') {
    px(ctx, -16, -78, 32, 10, pal.metal);
    px(ctx, -10, -88, 20, 8, pal.glow);
    px(ctx, -8, -52, 16, 12, pal.skin);
    px(ctx, -6, -48, 4, 4, '#1a1420');
    px(ctx, 2, -48, 4, 4, '#1a1420');
    px(ctx, -5, -47, 1, 1, '#ffffff');
    px(ctx, 3, -47, 1, 1, '#ffffff');
  } else if (model === 'tinker') {
    px(ctx, -14, -62, 28, 8, pal.metal);
    px(ctx, -10, -60, 8, 5, pal.glow);
    px(ctx, 2, -60, 8, 5, pal.accent);
    px(ctx, -10, -58, 6, 5, '#1a1420');
    px(ctx, 4, -58, 6, 5, '#1a1420');
    px(ctx, -8, -57, 2, 2, '#ffffff');
    px(ctx, 6, -57, 2, 2, '#ffffff');
  } else if (model === 'dancer') {
    px(ctx, -28, -42, 12, 8, pal.glow);
    px(ctx, 16, -42, 12, 8, pal.accent);
    px(ctx, -8, -54, 16, 12, pal.skin);
    px(ctx, -6, -50, 4, 4, '#1a1420');
    px(ctx, 2, -50, 4, 4, '#1a1420');
    px(ctx, -5, -49, 1, 1, '#ffffff');
    px(ctx, 3, -49, 1, 1, '#ffffff');
  } else if (model === 'magma') {
    px(ctx, -22, -78, 8, 16, pal.secondary);
    px(ctx, 14, -78, 8, 16, pal.secondary);
    px(ctx, -12, -66, 24, 16, pal.primary);
    px(ctx, -8, -56, 6, 5, '#ffefb0');
    px(ctx, 2, -56, 6, 5, '#ffefb0');
    px(ctx, -6, -55, 2, 3, '#1a1420');
    px(ctx, 4, -55, 2, 3, '#1a1420');
  } else if (model === 'bard') {
    px(ctx, 14, -48, 16, 18, pal.accent);
    px(ctx, 16, -44, 12, 10, pal.glow);
    px(ctx, -8, -54, 16, 12, pal.skin);
    px(ctx, -6, -50, 4, 4, '#1a1420');
    px(ctx, 2, -50, 4, 4, '#1a1420');
    px(ctx, -5, -49, 1, 1, '#ffffff');
    px(ctx, 3, -49, 1, 1, '#ffffff');
  } else if (model === 'void') {
    px(ctx, -20, -72, 8, 10, pal.glow);
    px(ctx, 12, -72, 8, 10, '#7af0ff');
    px(ctx, -11, -56, 22, 14, pal.skin);
    px(ctx, -8, -52, 6, 6, '#1a1420');
    px(ctx, 2, -52, 6, 6, '#1a1420');
    px(ctx, -6, -50, 2, 2, '#7af0ff');
    px(ctx, 4, -50, 2, 2, '#7af0ff');
    px(ctx, -7, -49, 1, 1, '#ffffff');
    px(ctx, 5, -49, 1, 1, '#ffffff');
  } else if (model === 'alchemist') {
    px(ctx, 16, -50, 10, 16, pal.glow);
    px(ctx, 18, -46, 6, 8, '#9dffb0');
    px(ctx, -8, -54, 16, 12, pal.skin);
    px(ctx, -6, -50, 4, 4, '#1a1420');
    px(ctx, 2, -50, 4, 4, '#1a1420');
    px(ctx, -5, -49, 1, 1, '#ffffff');
    px(ctx, 3, -49, 1, 1, '#ffffff');
  } else if (model === 'king') {
    px(ctx, -16, -86, 32, 8, pal.accent);
    px(ctx, -12, -96, 6, 12, pal.glow);
    px(ctx, -2, -102, 6, 18, pal.accent);
    px(ctx, 8, -96, 6, 12, pal.glow);
    px(ctx, -12, -64, 24, 14, pal.skin);
    px(ctx, -8, -54, 5, 5, '#1a1420');
    px(ctx, 4, -54, 5, 5, '#1a1420');
    px(ctx, -7, -53, 2, 2, '#ffffff');
    px(ctx, 5, -53, 2, 2, '#ffffff');
  }
}

function drawFighterModel(ctx, fighter, time, scale) {
  const ch = charById(fighter.charId);
  const skin = skinById(fighter.charId, fighter.skinId);
  const pal = skin.pal;
  const bob = fighter.pose === 'run' ? Math.sin(fighter.anim * 14) * 2 : Math.sin(time * 3) * 0.6;
  const slash = fighter.pose === 'slash' || fighter.pose === 'skill' || fighter.slashT > 0;
  const s = scale || 1.22;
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
  drawSkinAccent(ctx, skin, time, ch.model);
  const look = skinKey(skin);
  if (ch.model === 'king' && look === 'exile') {
    px(ctx, -18, -78, 36, 14, '#2c2644');
    px(ctx, -16, -92, 8, 18, '#3a3458');
    px(ctx, 8, -92, 8, 18, '#3a3458');
    px(ctx, -6, -102, 12, 28, '#4a4468');
    px(ctx, -11, -58, 22, 14, pal.skin);
    px(ctx, -9, -55, 5, 5, '#1a1420');
    px(ctx, 4, -55, 5, 5, '#1a1420');
    px(ctx, -8, -54, 2, 2, '#ffffff');
    px(ctx, 5, -54, 2, 2, '#ffffff');
  }
  drawUniqueSkinLook(ctx, skin, ch.model);
  redrawRosterSilhouette(ctx, pal, ch.model, slash);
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
  const tall = canvas.height >= 240;
  const ch = charById(charId);
  const wide = ch.model === 'paladin' || ch.model === 'lancer' || ch.model === 'archer' || ch.model === 'knight' || ch.model === 'reaper' || ch.model === 'golem' || ch.model === 'magma' || ch.model === 'venom' || ch.model === 'rogue';
  const high = ch.model === 'mage' || ch.model === 'cleric' || ch.model === 'lancer' || ch.model === 'druid' || ch.model === 'crystal' || ch.model === 'king' || ch.model === 'paladin' || ch.model === 'knight' || ch.model === 'archer' || ch.model === 'reaper';
  const shift = PREVIEW_SHIFT[ch.model] || 8;
  const scale = tall ? (ch.model === 'rogue' ? 2.22 : ch.model === 'mage' ? 1.86 : high ? 2.02 : wide ? 2.12 : 2.20) : (ch.model === 'rogue' ? 1.18 : high ? 1.02 : wide ? 1.08 : 1.14);
  const usedShift = tall ? Math.min(shift, wide ? 30 : 18) : Math.round(Math.min(shift, wide ? 14 : 8) * 0.5);
  drawFighterModel(ctx, {
    x: canvas.width / 2 - usedShift,
    y: canvas.height - (tall ? 32 : 16),
    facing: 1,
    charId,
    skinId,
    pose: 'idle',
    anim: time,
    slashT: 0,
    invuln: 0,
    stealth: 0,
    shield: 0
  }, time, scale);
}

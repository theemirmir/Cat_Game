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
    ctx.globalAlpha = 0.38;
    px(ctx, -22, -14, 10, 8, shade(pal.secondary, 24));
    px(ctx, 12, -20, 9, 7, shade(pal.primary, 16));
    ctx.globalAlpha = 1;
  } else if (skin.fx === 'aurora') {
    ctx.globalAlpha = 0.5;
    px(ctx, -24, -42, 48, 3, pal.glow);
    px(ctx, -18, -38, 36, 2, pal.accent);
    ctx.globalAlpha = 1;
  } else if (skin.fx === 'crown') {
    px(ctx, -8, -78, 16, 3, pal.accent);
    px(ctx, -10, -82, 3, 5, pal.accent);
    px(ctx, -1, -86, 3, 8, pal.glow);
    px(ctx, 7, -82, 3, 5, pal.accent);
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

function eyes(ctx, x, y, glow) {
  const sclera = !glow || glow === '#1a1420' ? '#f4efe4' : glow;
  px(ctx, x, y, 5, 5, sclera);
  px(ctx, x + 10, y, 5, 5, sclera);
  px(ctx, x + 1, y + 1, 3, 3, '#1a1420');
  px(ctx, x + 11, y + 1, 3, 3, '#1a1420');
  px(ctx, x + 1, y + 1, 1, 1, '#ffffff');
  px(ctx, x + 11, y + 1, 1, 1, '#ffffff');
}

function cape(ctx, pal, t, x, y, w, h) {
  const sway = Math.sin(t * 6) * 1.8;
  px(ctx, x + sway, y, w, h, pal.cape);
  px(ctx, x - 2 + sway, y + h - 14, w - 3, 14, shade(pal.cape, -22));
}

function isNightKnight(pal) {
  return pal.primary === '#1e3048' || pal.primary === '#24344c' || pal.primary === '#1a2c48';
}

function drawHornedKnight(ctx, pal, bob, slash, t) {
  const night = isNightKnight(pal);
  const mane = night ? '#8aa0b8' : '#c48a28';
  const cream = night ? '#d7e6f5' : '#fff6d0';
  const helm = night ? '#2a4060' : pal.metal;
  const steel = night ? '#c5d4e8' : pal.metal;
  const horn = night ? '#8aa0b8' : pal.accent;
  const sway = Math.sin(t * 5) * 1.6;
  const ear = Math.sin(t * 7) * 1.1;
  cape(ctx, pal, t, -22, -48, 12, 32);
  px(ctx, -30 + sway, -26, 10, 7, mane);
  px(ctx, -38 + sway, -22, 9, 7, shade(mane, -10));
  px(ctx, -44 + sway, -20, 7, 7, cream);
  legs(ctx, pal, bob, false, 18);
  px(ctx, -12, -8 + bob, 10, 6, shade(pal.secondary, -18));
  px(ctx, 3, -8 - bob, 10, 6, shade(pal.secondary, -18));
  px(ctx, -13, -4 + bob, 4, 3, steel);
  px(ctx, 10, -4 - bob, 4, 3, steel);
  torso(ctx, pal, -46, 26, 26);
  px(ctx, -12, -40, 24, 5, pal.accent);
  px(ctx, -6, -38, 12, 8, steel);
  px(ctx, -3, -35, 6, 5, pal.glow);
  arms(ctx, pal, -42, slash ? 8 : 0);
  px(ctx, -18, -30, 6, 6, steel);
  px(ctx, 12, -30, 6, 6, steel);
  px(ctx, -22, -52, 12, 10, mane);
  px(ctx, 10, -52, 12, 10, mane);
  px(ctx, -18, -50, 36, 8, mane);
  px(ctx, -14, -46, 28, 4, shade(mane, 16));
  px(ctx, -16, -70, 32, 20, helm);
  px(ctx, -24, -70 + ear, 10, 10, mane);
  px(ctx, 14, -70 - ear, 10, 10, mane);
  px(ctx, -22, -68 + ear, 6, 6, cream);
  px(ctx, 16, -68 - ear, 6, 6, cream);
  px(ctx, -14, -58, 28, 8, '#101826');
  eyes(ctx, -11, -57, night ? '#d7e6f5' : pal.glow);
  px(ctx, -18, -78, 7, 10, horn);
  px(ctx, 11, -78, 7, 10, horn);
  px(ctx, -24, -88, 7, 12, horn);
  px(ctx, 17, -88, 7, 12, horn);
  px(ctx, -28, -98, 8, 12, shade(horn, 12));
  px(ctx, 20, -98, 8, 12, shade(horn, 12));
  px(ctx, -26, -104, 6, 8, cream);
  px(ctx, 20, -104, 6, 8, cream);
  px(ctx, -46, -58, 28, 44, mane);
  px(ctx, -48, -52, 6, 10, shade(mane, -12));
  px(ctx, -22, -52, 6, 10, shade(mane, -12));
  px(ctx, -44, -22, 10, 8, cream);
  px(ctx, -42, -54, 20, 36, shade(pal.secondary, -16));
  px(ctx, -40, -52, 16, 32, steel);
  px(ctx, -37, -46, 10, 14, pal.accent);
  px(ctx, -36, -44, 3, 3, '#1a1420');
  px(ctx, -31, -44, 3, 3, '#1a1420');
  px(ctx, -34, -40, 4, 4, cream);
  px(ctx, -38, -36, 4, 3, mane);
  px(ctx, -30, -36, 4, 3, mane);
  if (slash) {
    px(ctx, 16, -42, 34, 6, shade(steel, -20));
    px(ctx, 16, -44, 34, 4, steel);
    px(ctx, 48, -50, 8, 16, pal.glow);
    px(ctx, 52, -46, 4, 8, cream);
  } else {
    px(ctx, 12, -30, 10, 6, steel);
    px(ctx, 20, -68, 6, 46, shade(steel, -22));
    px(ctx, 21, -66, 4, 42, steel);
    px(ctx, 23, -60, 2, 16, '#ffffff');
    px(ctx, 17, -24, 12, 5, pal.accent);
    px(ctx, 21, -74, 5, 8, pal.glow);
    px(ctx, 22, -18, 4, 4, cream);
  }
  px(ctx, -8, -28, 16, 6, mane);
  px(ctx, -4, -26, 8, 4, pal.accent);
  px(ctx, -22, -50, 8, 8, mane);
  px(ctx, -20, -48, 4, 4, pal.accent);
}

function drawEmberPaladin(ctx, pal, bob, slash, t) {
  const bellows = Math.sin(t * 8) * 1.6;
  const smoke = Math.sin(t * 3) * 1.4;
  cape(ctx, pal, t * 0.9, -30, -52, 14, 36);
  px(ctx, -40, -68, 14, 20, '#2a1008');
  px(ctx, -38, -64, 10, 4, pal.secondary);
  px(ctx, -38, -60 + bellows, 10, 4, pal.glow);
  px(ctx, -38, -54 - bellows, 10, 4, pal.accent);
  px(ctx, -36, -74, 10, 8, pal.secondary);
  px(ctx, -34, -80, 8, 6, pal.glow);
  px(ctx, -33, -84, 6, 4, '#fff1c2');
  px(ctx, -38, -86, 12, 3, pal.metal);
  px(ctx, -36, -90 + smoke, 5, 4, shade(pal.secondary, 18));
  px(ctx, -34, -94 - smoke, 4, 3, shade(pal.glow, -16));
  legs(ctx, pal, bob, true, 18);
  px(ctx, -14, -8 + bob, 12, 6, shade(pal.secondary, -20));
  px(ctx, 3, -8 - bob, 12, 6, shade(pal.secondary, -20));
  torso(ctx, pal, -48, 30, 30);
  px(ctx, -10, -44, 20, 18, '#2a1008');
  px(ctx, -8, -42, 16, 14, pal.glow);
  px(ctx, -5, -38, 10, 8, '#fff1c2');
  px(ctx, -7, -40, 14, 2, '#2a1008');
  px(ctx, -7, -36, 14, 2, '#2a1008');
  px(ctx, -7, -32, 14, 2, '#2a1008');
  arms(ctx, pal, -44, slash ? 6 : 0);
  px(ctx, -24, -54, 14, 14, pal.metal);
  px(ctx, 10, -54, 14, 14, pal.metal);
  px(ctx, -14, -70, 28, 18, pal.metal);
  px(ctx, -12, -60, 24, 8, '#1a1420');
  eyes(ctx, -10, -59, '#fff1c2');
  px(ctx, -8, -78, 16, 8, pal.accent);
  px(ctx, -4, -82, 8, 5, pal.glow);
  if (slash) {
    px(ctx, 14, -38, 30, 8, '#3a1810');
    px(ctx, 16, -40, 26, 6, pal.secondary);
    px(ctx, 40, -56, 22, 26, pal.metal);
    px(ctx, 44, -52, 14, 16, pal.glow);
    px(ctx, 48, -48, 6, 8, '#fff1c2');
  } else {
    px(ctx, 12, -30, 10, 6, pal.metal);
    px(ctx, 20, -62, 8, 50, '#3a1810');
    px(ctx, 21, -60, 6, 46, pal.secondary);
    px(ctx, 8, -88, 34, 26, '#2a1008');
    px(ctx, 10, -86, 30, 22, pal.metal);
    px(ctx, 14, -82, 22, 14, pal.glow);
    px(ctx, 18, -78, 12, 8, '#fff1c2');
    px(ctx, 22, -90, 8, 4, pal.metal);
  }
  px(ctx, -18, -28, 8, 10, pal.secondary);
  px(ctx, -16, -26, 4, 6, pal.glow);
  px(ctx, 10, -28, 8, 10, pal.secondary);
  px(ctx, 12, -26, 4, 6, pal.glow);
  px(ctx, -2, -36, 4, 6, pal.metal);
  px(ctx, 0, -34, 2, 2, pal.glow);
}

function drawFrostLancer(ctx, pal, bob, slash, t) {
  const mythic = pal.primary === '#f4fdff' && pal.secondary === '#2b6d8a';
  const hood = mythic ? '#2b6d8a' : pal.primary === '#6a96bc' ? '#3a5878' : pal.primary;
  const fur = mythic ? '#3d86a8' : pal.primary === '#c4b06a' ? '#d8c48a' : shade(pal.primary, 18);
  const breath = Math.sin(t * 4) * 1.4;
  cape(ctx, pal, t, -22, -46, 12, 30);
  legs(ctx, pal, bob, false, 18);
  px(ctx, -13, -10 + bob, 11, 8, fur);
  px(ctx, 3, -10 - bob, 11, 8, fur);
  px(ctx, -14, -4 + bob, 5, 3, '#d7f6ff');
  px(ctx, 10, -4 - bob, 5, 3, '#d7f6ff');
  torso(ctx, pal, -44, 24, 26);
  px(ctx, -10, -34, 20, 4, pal.accent);
  px(ctx, -8, -28, 16, 6, fur);
  arms(ctx, pal, -40, slash ? 10 : 2);
  px(ctx, -20, -52, 12, 12, fur);
  px(ctx, 8, -52, 12, 12, fur);
  px(ctx, -16, -48, 32, 8, fur);
  px(ctx, -16, -72, 32, 18, hood);
  px(ctx, -22, -70, 10, 16, fur);
  px(ctx, 12, -70, 10, 16, fur);
  px(ctx, -14, -80, 28, 10, shade(hood, 12));
  px(ctx, -10, -56, 20, 14, pal.skin);
  eyes(ctx, -8, -53, '#1a1420');
  px(ctx, 5, -46 + breath, 7, 3, '#d7f6ff');
  px(ctx, 10, -45 + breath, 4, 2, '#ffffff');
  px(ctx, -16, -92, 6, 16, '#d7f6ff');
  px(ctx, -22, -104, 6, 14, '#ffffff');
  px(ctx, -26, -112, 5, 10, pal.glow);
  px(ctx, -18, -106, 4, 8, '#9ad8ee');
  px(ctx, 10, -92, 6, 16, '#d7f6ff');
  px(ctx, 16, -104, 6, 14, '#ffffff');
  px(ctx, 21, -112, 5, 10, pal.glow);
  px(ctx, 14, -106, 4, 8, '#9ad8ee');
  px(ctx, -4, -90, 8, 12, '#9ad8ee');
  px(ctx, -2, -98, 4, 8, '#ffffff');
  if (slash) {
    px(ctx, 12, -38, 52, 5, shade(pal.metal, -20));
    px(ctx, 14, -37, 46, 3, pal.metal);
    px(ctx, 58, -41, 10, 8, pal.glow);
    px(ctx, 66, -39, 8, 4, '#ffffff');
    px(ctx, 74, -38, 6, 2, '#d7f6ff');
  } else {
    px(ctx, 14, -40, 44, 6, shade(pal.metal, -24));
    px(ctx, 16, -39, 38, 4, pal.metal);
    px(ctx, 52, -43, 10, 9, pal.glow);
    px(ctx, 60, -41, 8, 5, '#ffffff');
    px(ctx, 68, -40, 6, 3, '#d7f6ff');
    px(ctx, 18, -36, 6, 3, pal.accent);
    px(ctx, 12, -32, 4, 8, pal.glow);
  }
  px(ctx, -10, -58, 20, 3, '#d7f6ff');
  px(ctx, -8, -8 + bob, 6, 3, '#ffffff');
  px(ctx, 4, -8 - bob, 6, 3, '#ffffff');
  px(ctx, 34, -42, 6, 6, pal.glow);
  px(ctx, 36, -40, 2, 2, '#ffffff');
}

function drawStormArcher(ctx, pal, bob, slash, t) {
  const spark = Math.sin(t * 10) * 1.2;
  cape(ctx, pal, t * 1.15, -22, -46, 12, 30);
  px(ctx, -28, -60, 10, 24, pal.secondary);
  px(ctx, -26, -72, 3, 14, pal.accent);
  px(ctx, -22, -74, 3, 16, pal.glow);
  px(ctx, -18, -70, 3, 12, pal.metal);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  px(ctx, -8, -34, 16, 4, pal.accent);
  arms(ctx, pal, -40, slash ? 8 : 0);
  px(ctx, -16, -64, 8, 12, pal.accent);
  px(ctx, -14, -66, 28, 16, pal.primary);
  px(ctx, -12, -74, 24, 10, pal.secondary);
  px(ctx, -10, -84, 7, 12, pal.accent);
  px(ctx, -6, -92, 6, 10, pal.glow);
  px(ctx, 1, -88, 6, 10, pal.metal);
  px(ctx, 6, -82, 4, 8, pal.accent);
  px(ctx, -10, -56, 20, 14, pal.skin);
  eyes(ctx, -8, -53, '#1a1420');
  for (let i = 0; i <= 32; i++) {
    const y = -74 + i * 2;
    const u = (i - 16) / 16;
    const x = 18 + Math.round((1 - u * u) * 12);
    px(ctx, x, y, 6, 3, '#1a1840');
    px(ctx, x + 1, y, 4, 2, i % 4 === 0 ? pal.glow : pal.metal);
  }
  px(ctx, 19, -72, 2, 64, '#ffffff');
  px(ctx, 18, -76, 4, 4, pal.accent);
  px(ctx, 18, -12, 4, 4, pal.accent);
  px(ctx, 20, -42, 10, 8, pal.metal);
  px(ctx, 22, -40, 6, 4, pal.skin);
  px(ctx, 28, -48 + spark, 3, 8, pal.glow);
  px(ctx, 30, -44 + spark, 2, 4, '#ffffff');
  px(ctx, -24, -58, 6, 4, pal.accent);
  px(ctx, -22, -56, 2, 2, pal.glow);
  if (slash) {
    px(ctx, 20, -40, 22, 3, pal.glow);
    px(ctx, 40, -42, 8, 6, pal.accent);
    px(ctx, 46, -40, 6, 3, '#ffffff');
  }
}

function drawShadowRogue(ctx, pal, bob, slash, t) {
  const scarf = Math.sin(t * 7) * 1.5;
  cape(ctx, pal, t * 1.2, -20, -44, 11, 28);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -42, 22, 24);
  px(ctx, -8, -32, 16, 4, pal.accent);
  arms(ctx, pal, -38, slash ? 8 : 0);
  px(ctx, -16, -68, 32, 22, pal.primary);
  px(ctx, -20, -62, 8, 16, pal.secondary);
  px(ctx, 12, -62, 8, 16, pal.secondary);
  px(ctx, -12, -76, 24, 12, shade(pal.primary, -10));
  px(ctx, -4, -84, 8, 10, pal.primary);
  px(ctx, -2, -90, 5, 8, pal.accent);
  px(ctx, -10, -54, 20, 14, pal.skin);
  eyes(ctx, -8, -52, '#1a1420');
  px(ctx, -14, -42, 28, 6, pal.cape);
  px(ctx, 10 + scarf, -40, 12, 5, shade(pal.cape, 16));
  px(ctx, 18 + scarf, -38, 8, 4, pal.accent);
  px(ctx, -3, -44, 6, 2, '#1a1420');
  px(ctx, -12, -40, 4, 4, pal.accent);
  if (slash) {
    px(ctx, 14, -36, 18, 4, pal.metal);
    px(ctx, 30, -40, 6, 12, pal.glow);
    px(ctx, -28, -34, 16, 4, pal.metal);
    px(ctx, -32, -38, 6, 12, pal.accent);
  } else {
    px(ctx, 12, -28, 5, 16, pal.metal);
    px(ctx, 13, -32, 3, 6, pal.glow);
    px(ctx, -18, -28, 5, 16, pal.metal);
    px(ctx, -17, -32, 3, 6, pal.accent);
  }
  px(ctx, -6, -24, 12, 4, pal.secondary);
}

function drawGroveDruid(ctx, pal, bob, slash, t) {
  const leaf = Math.sin(t * 4) * 1.4;
  cape(ctx, pal, t, -24, -48, 14, 34);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -46, 26, 28);
  px(ctx, -10, -36, 20, 5, pal.accent);
  arms(ctx, pal, -42, slash ? 6 : 0);
  px(ctx, -16, -70, 32, 22, pal.primary);
  px(ctx, -12, -58, 24, 12, pal.skin);
  eyes(ctx, -8, -56, '#1a1420');
  px(ctx, -22, -78, 8, 16, pal.secondary);
  px(ctx, 14, -78, 8, 16, pal.secondary);
  px(ctx, -26, -92, 6, 16, pal.accent);
  px(ctx, 20, -92, 6, 16, pal.accent);
  px(ctx, -20, -100, 5, 10, pal.glow);
  px(ctx, 16, -100, 5, 10, pal.glow);
  px(ctx, -8, -86, 16, 10, pal.secondary);
  px(ctx, -18, -48, 8, 10, pal.glow);
  px(ctx, 12, -46 + leaf, 10, 8, pal.accent);
  if (slash) {
    px(ctx, 14, -40, 28, 5, pal.secondary);
    px(ctx, 40, -48, 10, 16, pal.glow);
  } else {
    px(ctx, 18, -86, 6, 64, pal.secondary);
    px(ctx, 14, -96, 14, 14, pal.glow);
    px(ctx, 17, -102, 8, 8, pal.accent);
    px(ctx, 12, -90, 6, 6, shade(pal.glow, -20));
    px(ctx, 24, -90, 6, 6, shade(pal.glow, 16));
  }
  px(ctx, -20, -24, 8, 10, pal.secondary);
  px(ctx, -18, -22, 4, 6, pal.glow);
  px(ctx, 10, -28, 6, 6, pal.glow);
  px(ctx, 12, -26, 2, 2, pal.accent);
}

function drawIronGolem(ctx, pal, bob, slash, t) {
  const core = 0.7 + Math.sin(t * 5) * 0.3;
  legs(ctx, pal, bob, true, 16);
  px(ctx, -16, -8 + bob, 14, 8, shade(pal.secondary, -10));
  px(ctx, 3, -8 - bob, 14, 8, shade(pal.secondary, -10));
  torso(ctx, pal, -52, 36, 36);
  px(ctx, -8, -44, 16, 14, pal.glow);
  ctx.globalAlpha = core;
  px(ctx, -4, -40, 8, 8, '#ffffff');
  ctx.globalAlpha = 1;
  px(ctx, -30, -52, 16, 20, pal.primary);
  px(ctx, 14, -52, 16, 20, pal.primary);
  px(ctx, -32, -34, 14, 16, pal.secondary);
  px(ctx, 18, -34, 14, 16, pal.secondary);
  px(ctx, -14, -74, 28, 20, pal.metal);
  px(ctx, -10, -66, 8, 6, pal.glow);
  px(ctx, 2, -66, 8, 6, pal.glow);
  px(ctx, -8, -64, 4, 3, '#1a1420');
  px(ctx, 4, -64, 4, 3, '#1a1420');
  px(ctx, -18, -80, 8, 8, pal.accent);
  px(ctx, 10, -80, 8, 8, pal.accent);
  px(ctx, -22, -48, 6, 6, pal.metal);
  px(ctx, 16, -48, 6, 6, pal.metal);
  px(ctx, -28, -36, 6, 6, pal.accent);
  px(ctx, -26, -34, 2, 2, pal.glow);
  if (slash) {
    px(ctx, 18, -40, 22, 14, pal.metal);
    px(ctx, 36, -36, 10, 10, pal.accent);
  }
}

function drawSkyMonk(ctx, pal, bob, slash, t) {
  const ribbon = Math.sin(t * 8) * 2;
  cape(ctx, pal, t * 1.3, -18, -42, 10, 26);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 22, 26);
  px(ctx, -8, -34, 16, 4, pal.accent);
  arms(ctx, pal, -40, slash ? 10 : 0);
  px(ctx, -12, -68, 24, 22, pal.skin);
  px(ctx, -14, -74, 28, 10, pal.primary);
  px(ctx, -8, -80, 16, 8, pal.secondary);
  eyes(ctx, -8, -62, '#1a1420');
  px(ctx, -18, -52, 8, 22, pal.accent);
  px(ctx, 10, -50 + ribbon, 8, 24, pal.glow);
  px(ctx, 16, -28 + ribbon, 12, 5, pal.accent);
  px(ctx, -8, -30, 16, 6, pal.metal);
  px(ctx, -4, -28, 3, 3, pal.accent);
  px(ctx, 1, -28, 3, 3, pal.glow);
  px(ctx, 6, -28, 3, 3, pal.accent);
  px(ctx, -14, -40, 6, 10, pal.secondary);
  px(ctx, 12, -28, 6, 6, pal.accent);
  px(ctx, 14, -26, 2, 2, pal.glow);
  if (slash) {
    px(ctx, 14, -38, 22, 8, pal.glow);
    px(ctx, 32, -44, 10, 14, pal.accent);
  }
}

function drawTideMage(ctx, pal, bob, slash, t) {
  const drip = Math.sin(t * 5) * 1.5;
  cape(ctx, pal, t, -22, -48, 13, 34);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -46, 24, 28);
  arms(ctx, pal, -42, slash ? 6 : 0);
  px(ctx, -12, -68, 24, 20, pal.skin);
  px(ctx, -18, -78, 36, 14, pal.primary);
  px(ctx, -10, -92, 20, 16, pal.secondary);
  px(ctx, -4, -104, 8, 14, pal.glow);
  px(ctx, -2, -110, 4, 8, pal.accent);
  eyes(ctx, -8, -62, '#1a1420');
  px(ctx, 16, -70, 5, 48, pal.metal);
  px(ctx, 12, -78, 14, 12, pal.glow);
  px(ctx, 15, -84, 8, 8, '#ffffff');
  px(ctx, 18, -20 + drip, 4, 8, pal.accent);
  px(ctx, -16, -30, 6, 8, pal.glow);
  px(ctx, -14, -28, 2, 4, '#ffffff');
  if (slash) {
    px(ctx, 18, -40, 18, 8, pal.glow);
    px(ctx, 32, -44, 8, 12, '#ffffff');
  }
}

function drawBoneReaper(ctx, pal, bob, slash, t) {
  const flame = Math.sin(t * 9) * 1.4;
  cape(ctx, pal, t, -24, -50, 14, 36);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -46, 24, 28);
  arms(ctx, pal, -42, slash ? 6 : 0);
  px(ctx, -14, -72, 28, 24, pal.metal);
  px(ctx, -10, -64, 8, 8, '#1a1420');
  px(ctx, 2, -64, 8, 8, '#1a1420');
  px(ctx, -8, -62, 4, 4, pal.glow);
  px(ctx, 4, -62, 4, 4, pal.glow);
  px(ctx, -6, -52, 12, 4, shade(pal.metal, -20));
  px(ctx, -16, -80, 32, 10, pal.secondary);
  px(ctx, -8, -88, 16, 10, pal.primary);
  px(ctx, -22, -40, 8, 12, pal.accent);
  px(ctx, -20, -36 + flame, 4, 6, pal.glow);
  if (slash) {
    px(ctx, 12, -44, 36, 5, pal.metal);
    px(ctx, 42, -58, 8, 28, pal.glow);
    px(ctx, 46, -62, 10, 8, pal.accent);
  } else {
    px(ctx, 16, -86, 5, 64, pal.secondary);
    px(ctx, 14, -92, 28, 8, pal.metal);
    px(ctx, 36, -88, 8, 16, pal.glow);
  }
  px(ctx, 10, -28, 6, 8, pal.accent);
  px(ctx, 12, -26, 2, 4, pal.glow);
}

function drawCrystalGuard(ctx, pal, bob, slash, t) {
  const shine = Math.sin(t * 6) * 1.2;
  cape(ctx, pal, t, -22, -46, 12, 30);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -46, 26, 28);
  px(ctx, -8, -38, 16, 10, pal.glow);
  arms(ctx, pal, -42, slash ? 6 : 0);
  px(ctx, -16, -72, 32, 22, pal.metal);
  px(ctx, -10, -64, 20, 10, pal.skin);
  eyes(ctx, -8, -62, pal.glow);
  px(ctx, -8, -84, 16, 14, pal.glow);
  px(ctx, -4, -92, 8, 10, '#ffffff');
  px(ctx, -22, -78, 8, 12, pal.accent);
  px(ctx, 14, -78, 8, 12, pal.accent);
  px(ctx, -40, -56, 18, 32, pal.metal);
  px(ctx, -36, -52, 10, 24, pal.glow);
  px(ctx, -34, -48 + shine, 6, 8, '#ffffff');
  px(ctx, 12, -30, 6, 6, pal.glow);
  px(ctx, 14, -28, 2, 2, '#ffffff');
  if (slash) {
    px(ctx, 14, -38, 22, 8, pal.glow);
    px(ctx, 32, -44, 10, 14, pal.accent);
  }
}

function drawVenomAssassin(ctx, pal, bob, slash, t) {
  const drip = Math.sin(t * 6) * 1.3;
  cape(ctx, pal, t * 1.1, -20, -44, 11, 28);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -42, 22, 24);
  arms(ctx, pal, -38, slash ? 8 : 0);
  px(ctx, -16, -68, 32, 22, pal.primary);
  px(ctx, -12, -56, 24, 12, pal.skin);
  eyes(ctx, -8, -54, pal.glow);
  px(ctx, -18, -76, 10, 12, pal.secondary);
  px(ctx, 8, -76, 10, 12, pal.secondary);
  px(ctx, -6, -84, 12, 10, pal.glow);
  px(ctx, -4, -90, 8, 8, pal.accent);
  px(ctx, 10, -40, 6, 10, pal.glow);
  px(ctx, 12, -32 + drip, 3, 6, pal.accent);
  px(ctx, -8, -48, 4, 6, pal.accent);
  px(ctx, 4, -48, 4, 6, pal.accent);
  if (slash) {
    px(ctx, 14, -36, 22, 4, pal.metal);
    px(ctx, 34, -42, 6, 14, pal.glow);
    px(ctx, -30, -34, 18, 4, pal.accent);
    px(ctx, -34, -40, 6, 12, pal.glow);
  } else {
    px(ctx, 14, -30, 5, 18, pal.metal);
    px(ctx, 15, -36, 3, 8, pal.glow);
    px(ctx, -20, -30, 5, 18, pal.accent);
    px(ctx, -19, -36, 3, 8, pal.glow);
    px(ctx, 18, -48, 10, 4, pal.secondary);
  }
  px(ctx, -16, -28, 6, 6, pal.glow);
  px(ctx, -14, -26, 2, 2, pal.accent);
}

function drawSolarCleric(ctx, pal, bob, slash, t) {
  const ray = Math.sin(t * 4) * 1.2;
  cape(ctx, pal, t, -22, -46, 12, 32);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -10, -68, 20, 22, pal.skin);
  px(ctx, -26, -76, 52, 10, pal.metal);
  px(ctx, -16, -90, 32, 16, pal.glow);
  px(ctx, -8, -100, 16, 10, pal.accent);
  px(ctx, -3, -108, 6, 10, '#ffffff');
  px(ctx, -28, -72, 8, 6, pal.accent);
  px(ctx, 20, -72, 8, 6, pal.accent);
  eyes(ctx, -7, -60, '#1a1420');
  px(ctx, 16, -64, 5, 42, pal.metal);
  px(ctx, 12, -76, 14, 14, pal.glow);
  px(ctx, 16, -82, 6, 8, '#ffffff');
  px(ctx, -20, -90 + ray, 4, 8, pal.accent);
  px(ctx, 16, -90 - ray, 4, 8, pal.accent);
  px(ctx, -16, -30, 6, 6, pal.glow);
  px(ctx, -14, -28, 2, 2, '#ffffff');
  if (slash) {
    px(ctx, 16, -40, 20, 8, pal.glow);
    px(ctx, 32, -46, 8, 14, '#ffffff');
  }
}

function drawGearTinker(ctx, pal, bob, slash, t) {
  const spin = Math.floor(t * 8) % 4;
  cape(ctx, pal, t, -20, -44, 11, 28);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -12, -68, 24, 22, pal.skin);
  px(ctx, -16, -74, 32, 10, pal.secondary);
  px(ctx, -16, -66, 12, 10, pal.metal);
  px(ctx, 4, -66, 12, 10, pal.metal);
  px(ctx, -14, -64, 8, 6, pal.glow);
  px(ctx, 6, -64, 8, 6, pal.glow);
  px(ctx, -8, -84, 16, 12, pal.primary);
  px(ctx, -28, -54, 14, 20, pal.secondary);
  px(ctx, -26, -50, 10, 12, pal.accent);
  px(ctx, -24, -46, 6, 6, pal.glow);
  px(ctx, 16, -52, 12, 12, pal.metal);
  px(ctx, 18 + (spin % 2), -50, 8, 8, pal.glow);
  px(ctx, 20, -48, 4, 4, pal.accent);
  if (slash) {
    px(ctx, 14, -36, 26, 6, pal.metal);
    px(ctx, 36, -44, 10, 16, pal.accent);
  } else {
    px(ctx, 18, -44, 6, 28, pal.metal);
    px(ctx, 14, -52, 14, 10, pal.accent);
    px(ctx, 16, -56, 10, 6, pal.glow);
  }
  px(ctx, -16, -28, 6, 6, pal.accent);
  px(ctx, -14, -26, 2, 2, pal.glow);
}

function drawWindDancer(ctx, pal, bob, slash, t) {
  const silk = Math.sin(t * 9) * 2.2;
  cape(ctx, pal, t * 1.4, -18, -42, 10, 26);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -42, 20, 24);
  arms(ctx, pal, -38, slash ? 10 : 0);
  px(ctx, -10, -66, 20, 20, pal.skin);
  px(ctx, -14, -74, 28, 12, pal.primary);
  px(ctx, -8, -82, 16, 10, pal.secondary);
  eyes(ctx, -7, -60, '#1a1420');
  px(ctx, -26, -52 + silk, 10, 28, pal.glow);
  px(ctx, 16, -50 - silk, 10, 28, pal.accent);
  px(ctx, -32, -28 + silk, 14, 8, pal.metal);
  px(ctx, 20, -26 - silk, 14, 8, pal.metal);
  px(ctx, -28, -70, 8, 16, pal.glow);
  px(ctx, 18, -68, 8, 16, pal.accent);
  if (slash) {
    px(ctx, 12, -36, 26, 4, pal.glow);
    px(ctx, 34, -42, 10, 12, '#ffffff');
  } else {
    px(ctx, 14, -38, 5, 22, pal.metal);
    px(ctx, -18, -38, 5, 22, pal.metal);
    px(ctx, 12, -42, 10, 6, pal.glow);
    px(ctx, -20, -42, 10, 6, pal.accent);
  }
  px(ctx, -8, -26, 6, 6, pal.glow);
  px(ctx, -6, -24, 2, 2, '#ffffff');
}

function drawMagmaBrute(ctx, pal, bob, slash, t) {
  const crack = Math.sin(t * 4) * 1.1;
  legs(ctx, pal, bob, true, 16);
  px(ctx, -16, -8 + bob, 14, 8, shade(pal.secondary, -12));
  px(ctx, 3, -8 - bob, 14, 8, shade(pal.secondary, -12));
  px(ctx, -18, -4 + bob, 8, 4, pal.glow);
  px(ctx, 11, -4 - bob, 8, 4, pal.glow);
  torso(ctx, pal, -50, 36, 34);
  px(ctx, -8, -42, 16, 14, pal.glow);
  px(ctx, -4, -38, 8, 8, '#fff1c2');
  px(ctx, -32, -50, 18, 20, pal.primary);
  px(ctx, 14, -50, 18, 20, pal.primary);
  px(ctx, -34, -32, 16, 16, pal.secondary);
  px(ctx, 18, -32, 16, 16, pal.secondary);
  px(ctx, -12, -68, 24, 16, pal.primary);
  px(ctx, -26, -84, 10, 20, pal.secondary);
  px(ctx, 16, -84, 10, 20, pal.secondary);
  px(ctx, -30, -94, 7, 12, pal.glow);
  px(ctx, 23, -94, 7, 12, pal.glow);
  px(ctx, -8, -56, 6, 5, '#ffefb0');
  px(ctx, 2, -56, 6, 5, '#ffefb0');
  px(ctx, -6, -55, 2, 3, '#1a1420');
  px(ctx, 4, -55, 2, 3, '#1a1420');
  px(ctx, -6, -40 + crack, 4, 8, '#fff1c2');
  px(ctx, 16, -28, 8, 6, pal.glow);
  px(ctx, 18, -26, 4, 2, '#fff1c2');
  if (slash) {
    px(ctx, 20, -40, 18, 16, pal.glow);
    px(ctx, 34, -36, 10, 12, '#fff1c2');
  }
}

function drawPhantomBard(ctx, pal, bob, slash, t) {
  const note = Math.sin(t * 6) * 2;
  cape(ctx, pal, t, -22, -46, 12, 32);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -11, -68, 22, 20, pal.skin);
  px(ctx, -16, -76, 32, 12, pal.primary);
  px(ctx, -8, -86, 16, 12, pal.secondary);
  px(ctx, 8, -90, 6, 10, pal.accent);
  eyes(ctx, -7, -62, '#1a1420');
  px(ctx, -34, -46, 22, 18, pal.secondary);
  px(ctx, -30, -42, 14, 12, pal.glow);
  px(ctx, -26, -38, 6, 6, pal.accent);
  px(ctx, -12, -40, 28, 4, pal.metal);
  px(ctx, 12, -54 + note, 5, 10, pal.accent);
  px(ctx, 18, -64 - note, 4, 8, pal.glow);
  px(ctx, 8, -88, 4, 12, pal.metal);
  px(ctx, 12, -28, 6, 6, pal.accent);
  px(ctx, 14, -26, 2, 2, pal.glow);
  if (slash) {
    px(ctx, 14, -38, 20, 6, pal.glow);
    px(ctx, 30, -48, 10, 14, pal.accent);
  }
}

function drawVoidWalker(ctx, pal, bob, slash, t) {
  const rift = Math.sin(t * 5) * 1.6;
  cape(ctx, pal, t, -24, -50, 14, 36);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -46, 24, 28);
  arms(ctx, pal, -42, slash ? 6 : 0);
  px(ctx, -14, -72, 28, 24, pal.primary);
  px(ctx, -10, -62, 20, 12, '#120c22');
  px(ctx, -8, -60, 6, 6, pal.glow);
  px(ctx, 2, -60, 6, 6, pal.accent);
  px(ctx, -18, -82, 8, 12, pal.secondary);
  px(ctx, 10, -82, 8, 12, pal.secondary);
  px(ctx, -26, -44 + rift, 10, 14, pal.glow);
  px(ctx, 16, -40 - rift, 10, 14, pal.accent);
  px(ctx, -4, -94, 8, 12, pal.glow);
  px(ctx, -22, -70, 6, 10, pal.accent);
  px(ctx, 16, -68, 6, 10, pal.glow);
  px(ctx, -8, -8, 6, 4, pal.glow);
  px(ctx, 4, -8, 6, 4, pal.accent);
  if (slash) {
    px(ctx, 14, -40, 20, 8, pal.glow);
    px(ctx, 30, -46, 8, 14, pal.accent);
  }
}

function drawBloomAlchemist(ctx, pal, bob, slash, t) {
  const bubble = Math.sin(t * 5) * 1.4;
  cape(ctx, pal, t, -20, -44, 11, 28);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  px(ctx, -10, -34, 20, 10, pal.metal);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -11, -68, 22, 20, pal.skin);
  px(ctx, -16, -76, 32, 12, pal.primary);
  px(ctx, -8, -86, 16, 12, pal.secondary);
  px(ctx, -4, -94, 8, 10, pal.accent);
  px(ctx, 6, -92, 6, 8, pal.glow);
  eyes(ctx, -7, -62, '#1a1420');
  px(ctx, -28, -44, 12, 18, pal.secondary);
  px(ctx, -26, -40, 8, 12, pal.glow);
  px(ctx, -24, -36, 4, 6, pal.accent);
  px(ctx, 16, -46, 10, 16, pal.accent);
  px(ctx, 18, -54 + bubble, 6, 8, pal.glow);
  px(ctx, 20, -58 + bubble, 3, 4, '#ffffff');
  if (slash) {
    px(ctx, 14, -38, 18, 8, pal.glow);
    px(ctx, 30, -50, 10, 14, pal.accent);
  } else {
    px(ctx, 16, -40, 10, 16, pal.metal);
    px(ctx, 18, -48, 6, 10, pal.glow);
    px(ctx, 19, -52, 4, 4, pal.accent);
  }
  px(ctx, -16, -28, 6, 6, pal.glow);
  px(ctx, -14, -26, 2, 2, pal.accent);
}

function drawCrownSovereign(ctx, pal, bob, slash, t) {
  const gem = Math.sin(t * 4) * 1.1;
  cape(ctx, pal, t, -26, -50, 16, 38);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -46, 26, 28);
  px(ctx, -10, -36, 20, 5, pal.accent);
  arms(ctx, pal, -42, slash ? 8 : 0);
  px(ctx, -12, -70, 24, 22, pal.skin);
  px(ctx, -16, -78, 32, 12, pal.primary);
  eyes(ctx, -8, -62, '#1a1420');
  px(ctx, -14, -90, 28, 12, pal.accent);
  px(ctx, -16, -86, 4, 10, pal.metal);
  px(ctx, 12, -86, 4, 10, pal.metal);
  px(ctx, -10, -98, 5, 10, pal.glow);
  px(ctx, -2, -104, 5, 16, pal.accent);
  px(ctx, 6, -98, 5, 10, pal.glow);
  px(ctx, -2, -92 + gem, 4, 4, '#ffffff');
  if (slash) {
    px(ctx, 14, -40, 32, 6, pal.metal);
    px(ctx, 44, -46, 8, 14, pal.glow);
  } else {
    px(ctx, 16, -70, 5, 48, pal.metal);
    px(ctx, 14, -76, 10, 8, pal.accent);
    px(ctx, 18, -24, 8, 4, pal.glow);
  }
  px(ctx, -16, -28, 6, 6, pal.accent);
  px(ctx, -14, -26, 2, 2, pal.glow);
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
  lancer: 28,
  archer: 18,
  golem: 8,
  magma: 12,
  crystal: 16,
  reaper: 18,
  paladin: 22,
  knight: 4,
  rogue: 12,
  king: 16,
  tinker: 10,
  bard: 12,
  dancer: 12,
  void: 10,
  druid: 12,
  monk: 8,
  mage: 12,
  cleric: 12,
  venom: 10,
  alchemist: 10
};

function drawSkinGear(ctx, skin, t, model) {
  if (!skin || !skin.id) return;
  const pal = skin.pal;
  const key = skinKey(skin);
  if (key === 'default') return;
  if (skin.fx === 'spark' || key === 'gilded') {
    px(ctx, -14, -34, 28, 3, pal.accent);
    px(ctx, -8, -28, 16, 3, pal.metal);
    px(ctx, -18, -50, 6, 6, pal.accent);
    px(ctx, 12, -50, 6, 6, pal.metal);
  }
  if (skin.fx === 'smoke') {
    px(ctx, -24, -30, 8, 16, shade(pal.cape || pal.secondary, -8));
    px(ctx, 16, -28, 7, 14, shade(pal.secondary, 10));
    px(ctx, -18, -72, 36, 6, shade(pal.secondary, -6));
  }
  if (skin.fx === 'aurora') {
    const wave = Math.sin(t * 5) * 2;
    px(ctx, -22, -52 + wave, 6, 14, pal.glow);
    px(ctx, 16, -50 - wave, 6, 14, pal.accent);
    px(ctx, -6, -86, 12, 4, pal.glow);
  }
}

function drawUniqueSkinLook(ctx, skin, model) {
  if (!skin || !skin.id) return;
  const pal = skin.pal;
  const key = skinKey(skin);
  if (key === 'default') return;

  if (model === 'knight') {
    if (key === 'gilded') {
      px(ctx, -26, -90, 8, 4, pal.accent);
      px(ctx, 18, -90, 8, 4, pal.glow);
      px(ctx, -46, -40, 8, 16, pal.accent);
      px(ctx, -20, -48, 6, 6, pal.accent);
    }
    if (key === 'night') {
      px(ctx, -38, -56, 12, 26, pal.cape);
      px(ctx, -8, -74, 16, 3, '#8aa0b8');
      px(ctx, -20, -48, 6, 6, '#8aa0b8');
    }
    if (key === 'banner') {
      px(ctx, -48, -78, 8, 28, pal.glow);
      px(ctx, -44, -74, 16, 8, pal.accent);
      px(ctx, -20, -48, 6, 6, pal.glow);
    }
    if (key === 'triumph') {
      px(ctx, -8, -82, 16, 6, '#7a3ad4');
      px(ctx, -10, -90, 20, 6, '#f0d8ff');
      px(ctx, -2, -100, 5, 12, '#ffe9a0');
      px(ctx, -20, -48, 6, 6, '#ffe9a0');
    }
  } else if (model === 'paladin') {
    if (key === 'gilded') { px(ctx, -8, -86, 16, 4, pal.accent); px(ctx, 18, -92, 12, 4, pal.metal); px(ctx, 0, -34, 4, 4, pal.accent); }
    if (key === 'cinder') { px(ctx, -42, -78, 16, 8, pal.secondary); px(ctx, -8, -74, 16, 4, pal.glow); px(ctx, 0, -34, 4, 4, pal.glow); }
    if (key === 'dawn') { px(ctx, -10, -90, 20, 6, pal.glow); px(ctx, 20, -70, 8, 16, pal.accent); px(ctx, 0, -34, 4, 4, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -92, 16, 4, pal.accent); px(ctx, -2, -102, 5, 12, '#ffffff'); px(ctx, 22, -96, 8, 8, pal.glow); px(ctx, 0, -34, 4, 4, '#ffffff'); }
  } else if (model === 'lancer') {
    if (key === 'gilded') { px(ctx, -20, -108, 6, 8, pal.accent); px(ctx, 16, -108, 6, 8, pal.glow); px(ctx, 36, -40, 4, 4, pal.accent); }
    if (key === 'night') { px(ctx, -18, -78, 36, 6, pal.secondary); px(ctx, 20, -36, 10, 4, pal.metal); px(ctx, 36, -40, 4, 4, pal.glow); }
    if (key === 'aurora') { px(ctx, -24, -100, 8, 10, pal.glow); px(ctx, 18, -100, 8, 10, pal.accent); px(ctx, 36, -40, 4, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -16, -72, 32, 18, '#2b6d8a'); px(ctx, -22, -70, 10, 16, '#3d86a8'); px(ctx, 12, -70, 10, 16, '#3d86a8'); px(ctx, -14, -80, 28, 10, '#3d86a8'); px(ctx, -10, -56, 20, 14, pal.skin); eyes(ctx, -8, -53, '#1a1420'); px(ctx, -8, -96, 16, 4, pal.accent); px(ctx, -2, -106, 5, 12, '#ffffff'); px(ctx, 36, -40, 4, 4, pal.glow); }
  } else if (model === 'archer') {
    if (key === 'gilded') { px(ctx, -8, -96, 16, 4, pal.accent); px(ctx, 24, -50, 6, 10, pal.metal); px(ctx, -22, -56, 4, 4, pal.accent); }
    if (key === 'night') { px(ctx, -20, -78, 40, 6, pal.secondary); px(ctx, -28, -64, 8, 16, pal.cape); px(ctx, -22, -56, 4, 4, pal.glow); }
    if (key === 'storm') { px(ctx, -12, -98, 8, 10, pal.glow); px(ctx, 6, -96, 8, 10, pal.accent); px(ctx, -22, -56, 4, 4, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -100, 16, 4, pal.accent); px(ctx, -2, -110, 5, 12, pal.glow); px(ctx, -22, -56, 4, 4, pal.glow); }
  } else if (model === 'rogue') {
    if (key === 'gilded') { px(ctx, -8, -32, 16, 3, pal.accent); px(ctx, 16, -30, 6, 8, pal.metal); px(ctx, -12, -40, 4, 4, pal.accent); }
    if (key === 'obsidian') { px(ctx, -18, -80, 36, 5, pal.secondary); px(ctx, -4, -92, 8, 6, pal.metal); px(ctx, -12, -40, 4, 4, pal.metal); }
    if (key === 'violet') { px(ctx, -14, -86, 28, 4, pal.glow); px(ctx, 12, -42, 10, 4, pal.accent); px(ctx, -12, -40, 4, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -94, 16, 4, pal.accent); px(ctx, -2, -102, 5, 10, pal.glow); px(ctx, -12, -40, 4, 4, pal.accent); }
  } else if (model === 'druid') {
    if (key === 'gilded') { px(ctx, -22, -96, 6, 8, pal.accent); px(ctx, 16, -96, 6, 8, pal.glow); px(ctx, 12, -26, 4, 4, pal.accent); }
    if (key === 'moss') { px(ctx, -18, -80, 36, 6, pal.secondary); px(ctx, 12, -26, 4, 4, pal.glow); }
    if (key === 'bloom') { px(ctx, -10, -104, 8, 8, pal.glow); px(ctx, 4, -104, 8, 8, pal.accent); px(ctx, 12, -26, 4, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -108, 16, 4, pal.accent); px(ctx, -2, -118, 5, 12, pal.glow); px(ctx, 12, -26, 4, 4, pal.accent); }
  } else if (model === 'golem') {
    if (key === 'gilded') { px(ctx, -8, -84, 16, 4, pal.accent); px(ctx, -28, -40, 6, 6, pal.metal); px(ctx, -26, -34, 4, 4, pal.accent); }
    if (key === 'rust') { px(ctx, -26, -46, 10, 8, pal.secondary); px(ctx, 16, -46, 10, 8, pal.secondary); px(ctx, -26, -34, 4, 4, pal.glow); }
    if (key === 'cobalt') { px(ctx, -6, -48, 12, 6, pal.glow); px(ctx, -26, -34, 4, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -90, 16, 4, pal.accent); px(ctx, -2, -100, 5, 12, pal.glow); px(ctx, -26, -34, 4, 4, pal.accent); }
  } else if (model === 'monk') {
    if (key === 'gilded') { px(ctx, -10, -84, 20, 3, pal.accent); px(ctx, 14, -26, 4, 4, pal.accent); }
    if (key === 'night') { px(ctx, -16, -76, 32, 5, pal.secondary); px(ctx, 14, -26, 4, 4, pal.glow); }
    if (key === 'cloud') { px(ctx, -18, -90, 36, 4, pal.glow); px(ctx, 14, -26, 4, 4, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -96, 16, 4, pal.accent); px(ctx, -2, -106, 5, 12, pal.glow); px(ctx, 14, -26, 4, 4, pal.glow); }
  } else if (model === 'mage') {
    if (key === 'gilded') { px(ctx, -6, -112, 12, 4, pal.accent); px(ctx, -14, -28, 4, 4, pal.accent); }
    if (key === 'abyss') { px(ctx, -14, -82, 28, 5, pal.secondary); px(ctx, -14, -28, 4, 4, pal.glow); }
    if (key === 'pearl') { px(ctx, -8, -114, 16, 4, pal.glow); px(ctx, -14, -28, 4, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -118, 16, 4, pal.accent); px(ctx, -2, -128, 5, 12, pal.glow); px(ctx, -14, -28, 4, 4, pal.accent); }
  } else if (model === 'reaper') {
    if (key === 'gilded') { px(ctx, 20, -94, 16, 4, pal.accent); px(ctx, 12, -26, 4, 4, pal.accent); }
    if (key === 'night') { px(ctx, -16, -84, 32, 5, pal.secondary); px(ctx, 12, -26, 4, 4, pal.glow); }
    if (key === 'wisp') { px(ctx, -8, -94, 16, 4, pal.glow); px(ctx, 12, -26, 4, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -98, 16, 4, pal.accent); px(ctx, -2, -108, 5, 12, pal.glow); px(ctx, 12, -26, 4, 4, pal.accent); }
  } else if (model === 'crystal') {
    if (key === 'gilded') { px(ctx, -8, -96, 16, 4, pal.accent); px(ctx, 14, -28, 4, 4, pal.accent); }
    if (key === 'obsidian') { px(ctx, -14, -78, 28, 5, pal.secondary); px(ctx, 14, -28, 4, 4, pal.glow); }
    if (key === 'prism') { px(ctx, -10, -100, 8, 8, pal.glow); px(ctx, 4, -100, 8, 8, pal.accent); px(ctx, 14, -28, 4, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -104, 16, 4, pal.accent); px(ctx, -2, -114, 5, 12, pal.glow); px(ctx, 14, -28, 4, 4, pal.accent); }
  } else if (model === 'venom') {
    if (key === 'gilded') { px(ctx, -6, -92, 12, 4, pal.accent); px(ctx, -14, -26, 4, 4, pal.accent); }
    if (key === 'night') { px(ctx, -18, -78, 36, 5, pal.secondary); px(ctx, -14, -26, 4, 4, pal.glow); }
    if (key === 'bloom') { px(ctx, -8, -96, 16, 4, pal.glow); px(ctx, -14, -26, 4, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -100, 16, 4, pal.accent); px(ctx, -2, -110, 5, 12, pal.glow); px(ctx, -14, -26, 4, 4, pal.accent); }
  } else if (model === 'cleric') {
    if (key === 'gilded') { px(ctx, -8, -104, 16, 4, pal.accent); px(ctx, -14, -28, 4, 4, pal.accent); }
    if (key === 'dusk') { px(ctx, -20, -80, 40, 5, pal.secondary); px(ctx, -14, -28, 4, 4, pal.glow); }
    if (key === 'dawn') { px(ctx, -10, -108, 20, 4, pal.glow); px(ctx, -14, -28, 4, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -112, 16, 4, pal.accent); px(ctx, -2, -122, 5, 12, '#ffffff'); px(ctx, -14, -28, 4, 4, pal.accent); }
  } else if (model === 'tinker') {
    if (key === 'gilded') { px(ctx, -8, -86, 16, 4, pal.accent); px(ctx, -14, -26, 4, 4, pal.accent); }
    if (key === 'oil') { px(ctx, -16, -76, 32, 5, pal.secondary); px(ctx, -14, -26, 4, 4, pal.glow); }
    if (key === 'neon') { px(ctx, -10, -90, 20, 4, pal.glow); px(ctx, 16, -52, 6, 8, pal.accent); px(ctx, -14, -26, 4, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -96, 16, 4, pal.accent); px(ctx, -2, -106, 5, 12, pal.glow); px(ctx, -14, -26, 4, 4, pal.accent); }
  } else if (model === 'dancer') {
    if (key === 'gilded') { px(ctx, -8, -86, 16, 3, pal.accent); px(ctx, -6, -24, 4, 4, pal.accent); }
    if (key === 'night') { px(ctx, -16, -76, 32, 5, pal.secondary); px(ctx, -6, -24, 4, 4, pal.glow); }
    if (key === 'breeze') { px(ctx, -22, -54, 8, 16, pal.glow); px(ctx, 14, -54, 8, 16, pal.accent); px(ctx, -6, -24, 4, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -96, 16, 4, pal.accent); px(ctx, -2, -106, 5, 12, pal.glow); px(ctx, -6, -24, 4, 4, pal.accent); }
  } else if (model === 'magma') {
    if (key === 'gilded') { px(ctx, -8, -72, 16, 4, pal.accent); px(ctx, 18, -26, 4, 4, pal.accent); }
    if (key === 'obsidian') { px(ctx, -14, -70, 28, 5, pal.secondary); px(ctx, 18, -26, 4, 4, pal.glow); }
    if (key === 'flare') { px(ctx, -28, -96, 8, 10, pal.glow); px(ctx, 20, -96, 8, 10, pal.accent); px(ctx, 18, -26, 4, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -100, 16, 4, pal.accent); px(ctx, -2, -110, 5, 12, pal.glow); px(ctx, 18, -26, 4, 4, pal.accent); }
  } else if (model === 'bard') {
    if (key === 'gilded') { px(ctx, -6, -94, 12, 4, pal.accent); px(ctx, 14, -26, 4, 4, pal.accent); }
    if (key === 'night') { px(ctx, -16, -80, 32, 5, pal.secondary); px(ctx, 14, -26, 4, 4, pal.glow); }
    if (key === 'encore') { px(ctx, 12, -96, 8, 8, pal.glow); px(ctx, 14, -26, 4, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -100, 16, 4, pal.accent); px(ctx, -2, -110, 5, 12, pal.glow); px(ctx, 14, -26, 4, 4, pal.accent); }
  } else if (model === 'void') {
    if (key === 'gilded') { px(ctx, -6, -94, 12, 4, pal.accent); px(ctx, -6, -8, 4, 4, pal.accent); }
    if (key === 'night') { px(ctx, -16, -80, 32, 5, pal.secondary); px(ctx, -6, -8, 4, 4, pal.glow); }
    if (key === 'rift') { px(ctx, -24, -48, 8, 12, pal.glow); px(ctx, 16, -48, 8, 12, pal.accent); px(ctx, -6, -8, 4, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -100, 16, 4, pal.accent); px(ctx, -2, -110, 5, 12, pal.glow); px(ctx, -6, -8, 4, 4, pal.accent); }
  } else if (model === 'alchemist') {
    if (key === 'gilded') { px(ctx, -6, -98, 12, 4, pal.accent); px(ctx, -14, -26, 4, 4, pal.accent); }
    if (key === 'night') { px(ctx, -16, -80, 32, 5, pal.secondary); px(ctx, -14, -26, 4, 4, pal.glow); }
    if (key === 'petal') { px(ctx, -10, -100, 8, 8, pal.glow); px(ctx, 4, -100, 8, 8, pal.accent); px(ctx, -14, -26, 4, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -104, 16, 4, pal.accent); px(ctx, -2, -114, 5, 12, pal.glow); px(ctx, -14, -26, 4, 4, pal.accent); }
  } else if (model === 'king') {
    if (key === 'gilded') { px(ctx, -8, -108, 16, 4, pal.accent); px(ctx, -14, -26, 4, 4, pal.accent); }
    if (key === 'exile') {
      px(ctx, -18, -78, 36, 10, '#2c2644');
      px(ctx, -14, -88, 8, 12, '#3a3458');
      px(ctx, 6, -88, 8, 12, '#3a3458');
      px(ctx, -14, -26, 4, 4, '#3a3458');
    }
    if (key === 'aurora') { px(ctx, -12, -108, 24, 4, pal.glow); px(ctx, -14, -26, 4, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -10, -112, 20, 4, pal.accent); px(ctx, -2, -122, 5, 12, '#ffffff'); px(ctx, -14, -26, 4, 4, pal.accent); }
  }

  if (skin.fx === 'spark' || key === 'gilded') {
    px(ctx, -20, -54, 8, 8, pal.metal);
    px(ctx, 12, -54, 8, 8, pal.accent);
    px(ctx, 18, -28, 8, 4, pal.accent);
  }
  if (skin.fx === 'smoke') {
    px(ctx, -28, -48, 10, 22, shade(pal.cape || pal.secondary, -10));
    px(ctx, -16, -78, 32, 8, shade(pal.secondary, -8));
  }
  if (skin.fx === 'aurora') {
    px(ctx, -26, -64, 6, 16, pal.glow);
    px(ctx, 20, -62, 6, 16, pal.accent);
    px(ctx, -4, -92, 8, 8, pal.glow);
  }
  if (skin.fx === 'crown') {
    px(ctx, -12, -96, 24, 4, pal.accent);
    px(ctx, -14, -102, 4, 8, pal.metal);
    px(ctx, 10, -102, 4, 8, pal.metal);
    px(ctx, -2, -110, 5, 12, pal.glow);
  }
}

function drawFighterModel(ctx, fighter, time, scale) {
  const ch = charById(fighter.charId);
  const skin = skinById(fighter.charId, fighter.skinId);
  const pal = skin.pal;
  const bob = fighter.pose === 'run' ? Math.sin(fighter.anim * 14) * 2 : Math.sin(time * 3) * 0.6;
  const slash = fighter.slashT > 0 || fighter.pose === 'attack' || fighter.pose === 'skill';
  ctx.save();
  ctx.translate(fighter.x, fighter.y);
  ctx.scale((fighter.facing || 1) * (scale || 1), scale || 1);
  if (fighter.invuln > 0 && Math.floor(time * 16) % 2 === 0) ctx.globalAlpha = 0.72;
  if (fighter.stealth > 0) ctx.globalAlpha = 0.38;
  drawShadow(ctx, ch.model === 'golem' || ch.model === 'magma' || ch.model === 'paladin' ? 22 : 18);
  drawFx(ctx, skin, time);
  const drawer = DRAWERS[ch.model] || DRAWERS.knight;
  drawer(ctx, pal, bob, slash, time);
  drawSkinGear(ctx, skin, time, ch.model);
  drawUniqueSkinLook(ctx, skin, ch.model);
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
  const usedShift = tall ? Math.min(shift, wide ? 28 : 16) : Math.round(Math.min(shift, wide ? 14 : 8) * 0.5);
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

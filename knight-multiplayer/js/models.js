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
  px(ctx, x, y, 4, 4, sclera);
  px(ctx, x + 10, y, 4, 4, sclera);
  px(ctx, x + 1, y + 1, 2, 2, '#1a1420');
  px(ctx, x + 11, y + 1, 2, 2, '#1a1420');
  px(ctx, x + 1, y + 1, 1, 1, '#ffffff');
  px(ctx, x + 11, y + 1, 1, 1, '#ffffff');
}

function cape(ctx, pal, t, x, y, w, h) {
  const sway = Math.sin(t * 6) * 1.8;
  px(ctx, x + sway, y, w, h, pal.cape);
  px(ctx, x - 2 + sway, y + h - 16, w - 3, 16, shade(pal.cape, -22));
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
  const tail = Math.sin(t * 5) * 1.4;
  cape(ctx, pal, t, -26, -50, 12, 34);
  px(ctx, -30 + tail, -28, 8, 6, mane);
  px(ctx, -36 + tail, -24, 8, 5, shade(mane, -12));
  px(ctx, -40 + tail, -22, 6, 6, cream);
  legs(ctx, pal, bob, false, 18);
  px(ctx, -12, -8 + bob, 10, 6, night ? '#2a4060' : shade(pal.secondary, -24));
  px(ctx, 3, -8 - bob, 10, 6, night ? '#2a4060' : shade(pal.secondary, -24));
  torso(ctx, pal, -46, 26, 26);
  px(ctx, -11, -38, 22, 5, pal.accent);
  px(ctx, -4, -36, 8, 4, pal.glow);
  px(ctx, -7, -32, 14, 10, steel);
  px(ctx, -3, -29, 6, 5, pal.glow);
  arms(ctx, pal, -42, slash ? 8 : 0);
  px(ctx, -22, -50, 12, 10, mane);
  px(ctx, 10, -50, 12, 10, mane);
  px(ctx, -18, -48, 36, 8, mane);
  px(ctx, -16, -70, 32, 20, helm);
  px(ctx, -22, -68, 8, 8, mane);
  px(ctx, 14, -68, 8, 8, mane);
  px(ctx, -20, -66, 4, 4, cream);
  px(ctx, 16, -66, 4, 4, cream);
  px(ctx, -14, -58, 28, 8, '#101826');
  eyes(ctx, -11, -57, night ? '#d7e6f5' : pal.glow);
  px(ctx, -8, -76, 16, 5, horn);
  px(ctx, -20, -78, 7, 10, horn);
  px(ctx, 13, -78, 7, 10, horn);
  px(ctx, -26, -92, 7, 14, horn);
  px(ctx, 19, -92, 7, 14, horn);
  px(ctx, -30, -108, 7, 16, shade(horn, 16));
  px(ctx, 23, -108, 7, 16, shade(horn, 16));
  px(ctx, -28, -120, 6, 12, pal.glow);
  px(ctx, 22, -120, 6, 12, pal.glow);
  px(ctx, -24, -130, 5, 10, cream);
  px(ctx, 19, -130, 5, 10, cream);
  px(ctx, -42, -54, 20, 38, shade(pal.secondary, -18));
  px(ctx, -40, -52, 16, 34, steel);
  px(ctx, -37, -46, 10, 18, pal.accent);
  px(ctx, -34, -42, 5, 8, pal.glow);
  if (slash) {
    px(ctx, 16, -42, 34, 7, shade(steel, -24));
    px(ctx, 16, -44, 34, 4, steel);
    px(ctx, 48, -50, 8, 16, pal.glow);
  } else {
    px(ctx, 30, -70, 6, 50, shade(steel, -22));
    px(ctx, 31, -68, 4, 46, steel);
    px(ctx, 33, -62, 2, 18, '#ffffff');
    px(ctx, 28, -22, 12, 5, pal.accent);
    px(ctx, 32, -76, 5, 7, pal.glow);
  }
}

function drawEmberPaladin(ctx, pal, bob, slash, t) {
  const bellows = Math.sin(t * 8) * 1.6;
  const smoke = Math.sin(t * 3) * 1.2;
  cape(ctx, pal, t * 0.9, -32, -52, 14, 38);
  px(ctx, -42, -80, 16, 30, '#2a1008');
  px(ctx, -40, -76, 12, 4, pal.secondary);
  px(ctx, -40, -70 + bellows, 12, 4, pal.glow);
  px(ctx, -40, -64 - bellows, 12, 4, pal.accent);
  px(ctx, -38, -96, 10, 18, '#2a1008');
  px(ctx, -37, -94, 8, 16, pal.secondary);
  px(ctx, -36, -104, 6, 10, pal.glow);
  px(ctx, -35, -110, 4, 6, '#fff1c2');
  px(ctx, -40, -112, 12, 4, pal.metal);
  px(ctx, -38, -120 + smoke, 6, 6, shade(pal.secondary, 18));
  px(ctx, -34, -126 - smoke, 5, 5, shade(pal.glow, -20));
  legs(ctx, pal, bob, true, 18);
  px(ctx, -14, -8 + bob, 12, 6, shade(pal.secondary, -20));
  px(ctx, 3, -8 - bob, 12, 6, shade(pal.secondary, -20));
  torso(ctx, pal, -48, 30, 30);
  px(ctx, -9, -42, 18, 16, '#2a1008');
  px(ctx, -7, -40, 14, 12, pal.glow);
  px(ctx, -4, -36, 8, 6, '#fff1c2');
  px(ctx, -8, -28, 16, 3, pal.metal);
  arms(ctx, pal, -44, slash ? 6 : 0);
  px(ctx, -22, -52, 12, 12, pal.metal);
  px(ctx, 10, -52, 12, 12, pal.metal);
  px(ctx, -14, -70, 28, 18, pal.metal);
  px(ctx, -12, -60, 24, 8, '#1a1420');
  eyes(ctx, -10, -59, '#fff1c2');
  px(ctx, -6, -76, 12, 6, pal.accent);
  if (slash) {
    px(ctx, 14, -38, 30, 8, '#3a1810');
    px(ctx, 16, -40, 26, 6, pal.secondary);
    px(ctx, 40, -54, 20, 24, pal.metal);
    px(ctx, 44, -50, 12, 14, pal.glow);
  } else {
    px(ctx, 20, -60, 7, 48, '#3a1810');
    px(ctx, 21, -58, 5, 44, pal.secondary);
    px(ctx, 10, -86, 30, 24, '#2a1008');
    px(ctx, 12, -84, 26, 20, pal.metal);
    px(ctx, 16, -80, 18, 12, pal.glow);
    px(ctx, 20, -76, 10, 6, '#fff1c2');
    px(ctx, 14, -82, 4, 4, pal.accent);
    px(ctx, 32, -82, 4, 4, pal.accent);
  }
}

function drawFrostLancer(ctx, pal, bob, slash, t) {
  const hood = pal.primary === '#6a96bc' || pal.primary === '#7af0d0' || pal.primary === '#f4fdff' ? shade(pal.primary, -28) : '#2f6f90';
  const fur = pal.primary === '#6a96bc' ? '#8ab0cc' : pal.primary === '#c4b06a' ? '#d8c48a' : '#4f8eae';
  const breath = Math.sin(t * 4) * 1.2;
  cape(ctx, pal, t, -24, -46, 12, 32);
  legs(ctx, pal, bob, false, 18);
  px(ctx, -13, -10 + bob, 11, 8, fur);
  px(ctx, 3, -10 - bob, 11, 8, fur);
  torso(ctx, pal, -44, 24, 26);
  px(ctx, -10, -34, 20, 4, pal.accent);
  arms(ctx, pal, -40, slash ? 10 : 2);
  px(ctx, -20, -50, 10, 12, fur);
  px(ctx, 10, -50, 10, 12, fur);
  px(ctx, -16, -46, 32, 6, fur);
  px(ctx, -16, -72, 32, 18, hood);
  px(ctx, -20, -68, 8, 16, fur);
  px(ctx, 12, -68, 8, 16, fur);
  px(ctx, -14, -78, 28, 8, shade(hood, 12));
  px(ctx, -10, -56, 20, 14, pal.skin);
  eyes(ctx, -8, -53, '#1a1420');
  px(ctx, 4, -46 + breath, 6, 2, '#d7f6ff');
  px(ctx, -18, -90, 6, 16, '#d7f6ff');
  px(ctx, -24, -102, 6, 14, '#ffffff');
  px(ctx, -20, -110, 5, 10, pal.glow);
  px(ctx, 12, -90, 6, 16, '#d7f6ff');
  px(ctx, 18, -102, 6, 14, '#ffffff');
  px(ctx, 15, -110, 5, 10, pal.glow);
  px(ctx, -4, -88, 8, 12, '#9ad8ee');
  px(ctx, -2, -96, 4, 8, '#ffffff');
  px(ctx, -3, -84, 6, 6, pal.glow);
  if (slash) {
    px(ctx, 12, -38, 48, 5, shade(pal.metal, -20));
    px(ctx, 14, -37, 42, 3, pal.metal);
    px(ctx, 54, -40, 10, 7, pal.glow);
    px(ctx, 62, -38, 8, 3, '#ffffff');
    px(ctx, 70, -37, 6, 2, '#d7f6ff');
  } else {
    px(ctx, 14, -40, 40, 6, shade(pal.metal, -24));
    px(ctx, 16, -39, 34, 4, pal.metal);
    px(ctx, 48, -42, 10, 8, pal.glow);
    px(ctx, 56, -40, 8, 4, '#ffffff');
    px(ctx, 64, -39, 6, 2, '#d7f6ff');
    px(ctx, 18, -36, 6, 3, pal.accent);
    px(ctx, 12, -34, 4, 8, pal.glow);
  }
}

function drawStormArcher(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t * 1.15, -24, -46, 12, 32);
  px(ctx, -28, -60, 8, 24, pal.secondary);
  px(ctx, -26, -72, 3, 14, pal.accent);
  px(ctx, -22, -74, 3, 16, pal.glow);
  px(ctx, -18, -70, 3, 12, pal.metal);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  px(ctx, -8, -34, 16, 4, pal.accent);
  arms(ctx, pal, -40, slash ? 8 : 0);
  px(ctx, -18, -64, 8, 14, pal.accent);
  px(ctx, -16, -72, 6, 10, pal.glow);
  px(ctx, -14, -66, 28, 16, pal.primary);
  px(ctx, -12, -74, 24, 10, pal.secondary);
  px(ctx, -8, -82, 6, 10, pal.accent);
  px(ctx, -4, -88, 5, 8, pal.glow);
  px(ctx, 2, -84, 5, 8, pal.metal);
  px(ctx, -10, -56, 20, 14, pal.skin);
  eyes(ctx, -8, -53, '#1a1420');
  px(ctx, -26, -58, 4, 16, pal.accent);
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
  cape(ctx, pal, t * 1.2, -14, -36, 8, 18);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -42, 22, 24);
  px(ctx, -8, -32, 16, 3, pal.accent);
  arms(ctx, pal, -38, slash ? 6 : 0);
  px(ctx, -16, -70, 32, 18, pal.secondary);
  px(ctx, -12, -78, 24, 12, pal.secondary);
  px(ctx, -8, -86, 16, 10, pal.primary);
  px(ctx, -4, -92, 8, 8, pal.secondary);
  px(ctx, -18, -64, 8, 10, pal.primary);
  px(ctx, 10, -64, 8, 10, pal.primary);
  px(ctx, -10, -56, 20, 16, pal.skin);
  px(ctx, -8, -44, 16, 6, pal.skin);
  eyes(ctx, -9, -53, '#1a1420');
  px(ctx, -4, -42, 8, 2, shade(pal.skin, -30));
  px(ctx, 8, -40, 12, 5, pal.cape);
  px(ctx, 16 + scarf, -38, 8, 4, shade(pal.cape, 18));
  px(ctx, -12, -28, 6, 6, pal.secondary);
  px(ctx, 6, -28, 6, 6, pal.secondary);
  px(ctx, -24, -32, 7, 22, shade(pal.metal, -16));
  px(ctx, -23, -30, 5, 18, pal.metal);
  px(ctx, -21, -28, 2, 10, '#ffffff');
  px(ctx, -23, -34, 5, 4, pal.accent);
  px(ctx, -21, -12, 3, 8, '#ffffff');
  px(ctx, 16, -32, 7, 22, shade(pal.metal, -16));
  px(ctx, 17, -30, 5, 18, pal.metal);
  px(ctx, 19, -28, 2, 10, '#ffffff');
  px(ctx, 17, -34, 5, 4, pal.accent);
  px(ctx, 19, -12, 3, 8, '#ffffff');
  if (slash) {
    px(ctx, 20, -28, 16, 4, pal.metal);
    px(ctx, -32, -28, 14, 4, pal.metal);
  }
}

function drawGroveDruid(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -22, -46, 12, 32);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  px(ctx, -10, -36, 20, 6, pal.accent);
  px(ctx, -8, -28, 16, 8, shade(pal.primary, 18));
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -16, -68, 32, 16, pal.secondary);
  px(ctx, -12, -76, 24, 10, pal.primary);
  px(ctx, -20, -98, 6, 24, pal.accent);
  px(ctx, 14, -98, 6, 24, pal.accent);
  px(ctx, -24, -110, 6, 14, pal.glow);
  px(ctx, 18, -110, 6, 14, pal.glow);
  px(ctx, -4, -106, 8, 30, pal.glow);
  px(ctx, -2, -114, 4, 10, pal.accent);
  px(ctx, -18, -86, 8, 6, pal.accent);
  px(ctx, 10, -86, 8, 6, pal.accent);
  px(ctx, -12, -40, 8, 8, pal.glow);
  px(ctx, -9, -56, 18, 12, pal.skin);
  eyes(ctx, -7, -53, '#1a1420');
  px(ctx, 16, -60, 5, 44, pal.secondary);
  px(ctx, 14, -68, 10, 10, pal.glow);
  px(ctx, 16, -72, 6, 6, pal.accent);
  if (slash) px(ctx, 18, -40, 18, 5, pal.accent);
}

function drawIronGolem(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, true, 16);
  px(ctx, -16, -8 + bob, 14, 8, shade(pal.secondary, -16));
  px(ctx, 3, -8 - bob, 14, 8, shade(pal.secondary, -16));
  torso(ctx, pal, -50, 36, 34);
  px(ctx, -10, -42, 20, 14, pal.metal);
  px(ctx, -6, -38, 12, 8, pal.glow);
  px(ctx, -32, -48, 16, 18, pal.metal);
  px(ctx, 16, -48, 16, 18, pal.metal);
  px(ctx, -34, -32, 14, 14, shade(pal.metal, -12));
  px(ctx, 20, -32, 14, 14, shade(pal.metal, -12));
  px(ctx, -36, -28, 6, 6, pal.accent);
  px(ctx, 30, -28, 6, 6, pal.accent);
  px(ctx, -8, -46, 16, 4, pal.secondary);
  px(ctx, -12, -68, 24, 16, pal.metal);
  px(ctx, -8, -80, 16, 12, pal.secondary);
  px(ctx, -10, -60, 8, 7, pal.glow);
  px(ctx, 2, -60, 8, 7, pal.glow);
  eyes(ctx, -8, -59, '#1a1420');
  if (slash) {
    px(ctx, 18, -36, 18, 14, pal.metal);
    px(ctx, 32, -34, 12, 12, pal.glow);
  }
}

function drawSkyMonk(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t * 1.1, -20, -44, 10, 28);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 22, 26);
  px(ctx, -8, -34, 16, 4, pal.accent);
  px(ctx, -14, -40, 6, 16, pal.glow);
  px(ctx, 8, -40, 6, 16, pal.accent);
  arms(ctx, pal, -40, slash ? 8 : 0);
  px(ctx, -12, -64, 24, 14, pal.skin);
  px(ctx, -10, -72, 20, 10, pal.secondary);
  px(ctx, -18, -80, 36, 4, pal.glow);
  px(ctx, -12, -86, 24, 4, pal.accent);
  px(ctx, -6, -90, 12, 4, pal.glow);
  px(ctx, -16, -42, 8, 10, pal.glow);
  px(ctx, 8, -42, 8, 10, pal.accent);
  eyes(ctx, -6, -59, '#1a1420');
  px(ctx, -8, -48, 16, 3, pal.metal);
  if (slash) px(ctx, 14, -42, 18, 6, pal.glow);
}

function drawTideMage(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -22, -48, 12, 34);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  px(ctx, -8, -32, 16, 6, pal.glow);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -12, -66, 24, 16, pal.primary);
  px(ctx, -10, -80, 20, 16, pal.secondary);
  px(ctx, -8, -98, 16, 20, pal.primary);
  px(ctx, -4, -110, 8, 14, pal.glow);
  px(ctx, -2, -116, 4, 8, '#ffffff');
  px(ctx, -10, -86, 20, 4, pal.glow);
  px(ctx, 8, -70, 6, 8, pal.accent);
  px(ctx, -10, -58, 20, 14, pal.skin);
  eyes(ctx, -8, -55, '#1a1420');
  px(ctx, 16, -72, 5, 50, pal.metal);
  px(ctx, 14, -82, 10, 12, pal.glow);
  px(ctx, 16, -80, 6, 6, '#ffffff');
  if (slash) px(ctx, 20, -50, 12, 8, pal.glow);
}

function drawBoneReaper(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t * 0.8, -24, -50, 14, 36);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -12, -70, 24, 20, '#f4efe4');
  px(ctx, -14, -80, 28, 12, pal.secondary);
  px(ctx, -10, -86, 20, 8, pal.primary);
  px(ctx, -9, -62, 7, 7, '#1a1420');
  px(ctx, 2, -62, 7, 7, '#1a1420');
  px(ctx, -7, -60, 2, 2, pal.glow);
  px(ctx, 4, -60, 2, 2, pal.glow);
  px(ctx, -4, -52, 8, 3, '#1a1420');
  px(ctx, 18, -80, 6, 58, pal.metal);
  px(ctx, 20, -90, 24, 8, pal.glow);
  px(ctx, 38, -86, 8, 6, pal.accent);
  px(ctx, 42, -80, 4, 8, pal.glow);
  px(ctx, -16, -78, 6, 10, pal.glow);
  px(ctx, 10, -78, 6, 10, pal.glow);
  if (slash) px(ctx, 16, -40, 24, 6, pal.glow);
}

function drawCrystalGuard(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -22, -46, 12, 32);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 26, 26);
  px(ctx, -8, -34, 16, 8, pal.glow);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -14, -68, 28, 16, pal.metal);
  px(ctx, -8, -78, 16, 10, pal.glow);
  px(ctx, -4, -86, 8, 10, pal.accent);
  px(ctx, -16, -74, 6, 8, pal.glow);
  px(ctx, 10, -74, 6, 8, pal.accent);
  px(ctx, -12, -58, 24, 10, '#163044');
  px(ctx, -10, -56, 8, 6, '#d8f8ff');
  px(ctx, 2, -56, 8, 6, '#d8f8ff');
  eyes(ctx, -9, -56, '#1a1420');
  px(ctx, -38, -52, 16, 32, pal.secondary);
  px(ctx, -36, -50, 12, 28, pal.metal);
  px(ctx, -33, -44, 6, 14, pal.glow);
  if (slash) px(ctx, 16, -40, 16, 8, pal.glow);
}

function drawVenomAssassin(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t * 1.2, -16, -40, 10, 24);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -42, 22, 24);
  arms(ctx, pal, -38, slash ? 6 : 0);
  px(ctx, -14, -66, 28, 16, pal.secondary);
  px(ctx, -24, -72, 10, 18, pal.accent);
  px(ctx, 14, -72, 10, 18, pal.accent);
  px(ctx, -8, -54, 16, 12, pal.skin);
  eyes(ctx, -7, -51, '#1a1420');
  px(ctx, -6, -44, 4, 4, pal.metal);
  px(ctx, 2, -44, 4, 4, pal.metal);
  px(ctx, -8, -40, 3, 6, pal.glow);
  px(ctx, 5, -40, 3, 6, pal.glow);
  px(ctx, -26, -36, 5, 18, pal.metal);
  px(ctx, 20, -36, 5, 18, pal.metal);
  px(ctx, 18, -48, 12, 4, pal.glow);
  if (slash) px(ctx, 16, -30, 14, 4, pal.glow);
}

function drawSolarCleric(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -22, -46, 12, 32);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -10, -70, 20, 24, pal.skin);
  px(ctx, -18, -74, 36, 10, pal.metal);
  px(ctx, -12, -86, 24, 14, pal.glow);
  px(ctx, -20, -68, 40, 4, pal.accent);
  eyes(ctx, -7, -60, '#1a1420');
  px(ctx, -16, -90, 32, 3, pal.accent);
  px(ctx, -4, -94, 8, 4, pal.glow);
  px(ctx, 16, -64, 5, 42, pal.metal);
  px(ctx, 14, -74, 10, 12, pal.glow);
  px(ctx, 16, -78, 6, 6, '#ffffff');
  if (slash) px(ctx, 18, -44, 14, 8, pal.glow);
}

function drawGearTinker(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -20, -44, 10, 28);
  px(ctx, -28, -52, 10, 18, pal.secondary);
  px(ctx, -26, -56, 6, 6, pal.accent);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  px(ctx, -8, -34, 16, 6, pal.metal);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -12, -64, 24, 14, pal.skin);
  px(ctx, -14, -72, 28, 10, pal.secondary);
  px(ctx, -14, -62, 28, 8, pal.metal);
  px(ctx, -10, -60, 8, 5, pal.glow);
  px(ctx, 2, -60, 8, 5, pal.accent);
  eyes(ctx, -10, -59, '#1a1420');
  px(ctx, 16, -54, 6, 30, pal.metal);
  px(ctx, 14, -60, 12, 8, pal.accent);
  px(ctx, -8, -38, 16, 4, pal.accent);
  px(ctx, 10, -48, 8, 8, pal.glow);
  if (slash) px(ctx, 18, -36, 16, 6, pal.glow);
}

function drawWindDancer(ctx, pal, bob, slash, t) {
  const sway = Math.sin(t * 7) * 2;
  cape(ctx, pal, t * 1.3, -18, -42, 10, 28);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -42, 22, 24);
  arms(ctx, pal, -38, slash ? 8 : 0);
  px(ctx, -12, -64, 24, 14, pal.skin);
  px(ctx, -14, -72, 28, 10, pal.primary);
  px(ctx, -8, -54, 16, 12, pal.skin);
  eyes(ctx, -7, -51, '#1a1420');
  px(ctx, -32, -46 + sway, 14, 10, pal.glow);
  px(ctx, -30, -44 + sway, 10, 6, pal.accent);
  px(ctx, 18, -46 - sway, 14, 10, pal.accent);
  px(ctx, 20, -44 - sway, 10, 6, pal.glow);
  px(ctx, -16, -36, 8, 18, shade(pal.cape, 12));
  px(ctx, 8, -36, 8, 18, shade(pal.cape, 12));
  px(ctx, -10, -78, 20, 4, pal.glow);
  px(ctx, -6, -84, 12, 4, pal.accent);
  if (slash) px(ctx, 18, -36, 16, 5, pal.glow);
}

function drawMagmaBrute(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, true, 16);
  px(ctx, -16, -8 + bob, 14, 8, shade(pal.secondary, -12));
  px(ctx, 3, -8 - bob, 14, 8, shade(pal.secondary, -12));
  torso(ctx, pal, -50, 36, 34);
  px(ctx, -8, -42, 16, 14, pal.glow);
  px(ctx, -4, -38, 8, 8, '#fff1c2');
  px(ctx, -30, -48, 16, 18, pal.primary);
  px(ctx, 14, -48, 16, 18, pal.primary);
  px(ctx, -32, -32, 14, 14, pal.secondary);
  px(ctx, 18, -32, 14, 14, pal.secondary);
  px(ctx, -12, -68, 24, 16, pal.primary);
  px(ctx, -24, -82, 8, 18, pal.secondary);
  px(ctx, 16, -82, 8, 18, pal.secondary);
  px(ctx, -28, -90, 6, 10, pal.glow);
  px(ctx, 22, -90, 6, 10, pal.glow);
  px(ctx, -10, -46, 20, 4, pal.accent);
  px(ctx, -8, -56, 6, 5, '#ffefb0');
  px(ctx, 2, -56, 6, 5, '#ffefb0');
  px(ctx, -6, -55, 2, 3, '#1a1420');
  px(ctx, 4, -55, 2, 3, '#1a1420');
  if (slash) px(ctx, 16, -36, 16, 12, pal.glow);
}

function drawPhantomBard(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -22, -46, 12, 32);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -12, -66, 24, 16, pal.primary);
  px(ctx, -10, -76, 20, 12, pal.secondary);
  px(ctx, -6, -84, 12, 8, pal.accent);
  px(ctx, 4, -90, 4, 10, pal.glow);
  px(ctx, -8, -54, 16, 12, pal.skin);
  eyes(ctx, -7, -51, '#1a1420');
  px(ctx, 14, -50, 18, 20, pal.accent);
  px(ctx, 16, -46, 14, 12, pal.glow);
  px(ctx, 20, -42, 4, 4, '#1a1420');
  px(ctx, 18, -54, 10, 3, pal.metal);
  px(ctx, 22, -62, 4, 10, pal.metal);
  px(ctx, -8, -80, 16, 3, pal.glow);
  if (slash) px(ctx, 18, -36, 14, 5, pal.glow);
}

function drawVoidWalker(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -22, -46, 12, 32);
  legs(ctx, pal, bob, false, 18);
  px(ctx, -12, -8 + bob, 10, 6, '#7af0ff');
  px(ctx, 3, -8 - bob, 10, 6, '#7af0ff');
  torso(ctx, pal, -44, 24, 26);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -14, -68, 28, 16, pal.secondary);
  px(ctx, -22, -76, 8, 12, pal.glow);
  px(ctx, 14, -76, 8, 12, '#7af0ff');
  px(ctx, -8, -72, 16, 4, pal.glow);
  px(ctx, -14, -8 + bob, 12, 4, '#7af0ff');
  px(ctx, 2, -8 - bob, 12, 4, '#7af0ff');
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
  cape(ctx, pal, t, -20, -44, 10, 28);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  px(ctx, -10, -32, 20, 10, pal.secondary);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -12, -66, 24, 16, pal.primary);
  px(ctx, -10, -76, 20, 12, pal.secondary);
  px(ctx, -8, -54, 16, 12, pal.skin);
  eyes(ctx, -7, -51, '#1a1420');
  px(ctx, 16, -52, 12, 18, pal.glow);
  px(ctx, 18, -48, 8, 10, '#9dffb0');
  px(ctx, 18, -56, 8, 4, pal.metal);
  px(ctx, -26, -42, 10, 14, pal.accent);
  px(ctx, -24, -38, 6, 8, '#9dffb0');
  px(ctx, -8, -80, 16, 4, pal.glow);
  px(ctx, 8, -36, 8, 10, pal.accent);
  if (slash) px(ctx, 18, -36, 12, 8, pal.glow);
}

function drawCrownSovereign(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -24, -48, 14, 36);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 26, 26);
  px(ctx, -8, -34, 16, 4, pal.accent);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -12, -64, 24, 14, pal.skin);
  px(ctx, -14, -72, 28, 10, pal.secondary);
  px(ctx, -16, -78, 32, 8, pal.accent);
  px(ctx, -12, -88, 6, 12, pal.glow);
  px(ctx, -2, -94, 6, 18, pal.accent);
  px(ctx, 8, -88, 6, 12, pal.glow);
  px(ctx, -10, -40, 20, 4, pal.metal);
  px(ctx, -4, -38, 8, 4, pal.glow);
  eyes(ctx, -9, -58, '#1a1420');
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

function drawSkinGear(ctx, skin, t, model) {
  if (!skin || !skin.id) return;
  const pal = skin.pal;
  const key = skinKey(skin);
  if (key === 'default') return;
  if (skin.fx === 'spark' || key === 'gilded') {
    px(ctx, -14, -34, 28, 3, pal.accent);
    px(ctx, -8, -28, 16, 3, pal.metal);
  }
  if (skin.fx === 'smoke') {
    px(ctx, -24, -30, 8, 16, shade(pal.cape || pal.secondary, -8));
    px(ctx, 16, -28, 7, 14, shade(pal.secondary, 10));
  }
  if (skin.fx === 'aurora') {
    const wave = Math.sin(t * 5) * 2;
    px(ctx, -20, -50 + wave, 6, 12, pal.glow);
    px(ctx, 14, -48 - wave, 6, 12, pal.accent);
  }
}

function drawUniqueSkinLook(ctx, skin, model) {
  if (!skin || !skin.id) return;
  const pal = skin.pal;
  const key = skinKey(skin);
  if (key === 'default') return;
  if (model === 'knight') {
    if (key === 'gilded') { px(ctx, -34, -48, 10, 10, pal.accent); px(ctx, -8, -42, 16, 3, pal.metal); px(ctx, -22, -70, 6, 6, pal.accent); px(ctx, 16, -70, 6, 6, pal.glow); }
    if (key === 'night') { px(ctx, -38, -56, 10, 24, pal.cape); px(ctx, -8, -74, 16, 3, '#8aa0b8'); px(ctx, -24, -68, 6, 6, '#8aa0b8'); px(ctx, 18, -68, 6, 6, '#8aa0b8'); }
    if (key === 'banner') { px(ctx, -46, -86, 10, 26, pal.glow); px(ctx, -42, -82, 16, 8, pal.accent); px(ctx, -8, -78, 16, 3, pal.glow); }
    if (key === 'triumph') {
      px(ctx, -6, -86, 12, 12, pal.accent);
      px(ctx, -10, -96, 20, 6, pal.accent);
      px(ctx, -12, -104, 5, 10, pal.glow);
      px(ctx, -2, -110, 5, 16, pal.accent);
      px(ctx, 8, -104, 5, 10, pal.glow);
    }
  } else if (model === 'paladin') {
    if (key === 'gilded') { px(ctx, -8, -42, 16, 3, pal.accent); px(ctx, 22, -86, 8, 8, pal.glow); px(ctx, -40, -114, 12, 3, pal.accent); }
    if (key === 'cinder') { px(ctx, -42, -72, 8, 16, pal.secondary); px(ctx, -8, -46, 16, 3, pal.glow); px(ctx, -36, -118, 6, 6, pal.glow); }
    if (key === 'dawn') { px(ctx, -16, -72, 32, 3, pal.glow); px(ctx, 22, -88, 8, 8, pal.accent); px(ctx, -8, -78, 16, 3, pal.accent); }
    if (key === 'mythic') { px(ctx, -34, -96, 8, 12, pal.accent); px(ctx, 24, -92, 10, 10, pal.glow); px(ctx, -8, -80, 16, 4, pal.accent); }
  } else if (model === 'lancer') {
    if (key === 'gilded') { px(ctx, -20, -100, 6, 12, pal.accent); px(ctx, 14, -100, 6, 12, pal.glow); px(ctx, -8, -80, 16, 3, pal.accent); }
    if (key === 'night') { px(ctx, -18, -74, 36, 5, pal.secondary); px(ctx, -22, -70, 6, 10, pal.secondary); px(ctx, 16, -70, 6, 10, pal.secondary); }
    if (key === 'aurora') { px(ctx, -22, -108, 6, 12, pal.glow); px(ctx, 16, -108, 6, 12, pal.accent); px(ctx, -6, -84, 12, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -116, 16, 5, pal.accent); px(ctx, -4, -124, 8, 10, pal.glow); }
  } else if (model === 'archer') {
    if (key === 'gilded') { px(ctx, -18, -64, 8, 10, pal.accent); px(ctx, -6, -84, 12, 4, pal.accent); }
    if (key === 'night') { px(ctx, -20, -62, 8, 14, pal.secondary); px(ctx, -16, -70, 32, 4, pal.secondary); }
    if (key === 'storm') { px(ctx, -16, -74, 8, 12, pal.glow); px(ctx, 8, -78, 6, 10, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -80, 16, 4, pal.accent); px(ctx, -4, -88, 8, 8, pal.glow); }
  } else if (model === 'rogue') {
    if (key === 'gilded') { px(ctx, -28, -22, 8, 3, pal.accent); px(ctx, 18, -22, 8, 3, pal.glow); }
    if (key === 'obsidian') { px(ctx, -18, -80, 36, 5, pal.secondary); }
    if (key === 'violet') { px(ctx, -14, -84, 28, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -96, 16, 4, pal.accent); px(ctx, -3, -102, 6, 8, pal.glow); }
  } else if (model === 'druid') {
    if (key === 'gilded') { px(ctx, -18, -100, 6, 10, pal.accent); px(ctx, 12, -100, 6, 10, pal.glow); px(ctx, -8, -78, 16, 3, pal.accent); }
    if (key === 'moss') { px(ctx, -16, -70, 32, 5, pal.secondary); px(ctx, -18, -88, 6, 8, pal.secondary); px(ctx, 12, -88, 6, 8, pal.secondary); }
    if (key === 'bloom') { px(ctx, -10, -108, 8, 8, pal.glow); px(ctx, 4, -108, 8, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -118, 16, 4, pal.accent); px(ctx, -3, -126, 6, 8, pal.glow); }
  } else if (model === 'golem') {
    if (key === 'gilded') { px(ctx, -8, -40, 16, 4, pal.accent); px(ctx, -34, -30, 6, 6, pal.accent); px(ctx, 28, -30, 6, 6, pal.glow); }
    if (key === 'rust') { px(ctx, -28, -36, 10, 8, pal.secondary); px(ctx, 18, -36, 10, 8, pal.secondary); }
    if (key === 'cobalt') { px(ctx, -6, -38, 12, 6, pal.glow); px(ctx, -10, -72, 20, 3, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -86, 16, 4, pal.accent); px(ctx, -3, -94, 6, 8, pal.glow); }
  } else if (model === 'monk') {
    if (key === 'gilded') { px(ctx, -10, -78, 20, 3, pal.accent); px(ctx, -14, -42, 6, 8, pal.accent); px(ctx, 8, -42, 6, 8, pal.glow); }
    if (key === 'night') { px(ctx, -14, -70, 28, 4, pal.secondary); }
    if (key === 'cloud') { px(ctx, -18, -88, 36, 3, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -96, 16, 4, pal.accent); px(ctx, -3, -104, 6, 8, pal.glow); }
  } else if (model === 'mage') {
    if (key === 'gilded') { px(ctx, -6, -108, 12, 4, pal.accent); px(ctx, 14, -78, 8, 4, pal.accent); }
    if (key === 'abyss') { px(ctx, -12, -78, 24, 4, pal.secondary); }
    if (key === 'pearl') { px(ctx, -8, -112, 16, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -120, 16, 4, pal.accent); px(ctx, -3, -128, 6, 8, pal.glow); }
  } else if (model === 'reaper') {
    if (key === 'gilded') { px(ctx, 22, -90, 16, 4, pal.accent); px(ctx, -8, -74, 16, 3, pal.accent); }
    if (key === 'night') { px(ctx, -14, -80, 28, 4, pal.secondary); }
    if (key === 'wisp') { px(ctx, -8, -88, 16, 4, pal.glow); px(ctx, -16, -80, 6, 8, pal.glow); px(ctx, 10, -80, 6, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -96, 16, 4, pal.accent); px(ctx, -3, -104, 6, 8, pal.glow); }
  } else if (model === 'crystal') {
    if (key === 'gilded') { px(ctx, -8, -80, 16, 3, pal.accent); px(ctx, -36, -48, 8, 8, pal.accent); }
    if (key === 'obsidian') { px(ctx, -12, -70, 24, 4, pal.secondary); }
    if (key === 'prism') { px(ctx, -10, -88, 8, 8, pal.glow); px(ctx, 4, -88, 8, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -96, 16, 4, pal.accent); px(ctx, -3, -104, 6, 8, pal.glow); }
  } else if (model === 'venom') {
    if (key === 'gilded') { px(ctx, -22, -70, 6, 8, pal.accent); px(ctx, 16, -70, 6, 8, pal.glow); }
    if (key === 'night') { px(ctx, -14, -68, 28, 4, pal.secondary); }
    if (key === 'bloom') { px(ctx, -8, -76, 16, 4, pal.glow); px(ctx, -8, -40, 3, 6, pal.glow); px(ctx, 5, -40, 3, 6, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -84, 16, 4, pal.accent); px(ctx, -3, -92, 6, 8, pal.glow); }
  } else if (model === 'cleric') {
    if (key === 'gilded') { px(ctx, -10, -88, 20, 3, pal.accent); }
    if (key === 'dusk') { px(ctx, -16, -78, 32, 3, pal.secondary); }
    if (key === 'dawn') { px(ctx, -12, -94, 24, 4, pal.glow); px(ctx, -16, -72, 32, 3, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -100, 16, 4, pal.accent); px(ctx, -3, -108, 6, 8, pal.glow); }
  } else if (model === 'tinker') {
    if (key === 'gilded') { px(ctx, -8, -34, 16, 3, pal.accent); px(ctx, 12, -48, 8, 8, pal.glow); }
    if (key === 'oil') { px(ctx, -26, -50, 8, 12, pal.secondary); }
    if (key === 'neon') { px(ctx, -10, -64, 8, 4, pal.glow); px(ctx, 2, -64, 8, 4, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -80, 16, 4, pal.accent); px(ctx, -3, -88, 6, 8, pal.glow); }
  } else if (model === 'dancer') {
    if (key === 'gilded') { px(ctx, -28, -42, 8, 4, pal.accent); px(ctx, 20, -42, 8, 4, pal.glow); }
    if (key === 'night') { px(ctx, -14, -70, 28, 4, pal.secondary); }
    if (key === 'breeze') { px(ctx, -18, -76, 8, 8, pal.glow); px(ctx, 10, -76, 8, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -84, 16, 4, pal.accent); px(ctx, -3, -92, 6, 8, pal.glow); }
  } else if (model === 'magma') {
    if (key === 'gilded') { px(ctx, -8, -40, 16, 4, pal.accent); px(ctx, -30, -34, 8, 8, pal.accent); px(ctx, 22, -34, 8, 8, pal.glow); }
    if (key === 'obsidian') { px(ctx, -22, -78, 6, 10, pal.secondary); px(ctx, 16, -78, 6, 10, pal.secondary); }
    if (key === 'flare') { px(ctx, -6, -38, 12, 6, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -90, 16, 4, pal.accent); px(ctx, -3, -98, 6, 8, pal.glow); }
  } else if (model === 'bard') {
    if (key === 'gilded') { px(ctx, 16, -48, 12, 4, pal.accent); px(ctx, 20, -64, 4, 10, pal.metal); }
    if (key === 'night') { px(ctx, -12, -74, 24, 4, pal.secondary); }
    if (key === 'encore') { px(ctx, -8, -86, 16, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -96, 16, 4, pal.accent); px(ctx, -3, -104, 6, 8, pal.glow); }
  } else if (model === 'void') {
    if (key === 'gilded') { px(ctx, -10, -8, 8, 4, pal.accent); px(ctx, 3, -8, 8, 4, pal.glow); }
    if (key === 'night') { px(ctx, -14, -70, 28, 4, pal.secondary); }
    if (key === 'rift') { px(ctx, -20, -78, 6, 8, pal.glow); px(ctx, 14, -78, 6, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -84, 16, 4, pal.accent); px(ctx, -3, -92, 6, 8, pal.glow); }
  } else if (model === 'alchemist') {
    if (key === 'gilded') { px(ctx, 18, -50, 8, 4, pal.accent); px(ctx, -24, -40, 8, 6, pal.accent); }
    if (key === 'night') { px(ctx, -12, -72, 24, 4, pal.secondary); }
    if (key === 'petal') { px(ctx, -8, -80, 16, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -88, 16, 4, pal.accent); px(ctx, -3, -96, 6, 8, pal.glow); }
  } else if (model === 'king') {
    if (key === 'gilded') { px(ctx, -8, -34, 16, 3, pal.accent); px(ctx, -10, -40, 20, 3, pal.metal); }
    if (key === 'exile') { px(ctx, -16, -86, 32, 6, pal.secondary); }
    if (key === 'aurora') { px(ctx, -10, -100, 20, 3, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -108, 16, 4, pal.accent); px(ctx, -3, -116, 6, 8, pal.glow); }
  }
}

function redrawRosterSilhouette(ctx, pal, model, slash) {
  if (model === 'knight') {
    const night = isNightKnight(pal);
    const helm = night ? '#2a4060' : pal.metal;
    const steel = night ? '#c5d4e8' : pal.metal;
    px(ctx, -16, -70, 32, 20, helm);
    px(ctx, -14, -58, 28, 8, '#101826');
    eyes(ctx, -11, -57, night ? '#d7e6f5' : pal.glow);
    px(ctx, -24, -130, 5, 10, night ? '#d7e6f5' : '#fff6d0');
    px(ctx, 19, -130, 5, 10, night ? '#d7e6f5' : '#fff6d0');
    px(ctx, -42, -54, 20, 38, shade(pal.secondary, -18));
    px(ctx, -40, -52, 16, 34, steel);
    px(ctx, -37, -46, 10, 18, pal.accent);
    if (slash) {
      px(ctx, 16, -42, 34, 7, shade(steel, -24));
      px(ctx, 16, -44, 34, 4, steel);
      px(ctx, 48, -50, 8, 16, pal.glow);
    } else {
      px(ctx, 30, -70, 6, 50, shade(steel, -22));
      px(ctx, 31, -68, 4, 46, steel);
      px(ctx, 33, -62, 2, 18, '#ffffff');
      px(ctx, 28, -22, 12, 5, pal.accent);
    }
  } else if (model === 'paladin') {
    px(ctx, -14, -70, 28, 18, pal.metal);
    px(ctx, -12, -60, 24, 8, '#1a1420');
    eyes(ctx, -10, -59, '#fff1c2');
    if (!slash) {
      px(ctx, 10, -86, 30, 24, '#2a1008');
      px(ctx, 12, -84, 26, 20, pal.metal);
      px(ctx, 16, -80, 18, 12, pal.glow);
    }
    px(ctx, -38, -96, 10, 18, '#2a1008');
    px(ctx, -37, -94, 8, 16, pal.secondary);
    px(ctx, -40, -112, 12, 4, pal.metal);
  } else if (model === 'lancer') {
    const hood = pal.primary === '#6a96bc' || pal.primary === '#7af0d0' || pal.primary === '#f4fdff' ? shade(pal.primary, -28) : '#2f6f90';
    const fur = pal.primary === '#6a96bc' ? '#8ab0cc' : pal.primary === '#c4b06a' ? '#d8c48a' : '#4f8eae';
    px(ctx, -16, -72, 32, 18, hood);
    px(ctx, -20, -68, 8, 16, fur);
    px(ctx, 12, -68, 8, 16, fur);
    px(ctx, -10, -56, 20, 14, pal.skin);
    eyes(ctx, -8, -53, '#1a1420');
    if (!slash) {
      px(ctx, 14, -40, 40, 6, shade(pal.metal, -24));
      px(ctx, 16, -39, 34, 4, pal.metal);
      px(ctx, 48, -42, 10, 8, pal.glow);
      px(ctx, 56, -40, 8, 4, '#ffffff');
      px(ctx, 64, -39, 6, 2, '#d7f6ff');
    }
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
    eyes(ctx, -8, -53, '#1a1420');
  } else if (model === 'rogue') {
    px(ctx, -16, -70, 32, 18, pal.secondary);
    px(ctx, -12, -78, 24, 12, pal.secondary);
    px(ctx, -8, -86, 16, 10, pal.primary);
    px(ctx, -10, -56, 20, 16, pal.skin);
    px(ctx, -8, -44, 16, 6, pal.skin);
    eyes(ctx, -9, -53, '#1a1420');
    px(ctx, -4, -42, 8, 2, shade(pal.skin, -30));
    px(ctx, 8, -40, 12, 5, pal.cape);
    px(ctx, -24, -32, 7, 22, shade(pal.metal, -16));
    px(ctx, -23, -30, 5, 18, pal.metal);
    px(ctx, -21, -12, 3, 8, '#ffffff');
    px(ctx, 16, -32, 7, 22, shade(pal.metal, -16));
    px(ctx, 17, -30, 5, 18, pal.metal);
    px(ctx, 19, -12, 3, 8, '#ffffff');
  } else if (model === 'druid') {
    px(ctx, -20, -98, 6, 24, pal.accent);
    px(ctx, 14, -98, 6, 24, pal.accent);
    px(ctx, -4, -106, 8, 30, pal.glow);
    px(ctx, -9, -56, 18, 12, pal.skin);
    eyes(ctx, -7, -53, '#1a1420');
  } else if (model === 'golem') {
    px(ctx, -32, -48, 16, 18, pal.metal);
    px(ctx, 16, -48, 16, 18, pal.metal);
    px(ctx, -12, -68, 24, 16, pal.metal);
    px(ctx, -10, -60, 8, 7, pal.glow);
    px(ctx, 2, -60, 8, 7, pal.glow);
    eyes(ctx, -8, -59, '#1a1420');
  } else if (model === 'monk') {
    px(ctx, -18, -80, 36, 4, pal.glow);
    px(ctx, -12, -86, 24, 4, pal.accent);
    px(ctx, -12, -64, 24, 14, pal.skin);
    eyes(ctx, -6, -59, '#1a1420');
  } else if (model === 'mage') {
    px(ctx, -8, -98, 16, 20, pal.primary);
    px(ctx, -4, -110, 8, 14, pal.glow);
    px(ctx, 16, -72, 5, 50, pal.metal);
    px(ctx, 14, -82, 10, 12, pal.glow);
    px(ctx, -10, -58, 20, 14, pal.skin);
    eyes(ctx, -8, -55, '#1a1420');
  } else if (model === 'reaper') {
    px(ctx, 18, -80, 6, 58, pal.metal);
    px(ctx, 20, -90, 24, 8, pal.glow);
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
    eyes(ctx, -9, -56, '#1a1420');
  } else if (model === 'venom') {
    px(ctx, -24, -72, 10, 18, pal.accent);
    px(ctx, 14, -72, 10, 18, pal.accent);
    px(ctx, -8, -54, 16, 12, pal.skin);
    eyes(ctx, -7, -51, '#1a1420');
  } else if (model === 'cleric') {
    px(ctx, -10, -70, 20, 24, pal.skin);
    px(ctx, -18, -74, 36, 10, pal.metal);
    px(ctx, -12, -86, 24, 14, pal.glow);
    eyes(ctx, -7, -60, '#1a1420');
  } else if (model === 'tinker') {
    px(ctx, -14, -62, 28, 8, pal.metal);
    px(ctx, -10, -60, 8, 5, pal.glow);
    px(ctx, 2, -60, 8, 5, pal.accent);
    eyes(ctx, -10, -59, '#1a1420');
  } else if (model === 'dancer') {
    px(ctx, -32, -46, 14, 10, pal.glow);
    px(ctx, 18, -46, 14, 10, pal.accent);
    px(ctx, -8, -54, 16, 12, pal.skin);
    eyes(ctx, -7, -51, '#1a1420');
  } else if (model === 'magma') {
    px(ctx, -24, -82, 8, 18, pal.secondary);
    px(ctx, 16, -82, 8, 18, pal.secondary);
    px(ctx, -12, -68, 24, 16, pal.primary);
    px(ctx, -8, -56, 6, 5, '#ffefb0');
    px(ctx, 2, -56, 6, 5, '#ffefb0');
    px(ctx, -6, -55, 2, 3, '#1a1420');
    px(ctx, 4, -55, 2, 3, '#1a1420');
  } else if (model === 'bard') {
    px(ctx, 14, -50, 18, 20, pal.accent);
    px(ctx, 16, -46, 14, 12, pal.glow);
    px(ctx, -8, -54, 16, 12, pal.skin);
    eyes(ctx, -7, -51, '#1a1420');
  } else if (model === 'void') {
    px(ctx, -22, -76, 8, 12, pal.glow);
    px(ctx, 14, -76, 8, 12, '#7af0ff');
    px(ctx, -11, -56, 22, 14, pal.skin);
    px(ctx, -8, -52, 6, 6, '#1a1420');
    px(ctx, 2, -52, 6, 6, '#1a1420');
    px(ctx, -6, -50, 2, 2, '#7af0ff');
    px(ctx, 4, -50, 2, 2, '#7af0ff');
    px(ctx, -7, -49, 1, 1, '#ffffff');
    px(ctx, 5, -49, 1, 1, '#ffffff');
  } else if (model === 'alchemist') {
    px(ctx, 16, -52, 12, 18, pal.glow);
    px(ctx, 18, -48, 8, 10, '#9dffb0');
    px(ctx, -8, -54, 16, 12, pal.skin);
    eyes(ctx, -7, -51, '#1a1420');
  } else if (model === 'king') {
    px(ctx, -16, -78, 32, 8, pal.accent);
    px(ctx, -12, -88, 6, 12, pal.glow);
    px(ctx, -2, -94, 6, 18, pal.accent);
    px(ctx, 8, -88, 6, 12, pal.glow);
    px(ctx, -12, -64, 24, 14, pal.skin);
    eyes(ctx, -9, -58, '#1a1420');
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
  drawUniqueSkinLook(ctx, skin, ch.model);
  const look = skinKey(skin);
  if (ch.model === 'king' && look === 'exile') {
    px(ctx, -18, -78, 36, 10, '#2c2644');
    px(ctx, -14, -88, 8, 12, '#3a3458');
    px(ctx, 6, -88, 8, 12, '#3a3458');
    px(ctx, -4, -94, 8, 18, '#4a4468');
    px(ctx, -11, -62, 22, 14, pal.skin);
    px(ctx, -9, -58, 5, 5, '#1a1420');
    px(ctx, 4, -58, 5, 5, '#1a1420');
    px(ctx, -8, -57, 2, 2, '#ffffff');
    px(ctx, 5, -57, 2, 2, '#ffffff');
  }
  redrawRosterSilhouette(ctx, pal, ch.model, slash);
  if (ch.model === 'king' && look === 'exile') {
    px(ctx, 22, -64, 5, 42, '#8a84a8');
    px(ctx, 20, -22, 10, 4, '#6a6488');
  }
  if (ch.model === 'knight' && look === 'triumph') {
    px(ctx, -6, -86, 12, 12, pal.accent);
    px(ctx, -10, -96, 20, 6, pal.accent);
    px(ctx, -12, -104, 5, 10, pal.glow);
    px(ctx, -2, -110, 5, 16, pal.accent);
    px(ctx, 8, -104, 5, 10, pal.glow);
  }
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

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
  const tail = Math.sin(t * 5) * 1.6;
  const earTwitch = Math.sin(t * 7) * 1.1;
  cape(ctx, pal, t, -26, -50, 12, 34);
  px(ctx, -32 + tail, -28, 12, 8, mane);
  px(ctx, -42 + tail, -24, 10, 7, shade(mane, -12));
  px(ctx, -48 + tail, -22, 8, 8, cream);
  legs(ctx, pal, bob, false, 18);
  px(ctx, -12, -8 + bob, 10, 6, night ? '#2a4060' : shade(pal.secondary, -24));
  px(ctx, 3, -8 - bob, 10, 6, night ? '#2a4060' : shade(pal.secondary, -24));
  px(ctx, -13, -4 + bob, 4, 3, steel);
  px(ctx, 10, -4 - bob, 4, 3, steel);
  px(ctx, -14, -10 + bob, 8, 4, mane);
  px(ctx, 6, -10 - bob, 8, 4, mane);
  torso(ctx, pal, -46, 26, 26);
  px(ctx, -12, -40, 24, 6, pal.accent);
  px(ctx, -5, -38, 10, 5, pal.glow);
  px(ctx, -8, -33, 16, 11, steel);
  px(ctx, -3, -30, 6, 6, pal.glow);
  arms(ctx, pal, -42, slash ? 8 : 0);
  px(ctx, -18, -30, 6, 6, steel);
  px(ctx, 12, -30, 6, 6, steel);
  px(ctx, -24, -52, 14, 12, mane);
  px(ctx, 10, -52, 14, 12, mane);
  px(ctx, -20, -50, 40, 10, mane);
  px(ctx, -16, -46, 32, 4, shade(mane, 16));
  px(ctx, -16, -70, 32, 20, helm);
  px(ctx, -24, -70 + earTwitch, 10, 10, mane);
  px(ctx, 14, -70 - earTwitch, 10, 10, mane);
  px(ctx, -22, -68 + earTwitch, 6, 6, cream);
  px(ctx, 16, -68 - earTwitch, 6, 6, cream);
  px(ctx, -14, -58, 28, 8, '#101826');
  eyes(ctx, -11, -57, night ? '#d7e6f5' : pal.glow);
  px(ctx, -18, -76, 8, 8, horn);
  px(ctx, 10, -76, 8, 8, horn);
  px(ctx, -24, -84, 8, 8, horn);
  px(ctx, 16, -84, 8, 8, horn);
  px(ctx, -28, -92, 8, 8, horn);
  px(ctx, 20, -92, 8, 8, horn);
  px(ctx, -24, -98, 8, 6, shade(horn, 16));
  px(ctx, 16, -98, 8, 6, shade(horn, 16));
  px(ctx, -18, -100, 8, 6, cream);
  px(ctx, 10, -100, 8, 6, cream);
  px(ctx, -48, -60, 30, 48, mane);
  px(ctx, -50, -54, 8, 10, shade(mane, -12));
  px(ctx, -22, -54, 8, 10, shade(mane, -12));
  px(ctx, -46, -22, 10, 8, cream);
  px(ctx, -44, -56, 22, 40, shade(pal.secondary, -18));
  px(ctx, -42, -54, 18, 36, steel);
  px(ctx, -40, -50, 6, 6, mane);
  px(ctx, -30, -50, 6, 6, mane);
  px(ctx, -38, -48, 10, 16, pal.accent);
  px(ctx, -37, -46, 3, 3, '#1a1420');
  px(ctx, -32, -46, 3, 3, '#1a1420');
  px(ctx, -36, -44, 6, 6, pal.glow);
  px(ctx, -34, -42, 3, 3, cream);
  px(ctx, -40, -36, 4, 4, mane);
  px(ctx, -30, -36, 4, 4, mane);
  px(ctx, -35, -38, 4, 2, cream);
  if (slash) {
    px(ctx, 16, -42, 36, 7, shade(steel, -24));
    px(ctx, 16, -44, 36, 4, steel);
    px(ctx, 50, -50, 8, 16, pal.glow);
    px(ctx, 54, -46, 4, 8, cream);
  } else {
    px(ctx, 12, -30, 10, 6, steel);
    px(ctx, 20, -68, 6, 46, shade(steel, -22));
    px(ctx, 21, -66, 4, 42, steel);
    px(ctx, 23, -60, 2, 18, '#ffffff');
    px(ctx, 17, -24, 12, 5, pal.accent);
    px(ctx, 21, -74, 5, 8, pal.glow);
    px(ctx, 22, -18, 4, 4, cream);
  }
  px(ctx, -20, -36, 10, 8, mane);
  px(ctx, -18, -34, 6, 5, cream);
  px(ctx, -16, -32, 3, 3, pal.accent);
  px(ctx, 8, -28, 10, 12, mane);
  px(ctx, 10, -26, 6, 8, cream);
  px(ctx, 11, -24, 4, 4, pal.accent);
  px(ctx, 12, -22, 2, 2, '#1a1420');
  px(ctx, -22, -28, 8, 12, mane);
  px(ctx, -20, -26, 4, 8, cream);
  px(ctx, -19, -24, 2, 2, pal.accent);
  px(ctx, 16, -28, 14, 6, pal.accent);
  px(ctx, 18, -26, 10, 4, mane);
  px(ctx, 20, -24, 6, 4, cream);
  px(ctx, 22, -23, 2, 2, '#1a1420');
  px(ctx, -8, -22, 16, 8, mane);
  px(ctx, -6, -20, 12, 5, cream);
  px(ctx, -3, -19, 6, 3, pal.accent);
  px(ctx, -1, -18, 2, 2, '#1a1420');
}

function drawEmberPaladin(ctx, pal, bob, slash, t) {
  const bellows = Math.sin(t * 8) * 1.8;
  const smoke = Math.sin(t * 3) * 1.4;
  cape(ctx, pal, t * 0.9, -34, -54, 16, 40);
  px(ctx, -42, -70, 16, 22, '#2a1008');
  px(ctx, -40, -66, 12, 4, pal.secondary);
  px(ctx, -40, -62 + bellows, 12, 4, pal.glow);
  px(ctx, -40, -56 - bellows, 12, 4, pal.accent);
  px(ctx, -38, -52, 8, 4, pal.metal);
  px(ctx, -30, -64, 8, 4, pal.secondary);
  px(ctx, -24, -62, 6, 3, pal.glow);
  px(ctx, -26, -58, 12, 6, pal.secondary);
  px(ctx, -16, -54, 8, 5, pal.glow);
  px(ctx, -38, -72, 12, 10, '#2a1008');
  px(ctx, -37, -70, 10, 8, pal.secondary);
  px(ctx, -36, -76, 8, 6, pal.glow);
  px(ctx, -35, -80, 6, 4, '#fff1c2');
  px(ctx, -40, -82, 14, 4, pal.metal);
  px(ctx, -38, -86 + smoke, 6, 4, shade(pal.secondary, 18));
  px(ctx, -36, -90 - smoke, 4, 3, shade(pal.glow, -20));
  legs(ctx, pal, bob, true, 18);
  px(ctx, -14, -8 + bob, 12, 6, shade(pal.secondary, -20));
  px(ctx, 3, -8 - bob, 12, 6, shade(pal.secondary, -20));
  px(ctx, -15, -4 + bob, 5, 3, pal.metal);
  px(ctx, 11, -4 - bob, 5, 3, pal.metal);
  torso(ctx, pal, -48, 30, 30);
  px(ctx, -10, -44, 20, 18, '#2a1008');
  px(ctx, -8, -42, 16, 14, pal.glow);
  px(ctx, -5, -38, 10, 8, '#fff1c2');
  px(ctx, -9, -28, 18, 4, pal.metal);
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
  px(ctx, -10, -40, 20, 3, pal.metal);
  px(ctx, -2, -42, 4, 6, pal.accent);
  if (slash) {
    px(ctx, 14, -38, 32, 8, '#3a1810');
    px(ctx, 16, -40, 28, 6, pal.secondary);
    px(ctx, 42, -56, 22, 26, pal.metal);
    px(ctx, 46, -52, 14, 16, pal.glow);
    px(ctx, 50, -48, 6, 8, '#fff1c2');
  } else {
    px(ctx, 12, -30, 10, 6, pal.metal);
    px(ctx, 20, -62, 8, 50, '#3a1810');
    px(ctx, 21, -60, 6, 46, pal.secondary);
    px(ctx, 8, -88, 34, 26, '#2a1008');
    px(ctx, 10, -86, 30, 22, pal.metal);
    px(ctx, 14, -82, 22, 14, pal.glow);
    px(ctx, 18, -78, 12, 8, '#fff1c2');
    px(ctx, 12, -84, 5, 5, pal.accent);
    px(ctx, 34, -84, 5, 5, pal.accent);
    px(ctx, 22, -90, 8, 4, pal.metal);
  }
  px(ctx, 6, -36, 8, 10, pal.metal);
  px(ctx, 8, -34, 4, 6, pal.glow);
  px(ctx, 8, -38, 6, 4, pal.metal);
  px(ctx, 10, -36, 4, 8, pal.accent);
  px(ctx, 11, -34, 2, 4, pal.glow);
  px(ctx, -4, -86, 8, 4, pal.accent);
  px(ctx, -8, -32, 16, 3, pal.metal);
  px(ctx, -2, -34, 4, 6, pal.accent);
  px(ctx, 6, -38, 12, 4, pal.metal);
  px(ctx, 14, -36, 6, 8, pal.accent);
  px(ctx, 16, -34, 3, 4, pal.glow);
  px(ctx, -12, -64, 24, 4, pal.metal);
  px(ctx, -8, -66, 16, 3, pal.accent);
  px(ctx, -4, -68, 8, 3, pal.glow);
  px(ctx, -22, -30, 10, 12, pal.secondary);
  px(ctx, -20, -28, 6, 8, pal.glow);
  px(ctx, -18, -26, 3, 3, '#fff1c2');
  px(ctx, -18, -20, 4, 12, pal.metal);
  px(ctx, -20, -10, 3, 8, pal.accent);
  px(ctx, -16, -10, 3, 8, pal.glow);
  px(ctx, 8, -28, 8, 10, pal.secondary);
  px(ctx, 10, -26, 4, 6, pal.glow);
  px(ctx, 12, -18, 3, 12, pal.metal);
  px(ctx, 10, -8, 8, 4, pal.accent);
  px(ctx, 12, -6, 4, 2, pal.glow);
  px(ctx, -28, -34, 6, 16, pal.metal);
  px(ctx, -30, -36, 10, 4, pal.accent);
  px(ctx, -27, -32, 4, 10, pal.glow);
  px(ctx, -26, -22, 3, 6, pal.accent);
  px(ctx, -34, -30, 8, 10, pal.metal);
  px(ctx, -32, -28, 4, 6, pal.glow);
  px(ctx, -36, -24, 12, 4, pal.accent);
  px(ctx, -38, -22, 4, 8, pal.metal);
  px(ctx, -37, -20, 2, 4, pal.glow);
  px(ctx, 8, -22, 12, 8, pal.metal);
  px(ctx, 10, -20, 8, 4, pal.glow);
  px(ctx, 12, -16, 4, 8, pal.accent);
  px(ctx, 13, -10, 3, 4, pal.glow);
  px(ctx, 6, -24, 10, 12, pal.secondary);
  px(ctx, 8, -22, 6, 8, pal.glow);
  px(ctx, 9, -20, 4, 4, '#fff1c2');
  px(ctx, 7, -14, 8, 4, pal.metal);
  px(ctx, -40, -30, 6, 16, pal.metal);
  px(ctx, -42, -16, 10, 4, pal.accent);
  px(ctx, -41, -14, 8, 3, pal.glow);
  px(ctx, -39, -28, 4, 8, pal.secondary);
  px(ctx, -42, -88, 16, 4, pal.metal);
  px(ctx, -40, -94, 4, 8, pal.accent);
  px(ctx, -32, -94, 4, 8, pal.glow);
  px(ctx, -38, -96, 8, 3, pal.metal);
  px(ctx, -30, -32, 8, 4, pal.metal);
  px(ctx, -28, -30, 4, 8, pal.secondary);
  px(ctx, -27, -28, 2, 4, pal.glow);
  px(ctx, 8, -30, 10, 12, pal.secondary);
  px(ctx, 10, -28, 6, 8, pal.glow);
  px(ctx, 11, -26, 4, 4, pal.accent);
  px(ctx, 12, -18, 4, 10, pal.metal);
  px(ctx, -28, -28, 8, 10, pal.metal);
  px(ctx, -26, -26, 4, 6, pal.glow);
  px(ctx, -25, -24, 2, 2, pal.accent);
  px(ctx, 22, -90, 8, 4, pal.metal);
  px(ctx, 24, -88, 4, 4, pal.glow);
  px(ctx, 25, -87, 2, 2, '#fff1c2');
  px(ctx, 18, -64, 12, 5, pal.metal);
  px(ctx, 20, -62, 8, 3, pal.glow);
  px(ctx, 22, -61, 4, 2, pal.accent);
}

function drawFrostLancer(ctx, pal, bob, slash, t) {
  const hood = pal.primary === '#6a96bc' ? '#3a5878' : '#2f6f90';
  const fur = pal.primary === '#6a96bc' ? '#8ab0cc' : pal.primary === '#c4b06a' ? '#d8c48a' : '#4f8eae';
  const breath = Math.sin(t * 4) * 1.4;
  cape(ctx, pal, t, -24, -46, 12, 32);
  legs(ctx, pal, bob, false, 18);
  px(ctx, -13, -10 + bob, 11, 8, fur);
  px(ctx, 3, -10 - bob, 11, 8, fur);
  px(ctx, -14, -4 + bob, 5, 3, '#d7f6ff');
  px(ctx, 10, -4 - bob, 5, 3, '#d7f6ff');
  px(ctx, -16, -1 + bob, 14, 3, '#d7f6ff');
  px(ctx, 2, -1 - bob, 14, 3, '#d7f6ff');
  px(ctx, -18, 1 + bob, 4, 2, '#ffffff');
  px(ctx, 14, 1 - bob, 4, 2, '#ffffff');
  torso(ctx, pal, -44, 24, 26);
  px(ctx, -10, -34, 20, 4, pal.accent);
  px(ctx, -8, -28, 16, 6, fur);
  arms(ctx, pal, -40, slash ? 10 : 2);
  px(ctx, -22, -52, 12, 14, fur);
  px(ctx, 10, -52, 12, 14, fur);
  px(ctx, -18, -48, 36, 8, fur);
  px(ctx, -16, -72, 32, 18, hood);
  px(ctx, -22, -70, 10, 18, fur);
  px(ctx, 12, -70, 10, 18, fur);
  px(ctx, -14, -80, 28, 10, shade(hood, 12));
  px(ctx, -10, -56, 20, 14, pal.skin);
  eyes(ctx, -8, -53, '#1a1420');
  px(ctx, 5, -46 + breath, 7, 3, '#d7f6ff');
  px(ctx, 10, -45 + breath, 4, 2, '#ffffff');
  px(ctx, -18, -92, 6, 18, '#d7f6ff');
  px(ctx, -24, -104, 6, 14, '#ffffff');
  px(ctx, -28, -112, 5, 10, pal.glow);
  px(ctx, -20, -108, 4, 8, '#9ad8ee');
  px(ctx, 12, -92, 6, 18, '#d7f6ff');
  px(ctx, 18, -104, 6, 14, '#ffffff');
  px(ctx, 23, -112, 5, 10, pal.glow);
  px(ctx, 16, -108, 4, 8, '#9ad8ee');
  px(ctx, -4, -90, 8, 14, '#9ad8ee');
  px(ctx, -2, -100, 4, 10, '#ffffff');
  px(ctx, -3, -86, 6, 6, pal.glow);
  if (slash) {
    px(ctx, 12, -38, 50, 5, shade(pal.metal, -20));
    px(ctx, 14, -37, 44, 3, pal.metal);
    px(ctx, 56, -41, 10, 8, pal.glow);
    px(ctx, 64, -39, 8, 4, '#ffffff');
    px(ctx, 72, -38, 6, 2, '#d7f6ff');
    px(ctx, 76, -37, 4, 1, '#ffffff');
  } else {
    px(ctx, 14, -40, 42, 6, shade(pal.metal, -24));
    px(ctx, 16, -39, 36, 4, pal.metal);
    px(ctx, 50, -43, 10, 9, pal.glow);
    px(ctx, 58, -41, 8, 5, '#ffffff');
    px(ctx, 66, -40, 6, 3, '#d7f6ff');
    px(ctx, 72, -39, 4, 1, '#ffffff');
    px(ctx, 18, -36, 6, 3, pal.accent);
    px(ctx, 12, -34, 4, 8, pal.glow);
    px(ctx, 10, -28, 3, 6, '#d7f6ff');
    px(ctx, 8, -24, 6, 8, '#9ad8ee');
    px(ctx, 9, -18, 4, 6, '#ffffff');
  }
  px(ctx, -12, -58, 24, 3, '#d7f6ff');
  px(ctx, -10, -60, 20, 4, '#d7f6ff');
  px(ctx, -8, -59, 16, 2, '#ffffff');
  px(ctx, -4, -84, 8, 4, pal.glow);
  px(ctx, 12, -32, 4, 10, '#9ad8ee');
  px(ctx, 11, -24, 6, 8, '#d7f6ff');
  px(ctx, 12, -18, 4, 6, '#ffffff');
  px(ctx, 10, -34, 10, 8, fur);
  px(ctx, 12, -32, 6, 4, '#d7f6ff');
  px(ctx, 14, -30, 3, 2, '#ffffff');
  px(ctx, 10, -54, 14, 12, fur);
  px(ctx, 12, -52, 10, 8, '#d7f6ff');
  px(ctx, 14, -50, 6, 4, '#ffffff');
  px(ctx, -12, -8 + bob, 8, 4, '#d7f6ff');
  px(ctx, 4, -8 - bob, 8, 4, '#d7f6ff');
  px(ctx, -10, -7 + bob, 4, 2, '#ffffff');
  px(ctx, 6, -7 - bob, 4, 2, '#ffffff');
  px(ctx, -22, -44, 8, 6, fur);
  px(ctx, -26, -42, 6, 12, '#d7f6ff');
  px(ctx, -24, -40, 3, 8, '#ffffff');
  px(ctx, -28, -50, 8, 18, fur);
  px(ctx, -26, -48, 4, 14, '#d7f6ff');
  px(ctx, -25, -46, 2, 8, '#ffffff');
  px(ctx, -30, -52, 12, 4, '#9ad8ee');
  px(ctx, 8, -44, 4, 10, '#9ad8ee');
  px(ctx, 6, -38, 6, 8, '#d7f6ff');
  px(ctx, 7, -36, 3, 4, '#ffffff');
  px(ctx, 5, -32, 4, 6, '#9ad8ee');
  px(ctx, 10, -38, 8, 6, fur);
  px(ctx, 12, -36, 4, 3, '#d7f6ff');
  px(ctx, 13, -35, 2, 2, '#ffffff');
  px(ctx, 22, -42, 8, 8, '#9ad8ee');
  px(ctx, 24, -40, 4, 4, '#ffffff');
  px(ctx, 20, -40, 4, 4, '#d7f6ff');
  px(ctx, 28, -34, 4, 10, '#d7f6ff');
  px(ctx, 26, -26, 8, 4, '#9ad8ee');
  px(ctx, 28, -24, 4, 2, '#ffffff');
  px(ctx, -26, -64, 6, 8, fur);
  px(ctx, -28, -58, 8, 10, '#d7f6ff');
  px(ctx, -26, -56, 4, 6, '#ffffff');
  px(ctx, -25, -54, 2, 3, pal.glow);
  px(ctx, 30, -42, 6, 6, '#9ad8ee');
  px(ctx, 31, -41, 4, 4, '#ffffff');
  px(ctx, 32, -40, 2, 2, pal.glow);
  px(ctx, -22, -30, 8, 12, fur);
  px(ctx, -20, -28, 4, 8, '#d7f6ff');
  px(ctx, -19, -26, 2, 4, '#ffffff');
  px(ctx, 10, -28, 8, 12, fur);
  px(ctx, 12, -26, 4, 8, '#d7f6ff');
  px(ctx, 13, -24, 2, 3, '#ffffff');
  px(ctx, 36, -42, 8, 8, '#9ad8ee');
  px(ctx, 38, -40, 4, 4, '#ffffff');
  px(ctx, 39, -39, 2, 2, pal.glow);
  px(ctx, 28, -42, 10, 6, '#9ad8ee');
  px(ctx, 30, -40, 6, 3, '#ffffff');
  px(ctx, 32, -39, 2, 2, pal.glow);
}

function drawStormArcher(ctx, pal, bob, slash, t) {
  const spark = Math.sin(t * 10) * 1.2;
  cape(ctx, pal, t * 1.15, -24, -46, 12, 32);
  px(ctx, -30, -62, 10, 26, pal.secondary);
  px(ctx, -28, -74, 3, 16, pal.accent);
  px(ctx, -24, -76, 3, 18, pal.glow);
  px(ctx, -20, -72, 3, 14, pal.metal);
  px(ctx, -26, -50, 8, 4, pal.accent);
  px(ctx, -22, -48, 10, 4, pal.metal);
  px(ctx, -14, -46, 8, 3, pal.accent);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  px(ctx, -8, -34, 16, 4, pal.accent);
  px(ctx, -10, -28, 6, 8, pal.glow);
  px(ctx, 4, -28, 6, 8, pal.accent);
  arms(ctx, pal, -40, slash ? 8 : 0);
  px(ctx, 10, -38, 10, 6, pal.primary);
  px(ctx, 18, -40, 6, 8, pal.skin);
  px(ctx, -18, -64, 8, 14, pal.accent);
  px(ctx, -16, -72, 6, 10, pal.glow);
  px(ctx, -14, -66, 28, 16, pal.primary);
  px(ctx, -12, -74, 24, 10, pal.secondary);
  px(ctx, -10, -84, 7, 12, pal.accent);
  px(ctx, -6, -92, 6, 10, pal.glow);
  px(ctx, 1, -88, 6, 10, pal.metal);
  px(ctx, 6, -82, 4, 8, pal.accent);
  px(ctx, -10, -56, 20, 14, pal.skin);
  eyes(ctx, -8, -53, '#1a1420');
  px(ctx, -26, -58, 4, 16, pal.accent);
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
  px(ctx, 18, -46, 4, 12, pal.accent);
  if (slash) {
    px(ctx, 20, -40, 20, 3, pal.glow);
    px(ctx, 38, -42, 8, 6, pal.accent);
    px(ctx, 44, -40, 6, 3, '#ffffff');
  }
  px(ctx, 20, -42, 10, 8, pal.metal);
  px(ctx, 22, -40, 6, 4, pal.skin);
  px(ctx, 26, -50, 4, 10, pal.glow);
  px(ctx, 28, -54, 3, 6, pal.accent);
  px(ctx, -30, -64, 12, 4, pal.metal);
  px(ctx, -28, -66, 8, 3, pal.accent);
  px(ctx, -8, -90, 5, 10, pal.glow);
  px(ctx, -6, -96, 4, 8, pal.accent);
  px(ctx, 16, -36, 8, 6, pal.accent);
  px(ctx, 18, -34, 4, 3, pal.glow);
  px(ctx, 19, -33, 2, 2, '#ffffff');
  px(ctx, -20, -50, 8, 6, pal.glow);
  px(ctx, -18, -48, 4, 3, pal.accent);
  px(ctx, -17, -47, 2, 2, '#ffffff');
  px(ctx, 24, -38, 4, 6, pal.accent);
  px(ctx, 25, -36, 2, 2, '#ffffff');
  px(ctx, -14, -4 + bob, 4, 4, pal.glow);
  px(ctx, 12, -4 - bob, 4, 4, pal.accent);
  px(ctx, -16, -2 + bob, 3, 3, '#ffffff');
  px(ctx, 14, -2 - bob, 3, 3, '#ffffff');
  px(ctx, 16, -34, 8, 6, pal.accent);
  px(ctx, 18, -32, 4, 3, pal.glow);
  px(ctx, 19, -31, 2, 2, '#ffffff');
  px(ctx, -28, -52, 8, 6, pal.accent);
  px(ctx, -26, -50, 4, 3, pal.glow);
  px(ctx, -25, -49, 2, 2, '#ffffff');
  px(ctx, -22, -50, 6, 4, pal.metal);
  px(ctx, 18, -38, 6, 6, pal.accent);
  px(ctx, 20, -36, 3, 3, pal.glow);
  px(ctx, 21, -35, 2, 2, '#ffffff');
  px(ctx, -18, -48, 8, 6, pal.accent);
  px(ctx, -16, -46, 4, 3, pal.glow);
  px(ctx, -15, -45, 2, 2, '#ffffff');
  px(ctx, -12, -46, 6, 3, pal.metal);
  px(ctx, 16, -80, 8, 6, pal.accent);
  px(ctx, 18, -78, 4, 3, pal.glow);
  px(ctx, 16, -10, 8, 6, pal.accent);
  px(ctx, 18, -8, 4, 3, pal.glow);
  px(ctx, -14, -10 + bob, 8, 8, pal.accent);
  px(ctx, -12, -8 + bob, 4, 4, pal.glow);
  px(ctx, -11, -7 + bob, 2, 2, '#ffffff');
  px(ctx, 6, -10 - bob, 8, 8, pal.accent);
  px(ctx, 8, -8 - bob, 4, 4, pal.glow);
  px(ctx, 9, -7 - bob, 2, 2, '#ffffff');
  px(ctx, -16, -66, 32, 3, pal.accent);
  px(ctx, -8, -68, 8, 3, pal.glow);
  px(ctx, 4, -68, 6, 3, pal.metal);
  px(ctx, 8, -28, 8, 10, pal.secondary);
  px(ctx, 10, -26, 4, 6, pal.glow);
  px(ctx, 11, -24, 2, 3, pal.accent);
  px(ctx, -22, -28, 8, 10, pal.secondary);
  px(ctx, -20, -26, 4, 6, pal.glow);
  px(ctx, -19, -24, 2, 2, pal.accent);
  px(ctx, -32, -78, 12, 4, pal.metal);
  px(ctx, -30, -80, 8, 3, pal.accent);
  px(ctx, -28, -82, 4, 3, pal.glow);
  px(ctx, -32, -46, 10, 4, pal.metal);
  px(ctx, -30, -44, 6, 2, pal.accent);
  px(ctx, -28, -43, 2, 2, pal.glow);
}

function drawShadowRogue(ctx, pal, bob, slash, t) {
  const scarf = Math.sin(t * 8) * 1.6;
  cape(ctx, pal, t * 1.2, -14, -36, 8, 18);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -42, 22, 24);
  px(ctx, -8, -32, 16, 3, pal.accent);
  px(ctx, -10, -26, 6, 6, pal.secondary);
  px(ctx, 4, -26, 6, 6, pal.secondary);
  arms(ctx, pal, -38, slash ? 6 : 0);
  px(ctx, -18, -68, 36, 16, pal.secondary);
  px(ctx, -14, -76, 28, 10, pal.secondary);
  px(ctx, -10, -82, 20, 8, pal.primary);
  px(ctx, -6, -86, 12, 6, pal.secondary);
  px(ctx, -18, -64, 8, 10, pal.primary);
  px(ctx, 10, -64, 8, 10, pal.primary);
  px(ctx, -10, -56, 20, 16, pal.skin);
  px(ctx, -8, -44, 16, 8, pal.skin);
  eyes(ctx, -9, -53, '#1a1420');
  px(ctx, -5, -42, 10, 3, '#5a3a32');
  px(ctx, -3, -41, 6, 2, '#c48a78');
  px(ctx, 8, -40, 12, 5, pal.cape);
  px(ctx, 16 + scarf, -38, 8, 4, shade(pal.cape, 18));
  px(ctx, 20 + scarf, -36, 5, 3, shade(pal.cape, 28));
  px(ctx, -12, -34, 24, 3, pal.secondary);
  px(ctx, -4, -32, 8, 4, pal.accent);
  px(ctx, -16, -28, 6, 6, pal.skin);
  px(ctx, 10, -28, 6, 6, pal.skin);
  px(ctx, -20, -28, 6, 18, '#2a2438');
  px(ctx, -19, -26, 4, 14, pal.metal);
  px(ctx, -18, -24, 2, 10, '#ffffff');
  px(ctx, -21, -30, 8, 4, pal.accent);
  px(ctx, -18, -12, 3, 8, pal.metal);
  px(ctx, -17, -4, 2, 4, '#ffffff');
  px(ctx, 14, -28, 6, 18, '#2a2438');
  px(ctx, 15, -26, 4, 14, pal.metal);
  px(ctx, 16, -24, 2, 10, '#ffffff');
  px(ctx, 13, -30, 8, 4, pal.accent);
  px(ctx, 16, -12, 3, 8, pal.metal);
  px(ctx, 17, -4, 2, 4, '#ffffff');
  if (slash) {
    px(ctx, 22, -28, 18, 5, pal.metal);
    px(ctx, 38, -27, 4, 3, '#ffffff');
    px(ctx, -34, -28, 16, 5, pal.metal);
    px(ctx, -38, -27, 4, 3, '#ffffff');
  }
  px(ctx, -11, -56, 22, 5, pal.secondary);
  px(ctx, -10, -42, 20, 8, pal.skin);
  px(ctx, -5, -42, 10, 3, '#5a3a32');
  px(ctx, -3, -41, 6, 2, '#c48a78');
  px(ctx, 8, -38, 12, 5, pal.cape);
  px(ctx, 6, -32, 8, 8, pal.secondary);
  px(ctx, 8, -30, 4, 4, pal.accent);
  px(ctx, -14, -30, 8, 8, pal.secondary);
  px(ctx, -12, -28, 4, 4, pal.accent);
  px(ctx, -3, -84, 6, 4, pal.accent);
  px(ctx, -1, -82, 2, 2, pal.glow);
  px(ctx, -16, -24, 6, 8, pal.secondary);
  px(ctx, 10, -24, 6, 8, pal.secondary);
  px(ctx, -15, -22, 4, 4, pal.accent);
  px(ctx, 11, -22, 4, 4, pal.glow);
  px(ctx, 10, -38, 4, 4, pal.accent);
  px(ctx, 11, -37, 2, 2, pal.glow);
  px(ctx, -10, -36, 20, 3, pal.secondary);
  px(ctx, -2, -34, 4, 8, pal.metal);
  px(ctx, -1, -32, 2, 4, '#ffffff');
  px(ctx, 4, -35, 3, 6, pal.accent);
  px(ctx, -8, -28, 8, 8, pal.secondary);
  px(ctx, -6, -26, 4, 4, pal.accent);
  px(ctx, -5, -25, 2, 2, pal.glow);
  px(ctx, -18, -22, 5, 10, pal.secondary);
  px(ctx, -17, -20, 3, 6, pal.metal);
  px(ctx, 13, -22, 5, 10, pal.secondary);
  px(ctx, 14, -20, 3, 6, pal.metal);
  px(ctx, -8, -22, 8, 8, pal.secondary);
  px(ctx, -6, -20, 4, 4, pal.accent);
  px(ctx, -5, -19, 2, 2, pal.glow);
  px(ctx, 8, -26, 6, 10, pal.secondary);
  px(ctx, 9, -24, 4, 6, pal.metal);
  px(ctx, 10, -22, 2, 3, '#ffffff');
  px(ctx, 7, -28, 8, 3, pal.accent);
  px(ctx, -8, -26, 6, 10, pal.secondary);
  px(ctx, -7, -24, 4, 6, pal.glow);
  px(ctx, -6, -22, 2, 3, pal.accent);
  px(ctx, -8, -28, 6, 3, pal.metal);
  px(ctx, 10, -18, 8, 10, pal.secondary);
  px(ctx, 12, -16, 4, 6, pal.metal);
  px(ctx, 13, -14, 2, 3, pal.accent);
  px(ctx, 11, -20, 6, 3, pal.glow);
  px(ctx, -14, -8, 8, 4, pal.secondary);
  px(ctx, 6, -8, 8, 4, pal.secondary);
  px(ctx, -12, -6, 4, 2, pal.accent);
  px(ctx, 8, -6, 4, 2, pal.glow);
  px(ctx, 8, -24, 8, 10, pal.secondary);
  px(ctx, 10, -22, 4, 6, pal.metal);
  px(ctx, 11, -20, 2, 3, pal.accent);
  px(ctx, -16, -18, 8, 10, pal.secondary);
  px(ctx, -14, -16, 4, 6, pal.metal);
  px(ctx, -13, -14, 2, 2, pal.accent);
  px(ctx, -21, -32, 6, 4, pal.accent);
  px(ctx, 15, -32, 6, 4, pal.glow);
  px(ctx, 8, -38, 6, 6, pal.accent);
  px(ctx, 10, -36, 3, 3, pal.glow);
  px(ctx, 11, -35, 2, 2, '#ffffff');
  eyes(ctx, -9, -53, '#1a1420');
}

function drawGroveDruid(ctx, pal, bob, slash, t) {
  const leaf = Math.sin(t * 4) * 1.2;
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
  px(ctx, -26, -112, 8, 16, pal.glow);
  px(ctx, 18, -112, 8, 16, pal.glow);
  px(ctx, -30, -108 + leaf, 6, 6, pal.accent);
  px(ctx, 24, -108 - leaf, 6, 6, pal.accent);
  px(ctx, -4, -108, 8, 32, pal.glow);
  px(ctx, -2, -118, 4, 12, pal.accent);
  px(ctx, -18, -86, 8, 6, pal.accent);
  px(ctx, 10, -86, 8, 6, pal.accent);
  px(ctx, -12, -40, 8, 8, pal.glow);
  px(ctx, 6, -38, 6, 6, pal.accent);
  px(ctx, -9, -56, 18, 12, pal.skin);
  eyes(ctx, -7, -53, '#1a1420');
  px(ctx, 16, -62, 5, 46, pal.secondary);
  px(ctx, 14, -70, 10, 12, pal.glow);
  px(ctx, 16, -76, 6, 8, pal.accent);
  px(ctx, 12, -66, 4, 4, '#f0d36a');
  px(ctx, 18, -78, 8, 6, pal.accent);
  px(ctx, 20, -58, 8, 10, pal.glow);
  px(ctx, 22, -62, 4, 6, pal.accent);
  px(ctx, 18, -50, 10, 8, pal.accent);
  px(ctx, 20, -46, 6, 6, pal.glow);
  px(ctx, -28, -28, 8, 18, pal.secondary);
  px(ctx, -26, -36, 6, 10, pal.glow);
  px(ctx, -24, -40, 4, 6, pal.accent);
  px(ctx, 16, -48, 6, 10, pal.glow);
  px(ctx, 18, -44, 4, 6, pal.accent);
  px(ctx, -6, -78, 12, 6, pal.accent);
  px(ctx, -4, -76, 8, 3, pal.glow);
  px(ctx, 10, -32, 8, 8, pal.glow);
  px(ctx, 12, -30, 4, 4, pal.accent);
  px(ctx, 16, -52, 6, 8, pal.accent);
  px(ctx, 17, -50, 4, 4, pal.glow);
  px(ctx, -8, -26, 8, 8, pal.secondary);
  px(ctx, -6, -24, 4, 4, pal.glow);
  px(ctx, -4, -22, 3, 3, pal.accent);
  px(ctx, 8, -26, 8, 8, pal.secondary);
  px(ctx, 10, -24, 4, 4, pal.glow);
  px(ctx, 11, -23, 2, 2, pal.accent);
  px(ctx, -20, -24, 8, 10, pal.secondary);
  px(ctx, -18, -22, 4, 6, pal.glow);
  px(ctx, -17, -20, 2, 3, pal.accent);
  px(ctx, 10, -28, 8, 6, pal.accent);
  px(ctx, 12, -26, 4, 3, pal.glow);
  px(ctx, -18, -32, 8, 8, pal.secondary);
  px(ctx, -16, -30, 4, 4, pal.glow);
  px(ctx, -15, -28, 2, 2, pal.accent);
  px(ctx, 10, -32, 8, 8, pal.secondary);
  px(ctx, 12, -30, 4, 4, pal.glow);
  px(ctx, 13, -28, 2, 2, pal.accent);
  px(ctx, -22, -22, 8, 10, pal.secondary);
  px(ctx, -20, -20, 4, 6, pal.glow);
  px(ctx, -19, -18, 2, 3, pal.accent);
  if (slash) px(ctx, 18, -40, 18, 5, pal.accent);
  px(ctx, 8, -24, 8, 8, pal.secondary);
  px(ctx, 10, -22, 4, 4, pal.glow);
  px(ctx, 11, -20, 2, 2, pal.accent);
  px(ctx, -22, -48, 8, 8, pal.secondary);
  px(ctx, -20, -46, 4, 4, pal.glow);
  px(ctx, -19, -44, 2, 2, pal.accent);
  px(ctx, 8, -18, 8, 8, pal.secondary);
  px(ctx, 10, -16, 4, 4, pal.glow);
  px(ctx, 11, -14, 2, 2, pal.accent);
  px(ctx, 12, -48, 8, 8, pal.accent);
  px(ctx, 14, -46, 4, 4, pal.glow);
  px(ctx, 15, -44, 2, 2, pal.secondary);
  px(ctx, -16, -24, 8, 8, pal.secondary);
  px(ctx, -14, -22, 4, 4, pal.glow);
  px(ctx, -13, -20, 2, 2, pal.accent);
  eyes(ctx, -7, -53, '#1a1420');
}

function drawIronGolem(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, true, 16);
  px(ctx, -16, -8 + bob, 14, 8, shade(pal.secondary, -16));
  px(ctx, 3, -8 - bob, 14, 8, shade(pal.secondary, -16));
  px(ctx, -18, -4 + bob, 8, 4, pal.metal);
  px(ctx, 11, -4 - bob, 8, 4, pal.metal);
  torso(ctx, pal, -50, 36, 34);
  px(ctx, -10, -42, 20, 14, pal.metal);
  px(ctx, -6, -38, 12, 8, pal.glow);
  px(ctx, -4, -36, 8, 4, pal.accent);
  px(ctx, -34, -50, 18, 20, pal.metal);
  px(ctx, 16, -50, 18, 20, pal.metal);
  px(ctx, -36, -32, 16, 16, shade(pal.metal, -12));
  px(ctx, 20, -32, 16, 16, shade(pal.metal, -12));
  px(ctx, -38, -28, 7, 7, pal.accent);
  px(ctx, 31, -28, 7, 7, pal.accent);
  px(ctx, -8, -46, 16, 4, pal.secondary);
  px(ctx, -12, -68, 24, 16, pal.metal);
  px(ctx, -10, -82, 20, 14, pal.secondary);
  px(ctx, -6, -86, 12, 5, pal.metal);
  px(ctx, -10, -60, 8, 7, pal.glow);
  px(ctx, 2, -60, 8, 7, pal.glow);
  eyes(ctx, -8, -59, '#1a1420');
  px(ctx, -8, -40, 16, 4, pal.accent);
  px(ctx, -28, -48, 8, 8, pal.accent);
  px(ctx, 20, -48, 8, 8, pal.accent);
  px(ctx, -8, -52, 16, 4, pal.metal);
  px(ctx, -4, -56, 8, 4, pal.glow);
  px(ctx, -30, -52, 8, 8, pal.accent);
  px(ctx, 22, -52, 8, 8, pal.accent);
  px(ctx, -6, -48, 12, 4, pal.accent);
  px(ctx, -3, -46, 6, 4, pal.glow);
  px(ctx, -8, -74, 16, 4, pal.metal);
  px(ctx, -4, -76, 8, 3, pal.accent);
  px(ctx, -16, -12 + bob, 12, 6, pal.metal);
  px(ctx, 5, -12 - bob, 12, 6, pal.metal);
  px(ctx, -12, -10 + bob, 4, 3, pal.accent);
  px(ctx, 9, -10 - bob, 4, 3, pal.glow);
  px(ctx, -8, -36, 16, 6, pal.metal);
  px(ctx, -4, -34, 8, 3, pal.accent);
  px(ctx, -14, -12 + bob, 10, 6, pal.metal);
  px(ctx, 5, -12 - bob, 10, 6, pal.metal);
  px(ctx, -12, -10 + bob, 4, 3, pal.accent);
  px(ctx, 7, -10 - bob, 4, 3, pal.glow);
  px(ctx, -8, -28, 16, 4, pal.metal);
  px(ctx, -4, -26, 8, 3, pal.accent);
  px(ctx, -2, -25, 4, 2, pal.glow);
  px(ctx, -22, -44, 8, 8, pal.metal);
  px(ctx, -20, -42, 4, 4, pal.accent);
  px(ctx, 16, -44, 8, 8, pal.metal);
  px(ctx, 18, -42, 4, 4, pal.glow);
  px(ctx, 8, -22, 10, 8, pal.metal);
  px(ctx, 10, -20, 6, 4, pal.accent);
  px(ctx, -24, -28, 10, 10, pal.metal);
  px(ctx, -22, -26, 6, 6, pal.accent);
  px(ctx, -20, -24, 3, 3, pal.glow);
  px(ctx, 16, -28, 10, 10, pal.metal);
  px(ctx, 18, -26, 6, 6, pal.accent);
  px(ctx, 20, -24, 3, 3, pal.glow);
  if (slash) {
    px(ctx, 18, -36, 20, 16, pal.metal);
    px(ctx, 34, -34, 14, 14, pal.glow);
  }
  px(ctx, -28, -22, 10, 10, pal.metal);
  px(ctx, -26, -20, 6, 6, pal.accent);
  px(ctx, -24, -18, 3, 3, pal.glow);
  px(ctx, 8, -22, 10, 8, pal.metal);
  px(ctx, 10, -20, 6, 4, pal.accent);
  px(ctx, 12, -18, 3, 2, pal.glow);
  px(ctx, -8, -46, 16, 6, pal.metal);
  px(ctx, -4, -44, 8, 3, pal.accent);
  px(ctx, -2, -43, 4, 2, pal.glow);
  px(ctx, -8, -18, 16, 6, pal.metal);
  px(ctx, -4, -16, 8, 3, pal.accent);
  px(ctx, -2, -15, 4, 2, pal.glow);
  px(ctx, 16, -52, 12, 10, pal.metal);
  px(ctx, 18, -50, 8, 6, pal.accent);
  px(ctx, 20, -48, 4, 3, pal.glow);
  px(ctx, 16, -22, 10, 8, pal.metal);
  px(ctx, 18, -20, 6, 4, pal.accent);
  px(ctx, 20, -18, 3, 2, pal.glow);
  eyes(ctx, -8, -59, '#1a1420');
}

function drawSkyMonk(ctx, pal, bob, slash, t) {
  const halo = Math.sin(t * 5) * 1.1;
  cape(ctx, pal, t * 1.1, -20, -44, 10, 28);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 22, 26);
  px(ctx, -8, -34, 16, 4, pal.accent);
  px(ctx, -14, -40, 6, 16, pal.glow);
  px(ctx, 8, -40, 6, 16, pal.accent);
  arms(ctx, pal, -40, slash ? 8 : 0);
  px(ctx, -12, -64, 24, 14, pal.skin);
  px(ctx, -10, -72, 20, 10, pal.secondary);
  px(ctx, -20, -82 + halo, 40, 4, pal.glow);
  px(ctx, -14, -88 + halo, 28, 4, pal.accent);
  px(ctx, -8, -94 + halo, 16, 4, pal.glow);
  px(ctx, -4, -100, 8, 6, pal.accent);
  px(ctx, -16, -42, 8, 10, pal.glow);
  px(ctx, 8, -42, 8, 10, pal.accent);
  eyes(ctx, -6, -59, '#1a1420');
  px(ctx, -8, -48, 16, 3, pal.metal);
  px(ctx, -10, -28, 6, 8, pal.glow);
  px(ctx, 4, -28, 6, 8, pal.accent);
  px(ctx, -6, -36, 12, 4, pal.metal);
  px(ctx, -16, -28, 6, 4, pal.glow);
  px(ctx, 10, -28, 6, 4, pal.accent);
  px(ctx, -10, -44, 20, 3, pal.metal);
  px(ctx, -6, -42, 4, 4, pal.glow);
  px(ctx, 2, -42, 4, 4, pal.accent);
  px(ctx, -10, -30, 20, 4, pal.secondary);
  px(ctx, -3, -28, 6, 6, pal.glow);
  px(ctx, 12, -28, 6, 6, pal.glow);
  px(ctx, 13, -26, 4, 3, pal.accent);
  px(ctx, -6, -68, 12, 4, pal.accent);
  px(ctx, -3, -70, 6, 3, pal.glow);
  px(ctx, -8, -32, 16, 5, pal.secondary);
  px(ctx, -3, -30, 6, 6, pal.glow);
  px(ctx, 12, -28, 6, 6, pal.accent);
  px(ctx, 13, -26, 4, 3, pal.glow);
  px(ctx, -8, -24, 16, 3, pal.metal);
  px(ctx, -6, -22, 4, 4, pal.glow);
  px(ctx, 2, -22, 4, 4, pal.accent);
  px(ctx, -18, -32, 6, 8, pal.glow);
  px(ctx, -16, -30, 3, 4, pal.accent);
  px(ctx, 10, -26, 8, 6, pal.metal);
  px(ctx, 12, -24, 4, 3, pal.glow);
  px(ctx, 13, -23, 2, 2, pal.accent);
  px(ctx, -8, -22, 16, 4, pal.secondary);
  px(ctx, -3, -20, 6, 6, pal.glow);
  px(ctx, -16, -28, 8, 8, pal.secondary);
  px(ctx, -14, -26, 4, 4, pal.glow);
  px(ctx, -13, -24, 2, 2, pal.accent);
  px(ctx, 10, -28, 8, 8, pal.secondary);
  px(ctx, 12, -26, 4, 4, pal.glow);
  px(ctx, 13, -24, 2, 2, pal.accent);
  px(ctx, -20, -22, 8, 8, pal.secondary);
  px(ctx, -18, -20, 4, 4, pal.glow);
  px(ctx, -17, -18, 2, 2, pal.accent);
  if (slash) px(ctx, 14, -42, 18, 6, pal.glow);
  px(ctx, 8, -24, 8, 8, pal.secondary);
  px(ctx, 10, -22, 4, 4, pal.glow);
  px(ctx, 11, -20, 2, 2, pal.accent);
  px(ctx, 10, -48, 8, 8, pal.secondary);
  px(ctx, 12, -46, 4, 4, pal.glow);
  px(ctx, 13, -44, 2, 2, pal.accent);
  px(ctx, -8, -18, 8, 8, pal.secondary);
  px(ctx, -6, -16, 4, 4, pal.glow);
  px(ctx, -5, -14, 2, 2, pal.accent);
  px(ctx, -18, -48, 8, 8, pal.secondary);
  px(ctx, -16, -46, 4, 4, pal.glow);
  px(ctx, -15, -44, 2, 2, pal.accent);
  px(ctx, -16, -22, 8, 8, pal.secondary);
  px(ctx, -14, -20, 4, 4, pal.glow);
  px(ctx, -13, -18, 2, 2, pal.accent);
  eyes(ctx, -6, -59, '#1a1420');
}

function drawTideMage(ctx, pal, bob, slash, t) {
  const drip = Math.sin(t * 6) * 1.2;
  cape(ctx, pal, t, -22, -48, 12, 34);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  px(ctx, -8, -32, 16, 6, pal.glow);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -12, -66, 24, 16, pal.primary);
  px(ctx, -10, -80, 20, 16, pal.secondary);
  px(ctx, -8, -100, 16, 22, pal.primary);
  px(ctx, -4, -114, 8, 16, pal.glow);
  px(ctx, -2, -122, 4, 10, '#ffffff');
  px(ctx, -10, -86, 20, 4, pal.glow);
  px(ctx, 8, -70, 6, 8, pal.accent);
  px(ctx, -10, -58, 20, 14, pal.skin);
  eyes(ctx, -8, -55, '#1a1420');
  px(ctx, 16, -74, 5, 52, pal.metal);
  px(ctx, 14, -86, 10, 14, pal.glow);
  px(ctx, 16, -84, 6, 8, '#ffffff');
  px(ctx, 18, -90 + drip, 4, 6, pal.accent);
  px(ctx, -12, -82, 24, 4, pal.glow);
  px(ctx, -2, -118, 4, 6, '#ffffff');
  px(ctx, 22, -62 + drip, 8, 8, pal.glow);
  px(ctx, 24, -60 + drip, 4, 4, '#ffffff');
  px(ctx, -8, -30, 16, 4, pal.metal);
  px(ctx, -3, -32, 6, 6, pal.accent);
  px(ctx, 18, -70, 4, 8, pal.glow);
  px(ctx, 19, -64, 3, 4, '#ffffff');
  px(ctx, -6, -72, 12, 4, pal.glow);
  px(ctx, -3, -74, 6, 3, '#ffffff');
  px(ctx, 16, -58, 6, 8, pal.accent);
  px(ctx, 17, -56, 4, 4, pal.glow);
  px(ctx, 16, -50, 6, 6, pal.glow);
  px(ctx, 17, -48, 4, 3, '#ffffff');
  px(ctx, -16, -28, 8, 10, pal.secondary);
  px(ctx, -14, -26, 4, 6, pal.glow);
  px(ctx, -13, -24, 2, 3, '#ffffff');
  px(ctx, 8, -28, 8, 8, pal.secondary);
  px(ctx, 10, -26, 4, 4, pal.glow);
  px(ctx, 11, -25, 2, 2, '#ffffff');
  px(ctx, -18, -24, 8, 10, pal.secondary);
  px(ctx, -16, -22, 4, 6, pal.glow);
  px(ctx, -15, -20, 2, 3, '#ffffff');
  px(ctx, 16, -28, 6, 10, pal.glow);
  px(ctx, 17, -20, 4, 6, '#ffffff');
  px(ctx, 18, -22, 6, 8, pal.glow);
  px(ctx, 19, -20, 4, 4, '#ffffff');
  px(ctx, 18, -62, 6, 8, pal.glow);
  px(ctx, 19, -60, 4, 4, '#ffffff');
  px(ctx, -22, -22, 8, 10, pal.secondary);
  px(ctx, -20, -20, 4, 6, pal.glow);
  px(ctx, -19, -18, 2, 3, '#ffffff');
  if (slash) px(ctx, 20, -50, 12, 8, pal.glow);
  px(ctx, -18, -24, 8, 10, pal.secondary);
  px(ctx, -16, -22, 4, 6, pal.glow);
  px(ctx, -15, -20, 2, 3, '#ffffff');
  px(ctx, 18, -58, 6, 10, pal.glow);
  px(ctx, 19, -56, 4, 6, pal.accent);
  px(ctx, 20, -54, 2, 3, '#ffffff');
  px(ctx, 8, -18, 8, 10, pal.secondary);
  px(ctx, 10, -16, 4, 6, pal.glow);
  px(ctx, 11, -14, 2, 3, '#ffffff');
  px(ctx, 12, -48, 8, 8, pal.glow);
  px(ctx, 14, -46, 4, 4, pal.accent);
  px(ctx, 15, -44, 2, 2, '#ffffff');
  px(ctx, 16, -22, 8, 8, pal.glow);
  px(ctx, 18, -20, 4, 4, pal.accent);
  px(ctx, 19, -18, 2, 2, '#ffffff');
  eyes(ctx, -8, -55, '#1a1420');
}

function drawBoneReaper(ctx, pal, bob, slash, t) {
  const wisp = Math.sin(t * 5) * 1.4;
  cape(ctx, pal, t * 0.8, -24, -50, 14, 36);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -12, -70, 24, 20, '#f4efe4');
  px(ctx, -14, -80, 28, 12, pal.secondary);
  px(ctx, -10, -88, 20, 10, pal.primary);
  px(ctx, -6, -96, 12, 8, pal.secondary);
  px(ctx, -2, -102, 4, 6, pal.glow);
  px(ctx, -9, -62, 7, 7, '#1a1420');
  px(ctx, 2, -62, 7, 7, '#1a1420');
  px(ctx, -7, -60, 2, 2, pal.glow);
  px(ctx, 4, -60, 2, 2, pal.glow);
  px(ctx, -4, -52, 8, 3, '#1a1420');
  px(ctx, 18, -82, 6, 60, pal.metal);
  px(ctx, 20, -94, 26, 10, pal.glow);
  px(ctx, 40, -90, 10, 8, pal.accent);
  px(ctx, 46, -84, 5, 10, pal.glow);
  px(ctx, -16, -78, 6, 10, pal.glow);
  px(ctx, 10, -78, 6, 10, pal.glow);
  px(ctx, -22, -44 + wisp, 6, 8, pal.glow);
  px(ctx, -6, -48, 12, 3, pal.metal);
  px(ctx, -22, -36, 8, 10, pal.glow);
  px(ctx, -20, -34, 4, 6, pal.accent);
  px(ctx, -26, -48, 8, 12, pal.metal);
  px(ctx, -24, -46, 4, 6, pal.glow);
  px(ctx, -18, -40, 4, 10, pal.metal);
  px(ctx, -16, -32, 4, 6, pal.glow);
  px(ctx, -14, -38, 4, 8, pal.metal);
  px(ctx, -4, -78, 8, 4, pal.metal);
  px(ctx, -2, -80, 4, 3, pal.glow);
  px(ctx, -28, -42, 6, 10, pal.metal);
  px(ctx, -26, -40, 3, 6, pal.glow);
  px(ctx, -20, -30, 6, 8, pal.metal);
  px(ctx, -19, -28, 4, 4, pal.glow);
  px(ctx, -8, -28, 6, 4, pal.metal);
  px(ctx, -6, -26, 4, 8, pal.glow);
  px(ctx, -5, -22, 2, 3, pal.accent);
  px(ctx, 8, -28, 8, 8, pal.metal);
  px(ctx, 10, -26, 4, 4, pal.glow);
  px(ctx, 11, -25, 2, 2, pal.accent);
  px(ctx, 12, -24, 8, 10, pal.metal);
  px(ctx, 14, -22, 4, 6, pal.glow);
  px(ctx, 15, -20, 2, 3, pal.accent);
  px(ctx, -8, -22, 8, 8, pal.metal);
  px(ctx, -6, -20, 4, 4, pal.glow);
  px(ctx, -22, -26, 8, 10, pal.metal);
  px(ctx, -20, -24, 4, 6, pal.glow);
  px(ctx, -19, -22, 2, 3, pal.accent);
  px(ctx, 10, -26, 8, 10, pal.metal);
  px(ctx, 12, -24, 4, 6, pal.glow);
  px(ctx, 13, -22, 2, 3, pal.accent);
  px(ctx, -24, -22, 8, 10, pal.metal);
  px(ctx, -22, -20, 4, 6, pal.glow);
  px(ctx, -21, -18, 2, 3, pal.accent);
  if (slash) px(ctx, 16, -40, 24, 6, pal.glow);
  px(ctx, 8, -24, 8, 8, pal.metal);
  px(ctx, 10, -22, 4, 4, pal.glow);
  px(ctx, 11, -20, 2, 2, pal.accent);
  px(ctx, -28, -48, 8, 10, pal.metal);
  px(ctx, -26, -46, 4, 6, pal.glow);
  px(ctx, -25, -44, 2, 3, pal.accent);
  px(ctx, 8, -18, 8, 8, pal.metal);
  px(ctx, 10, -16, 4, 4, pal.glow);
  px(ctx, 11, -14, 2, 2, pal.accent);
  px(ctx, 12, -48, 8, 8, pal.metal);
  px(ctx, 14, -46, 4, 4, pal.glow);
  px(ctx, 15, -44, 2, 2, pal.accent);
  px(ctx, -16, -22, 8, 8, pal.metal);
  px(ctx, -14, -20, 4, 4, pal.glow);
  px(ctx, -13, -18, 2, 2, pal.accent);
  eyes(ctx, -9, -56, '#1a1420');
}

function drawCrystalGuard(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -22, -46, 12, 32);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 26, 26);
  px(ctx, -8, -34, 16, 8, pal.glow);
  px(ctx, -4, -30, 8, 4, pal.accent);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -14, -68, 28, 16, pal.metal);
  px(ctx, -8, -80, 16, 12, pal.glow);
  px(ctx, -4, -90, 8, 12, pal.accent);
  px(ctx, -16, -76, 6, 10, pal.glow);
  px(ctx, 10, -76, 6, 10, pal.accent);
  px(ctx, -12, -58, 24, 10, '#163044');
  px(ctx, -10, -56, 8, 6, '#d8f8ff');
  px(ctx, 2, -56, 8, 6, '#d8f8ff');
  eyes(ctx, -9, -56, '#1a1420');
  px(ctx, -40, -54, 18, 34, pal.secondary);
  px(ctx, -38, -52, 14, 30, pal.metal);
  px(ctx, -34, -46, 7, 16, pal.glow);
  px(ctx, -36, -40, 4, 8, '#ffffff');
  px(ctx, -34, -44, 6, 6, pal.accent);
  px(ctx, -32, -36, 6, 10, pal.glow);
  px(ctx, -36, -58, 8, 8, pal.accent);
  px(ctx, -34, -56, 4, 4, '#ffffff');
  px(ctx, -22, -50, 8, 10, pal.glow);
  px(ctx, 14, -50, 8, 10, pal.accent);
  px(ctx, -32, -42, 6, 8, pal.glow);
  px(ctx, -31, -40, 4, 4, '#ffffff');
  px(ctx, -6, -70, 12, 4, pal.accent);
  px(ctx, -3, -72, 6, 3, '#ffffff');
  px(ctx, -28, -36, 10, 4, pal.metal);
  px(ctx, -26, -34, 6, 3, pal.glow);
  px(ctx, -34, -30, 6, 6, pal.accent);
  px(ctx, -33, -28, 4, 3, '#ffffff');
  px(ctx, 8, -26, 8, 8, pal.metal);
  px(ctx, 10, -24, 4, 4, pal.glow);
  px(ctx, 11, -22, 2, 2, '#ffffff');
  px(ctx, -8, -28, 8, 8, pal.metal);
  px(ctx, -6, -26, 4, 4, pal.glow);
  px(ctx, -5, -25, 2, 2, '#ffffff');
  px(ctx, 12, -24, 8, 10, pal.metal);
  px(ctx, 14, -22, 4, 6, pal.glow);
  px(ctx, 15, -20, 2, 3, '#ffffff');
  px(ctx, 8, -22, 8, 8, pal.glow);
  px(ctx, 10, -20, 4, 4, '#ffffff');
  px(ctx, -22, -26, 8, 10, pal.metal);
  px(ctx, -20, -24, 4, 6, pal.glow);
  px(ctx, -19, -22, 2, 3, '#ffffff');
  px(ctx, 10, -26, 8, 10, pal.metal);
  px(ctx, 12, -24, 4, 6, pal.glow);
  px(ctx, 13, -22, 2, 3, '#ffffff');
  px(ctx, -24, -22, 8, 10, pal.metal);
  px(ctx, -22, -20, 4, 6, pal.glow);
  px(ctx, -21, -18, 2, 3, '#ffffff');
  if (slash) px(ctx, 16, -40, 16, 8, pal.glow);
  px(ctx, -18, -24, 8, 10, pal.metal);
  px(ctx, -16, -22, 4, 6, pal.glow);
  px(ctx, -15, -20, 2, 3, '#ffffff');
  px(ctx, 12, -48, 8, 8, pal.metal);
  px(ctx, 14, -46, 4, 4, pal.glow);
  px(ctx, 15, -44, 2, 2, '#ffffff');
  px(ctx, -8, -18, 8, 8, pal.metal);
  px(ctx, -6, -16, 4, 4, pal.glow);
  px(ctx, -5, -14, 2, 2, '#ffffff');
  px(ctx, -22, -48, 8, 8, pal.metal);
  px(ctx, -20, -46, 4, 4, pal.glow);
  px(ctx, -19, -44, 2, 2, '#ffffff');
  px(ctx, 16, -22, 8, 8, pal.metal);
  px(ctx, 18, -20, 4, 4, pal.glow);
  px(ctx, 19, -18, 2, 2, '#ffffff');
  eyes(ctx, -9, -56, '#1a1420');
}

function drawVenomAssassin(ctx, pal, bob, slash, t) {
  const drip = Math.sin(t * 7) * 1.1;
  cape(ctx, pal, t * 1.2, -16, -40, 10, 24);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -42, 22, 24);
  arms(ctx, pal, -38, slash ? 6 : 0);
  px(ctx, -14, -66, 28, 16, pal.secondary);
  px(ctx, -26, -74, 12, 20, pal.accent);
  px(ctx, 14, -74, 12, 20, pal.accent);
  px(ctx, -30, -70, 6, 10, pal.glow);
  px(ctx, 24, -70, 6, 10, pal.glow);
  px(ctx, -8, -54, 16, 12, pal.skin);
  eyes(ctx, -7, -51, '#1a1420');
  px(ctx, -6, -44, 4, 4, pal.metal);
  px(ctx, 2, -44, 4, 4, pal.metal);
  px(ctx, -8, -40, 3, 7, pal.glow);
  px(ctx, 5, -40, 3, 7, pal.glow);
  px(ctx, -7, -34 + drip, 2, 4, pal.accent);
  px(ctx, 6, -34 - drip, 2, 4, pal.accent);
  px(ctx, -26, -36, 5, 18, pal.metal);
  px(ctx, 20, -36, 5, 18, pal.metal);
  px(ctx, 18, -48, 12, 4, pal.glow);
  px(ctx, -4, -42, 3, 6, pal.metal);
  px(ctx, 2, -42, 3, 6, pal.metal);
  px(ctx, 16, -42, 14, 4, pal.metal);
  px(ctx, 28, -44, 4, 6, pal.glow);
  px(ctx, -22, -30, 10, 6, pal.accent);
  px(ctx, -28, -28, 8, 4, pal.glow);
  px(ctx, -32, -26, 6, 3, pal.metal);
  px(ctx, -4, -38, 3, 6, pal.metal);
  px(ctx, 2, -38, 3, 6, pal.glow);
  px(ctx, -24, -32, 8, 6, pal.glow);
  px(ctx, -22, -30, 4, 3, pal.accent);
  px(ctx, -4, -68, 8, 4, pal.accent);
  px(ctx, -2, -70, 4, 3, pal.glow);
  px(ctx, -8, -36, 16, 4, pal.metal);
  px(ctx, -3, -34, 6, 4, pal.glow);
  px(ctx, -6, -32, 12, 4, pal.accent);
  px(ctx, -2, -30, 4, 3, pal.glow);
  px(ctx, -8, -38, 16, 3, pal.metal);
  px(ctx, -4, -36, 3, 6, pal.glow);
  px(ctx, 2, -36, 3, 6, pal.accent);
  px(ctx, 8, -28, 8, 8, pal.secondary);
  px(ctx, 10, -26, 4, 4, pal.glow);
  px(ctx, 11, -25, 2, 2, pal.accent);
  px(ctx, -18, -24, 8, 10, pal.secondary);
  px(ctx, -16, -22, 4, 6, pal.glow);
  px(ctx, -15, -20, 2, 3, pal.accent);
  px(ctx, 8, -22, 8, 8, pal.secondary);
  px(ctx, 10, -20, 4, 4, pal.glow);
  px(ctx, -22, -26, 8, 10, pal.secondary);
  px(ctx, -20, -24, 4, 6, pal.glow);
  px(ctx, -19, -22, 2, 3, pal.accent);
  px(ctx, 10, -26, 8, 10, pal.secondary);
  px(ctx, 12, -24, 4, 6, pal.glow);
  px(ctx, 13, -22, 2, 3, pal.accent);
  px(ctx, -22, -22, 8, 10, pal.secondary);
  px(ctx, -20, -20, 4, 6, pal.glow);
  px(ctx, -19, -18, 2, 3, pal.accent);
  if (slash) px(ctx, 16, -30, 14, 4, pal.glow);
  px(ctx, 8, -22, 8, 8, pal.secondary);
  px(ctx, 10, -20, 4, 4, pal.glow);
  px(ctx, 11, -18, 2, 2, pal.accent);
  px(ctx, -22, -46, 8, 8, pal.secondary);
  px(ctx, -20, -44, 4, 4, pal.glow);
  px(ctx, -19, -42, 2, 2, pal.accent);
  px(ctx, 8, -18, 8, 8, pal.secondary);
  px(ctx, 10, -16, 4, 4, pal.glow);
  px(ctx, 11, -14, 2, 2, pal.accent);
  px(ctx, 12, -46, 8, 8, pal.accent);
  px(ctx, 14, -44, 4, 4, pal.glow);
  px(ctx, 15, -42, 2, 2, pal.metal);
  px(ctx, -16, -22, 8, 8, pal.secondary);
  px(ctx, -14, -20, 4, 4, pal.glow);
  px(ctx, -13, -18, 2, 2, pal.accent);
  eyes(ctx, -7, -51, '#1a1420');
}

function drawSolarCleric(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -22, -46, 12, 32);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -10, -70, 20, 24, pal.skin);
  px(ctx, -20, -76, 40, 12, pal.metal);
  px(ctx, -14, -88, 28, 16, pal.glow);
  px(ctx, -22, -72, 44, 4, pal.accent);
  px(ctx, -8, -61, 5, 5, '#f4efe4');
  px(ctx, 3, -61, 5, 5, '#f4efe4');
  eyes(ctx, -7, -60, '#1a1420');
  px(ctx, -18, -92, 36, 4, pal.accent);
  px(ctx, -6, -98, 12, 6, pal.glow);
  px(ctx, -2, -104, 4, 6, '#ffffff');
  px(ctx, 16, -64, 5, 42, pal.metal);
  px(ctx, 14, -76, 10, 14, pal.glow);
  px(ctx, 16, -82, 6, 8, '#ffffff');
  px(ctx, -8, -108, 16, 4, pal.accent);
  px(ctx, -6, -36, 12, 8, pal.accent);
  px(ctx, -3, -34, 6, 4, pal.glow);
  px(ctx, 18, -70, 10, 10, pal.accent);
  px(ctx, 20, -68, 6, 6, pal.glow);
  px(ctx, -8, -32, 16, 4, pal.accent);
  px(ctx, -3, -30, 6, 6, pal.glow);
  px(ctx, 16, -78, 8, 8, pal.accent);
  px(ctx, 18, -76, 4, 4, pal.glow);
  px(ctx, -8, -36, 16, 4, pal.accent);
  px(ctx, -3, -34, 6, 3, pal.glow);
  px(ctx, -6, -40, 12, 6, pal.metal);
  px(ctx, -3, -38, 6, 4, pal.glow);
  px(ctx, -4, -28, 8, 8, pal.accent);
  px(ctx, -2, -26, 4, 4, pal.glow);
  px(ctx, -6, -42, 12, 3, pal.metal);
  px(ctx, -3, -40, 6, 6, pal.glow);
  px(ctx, -1, -38, 2, 2, '#ffffff');
  px(ctx, 8, -28, 8, 8, pal.accent);
  px(ctx, 10, -26, 4, 4, pal.glow);
  px(ctx, 11, -25, 2, 2, '#ffffff');
  px(ctx, -18, -24, 8, 10, pal.accent);
  px(ctx, -16, -22, 4, 6, pal.glow);
  px(ctx, -15, -20, 2, 3, '#ffffff');
  px(ctx, 8, -22, 8, 8, pal.accent);
  px(ctx, 10, -20, 4, 4, pal.glow);
  px(ctx, -20, -26, 8, 10, pal.accent);
  px(ctx, -18, -24, 4, 6, pal.glow);
  px(ctx, -17, -22, 2, 3, '#ffffff');
  px(ctx, 10, -26, 8, 10, pal.accent);
  px(ctx, 12, -24, 4, 6, pal.glow);
  px(ctx, 13, -22, 2, 3, '#ffffff');
  eyes(ctx, -7, -60, '#1a1420');
  px(ctx, -22, -22, 8, 10, pal.accent);
  px(ctx, -20, -20, 4, 6, pal.glow);
  px(ctx, -19, -18, 2, 3, '#ffffff');
  if (slash) px(ctx, 18, -44, 14, 8, pal.glow);
  px(ctx, 8, -22, 8, 8, pal.accent);
  px(ctx, 10, -20, 4, 4, pal.glow);
  px(ctx, 11, -18, 2, 2, '#ffffff');
  px(ctx, 10, -48, 8, 8, pal.accent);
  px(ctx, 12, -46, 4, 4, pal.glow);
  px(ctx, 13, -44, 2, 2, '#ffffff');
  px(ctx, -8, -18, 8, 8, pal.accent);
  px(ctx, -6, -16, 4, 4, pal.glow);
  px(ctx, -5, -14, 2, 2, '#ffffff');
  px(ctx, -20, -48, 8, 8, pal.accent);
  px(ctx, -18, -46, 4, 4, pal.glow);
  px(ctx, -17, -44, 2, 2, '#ffffff');
  px(ctx, 16, -22, 8, 8, pal.accent);
  px(ctx, 18, -20, 4, 4, pal.glow);
  px(ctx, 19, -18, 2, 2, '#ffffff');
  eyes(ctx, -7, -60, '#1a1420');
}

function drawGearTinker(ctx, pal, bob, slash, t) {
  const gear = Math.sin(t * 6) * 1.1;
  cape(ctx, pal, t, -20, -44, 10, 28);
  px(ctx, -30, -54, 12, 20, pal.secondary);
  px(ctx, -28, -58, 8, 8, pal.accent);
  px(ctx, -26, -50 + gear, 6, 6, pal.glow);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  px(ctx, -8, -34, 16, 6, pal.metal);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -12, -64, 24, 14, pal.skin);
  px(ctx, -14, -72, 28, 10, pal.secondary);
  px(ctx, -16, -64, 32, 10, pal.metal);
  px(ctx, -12, -62, 10, 6, pal.glow);
  px(ctx, 2, -62, 10, 6, pal.accent);
  eyes(ctx, -10, -59, '#1a1420');
  px(ctx, 16, -54, 6, 30, pal.metal);
  px(ctx, 14, -62, 14, 10, pal.accent);
  px(ctx, 18, -66, 6, 6, pal.glow);
  px(ctx, -8, -38, 16, 4, pal.accent);
  px(ctx, 10, -48, 8, 8, pal.glow);
  px(ctx, 16, -68, 10, 8, pal.accent);
  px(ctx, -28, -46, 10, 12, pal.secondary);
  px(ctx, -26, -50 + gear, 6, 6, pal.metal);
  px(ctx, -22, -36, 6, 16, pal.metal);
  px(ctx, -24, -40, 10, 5, pal.accent);
  px(ctx, -16, -68, 32, 3, pal.secondary);
  px(ctx, -4, -70, 8, 3, pal.metal);
  px(ctx, 8, -42, 8, 6, pal.metal);
  px(ctx, 10, -40, 4, 3, pal.glow);
  px(ctx, -16, -28, 8, 8, pal.secondary);
  px(ctx, -14, -26, 4, 4, pal.accent);
  px(ctx, 6, -30, 8, 6, pal.metal);
  px(ctx, 8, -28, 4, 3, pal.glow);
  px(ctx, 8, -26, 8, 8, pal.secondary);
  px(ctx, 10, -24, 4, 4, pal.accent);
  px(ctx, 11, -23, 2, 2, pal.glow);
  px(ctx, -8, -26, 8, 8, pal.secondary);
  px(ctx, -6, -24, 4, 4, pal.metal);
  px(ctx, -5, -23, 2, 2, pal.glow);
  px(ctx, 12, -24, 8, 8, pal.metal);
  px(ctx, 14, -22, 4, 4, pal.glow);
  px(ctx, 15, -21, 2, 2, pal.accent);
  px(ctx, 8, -22, 10, 6, pal.metal);
  px(ctx, 16, -20, 4, 8, pal.accent);
  px(ctx, -20, -26, 8, 10, pal.metal);
  px(ctx, -18, -24, 4, 6, pal.glow);
  px(ctx, -17, -22, 2, 3, pal.accent);
  px(ctx, 10, -26, 8, 10, pal.metal);
  px(ctx, 12, -24, 4, 6, pal.glow);
  px(ctx, 13, -22, 2, 3, pal.accent);
  px(ctx, -22, -22, 8, 10, pal.metal);
  px(ctx, -20, -20, 4, 6, pal.glow);
  px(ctx, -19, -18, 2, 3, pal.accent);
  if (slash) px(ctx, 18, -36, 16, 6, pal.glow);
  px(ctx, 8, -22, 10, 6, pal.metal);
  px(ctx, 10, -20, 6, 3, pal.glow);
  px(ctx, 12, -18, 3, 2, pal.accent);
  px(ctx, -22, -46, 8, 8, pal.metal);
  px(ctx, -20, -44, 4, 4, pal.glow);
  px(ctx, -19, -42, 2, 2, pal.accent);
  px(ctx, 8, -18, 10, 6, pal.metal);
  px(ctx, 10, -16, 6, 3, pal.glow);
  px(ctx, 12, -14, 3, 2, pal.accent);
  px(ctx, 12, -48, 8, 8, pal.metal);
  px(ctx, 14, -46, 4, 4, pal.glow);
  px(ctx, 15, -44, 2, 2, pal.accent);
  px(ctx, -16, -22, 8, 8, pal.metal);
  px(ctx, -14, -20, 4, 4, pal.glow);
  px(ctx, -13, -18, 2, 2, pal.accent);
  eyes(ctx, -10, -59, '#1a1420');
}

function drawWindDancer(ctx, pal, bob, slash, t) {
  const sway = Math.sin(t * 7) * 2.2;
  cape(ctx, pal, t * 1.3, -18, -42, 10, 28);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -42, 22, 24);
  arms(ctx, pal, -38, slash ? 8 : 0);
  px(ctx, -24, -40, 12, 7, pal.primary);
  px(ctx, 12, -40, 12, 7, pal.primary);
  px(ctx, -28, -42 + sway, 8, 7, pal.skin);
  px(ctx, 20, -42 - sway, 8, 7, pal.skin);
  px(ctx, -12, -64, 24, 14, pal.skin);
  px(ctx, -14, -72, 28, 10, pal.primary);
  px(ctx, -8, -54, 16, 12, pal.skin);
  eyes(ctx, -7, -51, '#1a1420');
  px(ctx, -38, -54 + sway, 16, 6, pal.glow);
  px(ctx, -36, -48 + sway, 14, 8, pal.accent);
  px(ctx, -32, -42 + sway, 8, 6, pal.glow);
  px(ctx, -34, -52 + sway, 2, 12, '#ffffff');
  px(ctx, -28, -50 + sway, 2, 10, pal.metal);
  px(ctx, 22, -54 - sway, 16, 6, pal.accent);
  px(ctx, 22, -48 - sway, 14, 8, pal.glow);
  px(ctx, 24, -42 - sway, 8, 6, pal.accent);
  px(ctx, 32, -52 - sway, 2, 12, '#ffffff');
  px(ctx, 26, -50 - sway, 2, 10, pal.metal);
  px(ctx, -16, -36, 8, 18, shade(pal.cape, 12));
  px(ctx, 8, -36, 8, 18, shade(pal.cape, 12));
  px(ctx, -12, -80, 24, 5, pal.glow);
  px(ctx, -8, -88, 16, 5, pal.accent);
  px(ctx, -4, -94, 8, 5, pal.glow);
  px(ctx, -30, -46 + sway, 6, 4, pal.skin);
  px(ctx, 24, -46 - sway, 6, 4, pal.skin);
  px(ctx, 8, -70, 10, 4, pal.glow);
  px(ctx, 16, -68, 8, 3, pal.accent);
  px(ctx, 10, -66, 6, 10, pal.glow);
  px(ctx, 14, -62, 8, 4, pal.accent);
  px(ctx, -8, -32, 16, 4, pal.accent);
  px(ctx, -3, -30, 6, 5, pal.glow);
  px(ctx, 8, -74, 10, 4, pal.glow);
  px(ctx, 14, -72, 8, 3, pal.accent);
  px(ctx, -4, -70, 8, 4, pal.glow);
  px(ctx, -2, -72, 4, 3, pal.accent);
  px(ctx, -12, -8 + bob, 8, 4, pal.glow);
  px(ctx, 4, -8 - bob, 8, 4, pal.accent);
  px(ctx, -36, -40 + sway, 4, 8, pal.glow);
  px(ctx, 32, -40 - sway, 4, 8, pal.accent);
  px(ctx, 18, -38 - sway, 6, 3, pal.glow);
  px(ctx, 22, -36 - sway, 8, 3, pal.accent);
  px(ctx, -18, -30, 6, 8, pal.glow);
  px(ctx, -16, -28, 3, 4, pal.accent);
  px(ctx, 10, -24, 8, 8, pal.glow);
  px(ctx, 12, -22, 4, 4, pal.accent);
  px(ctx, -8, -22, 8, 8, pal.glow);
  px(ctx, -6, -16, 4, 8, pal.accent);
  px(ctx, 8, -26, 8, 10, pal.glow);
  px(ctx, 10, -24, 4, 6, pal.accent);
  px(ctx, 11, -22, 2, 3, '#ffffff');
  px(ctx, -16, -26, 8, 10, pal.glow);
  px(ctx, -14, -24, 4, 6, pal.accent);
  px(ctx, -13, -22, 2, 3, '#ffffff');
  px(ctx, 10, -22, 8, 10, pal.glow);
  px(ctx, 12, -20, 4, 6, pal.accent);
  px(ctx, 13, -18, 2, 3, '#ffffff');
  if (slash) px(ctx, 18, -36, 16, 5, pal.glow);
  px(ctx, -16, -24, 8, 10, pal.glow);
  px(ctx, -14, -22, 4, 6, pal.accent);
  px(ctx, -13, -20, 2, 3, '#ffffff');
  px(ctx, 10, -46, 8, 8, pal.glow);
  px(ctx, 12, -44, 4, 4, pal.accent);
  px(ctx, 13, -42, 2, 2, '#ffffff');
  px(ctx, -8, -18, 8, 10, pal.glow);
  px(ctx, -6, -16, 4, 6, pal.accent);
  px(ctx, -5, -14, 2, 3, '#ffffff');
  px(ctx, -20, -46, 8, 8, pal.glow);
  px(ctx, -18, -44, 4, 4, pal.accent);
  px(ctx, -17, -42, 2, 2, '#ffffff');
  px(ctx, 16, -22, 8, 8, pal.glow);
  px(ctx, 18, -20, 4, 4, pal.accent);
  px(ctx, 19, -18, 2, 2, '#ffffff');
  eyes(ctx, -7, -51, '#1a1420');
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
  px(ctx, -10, -46, 20, 4, pal.accent);
  px(ctx, -6, -40 + crack, 4, 8, '#fff1c2');
  px(ctx, -8, -56, 6, 5, '#ffefb0');
  px(ctx, 2, -56, 6, 5, '#ffefb0');
  px(ctx, -6, -55, 2, 3, '#1a1420');
  px(ctx, 4, -55, 2, 3, '#1a1420');
  px(ctx, -4, -34, 8, 10, pal.glow);
  px(ctx, -30, -30, 10, 10, pal.glow);
  px(ctx, 20, -30, 10, 10, pal.glow);
  px(ctx, -30, -44, 4, 12, pal.glow);
  px(ctx, 26, -44, 4, 12, pal.glow);
  px(ctx, -4, -36, 8, 12, '#fff1c2');
  px(ctx, -2, -44, 4, 10, '#fff1c2');
  px(ctx, -8, -62, 16, 4, pal.glow);
  px(ctx, -4, -64, 8, 3, '#fff1c2');
  px(ctx, -10, -44, 20, 6, pal.secondary);
  px(ctx, -6, -42, 12, 4, pal.glow);
  px(ctx, -6, -32, 12, 6, pal.glow);
  px(ctx, -3, -30, 6, 3, '#fff1c2');
  px(ctx, -28, -28, 8, 6, pal.glow);
  px(ctx, 20, -28, 8, 6, pal.glow);
  px(ctx, -26, -26, 4, 3, '#fff1c2');
  px(ctx, 22, -26, 4, 3, '#fff1c2');
  px(ctx, -8, -28, 16, 4, pal.glow);
  px(ctx, -4, -26, 8, 3, '#fff1c2');
  px(ctx, -22, -24, 8, 8, pal.glow);
  px(ctx, -20, -22, 4, 4, '#fff1c2');
  px(ctx, 16, -24, 8, 8, pal.glow);
  px(ctx, 18, -22, 4, 4, '#fff1c2');
  px(ctx, 8, -22, 10, 8, pal.glow);
  px(ctx, 10, -20, 6, 4, '#fff1c2');
  px(ctx, -24, -26, 8, 8, pal.glow);
  px(ctx, -22, -24, 4, 4, '#fff1c2');
  px(ctx, 16, -26, 8, 8, pal.glow);
  px(ctx, 18, -24, 4, 4, '#fff1c2');
  px(ctx, -26, -22, 8, 8, pal.glow);
  px(ctx, -24, -20, 4, 4, '#fff1c2');
  if (slash) px(ctx, 16, -36, 16, 12, pal.glow);
  px(ctx, 8, -22, 10, 8, pal.glow);
  px(ctx, 10, -20, 6, 4, '#fff1c2');
  px(ctx, 12, -18, 3, 2, pal.accent);
  px(ctx, -28, -46, 8, 8, pal.glow);
  px(ctx, -26, -44, 4, 4, '#fff1c2');
  px(ctx, -25, -42, 2, 2, pal.accent);
  px(ctx, -8, -18, 10, 8, pal.glow);
  px(ctx, -6, -16, 6, 4, '#fff1c2');
  px(ctx, -4, -14, 3, 2, pal.accent);
  px(ctx, -22, -48, 8, 8, pal.glow);
  px(ctx, -20, -46, 4, 4, '#fff1c2');
  px(ctx, -19, -44, 2, 2, pal.accent);
  px(ctx, -16, -22, 8, 8, pal.glow);
  px(ctx, -14, -20, 4, 4, '#fff1c2');
  px(ctx, -13, -18, 2, 2, pal.accent);
  eyes(ctx, -7, -51, '#1a1420');
}

function drawPhantomBard(ctx, pal, bob, slash, t) {
  const note = Math.sin(t * 6) * 1.4;
  cape(ctx, pal, t, -22, -46, 12, 32);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -12, -66, 24, 16, pal.primary);
  px(ctx, -10, -76, 20, 12, pal.secondary);
  px(ctx, -6, -86, 12, 10, pal.accent);
  px(ctx, 4, -94, 5, 12, pal.glow);
  px(ctx, -8, -54, 16, 12, pal.skin);
  eyes(ctx, -7, -51, '#1a1420');
  px(ctx, 14, -52, 20, 22, pal.accent);
  px(ctx, 16, -48, 16, 14, pal.glow);
  px(ctx, 21, -43, 5, 5, '#1a1420');
  px(ctx, 18, -56, 12, 4, pal.metal);
  px(ctx, 23, -66, 5, 12, pal.metal);
  px(ctx, 26, -72, 4, 8, pal.glow);
  px(ctx, -8, -80, 16, 3, pal.glow);
  px(ctx, -20, -58 + note, 4, 6, pal.accent);
  px(ctx, 18, -46, 12, 2, pal.metal);
  px(ctx, 18, -42, 12, 2, pal.metal);
  px(ctx, -8, -90, 6, 8, pal.accent);
  px(ctx, -6, -94, 4, 6, pal.glow);
  px(ctx, 18, -40, 12, 2, '#ffffff');
  px(ctx, 18, -36, 12, 2, pal.metal);
  px(ctx, -16, -70, 8, 6, pal.accent);
  px(ctx, -18, -66, 6, 8, pal.glow);
  px(ctx, 18, -38, 12, 2, '#ffffff');
  px(ctx, -6, -72, 12, 4, pal.accent);
  px(ctx, -3, -74, 6, 3, pal.glow);
  px(ctx, 8, -40, 10, 4, pal.metal);
  px(ctx, 10, -38, 6, 3, pal.glow);
  px(ctx, 24, -58, 4, 6, pal.accent);
  px(ctx, 25, -56, 2, 2, pal.glow);
  px(ctx, -16, -28, 8, 10, pal.secondary);
  px(ctx, -14, -26, 4, 6, pal.accent);
  px(ctx, -13, -24, 2, 3, pal.glow);
  px(ctx, 8, -28, 8, 8, pal.secondary);
  px(ctx, 10, -26, 4, 4, pal.accent);
  px(ctx, 11, -25, 2, 2, pal.glow);
  px(ctx, -20, -24, 8, 10, pal.secondary);
  px(ctx, -18, -22, 4, 6, pal.accent);
  px(ctx, -17, -20, 2, 3, pal.glow);
  px(ctx, 8, -22, 8, 6, pal.accent);
  px(ctx, 10, -20, 4, 3, pal.glow);
  px(ctx, -22, -26, 8, 8, pal.secondary);
  px(ctx, -20, -24, 4, 4, pal.accent);
  px(ctx, -19, -22, 2, 2, pal.glow);
  px(ctx, 10, -26, 8, 8, pal.secondary);
  px(ctx, 12, -24, 4, 4, pal.accent);
  px(ctx, 13, -22, 2, 2, pal.glow);
  px(ctx, -24, -22, 8, 8, pal.secondary);
  px(ctx, -22, -20, 4, 4, pal.accent);
  px(ctx, -21, -18, 2, 2, pal.glow);
  if (slash) px(ctx, 18, -36, 14, 5, pal.glow);
  px(ctx, 8, -22, 8, 6, pal.accent);
  px(ctx, 10, -20, 4, 3, pal.glow);
  px(ctx, 11, -18, 2, 2, pal.metal);
  px(ctx, -22, -46, 8, 8, pal.secondary);
  px(ctx, -20, -44, 4, 4, pal.accent);
  px(ctx, -19, -42, 2, 2, pal.glow);
  px(ctx, 8, -18, 8, 6, pal.accent);
  px(ctx, 10, -16, 4, 3, pal.glow);
  px(ctx, 11, -14, 2, 2, pal.metal);
  px(ctx, 12, -48, 8, 8, pal.accent);
  px(ctx, 14, -46, 4, 4, pal.glow);
  px(ctx, 15, -44, 2, 2, pal.metal);
  px(ctx, 16, -22, 8, 8, pal.secondary);
  px(ctx, 18, -20, 4, 4, pal.accent);
  px(ctx, 19, -18, 2, 2, pal.glow);
  eyes(ctx, -7, -51, '#1a1420');
}

function drawVoidWalker(ctx, pal, bob, slash, t) {
  const rift = Math.sin(t * 5) * 1.2;
  cape(ctx, pal, t, -22, -46, 12, 32);
  legs(ctx, pal, bob, false, 18);
  px(ctx, -12, -8 + bob, 10, 6, '#7af0ff');
  px(ctx, 3, -8 - bob, 10, 6, '#7af0ff');
  torso(ctx, pal, -44, 24, 26);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -14, -68, 28, 16, pal.secondary);
  px(ctx, -24, -78, 10, 14, pal.glow);
  px(ctx, 14, -78, 10, 14, '#7af0ff');
  px(ctx, -8, -74, 16, 5, pal.glow);
  px(ctx, -14, -8 + bob, 12, 4, '#7af0ff');
  px(ctx, 2, -8 - bob, 12, 4, '#7af0ff');
  px(ctx, -16, -4 + bob, 6, 3, '#ffffff');
  px(ctx, 10, -4 - bob, 6, 3, '#ffffff');
  px(ctx, -11, -56, 22, 14, pal.skin);
  px(ctx, -8, -52, 6, 6, '#1a1420');
  px(ctx, 2, -52, 6, 6, '#1a1420');
  px(ctx, -6, -50, 2, 2, '#7af0ff');
  px(ctx, 4, -50, 2, 2, '#7af0ff');
  px(ctx, -7, -49, 1, 1, '#ffffff');
  px(ctx, 5, -49, 1, 1, '#ffffff');
  px(ctx, -2, -80 + rift, 4, 8, '#7af0ff');
  px(ctx, -14, -6 + bob, 12, 4, '#7af0ff');
  px(ctx, 2, -6 - bob, 12, 4, '#7af0ff');
  px(ctx, -4, -86, 8, 10, '#7af0ff');
  px(ctx, -2, -92, 4, 8, pal.glow);
  px(ctx, -12, -34, 24, 4, '#7af0ff');
  px(ctx, -4, -36, 8, 8, pal.glow);
  px(ctx, -10, -30, 20, 3, '#7af0ff');
  px(ctx, -4, -33, 8, 3, pal.glow);
  px(ctx, -6, -70, 12, 4, '#7af0ff');
  px(ctx, -3, -72, 6, 3, pal.glow);
  px(ctx, 10, -30, 8, 6, '#7af0ff');
  px(ctx, 12, -28, 4, 3, pal.glow);
  px(ctx, -16, -28, 6, 6, '#7af0ff');
  px(ctx, -15, -26, 4, 3, pal.glow);
  px(ctx, -4, -26, 8, 6, '#7af0ff');
  px(ctx, -2, -24, 4, 3, pal.glow);
  px(ctx, 8, -28, 8, 8, '#7af0ff');
  px(ctx, 10, -26, 4, 4, pal.glow);
  px(ctx, 11, -25, 2, 2, '#ffffff');
  px(ctx, -20, -24, 8, 8, '#7af0ff');
  px(ctx, -18, -22, 4, 4, pal.glow);
  px(ctx, -17, -21, 2, 2, '#ffffff');
  px(ctx, 8, -22, 8, 8, '#7af0ff');
  px(ctx, 10, -20, 4, 4, pal.glow);
  px(ctx, -22, -26, 8, 8, '#7af0ff');
  px(ctx, -20, -24, 4, 4, pal.glow);
  px(ctx, -19, -22, 2, 2, '#ffffff');
  px(ctx, 10, -26, 8, 8, '#7af0ff');
  px(ctx, 12, -24, 4, 4, pal.glow);
  px(ctx, 13, -22, 2, 2, '#ffffff');
  px(ctx, -24, -22, 8, 8, '#7af0ff');
  px(ctx, -22, -20, 4, 4, pal.glow);
  px(ctx, -21, -18, 2, 2, '#ffffff');
  if (slash) px(ctx, 16, -40, 14, 6, pal.glow);
  px(ctx, 8, -22, 8, 8, '#7af0ff');
  px(ctx, 10, -20, 4, 4, pal.glow);
  px(ctx, 11, -18, 2, 2, '#ffffff');
  px(ctx, 10, -46, 8, 8, '#7af0ff');
  px(ctx, 12, -44, 4, 4, pal.glow);
  px(ctx, 13, -42, 2, 2, '#ffffff');
  px(ctx, -8, -18, 8, 8, '#7af0ff');
  px(ctx, -6, -16, 4, 4, pal.glow);
  px(ctx, -5, -14, 2, 2, '#ffffff');
  px(ctx, -20, -48, 8, 8, '#7af0ff');
  px(ctx, -18, -46, 4, 4, pal.glow);
  px(ctx, -17, -44, 2, 2, '#ffffff');
  px(ctx, -16, -22, 8, 8, '#7af0ff');
  px(ctx, -14, -20, 4, 4, pal.glow);
  px(ctx, -13, -18, 2, 2, '#ffffff');
  eyes(ctx, -7, -51, '#1a1420');
}

function drawBloomAlchemist(ctx, pal, bob, slash, t) {
  const bubble = Math.sin(t * 5) * 1.3;
  cape(ctx, pal, t, -20, -44, 10, 28);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -44, 24, 26);
  px(ctx, -10, -32, 20, 10, pal.secondary);
  arms(ctx, pal, -40, slash ? 6 : 0);
  px(ctx, -12, -66, 24, 16, pal.primary);
  px(ctx, -10, -76, 20, 12, pal.secondary);
  px(ctx, -8, -54, 16, 12, pal.skin);
  eyes(ctx, -7, -51, '#1a1420');
  px(ctx, 16, -54, 14, 20, pal.glow);
  px(ctx, 18, -50, 10, 12, '#9dffb0');
  px(ctx, 18, -58, 10, 5, pal.metal);
  px(ctx, 20, -62 + bubble, 6, 5, pal.accent);
  px(ctx, -28, -44, 12, 16, pal.accent);
  px(ctx, -26, -40, 8, 10, '#9dffb0');
  px(ctx, -24, -48, 6, 4, pal.metal);
  px(ctx, -8, -82, 16, 5, pal.glow);
  px(ctx, -4, -88, 8, 6, pal.accent);
  px(ctx, 8, -36, 8, 10, pal.accent);
  px(ctx, -28, -52, 8, 10, pal.glow);
  px(ctx, -26, -38, 10, 12, pal.secondary);
  px(ctx, -24, -36, 6, 8, pal.accent);
  px(ctx, 6, -30, 8, 10, pal.glow);
  px(ctx, 8, -28, 4, 6, '#9dffb0');
  px(ctx, 18, -60, 8, 4, pal.metal);
  px(ctx, 20, -64, 4, 4, pal.accent);
  px(ctx, -26, -50, 6, 4, pal.metal);
  px(ctx, -6, -70, 12, 4, pal.accent);
  px(ctx, -3, -72, 6, 3, pal.glow);
  px(ctx, 8, -28, 8, 10, pal.secondary);
  px(ctx, 10, -26, 4, 6, pal.glow);
  px(ctx, 18, -56, 8, 4, pal.metal);
  px(ctx, 20, -54, 4, 3, pal.accent);
  px(ctx, -8, -26, 8, 8, pal.secondary);
  px(ctx, -6, -24, 4, 4, pal.glow);
  px(ctx, -5, -22, 2, 2, '#9dffb0');
  px(ctx, -18, -28, 8, 8, pal.secondary);
  px(ctx, -16, -26, 4, 4, pal.glow);
  px(ctx, -15, -25, 2, 2, '#9dffb0');
  px(ctx, 12, -24, 8, 10, pal.secondary);
  px(ctx, 14, -22, 4, 6, pal.glow);
  px(ctx, 15, -20, 2, 3, '#9dffb0');
  px(ctx, -8, -22, 8, 8, pal.secondary);
  px(ctx, -6, -20, 4, 4, '#9dffb0');
  px(ctx, 8, -26, 8, 10, pal.secondary);
  px(ctx, 10, -24, 4, 6, pal.glow);
  px(ctx, 11, -22, 2, 3, '#9dffb0');
  px(ctx, -16, -26, 8, 10, pal.secondary);
  px(ctx, -14, -24, 4, 6, pal.glow);
  px(ctx, -13, -22, 2, 3, '#9dffb0');
  px(ctx, 10, -22, 8, 10, pal.secondary);
  px(ctx, 12, -20, 4, 6, pal.glow);
  px(ctx, 13, -18, 2, 3, '#9dffb0');
  if (slash) px(ctx, 18, -36, 12, 8, pal.glow);
  px(ctx, -16, -24, 8, 8, pal.secondary);
  px(ctx, -14, -22, 4, 4, pal.glow);
  px(ctx, -13, -20, 2, 2, '#9dffb0');
  px(ctx, 10, -46, 8, 8, pal.secondary);
  px(ctx, 12, -44, 4, 4, pal.glow);
  px(ctx, 13, -42, 2, 2, '#9dffb0');
  px(ctx, -8, -18, 8, 8, pal.secondary);
  px(ctx, -6, -16, 4, 4, pal.glow);
  px(ctx, -5, -14, 2, 2, '#9dffb0');
  px(ctx, -20, -46, 8, 8, pal.secondary);
  px(ctx, -18, -44, 4, 4, pal.glow);
  px(ctx, -17, -42, 2, 2, '#9dffb0');
  px(ctx, 16, -22, 8, 8, pal.secondary);
  px(ctx, 18, -20, 4, 4, pal.glow);
  px(ctx, 19, -18, 2, 2, '#9dffb0');
  eyes(ctx, -7, -51, '#1a1420');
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
  px(ctx, -12, -90, 6, 14, pal.glow);
  px(ctx, -2, -98, 6, 22, pal.accent);
  px(ctx, 8, -90, 6, 14, pal.glow);
  px(ctx, -4, -102, 8, 6, pal.metal);
  px(ctx, -10, -40, 20, 4, pal.metal);
  px(ctx, -4, -38, 8, 4, pal.glow);
  eyes(ctx, -9, -58, '#1a1420');
  if (slash) {
    px(ctx, 16, -40, 28, 6, pal.metal);
    px(ctx, 42, -46, 8, 14, pal.glow);
  } else {
    px(ctx, 22, -64, 5, 42, pal.metal);
    px(ctx, 20, -22, 10, 4, pal.accent);
    px(ctx, 23, -70, 4, 8, pal.glow);
  }
  px(ctx, -4, -100, 8, 4, pal.metal);
  px(ctx, -8, -40, 16, 4, pal.metal);
  px(ctx, -3, -38, 6, 4, pal.glow);
  px(ctx, -18, -36, 8, 8, pal.accent);
  px(ctx, -16, -34, 4, 4, pal.glow);
  px(ctx, -8, -32, 16, 4, pal.metal);
  px(ctx, -3, -30, 6, 6, pal.glow);
  px(ctx, -6, -42, 12, 6, pal.metal);
  px(ctx, -3, -40, 6, 4, pal.glow);
  px(ctx, 10, -50, 10, 8, pal.accent);
  px(ctx, 12, -48, 6, 4, pal.glow);
  px(ctx, -18, -48, 10, 8, pal.metal);
  px(ctx, -16, -46, 6, 4, pal.glow);
  px(ctx, -8, -36, 16, 4, pal.accent);
  px(ctx, -3, -34, 6, 3, pal.glow);
  px(ctx, -8, -28, 8, 8, pal.metal);
  px(ctx, -6, -26, 4, 4, pal.glow);
  px(ctx, -5, -24, 2, 2, pal.accent);
  px(ctx, 8, -28, 8, 8, pal.accent);
  px(ctx, 10, -26, 4, 4, pal.glow);
  px(ctx, 11, -25, 2, 2, pal.metal);
  px(ctx, -20, -24, 8, 8, pal.metal);
  px(ctx, -18, -22, 4, 4, pal.glow);
  px(ctx, -17, -21, 2, 2, pal.accent);
  px(ctx, 8, -22, 8, 8, pal.accent);
  px(ctx, 10, -16, 4, 8, pal.glow);
  px(ctx, -22, -28, 8, 10, pal.cape);
  px(ctx, -20, -26, 4, 6, pal.accent);
  px(ctx, -19, -24, 2, 3, pal.glow);
  px(ctx, 10, -28, 8, 10, pal.cape);
  px(ctx, 12, -26, 4, 6, pal.accent);
  px(ctx, 13, -24, 2, 3, pal.glow);
  px(ctx, -24, -22, 8, 10, pal.cape);
  px(ctx, -22, -20, 4, 6, pal.accent);
  px(ctx, -21, -18, 2, 3, pal.glow);
  px(ctx, 8, -22, 8, 8, pal.accent);
  px(ctx, 10, -20, 4, 4, pal.glow);
  px(ctx, 11, -18, 2, 2, pal.metal);
  px(ctx, -22, -46, 8, 8, pal.cape);
  px(ctx, -20, -44, 4, 4, pal.accent);
  px(ctx, -19, -42, 2, 2, pal.glow);
  px(ctx, -8, -18, 8, 8, pal.accent);
  px(ctx, -6, -16, 4, 4, pal.glow);
  px(ctx, -5, -14, 2, 2, pal.metal);
  px(ctx, 12, -48, 8, 8, pal.accent);
  px(ctx, 14, -46, 4, 4, pal.glow);
  px(ctx, 15, -44, 2, 2, pal.metal);
  px(ctx, -16, -22, 8, 8, pal.cape);
  px(ctx, -14, -20, 4, 4, pal.accent);
  px(ctx, -13, -18, 2, 2, pal.glow);
  eyes(ctx, -9, -58, '#1a1420');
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
  knight: 22,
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
    if (key === 'gilded') { px(ctx, -8, -42, 16, 3, pal.metal); px(ctx, -22, -70, 6, 6, pal.accent); px(ctx, 16, -70, 6, 6, pal.glow); px(ctx, -26, -90, 8, 4, pal.accent); px(ctx, 18, -90, 8, 4, pal.glow); px(ctx, -46, -58, 6, 28, pal.accent); }
    if (key === 'night') { px(ctx, -38, -56, 10, 24, pal.cape); px(ctx, -8, -74, 16, 3, '#8aa0b8'); px(ctx, -30, -48, 8, 16, '#24344c'); px(ctx, -42, -50, 16, 28, '#1a2c48'); }
    if (key === 'banner') { px(ctx, -46, -70, 10, 22, pal.glow); px(ctx, -42, -66, 16, 8, pal.accent); px(ctx, -8, -78, 16, 3, pal.glow); }
    if (key === 'triumph') {
      px(ctx, -8, -82, 16, 8, '#7a3ad4');
      px(ctx, -10, -88, 20, 6, '#f0d8ff');
      px(ctx, -12, -94, 5, 8, '#e0c8ff');
      px(ctx, -2, -100, 5, 12, '#ffe9a0');
      px(ctx, 8, -94, 5, 8, '#e0c8ff');
    }
    px(ctx, -14, -10, 8, 4, pal.accent);
    px(ctx, 6, -10, 8, 4, pal.metal);
    px(ctx, 8, -28, 10, 12, pal.accent);
    px(ctx, 10, -26, 6, 8, pal.metal);
    px(ctx, 11, -24, 4, 4, pal.glow);
    px(ctx, -22, -28, 8, 12, pal.accent);
    px(ctx, -20, -26, 4, 8, pal.metal);
    px(ctx, 16, -28, 14, 6, pal.accent);
    px(ctx, 18, -26, 10, 4, pal.metal);
    px(ctx, -8, -22, 16, 8, pal.accent);
    px(ctx, -6, -20, 12, 5, pal.metal);
    px(ctx, -3, -19, 6, 3, pal.glow);
  } else if (model === 'paladin') {
    if (key === 'gilded') { px(ctx, -8, -42, 16, 3, pal.accent); px(ctx, 22, -86, 8, 8, pal.glow); px(ctx, -40, -82, 12, 3, pal.accent); px(ctx, 18, -78, 6, 6, pal.metal); px(ctx, 6, -36, 8, 8, pal.accent); px(ctx, -8, -32, 16, 3, pal.accent); px(ctx, -10, -40, 20, 3, pal.metal); px(ctx, 10, -36, 4, 8, pal.accent); px(ctx, 14, -36, 6, 8, pal.accent); px(ctx, -12, -64, 24, 4, pal.metal); px(ctx, -8, -66, 16, 3, pal.accent); px(ctx, -22, -30, 10, 12, pal.secondary); px(ctx, -20, -28, 6, 8, pal.glow); px(ctx, -18, -20, 4, 12, pal.metal); px(ctx, -20, -10, 3, 8, pal.accent); }
    if (key === 'cinder') { px(ctx, -42, -68, 8, 14, pal.secondary); px(ctx, -8, -46, 16, 3, pal.glow); px(ctx, -36, -86, 6, 6, pal.glow); px(ctx, -38, -74, 8, 10, pal.secondary); px(ctx, -8, -36, 16, 3, pal.glow); px(ctx, -2, -34, 4, 6, pal.glow); px(ctx, -40, -90, 10, 4, pal.metal); px(ctx, -12, -64, 24, 4, pal.metal); px(ctx, -22, -30, 10, 12, pal.secondary); }
    if (key === 'dawn') { px(ctx, -16, -72, 32, 3, pal.glow); px(ctx, 22, -88, 8, 8, pal.accent); px(ctx, -8, -78, 16, 3, pal.accent); px(ctx, -6, -84, 12, 4, pal.glow); px(ctx, -6, -36, 12, 3, pal.accent); px(ctx, 24, -80, 8, 6, pal.glow); px(ctx, 16, -92, 12, 4, pal.accent); px(ctx, -12, -64, 24, 4, pal.glow); px(ctx, -22, -30, 10, 12, pal.glow); }
    if (key === 'mythic') { px(ctx, -34, -80, 8, 10, pal.accent); px(ctx, 24, -92, 10, 10, pal.glow); px(ctx, -8, -80, 16, 4, pal.accent); px(ctx, -4, -88, 8, 6, pal.glow); px(ctx, -40, -86, 12, 4, pal.metal); px(ctx, -8, -32, 16, 3, pal.accent); px(ctx, -38, -94, 8, 8, pal.glow); px(ctx, -36, -98, 6, 8, pal.accent); px(ctx, -12, -64, 24, 4, pal.accent); px(ctx, -22, -30, 10, 12, pal.accent); }
    px(ctx, -28, -34, 6, 16, pal.metal);
    px(ctx, -30, -36, 10, 4, pal.accent);
    px(ctx, -27, -32, 4, 10, pal.glow);
    px(ctx, -34, -30, 8, 10, pal.metal);
    px(ctx, -32, -28, 4, 6, pal.glow);
    px(ctx, -36, -24, 12, 4, pal.accent);
    px(ctx, 6, -24, 10, 12, pal.secondary);
    px(ctx, 8, -22, 6, 8, pal.glow);
    px(ctx, 9, -20, 4, 4, pal.accent);
    px(ctx, 7, -14, 8, 4, pal.metal);
    px(ctx, -40, -30, 6, 16, pal.metal);
    px(ctx, -42, -16, 10, 4, pal.accent);
    px(ctx, -41, -14, 8, 3, pal.glow);
    px(ctx, 8, -30, 10, 12, pal.secondary);
    px(ctx, 10, -28, 6, 8, pal.glow);
    px(ctx, 11, -26, 4, 4, pal.accent);
    px(ctx, -28, -28, 8, 10, pal.metal);
    px(ctx, -26, -26, 4, 6, pal.glow);
    px(ctx, 22, -90, 8, 4, pal.metal);
    px(ctx, 24, -88, 4, 4, pal.glow);
    px(ctx, 18, -64, 12, 5, pal.metal);
    px(ctx, 20, -62, 8, 3, pal.glow);
  } else if (model === 'lancer') {
    if (key === 'gilded') { px(ctx, -20, -100, 6, 12, pal.accent); px(ctx, 14, -100, 6, 12, pal.glow); px(ctx, -8, -80, 16, 3, pal.accent); px(ctx, 48, -44, 8, 4, pal.accent); px(ctx, -8, -36, 16, 3, pal.accent); px(ctx, -16, -1, 14, 3, pal.accent); px(ctx, 2, -1, 14, 3, pal.glow); px(ctx, -10, -60, 20, 4, pal.accent); px(ctx, 12, -24, 6, 8, pal.accent); px(ctx, 10, -34, 10, 8, pal.accent); px(ctx, 10, -54, 14, 12, pal.accent); px(ctx, -12, -8, 8, 4, pal.accent); px(ctx, 4, -8, 8, 4, pal.glow); }
    if (key === 'night') { px(ctx, -18, -74, 36, 5, pal.secondary); px(ctx, -22, -70, 6, 10, pal.secondary); px(ctx, 16, -70, 6, 10, pal.secondary); px(ctx, -4, -86, 8, 4, pal.glow); px(ctx, -10, -36, 20, 3, pal.glow); px(ctx, -16, -1, 14, 3, '#d7f6ff'); px(ctx, 10, -34, 10, 8, pal.secondary); px(ctx, 10, -54, 14, 12, pal.secondary); }
    if (key === 'aurora') { px(ctx, -22, -108, 6, 12, pal.glow); px(ctx, 16, -108, 6, 12, pal.accent); px(ctx, -6, -84, 12, 4, pal.glow); px(ctx, 20, -96, 4, 8, pal.accent); px(ctx, 52, -42, 8, 3, pal.glow); px(ctx, 2, -1, 14, 3, pal.glow); px(ctx, 10, -34, 10, 8, pal.glow); px(ctx, 10, -54, 14, 12, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -116, 16, 5, pal.accent); px(ctx, -4, -124, 8, 10, pal.glow); px(ctx, -10, -108, 4, 8, pal.metal); px(ctx, 6, -108, 4, 8, pal.metal); px(ctx, -6, -36, 12, 3, pal.accent); px(ctx, -16, -1, 14, 3, pal.accent); px(ctx, 2, -1, 14, 3, pal.glow); px(ctx, 8, -20, 6, 8, pal.glow); px(ctx, 10, -34, 10, 8, pal.accent); px(ctx, 10, -54, 14, 12, pal.accent); }
    px(ctx, -28, -50, 8, 18, pal.secondary);
    px(ctx, -26, -48, 4, 14, pal.glow);
    px(ctx, -30, -52, 12, 4, pal.accent);
    px(ctx, 8, -44, 4, 10, pal.glow);
    px(ctx, 6, -38, 6, 8, pal.metal);
    px(ctx, 7, -36, 3, 4, pal.accent);
    px(ctx, 22, -42, 8, 8, pal.glow);
    px(ctx, 24, -40, 4, 4, pal.accent);
    px(ctx, 20, -40, 4, 4, pal.metal);
    px(ctx, 28, -34, 4, 10, pal.glow);
    px(ctx, 26, -26, 8, 4, pal.accent);
    px(ctx, 28, -24, 4, 2, pal.metal);
    px(ctx, -22, -30, 8, 12, pal.secondary);
    px(ctx, -20, -28, 4, 8, pal.glow);
    px(ctx, -19, -26, 2, 4, pal.accent);
    px(ctx, 10, -28, 8, 12, pal.secondary);
    px(ctx, 12, -26, 4, 8, pal.glow);
    px(ctx, 36, -42, 8, 8, pal.glow);
    px(ctx, 38, -40, 4, 4, pal.accent);
    px(ctx, 28, -42, 10, 6, pal.glow);
    px(ctx, 30, -40, 6, 3, pal.accent);
  } else if (model === 'archer') {
    if (key === 'gilded') { px(ctx, -18, -64, 8, 10, pal.accent); px(ctx, -6, -84, 12, 4, pal.accent); px(ctx, -24, -70, 4, 10, pal.metal); px(ctx, 20, -42, 8, 6, pal.accent); px(ctx, 26, -52, 4, 8, pal.accent); px(ctx, 18, -46, 4, 10, pal.metal); px(ctx, -30, -64, 12, 4, pal.metal); px(ctx, -28, -66, 8, 3, pal.accent); px(ctx, -6, -96, 4, 8, pal.accent); px(ctx, 16, -36, 8, 6, pal.accent); px(ctx, -20, -50, 8, 6, pal.glow); px(ctx, 24, -38, 4, 6, pal.accent); }
    if (key === 'night') { px(ctx, -20, -62, 8, 14, pal.secondary); px(ctx, -16, -70, 32, 4, pal.secondary); px(ctx, -22, -54, 6, 12, pal.secondary); px(ctx, 20, -42, 8, 6, pal.metal); px(ctx, 26, -50, 4, 8, '#f0c43a'); px(ctx, -26, -48, 8, 4, '#f0c43a'); px(ctx, 16, -36, 8, 6, '#f0c43a'); px(ctx, -20, -50, 8, 6, '#f0c43a'); }
    if (key === 'storm') { px(ctx, -16, -74, 8, 12, pal.glow); px(ctx, 8, -78, 6, 10, pal.accent); px(ctx, 4, -86, 4, 8, pal.glow); px(ctx, 20, -42, 8, 6, pal.glow); px(ctx, 28, -54, 3, 6, pal.accent); px(ctx, 16, -36, 8, 6, pal.glow); px(ctx, -20, -50, 8, 6, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -80, 16, 4, pal.accent); px(ctx, -4, -88, 8, 8, pal.glow); px(ctx, -10, -92, 4, 6, pal.accent); px(ctx, 6, -92, 4, 6, pal.accent); px(ctx, 20, -42, 8, 6, pal.accent); px(ctx, 26, -52, 4, 8, pal.glow); px(ctx, -22, -46, 8, 4, pal.metal); px(ctx, 16, -36, 8, 6, pal.accent); px(ctx, -20, -50, 8, 6, pal.glow); }
    px(ctx, 16, -34, 8, 6, pal.accent);
    px(ctx, 18, -32, 4, 3, pal.glow);
    px(ctx, -28, -52, 8, 6, pal.accent);
    px(ctx, -26, -50, 4, 3, pal.glow);
    px(ctx, -22, -50, 6, 4, pal.metal);
    px(ctx, -18, -48, 8, 6, pal.accent);
    px(ctx, -16, -46, 4, 3, pal.glow);
    px(ctx, -12, -46, 6, 3, pal.metal);
    px(ctx, 16, -80, 8, 6, pal.accent);
    px(ctx, 18, -78, 4, 3, pal.glow);
    px(ctx, 16, -10, 8, 6, pal.accent);
    px(ctx, 18, -8, 4, 3, pal.glow);
    px(ctx, 8, -28, 8, 10, pal.secondary);
    px(ctx, 10, -26, 4, 6, pal.glow);
    px(ctx, 11, -24, 2, 3, pal.accent);
    px(ctx, -22, -28, 8, 10, pal.secondary);
    px(ctx, -20, -26, 4, 6, pal.glow);
    px(ctx, -32, -78, 12, 4, pal.metal);
    px(ctx, -30, -80, 8, 3, pal.accent);
    px(ctx, -32, -46, 10, 4, pal.metal);
    px(ctx, -30, -44, 6, 2, pal.accent);
  } else if (model === 'rogue') {
    if (key === 'gilded') { px(ctx, -28, -22, 8, 3, pal.accent); px(ctx, 18, -22, 8, 3, pal.glow); px(ctx, -22, -18, 4, 6, pal.metal); px(ctx, 20, -18, 4, 6, pal.metal); px(ctx, -8, -32, 16, 3, pal.accent); px(ctx, -24, -36, 6, 4, pal.accent); px(ctx, 18, -36, 6, 4, pal.glow); px(ctx, 6, -32, 8, 8, pal.secondary); px(ctx, 8, -30, 4, 4, pal.accent); px(ctx, -14, -30, 8, 8, pal.secondary); px(ctx, -12, -28, 4, 4, pal.accent); px(ctx, -3, -84, 6, 4, pal.accent); px(ctx, -16, -24, 6, 8, pal.secondary); px(ctx, 10, -24, 6, 8, pal.secondary); px(ctx, 10, -38, 4, 4, pal.accent); }
    if (key === 'obsidian') { px(ctx, -18, -80, 36, 5, pal.secondary); px(ctx, -16, -74, 6, 8, pal.secondary); px(ctx, 10, -74, 6, 8, pal.secondary); px(ctx, -8, -32, 16, 3, pal.metal); px(ctx, -3, -84, 6, 4, pal.metal); px(ctx, -16, -24, 6, 8, pal.secondary); px(ctx, 10, -24, 6, 8, pal.secondary); }
    if (key === 'violet') { px(ctx, -14, -84, 28, 4, pal.glow); px(ctx, 10, -40, 10, 4, pal.accent); px(ctx, -8, -32, 16, 3, pal.glow); px(ctx, -3, -86, 6, 4, pal.accent); px(ctx, -16, -24, 6, 8, pal.secondary); px(ctx, 10, -24, 6, 8, pal.secondary); }
    if (key === 'mythic') { px(ctx, -8, -88, 16, 4, pal.accent); px(ctx, -3, -94, 6, 8, pal.glow); px(ctx, -10, -86, 4, 6, pal.accent); px(ctx, 6, -86, 4, 6, pal.accent); px(ctx, -8, -32, 16, 3, pal.accent); px(ctx, -4, -30, 8, 4, pal.glow); px(ctx, -16, -24, 6, 8, pal.secondary); px(ctx, 10, -24, 6, 8, pal.secondary); }
    px(ctx, -8, -28, 8, 8, pal.secondary);
    px(ctx, -6, -26, 4, 4, pal.accent);
    px(ctx, -18, -22, 5, 10, pal.secondary);
    px(ctx, -17, -20, 3, 6, pal.metal);
    px(ctx, 13, -22, 5, 10, pal.secondary);
    px(ctx, 14, -20, 3, 6, pal.metal);
    px(ctx, 8, -26, 6, 10, pal.secondary);
    px(ctx, 9, -24, 4, 6, pal.metal);
    px(ctx, 7, -28, 8, 3, pal.accent);
    px(ctx, -8, -26, 6, 10, pal.secondary);
    px(ctx, -7, -24, 4, 6, pal.glow);
    px(ctx, -6, -22, 2, 3, pal.accent);
    px(ctx, 8, -24, 8, 10, pal.secondary);
    px(ctx, 10, -22, 4, 6, pal.metal);
    px(ctx, 11, -20, 2, 3, pal.accent);
    px(ctx, -16, -18, 8, 10, pal.secondary);
    px(ctx, -14, -16, 4, 6, pal.metal);
    px(ctx, -21, -32, 6, 4, pal.accent);
    px(ctx, 15, -32, 6, 4, pal.glow);
    px(ctx, 8, -38, 6, 6, pal.accent);
    px(ctx, 10, -36, 3, 3, pal.glow);
  } else if (model === 'druid') {
    if (key === 'gilded') { px(ctx, -18, -100, 6, 10, pal.accent); px(ctx, 12, -100, 6, 10, pal.glow); px(ctx, -8, -78, 16, 3, pal.accent); px(ctx, -22, -96, 4, 8, pal.metal); px(ctx, -8, -36, 16, 3, pal.accent); }
    if (key === 'moss') { px(ctx, -16, -70, 32, 5, pal.secondary); px(ctx, -18, -88, 6, 8, pal.secondary); px(ctx, 12, -88, 6, 8, pal.secondary); px(ctx, -4, -110, 8, 6, pal.secondary); }
    if (key === 'bloom') { px(ctx, -10, -108, 8, 8, pal.glow); px(ctx, 4, -108, 8, 8, pal.accent); px(ctx, -2, -116, 6, 6, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -118, 16, 4, pal.accent); px(ctx, -3, -126, 6, 8, pal.glow); px(ctx, -12, -112, 4, 8, pal.accent); px(ctx, 8, -112, 4, 8, pal.accent); px(ctx, 20, -58, 8, 8, pal.glow); }
    px(ctx, -22, -48, 8, 8, pal.secondary); px(ctx, -20, -46, 4, 4, pal.glow);
    px(ctx, 8, -18, 8, 8, pal.secondary); px(ctx, 10, -16, 4, 4, pal.glow);
    px(ctx, 12, -48, 8, 8, pal.accent); px(ctx, 14, -46, 4, 4, pal.glow);
  } else if (model === 'golem') {
    if (key === 'gilded') { px(ctx, -8, -40, 16, 4, pal.accent); px(ctx, -34, -30, 6, 6, pal.accent); px(ctx, 28, -30, 6, 6, pal.glow); px(ctx, -6, -84, 12, 4, pal.metal); px(ctx, -8, -36, 16, 3, pal.accent); }
    if (key === 'rust') { px(ctx, -28, -36, 10, 8, pal.secondary); px(ctx, 18, -36, 10, 8, pal.secondary); px(ctx, -8, -74, 16, 4, pal.secondary); }
    if (key === 'cobalt') { px(ctx, -6, -38, 12, 6, pal.glow); px(ctx, -10, -72, 20, 3, pal.glow); px(ctx, -4, -80, 8, 6, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -86, 16, 4, pal.accent); px(ctx, -3, -94, 6, 8, pal.glow); px(ctx, -10, -90, 4, 6, pal.accent); px(ctx, 6, -90, 4, 6, pal.accent); px(ctx, -28, -48, 8, 8, pal.accent); px(ctx, 20, -48, 8, 8, pal.glow); }
    px(ctx, -8, -46, 16, 6, pal.metal); px(ctx, -4, -44, 8, 3, pal.accent);
    px(ctx, -8, -18, 16, 6, pal.metal); px(ctx, -4, -16, 8, 3, pal.accent);
    px(ctx, 16, -52, 12, 10, pal.metal); px(ctx, 18, -50, 8, 6, pal.accent);
  } else if (model === 'monk') {
    if (key === 'gilded') { px(ctx, -10, -78, 20, 3, pal.accent); px(ctx, -14, -42, 6, 8, pal.accent); px(ctx, 8, -42, 6, 8, pal.glow); px(ctx, -6, -92, 12, 4, pal.metal); px(ctx, -6, -36, 12, 3, pal.accent); }
    if (key === 'night') { px(ctx, -14, -70, 28, 4, pal.secondary); px(ctx, -16, -76, 8, 6, pal.secondary); }
    if (key === 'cloud') { px(ctx, -18, -88, 36, 3, pal.glow); px(ctx, -8, -96, 16, 4, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -96, 16, 4, pal.accent); px(ctx, -3, -104, 6, 8, pal.glow); px(ctx, -12, -100, 4, 6, pal.accent); px(ctx, 8, -100, 4, 6, pal.accent); px(ctx, -16, -28, 6, 4, pal.glow); px(ctx, 10, -28, 6, 4, pal.accent); }
    px(ctx, 10, -48, 8, 8, pal.secondary); px(ctx, 12, -46, 4, 4, pal.glow);
    px(ctx, -8, -18, 8, 8, pal.secondary); px(ctx, -6, -16, 4, 4, pal.glow);
    px(ctx, -18, -48, 8, 8, pal.secondary); px(ctx, -16, -46, 4, 4, pal.glow);
  } else if (model === 'mage') {
    if (key === 'gilded') { px(ctx, -6, -108, 12, 4, pal.accent); px(ctx, 14, -78, 8, 4, pal.accent); px(ctx, -4, -116, 8, 6, pal.metal); px(ctx, -8, -36, 16, 3, pal.accent); }
    if (key === 'abyss') { px(ctx, -12, -78, 24, 4, pal.secondary); px(ctx, -8, -90, 16, 6, pal.secondary); }
    if (key === 'pearl') { px(ctx, -8, -112, 16, 4, pal.glow); px(ctx, -4, -120, 8, 6, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -120, 16, 4, pal.accent); px(ctx, -3, -128, 6, 8, pal.glow); px(ctx, -10, -124, 4, 6, pal.accent); px(ctx, 6, -124, 4, 6, pal.accent); px(ctx, -2, -118, 4, 6, '#ffffff'); }
    px(ctx, 18, -58, 6, 10, pal.glow); px(ctx, 19, -56, 4, 6, pal.accent);
    px(ctx, 8, -18, 8, 10, pal.secondary); px(ctx, 10, -16, 4, 6, pal.glow);
    px(ctx, 12, -48, 8, 8, pal.glow); px(ctx, 14, -46, 4, 4, pal.accent);
  } else if (model === 'reaper') {
    if (key === 'gilded') { px(ctx, 22, -90, 16, 4, pal.accent); px(ctx, -8, -74, 16, 3, pal.accent); px(ctx, 36, -86, 6, 6, pal.metal); px(ctx, -6, -36, 12, 3, pal.accent); }
    if (key === 'night') { px(ctx, -14, -80, 28, 4, pal.secondary); px(ctx, -8, -90, 16, 6, pal.secondary); }
    if (key === 'wisp') { px(ctx, -8, -88, 16, 4, pal.glow); px(ctx, -16, -80, 6, 8, pal.glow); px(ctx, 10, -80, 6, 8, pal.accent); px(ctx, -4, -96, 8, 6, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -96, 16, 4, pal.accent); px(ctx, -3, -104, 6, 8, pal.glow); px(ctx, -12, -100, 4, 6, pal.accent); px(ctx, 8, -100, 4, 6, pal.accent); px(ctx, -22, -36, 8, 10, pal.glow); }
    px(ctx, -28, -48, 8, 10, pal.metal); px(ctx, -26, -46, 4, 6, pal.glow);
    px(ctx, 8, -18, 8, 8, pal.metal); px(ctx, 10, -16, 4, 4, pal.glow);
    px(ctx, 12, -48, 8, 8, pal.metal); px(ctx, 14, -46, 4, 4, pal.glow);
  } else if (model === 'crystal') {
    if (key === 'gilded') { px(ctx, -8, -80, 16, 3, pal.accent); px(ctx, -36, -48, 8, 8, pal.accent); px(ctx, -4, -92, 8, 6, pal.metal); px(ctx, -8, -36, 16, 3, pal.accent); }
    if (key === 'obsidian') { px(ctx, -12, -70, 24, 4, pal.secondary); px(ctx, -8, -82, 16, 6, pal.secondary); }
    if (key === 'prism') { px(ctx, -10, -88, 8, 8, pal.glow); px(ctx, 4, -88, 8, 8, pal.accent); px(ctx, -2, -96, 6, 6, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -96, 16, 4, pal.accent); px(ctx, -3, -104, 6, 8, pal.glow); px(ctx, -12, -100, 4, 6, pal.accent); px(ctx, 8, -100, 4, 6, pal.accent); px(ctx, -32, -36, 6, 10, pal.glow); }
    px(ctx, 12, -48, 8, 8, pal.metal); px(ctx, 14, -46, 4, 4, pal.glow);
    px(ctx, -8, -18, 8, 8, pal.metal); px(ctx, -6, -16, 4, 4, pal.glow);
    px(ctx, -22, -48, 8, 8, pal.metal); px(ctx, -20, -46, 4, 4, pal.glow);
  } else if (model === 'venom') {
    if (key === 'gilded') { px(ctx, -22, -70, 6, 8, pal.accent); px(ctx, 16, -70, 6, 8, pal.glow); px(ctx, -24, -62, 4, 8, pal.metal); px(ctx, -8, -32, 16, 3, pal.accent); }
    if (key === 'night') { px(ctx, -14, -68, 28, 4, pal.secondary); px(ctx, -18, -62, 6, 8, pal.secondary); }
    if (key === 'bloom') { px(ctx, -8, -76, 16, 4, pal.glow); px(ctx, -8, -40, 3, 6, pal.glow); px(ctx, 5, -40, 3, 6, pal.accent); px(ctx, -4, -82, 8, 4, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -84, 16, 4, pal.accent); px(ctx, -3, -92, 6, 8, pal.glow); px(ctx, -12, -88, 4, 6, pal.accent); px(ctx, 8, -88, 4, 6, pal.accent); px(ctx, 16, -42, 14, 4, pal.metal); }
    px(ctx, -22, -46, 8, 8, pal.secondary); px(ctx, -20, -44, 4, 4, pal.glow);
    px(ctx, 8, -18, 8, 8, pal.secondary); px(ctx, 10, -16, 4, 4, pal.glow);
    px(ctx, 12, -46, 8, 8, pal.accent); px(ctx, 14, -44, 4, 4, pal.glow);
  } else if (model === 'cleric') {
    if (key === 'gilded') { px(ctx, -10, -88, 20, 3, pal.accent); px(ctx, -6, -96, 12, 4, pal.metal); px(ctx, -8, -36, 16, 3, pal.accent); }
    if (key === 'dusk') { px(ctx, -16, -78, 32, 3, pal.secondary); px(ctx, -12, -86, 24, 4, pal.secondary); }
    if (key === 'dawn') { px(ctx, -12, -94, 24, 4, pal.glow); px(ctx, -16, -72, 32, 3, pal.accent); px(ctx, -4, -100, 8, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -100, 16, 4, pal.accent); px(ctx, -3, -108, 6, 8, pal.glow); px(ctx, -12, -104, 4, 6, pal.accent); px(ctx, 8, -104, 4, 6, pal.accent); px(ctx, -6, -36, 12, 8, pal.accent); }
    px(ctx, 10, -48, 8, 8, pal.accent); px(ctx, 12, -46, 4, 4, pal.glow);
    px(ctx, -8, -18, 8, 8, pal.accent); px(ctx, -6, -16, 4, 4, pal.glow);
    px(ctx, -20, -48, 8, 8, pal.accent); px(ctx, -18, -46, 4, 4, pal.glow);
  } else if (model === 'tinker') {
    if (key === 'gilded') { px(ctx, -8, -34, 16, 3, pal.accent); px(ctx, 12, -48, 8, 8, pal.glow); px(ctx, -26, -54, 6, 6, pal.metal); px(ctx, 16, -68, 8, 6, pal.accent); }
    if (key === 'oil') { px(ctx, -26, -50, 8, 12, pal.secondary); px(ctx, -12, -70, 24, 4, pal.secondary); }
    if (key === 'neon') { px(ctx, -10, -64, 8, 4, pal.glow); px(ctx, 2, -64, 8, 4, pal.accent); px(ctx, -4, -74, 8, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -80, 16, 4, pal.accent); px(ctx, -3, -88, 6, 8, pal.glow); px(ctx, -12, -84, 4, 6, pal.accent); px(ctx, 8, -84, 4, 6, pal.accent); px(ctx, -28, -46, 10, 10, pal.secondary); }
    px(ctx, -22, -46, 8, 8, pal.metal); px(ctx, -20, -44, 4, 4, pal.glow);
    px(ctx, 8, -18, 10, 6, pal.metal); px(ctx, 10, -16, 6, 3, pal.glow);
    px(ctx, 12, -48, 8, 8, pal.metal); px(ctx, 14, -46, 4, 4, pal.glow);
  } else if (model === 'dancer') {
    if (key === 'gilded') { px(ctx, -28, -42, 8, 4, pal.accent); px(ctx, 20, -42, 8, 4, pal.glow); px(ctx, -8, -86, 16, 3, pal.metal); px(ctx, -8, -32, 16, 3, pal.accent); }
    if (key === 'night') { px(ctx, -14, -70, 28, 4, pal.secondary); px(ctx, -16, -64, 6, 8, pal.secondary); }
    if (key === 'breeze') { px(ctx, -18, -76, 8, 8, pal.glow); px(ctx, 10, -76, 8, 8, pal.accent); px(ctx, -4, -90, 8, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -84, 16, 4, pal.accent); px(ctx, -3, -92, 6, 8, pal.glow); px(ctx, -12, -88, 4, 6, pal.accent); px(ctx, 8, -88, 4, 6, pal.accent); px(ctx, 8, -70, 10, 4, pal.glow); }
    px(ctx, 10, -46, 8, 8, pal.glow); px(ctx, 12, -44, 4, 4, pal.accent);
    px(ctx, -8, -18, 8, 10, pal.glow); px(ctx, -6, -16, 4, 6, pal.accent);
    px(ctx, -20, -46, 8, 8, pal.glow); px(ctx, -18, -44, 4, 4, pal.accent);
  } else if (model === 'magma') {
    if (key === 'gilded') { px(ctx, -8, -40, 16, 4, pal.accent); px(ctx, -30, -34, 8, 8, pal.accent); px(ctx, 22, -34, 8, 8, pal.glow); px(ctx, -4, -86, 8, 6, pal.metal); px(ctx, -4, -32, 8, 8, pal.glow); }
    if (key === 'obsidian') { px(ctx, -22, -78, 6, 10, pal.secondary); px(ctx, 16, -78, 6, 10, pal.secondary); px(ctx, -8, -70, 16, 4, pal.secondary); }
    if (key === 'flare') { px(ctx, -6, -38, 12, 6, pal.glow); px(ctx, -4, -88, 8, 6, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -90, 16, 4, pal.accent); px(ctx, -3, -98, 6, 8, pal.glow); px(ctx, -12, -94, 4, 6, pal.accent); px(ctx, 8, -94, 4, 6, pal.accent); px(ctx, -30, -30, 10, 10, pal.glow); px(ctx, 20, -30, 10, 10, pal.glow); }
    px(ctx, -28, -46, 8, 8, pal.glow); px(ctx, -26, -44, 4, 4, pal.accent);
    px(ctx, -8, -18, 10, 8, pal.glow); px(ctx, -6, -16, 6, 4, pal.accent);
    px(ctx, -22, -48, 8, 8, pal.glow); px(ctx, -20, -46, 4, 4, pal.accent);
  } else if (model === 'bard') {
    if (key === 'gilded') { px(ctx, 16, -48, 12, 4, pal.accent); px(ctx, 20, -64, 4, 10, pal.metal); px(ctx, 24, -70, 4, 6, pal.glow); px(ctx, -8, -36, 16, 3, pal.accent); }
    if (key === 'night') { px(ctx, -12, -74, 24, 4, pal.secondary); px(ctx, -8, -82, 16, 4, pal.secondary); }
    if (key === 'encore') { px(ctx, -8, -86, 16, 4, pal.glow); px(ctx, -4, -92, 8, 4, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -96, 16, 4, pal.accent); px(ctx, -3, -104, 6, 8, pal.glow); px(ctx, -12, -100, 4, 6, pal.accent); px(ctx, 8, -100, 4, 6, pal.accent); px(ctx, -8, -90, 6, 8, pal.accent); }
    px(ctx, -22, -46, 8, 8, pal.secondary); px(ctx, -20, -44, 4, 4, pal.accent);
    px(ctx, 8, -18, 8, 6, pal.accent); px(ctx, 10, -16, 4, 3, pal.glow);
    px(ctx, 12, -48, 8, 8, pal.accent); px(ctx, 14, -46, 4, 4, pal.glow);
  } else if (model === 'void') {
    if (key === 'gilded') { px(ctx, -10, -8, 8, 4, pal.accent); px(ctx, 3, -8, 8, 4, pal.glow); px(ctx, -8, -76, 16, 3, pal.metal); px(ctx, -8, -36, 16, 3, pal.accent); }
    if (key === 'night') { px(ctx, -14, -70, 28, 4, pal.secondary); px(ctx, -10, -78, 20, 4, pal.secondary); }
    if (key === 'rift') { px(ctx, -20, -78, 6, 8, pal.glow); px(ctx, 14, -78, 6, 8, pal.accent); px(ctx, -2, -84, 4, 8, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -84, 16, 4, pal.accent); px(ctx, -3, -92, 6, 8, pal.glow); px(ctx, -12, -88, 4, 6, pal.accent); px(ctx, 8, -88, 4, 6, pal.accent); px(ctx, -4, -86, 8, 8, '#7af0ff'); }
    px(ctx, 10, -46, 8, 8, '#7af0ff'); px(ctx, 12, -44, 4, 4, pal.glow);
    px(ctx, -8, -18, 8, 8, '#7af0ff'); px(ctx, -6, -16, 4, 4, pal.glow);
    px(ctx, -20, -48, 8, 8, '#7af0ff'); px(ctx, -18, -46, 4, 4, pal.glow);
  } else if (model === 'alchemist') {
    if (key === 'gilded') { px(ctx, 18, -50, 8, 4, pal.accent); px(ctx, -24, -40, 8, 6, pal.accent); px(ctx, 20, -58, 6, 4, pal.metal); px(ctx, -8, -32, 16, 3, pal.accent); }
    if (key === 'night') { px(ctx, -12, -72, 24, 4, pal.secondary); px(ctx, -8, -80, 16, 4, pal.secondary); }
    if (key === 'petal') { px(ctx, -8, -80, 16, 4, pal.glow); px(ctx, -4, -86, 8, 4, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -88, 16, 4, pal.accent); px(ctx, -3, -96, 6, 8, pal.glow); px(ctx, -12, -92, 4, 6, pal.accent); px(ctx, 8, -92, 4, 6, pal.accent); px(ctx, -26, -38, 10, 10, pal.secondary); }
    px(ctx, 10, -46, 8, 8, pal.secondary); px(ctx, 12, -44, 4, 4, pal.glow);
    px(ctx, -8, -18, 8, 8, pal.secondary); px(ctx, -6, -16, 4, 4, pal.glow);
    px(ctx, -20, -46, 8, 8, pal.secondary); px(ctx, -18, -44, 4, 4, pal.glow);
  } else if (model === 'king') {
    if (key === 'gilded') { px(ctx, -8, -34, 16, 3, pal.accent); px(ctx, -10, -40, 20, 3, pal.metal); px(ctx, -4, -100, 8, 4, pal.metal); px(ctx, -8, -36, 16, 3, pal.accent); }
    if (key === 'exile') { px(ctx, -16, -86, 32, 6, pal.secondary); px(ctx, -4, -96, 8, 8, '#3a3458'); }
    if (key === 'aurora') { px(ctx, -10, -100, 20, 3, pal.glow); px(ctx, -4, -108, 8, 6, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -108, 16, 4, pal.accent); px(ctx, -3, -116, 6, 8, pal.glow); px(ctx, -12, -112, 4, 6, pal.accent); px(ctx, 8, -112, 4, 6, pal.accent); px(ctx, -8, -40, 16, 4, pal.metal); }
    px(ctx, -22, -46, 8, 8, pal.cape); px(ctx, -20, -44, 4, 4, pal.accent);
    px(ctx, -8, -18, 8, 8, pal.accent); px(ctx, -6, -16, 4, 4, pal.glow);
    px(ctx, 12, -48, 8, 8, pal.accent); px(ctx, 14, -46, 4, 4, pal.glow);
  }
  if (model === 'druid') { px(ctx, -6, -78, 12, 6, pal.accent); px(ctx, -4, -76, 8, 3, pal.glow); }
  if (model === 'golem') { px(ctx, -8, -74, 16, 4, pal.metal); px(ctx, -4, -76, 8, 3, pal.accent); }
  if (model === 'monk') { px(ctx, -6, -68, 12, 4, pal.accent); px(ctx, -3, -70, 6, 3, pal.glow); }
  if (model === 'mage') { px(ctx, -6, -72, 12, 4, pal.glow); px(ctx, -3, -74, 6, 3, '#ffffff'); }
  if (model === 'reaper') { px(ctx, -4, -78, 8, 4, pal.metal); px(ctx, -2, -80, 4, 3, pal.glow); }
  if (model === 'crystal') { px(ctx, -6, -70, 12, 4, pal.accent); px(ctx, -3, -72, 6, 3, '#ffffff'); }
  if (model === 'venom') { px(ctx, -4, -68, 8, 4, pal.accent); px(ctx, -2, -70, 4, 3, pal.glow); }
  if (model === 'cleric') { px(ctx, -8, -36, 16, 4, pal.accent); px(ctx, -3, -34, 6, 3, pal.glow); eyes(ctx, -7, -60, '#1a1420'); }
  if (model === 'tinker') { px(ctx, 8, -42, 8, 6, pal.metal); px(ctx, 10, -40, 4, 3, pal.glow); }
  if (model === 'dancer') { px(ctx, -4, -70, 8, 4, pal.glow); px(ctx, -2, -72, 4, 3, pal.accent); }
  if (model === 'magma') { px(ctx, -8, -62, 16, 4, pal.glow); px(ctx, -4, -64, 8, 3, '#fff1c2'); }
  if (model === 'bard') { px(ctx, -6, -72, 12, 4, pal.accent); px(ctx, -3, -74, 6, 3, pal.glow); }
  if (model === 'void') { px(ctx, -6, -70, 12, 4, '#7af0ff'); px(ctx, -3, -72, 6, 3, pal.glow); }
  if (model === 'alchemist') { px(ctx, -6, -70, 12, 4, pal.accent); px(ctx, -3, -72, 6, 3, pal.glow); }
  if (model === 'king') { px(ctx, 10, -50, 10, 8, pal.accent); px(ctx, 12, -48, 6, 4, pal.glow); px(ctx, -18, -48, 10, 8, pal.metal); }
  if (model === 'knight') { px(ctx, -28, -48, 10, 8, pal.accent); px(ctx, -26, -46, 6, 5, pal.metal); }
  if (model === 'paladin') { px(ctx, 8, -22, 12, 8, pal.metal); px(ctx, 10, -20, 8, 4, pal.glow); }
  if (model === 'lancer') { px(ctx, 10, -38, 8, 6, pal.secondary); px(ctx, 12, -36, 4, 3, pal.glow); }
  if (model === 'archer') { px(ctx, 18, -38, 6, 6, pal.accent); px(ctx, 20, -36, 3, 3, pal.glow); }
  if (model === 'rogue') { px(ctx, -8, -22, 8, 8, pal.secondary); px(ctx, -6, -20, 4, 4, pal.accent); }
  if (model === 'druid') { px(ctx, 10, -28, 8, 6, pal.accent); }
  if (model === 'golem') { px(ctx, 8, -22, 10, 8, pal.metal); }
  if (model === 'monk') { px(ctx, -8, -22, 16, 4, pal.secondary); }
  if (model === 'mage') { px(ctx, 16, -28, 6, 10, pal.glow); }
  if (model === 'reaper') { px(ctx, -8, -22, 8, 8, pal.metal); }
  if (model === 'crystal') { px(ctx, 8, -22, 8, 8, pal.glow); }
  if (model === 'venom') { px(ctx, 8, -22, 8, 8, pal.secondary); }
  if (model === 'cleric') { px(ctx, 8, -22, 8, 8, pal.accent); }
  if (model === 'tinker') { px(ctx, 8, -22, 10, 6, pal.metal); }
  if (model === 'dancer') { px(ctx, -8, -22, 8, 8, pal.glow); }
  if (model === 'magma') { px(ctx, 8, -22, 10, 8, pal.glow); }
  if (model === 'bard') { px(ctx, 8, -22, 8, 6, pal.accent); }
  if (model === 'void') { px(ctx, 8, -22, 8, 8, '#7af0ff'); }
  if (model === 'alchemist') { px(ctx, -8, -22, 8, 8, pal.secondary); }
  if (model === 'king') { px(ctx, 8, -22, 8, 8, pal.accent); }
  if (model === 'knight') { px(ctx, 8, -28, 6, 16, pal.secondary); px(ctx, 8, -14, 6, 6, pal.accent); }
  if (model === 'paladin') { px(ctx, 6, -24, 10, 12, pal.secondary); px(ctx, 8, -22, 6, 8, pal.glow); }
  if (model === 'lancer') { px(ctx, 22, -42, 8, 8, pal.glow); px(ctx, 24, -40, 4, 4, pal.accent); }
  if (model === 'archer') { px(ctx, -18, -48, 8, 6, pal.accent); px(ctx, -16, -46, 4, 3, pal.glow); }
  if (model === 'rogue') { px(ctx, 8, -26, 6, 10, pal.secondary); px(ctx, 9, -24, 4, 6, pal.metal); }
  if (model === 'druid') { px(ctx, -18, -32, 8, 8, pal.secondary); px(ctx, -16, -30, 4, 4, pal.glow); }
  if (model === 'golem') { px(ctx, -24, -28, 10, 10, pal.metal); px(ctx, -22, -26, 6, 6, pal.accent); }
  if (model === 'monk') { px(ctx, -16, -28, 8, 8, pal.secondary); px(ctx, -14, -26, 4, 4, pal.glow); }
  if (model === 'mage') { px(ctx, 18, -22, 6, 8, pal.glow); px(ctx, 19, -20, 4, 4, '#ffffff'); }
  if (model === 'reaper') { px(ctx, -22, -26, 8, 10, pal.metal); px(ctx, -20, -24, 4, 6, pal.glow); }
  if (model === 'crystal') { px(ctx, -22, -26, 8, 10, pal.metal); px(ctx, -20, -24, 4, 6, pal.glow); }
  if (model === 'venom') { px(ctx, -22, -26, 8, 10, pal.secondary); px(ctx, -20, -24, 4, 6, pal.glow); }
  if (model === 'cleric') { px(ctx, -20, -26, 8, 10, pal.accent); px(ctx, -18, -24, 4, 6, pal.glow); }
  if (model === 'tinker') { px(ctx, -20, -26, 8, 10, pal.metal); px(ctx, -18, -24, 4, 6, pal.glow); }
  if (model === 'dancer') { px(ctx, 8, -26, 8, 10, pal.glow); px(ctx, 10, -24, 4, 6, pal.accent); }
  if (model === 'magma') { px(ctx, -24, -26, 8, 8, pal.glow); px(ctx, -22, -24, 4, 4, '#fff1c2'); }
  if (model === 'bard') { px(ctx, -22, -26, 8, 8, pal.secondary); px(ctx, -20, -24, 4, 4, pal.accent); }
  if (model === 'void') { px(ctx, -22, -26, 8, 8, '#7af0ff'); px(ctx, -20, -24, 4, 4, pal.glow); }
  if (model === 'alchemist') { px(ctx, 8, -26, 8, 10, pal.secondary); px(ctx, 10, -24, 4, 6, pal.glow); }
  if (model === 'king') { px(ctx, -22, -28, 8, 10, pal.cape); px(ctx, -20, -26, 4, 6, pal.accent); }
  if (model === 'druid') { px(ctx, 10, -32, 8, 8, pal.glow); }
  if (model === 'golem') { px(ctx, -16, -12, 12, 6, pal.metal); px(ctx, 5, -12, 12, 6, pal.metal); }
  if (model === 'monk') { px(ctx, -8, -32, 16, 5, pal.secondary); }
  if (model === 'mage') { px(ctx, 16, -58, 6, 8, pal.accent); }
  if (model === 'reaper') { px(ctx, -28, -42, 6, 10, pal.metal); }
  if (model === 'crystal') { px(ctx, -28, -36, 10, 4, pal.metal); }
  if (model === 'venom') { px(ctx, -8, -36, 16, 4, pal.metal); }
  if (model === 'tinker') { px(ctx, -16, -28, 8, 8, pal.secondary); }
  if (model === 'dancer') { px(ctx, -12, -8, 8, 4, pal.glow); px(ctx, 4, -8, 8, 4, pal.accent); }
  if (model === 'magma') { px(ctx, -10, -44, 20, 6, pal.secondary); }
  if (model === 'bard') { px(ctx, 8, -40, 10, 4, pal.metal); }
  if (model === 'void') { px(ctx, 10, -30, 8, 6, '#7af0ff'); }
  if (model === 'alchemist') { px(ctx, 8, -28, 8, 10, pal.secondary); }
  if (model === 'knight') { px(ctx, -22, -36, 10, 4, pal.accent); px(ctx, -16, -34, 8, 6, pal.metal); }
  if (model === 'paladin') { px(ctx, 8, -28, 8, 10, pal.secondary); px(ctx, 10, -26, 4, 6, pal.glow); px(ctx, 12, -18, 3, 12, pal.metal); }
  if (model === 'lancer') { px(ctx, -22, -44, 8, 6, pal.secondary); px(ctx, -26, -42, 6, 12, pal.glow); }
  if (model === 'archer') { px(ctx, -14, -4, 4, 4, pal.glow); px(ctx, 12, -4, 4, 4, pal.accent); }
  if (model === 'rogue') { px(ctx, -10, -36, 20, 3, pal.secondary); px(ctx, -2, -34, 4, 8, pal.metal); }
  if (model === 'druid') { px(ctx, -8, -26, 8, 8, pal.secondary); px(ctx, -6, -24, 4, 4, pal.glow); }
  if (model === 'golem') { px(ctx, -14, -12, 10, 6, pal.metal); px(ctx, 5, -12, 10, 6, pal.metal); }
  if (model === 'monk') { px(ctx, -8, -24, 16, 3, pal.metal); px(ctx, -6, -22, 4, 4, pal.glow); }
  if (model === 'mage') { px(ctx, -16, -28, 8, 10, pal.secondary); px(ctx, -14, -26, 4, 6, pal.glow); }
  if (model === 'reaper') { px(ctx, -8, -28, 6, 4, pal.metal); px(ctx, -6, -26, 4, 8, pal.glow); }
  if (model === 'crystal') { px(ctx, 8, -26, 8, 8, pal.metal); px(ctx, 10, -24, 4, 4, pal.glow); }
  if (model === 'venom') { px(ctx, -8, -38, 16, 3, pal.metal); px(ctx, -4, -36, 3, 6, pal.glow); }
  if (model === 'cleric') { px(ctx, -6, -42, 12, 3, pal.metal); px(ctx, -3, -40, 6, 6, pal.glow); }
  if (model === 'tinker') { px(ctx, 8, -26, 8, 8, pal.secondary); px(ctx, 10, -24, 4, 4, pal.accent); }
  if (model === 'dancer') { px(ctx, 18, -38, 6, 3, pal.glow); px(ctx, 22, -36, 8, 3, pal.accent); }
  if (model === 'magma') { px(ctx, -28, -28, 8, 6, pal.glow); px(ctx, 20, -28, 8, 6, pal.glow); }
  if (model === 'bard') { px(ctx, -16, -28, 8, 10, pal.secondary); px(ctx, -14, -26, 4, 6, pal.accent); }
  if (model === 'void') { px(ctx, -4, -26, 8, 6, '#7af0ff'); px(ctx, -2, -24, 4, 3, pal.glow); }
  if (model === 'alchemist') { px(ctx, -8, -26, 8, 8, pal.secondary); px(ctx, -6, -24, 4, 4, pal.glow); }
  if (model === 'king') { px(ctx, -8, -28, 8, 8, pal.metal); px(ctx, -6, -26, 4, 4, pal.glow); }
  if (model === 'druid') { px(ctx, -20, -24, 8, 10, pal.secondary); px(ctx, -18, -22, 4, 6, pal.glow); }
  if (model === 'golem') { px(ctx, -22, -44, 8, 8, pal.metal); px(ctx, 16, -44, 8, 8, pal.metal); }
  if (model === 'monk') { px(ctx, 10, -26, 8, 6, pal.metal); px(ctx, 12, -24, 4, 3, pal.glow); }
  if (model === 'mage') { px(ctx, -18, -24, 8, 10, pal.secondary); px(ctx, -16, -22, 4, 6, pal.glow); }
  if (model === 'reaper') { px(ctx, 12, -24, 8, 10, pal.metal); px(ctx, 14, -22, 4, 6, pal.glow); }
  if (model === 'crystal') { px(ctx, 12, -24, 8, 10, pal.metal); px(ctx, 14, -22, 4, 6, pal.glow); }
  if (model === 'venom') { px(ctx, -18, -24, 8, 10, pal.secondary); px(ctx, -16, -22, 4, 6, pal.glow); }
  if (model === 'cleric') { px(ctx, -18, -24, 8, 10, pal.accent); px(ctx, -16, -22, 4, 6, pal.glow); }
  if (model === 'tinker') { px(ctx, 12, -24, 8, 8, pal.metal); px(ctx, 14, -22, 4, 4, pal.glow); }
  if (model === 'dancer') { px(ctx, 10, -24, 8, 8, pal.glow); px(ctx, 12, -22, 4, 4, pal.accent); }
  if (model === 'magma') { px(ctx, -22, -24, 8, 8, pal.glow); px(ctx, 16, -24, 8, 8, pal.glow); }
  if (model === 'bard') { px(ctx, -20, -24, 8, 10, pal.secondary); px(ctx, -18, -22, 4, 6, pal.accent); }
  if (model === 'void') { px(ctx, -20, -24, 8, 8, '#7af0ff'); px(ctx, -18, -22, 4, 4, pal.glow); }
  if (model === 'alchemist') { px(ctx, 12, -24, 8, 10, pal.secondary); px(ctx, 14, -22, 4, 6, pal.glow); }
  if (model === 'king') { px(ctx, -20, -24, 8, 8, pal.metal); px(ctx, -18, -22, 4, 4, pal.glow); }
  if (model === 'druid') { px(ctx, 10, -32, 8, 8, pal.secondary); px(ctx, 12, -30, 4, 4, pal.glow); }
  if (model === 'golem') { px(ctx, 16, -28, 10, 10, pal.metal); px(ctx, 18, -26, 6, 6, pal.accent); }
  if (model === 'monk') { px(ctx, 10, -28, 8, 8, pal.secondary); px(ctx, 12, -26, 4, 4, pal.glow); }
  if (model === 'mage') { px(ctx, 18, -62, 6, 8, pal.glow); px(ctx, 19, -60, 4, 4, pal.accent); }
  if (model === 'reaper') { px(ctx, 10, -26, 8, 10, pal.metal); px(ctx, 12, -24, 4, 6, pal.glow); }
  if (model === 'crystal') { px(ctx, 10, -26, 8, 10, pal.metal); px(ctx, 12, -24, 4, 6, pal.glow); }
  if (model === 'venom') { px(ctx, 10, -26, 8, 10, pal.secondary); px(ctx, 12, -24, 4, 6, pal.glow); }
  if (model === 'cleric') { px(ctx, 10, -26, 8, 10, pal.accent); px(ctx, 12, -24, 4, 6, pal.glow); }
  if (model === 'tinker') { px(ctx, 10, -26, 8, 10, pal.metal); px(ctx, 12, -24, 4, 6, pal.glow); }
  if (model === 'dancer') { px(ctx, -16, -26, 8, 10, pal.glow); px(ctx, -14, -24, 4, 6, pal.accent); }
  if (model === 'magma') { px(ctx, 16, -26, 8, 8, pal.glow); px(ctx, 18, -24, 4, 4, pal.accent); }
  if (model === 'bard') { px(ctx, 10, -26, 8, 8, pal.secondary); px(ctx, 12, -24, 4, 4, pal.accent); }
  if (model === 'void') { px(ctx, 10, -26, 8, 8, '#7af0ff'); px(ctx, 12, -24, 4, 4, pal.glow); }
  if (model === 'alchemist') { px(ctx, -16, -26, 8, 10, pal.secondary); px(ctx, -14, -24, 4, 6, pal.glow); }
  if (model === 'king') { px(ctx, 10, -28, 8, 10, pal.cape); px(ctx, 12, -26, 4, 6, pal.accent); }
  if (model === 'knight') { px(ctx, -14, -10, 8, 4, pal.accent); px(ctx, 6, -10, 8, 4, pal.metal); }
  if (model === 'paladin') { px(ctx, -42, -88, 16, 4, pal.metal); px(ctx, -40, -94, 4, 8, pal.accent); }
  if (model === 'lancer') { px(ctx, -28, -58, 8, 10, pal.glow); px(ctx, -26, -56, 4, 6, pal.accent); }
  if (model === 'archer') { px(ctx, -14, -10, 8, 8, pal.accent); px(ctx, 6, -10, 8, 8, pal.glow); }
  if (model === 'rogue') { px(ctx, 10, -18, 8, 10, pal.secondary); px(ctx, 12, -16, 4, 6, pal.metal); }
  if (model === 'druid') { px(ctx, -22, -22, 8, 10, pal.secondary); px(ctx, -20, -20, 4, 6, pal.glow); }
  if (model === 'golem') { px(ctx, -28, -22, 10, 10, pal.metal); px(ctx, -26, -20, 6, 6, pal.accent); }
  if (model === 'monk') { px(ctx, -20, -22, 8, 8, pal.secondary); px(ctx, -18, -20, 4, 4, pal.glow); }
  if (model === 'mage') { px(ctx, -22, -22, 8, 10, pal.secondary); px(ctx, -20, -20, 4, 6, pal.glow); }
  if (model === 'reaper') { px(ctx, -24, -22, 8, 10, pal.metal); px(ctx, -22, -20, 4, 6, pal.glow); }
  if (model === 'crystal') { px(ctx, -24, -22, 8, 10, pal.metal); px(ctx, -22, -20, 4, 6, pal.glow); }
  if (model === 'venom') { px(ctx, -22, -22, 8, 10, pal.secondary); px(ctx, -20, -20, 4, 6, pal.glow); }
  if (model === 'cleric') { px(ctx, -22, -22, 8, 10, pal.accent); px(ctx, -20, -20, 4, 6, pal.glow); }
  if (model === 'tinker') { px(ctx, -22, -22, 8, 10, pal.metal); px(ctx, -20, -20, 4, 6, pal.glow); }
  if (model === 'dancer') { px(ctx, 10, -22, 8, 10, pal.glow); px(ctx, 12, -20, 4, 6, pal.accent); }
  if (model === 'magma') { px(ctx, -26, -22, 8, 8, pal.glow); px(ctx, -24, -20, 4, 4, pal.accent); }
  if (model === 'bard') { px(ctx, -24, -22, 8, 8, pal.secondary); px(ctx, -22, -20, 4, 4, pal.accent); }
  if (model === 'void') { px(ctx, -24, -22, 8, 8, '#7af0ff'); px(ctx, -22, -20, 4, 4, pal.glow); }
  if (model === 'alchemist') { px(ctx, 10, -22, 8, 10, pal.secondary); px(ctx, 12, -20, 4, 6, pal.glow); }
  if (model === 'king') { px(ctx, -24, -22, 8, 10, pal.cape); px(ctx, -22, -20, 4, 6, pal.accent); }
  if (model === 'knight') { px(ctx, -48, -20, 8, 6, pal.accent); px(ctx, -46, -18, 4, 3, pal.glow); }
  if (model === 'paladin') { px(ctx, -38, -118, 8, 6, pal.glow); px(ctx, -36, -122, 4, 4, pal.accent); }
  if (model === 'lancer') { px(ctx, -22, 0, 18, 3, pal.glow); px(ctx, 4, 0, 18, 3, pal.accent); }
  if (model === 'archer') { px(ctx, -32, -46, 8, 4, pal.accent); px(ctx, -30, -44, 4, 2, pal.glow); }
  if (model === 'rogue') { px(ctx, 12, -20, 6, 8, pal.secondary); px(ctx, 13, -18, 3, 4, pal.accent); }
  if (model === 'druid') { px(ctx, -4, -26, 8, 4, pal.accent); px(ctx, -2, -24, 4, 2, pal.glow); }
  if (model === 'golem') { px(ctx, -26, -14, 8, 4, pal.accent); px(ctx, -24, -12, 4, 2, pal.glow); }
  if (model === 'monk') { px(ctx, 10, -20, 6, 6, pal.accent); px(ctx, 11, -18, 3, 3, pal.glow); }
  if (model === 'mage') { px(ctx, -24, -24, 6, 8, pal.glow); px(ctx, -22, -22, 3, 4, pal.accent); }
  if (model === 'reaper') { px(ctx, -24, -26, 6, 8, pal.glow); px(ctx, -22, -24, 3, 4, pal.accent); }
  if (model === 'crystal') { px(ctx, -24, -26, 6, 8, pal.glow); px(ctx, -22, -24, 3, 4, pal.accent); }
  if (model === 'venom') { px(ctx, 10, -18, 6, 8, pal.glow); px(ctx, 11, -16, 3, 4, pal.accent); }
  if (model === 'cleric') { px(ctx, -6, -24, 12, 4, pal.accent); px(ctx, -2, -22, 4, 2, pal.glow); }
  if (model === 'tinker') { px(ctx, 10, -24, 8, 6, pal.glow); px(ctx, 12, -22, 4, 3, pal.accent); }
  if (model === 'dancer') { px(ctx, 10, -24, 8, 8, pal.glow); px(ctx, 12, -22, 4, 4, pal.accent); }
  if (model === 'magma') { px(ctx, -26, -26, 6, 8, pal.glow); px(ctx, -24, -24, 3, 4, pal.accent); }
  if (model === 'bard') { px(ctx, -24, -26, 6, 8, pal.glow); px(ctx, -22, -24, 3, 4, pal.accent); }
  if (model === 'void') { px(ctx, 10, -24, 6, 8, pal.glow); px(ctx, 11, -22, 3, 4, '#7af0ff'); }
  if (model === 'alchemist') { px(ctx, 10, -24, 6, 8, pal.glow); px(ctx, 11, -22, 3, 4, '#9dffb0'); }
  if (model === 'king') { px(ctx, -6, -24, 12, 4, pal.accent); px(ctx, -2, -22, 4, 2, pal.glow); }
  if (model === 'knight') { px(ctx, -8, -36, 16, 5, pal.accent); px(ctx, -4, -34, 8, 3, pal.glow); }
  if (model === 'paladin') { px(ctx, -8, -34, 16, 5, pal.glow); px(ctx, -4, -32, 8, 3, '#fff1c2'); }
  if (model === 'lancer') { px(ctx, -6, -82, 12, 4, pal.glow); px(ctx, -2, -86, 4, 5, pal.accent); }
  if (model === 'archer') { px(ctx, -6, -80, 6, 8, pal.glow); px(ctx, -4, -84, 3, 5, pal.accent); }
  if (model === 'rogue') { px(ctx, 6, -34, 8, 4, pal.cape); px(ctx, 8, -32, 4, 2, pal.accent); }
  if (model === 'druid') { px(ctx, 8, -32, 6, 6, pal.glow); px(ctx, 9, -30, 3, 3, pal.accent); }
  if (model === 'golem') { px(ctx, 16, -20, 8, 6, pal.metal); px(ctx, 18, -18, 4, 3, pal.accent); }
  if (model === 'monk') { px(ctx, -14, -26, 6, 6, pal.secondary); px(ctx, -12, -24, 3, 3, pal.glow); }
  if (model === 'mage') { px(ctx, 10, -26, 6, 8, pal.glow); px(ctx, 11, -24, 3, 4, '#ffffff'); }
  if (model === 'reaper') { px(ctx, 10, -26, 6, 8, pal.metal); px(ctx, 11, -24, 3, 4, pal.glow); }
  if (model === 'crystal') { px(ctx, 10, -26, 6, 8, pal.metal); px(ctx, 11, -24, 3, 4, pal.glow); }
  if (model === 'venom') { px(ctx, -14, -24, 6, 6, pal.secondary); px(ctx, -12, -22, 3, 3, pal.glow); }
  if (model === 'cleric') { px(ctx, 8, -28, 6, 6, pal.accent); px(ctx, 9, -26, 3, 3, pal.glow); }
  if (model === 'tinker') { px(ctx, -14, -26, 6, 6, pal.metal); px(ctx, -12, -24, 3, 3, pal.glow); }
  if (model === 'dancer') { px(ctx, -14, -26, 6, 8, pal.glow); px(ctx, -12, -24, 3, 4, pal.accent); }
  if (model === 'magma') { px(ctx, 12, -26, 6, 6, pal.glow); px(ctx, 13, -24, 3, 3, '#fff1c2'); }
  if (model === 'bard') { px(ctx, 10, -26, 6, 8, pal.secondary); px(ctx, 11, -24, 3, 4, pal.accent); }
  if (model === 'void') { px(ctx, -14, -26, 6, 6, '#7af0ff'); px(ctx, -12, -24, 3, 3, pal.glow); }
  if (model === 'alchemist') { px(ctx, -14, -26, 6, 6, pal.secondary); px(ctx, -12, -24, 3, 3, pal.glow); }
  if (model === 'king') { px(ctx, 8, -28, 6, 6, pal.cape); px(ctx, 9, -26, 3, 3, pal.accent); }
  if (model === 'knight') { px(ctx, -20, -36, 10, 8, pal.accent); px(ctx, -18, -34, 6, 5, pal.metal); }
  if (model === 'paladin') { px(ctx, -30, -32, 8, 4, pal.metal); px(ctx, -28, -30, 4, 8, pal.glow); }
  if (model === 'lancer') { px(ctx, 30, -42, 6, 6, pal.glow); px(ctx, 31, -41, 4, 4, pal.accent); }
  if (model === 'archer') { px(ctx, -16, -66, 32, 3, pal.accent); px(ctx, -8, -68, 8, 3, pal.glow); }
  if (model === 'rogue') { px(ctx, -14, -8, 8, 4, pal.secondary); px(ctx, 6, -8, 8, 4, pal.accent); }
  if (model === 'druid') { px(ctx, 8, -24, 8, 8, pal.secondary); px(ctx, 10, -22, 4, 4, pal.glow); }
  if (model === 'golem') { px(ctx, 8, -22, 10, 8, pal.metal); px(ctx, 10, -20, 6, 4, pal.accent); }
  if (model === 'monk') { px(ctx, 8, -24, 8, 8, pal.secondary); px(ctx, 10, -22, 4, 4, pal.glow); }
  if (model === 'mage') { px(ctx, -18, -24, 8, 10, pal.secondary); px(ctx, -16, -22, 4, 6, pal.glow); }
  if (model === 'reaper') { px(ctx, 8, -24, 8, 8, pal.metal); px(ctx, 10, -22, 4, 4, pal.glow); }
  if (model === 'crystal') { px(ctx, -18, -24, 8, 10, pal.metal); px(ctx, -16, -22, 4, 6, pal.glow); }
  if (model === 'venom') { px(ctx, 8, -22, 8, 8, pal.secondary); px(ctx, 10, -20, 4, 4, pal.glow); }
  if (model === 'cleric') { px(ctx, 8, -22, 8, 8, pal.accent); px(ctx, 10, -20, 4, 4, pal.glow); }
  if (model === 'tinker') { px(ctx, 8, -22, 10, 6, pal.metal); px(ctx, 10, -20, 6, 3, pal.glow); }
  if (model === 'dancer') { px(ctx, -16, -24, 8, 10, pal.glow); px(ctx, -14, -22, 4, 6, pal.accent); }
  if (model === 'magma') { px(ctx, 8, -22, 10, 8, pal.glow); px(ctx, 10, -20, 6, 4, '#fff1c2'); }
  if (model === 'bard') { px(ctx, 8, -22, 8, 6, pal.accent); px(ctx, 10, -20, 4, 3, pal.glow); }
  if (model === 'void') { px(ctx, 8, -22, 8, 8, '#7af0ff'); px(ctx, 10, -20, 4, 4, pal.glow); }
  if (model === 'alchemist') { px(ctx, -16, -24, 8, 8, pal.secondary); px(ctx, -14, -22, 4, 4, pal.glow); }
  if (model === 'king') { px(ctx, 8, -22, 8, 8, pal.accent); px(ctx, 10, -20, 4, 4, pal.glow); }
  if (model === 'knight') { px(ctx, 16, -20, 10, 8, pal.accent); px(ctx, 18, -18, 6, 5, pal.metal); }
  if (model === 'paladin') { px(ctx, 18, -64, 12, 5, pal.metal); px(ctx, 20, -62, 8, 3, pal.glow); }
  if (model === 'lancer') { px(ctx, 6, -42, 8, 8, pal.glow); px(ctx, 8, -40, 4, 4, pal.accent); }
  if (model === 'archer') { px(ctx, 14, -44, 6, 8, pal.accent); px(ctx, 16, -42, 3, 4, pal.glow); }
  if (model === 'rogue') { px(ctx, -4, -30, 8, 4, pal.accent); px(ctx, -2, -29, 4, 2, pal.glow); }
  if (model === 'druid') { px(ctx, -8, -20, 8, 8, pal.secondary); px(ctx, -6, -18, 4, 4, pal.glow); }
  if (model === 'golem') { px(ctx, 8, -20, 10, 8, pal.metal); px(ctx, 10, -18, 6, 4, pal.accent); }
  if (model === 'monk') { px(ctx, -8, -20, 8, 8, pal.secondary); px(ctx, -6, -18, 4, 4, pal.glow); }
  if (model === 'mage') { px(ctx, 8, -20, 8, 8, pal.glow); px(ctx, 10, -18, 4, 4, pal.accent); }
  if (model === 'reaper') { px(ctx, -8, -20, 8, 8, pal.metal); px(ctx, -6, -18, 4, 4, pal.glow); }
  if (model === 'crystal') { px(ctx, 8, -20, 8, 8, pal.glow); px(ctx, 10, -18, 4, 4, pal.accent); }
  if (model === 'venom') { px(ctx, -8, -20, 8, 8, pal.secondary); px(ctx, -6, -18, 4, 4, pal.glow); }
  if (model === 'cleric') { px(ctx, 8, -20, 8, 8, pal.accent); px(ctx, 10, -18, 4, 4, pal.glow); }
  if (model === 'tinker') { px(ctx, -8, -20, 8, 8, pal.metal); px(ctx, -6, -18, 4, 4, pal.glow); }
  if (model === 'dancer') { px(ctx, 8, -20, 8, 8, pal.glow); px(ctx, 10, -18, 4, 4, pal.accent); }
  if (model === 'magma') { px(ctx, 8, -20, 8, 8, pal.glow); px(ctx, 10, -18, 4, 4, '#fff1c2'); }
  if (model === 'bard') { px(ctx, -8, -20, 8, 8, pal.secondary); px(ctx, -6, -18, 4, 4, pal.accent); }
  if (model === 'void') { px(ctx, 8, -20, 8, 8, '#7af0ff'); px(ctx, 10, -18, 4, 4, pal.glow); }
  if (model === 'alchemist') { px(ctx, 8, -20, 8, 8, pal.secondary); px(ctx, 10, -18, 4, 4, pal.glow); }
  if (model === 'king') { px(ctx, -8, -20, 8, 8, pal.accent); px(ctx, -6, -18, 4, 4, pal.glow); }
  if (model === 'knight') { px(ctx, -8, -22, 16, 8, pal.accent); px(ctx, -6, -20, 12, 5, pal.metal); }
  if (model === 'paladin') { px(ctx, 18, -64, 12, 5, pal.metal); px(ctx, 20, -62, 8, 3, pal.glow); }
  if (model === 'lancer') { px(ctx, 28, -42, 10, 6, pal.glow); px(ctx, 30, -40, 6, 3, pal.accent); }
  if (model === 'archer') { px(ctx, -32, -46, 10, 4, pal.metal); px(ctx, -30, -44, 6, 2, pal.accent); }
  if (model === 'rogue') { px(ctx, 8, -38, 6, 6, pal.accent); px(ctx, 10, -36, 3, 3, pal.glow); }
  if (model === 'druid') { px(ctx, -16, -24, 8, 8, pal.secondary); px(ctx, -14, -22, 4, 4, pal.glow); }
  if (model === 'golem') { px(ctx, 16, -22, 10, 8, pal.metal); px(ctx, 18, -20, 6, 4, pal.accent); }
  if (model === 'monk') { px(ctx, -16, -22, 8, 8, pal.secondary); px(ctx, -14, -20, 4, 4, pal.glow); }
  if (model === 'mage') { px(ctx, 16, -22, 8, 8, pal.glow); px(ctx, 18, -20, 4, 4, pal.accent); }
  if (model === 'reaper') { px(ctx, -16, -22, 8, 8, pal.metal); px(ctx, -14, -20, 4, 4, pal.glow); }
  if (model === 'crystal') { px(ctx, 16, -22, 8, 8, pal.metal); px(ctx, 18, -20, 4, 4, pal.glow); }
  if (model === 'venom') { px(ctx, -16, -22, 8, 8, pal.secondary); px(ctx, -14, -20, 4, 4, pal.glow); }
  if (model === 'cleric') { px(ctx, 16, -22, 8, 8, pal.accent); px(ctx, 18, -20, 4, 4, pal.glow); }
  if (model === 'tinker') { px(ctx, -16, -22, 8, 8, pal.metal); px(ctx, -14, -20, 4, 4, pal.glow); }
  if (model === 'dancer') { px(ctx, 16, -22, 8, 8, pal.glow); px(ctx, 18, -20, 4, 4, pal.accent); }
  if (model === 'magma') { px(ctx, -16, -22, 8, 8, pal.glow); px(ctx, -14, -20, 4, 4, '#fff1c2'); }
  if (model === 'bard') { px(ctx, 16, -22, 8, 8, pal.secondary); px(ctx, 18, -20, 4, 4, pal.accent); }
  if (model === 'void') { px(ctx, -16, -22, 8, 8, '#7af0ff'); px(ctx, -14, -20, 4, 4, pal.glow); }
  if (model === 'alchemist') { px(ctx, 16, -22, 8, 8, pal.secondary); px(ctx, 18, -20, 4, 4, pal.glow); }
  if (model === 'king') { px(ctx, -16, -22, 8, 8, pal.cape); px(ctx, -14, -20, 4, 4, pal.accent); }
}

function redrawRosterSilhouette(ctx, pal, model, slash) {
  if (model === 'knight') {
    const night = isNightKnight(pal);
    const helm = night ? '#2a4060' : pal.metal;
    const steel = night ? '#c5d4e8' : pal.metal;
    const mane = night ? '#8aa0b8' : '#c48a28';
    const cream = night ? '#d7e6f5' : '#fff6d0';
    const horn = night ? '#8aa0b8' : pal.accent;
    px(ctx, -16, -70, 32, 20, helm);
    px(ctx, -24, -70, 10, 10, mane);
    px(ctx, 14, -70, 10, 10, mane);
    px(ctx, -22, -68, 6, 6, cream);
    px(ctx, 16, -68, 6, 6, cream);
    px(ctx, -18, -76, 8, 8, horn);
    px(ctx, 10, -76, 8, 8, horn);
    px(ctx, -24, -84, 8, 8, horn);
    px(ctx, 16, -84, 8, 8, horn);
    px(ctx, -28, -92, 8, 8, horn);
    px(ctx, 20, -92, 8, 8, horn);
    px(ctx, -24, -98, 8, 6, horn);
    px(ctx, 16, -98, 8, 6, horn);
    px(ctx, -18, -100, 8, 6, cream);
    px(ctx, 10, -100, 8, 6, cream);
    px(ctx, -48, -60, 30, 48, mane);
    px(ctx, -50, -54, 8, 10, shade(mane, -12));
    px(ctx, -22, -54, 8, 10, shade(mane, -12));
    px(ctx, -46, -22, 10, 8, cream);
    px(ctx, -44, -56, 22, 40, shade(pal.secondary, -18));
    px(ctx, -42, -54, 18, 36, steel);
    px(ctx, -40, -50, 6, 6, mane);
    px(ctx, -30, -50, 6, 6, mane);
    px(ctx, -38, -48, 10, 16, pal.accent);
    px(ctx, -37, -46, 3, 3, '#1a1420');
    px(ctx, -32, -46, 3, 3, '#1a1420');
    px(ctx, -34, -42, 3, 3, cream);
    if (slash) {
      px(ctx, 16, -42, 36, 7, shade(steel, -24));
      px(ctx, 16, -44, 36, 4, steel);
      px(ctx, 50, -50, 8, 16, pal.glow);
    } else {
      px(ctx, 12, -30, 10, 6, steel);
      px(ctx, 20, -68, 6, 46, shade(steel, -22));
      px(ctx, 21, -66, 4, 42, steel);
      px(ctx, 23, -60, 2, 18, '#ffffff');
      px(ctx, 17, -24, 12, 5, pal.accent);
    }
    px(ctx, -14, -10, 8, 4, mane);
    px(ctx, 6, -10, 8, 4, mane);
    px(ctx, -52, -54, 8, 40, mane);
    px(ctx, -20, -54, 8, 40, mane);
    px(ctx, -46, -16, 28, 6, cream);
    px(ctx, -48, -58, 6, 8, shade(mane, -12));
    px(ctx, -18, -58, 6, 8, shade(mane, -12));
    px(ctx, -10, -40, 20, 8, mane);
    px(ctx, -6, -38, 12, 5, pal.accent);
    px(ctx, -3, -36, 6, 3, pal.glow);
    px(ctx, -1, -35, 2, 2, cream);
    px(ctx, -20, -36, 10, 8, mane);
    px(ctx, -18, -34, 6, 5, cream);
    px(ctx, -16, -32, 3, 3, pal.accent);
    px(ctx, 8, -28, 10, 12, mane);
    px(ctx, 10, -26, 6, 8, cream);
    px(ctx, 11, -24, 4, 4, pal.accent);
    px(ctx, 12, -22, 2, 2, '#1a1420');
    px(ctx, -22, -28, 8, 12, mane);
    px(ctx, -20, -26, 4, 8, cream);
    px(ctx, -19, -24, 2, 2, pal.accent);
    px(ctx, 16, -28, 14, 6, pal.accent);
    px(ctx, 18, -26, 10, 4, mane);
    px(ctx, 20, -24, 6, 4, cream);
    px(ctx, 22, -23, 2, 2, '#1a1420');
    if (!slash) {
      px(ctx, 16, -20, 10, 8, mane);
      px(ctx, 18, -18, 6, 5, cream);
      px(ctx, 20, -16, 2, 2, '#1a1420');
    }
    px(ctx, -8, -22, 16, 8, mane);
    px(ctx, -6, -20, 12, 5, cream);
    px(ctx, -3, -19, 6, 3, pal.accent);
    px(ctx, -1, -18, 2, 2, '#1a1420');
    px(ctx, -14, -58, 28, 8, '#101826');
    eyes(ctx, -11, -57, night ? '#d7e6f5' : pal.glow);
  } else if (model === 'paladin') {
    px(ctx, -14, -70, 28, 18, pal.metal);
    px(ctx, -12, -60, 24, 8, '#1a1420');
    eyes(ctx, -10, -59, '#fff1c2');
    if (!slash) {
      px(ctx, 12, -30, 10, 6, pal.metal);
      px(ctx, 20, -62, 8, 50, '#3a1810');
      px(ctx, 21, -60, 6, 46, pal.secondary);
      px(ctx, 8, -88, 34, 26, '#2a1008');
      px(ctx, 10, -86, 30, 22, pal.metal);
      px(ctx, 14, -82, 22, 14, pal.glow);
    }
    px(ctx, -38, -72, 12, 10, '#2a1008');
    px(ctx, -37, -70, 10, 8, pal.secondary);
    px(ctx, -40, -82, 14, 4, pal.metal);
    px(ctx, -26, -58, 12, 6, pal.secondary);
    px(ctx, -16, -54, 8, 5, pal.glow);
    px(ctx, 6, -36, 8, 10, pal.metal);
    px(ctx, 8, -34, 4, 6, pal.glow);
    px(ctx, 8, -38, 6, 4, pal.metal);
    px(ctx, 10, -36, 4, 8, pal.accent);
    px(ctx, 11, -34, 2, 4, pal.glow);
    px(ctx, -8, -32, 16, 3, pal.metal);
    px(ctx, -2, -34, 4, 6, pal.accent);
    px(ctx, -10, -40, 20, 3, pal.metal);
    px(ctx, -2, -42, 4, 6, pal.accent);
    px(ctx, 6, -38, 12, 4, pal.metal);
    px(ctx, 14, -36, 6, 8, pal.accent);
    px(ctx, 16, -34, 3, 4, pal.glow);
    px(ctx, -12, -64, 24, 4, pal.metal);
    px(ctx, -8, -66, 16, 3, pal.accent);
    px(ctx, -4, -68, 8, 3, pal.glow);
    px(ctx, -22, -30, 10, 12, pal.secondary);
    px(ctx, -20, -28, 6, 8, pal.glow);
    px(ctx, -18, -26, 3, 3, '#fff1c2');
    px(ctx, -18, -20, 4, 12, pal.metal);
    px(ctx, -20, -10, 3, 8, pal.accent);
    px(ctx, -16, -10, 3, 8, pal.glow);
    px(ctx, 8, -28, 8, 10, pal.secondary);
    px(ctx, 10, -26, 4, 6, pal.glow);
    px(ctx, 12, -18, 3, 12, pal.metal);
    px(ctx, 10, -8, 8, 4, pal.accent);
    px(ctx, 12, -6, 4, 2, pal.glow);
    px(ctx, -28, -34, 6, 16, pal.metal);
    px(ctx, -30, -36, 10, 4, pal.accent);
    px(ctx, -27, -32, 4, 10, pal.glow);
    px(ctx, -26, -22, 3, 6, pal.accent);
    px(ctx, -34, -30, 8, 10, pal.metal);
    px(ctx, -32, -28, 4, 6, pal.glow);
    px(ctx, -36, -24, 12, 4, pal.accent);
    px(ctx, -38, -22, 4, 8, pal.metal);
    px(ctx, -37, -20, 2, 4, pal.glow);
    px(ctx, 8, -22, 12, 8, pal.metal);
    px(ctx, 10, -20, 8, 4, pal.glow);
    px(ctx, 12, -16, 4, 8, pal.accent);
    px(ctx, 13, -10, 3, 4, pal.glow);
    px(ctx, 6, -24, 10, 12, pal.secondary);
    px(ctx, 8, -22, 6, 8, pal.glow);
    px(ctx, 9, -20, 4, 4, '#fff1c2');
    px(ctx, 7, -14, 8, 4, pal.metal);
    px(ctx, -40, -30, 6, 16, pal.metal);
    px(ctx, -42, -16, 10, 4, pal.accent);
    px(ctx, -41, -14, 8, 3, pal.glow);
    px(ctx, -39, -28, 4, 8, pal.secondary);
    px(ctx, -42, -88, 16, 4, pal.metal);
    px(ctx, -40, -94, 4, 8, pal.accent);
    px(ctx, -32, -94, 4, 8, pal.glow);
    px(ctx, -38, -96, 8, 3, pal.metal);
    px(ctx, -40, -104, 14, 8, pal.metal);
    px(ctx, -38, -114, 10, 12, pal.secondary);
    px(ctx, -36, -120, 6, 8, pal.glow);
    px(ctx, -35, -124, 4, 5, '#fff1c2');
    px(ctx, -10, -38, 20, 10, '#2a1008');
    px(ctx, -8, -36, 16, 6, pal.glow);
    px(ctx, -6, -34, 4, 3, '#fff1c2');
    px(ctx, 2, -34, 4, 3, '#fff1c2');
    px(ctx, -30, -32, 8, 4, pal.metal);
    px(ctx, -28, -30, 4, 8, pal.secondary);
    px(ctx, -27, -28, 2, 4, pal.glow);
    px(ctx, 8, -30, 10, 12, pal.secondary);
    px(ctx, 10, -28, 6, 8, pal.glow);
    px(ctx, 11, -26, 4, 4, pal.accent);
    px(ctx, 12, -18, 4, 10, pal.metal);
    px(ctx, -28, -28, 8, 10, pal.metal);
    px(ctx, -26, -26, 4, 6, pal.glow);
    px(ctx, -25, -24, 2, 2, pal.accent);
    px(ctx, 22, -90, 8, 4, pal.metal);
    px(ctx, 24, -88, 4, 4, pal.glow);
    px(ctx, 25, -87, 2, 2, '#fff1c2');
    if (!slash) {
      px(ctx, 18, -64, 12, 5, pal.metal);
      px(ctx, 20, -62, 8, 3, pal.glow);
      px(ctx, 22, -61, 4, 2, pal.accent);
    }
    eyes(ctx, -10, -59, '#fff1c2');
  } else if (model === 'lancer') {
    const hood = pal.primary === '#6a96bc' ? '#3a5878' : pal.primary === '#7af0d0' || pal.primary === '#f4fdff' ? '#2f6f90' : '#2f6f90';
    const fur = pal.primary === '#6a96bc' ? '#8ab0cc' : pal.primary === '#c4b06a' ? '#d8c48a' : '#4f8eae';
    px(ctx, -16, -72, 32, 18, hood);
    px(ctx, -20, -68, 8, 16, fur);
    px(ctx, 12, -68, 8, 16, fur);
    px(ctx, -10, -56, 20, 14, pal.skin);
    eyes(ctx, -8, -53, '#1a1420');
    if (!slash) {
      px(ctx, 14, -40, 42, 6, shade(pal.metal, -24));
      px(ctx, 16, -39, 36, 4, pal.metal);
      px(ctx, 50, -43, 10, 9, pal.glow);
      px(ctx, 58, -41, 8, 5, '#ffffff');
      px(ctx, 66, -40, 6, 3, '#d7f6ff');
      px(ctx, 72, -39, 4, 1, '#ffffff');
      px(ctx, 8, -24, 6, 8, '#9ad8ee');
      px(ctx, 9, -18, 4, 6, '#ffffff');
    }
    px(ctx, -12, -58, 24, 3, '#d7f6ff');
    px(ctx, -10, -60, 20, 4, '#d7f6ff');
    px(ctx, -8, -59, 16, 2, '#ffffff');
    px(ctx, -16, -1, 14, 3, '#d7f6ff');
    px(ctx, 2, -1, 14, 3, '#d7f6ff');
    px(ctx, -18, 1, 4, 2, '#ffffff');
    px(ctx, 14, 1, 4, 2, '#ffffff');
    px(ctx, 12, -32, 4, 10, '#9ad8ee');
    px(ctx, 11, -24, 6, 8, '#d7f6ff');
    px(ctx, 12, -18, 4, 6, '#ffffff');
    px(ctx, 10, -34, 10, 8, fur);
    px(ctx, 12, -32, 6, 4, '#d7f6ff');
    px(ctx, 14, -30, 3, 2, '#ffffff');
    px(ctx, 10, -54, 14, 12, fur);
    px(ctx, 12, -52, 10, 8, '#d7f6ff');
    px(ctx, 14, -50, 6, 4, '#ffffff');
    px(ctx, -12, -8, 8, 4, '#d7f6ff');
    px(ctx, 4, -8, 8, 4, '#d7f6ff');
    px(ctx, -10, -7, 4, 2, '#ffffff');
    px(ctx, 6, -7, 4, 2, '#ffffff');
    px(ctx, -22, -44, 8, 6, fur);
    px(ctx, -26, -42, 6, 12, '#d7f6ff');
    px(ctx, -24, -40, 3, 8, '#ffffff');
    px(ctx, -28, -50, 8, 18, fur);
    px(ctx, -26, -48, 4, 14, '#d7f6ff');
    px(ctx, -25, -46, 2, 8, '#ffffff');
    px(ctx, -30, -52, 12, 4, '#9ad8ee');
    px(ctx, 8, -44, 4, 10, '#9ad8ee');
    px(ctx, 6, -38, 6, 8, '#d7f6ff');
    px(ctx, 7, -36, 3, 4, '#ffffff');
    px(ctx, 5, -32, 4, 6, '#9ad8ee');
    px(ctx, 10, -38, 8, 6, fur);
    px(ctx, 12, -36, 4, 3, '#d7f6ff');
    px(ctx, 13, -35, 2, 2, '#ffffff');
    px(ctx, 22, -42, 8, 8, '#9ad8ee');
    px(ctx, 24, -40, 4, 4, '#ffffff');
    px(ctx, 20, -40, 4, 4, '#d7f6ff');
    px(ctx, 28, -34, 4, 10, '#d7f6ff');
    px(ctx, 26, -26, 8, 4, '#9ad8ee');
    px(ctx, 28, -24, 4, 2, '#ffffff');
    px(ctx, -26, -64, 6, 8, fur);
    px(ctx, -28, -58, 8, 10, '#d7f6ff');
    px(ctx, -26, -56, 4, 6, '#ffffff');
    px(ctx, -25, -54, 2, 3, pal.glow);
    px(ctx, -22, 0, 20, 4, '#d7f6ff');
    px(ctx, 2, 0, 20, 4, '#d7f6ff');
    px(ctx, -26, 2, 6, 3, '#ffffff');
    px(ctx, 20, 2, 6, 3, '#ffffff');
    px(ctx, -18, -2, 4, 3, '#9ad8ee');
    px(ctx, 14, -2, 4, 3, '#9ad8ee');
    px(ctx, -4, -84, 8, 6, hood);
    px(ctx, -2, -90, 4, 8, '#d7f6ff');
    px(ctx, -1, -94, 2, 6, '#ffffff');
    px(ctx, 30, -42, 6, 6, '#9ad8ee');
    px(ctx, 31, -41, 4, 4, '#ffffff');
    px(ctx, 32, -40, 2, 2, pal.glow);
    px(ctx, -22, -30, 8, 12, fur);
    px(ctx, -20, -28, 4, 8, '#d7f6ff');
    px(ctx, -19, -26, 2, 4, '#ffffff');
    px(ctx, 10, -28, 8, 12, fur);
    px(ctx, 12, -26, 4, 8, '#d7f6ff');
    px(ctx, 13, -24, 2, 3, '#ffffff');
    px(ctx, 36, -42, 8, 8, '#9ad8ee');
    px(ctx, 38, -40, 4, 4, '#ffffff');
    px(ctx, 39, -39, 2, 2, pal.glow);
    if (!slash) {
      px(ctx, 6, -42, 8, 8, '#9ad8ee');
      px(ctx, 8, -40, 4, 4, '#ffffff');
      px(ctx, 9, -39, 2, 2, pal.glow);
      px(ctx, 28, -42, 10, 6, '#9ad8ee');
      px(ctx, 30, -40, 6, 3, '#ffffff');
      px(ctx, 32, -39, 2, 2, pal.glow);
    }
    eyes(ctx, -8, -53, '#1a1420');
  } else if (model === 'archer') {
    px(ctx, 10, -38, 10, 6, pal.primary);
    px(ctx, 18, -40, 6, 8, pal.skin);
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
    px(ctx, 26, -50, 4, 10, pal.glow);
    px(ctx, 28, -54, 3, 6, pal.accent);
    px(ctx, -22, -48, 10, 4, pal.metal);
    px(ctx, -14, -46, 8, 3, pal.accent);
    px(ctx, -30, -64, 12, 4, pal.metal);
    px(ctx, -28, -66, 8, 3, pal.accent);
    px(ctx, -8, -90, 5, 10, pal.glow);
    px(ctx, -6, -96, 4, 8, pal.accent);
    px(ctx, 16, -36, 8, 6, pal.accent);
    px(ctx, 18, -34, 4, 3, pal.glow);
    px(ctx, 19, -33, 2, 2, '#ffffff');
    px(ctx, -20, -50, 8, 6, pal.glow);
    px(ctx, -18, -48, 4, 3, pal.accent);
    px(ctx, -17, -47, 2, 2, '#ffffff');
    px(ctx, 24, -38, 4, 6, pal.accent);
    px(ctx, 25, -36, 2, 2, '#ffffff');
    px(ctx, -14, -4, 4, 4, pal.glow);
    px(ctx, 12, -4, 4, 4, pal.accent);
    px(ctx, -16, -2, 3, 3, '#ffffff');
    px(ctx, 14, -2, 3, 3, '#ffffff');
    px(ctx, 16, -34, 8, 6, pal.accent);
    px(ctx, 18, -32, 4, 3, pal.glow);
    px(ctx, 19, -31, 2, 2, '#ffffff');
    px(ctx, -28, -52, 8, 6, pal.accent);
    px(ctx, -26, -50, 4, 3, pal.glow);
    px(ctx, -25, -49, 2, 2, '#ffffff');
    px(ctx, -22, -50, 6, 4, pal.metal);
    px(ctx, 18, -38, 6, 6, pal.accent);
    px(ctx, 20, -36, 3, 3, pal.glow);
    px(ctx, 21, -35, 2, 2, '#ffffff');
    px(ctx, -18, -48, 8, 6, pal.accent);
    px(ctx, -16, -46, 4, 3, pal.glow);
    px(ctx, -15, -45, 2, 2, '#ffffff');
    px(ctx, -12, -46, 6, 3, pal.metal);
    px(ctx, 16, -80, 8, 6, pal.accent);
    px(ctx, 18, -78, 4, 3, pal.glow);
    px(ctx, 16, -10, 8, 6, pal.accent);
    px(ctx, 18, -8, 4, 3, pal.glow);
    px(ctx, -14, -10, 8, 8, pal.accent);
    px(ctx, -12, -8, 4, 4, pal.glow);
    px(ctx, -11, -7, 2, 2, '#ffffff');
    px(ctx, 6, -10, 8, 8, pal.accent);
    px(ctx, 8, -8, 4, 4, pal.glow);
    px(ctx, 9, -7, 2, 2, '#ffffff');
    px(ctx, -10, -56, 20, 14, pal.skin);
    px(ctx, -34, -72, 14, 30, pal.secondary);
    px(ctx, -32, -80, 4, 12, pal.accent);
    px(ctx, -27, -82, 4, 14, pal.glow);
    px(ctx, -30, -44, 10, 4, pal.metal);
    px(ctx, -8, -78, 6, 12, pal.glow);
    px(ctx, -6, -86, 4, 10, pal.accent);
    px(ctx, -5, -90, 2, 6, '#ffffff');
    px(ctx, -16, -66, 32, 3, pal.accent);
    px(ctx, -8, -68, 8, 3, pal.glow);
    px(ctx, 4, -68, 6, 3, pal.metal);
    px(ctx, 8, -28, 8, 10, pal.secondary);
    px(ctx, 10, -26, 4, 6, pal.glow);
    px(ctx, 11, -24, 2, 3, pal.accent);
    px(ctx, -22, -28, 8, 10, pal.secondary);
    px(ctx, -20, -26, 4, 6, pal.glow);
    px(ctx, -19, -24, 2, 2, pal.accent);
    px(ctx, -32, -78, 12, 4, pal.metal);
    px(ctx, -30, -80, 8, 3, pal.accent);
    px(ctx, -28, -82, 4, 3, pal.glow);
    px(ctx, 14, -44, 6, 8, pal.accent);
    px(ctx, 16, -42, 3, 4, pal.glow);
    px(ctx, 17, -41, 2, 2, '#ffffff');
    px(ctx, -32, -46, 10, 4, pal.metal);
    px(ctx, -30, -44, 6, 2, pal.accent);
    px(ctx, -28, -43, 2, 2, pal.glow);
    eyes(ctx, -8, -53, '#1a1420');
  } else if (model === 'rogue') {
    px(ctx, -18, -68, 36, 16, pal.secondary);
    px(ctx, -14, -76, 28, 10, pal.secondary);
    px(ctx, -10, -82, 20, 8, pal.primary);
    px(ctx, -6, -86, 12, 6, pal.secondary);
    px(ctx, -10, -56, 20, 16, pal.skin);
    px(ctx, -8, -44, 16, 6, pal.skin);
    eyes(ctx, -9, -53, '#1a1420');
    px(ctx, -5, -42, 10, 3, '#5a3a32');
    px(ctx, -3, -41, 6, 2, '#c48a78');
    px(ctx, 8, -40, 12, 5, pal.cape);
    px(ctx, -16, -28, 6, 6, pal.skin);
    px(ctx, 10, -28, 6, 6, pal.skin);
    px(ctx, -20, -28, 6, 18, '#2a2438');
    px(ctx, -19, -26, 4, 14, pal.metal);
    px(ctx, -18, -24, 2, 10, '#ffffff');
    px(ctx, -21, -30, 8, 4, pal.accent);
    px(ctx, -18, -12, 3, 8, pal.metal);
    px(ctx, -17, -4, 2, 4, '#ffffff');
    px(ctx, 14, -28, 6, 18, '#2a2438');
    px(ctx, 15, -26, 4, 14, pal.metal);
    px(ctx, 16, -24, 2, 10, '#ffffff');
    px(ctx, 13, -30, 8, 4, pal.accent);
    px(ctx, 16, -12, 3, 8, pal.metal);
    px(ctx, 17, -4, 2, 4, '#ffffff');
    px(ctx, -11, -56, 22, 5, pal.secondary);
    px(ctx, -10, -42, 20, 8, pal.skin);
    px(ctx, -5, -42, 10, 3, '#5a3a32');
    px(ctx, -3, -41, 6, 2, '#c48a78');
    px(ctx, -12, -34, 24, 3, pal.secondary);
    px(ctx, -4, -32, 8, 4, pal.accent);
    px(ctx, 6, -32, 8, 8, pal.secondary);
    px(ctx, 8, -30, 4, 4, pal.accent);
    px(ctx, -14, -30, 8, 8, pal.secondary);
    px(ctx, -12, -28, 4, 4, pal.accent);
    px(ctx, -3, -84, 6, 4, pal.accent);
    px(ctx, -1, -82, 2, 2, pal.glow);
    px(ctx, -16, -24, 6, 8, pal.secondary);
    px(ctx, 10, -24, 6, 8, pal.secondary);
    px(ctx, -15, -22, 4, 4, pal.accent);
    px(ctx, 11, -22, 4, 4, pal.glow);
    px(ctx, 10, -38, 4, 4, pal.accent);
    px(ctx, 11, -37, 2, 2, pal.glow);
    px(ctx, -10, -36, 20, 3, pal.secondary);
    px(ctx, -2, -34, 4, 8, pal.metal);
    px(ctx, -1, -32, 2, 4, '#ffffff');
    px(ctx, 4, -35, 3, 6, pal.accent);
    px(ctx, -8, -28, 8, 8, pal.secondary);
    px(ctx, -6, -26, 4, 4, pal.accent);
    px(ctx, -5, -25, 2, 2, pal.glow);
    px(ctx, -18, -22, 5, 10, pal.secondary);
    px(ctx, -17, -20, 3, 6, pal.metal);
    px(ctx, 13, -22, 5, 10, pal.secondary);
    px(ctx, 14, -20, 3, 6, pal.metal);
    px(ctx, -8, -22, 8, 8, pal.secondary);
    px(ctx, -6, -20, 4, 4, pal.accent);
    px(ctx, -5, -19, 2, 2, pal.glow);
    px(ctx, 8, -26, 6, 10, pal.secondary);
    px(ctx, 9, -24, 4, 6, pal.metal);
    px(ctx, 10, -22, 2, 3, '#ffffff');
    px(ctx, 7, -28, 8, 3, pal.accent);
    px(ctx, -8, -26, 6, 10, pal.secondary);
    px(ctx, -7, -24, 4, 6, pal.glow);
    px(ctx, -6, -22, 2, 3, pal.accent);
    px(ctx, -8, -28, 6, 3, pal.metal);
    px(ctx, 10, -18, 8, 10, pal.secondary);
    px(ctx, 12, -16, 4, 6, pal.metal);
    px(ctx, 13, -14, 2, 3, pal.accent);
    px(ctx, 11, -20, 6, 3, pal.glow);
    px(ctx, 12, -24, 8, 12, pal.secondary);
    px(ctx, 14, -22, 4, 6, pal.accent);
    px(ctx, 15, -20, 2, 2, pal.glow);
    px(ctx, 6, -36, 10, 6, pal.cape);
    px(ctx, 8, -34, 6, 3, pal.accent);
    px(ctx, 10, -33, 2, 2, pal.glow);
    px(ctx, -5, -42, 10, 3, '#5a3a32');
    px(ctx, -3, -41, 6, 2, '#c48a78');
    px(ctx, -14, -8, 8, 4, pal.secondary);
    px(ctx, 6, -8, 8, 4, pal.secondary);
    px(ctx, -12, -6, 4, 2, pal.accent);
    px(ctx, 8, -6, 4, 2, pal.glow);
    px(ctx, 8, -24, 8, 10, pal.secondary);
    px(ctx, 10, -22, 4, 6, pal.metal);
    px(ctx, 11, -20, 2, 3, pal.accent);
    px(ctx, -16, -18, 8, 10, pal.secondary);
    px(ctx, -14, -16, 4, 6, pal.metal);
    px(ctx, -13, -14, 2, 2, pal.accent);
    px(ctx, -21, -32, 6, 4, pal.accent);
    px(ctx, 15, -32, 6, 4, pal.glow);
    px(ctx, -4, -30, 8, 4, pal.accent);
    px(ctx, -2, -29, 4, 2, pal.glow);
    px(ctx, -5, -42, 10, 3, '#5a3a32');
    px(ctx, -3, -41, 6, 2, '#c48a78');
    px(ctx, 8, -38, 6, 6, pal.accent);
    px(ctx, 10, -36, 3, 3, pal.glow);
    px(ctx, 11, -35, 2, 2, '#ffffff');
    eyes(ctx, -9, -53, '#1a1420');
  } else if (model === 'druid') {
    px(ctx, -20, -98, 6, 24, pal.accent);
    px(ctx, 14, -98, 6, 24, pal.accent);
    px(ctx, -4, -106, 8, 30, pal.glow);
    px(ctx, 18, -50, 10, 8, pal.accent);
    px(ctx, 20, -46, 6, 6, pal.glow);
    px(ctx, -9, -56, 18, 12, pal.skin);
    px(ctx, 16, -48, 6, 10, pal.glow);
    px(ctx, 18, -44, 4, 6, pal.accent);
    px(ctx, 14, -58, 8, 16, pal.secondary);
    px(ctx, 16, -54, 4, 10, pal.glow);
    px(ctx, -6, -78, 12, 6, pal.accent);
    px(ctx, -4, -76, 8, 3, pal.glow);
    px(ctx, 10, -32, 8, 8, pal.glow);
    px(ctx, 12, -30, 4, 4, pal.accent);
    px(ctx, 16, -52, 6, 8, pal.accent);
    px(ctx, 17, -50, 4, 4, pal.glow);
    px(ctx, -8, -26, 8, 8, pal.secondary);
    px(ctx, -6, -24, 4, 4, pal.glow);
    px(ctx, -4, -22, 3, 3, pal.accent);
    px(ctx, 8, -26, 8, 8, pal.secondary);
    px(ctx, 10, -24, 4, 4, pal.glow);
    px(ctx, 11, -23, 2, 2, pal.accent);
    px(ctx, -20, -24, 8, 10, pal.secondary);
    px(ctx, -18, -22, 4, 6, pal.glow);
    px(ctx, -17, -20, 2, 3, pal.accent);
    px(ctx, 10, -28, 8, 6, pal.accent);
    px(ctx, 12, -26, 4, 3, pal.glow);
    px(ctx, -18, -32, 8, 8, pal.secondary);
    px(ctx, -16, -30, 4, 4, pal.glow);
    px(ctx, -15, -28, 2, 2, pal.accent);
    px(ctx, 10, -32, 8, 8, pal.secondary);
    px(ctx, 12, -30, 4, 4, pal.glow);
    px(ctx, 13, -28, 2, 2, pal.accent);
    px(ctx, -22, -22, 8, 10, pal.secondary);
    px(ctx, -20, -20, 4, 6, pal.glow);
    px(ctx, -19, -18, 2, 3, pal.accent);
    px(ctx, -6, -30, 12, 8, pal.secondary);
    px(ctx, -4, -28, 8, 4, pal.accent);
    px(ctx, -2, -26, 4, 3, pal.glow);
    px(ctx, 8, -34, 8, 10, pal.secondary);
    px(ctx, 10, -32, 4, 6, pal.glow);
    px(ctx, 11, -30, 2, 3, pal.accent);
    px(ctx, 8, -24, 8, 8, pal.secondary);
    px(ctx, 10, -22, 4, 4, pal.glow);
    px(ctx, 11, -20, 2, 2, pal.accent);
    px(ctx, -22, -48, 8, 8, pal.secondary);
    px(ctx, -20, -46, 4, 4, pal.glow);
    px(ctx, -19, -44, 2, 2, pal.accent);
    px(ctx, 12, -48, 8, 8, pal.accent);
    px(ctx, 14, -46, 4, 4, pal.glow);
    px(ctx, 15, -44, 2, 2, pal.secondary);
    px(ctx, -8, -20, 8, 8, pal.secondary);
    px(ctx, -6, -18, 4, 4, pal.glow);
    px(ctx, -5, -17, 2, 2, pal.accent);
    eyes(ctx, -7, -53, '#1a1420');
  } else if (model === 'golem') {
    px(ctx, -32, -48, 16, 18, pal.metal);
    px(ctx, 16, -48, 16, 18, pal.metal);
    px(ctx, -12, -68, 24, 16, pal.metal);
    px(ctx, -10, -60, 8, 7, pal.glow);
    px(ctx, 2, -60, 8, 7, pal.glow);
    px(ctx, -30, -52, 8, 8, pal.accent);
    px(ctx, 22, -52, 8, 8, pal.accent);
    px(ctx, -6, -48, 12, 4, pal.accent);
    px(ctx, -3, -46, 6, 4, pal.glow);
    px(ctx, -34, -36, 8, 8, pal.metal);
    px(ctx, 26, -36, 8, 8, pal.metal);
    px(ctx, -8, -74, 16, 4, pal.metal);
    px(ctx, -4, -76, 8, 3, pal.accent);
    px(ctx, -16, -12, 12, 6, pal.metal);
    px(ctx, 5, -12, 12, 6, pal.metal);
    px(ctx, -12, -10, 4, 3, pal.accent);
    px(ctx, 9, -10, 4, 3, pal.glow);
    px(ctx, -8, -36, 16, 6, pal.metal);
    px(ctx, -4, -34, 8, 3, pal.accent);
    px(ctx, -14, -12, 10, 6, pal.metal);
    px(ctx, 5, -12, 10, 6, pal.metal);
    px(ctx, -12, -10, 4, 3, pal.accent);
    px(ctx, 7, -10, 4, 3, pal.glow);
    px(ctx, -8, -28, 16, 4, pal.metal);
    px(ctx, -4, -26, 8, 3, pal.accent);
    px(ctx, -2, -25, 4, 2, pal.glow);
    px(ctx, -22, -44, 8, 8, pal.metal);
    px(ctx, -20, -42, 4, 4, pal.accent);
    px(ctx, 16, -44, 8, 8, pal.metal);
    px(ctx, 18, -42, 4, 4, pal.glow);
    px(ctx, 8, -22, 10, 8, pal.metal);
    px(ctx, 10, -20, 6, 4, pal.accent);
    px(ctx, -24, -28, 10, 10, pal.metal);
    px(ctx, -22, -26, 6, 6, pal.accent);
    px(ctx, -20, -24, 3, 3, pal.glow);
    px(ctx, 16, -28, 10, 10, pal.metal);
    px(ctx, 18, -26, 6, 6, pal.accent);
    px(ctx, 20, -24, 3, 3, pal.glow);
    px(ctx, -28, -22, 10, 10, pal.metal);
    px(ctx, -26, -20, 6, 6, pal.accent);
    px(ctx, -24, -18, 3, 3, pal.glow);
    px(ctx, -28, -18, 10, 8, pal.metal);
    px(ctx, -26, -16, 6, 4, pal.accent);
    px(ctx, -24, -14, 3, 2, pal.glow);
    px(ctx, 16, -22, 10, 10, pal.metal);
    px(ctx, 18, -20, 6, 6, pal.accent);
    px(ctx, 20, -18, 3, 3, pal.glow);
    px(ctx, 8, -22, 10, 8, pal.metal);
    px(ctx, 10, -20, 6, 4, pal.accent);
    px(ctx, 12, -18, 3, 2, pal.glow);
    px(ctx, -8, -46, 16, 6, pal.metal);
    px(ctx, -4, -44, 8, 3, pal.accent);
    px(ctx, -2, -43, 4, 2, pal.glow);
    px(ctx, 16, -52, 12, 10, pal.metal);
    px(ctx, 18, -50, 8, 6, pal.accent);
    px(ctx, 20, -48, 4, 3, pal.glow);
    px(ctx, 8, -20, 10, 8, pal.metal);
    px(ctx, 10, -18, 6, 4, pal.accent);
    px(ctx, 12, -17, 2, 2, pal.glow);
    eyes(ctx, -8, -59, '#1a1420');
  } else if (model === 'monk') {
    px(ctx, -18, -80, 36, 4, pal.glow);
    px(ctx, -12, -86, 24, 4, pal.accent);
    px(ctx, -12, -64, 24, 14, pal.skin);
    px(ctx, -10, -30, 20, 4, pal.secondary);
    px(ctx, -3, -28, 6, 6, pal.glow);
    px(ctx, 12, -28, 6, 6, pal.glow);
    px(ctx, 13, -26, 4, 3, pal.accent);
    px(ctx, -16, -30, 6, 6, pal.glow);
    px(ctx, 10, -30, 6, 6, pal.accent);
    px(ctx, -6, -68, 12, 4, pal.accent);
    px(ctx, -3, -70, 6, 3, pal.glow);
    px(ctx, -8, -32, 16, 5, pal.secondary);
    px(ctx, -3, -30, 6, 6, pal.glow);
    px(ctx, 12, -28, 6, 6, pal.accent);
    px(ctx, 13, -26, 4, 3, pal.glow);
    px(ctx, -8, -24, 16, 3, pal.metal);
    px(ctx, -6, -22, 4, 4, pal.glow);
    px(ctx, 2, -22, 4, 4, pal.accent);
    px(ctx, -18, -32, 6, 8, pal.glow);
    px(ctx, -16, -30, 3, 4, pal.accent);
    px(ctx, 10, -26, 8, 6, pal.metal);
    px(ctx, 12, -24, 4, 3, pal.glow);
    px(ctx, 13, -23, 2, 2, pal.accent);
    px(ctx, -8, -22, 16, 4, pal.secondary);
    px(ctx, -3, -20, 6, 6, pal.glow);
    px(ctx, -16, -28, 8, 8, pal.secondary);
    px(ctx, -14, -26, 4, 4, pal.glow);
    px(ctx, -13, -24, 2, 2, pal.accent);
    px(ctx, 10, -28, 8, 8, pal.secondary);
    px(ctx, 12, -26, 4, 4, pal.glow);
    px(ctx, 13, -24, 2, 2, pal.accent);
    px(ctx, -20, -22, 8, 8, pal.secondary);
    px(ctx, -18, -20, 4, 4, pal.glow);
    px(ctx, -17, -18, 2, 2, pal.accent);
    px(ctx, 8, -24, 8, 10, pal.secondary);
    px(ctx, 10, -22, 4, 6, pal.glow);
    px(ctx, 11, -20, 2, 3, pal.accent);
    px(ctx, -16, -28, 8, 8, pal.secondary);
    px(ctx, -14, -26, 4, 4, pal.glow);
    px(ctx, -13, -24, 2, 2, pal.accent);
    px(ctx, 8, -24, 8, 8, pal.secondary);
    px(ctx, 10, -22, 4, 4, pal.glow);
    px(ctx, 11, -20, 2, 2, pal.accent);
    px(ctx, 10, -48, 8, 8, pal.secondary);
    px(ctx, 12, -46, 4, 4, pal.glow);
    px(ctx, 13, -44, 2, 2, pal.accent);
    px(ctx, -18, -48, 8, 8, pal.secondary);
    px(ctx, -16, -46, 4, 4, pal.glow);
    px(ctx, -15, -44, 2, 2, pal.accent);
    px(ctx, -8, -20, 8, 8, pal.secondary);
    px(ctx, -6, -18, 4, 4, pal.glow);
    px(ctx, -5, -17, 2, 2, pal.accent);
    eyes(ctx, -6, -59, '#1a1420');
  } else if (model === 'mage') {
    px(ctx, -8, -98, 16, 20, pal.primary);
    px(ctx, -4, -110, 8, 14, pal.glow);
    px(ctx, 16, -72, 5, 50, pal.metal);
    px(ctx, 14, -82, 10, 12, pal.glow);
    px(ctx, -8, -30, 16, 4, pal.metal);
    px(ctx, -3, -32, 6, 6, pal.accent);
    px(ctx, -10, -58, 20, 14, pal.skin);
    px(ctx, 18, -70, 4, 8, pal.glow);
    px(ctx, 19, -64, 3, 4, '#ffffff');
    px(ctx, -10, -28, 20, 4, pal.metal);
    px(ctx, -3, -30, 6, 6, pal.accent);
    px(ctx, -6, -72, 12, 4, pal.glow);
    px(ctx, -3, -74, 6, 3, '#ffffff');
    px(ctx, 16, -58, 6, 8, pal.accent);
    px(ctx, 17, -56, 4, 4, pal.glow);
    px(ctx, 16, -50, 6, 6, pal.glow);
    px(ctx, 17, -48, 4, 3, '#ffffff');
    px(ctx, -16, -28, 8, 10, pal.secondary);
    px(ctx, -14, -26, 4, 6, pal.glow);
    px(ctx, -13, -24, 2, 3, '#ffffff');
    px(ctx, 8, -28, 8, 8, pal.secondary);
    px(ctx, 10, -26, 4, 4, pal.glow);
    px(ctx, 11, -25, 2, 2, '#ffffff');
    px(ctx, -18, -24, 8, 10, pal.secondary);
    px(ctx, -16, -22, 4, 6, pal.glow);
    px(ctx, -15, -20, 2, 3, '#ffffff');
    px(ctx, 16, -28, 6, 10, pal.glow);
    px(ctx, 17, -20, 4, 6, '#ffffff');
    px(ctx, 18, -22, 6, 8, pal.glow);
    px(ctx, 19, -20, 4, 4, '#ffffff');
    px(ctx, 18, -62, 6, 8, pal.glow);
    px(ctx, 19, -60, 4, 4, '#ffffff');
    px(ctx, -22, -22, 8, 10, pal.secondary);
    px(ctx, -20, -20, 4, 6, pal.glow);
    px(ctx, -19, -18, 2, 3, '#ffffff');
    px(ctx, -26, -28, 8, 12, pal.secondary);
    px(ctx, -24, -26, 4, 8, pal.glow);
    px(ctx, -23, -24, 2, 4, '#ffffff');
    px(ctx, 10, -28, 8, 10, pal.secondary);
    px(ctx, 12, -26, 4, 6, pal.glow);
    px(ctx, 13, -24, 2, 3, '#ffffff');
    px(ctx, -18, -24, 8, 10, pal.secondary);
    px(ctx, -16, -22, 4, 6, pal.glow);
    px(ctx, -15, -20, 2, 3, '#ffffff');
    px(ctx, 18, -58, 6, 10, pal.glow);
    px(ctx, 19, -56, 4, 6, pal.accent);
    px(ctx, 20, -54, 2, 3, '#ffffff');
    px(ctx, 12, -48, 8, 8, pal.glow);
    px(ctx, 14, -46, 4, 4, pal.accent);
    px(ctx, 15, -44, 2, 2, '#ffffff');
    px(ctx, 8, -20, 8, 8, pal.glow);
    px(ctx, 10, -18, 4, 4, pal.accent);
    px(ctx, 11, -17, 2, 2, '#ffffff');
    eyes(ctx, -8, -55, '#1a1420');
  } else if (model === 'reaper') {
    px(ctx, 18, -80, 6, 58, pal.metal);
    px(ctx, 20, -90, 24, 8, pal.glow);
    px(ctx, -12, -70, 24, 20, '#f4efe4');
    px(ctx, -9, -62, 7, 7, '#1a1420');
    px(ctx, 2, -62, 7, 7, '#1a1420');
    px(ctx, -7, -60, 2, 2, pal.glow);
    px(ctx, 4, -60, 2, 2, pal.glow);
    px(ctx, -18, -40, 4, 10, pal.metal);
    px(ctx, -16, -32, 4, 6, pal.glow);
    px(ctx, -14, -38, 4, 8, pal.metal);
    px(ctx, -22, -42, 8, 10, pal.glow);
    px(ctx, -20, -40, 4, 6, pal.accent);
    px(ctx, -4, -78, 8, 4, pal.metal);
    px(ctx, -2, -80, 4, 3, pal.glow);
    px(ctx, -28, -42, 6, 10, pal.metal);
    px(ctx, -26, -40, 3, 6, pal.glow);
    px(ctx, -20, -30, 6, 8, pal.metal);
    px(ctx, -19, -28, 4, 4, pal.glow);
    px(ctx, -8, -28, 6, 4, pal.metal);
    px(ctx, -6, -26, 4, 8, pal.glow);
    px(ctx, -5, -22, 2, 3, pal.accent);
    px(ctx, 8, -28, 8, 8, pal.metal);
    px(ctx, 10, -26, 4, 4, pal.glow);
    px(ctx, 11, -25, 2, 2, pal.accent);
    px(ctx, 12, -24, 8, 10, pal.metal);
    px(ctx, 14, -22, 4, 6, pal.glow);
    px(ctx, 15, -20, 2, 3, pal.accent);
    px(ctx, -8, -22, 8, 8, pal.metal);
    px(ctx, -6, -20, 4, 4, pal.glow);
    px(ctx, -22, -26, 8, 10, pal.metal);
    px(ctx, -20, -24, 4, 6, pal.glow);
    px(ctx, -19, -22, 2, 3, pal.accent);
    px(ctx, 10, -26, 8, 10, pal.metal);
    px(ctx, 12, -24, 4, 6, pal.glow);
    px(ctx, 13, -22, 2, 3, pal.accent);
    px(ctx, -24, -22, 8, 10, pal.metal);
    px(ctx, -22, -20, 4, 6, pal.glow);
    px(ctx, -21, -18, 2, 3, pal.accent);
    px(ctx, -26, -30, 8, 12, pal.metal);
    px(ctx, -24, -28, 4, 8, pal.glow);
    px(ctx, -23, -26, 2, 4, pal.accent);
    px(ctx, 10, -28, 8, 10, pal.metal);
    px(ctx, 12, -26, 4, 6, pal.glow);
    px(ctx, 13, -24, 2, 3, pal.accent);
    px(ctx, 8, -24, 8, 8, pal.metal);
    px(ctx, 10, -22, 4, 4, pal.glow);
    px(ctx, 11, -20, 2, 2, pal.accent);
    px(ctx, -28, -48, 8, 10, pal.metal);
    px(ctx, -26, -46, 4, 6, pal.glow);
    px(ctx, -25, -44, 2, 3, pal.accent);
    px(ctx, 12, -48, 8, 8, pal.metal);
    px(ctx, 14, -46, 4, 4, pal.glow);
    px(ctx, 15, -44, 2, 2, pal.accent);
    px(ctx, -8, -20, 8, 8, pal.metal);
    px(ctx, -6, -18, 4, 4, pal.glow);
    px(ctx, -5, -17, 2, 2, pal.accent);
    eyes(ctx, -9, -56, '#1a1420');
  } else if (model === 'crystal') {
    px(ctx, -8, -78, 16, 10, pal.glow);
    px(ctx, -4, -86, 8, 10, pal.accent);
    px(ctx, -12, -58, 24, 10, '#163044');
    px(ctx, -10, -56, 8, 6, '#d8f8ff');
    px(ctx, 2, -56, 8, 6, '#d8f8ff');
    px(ctx, -22, -50, 8, 10, pal.glow);
    px(ctx, 14, -50, 8, 10, pal.accent);
    px(ctx, -32, -42, 6, 8, pal.glow);
    px(ctx, -31, -40, 4, 4, '#ffffff');
    px(ctx, -36, -48, 8, 8, pal.accent);
    px(ctx, -34, -46, 4, 4, '#ffffff');
    px(ctx, -6, -70, 12, 4, pal.accent);
    px(ctx, -3, -72, 6, 3, '#ffffff');
    px(ctx, -28, -36, 10, 4, pal.metal);
    px(ctx, -26, -34, 6, 3, pal.glow);
    px(ctx, -34, -30, 6, 6, pal.accent);
    px(ctx, -33, -28, 4, 3, '#ffffff');
    px(ctx, 8, -26, 8, 8, pal.metal);
    px(ctx, 10, -24, 4, 4, pal.glow);
    px(ctx, 11, -22, 2, 2, '#ffffff');
    px(ctx, -8, -28, 8, 8, pal.metal);
    px(ctx, -6, -26, 4, 4, pal.glow);
    px(ctx, -5, -25, 2, 2, '#ffffff');
    px(ctx, 12, -24, 8, 10, pal.metal);
    px(ctx, 14, -22, 4, 6, pal.glow);
    px(ctx, 15, -20, 2, 3, '#ffffff');
    px(ctx, 8, -22, 8, 8, pal.glow);
    px(ctx, 10, -20, 4, 4, '#ffffff');
    px(ctx, -22, -26, 8, 10, pal.metal);
    px(ctx, -20, -24, 4, 6, pal.glow);
    px(ctx, -19, -22, 2, 3, '#ffffff');
    px(ctx, 10, -26, 8, 10, pal.metal);
    px(ctx, 12, -24, 4, 6, pal.glow);
    px(ctx, 13, -22, 2, 3, '#ffffff');
    px(ctx, -24, -22, 8, 10, pal.metal);
    px(ctx, -22, -20, 4, 6, pal.glow);
    px(ctx, -21, -18, 2, 3, '#ffffff');
    px(ctx, -26, -30, 8, 12, pal.metal);
    px(ctx, -24, -28, 4, 8, pal.glow);
    px(ctx, -23, -26, 2, 4, pal.accent);
    px(ctx, 10, -28, 8, 10, pal.metal);
    px(ctx, 12, -26, 4, 6, pal.glow);
    px(ctx, 13, -24, 2, 3, '#ffffff');
    px(ctx, -18, -24, 8, 10, pal.metal);
    px(ctx, -16, -22, 4, 6, pal.glow);
    px(ctx, -15, -20, 2, 3, '#ffffff');
    px(ctx, 12, -48, 8, 8, pal.metal);
    px(ctx, 14, -46, 4, 4, pal.glow);
    px(ctx, 15, -44, 2, 2, '#ffffff');
    px(ctx, -22, -48, 8, 8, pal.metal);
    px(ctx, -20, -46, 4, 4, pal.glow);
    px(ctx, -19, -44, 2, 2, '#ffffff');
    px(ctx, 8, -20, 8, 8, pal.glow);
    px(ctx, 10, -18, 4, 4, pal.accent);
    px(ctx, 11, -17, 2, 2, '#ffffff');
    eyes(ctx, -9, -56, '#1a1420');
  } else if (model === 'venom') {
    px(ctx, -24, -72, 10, 18, pal.accent);
    px(ctx, 14, -72, 10, 18, pal.accent);
    px(ctx, -8, -54, 16, 12, pal.skin);
    px(ctx, -4, -38, 3, 6, pal.metal);
    px(ctx, 2, -38, 3, 6, pal.glow);
    px(ctx, -24, -32, 8, 6, pal.glow);
    px(ctx, -22, -30, 4, 3, pal.accent);
    px(ctx, 16, -36, 10, 6, pal.metal);
    px(ctx, 18, -34, 6, 3, pal.glow);
    px(ctx, -4, -68, 8, 4, pal.accent);
    px(ctx, -2, -70, 4, 3, pal.glow);
    px(ctx, -8, -36, 16, 4, pal.metal);
    px(ctx, -3, -34, 6, 4, pal.glow);
    px(ctx, -6, -32, 12, 4, pal.accent);
    px(ctx, -2, -30, 4, 3, pal.glow);
    px(ctx, -8, -38, 16, 3, pal.metal);
    px(ctx, -4, -36, 3, 6, pal.glow);
    px(ctx, 2, -36, 3, 6, pal.accent);
    px(ctx, 8, -28, 8, 8, pal.secondary);
    px(ctx, 10, -26, 4, 4, pal.glow);
    px(ctx, 11, -25, 2, 2, pal.accent);
    px(ctx, -18, -24, 8, 10, pal.secondary);
    px(ctx, -16, -22, 4, 6, pal.glow);
    px(ctx, -15, -20, 2, 3, pal.accent);
    px(ctx, 8, -22, 8, 8, pal.secondary);
    px(ctx, 10, -20, 4, 4, pal.glow);
    px(ctx, -22, -26, 8, 10, pal.secondary);
    px(ctx, -20, -24, 4, 6, pal.glow);
    px(ctx, -19, -22, 2, 3, pal.accent);
    px(ctx, 10, -26, 8, 10, pal.secondary);
    px(ctx, 12, -24, 4, 6, pal.glow);
    px(ctx, 13, -22, 2, 3, pal.accent);
    px(ctx, -22, -22, 8, 10, pal.secondary);
    px(ctx, -20, -20, 4, 6, pal.glow);
    px(ctx, -19, -18, 2, 3, pal.accent);
    px(ctx, 8, -22, 8, 10, pal.secondary);
    px(ctx, 10, -20, 4, 6, pal.glow);
    px(ctx, 11, -18, 2, 3, pal.accent);
    px(ctx, -16, -26, 8, 8, pal.secondary);
    px(ctx, -14, -24, 4, 4, pal.glow);
    px(ctx, -13, -22, 2, 2, pal.accent);
    px(ctx, 8, -22, 8, 8, pal.secondary);
    px(ctx, 10, -20, 4, 4, pal.glow);
    px(ctx, 11, -18, 2, 2, pal.accent);
    px(ctx, -22, -46, 8, 8, pal.secondary);
    px(ctx, -20, -44, 4, 4, pal.glow);
    px(ctx, -19, -42, 2, 2, pal.accent);
    px(ctx, 12, -46, 8, 8, pal.accent);
    px(ctx, 14, -44, 4, 4, pal.glow);
    px(ctx, 15, -42, 2, 2, pal.metal);
    px(ctx, -8, -20, 8, 8, pal.secondary);
    px(ctx, -6, -18, 4, 4, pal.glow);
    px(ctx, -5, -17, 2, 2, pal.accent);
    eyes(ctx, -7, -51, '#1a1420');
  } else if (model === 'cleric') {
    px(ctx, -10, -70, 20, 24, pal.skin);
    px(ctx, -18, -74, 36, 10, pal.metal);
    px(ctx, -12, -86, 24, 14, pal.glow);
    px(ctx, -8, -32, 16, 4, pal.accent);
    px(ctx, -3, -30, 6, 6, pal.glow);
    px(ctx, 16, -78, 8, 8, pal.accent);
    px(ctx, 18, -76, 4, 4, pal.glow);
    px(ctx, -8, -34, 16, 4, pal.metal);
    px(ctx, -3, -32, 6, 6, pal.glow);
    px(ctx, -8, -36, 16, 4, pal.accent);
    px(ctx, -3, -34, 6, 3, pal.glow);
    px(ctx, -8, -61, 5, 5, '#f4efe4');
    px(ctx, 3, -61, 5, 5, '#f4efe4');
    px(ctx, -6, -40, 12, 6, pal.metal);
    px(ctx, -3, -38, 6, 4, pal.glow);
    px(ctx, -4, -28, 8, 8, pal.accent);
    px(ctx, -2, -26, 4, 4, pal.glow);
    px(ctx, -6, -42, 12, 3, pal.metal);
    px(ctx, -3, -40, 6, 6, pal.glow);
    px(ctx, -1, -38, 2, 2, '#ffffff');
    px(ctx, 8, -28, 8, 8, pal.accent);
    px(ctx, 10, -26, 4, 4, pal.glow);
    px(ctx, 11, -25, 2, 2, '#ffffff');
    px(ctx, -18, -24, 8, 10, pal.accent);
    px(ctx, -16, -22, 4, 6, pal.glow);
    px(ctx, -15, -20, 2, 3, '#ffffff');
    px(ctx, 8, -22, 8, 8, pal.accent);
    px(ctx, 10, -20, 4, 4, pal.glow);
    px(ctx, -20, -26, 8, 10, pal.accent);
    px(ctx, -18, -24, 4, 6, pal.glow);
    px(ctx, -17, -22, 2, 3, '#ffffff');
    px(ctx, 10, -26, 8, 10, pal.accent);
    px(ctx, 12, -24, 4, 6, pal.glow);
    px(ctx, 13, -22, 2, 3, '#ffffff');
    px(ctx, -22, -22, 8, 10, pal.accent);
    px(ctx, -20, -20, 4, 6, pal.glow);
    px(ctx, -19, -18, 2, 3, '#ffffff');
    px(ctx, -8, -28, 16, 6, pal.metal);
    px(ctx, -4, -26, 8, 3, pal.glow);
    px(ctx, -2, -24, 4, 2, pal.accent);
    px(ctx, 8, -30, 8, 8, pal.accent);
    px(ctx, 10, -28, 4, 4, pal.glow);
    px(ctx, 11, -26, 2, 2, '#ffffff');
    px(ctx, 8, -22, 8, 8, pal.accent);
    px(ctx, 10, -20, 4, 4, pal.glow);
    px(ctx, 11, -18, 2, 2, '#ffffff');
    px(ctx, 10, -48, 8, 8, pal.accent);
    px(ctx, 12, -46, 4, 4, pal.glow);
    px(ctx, 13, -44, 2, 2, '#ffffff');
    px(ctx, -20, -48, 8, 8, pal.accent);
    px(ctx, -18, -46, 4, 4, pal.glow);
    px(ctx, -17, -44, 2, 2, '#ffffff');
    px(ctx, 8, -20, 8, 8, pal.accent);
    px(ctx, 10, -18, 4, 4, pal.glow);
    px(ctx, 11, -17, 2, 2, '#ffffff');
    eyes(ctx, -7, -60, '#1a1420');
  } else if (model === 'tinker') {
    px(ctx, -14, -62, 28, 8, pal.metal);
    px(ctx, -10, -60, 8, 5, pal.glow);
    px(ctx, 2, -60, 8, 5, pal.accent);
    px(ctx, -16, -68, 32, 3, pal.secondary);
    px(ctx, -4, -70, 8, 3, pal.metal);
    px(ctx, -22, -40, 10, 5, pal.accent);
    px(ctx, -20, -38, 6, 3, pal.glow);
    px(ctx, 8, -42, 8, 6, pal.metal);
    px(ctx, 10, -40, 4, 3, pal.glow);
    px(ctx, -16, -28, 8, 8, pal.secondary);
    px(ctx, -14, -26, 4, 4, pal.accent);
    px(ctx, 6, -30, 8, 6, pal.metal);
    px(ctx, 8, -28, 4, 3, pal.glow);
    px(ctx, 8, -26, 8, 8, pal.secondary);
    px(ctx, 10, -24, 4, 4, pal.accent);
    px(ctx, 11, -23, 2, 2, pal.glow);
    px(ctx, -8, -26, 8, 8, pal.secondary);
    px(ctx, -6, -24, 4, 4, pal.metal);
    px(ctx, -5, -23, 2, 2, pal.glow);
    px(ctx, 12, -24, 8, 8, pal.metal);
    px(ctx, 14, -22, 4, 4, pal.glow);
    px(ctx, 15, -21, 2, 2, pal.accent);
    px(ctx, 8, -22, 10, 6, pal.metal);
    px(ctx, 16, -20, 4, 8, pal.accent);
    px(ctx, -20, -26, 8, 10, pal.metal);
    px(ctx, -18, -24, 4, 6, pal.glow);
    px(ctx, -17, -22, 2, 3, pal.accent);
    px(ctx, 10, -26, 8, 10, pal.metal);
    px(ctx, 12, -24, 4, 6, pal.glow);
    px(ctx, 13, -22, 2, 3, pal.accent);
    px(ctx, -22, -22, 8, 10, pal.metal);
    px(ctx, -20, -20, 4, 6, pal.glow);
    px(ctx, -19, -18, 2, 3, pal.accent);
    px(ctx, 8, -28, 10, 8, pal.metal);
    px(ctx, 10, -26, 6, 4, pal.glow);
    px(ctx, 12, -24, 3, 2, pal.accent);
    px(ctx, -16, -28, 8, 8, pal.metal);
    px(ctx, -14, -26, 4, 4, pal.glow);
    px(ctx, -13, -24, 2, 2, pal.accent);
    px(ctx, 8, -22, 10, 6, pal.metal);
    px(ctx, 10, -20, 6, 3, pal.glow);
    px(ctx, 12, -18, 3, 2, pal.accent);
    px(ctx, -22, -46, 8, 8, pal.metal);
    px(ctx, -20, -44, 4, 4, pal.glow);
    px(ctx, -19, -42, 2, 2, pal.accent);
    px(ctx, 12, -48, 8, 8, pal.metal);
    px(ctx, 14, -46, 4, 4, pal.glow);
    px(ctx, 15, -44, 2, 2, pal.accent);
    px(ctx, -8, -20, 8, 8, pal.metal);
    px(ctx, -6, -18, 4, 4, pal.glow);
    px(ctx, -5, -17, 2, 2, pal.accent);
    eyes(ctx, -10, -59, '#1a1420');
  } else if (model === 'dancer') {
    px(ctx, -24, -40, 12, 7, pal.primary);
    px(ctx, 12, -40, 12, 7, pal.primary);
    px(ctx, -28, -42, 8, 7, pal.skin);
    px(ctx, 20, -42, 8, 7, pal.skin);
    px(ctx, -38, -54, 16, 6, pal.glow);
    px(ctx, -36, -48, 14, 8, pal.accent);
    px(ctx, -32, -42, 8, 6, pal.glow);
    px(ctx, -34, -52, 2, 12, '#ffffff');
    px(ctx, 22, -54, 16, 6, pal.accent);
    px(ctx, 22, -48, 14, 8, pal.glow);
    px(ctx, 24, -42, 8, 6, pal.accent);
    px(ctx, 32, -52, 2, 12, '#ffffff');
    px(ctx, -8, -54, 16, 12, pal.skin);
    px(ctx, -8, -32, 16, 4, pal.accent);
    px(ctx, -3, -30, 6, 5, pal.glow);
    px(ctx, 8, -74, 10, 4, pal.glow);
    px(ctx, 14, -72, 8, 3, pal.accent);
    px(ctx, -10, -78, 20, 4, pal.glow);
    px(ctx, -4, -82, 8, 4, pal.accent);
    px(ctx, -4, -70, 8, 4, pal.glow);
    px(ctx, -2, -72, 4, 3, pal.accent);
    px(ctx, -12, -8, 8, 4, pal.glow);
    px(ctx, 4, -8, 8, 4, pal.accent);
    px(ctx, -36, -40, 4, 8, pal.glow);
    px(ctx, 32, -40, 4, 8, pal.accent);
    px(ctx, 18, -38, 6, 3, pal.glow);
    px(ctx, 22, -36, 8, 3, pal.accent);
    px(ctx, -18, -30, 6, 8, pal.glow);
    px(ctx, -16, -28, 3, 4, pal.accent);
    px(ctx, 10, -24, 8, 8, pal.glow);
    px(ctx, 12, -22, 4, 4, pal.accent);
    px(ctx, -8, -22, 8, 8, pal.glow);
    px(ctx, -6, -16, 4, 8, pal.accent);
    px(ctx, 8, -26, 8, 10, pal.glow);
    px(ctx, 10, -24, 4, 6, pal.accent);
    px(ctx, 11, -22, 2, 3, '#ffffff');
    px(ctx, -16, -26, 8, 10, pal.glow);
    px(ctx, -14, -24, 4, 6, pal.accent);
    px(ctx, -13, -22, 2, 3, '#ffffff');
    px(ctx, 10, -22, 8, 10, pal.glow);
    px(ctx, 12, -20, 4, 6, pal.accent);
    px(ctx, 13, -18, 2, 3, '#ffffff');
    px(ctx, 8, -28, 10, 12, pal.primary);
    px(ctx, 10, -26, 6, 8, pal.glow);
    px(ctx, 12, -24, 3, 4, '#ffffff');
    px(ctx, -16, -28, 8, 10, pal.glow);
    px(ctx, -14, -26, 4, 6, pal.accent);
    px(ctx, -13, -24, 2, 3, '#ffffff');
    px(ctx, -16, -24, 8, 10, pal.glow);
    px(ctx, -14, -22, 4, 6, pal.accent);
    px(ctx, -13, -20, 2, 3, '#ffffff');
    px(ctx, 10, -46, 8, 8, pal.glow);
    px(ctx, 12, -44, 4, 4, pal.accent);
    px(ctx, 13, -42, 2, 2, '#ffffff');
    px(ctx, -20, -46, 8, 8, pal.glow);
    px(ctx, -18, -44, 4, 4, pal.accent);
    px(ctx, -17, -42, 2, 2, '#ffffff');
    px(ctx, 8, -20, 8, 8, pal.glow);
    px(ctx, 10, -18, 4, 4, pal.accent);
    px(ctx, 11, -17, 2, 2, '#ffffff');
    eyes(ctx, -7, -51, '#1a1420');
  } else if (model === 'magma') {
    px(ctx, -24, -82, 8, 18, pal.secondary);
    px(ctx, 16, -82, 8, 18, pal.secondary);
    px(ctx, -12, -68, 24, 16, pal.primary);
    px(ctx, -8, -56, 6, 5, '#ffefb0');
    px(ctx, 2, -56, 6, 5, '#ffefb0');
    px(ctx, -6, -55, 2, 3, '#1a1420');
    px(ctx, 4, -55, 2, 3, '#1a1420');
    px(ctx, -4, -36, 8, 12, '#fff1c2');
    px(ctx, -2, -44, 4, 10, '#fff1c2');
    px(ctx, -28, -40, 10, 6, pal.glow);
    px(ctx, 18, -40, 10, 6, pal.glow);
    px(ctx, -8, -62, 16, 4, pal.glow);
    px(ctx, -4, -64, 8, 3, '#fff1c2');
    px(ctx, -10, -44, 20, 6, pal.secondary);
    px(ctx, -6, -42, 12, 4, pal.glow);
    px(ctx, -6, -32, 12, 6, pal.glow);
    px(ctx, -3, -30, 6, 3, '#fff1c2');
    px(ctx, -28, -28, 8, 6, pal.glow);
    px(ctx, 20, -28, 8, 6, pal.glow);
    px(ctx, -26, -26, 4, 3, '#fff1c2');
    px(ctx, 22, -26, 4, 3, '#fff1c2');
    px(ctx, -8, -28, 16, 4, pal.glow);
    px(ctx, -4, -26, 8, 3, '#fff1c2');
    px(ctx, -22, -24, 8, 8, pal.glow);
    px(ctx, -20, -22, 4, 4, '#fff1c2');
    px(ctx, 16, -24, 8, 8, pal.glow);
    px(ctx, 18, -22, 4, 4, '#fff1c2');
    px(ctx, 8, -22, 10, 8, pal.glow);
    px(ctx, 10, -20, 6, 4, '#fff1c2');
    px(ctx, -24, -26, 8, 8, pal.glow);
    px(ctx, -22, -24, 4, 4, '#fff1c2');
    px(ctx, 16, -26, 8, 8, pal.glow);
    px(ctx, 18, -24, 4, 4, '#fff1c2');
    px(ctx, -26, -22, 8, 8, pal.glow);
    px(ctx, -24, -20, 4, 4, '#fff1c2');
    px(ctx, -28, -30, 8, 10, pal.secondary);
    px(ctx, -26, -28, 4, 6, pal.glow);
    px(ctx, -25, -26, 2, 3, '#fff1c2');
    px(ctx, 12, -28, 8, 8, pal.glow);
    px(ctx, 14, -26, 4, 4, pal.accent);
    px(ctx, 15, -24, 2, 2, '#fff1c2');
    px(ctx, 8, -22, 10, 8, pal.glow);
    px(ctx, 10, -20, 6, 4, '#fff1c2');
    px(ctx, 12, -18, 3, 2, pal.accent);
    px(ctx, -28, -46, 8, 8, pal.glow);
    px(ctx, -26, -44, 4, 4, '#fff1c2');
    px(ctx, -25, -42, 2, 2, pal.accent);
    px(ctx, -22, -48, 8, 8, pal.glow);
    px(ctx, -20, -46, 4, 4, '#fff1c2');
    px(ctx, -19, -44, 2, 2, pal.accent);
    px(ctx, 8, -20, 8, 8, pal.glow);
    px(ctx, 10, -18, 4, 4, '#fff1c2');
    px(ctx, 11, -17, 2, 2, pal.accent);
    eyes(ctx, -7, -51, '#1a1420');
  } else if (model === 'bard') {
    px(ctx, 14, -50, 18, 20, pal.accent);
    px(ctx, 16, -46, 14, 12, pal.glow);
    px(ctx, -8, -54, 16, 12, pal.skin);
    px(ctx, -16, -70, 8, 6, pal.accent);
    px(ctx, -18, -66, 6, 8, pal.glow);
    px(ctx, 18, -38, 12, 2, '#ffffff');
    px(ctx, 20, -58, 4, 12, pal.metal);
    px(ctx, 22, -62, 4, 6, pal.glow);
    px(ctx, -6, -72, 12, 4, pal.accent);
    px(ctx, -3, -74, 6, 3, pal.glow);
    px(ctx, 8, -40, 10, 4, pal.metal);
    px(ctx, 10, -38, 6, 3, pal.glow);
    px(ctx, 24, -58, 4, 6, pal.accent);
    px(ctx, 25, -56, 2, 2, pal.glow);
    px(ctx, -16, -28, 8, 10, pal.secondary);
    px(ctx, -14, -26, 4, 6, pal.accent);
    px(ctx, -13, -24, 2, 3, pal.glow);
    px(ctx, 8, -28, 8, 8, pal.secondary);
    px(ctx, 10, -26, 4, 4, pal.accent);
    px(ctx, 11, -25, 2, 2, pal.glow);
    px(ctx, -20, -24, 8, 10, pal.secondary);
    px(ctx, -18, -22, 4, 6, pal.accent);
    px(ctx, -17, -20, 2, 3, pal.glow);
    px(ctx, 8, -22, 8, 6, pal.accent);
    px(ctx, 10, -20, 4, 3, pal.glow);
    px(ctx, -22, -26, 8, 8, pal.secondary);
    px(ctx, -20, -24, 4, 4, pal.accent);
    px(ctx, -19, -22, 2, 2, pal.glow);
    px(ctx, 10, -26, 8, 8, pal.secondary);
    px(ctx, 12, -24, 4, 4, pal.accent);
    px(ctx, 13, -22, 2, 2, pal.glow);
    px(ctx, -24, -22, 8, 8, pal.secondary);
    px(ctx, -22, -20, 4, 4, pal.accent);
    px(ctx, -21, -18, 2, 2, pal.glow);
    px(ctx, -26, -30, 8, 12, pal.secondary);
    px(ctx, -24, -28, 4, 8, pal.glow);
    px(ctx, -23, -26, 2, 4, pal.accent);
    px(ctx, 10, -28, 8, 10, pal.secondary);
    px(ctx, 12, -26, 4, 6, pal.glow);
    px(ctx, 13, -24, 2, 3, pal.accent);
    px(ctx, 8, -22, 8, 6, pal.accent);
    px(ctx, 10, -20, 4, 3, pal.glow);
    px(ctx, 11, -18, 2, 2, pal.metal);
    px(ctx, -22, -46, 8, 8, pal.secondary);
    px(ctx, -20, -44, 4, 4, pal.accent);
    px(ctx, -19, -42, 2, 2, pal.glow);
    px(ctx, 12, -48, 8, 8, pal.accent);
    px(ctx, 14, -46, 4, 4, pal.glow);
    px(ctx, 15, -44, 2, 2, pal.metal);
    px(ctx, -8, -20, 8, 8, pal.secondary);
    px(ctx, -6, -18, 4, 4, pal.accent);
    px(ctx, -5, -17, 2, 2, pal.glow);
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
    px(ctx, -10, -30, 20, 3, '#7af0ff');
    px(ctx, -12, -34, 24, 4, '#7af0ff');
    px(ctx, -4, -33, 8, 3, pal.glow);
    px(ctx, -8, -8, 6, 4, '#7af0ff');
    px(ctx, 3, -8, 6, 4, pal.glow);
    px(ctx, -6, -70, 12, 4, '#7af0ff');
    px(ctx, -3, -72, 6, 3, pal.glow);
    px(ctx, 10, -30, 8, 6, '#7af0ff');
    px(ctx, 12, -28, 4, 3, pal.glow);
    px(ctx, -16, -28, 6, 6, '#7af0ff');
    px(ctx, -15, -26, 4, 3, pal.glow);
    px(ctx, -4, -26, 8, 6, '#7af0ff');
    px(ctx, -2, -24, 4, 3, pal.glow);
    px(ctx, 8, -28, 8, 8, '#7af0ff');
    px(ctx, 10, -26, 4, 4, pal.glow);
    px(ctx, 11, -25, 2, 2, '#ffffff');
    px(ctx, -20, -24, 8, 8, '#7af0ff');
    px(ctx, -18, -22, 4, 4, pal.glow);
    px(ctx, -17, -21, 2, 2, '#ffffff');
    px(ctx, 8, -22, 8, 8, '#7af0ff');
    px(ctx, 10, -20, 4, 4, pal.glow);
    px(ctx, -22, -26, 8, 8, '#7af0ff');
    px(ctx, -20, -24, 4, 4, pal.glow);
    px(ctx, -19, -22, 2, 2, '#ffffff');
    px(ctx, 10, -26, 8, 8, '#7af0ff');
    px(ctx, 12, -24, 4, 4, pal.glow);
    px(ctx, 13, -22, 2, 2, '#ffffff');
    px(ctx, -24, -22, 8, 8, '#7af0ff');
    px(ctx, -22, -20, 4, 4, pal.glow);
    px(ctx, -21, -18, 2, 2, '#ffffff');
    px(ctx, 8, -28, 8, 10, '#7af0ff');
    px(ctx, 10, -26, 4, 6, pal.glow);
    px(ctx, 11, -24, 2, 3, '#ffffff');
    px(ctx, -16, -28, 8, 8, '#7af0ff');
    px(ctx, -14, -26, 4, 4, pal.glow);
    px(ctx, -13, -24, 2, 2, '#ffffff');
    px(ctx, 8, -22, 8, 8, '#7af0ff');
    px(ctx, 10, -20, 4, 4, pal.glow);
    px(ctx, 11, -18, 2, 2, '#ffffff');
    px(ctx, 10, -46, 8, 8, '#7af0ff');
    px(ctx, 12, -44, 4, 4, pal.glow);
    px(ctx, 13, -42, 2, 2, '#ffffff');
    px(ctx, -20, -48, 8, 8, '#7af0ff');
    px(ctx, -18, -46, 4, 4, pal.glow);
    px(ctx, -17, -44, 2, 2, '#ffffff');
    px(ctx, 8, -20, 8, 8, '#7af0ff');
    px(ctx, 10, -18, 4, 4, pal.glow);
    px(ctx, 11, -17, 2, 2, '#ffffff');
    eyes(ctx, -7, -51, '#1a1420');
  } else if (model === 'alchemist') {
    px(ctx, 16, -52, 12, 18, pal.glow);
    px(ctx, 18, -48, 8, 10, '#9dffb0');
    px(ctx, 18, -60, 8, 4, pal.metal);
    px(ctx, 20, -64, 4, 4, pal.accent);
    px(ctx, -26, -50, 6, 4, pal.metal);
    px(ctx, -24, -46, 8, 10, pal.secondary);
    px(ctx, -22, -44, 4, 6, pal.glow);
    px(ctx, -8, -54, 16, 12, pal.skin);
    px(ctx, -6, -70, 12, 4, pal.accent);
    px(ctx, -3, -72, 6, 3, pal.glow);
    px(ctx, 8, -28, 8, 10, pal.secondary);
    px(ctx, 10, -26, 4, 6, pal.glow);
    px(ctx, 18, -56, 8, 4, pal.metal);
    px(ctx, 20, -54, 4, 3, pal.accent);
    px(ctx, -8, -26, 8, 8, pal.secondary);
    px(ctx, -6, -24, 4, 4, pal.glow);
    px(ctx, -5, -22, 2, 2, '#9dffb0');
    px(ctx, -18, -28, 8, 8, pal.secondary);
    px(ctx, -16, -26, 4, 4, pal.glow);
    px(ctx, -15, -25, 2, 2, '#9dffb0');
    px(ctx, 12, -24, 8, 10, pal.secondary);
    px(ctx, 14, -22, 4, 6, pal.glow);
    px(ctx, 15, -20, 2, 3, '#9dffb0');
    px(ctx, -8, -22, 8, 8, pal.secondary);
    px(ctx, -6, -20, 4, 4, '#9dffb0');
    px(ctx, 8, -26, 8, 10, pal.secondary);
    px(ctx, 10, -24, 4, 6, pal.glow);
    px(ctx, 11, -22, 2, 3, '#9dffb0');
    px(ctx, -16, -26, 8, 10, pal.secondary);
    px(ctx, -14, -24, 4, 6, pal.glow);
    px(ctx, -13, -22, 2, 3, '#9dffb0');
    px(ctx, 10, -22, 8, 10, pal.secondary);
    px(ctx, 12, -20, 4, 6, pal.glow);
    px(ctx, 13, -18, 2, 3, '#9dffb0');
    px(ctx, 8, -28, 8, 10, pal.secondary);
    px(ctx, 10, -26, 4, 6, pal.glow);
    px(ctx, 11, -24, 2, 3, '#9dffb0');
    px(ctx, -16, -28, 8, 8, pal.secondary);
    px(ctx, -14, -26, 4, 4, pal.glow);
    px(ctx, -13, -24, 2, 2, '#9dffb0');
    px(ctx, -16, -24, 8, 8, pal.secondary);
    px(ctx, -14, -22, 4, 4, pal.glow);
    px(ctx, -13, -20, 2, 2, '#9dffb0');
    px(ctx, 10, -46, 8, 8, pal.secondary);
    px(ctx, 12, -44, 4, 4, pal.glow);
    px(ctx, 13, -42, 2, 2, '#9dffb0');
    px(ctx, -20, -46, 8, 8, pal.secondary);
    px(ctx, -18, -44, 4, 4, pal.glow);
    px(ctx, -17, -42, 2, 2, '#9dffb0');
    px(ctx, 8, -20, 8, 8, pal.secondary);
    px(ctx, 10, -18, 4, 4, pal.glow);
    px(ctx, 11, -17, 2, 2, '#9dffb0');
    eyes(ctx, -7, -51, '#1a1420');
  } else if (model === 'king') {
    px(ctx, -16, -78, 32, 8, pal.accent);
    px(ctx, -12, -88, 6, 12, pal.glow);
    px(ctx, -2, -94, 6, 18, pal.accent);
    px(ctx, 8, -88, 6, 12, pal.glow);
    px(ctx, -12, -64, 24, 14, pal.skin);
    px(ctx, -8, -32, 16, 4, pal.metal);
    px(ctx, -3, -30, 6, 6, pal.glow);
    px(ctx, -6, -42, 12, 6, pal.metal);
    px(ctx, -3, -40, 6, 4, pal.glow);
    px(ctx, -18, -46, 8, 10, pal.cape);
    px(ctx, -16, -44, 4, 6, pal.accent);
    px(ctx, 10, -50, 10, 8, pal.accent);
    px(ctx, 12, -48, 6, 4, pal.glow);
    px(ctx, -18, -48, 10, 8, pal.metal);
    px(ctx, -16, -46, 6, 4, pal.glow);
    px(ctx, -8, -36, 16, 4, pal.accent);
    px(ctx, -3, -34, 6, 3, pal.glow);
    px(ctx, -8, -28, 8, 8, pal.metal);
    px(ctx, -6, -26, 4, 4, pal.glow);
    px(ctx, -5, -24, 2, 2, pal.accent);
    px(ctx, 8, -28, 8, 8, pal.accent);
    px(ctx, 10, -26, 4, 4, pal.glow);
    px(ctx, 11, -25, 2, 2, pal.metal);
    px(ctx, -20, -24, 8, 8, pal.metal);
    px(ctx, -18, -22, 4, 4, pal.glow);
    px(ctx, -17, -21, 2, 2, pal.accent);
    px(ctx, 8, -22, 8, 8, pal.accent);
    px(ctx, 10, -16, 4, 8, pal.glow);
    px(ctx, -22, -28, 8, 10, pal.cape);
    px(ctx, -20, -26, 4, 6, pal.accent);
    px(ctx, -19, -24, 2, 3, pal.glow);
    px(ctx, 10, -28, 8, 10, pal.cape);
    px(ctx, 12, -26, 4, 6, pal.accent);
    px(ctx, 13, -24, 2, 3, pal.glow);
    px(ctx, -24, -22, 8, 10, pal.cape);
    px(ctx, -22, -20, 4, 6, pal.accent);
    px(ctx, -21, -18, 2, 3, pal.glow);
    px(ctx, -8, -28, 16, 6, pal.metal);
    px(ctx, -4, -26, 8, 3, pal.glow);
    px(ctx, -2, -24, 4, 2, pal.accent);
    px(ctx, 8, -30, 8, 8, pal.cape);
    px(ctx, 10, -28, 4, 4, pal.accent);
    px(ctx, 11, -26, 2, 2, pal.glow);
    px(ctx, 8, -22, 8, 8, pal.accent);
    px(ctx, 10, -20, 4, 4, pal.glow);
    px(ctx, 11, -18, 2, 2, pal.metal);
    px(ctx, -22, -46, 8, 8, pal.cape);
    px(ctx, -20, -44, 4, 4, pal.accent);
    px(ctx, -19, -42, 2, 2, pal.glow);
    px(ctx, 12, -48, 8, 8, pal.accent);
    px(ctx, 14, -46, 4, 4, pal.glow);
    px(ctx, 15, -44, 2, 2, pal.metal);
    px(ctx, -8, -20, 8, 8, pal.accent);
    px(ctx, -6, -18, 4, 4, pal.glow);
    px(ctx, -5, -17, 2, 2, pal.metal);
    px(ctx, -16, -22, 8, 8, pal.cape);
    px(ctx, -14, -20, 4, 4, pal.accent);
    px(ctx, -13, -18, 2, 2, pal.glow);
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
    px(ctx, -8, -82, 16, 8, '#7a3ad4');
    px(ctx, -10, -88, 20, 6, '#f0d8ff');
    px(ctx, -12, -94, 5, 8, '#e0c8ff');
    px(ctx, -2, -100, 5, 12, '#ffe9a0');
    px(ctx, 8, -94, 5, 8, '#e0c8ff');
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

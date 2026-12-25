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
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, wide || 16, 4, 0, 0, Math.PI * 2);
  ctx.fill();
}

function blit(ctx, rows, pal, ox, oy, size) {
  const s = size || 2;
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      ctx.fillStyle = pal[ch] || '#fff';
      ctx.fillRect(ox + x * s, oy + y * s, s, s);
    }
  }
}

function palMap(pal) {
  return {
    p: pal.primary,
    s: pal.secondary,
    m: pal.metal,
    g: pal.glow,
    c: pal.cape,
    k: pal.skin,
    a: pal.accent,
    d: '#10141c',
    w: '#ffffff',
    n: shade(pal.secondary, -28),
    h: shade(pal.primary, 28),
    o: shade(pal.metal, -36)
  };
}

function drawFx(ctx, skin, t, pose) {
  if (!skin || skin.fx === 'none') return;
  const pal = skin.pal;
  if (skin.fx === 'spark') {
    for (let i = 0; i < 5; i++) {
      const a = t * 4 + i;
      px(ctx, Math.sin(a) * 18, -28 + Math.cos(a * 1.3) * 10, 2, 2, pal.accent);
    }
  } else if (skin.fx === 'smoke') {
    ctx.globalAlpha = 0.35;
    px(ctx, -18, -10, 8, 6, '#889');
    px(ctx, 12, -16, 7, 5, '#667');
    ctx.globalAlpha = 1;
  } else if (skin.fx === 'aurora') {
    ctx.globalAlpha = 0.45;
    px(ctx, -20, -36, 40, 3, pal.glow);
    px(ctx, -14, -32, 28, 2, pal.accent);
    ctx.globalAlpha = 1;
  } else if (skin.fx === 'crown') {
    px(ctx, -6, -52, 12, 3, pal.accent);
    px(ctx, -8, -56, 3, 5, pal.accent);
    px(ctx, -1, -58, 3, 7, pal.glow);
    px(ctx, 5, -56, 3, 5, pal.accent);
  }
  if (skin.fx === 'spark' || skin.fx === 'crown') {
    px(ctx, -12, -18, 3, 8, pal.accent);
    px(ctx, 9, -18, 3, 8, pal.accent);
  }
  if (pose === 'slash' || pose === 'skill') {
    ctx.globalAlpha = 0.55;
    px(ctx, 16, -28, 18, 3, pal.glow);
    ctx.globalAlpha = 1;
  }
}

function drawSkinGear(ctx, skin, t) {
  if (!skin || !skin.id) return;
  const pal = skin.pal;
  const key = skin.id.split('-').pop();
  if (key === 'default') return;
  if (key === 'gilded' || skin.fx === 'spark') {
    px(ctx, -10, -18, 20, 2, pal.accent);
    px(ctx, -3, -8, 6, 3, pal.metal);
  }
  if (skin.fx === 'smoke') {
    px(ctx, -14, -46, 8, 4, shade(pal.secondary, -10));
    px(ctx, 8, -44, 7, 3, pal.secondary);
  }
  if (skin.fx === 'aurora') {
    const wave = Math.sin(t * 5) * 2;
    px(ctx, -16, -40 + wave, 4, 10, pal.glow);
    px(ctx, 12, -38 - wave, 4, 10, pal.accent);
  }
  if (skin.fx === 'crown' || key === 'mythic' || key === 'triumph') {
    px(ctx, -12, -20, 24, 3, pal.accent);
    px(ctx, 10, -50, 3, 8, pal.glow);
  }
}

function legs(ctx, pal, bob, wide) {
  const w = wide ? 7 : 5;
  px(ctx, -w - 1, -12 + bob, w, 12, pal.secondary);
  px(ctx, 2, -12 - bob, w, 12, pal.secondary);
  px(ctx, -w - 2, -2 + bob, w + 2, 3, shade(pal.secondary, -30));
  px(ctx, 1, -2 - bob, w + 2, 3, shade(pal.secondary, -30));
}

function torso(ctx, pal, w, h, y) {
  px(ctx, -w / 2, y, w, h, pal.primary);
  px(ctx, -w / 2, y, w, 3, pal.metal);
  px(ctx, -2, y + 4, 4, 4, pal.accent);
}

function headHelm(ctx, pal, y, horns) {
  px(ctx, -8, y, 16, 14, pal.metal);
  px(ctx, -6, y + 4, 12, 5, '#10141c');
  px(ctx, -4, y + 5, 2, 2, pal.glow);
  px(ctx, 2, y + 5, 2, 2, pal.glow);
  if (horns) {
    px(ctx, -14, y + 2, 6, 3, pal.accent);
    px(ctx, -16, y - 2, 4, 5, pal.accent);
    px(ctx, 8, y + 2, 6, 3, pal.accent);
    px(ctx, 12, y - 2, 4, 5, pal.accent);
  }
}

function cape(ctx, pal, t, long) {
  const sway = Math.sin(t * 6) * 2;
  px(ctx, -16 + sway, -34, 8, long ? 26 : 20, pal.cape);
  px(ctx, -18 + sway, -20, 6, long ? 16 : 10, shade(pal.cape, -20));
}

function weaponSword(ctx, pal, slash) {
  if (slash) {
    px(ctx, 10, -30, 22, 4, pal.metal);
    px(ctx, 30, -32, 4, 8, pal.glow);
  } else {
    px(ctx, 10, -34, 4, 22, pal.metal);
    px(ctx, 8, -16, 8, 3, pal.accent);
  }
}

const KNIGHT_IDLE = [
  '......aa......',
  '.....aaaa.....',
  'a...mmmmmm...a',
  'aa.mmddddmm.aa',
  '.aammgddgmmaa.',
  '..ammmmmmmma..',
  '...pppppppp...',
  '..mppppppppm..',
  '..pphhaahhpp..',
  '...pppppppp...',
  '....ss..ss....',
  '....ss..ss....',
  '....nn..nn....'
];

const KNIGHT_SLASH = [
  '......aa......',
  '.....aaaa.....',
  'a...mmmmmm...a',
  'aa.mmddddmm.aa',
  '.aammgddgmmaa.',
  '..ammmmmmmma..',
  '...ppppppppmmm',
  '..mppppppppmmg',
  '..pphhaahhpp.a',
  '...pppppppp...',
  '....ss..ss....',
  '....ss..ss....',
  '....nn..nn....'
];

const PALADIN_IDLE = [
  '.......gg.......',
  '......gwwg......',
  '.....mmmmmm.....',
  '....mmddddmm....',
  '....mmgddgmm....',
  '.....mmmmmm.....',
  '..mmmppppppmmm..',
  '.msssppppppassm.',
  '.msssppaaaasssm.',
  '..mmmppppppmmm..',
  '....ss....ss....',
  '....ss....ss....',
  '....nn....nn....'
];

const PALADIN_SLASH = [
  '.......gg.......',
  '......gwwg......',
  '.....mmmmmm.....',
  '....mmddddmm....',
  '....mmgddgmm....',
  '.....mmmmmm.....',
  '..mmmppppppmmmmm',
  '.msssppppppassmg',
  '.msssppaaaasssmg',
  '..mmmppppppmmm..',
  '....ss....ss....',
  '....ss....ss....',
  '....nn....nn....'
];

const LANCER_IDLE = [
  '....a......a....',
  '...aa.mmmm.aa...',
  '....mmmmmmmm....',
  '....mgddddgm....',
  '.....mmmmmm.....',
  '......pppp......',
  '.....pppppp.....',
  '.....pphaap.....',
  '......pppp......',
  '......ssss......',
  '......s..s......',
  '......n..n......'
];

const ARCHER_IDLE = [
  '.....ssssss.....',
  '....ssssssss....',
  '....skkkkkks....',
  '....skgddgks....',
  '.....kkkkkk.....',
  '......pppp......',
  '.....pppppp.....',
  '....appppppa....',
  '.....pppppp.....',
  '......s..s......',
  '......s..s......',
  '......n..n......'
];

const ROGUE_IDLE = [
  '.....ssssss.....',
  '....ssssssss....',
  '...ssddddddss...',
  '...ssdgddgdss...',
  '....ssssssss....',
  '.....pppppp.....',
  '....cppppppc....',
  '.....pppppp.....',
  '......s..s......',
  '......s..s......',
  '......n..n......'
];

function drawHornedKnight(ctx, pal, bob, slash, t) {
  const map = palMap(pal);
  const sway = Math.sin(t * 6) * 1.5;
  px(ctx, -18 + sway, -34, 9, 22, pal.cape);
  px(ctx, -20 + sway, -22, 7, 14, shade(pal.cape, -22));
  px(ctx, -8, -12 + bob, 6, 12, pal.secondary);
  px(ctx, 2, -12 - bob, 6, 12, pal.secondary);
  px(ctx, -9, -2 + bob, 8, 3, shade(pal.secondary, -30));
  px(ctx, 1, -2 - bob, 8, 3, shade(pal.secondary, -30));
  blit(ctx, slash ? KNIGHT_SLASH : KNIGHT_IDLE, map, -14, -50);
  px(ctx, -11, -30, 4, 9, pal.metal);
  px(ctx, 7, -30, 4, 9, pal.metal);
  px(ctx, -15, -44, 3, 8, pal.accent);
  px(ctx, 12, -44, 3, 8, pal.accent);
  px(ctx, -17, -48, 4, 5, pal.accent);
  px(ctx, 13, -48, 4, 5, pal.accent);
  if (slash) {
    px(ctx, 12, -31, 24, 3, pal.metal);
    px(ctx, 34, -34, 4, 9, pal.glow);
    px(ctx, 16, -35, 16, 2, pal.glow);
    px(ctx, 20, -26, 14, 2, pal.accent);
  } else {
    px(ctx, 11, -36, 3, 24, pal.metal);
    px(ctx, 9, -16, 8, 3, pal.accent);
    px(ctx, 12, -40, 2, 5, pal.glow);
  }
  px(ctx, -3, -50, 6, 3, pal.accent);
}

function drawEmberPaladin(ctx, pal, bob, slash, t) {
  const map = palMap(pal);
  const sway = Math.sin(t * 5) * 1.4;
  px(ctx, -20 + sway, -36, 10, 28, pal.cape);
  px(ctx, -22 + sway, -20, 8, 16, shade(pal.cape, -24));
  px(ctx, -10, -14 + bob, 8, 14, pal.secondary);
  px(ctx, 3, -14 - bob, 8, 14, pal.secondary);
  px(ctx, -12, -2 + bob, 10, 3, shade(pal.secondary, -30));
  px(ctx, 2, -2 - bob, 10, 3, shade(pal.secondary, -30));
  blit(ctx, slash ? PALADIN_SLASH : PALADIN_IDLE, map, -16, -54);
  px(ctx, -22, -34, 12, 22, pal.secondary);
  px(ctx, -20, -32, 8, 18, pal.metal);
  px(ctx, -18, -26, 5, 8, pal.accent);
  px(ctx, -17, -24, 3, 4, pal.glow);
  px(ctx, -6, -56, 12, 6, pal.glow);
  px(ctx, -2, -62, 4, 7, '#ffefb0');
  for (let i = 0; i < 4; i++) {
    const fy = -18 - ((t * 18 + i * 9) % 22);
    px(ctx, -8 + i * 5, fy, 2, 3, i % 2 ? pal.glow : pal.accent);
  }
  if (slash) {
    px(ctx, 12, -30, 16, 10, pal.metal);
    px(ctx, 26, -36, 7, 18, pal.glow);
    px(ctx, 28, -32, 3, 10, '#fff1c2');
  } else {
    px(ctx, 12, -40, 5, 24, pal.secondary);
    px(ctx, 7, -46, 16, 10, pal.metal);
    px(ctx, 11, -44, 8, 4, pal.glow);
  }
}

function drawFrostLancer(ctx, pal, bob, slash, t) {
  const map = palMap(pal);
  const sway = Math.sin(t * 5.5) * 1.2;
  px(ctx, -16 + sway, -36, 8, 26, pal.cape);
  px(ctx, -9, -13 + bob, 6, 13, pal.secondary);
  px(ctx, 3, -13 - bob, 6, 13, pal.secondary);
  px(ctx, -10, -2 + bob, 8, 3, shade(pal.secondary, -24));
  px(ctx, 2, -2 - bob, 8, 3, shade(pal.secondary, -24));
  blit(ctx, LANCER_IDLE, map, -16, -52);
  px(ctx, -14, -54, 5, 12, pal.accent);
  px(ctx, 9, -54, 5, 12, pal.accent);
  px(ctx, -2, -58, 4, 7, pal.glow);
  px(ctx, -8, -46, 16, 4, pal.glow);
    const reach = slash ? 34 : 24;
  px(ctx, 8, -30, reach, 3, pal.metal);
  px(ctx, 8 + reach, -35, 10, 13, pal.glow);
  px(ctx, 11 + reach, -32, 4, 7, '#ffffff');
  px(ctx, 6 + reach, -38, 3, 4, pal.accent);
  px(ctx, 14 + reach, -38, 3, 4, pal.accent);
  if (slash) {
    px(ctx, 14, -27, reach - 2, 2, pal.accent);
    ctx.globalAlpha = 0.45;
    px(ctx, 10, -34, reach, 8, pal.glow);
    ctx.globalAlpha = 1;
  }
  for (let i = 0; i < 3; i++) {
    px(ctx, -18 + i * 3, -20 - ((t * 10 + i * 7) % 16), 2, 2, pal.glow);
  }
}

function drawStormArcher(ctx, pal, bob, slash, t) {
  const map = palMap(pal);
  const sway = Math.sin(t * 7) * 1.6;
  px(ctx, -17 + sway, -32, 8, 20, pal.cape);
  px(ctx, -8, -12 + bob, 5, 12, pal.secondary);
  px(ctx, 3, -12 - bob, 5, 12, pal.secondary);
  px(ctx, -9, -2 + bob, 7, 3, shade(pal.secondary, -26));
  px(ctx, 2, -2 - bob, 7, 3, shade(pal.secondary, -26));
  blit(ctx, ARCHER_IDLE, map, -16, -50);
  px(ctx, -16, -34, 5, 18, pal.accent);
  px(ctx, -18, -30, 3, 8, pal.metal);
  px(ctx, -12, -48, 6, 4, pal.accent);
  px(ctx, 8, -48, 5, 3, pal.glow);
  ctx.strokeStyle = pal.metal;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(16, -26, 14, -1.3, 1.3);
  ctx.stroke();
  ctx.strokeStyle = pal.glow;
  ctx.beginPath();
  ctx.moveTo(16, -40);
  ctx.lineTo(slash ? 28 : 16, -26);
  ctx.lineTo(16, -12);
  ctx.stroke();
  if (slash) {
    px(ctx, 18, -28, 20, 2, pal.glow);
    px(ctx, 36, -30, 4, 6, pal.accent);
    px(ctx, 22, -32, 3, 2, '#ffe56a');
    px(ctx, 28, -24, 3, 2, '#ffe56a');
  }
  if (Math.sin(t * 14) > 0.4) {
    px(ctx, 14, -42, 2, 6, pal.glow);
    px(ctx, 18, -16, 2, 5, pal.accent);
  }
}

function drawShadowRogue(ctx, pal, bob, slash, t) {
  const map = palMap(pal);
  const sway = Math.sin(t * 8) * 2;
  px(ctx, -18 + sway, -30, 11, 18, pal.cape);
  px(ctx, -8, -12 + bob, 5, 12, pal.secondary);
  px(ctx, 3, -12 - bob, 5, 12, pal.secondary);
  px(ctx, -9, -2 + bob, 7, 3, shade(pal.secondary, -30));
  px(ctx, 2, -2 - bob, 7, 3, shade(pal.secondary, -30));
  blit(ctx, ROGUE_IDLE, map, -16, -48);
  px(ctx, -13, -26, 8, 5, pal.cape);
  px(ctx, 8, -20, 5, 8, pal.secondary);
  px(ctx, -4, -36, 2, 2, pal.glow);
  px(ctx, 2, -36, 2, 2, pal.glow);
  if (slash) {
    px(ctx, 8, -28, 18, 3, pal.metal);
    px(ctx, 6, -18, 18, 3, pal.glow);
    px(ctx, 24, -30, 3, 7, pal.accent);
    px(ctx, 22, -20, 3, 7, pal.accent);
  } else {
    px(ctx, 8, -26, 3, 16, pal.metal);
    px(ctx, 14, -24, 3, 16, pal.metal);
    px(ctx, 7, -12, 5, 2, pal.accent);
    px(ctx, 13, -10, 5, 2, pal.accent);
  }
  ctx.globalAlpha = 0.22;
  px(ctx, -22, -28, 10, 22, pal.glow);
  ctx.globalAlpha = 1;
}

const DRAWERS = {
  knight: drawHornedKnight,
  paladin: drawEmberPaladin,
  lancer: drawFrostLancer,
  archer: drawStormArcher,
  rogue: drawShadowRogue,
  druid(ctx, pal, bob, slash, t) {
    const sway = Math.sin(t * 5) * 1.5;
    px(ctx, -18 + sway, -36, 10, 26, pal.cape);
    px(ctx, -8, -12 + bob, 5, 12, pal.secondary);
    px(ctx, 3, -12 - bob, 5, 12, pal.secondary);
    px(ctx, -10, -30, 20, 18, pal.primary);
    px(ctx, -9, -28, 18, 4, pal.accent);
    px(ctx, -8, -44, 16, 14, pal.skin);
    px(ctx, -14, -54, 7, 14, pal.accent);
    px(ctx, 7, -54, 7, 14, pal.accent);
    px(ctx, -12, -50, 4, 5, pal.glow);
    px(ctx, 8, -50, 4, 5, pal.glow);
    px(ctx, -4, -38, 2, 2, '#203018');
    px(ctx, 3, -38, 2, 2, '#203018');
    px(ctx, 11, -46, 3, 34, pal.secondary);
    px(ctx, 5, -54, 16, 10, pal.glow);
    px(ctx, 8, -58, 10, 5, pal.accent);
    px(ctx, 10, -60, 6, 3, '#f0d36a');
    if (slash) {
      px(ctx, 16, -32, 16, 4, pal.glow);
      px(ctx, 20, -36, 4, 4, pal.accent);
    }
  },
  golem(ctx, pal, bob, slash, t) {
    px(ctx, -18, -18, 14, 18, pal.secondary);
    px(ctx, 4, -18, 14, 18, pal.secondary);
    px(ctx, -20, -42, 40, 28, pal.primary);
    px(ctx, -16, -38, 32, 8, pal.metal);
    px(ctx, -5, -32, 10, 10, pal.accent);
    px(ctx, -14, -58, 28, 18, pal.metal);
    px(ctx, -8, -52, 6, 6, pal.glow);
    px(ctx, 3, -52, 6, 6, pal.glow);
    px(ctx, -10, -62, 20, 5, pal.secondary);
    px(ctx, slash ? 20 : 18, -36, 16, 16, pal.secondary);
    px(ctx, -36, -36, 16, 16, pal.secondary);
    px(ctx, slash ? 32 : 30, -30, 7, 7, pal.metal);
    px(ctx, -4, -28, 8, 3, pal.glow);
    if (Math.sin(t * 6) > 0) px(ctx, -2, -46, 4, 3, pal.accent);
  },
  monk(ctx, pal, bob, slash, t) {
    legs(ctx, pal, bob, false);
    px(ctx, -9, -30, 18, 18, pal.primary);
    px(ctx, -11, -18, 22, 4, pal.accent);
    px(ctx, -8, -44, 16, 14, pal.skin);
    px(ctx, -10, -48, 20, 5, pal.secondary);
    px(ctx, -4, -38, 2, 2, '#201810');
    px(ctx, 2, -38, 2, 2, '#201810');
    px(ctx, -12, -32, 24, 3, pal.accent);
    px(ctx, 10, -26, 14, 4, pal.skin);
    px(ctx, -18, -28, 7, 12, pal.cape);
    px(ctx, -6, -52, 12, 4, pal.glow);
    const bead = Math.sin(t * 8) * 2;
    px(ctx, 12, -20 + bead, 3, 3, pal.accent);
    if (slash) {
      px(ctx, 16, -32, 14, 8, pal.glow);
      px(ctx, 22, -22, 10, 6, pal.accent);
      px(ctx, 18, -38, 8, 3, pal.glow);
    }
  },
  mage(ctx, pal, bob, slash, t) {
    cape(ctx, pal, t, true);
    legs(ctx, pal, bob, false);
    px(ctx, -12, -34, 24, 24, pal.primary);
    px(ctx, -10, -28, 20, 4, pal.glow);
    px(ctx, -8, -46, 16, 13, pal.skin);
    px(ctx, -14, -52, 28, 8, pal.secondary);
    px(ctx, -5, -58, 10, 6, pal.glow);
    px(ctx, 11, -48, 3, 36, pal.metal);
    px(ctx, 5, -58, 16, 12, pal.glow);
    px(ctx, 8, -54, 10, 5, '#ffffff');
    px(ctx, 9, -62, 6, 5, pal.accent);
    const drip = Math.sin(t * 7) * 2;
    px(ctx, 16, -40 + drip, 3, 6, pal.glow);
    if (slash) {
      px(ctx, 16, -32, 12, 12, pal.glow);
      px(ctx, 20, -28, 6, 6, '#ffffff');
    }
  },
  reaper(ctx, pal, bob, slash, t) {
    cape(ctx, pal, t, true);
    legs(ctx, pal, bob, false);
    px(ctx, -10, -34, 20, 22, pal.primary);
    px(ctx, -12, -52, 24, 18, pal.metal);
    px(ctx, -14, -56, 28, 6, pal.secondary);
    px(ctx, -6, -44, 4, 5, '#201018');
    px(ctx, 2, -44, 4, 5, '#201018');
    px(ctx, -2, -36, 4, 2, pal.glow);
    px(ctx, 11, -54, 3, 42, pal.secondary);
    ctx.strokeStyle = pal.metal;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(13, -50, 16, -0.25, 1.75);
    ctx.stroke();
    px(ctx, 22, -62, 6, 4, pal.glow);
    if (slash) {
      ctx.strokeStyle = pal.glow;
      ctx.beginPath();
      ctx.arc(16, -30, 20, -0.9, 0.9);
      ctx.stroke();
    }
  },
  crystal(ctx, pal, bob, slash, t) {
    legs(ctx, pal, bob, true);
    px(ctx, -14, -36, 28, 24, pal.primary);
    px(ctx, -8, -32, 16, 6, pal.glow);
    px(ctx, -11, -52, 22, 16, pal.metal);
    px(ctx, -6, -60, 12, 9, pal.glow);
    px(ctx, -2, -64, 4, 5, '#ffffff');
    px(ctx, -24, -34, 12, 22, pal.secondary);
    px(ctx, -22, -30, 8, 10, pal.glow);
    px(ctx, 12, -48, 6, 10, pal.accent);
    if (Math.sin(t * 9) > 0) px(ctx, 14, -54, 3, 3, '#ffffff');
    if (slash) px(ctx, 12, -30, 20, 8, pal.glow);
  },
  venom(ctx, pal, bob, slash, t) {
    legs(ctx, pal, bob, false);
    px(ctx, -9, -30, 18, 18, pal.primary);
    px(ctx, -12, -46, 24, 16, pal.secondary);
    px(ctx, -8, -40, 16, 5, pal.glow);
    px(ctx, -14, -32, 6, 14, pal.cape);
    px(ctx, 10, -26, 16, 3, pal.metal);
    px(ctx, 8, -36, 4, 12, pal.accent);
    px(ctx, -6, -50, 4, 6, pal.accent);
    px(ctx, 4, -50, 4, 6, pal.accent);
    const drip = Math.sin(t * 10) > 0 ? 2 : 0;
    px(ctx, 22, -24 + drip, 2, 4, pal.glow);
    if (slash) {
      px(ctx, 18, -28, 14, 2, pal.accent);
      px(ctx, 24, -24, 10, 2, pal.glow);
    }
  },
  cleric(ctx, pal, bob, slash, t) {
    cape(ctx, pal, t, true);
    legs(ctx, pal, bob, false);
    px(ctx, -11, -34, 22, 24, pal.primary);
    px(ctx, -9, -26, 18, 3, pal.accent);
    px(ctx, -8, -46, 16, 13, pal.skin);
    px(ctx, -12, -52, 24, 5, pal.accent);
    px(ctx, -2, -62, 4, 10, pal.glow);
    px(ctx, -8, -58, 16, 3, pal.glow);
    px(ctx, 11, -46, 3, 32, pal.metal);
    px(ctx, 5, -54, 16, 12, pal.glow);
    px(ctx, 8, -58, 10, 4, '#fff6d0');
    if (Math.sin(t * 5) > 0.2) px(ctx, -16, -40, 3, 3, pal.accent);
    if (slash) px(ctx, 16, -34, 12, 12, pal.accent);
  },
  tinker(ctx, pal, bob, slash, t) {
    legs(ctx, pal, bob, false);
    torso(ctx, pal, 18, 16, -28);
    px(ctx, -8, -44, 16, 14, pal.skin);
    px(ctx, -12, -43, 24, 6, pal.metal);
    px(ctx, -7, -40, 5, 3, pal.glow);
    px(ctx, 3, -40, 5, 3, pal.glow);
    px(ctx, -20, -32, 9, 16, pal.secondary);
    px(ctx, -18, -28, 5, 5, pal.accent);
    px(ctx, 10, -28, 16, 5, pal.metal);
    px(ctx, 22, -34, 5, 12, pal.secondary);
    px(ctx, -4, -50, 8, 5, pal.accent);
    const gear = Math.floor(t * 8) % 2;
    px(ctx, -22, -20 + gear, 4, 4, pal.metal);
    if (slash) px(ctx, 18, -32, 12, 12, pal.accent);
  },
  dancer(ctx, pal, bob, slash, t) {
    const sway = Math.sin(t * 8) * 3;
    px(ctx, -18 + sway, -34, 8, 26, pal.cape);
    px(ctx, 10 - sway, -32, 8, 24, pal.glow);
    legs(ctx, pal, bob, false);
    px(ctx, -8, -30, 16, 18, pal.primary);
    px(ctx, -9, -20, 18, 6, pal.accent);
    px(ctx, -7, -44, 14, 13, pal.skin);
    px(ctx, -12, -48, 24, 5, pal.accent);
    px(ctx, 4, -52, 10, 5, pal.glow);
    px(ctx, 10, -30, 14, 12, pal.metal);
    px(ctx, 18, -28, 6, 8, pal.glow);
    if (slash) {
      px(ctx, 16, -34, 16, 3, pal.glow);
      px(ctx, 22, -30, 10, 2, pal.accent);
    }
  },
  magma(ctx, pal, bob, slash, t) {
    px(ctx, -14, -18, 12, 18, pal.secondary);
    px(ctx, 3, -18, 12, 18, pal.secondary);
    px(ctx, -18, -40, 36, 26, pal.primary);
    px(ctx, -8, -34, 6, 14, pal.glow);
    px(ctx, 4, -28, 5, 12, pal.accent);
    px(ctx, -12, -54, 24, 16, pal.secondary);
    px(ctx, -7, -48, 5, 5, pal.glow);
    px(ctx, 3, -48, 5, 5, pal.glow);
    px(ctx, -5, -60, 10, 8, pal.glow);
    px(ctx, slash ? 18 : 16, -36, 16, 16, pal.primary);
    px(ctx, slash ? 30 : 28, -30, 7, 7, pal.glow);
    if (Math.sin(t * 11) > 0) px(ctx, -2, -22, 4, 6, pal.accent);
  },
  bard(ctx, pal, bob, slash, t) {
    cape(ctx, pal, t, false);
    legs(ctx, pal, bob, false);
    torso(ctx, pal, 16, 16, -28);
    px(ctx, -8, -44, 16, 14, pal.skin);
    px(ctx, -14, -50, 28, 8, pal.secondary);
    px(ctx, 8, -58, 4, 12, pal.accent);
    px(ctx, 10, -60, 8, 3, pal.glow);
    px(ctx, -4, -38, 2, 2, '#201018');
    px(ctx, 3, -38, 2, 2, '#201018');
    px(ctx, 10, -32, 16, 14, pal.metal);
    px(ctx, 13, -28, 10, 7, pal.glow);
    px(ctx, 17, -36, 2, 10, pal.accent);
    const note = Math.sin(t * 9) * 3;
    px(ctx, 24, -40 + note, 3, 3, pal.accent);
    if (slash) px(ctx, 24, -36, 6, 6, pal.accent);
  },
  void(ctx, pal, bob, slash, t) {
    ctx.globalAlpha = 0.88;
    px(ctx, -14, -10 + Math.sin(t * 5) * 2, 28, 8, pal.secondary);
    cape(ctx, pal, t, true);
    px(ctx, -10, -34, 20, 22, pal.primary);
    px(ctx, -12, -52, 24, 18, pal.secondary);
    px(ctx, -6, -46, 4, 4, pal.glow);
    px(ctx, 2, -46, 4, 4, pal.glow);
    px(ctx, -4, -58, 8, 7, pal.glow);
    px(ctx, 12, -34, 12, 12, pal.glow);
    px(ctx, 16, -30, 5, 5, pal.accent);
    px(ctx, -18, -24 + Math.sin(t * 6) * 2, 5, 5, pal.accent);
    ctx.globalAlpha = 1;
    if (slash) px(ctx, 20, -32, 10, 10, pal.glow);
  },
  alchemist(ctx, pal, bob, slash, t) {
    legs(ctx, pal, bob, false);
    torso(ctx, pal, 17, 16, -28);
    px(ctx, -8, -44, 16, 14, pal.skin);
    px(ctx, -12, -50, 8, 7, pal.accent);
    px(ctx, 4, -50, 8, 7, pal.glow);
    px(ctx, -4, -38, 2, 2, '#201018');
    px(ctx, 3, -38, 2, 2, '#201018');
    px(ctx, -20, -28, 8, 14, pal.secondary);
    px(ctx, -18, -24, 4, 5, pal.glow);
    px(ctx, 10, -26, 8, 12, pal.glow);
    px(ctx, 12, -30, 4, 5, pal.accent);
    px(ctx, -6, -52, 12, 3, pal.metal);
    const bubble = Math.sin(t * 8) * 2;
    px(ctx, 16, -36 + bubble, 3, 3, pal.accent);
    if (slash) px(ctx, 16, -34, 10, 10, pal.accent);
  },
  king(ctx, pal, bob, slash, t) {
    cape(ctx, pal, t, true);
    legs(ctx, pal, bob, true);
    torso(ctx, pal, 20, 18, -30);
    px(ctx, -12, -34, 24, 4, pal.accent);
    headHelm(ctx, pal, -46, false);
    px(ctx, -10, -52, 20, 5, pal.accent);
    px(ctx, -10, -58, 4, 7, pal.accent);
    px(ctx, -2, -62, 4, 10, pal.glow);
    px(ctx, 6, -58, 4, 7, pal.accent);
    px(ctx, -16, -26, 6, 14, pal.metal);
    px(ctx, 12, -28, 5, 12, pal.metal);
    weaponSword(ctx, pal, slash);
    if (slash) px(ctx, 18, -36, 18, 2, pal.glow);
  }
};

function drawFighterModel(ctx, fighter, time, scale) {
  const ch = charById(fighter.charId);
  const skin = skinById(fighter.charId, fighter.skinId);
  const pal = skin.pal;
  const bob = fighter.pose === 'run' ? Math.sin(fighter.anim * 14) * 2 : Math.sin(time * 3) * 0.6;
  const slash = fighter.pose === 'slash' || fighter.pose === 'skill' || fighter.slashT > 0;
  const s = scale || 1.62;
  ctx.save();
  ctx.translate(fighter.x, fighter.y);
  ctx.scale(fighter.facing * s, s);
  if (fighter.invuln > 0 && Math.floor(time * 20) % 2 === 0) ctx.globalAlpha = 0.45;
  if (fighter.stealth > 0) ctx.globalAlpha = 0.35;
  drawShadow(ctx, ch.model === 'golem' || ch.model === 'magma' || ch.model === 'paladin' ? 20 : 16);
  drawFx(ctx, skin, time, fighter.pose);
  const drawer = DRAWERS[ch.model] || DRAWERS.knight;
  drawer(ctx, pal, bob, slash, time);
  drawSkinGear(ctx, skin, time);
  if (fighter.shield > 0) {
    ctx.strokeStyle = pal.glow;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -24, 28, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPreview(canvas, charId, skinId, time) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, '#1a2438');
  g.addColorStop(1, '#0c121c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const tall = canvas.height >= 180;
  drawFighterModel(ctx, {
    x: canvas.width / 2 - (tall ? 22 : 8),
    y: canvas.height - (tall ? 28 : 14),
    facing: 1,
    charId,
    skinId,
    pose: 'idle',
    anim: time,
    slashT: 0,
    invuln: 0,
    stealth: 0,
    shield: 0
  }, time, tall ? 2.85 : 1.7);
}

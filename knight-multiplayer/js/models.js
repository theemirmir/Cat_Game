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
    o: shade(pal.metal, -36),
    r: shade(pal.cape, -18),
    e: shade(pal.skin, -24)
  };
}

function skinKey(skin) {
  if (!skin || !skin.id) return 'default';
  return skin.id.split('-').pop();
}

function drawFx(ctx, skin, t, pose) {
  if (!skin || skin.fx === 'none') return;
  const pal = skin.pal;
  if (skin.fx === 'spark') {
    for (let i = 0; i < 6; i++) {
      const a = t * 4 + i;
      px(ctx, Math.sin(a) * 20, -30 + Math.cos(a * 1.3) * 12, 2, 2, pal.accent);
    }
  } else if (skin.fx === 'smoke') {
    ctx.globalAlpha = 0.38;
    px(ctx, -20, -12, 9, 7, shade(pal.secondary, 20));
    px(ctx, 12, -18, 8, 6, shade(pal.primary, 10));
    ctx.globalAlpha = 1;
  } else if (skin.fx === 'aurora') {
    ctx.globalAlpha = 0.5;
    px(ctx, -22, -38, 44, 3, pal.glow);
    px(ctx, -16, -34, 32, 2, pal.accent);
    ctx.globalAlpha = 1;
  } else if (skin.fx === 'crown') {
    px(ctx, -7, -54, 14, 3, pal.accent);
    px(ctx, -9, -58, 3, 5, pal.accent);
    px(ctx, -1, -60, 3, 8, pal.glow);
    px(ctx, 6, -58, 3, 5, pal.accent);
  }
  if (pose === 'slash' || pose === 'skill') {
    ctx.globalAlpha = 0.55;
    px(ctx, 16, -28, 18, 3, pal.glow);
    ctx.globalAlpha = 1;
  }
}

function drawSkinGear(ctx, skin, t, model) {
  if (!skin || !skin.id) return;
  const pal = skin.pal;
  const key = skinKey(skin);
  if (key === 'default') return;
  if (skin.fx === 'spark' || key === 'gilded') {
    px(ctx, -12, -20, 24, 3, pal.accent);
    px(ctx, -4, -10, 8, 3, pal.metal);
    px(ctx, -14, -32, 5, 6, pal.accent);
    px(ctx, 9, -32, 5, 6, pal.accent);
  }
  if (skin.fx === 'smoke') {
    px(ctx, -16, -48, 10, 6, shade(pal.secondary, -8));
    px(ctx, 8, -46, 8, 5, pal.secondary);
    px(ctx, -18, -28, 8, 16, shade(pal.cape || pal.secondary, -16));
  }
  if (skin.fx === 'aurora') {
    const wave = Math.sin(t * 5) * 2;
    px(ctx, -18, -42 + wave, 5, 12, pal.glow);
    px(ctx, 13, -40 - wave, 5, 12, pal.accent);
    px(ctx, -8, -50, 16, 2, pal.glow);
  }
  if (skin.fx === 'crown' || key === 'mythic' || key === 'triumph') {
    px(ctx, -13, -22, 26, 3, pal.accent);
    px(ctx, 11, -52, 3, 10, pal.glow);
    px(ctx, -14, -52, 3, 8, pal.accent);
  }
  if (model === 'lancer' && key !== 'default') px(ctx, 8, -34, 10, 2, pal.glow);
  if (model === 'rogue' && skin.fx === 'smoke') px(ctx, -6, -40, 12, 3, pal.glow);
  if (model === 'archer' && skin.fx === 'aurora') px(ctx, -14, -50, 4, 8, pal.accent);
  if (model === 'paladin' && skin.fx === 'spark') px(ctx, -4, -60, 8, 4, pal.accent);
  if (model === 'knight' && key === 'banner') px(ctx, -20, -46, 4, 18, pal.glow);
}

function legs(ctx, pal, bob, wide) {
  const w = wide ? 7 : 5;
  px(ctx, -w - 1, -12 + bob, w, 12, pal.secondary);
  px(ctx, 2, -12 - bob, w, 12, pal.secondary);
  px(ctx, -w - 2, -2 + bob, w + 2, 3, shade(pal.secondary, -30));
  px(ctx, 1, -2 - bob, w + 2, 3, shade(pal.secondary, -30));
}

const KNIGHT_IDLE = [
  '......aa..aa......',
  '.....aaa..aaa.....',
  '....aammmmmmaa....',
  '...ammmddddmmma...',
  '...ammgddddgmma...',
  '....ammmmmmmma....',
  '.....pppppppp.....',
  '....mpphhhhppm....',
  '....pphaaaahpp....',
  '.....pppppppp.....',
  '......ss..ss......',
  '......ss..ss......',
  '......nn..nn......',
  '.....nnn..nnn.....'
];

const KNIGHT_SLASH = [
  '......aa..aa......',
  '.....aaa..aaa.....',
  '....aammmmmmaa....',
  '...ammmddddmmma...',
  '...ammgddddgmma...',
  '....ammmmmmmma....',
  '.....ppppppppmmmm.',
  '....mpphhhhppmmmg.',
  '....pphaaaahpp.aa.',
  '.....pppppppp.....',
  '......ss..ss......',
  '......ss..ss......',
  '......nn..nn......',
  '.....nnn..nnn.....'
];

const PALADIN_IDLE = [
  '........gg........',
  '.......gwwg.......',
  '......mmmmmm......',
  '.....mmddddmm.....',
  '.....mmgddgmm.....',
  '......mmmmmm......',
  '...mmmmppppmmmm...',
  '..mssspphhppsssm..',
  '..mssspaaaapsssm..',
  '...mmmmppppmmmm...',
  '.....ss....ss.....',
  '.....ss....ss.....',
  '.....nn....nn.....',
  '....nnn....nnn....'
];

const PALADIN_SLASH = [
  '........gg........',
  '.......gwwg.......',
  '......mmmmmm......',
  '.....mmddddmm.....',
  '.....mmgddgmm.....',
  '......mmmmmm......',
  '...mmmmppppmmmmmm.',
  '..mssspphhppsssmmg',
  '..mssspaaaapsssmmg',
  '...mmmmppppmmmm...',
  '.....ss....ss.....',
  '.....ss....ss.....',
  '.....nn....nn.....',
  '....nnn....nnn....'
];

const LANCER_IDLE = [
  '.....a......a.....',
  '....aa.mmmm.aa....',
  '.....mmmmmmmm.....',
  '.....mgddddgm.....',
  '......mmmmmm......',
  '.....wwppppww.....',
  '......pppppp......',
  '......pphaap......',
  '.......pppp.......',
  '.......ssss.......',
  '.......s..s.......',
  '.......n..n.......',
  '......nn..nn......'
];

const ARCHER_IDLE = [
  '......aaaaaa......',
  '.....ssssssss.....',
  '....sskkkkkkss....',
  '....skgddddgks....',
  '.....kkkkkkkk.....',
  '......pppppp......',
  '.....pppppppp.....',
  '....appaaaaappa...',
  '.....pppppppp.....',
  '......ss..ss......',
  '......ss..ss......',
  '......nn..nn......'
];

const ROGUE_IDLE = [
  '......cccccc......',
  '.....cccccccc.....',
  '....ccddddddcc....',
  '....ccdgwwgdcc....',
  '.....cccccccc.....',
  '......pppppp......',
  '.....cppppppc.....',
  '......pphhpp......',
  '......ss..ss......',
  '......ss..ss......',
  '......nn..nn......'
];

const DRUID_IDLE = [
  '...aa........aa...',
  '..aaaa......aaaa..',
  '...a.kkkkkkkk.a...',
  '.....kgddddgk.....',
  '......kkkkkk......',
  '.....pppppppp.....',
  '....cppaaaaappc...',
  '....pphhhhhhpp....',
  '.....pppppppp.....',
  '.....pppppppp.....',
  '......ss..ss......',
  '......ss..ss......',
  '......nn..nn......',
  '.....nnn..nnn.....'
];

const GOLEM_IDLE = [
  '.....mmmmmmmm.....',
  '....mmggggggmm....',
  '....mmgddddgmm....',
  '.....mmmmmmmm.....',
  '..mmmppppppppmmm..',
  '.msssppaaaappsssm.',
  '.mssspphhhhhppssm.',
  '.msssppppppppsssm.',
  '..mmmmppppppmmmm..',
  '...mmppppppppmm...',
  '....sss....sss....',
  '....sss....sss....',
  '....nnn....nnn....',
  '...nnnn....nnnn...'
];

const MONK_IDLE = [
  '......aaaaaa......',
  '.....kkkkkkkk.....',
  '.....kgddddgk.....',
  '......kkkkkk......',
  '.....pppppppp.....',
  '....appaaaaappa...',
  '....pphhhhhhpp....',
  '.....pppppppp.....',
  '.....pppppppp.....',
  '......ss..ss......',
  '......ss..ss......',
  '......nn..nn......',
  '.....nnn..nnn.....'
];

const MAGE_IDLE = [
  '.......gggg.......',
  '......gwwwwg......',
  '.....ssssssss.....',
  '......kkkkkk......',
  '......kgddgk......',
  '.....pppppppp.....',
  '....cppggggppc....',
  '....pphhhhhhpp....',
  '.....pppppppp.....',
  '.....pppppppp.....',
  '......ss..ss......',
  '......ss..ss......',
  '......nn..nn......',
  '.....nnn..nnn.....'
];

const REAPER_IDLE = [
  '.....ssssssss.....',
  '....ssmmmmmmss....',
  '....mmddddddmm....',
  '.....mmgddgmm.....',
  '......mmmmmm......',
  '.....pppppppp.....',
  '....cppppppppc....',
  '....pphhhhhhpp....',
  '.....pppppppp.....',
  '.....pppppppp.....',
  '......ss..ss......',
  '......ss..ss......',
  '......nn..nn......',
  '.....nnn..nnn.....'
];

const CRYSTAL_IDLE = [
  '........gg........',
  '.......gwwg.......',
  '......mmmmmm......',
  '.....mmgddgmm.....',
  '......mmmmmm......',
  '....mmppppppmm....',
  '...mssppggppssm...',
  '...msspphhppssm...',
  '....mmppppppmm....',
  '.....pppppppp.....',
  '.....ss....ss.....',
  '.....ss....ss.....',
  '.....nn....nn.....',
  '....nnn....nnn....'
];

const VENOM_IDLE = [
  '.....aa....aa.....',
  '....ssssssssss....',
  '....ssgddddgss....',
  '.....ssssssss.....',
  '......pppppp......',
  '.....cppppppc.....',
  '.....pphhhhpp.....',
  '......pppppp......',
  '......pppppp......',
  '......ss..ss......',
  '......ss..ss......',
  '......nn..nn......',
  '.....nnn..nnn.....'
];

const CLERIC_IDLE = [
  '.......gggg.......',
  '......gaaaag......',
  '......kkkkkk......',
  '......kgddgk......',
  '.....pppppppp.....',
  '....cppaaaaappc...',
  '....pphhhhhhpp....',
  '.....pppppppp.....',
  '.....pppppppp.....',
  '......ss..ss......',
  '......ss..ss......',
  '......nn..nn......',
  '.....nnn..nnn.....'
];

const TINKER_IDLE = [
  '......aaaaaa......',
  '.....mmmmmmmm.....',
  '.....mggddggm.....',
  '......kkkkkk......',
  '.....pppppppp.....',
  '....sppaaaapps....',
  '....pphhhhhhpp....',
  '.....pppppppp.....',
  '.....pppppppp.....',
  '......ss..ss......',
  '......ss..ss......',
  '......nn..nn......',
  '.....nnn..nnn.....'
];

const DANCER_IDLE = [
  '......aaaaaa......',
  '.....kkkkkkkk.....',
  '.....kgddddgk.....',
  '......kkkkkk......',
  '.....pppppppp.....',
  '....gppaaaaappg...',
  '....pphhhhhhpp....',
  '.....pppppppp.....',
  '.....pppppppp.....',
  '......ss..ss......',
  '......ss..ss......',
  '......nn..nn......',
  '.....nnn..nnn.....'
];

const MAGMA_IDLE = [
  '.......gggg.......',
  '......ssssss......',
  '.....ssgddgss.....',
  '......ssssss......',
  '....pppppppppp....',
  '...pppggaaggppp...',
  '...ppphhhhhhppp...',
  '....pppppppppp....',
  '....pppppppppp....',
  '.....sss..sss.....',
  '.....sss..sss.....',
  '.....nnn..nnn.....',
  '....nnnn..nnnn....'
];

const BARD_IDLE = [
  '......ssssss......',
  '.....saaaaaas.....',
  '......kkkkkk......',
  '......kgddgk......',
  '.....pppppppp.....',
  '....cppaaaaappc...',
  '....pphhhhhhpp....',
  '.....pppppppp.....',
  '.....pppppppp.....',
  '......ss..ss......',
  '......ss..ss......',
  '......nn..nn......',
  '.....nnn..nnn.....'
];

const VOID_IDLE = [
  '.......gggg.......',
  '.....ssssssss.....',
  '.....ssgddgss.....',
  '......ssssss......',
  '.....pppppppp.....',
  '....cppggggppc....',
  '....pphhhhhhpp....',
  '.....pppppppp.....',
  '.....pppppppp.....',
  '......ss..ss......',
  '......ss..ss......',
  '......nn..nn......'
];

const ALCH_IDLE = [
  '.....aa....gg.....',
  '.....kkkkkkkk.....',
  '.....kgddddgk.....',
  '......kkkkkk......',
  '.....pppppppp.....',
  '....sppaaaapps....',
  '....pphhhhhhpp....',
  '.....pppppppp.....',
  '.....pppppppp.....',
  '......ss..ss......',
  '......ss..ss......',
  '......nn..nn......',
  '.....nnn..nnn.....'
];

const KING_IDLE = [
  '.....a.aa.a.......',
  '.....aaaaaa.......',
  '......mmmmmm......',
  '......mgddgm......',
  '.....pppppppp.....',
  '....cppaaaaappc...',
  '....pphhhhhhpp....',
  '.....pppppppp.....',
  '.....pppppppp.....',
  '......ss..ss......',
  '......ss..ss......',
  '......nn..nn......',
  '.....nnn..nnn.....'
];

function drawHornedKnight(ctx, pal, bob, slash, t) {
  const map = palMap(pal);
  const sway = Math.sin(t * 6) * 1.6;
  px(ctx, -20 + sway, -36, 10, 26, pal.cape);
  px(ctx, -22 + sway, -22, 8, 16, shade(pal.cape, -22));
  px(ctx, -9, -13 + bob, 7, 13, pal.secondary);
  px(ctx, 2, -13 - bob, 7, 13, pal.secondary);
  px(ctx, -11, -2 + bob, 9, 3, shade(pal.secondary, -30));
  px(ctx, 1, -2 - bob, 9, 3, shade(pal.secondary, -30));
  blit(ctx, slash ? KNIGHT_SLASH : KNIGHT_IDLE, map, -18, -52);
  px(ctx, -16, -34, 5, 12, pal.metal);
  px(ctx, 11, -34, 5, 12, pal.metal);
  px(ctx, -18, -46, 4, 10, pal.accent);
  px(ctx, 14, -46, 4, 10, pal.accent);
  px(ctx, -20, -50, 5, 6, pal.accent);
  px(ctx, 15, -50, 5, 6, pal.accent);
  px(ctx, -22, -28, 8, 16, pal.secondary);
  px(ctx, -20, -26, 5, 12, pal.metal);
  px(ctx, -19, -22, 3, 5, pal.accent);
  if (slash) {
    px(ctx, 14, -32, 26, 4, pal.metal);
    px(ctx, 38, -36, 4, 10, pal.glow);
    px(ctx, 18, -36, 18, 2, pal.glow);
    px(ctx, 22, -27, 14, 2, pal.accent);
  } else {
    px(ctx, 13, -38, 4, 26, pal.metal);
    px(ctx, 11, -16, 8, 3, pal.accent);
    px(ctx, 14, -42, 2, 6, pal.glow);
  }
  px(ctx, -3, -54, 6, 3, pal.accent);
}

function drawEmberPaladin(ctx, pal, bob, slash, t) {
  const map = palMap(pal);
  const sway = Math.sin(t * 5) * 1.4;
  px(ctx, -22 + sway, -38, 11, 30, pal.cape);
  px(ctx, -24 + sway, -22, 8, 18, shade(pal.cape, -24));
  px(ctx, -11, -15 + bob, 9, 15, pal.secondary);
  px(ctx, 3, -15 - bob, 9, 15, pal.secondary);
  px(ctx, -13, -2 + bob, 11, 3, shade(pal.secondary, -30));
  px(ctx, 2, -2 - bob, 11, 3, shade(pal.secondary, -30));
  blit(ctx, slash ? PALADIN_SLASH : PALADIN_IDLE, map, -18, -56);
  px(ctx, -26, -36, 13, 24, pal.secondary);
  px(ctx, -24, -34, 9, 20, pal.metal);
  px(ctx, -22, -28, 6, 9, pal.accent);
  px(ctx, -21, -26, 4, 5, pal.glow);
  px(ctx, -7, -60, 14, 6, pal.glow);
  px(ctx, -2, -66, 4, 8, '#ffefb0');
  for (let i = 0; i < 5; i++) {
    const fy = -18 - ((t * 18 + i * 8) % 24);
    px(ctx, -10 + i * 5, fy, 2, 3, i % 2 ? pal.glow : pal.accent);
  }
  if (slash) {
    px(ctx, 14, -32, 18, 12, pal.metal);
    px(ctx, 30, -38, 8, 20, pal.glow);
    px(ctx, 32, -34, 4, 12, '#fff1c2');
  } else {
    px(ctx, 13, -42, 6, 26, pal.secondary);
    px(ctx, 8, -48, 18, 12, pal.metal);
    px(ctx, 12, -46, 10, 5, pal.glow);
  }
}

function drawFrostLancer(ctx, pal, bob, slash, t) {
  const map = palMap(pal);
  const sway = Math.sin(t * 5.5) * 1.2;
  px(ctx, -18 + sway, -38, 9, 28, pal.cape);
  px(ctx, -10, -14 + bob, 7, 14, pal.secondary);
  px(ctx, 3, -14 - bob, 7, 14, pal.secondary);
  px(ctx, -12, -2 + bob, 9, 3, shade(pal.secondary, -24));
  px(ctx, 2, -2 - bob, 9, 3, shade(pal.secondary, -24));
  blit(ctx, LANCER_IDLE, map, -18, -54);
  px(ctx, -16, -56, 5, 14, pal.accent);
  px(ctx, 11, -56, 5, 14, pal.accent);
  px(ctx, -2, -60, 4, 8, pal.glow);
  px(ctx, -10, -48, 20, 5, '#e8f7ff');
  px(ctx, 8, -28, 8, 6, pal.skin);
  const reach = slash ? 28 : 22;
  px(ctx, 12, -30, reach, 3, pal.metal);
  px(ctx, 12 + reach, -36, 8, 14, pal.glow);
  px(ctx, 14 + reach, -33, 4, 8, '#ffffff');
  px(ctx, 10 + reach, -40, 3, 5, pal.accent);
  px(ctx, 16 + reach, -40, 3, 5, pal.accent);
  if (slash) {
    px(ctx, 16, -27, reach - 2, 2, pal.accent);
    ctx.globalAlpha = 0.4;
    px(ctx, 12, -34, reach, 8, pal.glow);
    ctx.globalAlpha = 1;
  }
  for (let i = 0; i < 4; i++) {
    px(ctx, -20 + i * 3, -22 - ((t * 10 + i * 7) % 18), 2, 2, pal.glow);
  }
}

function drawStormArcher(ctx, pal, bob, slash, t) {
  const map = palMap(pal);
  const sway = Math.sin(t * 7) * 1.6;
  px(ctx, -18 + sway, -34, 9, 22, pal.cape);
  px(ctx, -9, -13 + bob, 6, 13, pal.secondary);
  px(ctx, 3, -13 - bob, 6, 13, pal.secondary);
  px(ctx, -11, -2 + bob, 8, 3, shade(pal.secondary, -26));
  px(ctx, 2, -2 - bob, 8, 3, shade(pal.secondary, -26));
  blit(ctx, ARCHER_IDLE, map, -18, -52);
  px(ctx, -18, -36, 6, 20, pal.accent);
  px(ctx, -20, -32, 4, 10, pal.metal);
  px(ctx, -14, -50, 7, 5, pal.accent);
  px(ctx, 9, -50, 6, 4, pal.glow);
  px(ctx, -16, -28, 4, 10, pal.secondary);
  ctx.strokeStyle = pal.metal;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(18, -26, 15, -1.35, 1.35);
  ctx.stroke();
  ctx.strokeStyle = pal.glow;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(18, -41);
  ctx.lineTo(slash ? 30 : 18, -26);
  ctx.lineTo(18, -11);
  ctx.stroke();
  if (slash) {
    px(ctx, 20, -28, 22, 2, pal.glow);
    px(ctx, 40, -31, 5, 7, pal.accent);
    px(ctx, 24, -33, 3, 2, '#ffe56a');
    px(ctx, 30, -24, 3, 2, '#ffe56a');
  }
  if (Math.sin(t * 14) > 0.4) {
    px(ctx, 16, -44, 2, 7, pal.glow);
    px(ctx, 20, -16, 2, 6, pal.accent);
  }
}

function drawShadowRogue(ctx, pal, bob, slash, t) {
  const map = palMap(pal);
  const sway = Math.sin(t * 8) * 2;
  px(ctx, -20 + sway, -32, 12, 20, shade(pal.cape, 18));
  px(ctx, -9, -13 + bob, 6, 13, pal.secondary);
  px(ctx, 3, -13 - bob, 6, 13, pal.secondary);
  px(ctx, -11, -2 + bob, 8, 3, shade(pal.secondary, -20));
  px(ctx, 2, -2 - bob, 8, 3, shade(pal.secondary, -20));
  blit(ctx, ROGUE_IDLE, map, -18, -50);
  px(ctx, -14, -28, 9, 6, shade(pal.cape, 30));
  px(ctx, 9, -22, 6, 9, pal.secondary);
  px(ctx, -5, -38, 3, 3, '#f4f0ff');
  px(ctx, 2, -38, 3, 3, '#f4f0ff');
  px(ctx, -4, -37, 2, 2, pal.glow);
  px(ctx, 3, -37, 2, 2, pal.glow);
  if (slash) {
    px(ctx, 10, -30, 16, 3, '#f4f7ff');
    px(ctx, 8, -20, 16, 3, pal.glow);
    px(ctx, 24, -34, 4, 8, pal.accent);
    px(ctx, 22, -24, 4, 8, pal.accent);
    px(ctx, 26, -32, 3, 3, '#ffffff');
  } else {
    px(ctx, 10, -28, 3, 18, '#eef1f8');
    px(ctx, 16, -26, 3, 18, '#d7def0');
    px(ctx, 9, -12, 5, 3, pal.accent);
    px(ctx, 15, -10, 5, 3, pal.accent);
    px(ctx, 11, -30, 2, 4, pal.glow);
    px(ctx, 17, -28, 2, 4, pal.glow);
  }
  ctx.globalAlpha = 0.28;
  px(ctx, -24, -30, 10, 24, pal.glow);
  ctx.globalAlpha = 1;
}

const DRAWERS = {
  knight: drawHornedKnight,
  paladin: drawEmberPaladin,
  lancer: drawFrostLancer,
  archer: drawStormArcher,
  rogue: drawShadowRogue,
  druid(ctx, pal, bob, slash, t) {
    const map = palMap(pal);
    const sway = Math.sin(t * 5) * 1.5;
    px(ctx, -18 + sway, -36, 10, 26, pal.cape);
    blit(ctx, DRUID_IDLE, map, -18, -52);
    px(ctx, 14, -46, 3, 32, pal.secondary);
    px(ctx, 10, -56, 12, 10, pal.glow);
    px(ctx, 12, -60, 8, 5, pal.accent);
    if (slash) px(ctx, 16, -34, 14, 4, pal.glow);
  },
  golem(ctx, pal, bob, slash, t) {
    const map = palMap(pal);
    blit(ctx, GOLEM_IDLE, map, -18, -52);
    px(ctx, slash ? 12 : 10, -28, 9, 12, pal.secondary);
    px(ctx, -19, -28, 9, 12, pal.secondary);
    px(ctx, slash ? 16 : 14, -24, 5, 5, pal.metal);
    px(ctx, -17, -24, 5, 5, pal.metal);
    if (Math.sin(t * 6) > 0) px(ctx, -2, -36, 4, 3, pal.accent);
  },
  monk(ctx, pal, bob, slash, t) {
    const map = palMap(pal);
    blit(ctx, MONK_IDLE, map, -18, -52);
    px(ctx, -16, -30, 6, 14, pal.cape);
    px(ctx, 12, -26, 12, 4, pal.skin);
    const bead = Math.sin(t * 8) * 2;
    px(ctx, 14, -20 + bead, 3, 3, pal.accent);
    if (slash) {
      px(ctx, 16, -32, 12, 8, pal.glow);
      px(ctx, 20, -22, 8, 6, pal.accent);
    }
  },
  mage(ctx, pal, bob, slash, t) {
    const map = palMap(pal);
    const sway = Math.sin(t * 6) * 2;
    px(ctx, -18 + sway, -36, 9, 28, pal.cape);
    blit(ctx, MAGE_IDLE, map, -18, -52);
    px(ctx, 14, -48, 3, 34, pal.metal);
    px(ctx, 10, -58, 12, 10, pal.glow);
    const drip = Math.sin(t * 7) * 2;
    px(ctx, 16, -40 + drip, 3, 6, pal.glow);
    if (slash) px(ctx, 16, -34, 10, 10, pal.glow);
  },
  reaper(ctx, pal, bob, slash, t) {
    const map = palMap(pal);
    const sway = Math.sin(t * 5) * 2;
    px(ctx, -18 + sway, -38, 10, 30, pal.cape);
    blit(ctx, REAPER_IDLE, map, -18, -52);
    px(ctx, 12, -48, 3, 36, pal.secondary);
    ctx.strokeStyle = pal.metal;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(14, -46, 11, -0.15, 1.65);
    ctx.stroke();
    if (slash) {
      ctx.strokeStyle = pal.glow;
      ctx.beginPath();
      ctx.arc(16, -30, 16, -0.9, 0.9);
      ctx.stroke();
    }
  },
  crystal(ctx, pal, bob, slash, t) {
    const map = palMap(pal);
    blit(ctx, CRYSTAL_IDLE, map, -18, -52);
    px(ctx, -22, -34, 10, 20, pal.secondary);
    px(ctx, -20, -30, 6, 10, pal.glow);
    if (slash) px(ctx, 14, -30, 16, 8, pal.glow);
  },
  venom(ctx, pal, bob, slash, t) {
    const map = palMap(pal);
    blit(ctx, VENOM_IDLE, map, -18, -52);
    px(ctx, 10, -28, 12, 3, pal.metal);
    const drip = Math.sin(t * 10) > 0 ? 2 : 0;
    px(ctx, 20, -26 + drip, 2, 4, pal.glow);
    if (slash) px(ctx, 16, -30, 12, 3, pal.accent);
  },
  cleric(ctx, pal, bob, slash, t) {
    const map = palMap(pal);
    const sway = Math.sin(t * 5) * 1.5;
    px(ctx, -18 + sway, -36, 9, 28, pal.cape);
    blit(ctx, CLERIC_IDLE, map, -18, -52);
    px(ctx, 14, -46, 3, 32, pal.metal);
    px(ctx, 10, -56, 12, 10, pal.glow);
    if (slash) px(ctx, 16, -34, 10, 10, pal.accent);
  },
  tinker(ctx, pal, bob, slash, t) {
    const map = palMap(pal);
    blit(ctx, TINKER_IDLE, map, -18, -52);
    px(ctx, -20, -32, 8, 14, pal.secondary);
    px(ctx, 12, -28, 12, 5, pal.metal);
    const gear = Math.floor(t * 8) % 2;
    px(ctx, -20, -20 + gear, 4, 4, pal.metal);
    if (slash) px(ctx, 16, -32, 10, 10, pal.accent);
  },
  dancer(ctx, pal, bob, slash, t) {
    const map = palMap(pal);
    const sway = Math.sin(t * 8) * 3;
    px(ctx, -18 + sway, -34, 8, 26, pal.cape);
    px(ctx, 10 - sway, -32, 8, 24, pal.glow);
    blit(ctx, DANCER_IDLE, map, -18, -52);
    px(ctx, 12, -30, 12, 10, pal.metal);
    if (slash) px(ctx, 16, -34, 14, 3, pal.glow);
  },
  magma(ctx, pal, bob, slash, t) {
    const map = palMap(pal);
    blit(ctx, MAGMA_IDLE, map, -18, -52);
    px(ctx, slash ? 11 : 9, -28, 10, 12, pal.primary);
    px(ctx, slash ? 16 : 14, -24, 6, 6, pal.glow);
    px(ctx, -19, -28, 10, 12, pal.secondary);
    if (Math.sin(t * 11) > 0) px(ctx, -2, -22, 4, 6, pal.accent);
  },
  bard(ctx, pal, bob, slash, t) {
    const map = palMap(pal);
    const sway = Math.sin(t * 6) * 2;
    px(ctx, -16 + sway, -34, 8, 22, pal.cape);
    blit(ctx, BARD_IDLE, map, -18, -52);
    px(ctx, 12, -32, 12, 12, pal.metal);
    const note = Math.sin(t * 9) * 3;
    px(ctx, 22, -38 + note, 3, 3, pal.accent);
    if (slash) px(ctx, 22, -34, 6, 6, pal.accent);
  },
  void(ctx, pal, bob, slash, t) {
    const map = palMap(pal);
    ctx.globalAlpha = 0.9;
    px(ctx, -14, -10 + Math.sin(t * 5) * 2, 28, 8, pal.secondary);
    blit(ctx, VOID_IDLE, map, -18, -52);
    px(ctx, 10, -30, 9, 9, pal.glow);
    ctx.globalAlpha = 1;
    if (slash) px(ctx, 18, -32, 8, 8, pal.glow);
  },
  alchemist(ctx, pal, bob, slash, t) {
    const map = palMap(pal);
    blit(ctx, ALCH_IDLE, map, -18, -52);
    px(ctx, -16, -28, 7, 12, pal.secondary);
    px(ctx, 10, -26, 7, 10, pal.glow);
    const bubble = Math.sin(t * 8) * 2;
    px(ctx, 16, -34 + bubble, 3, 3, pal.accent);
    if (slash) px(ctx, 16, -32, 8, 8, pal.accent);
  },
  king(ctx, pal, bob, slash, t) {
    const map = palMap(pal);
    const sway = Math.sin(t * 5) * 2;
    px(ctx, -18 + sway, -38, 10, 30, pal.cape);
    blit(ctx, KING_IDLE, map, -18, -52);
    if (slash) {
      px(ctx, 12, -32, 18, 4, pal.metal);
      px(ctx, 28, -36, 4, 10, pal.glow);
    } else {
      px(ctx, 12, -36, 4, 22, pal.metal);
      px(ctx, 10, -16, 8, 3, pal.accent);
    }
  }
};

const PREVIEW_SHIFT = {
  lancer: 26,
  archer: 18,
  golem: 10,
  magma: 8,
  crystal: 8,
  reaper: 10,
  paladin: 12,
  knight: 10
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
  drawSkinGear(ctx, skin, time, ch.model);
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
  g.addColorStop(0, '#243044');
  g.addColorStop(1, '#121826');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const tall = canvas.height >= 180;
  const ch = charById(charId);
  const shift = PREVIEW_SHIFT[ch.model] || 8;
  drawFighterModel(ctx, {
    x: canvas.width / 2 - (tall ? shift : Math.round(shift * 0.45)),
    y: canvas.height - (tall ? 34 : 18),
    facing: 1,
    charId,
    skinId,
    pose: 'idle',
    anim: time,
    slashT: 0,
    invuln: 0,
    stealth: 0,
    shield: 0
  }, time, tall ? 3.05 : 1.52);
}

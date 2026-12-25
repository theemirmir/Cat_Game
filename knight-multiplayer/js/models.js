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

function drawShadow(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 16, 4, 0, 0, Math.PI * 2);
  ctx.fill();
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

const DRAWERS = {
  knight(ctx, pal, bob, slash, t) {
    cape(ctx, pal, t, false);
    legs(ctx, pal, bob, false);
    torso(ctx, pal, 16, 16, -28);
    px(ctx, -10, -30, 4, 8, pal.metal);
    px(ctx, 6, -30, 4, 8, pal.metal);
    headHelm(ctx, pal, -42, true);
    px(ctx, -3, -46, 6, 3, pal.accent);
    px(ctx, 11, -20, 3, 10, pal.secondary);
    weaponSword(ctx, pal, slash);
    if (slash) {
      px(ctx, 18, -34, 16, 2, pal.glow);
      px(ctx, 22, -26, 14, 2, pal.accent);
    }
  },
  paladin(ctx, pal, bob, slash, t) {
    cape(ctx, pal, t, true);
    legs(ctx, pal, bob, true);
    torso(ctx, pal, 22, 18, -30);
    px(ctx, -18, -32, 8, 18, pal.metal);
    px(ctx, -20, -30, 12, 20, pal.secondary);
    px(ctx, -17, -24, 7, 9, pal.accent);
    px(ctx, -15, -22, 3, 5, pal.glow);
    headHelm(ctx, pal, -46, false);
    px(ctx, -5, -52, 10, 8, pal.glow);
    px(ctx, -2, -58, 4, 6, '#ffefb0');
    px(ctx, -8, -34, 16, 3, pal.accent);
    if (slash) {
      px(ctx, 12, -28, 18, 12, pal.metal);
      px(ctx, 26, -32, 6, 16, pal.glow);
    } else {
      px(ctx, 12, -38, 6, 22, pal.secondary);
      px(ctx, 7, -44, 16, 10, pal.metal);
      px(ctx, 11, -42, 8, 4, pal.glow);
    }
  },
  lancer(ctx, pal, bob, slash, t) {
    cape(ctx, pal, t, true);
    legs(ctx, pal, bob, false);
    torso(ctx, pal, 14, 18, -30);
    px(ctx, -8, -50, 16, 18, pal.metal);
    px(ctx, -6, -46, 12, 5, pal.glow);
    px(ctx, -12, -54, 5, 10, pal.accent);
    px(ctx, 7, -54, 5, 10, pal.accent);
    px(ctx, -2, -56, 4, 6, pal.glow);
    const reach = slash ? 38 : 28;
    px(ctx, 8, -29, reach, 3, pal.metal);
    px(ctx, 8 + reach, -33, 9, 11, pal.glow);
    px(ctx, 10 + reach, -31, 4, 7, '#ffffff');
    if (slash) px(ctx, 14, -26, reach - 4, 2, pal.accent);
  },
  archer(ctx, pal, bob, slash, t) {
    cape(ctx, pal, t, false);
    legs(ctx, pal, bob, false);
    torso(ctx, pal, 14, 15, -27);
    px(ctx, -10, -44, 20, 16, pal.secondary);
    px(ctx, -6, -38, 12, 6, pal.skin);
    px(ctx, -3, -36, 2, 2, pal.glow);
    px(ctx, 2, -36, 2, 2, pal.glow);
    px(ctx, -14, -32, 5, 18, pal.accent);
    px(ctx, -16, -28, 3, 8, pal.metal);
    ctx.strokeStyle = pal.metal;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(15, -26, 13, -1.25, 1.25);
    ctx.stroke();
    ctx.strokeStyle = pal.glow;
    ctx.beginPath();
    ctx.moveTo(15, -39);
    ctx.lineTo(15, -13);
    ctx.stroke();
    if (slash) {
      px(ctx, 16, -27, 18, 2, pal.glow);
      px(ctx, 32, -29, 4, 6, pal.accent);
    }
  },
  rogue(ctx, pal, bob, slash, t) {
    const sway = Math.sin(t * 7) * 2;
    px(ctx, -16 + sway, -30, 10, 18, pal.cape);
    legs(ctx, pal, bob, false);
    px(ctx, -7, -26, 14, 14, pal.primary);
    px(ctx, -11, -42, 22, 16, pal.secondary);
    px(ctx, -7, -37, 14, 6, '#0c0e14');
    px(ctx, -3, -35, 2, 2, pal.glow);
    px(ctx, 2, -35, 2, 2, pal.glow);
    px(ctx, -13, -24, 8, 5, pal.cape);
    px(ctx, 8, -18, 4, 8, pal.secondary);
    if (slash) {
      px(ctx, 8, -26, 16, 3, pal.metal);
      px(ctx, 6, -18, 16, 3, pal.glow);
    } else {
      px(ctx, 8, -24, 3, 14, pal.metal);
      px(ctx, 13, -22, 3, 14, pal.metal);
      px(ctx, 7, -12, 5, 2, pal.accent);
      px(ctx, 12, -10, 5, 2, pal.accent);
    }
  },
  druid(ctx, pal, bob, slash, t) {
    cape(ctx, pal, t, true);
    legs(ctx, pal, bob, false);
    torso(ctx, pal, 16, 16, -28);
    px(ctx, -9, -28, 18, 4, pal.accent);
    px(ctx, -8, -42, 16, 13, pal.skin);
    px(ctx, -13, -50, 6, 12, pal.accent);
    px(ctx, 7, -50, 6, 12, pal.accent);
    px(ctx, -11, -46, 4, 4, pal.glow);
    px(ctx, 8, -46, 4, 4, pal.glow);
    px(ctx, -4, -38, 2, 2, '#203018');
    px(ctx, 3, -38, 2, 2, '#203018');
    px(ctx, 10, -42, 3, 30, pal.secondary);
    px(ctx, 5, -48, 14, 8, pal.glow);
    px(ctx, 8, -52, 8, 5, pal.accent);
    if (slash) px(ctx, 16, -30, 14, 4, pal.glow);
  },
  golem(ctx, pal, bob, slash) {
    px(ctx, -16, -16, 12, 16, pal.secondary);
    px(ctx, 4, -16, 12, 16, pal.secondary);
    px(ctx, -18, -38, 36, 26, pal.primary);
    px(ctx, -14, -34, 28, 8, pal.metal);
    px(ctx, -4, -30, 8, 8, pal.accent);
    px(ctx, -12, -54, 24, 16, pal.metal);
    px(ctx, -7, -48, 5, 5, pal.glow);
    px(ctx, 3, -48, 5, 5, pal.glow);
    px(ctx, -8, -58, 16, 5, pal.secondary);
    px(ctx, slash ? 18 : 16, -32, 14, 14, pal.secondary);
    px(ctx, -32, -32, 14, 14, pal.secondary);
    px(ctx, slash ? 28 : 26, -28, 6, 6, pal.metal);
  },
  monk(ctx, pal, bob, slash) {
    legs(ctx, pal, bob, false);
    px(ctx, -8, -28, 16, 16, pal.primary);
    px(ctx, -10, -18, 20, 4, pal.accent);
    px(ctx, -7, -42, 14, 13, pal.skin);
    px(ctx, -9, -46, 18, 5, pal.secondary);
    px(ctx, -4, -38, 2, 2, '#201810');
    px(ctx, 2, -38, 2, 2, '#201810');
    px(ctx, -10, -30, 20, 3, pal.accent);
    px(ctx, 10, -24, 12, 4, pal.skin);
    px(ctx, -16, -26, 6, 10, pal.cape);
    if (slash) {
      px(ctx, 16, -30, 12, 8, pal.glow);
      px(ctx, 20, -22, 8, 6, pal.accent);
    }
  },
  mage(ctx, pal, bob, slash, t) {
    cape(ctx, pal, t, true);
    legs(ctx, pal, bob, false);
    px(ctx, -10, -32, 20, 22, pal.primary);
    px(ctx, -8, -28, 16, 4, pal.glow);
    px(ctx, -8, -44, 16, 13, pal.skin);
    px(ctx, -12, -50, 24, 8, pal.secondary);
    px(ctx, -4, -54, 8, 5, pal.glow);
    px(ctx, 10, -44, 3, 32, pal.metal);
    px(ctx, 5, -52, 14, 10, pal.glow);
    px(ctx, 8, -50, 8, 4, '#ffffff');
    if (slash) px(ctx, 16, -30, 10, 10, pal.glow);
  },
  reaper(ctx, pal, bob, slash, t) {
    cape(ctx, pal, t, true);
    legs(ctx, pal, bob, false);
    px(ctx, -9, -32, 18, 20, pal.primary);
    px(ctx, -10, -48, 20, 17, pal.metal);
    px(ctx, -12, -52, 24, 6, pal.secondary);
    px(ctx, -5, -42, 3, 4, '#201018');
    px(ctx, 2, -42, 3, 4, '#201018');
    px(ctx, -2, -36, 4, 2, pal.glow);
    px(ctx, 10, -50, 3, 38, pal.secondary);
    ctx.strokeStyle = pal.metal;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(12, -48, 14, -0.2, 1.7);
    ctx.stroke();
    if (slash) {
      ctx.strokeStyle = pal.glow;
      ctx.beginPath();
      ctx.arc(16, -30, 18, -0.8, 0.8);
      ctx.stroke();
    }
  },
  crystal(ctx, pal, bob, slash) {
    legs(ctx, pal, bob, true);
    px(ctx, -13, -34, 26, 22, pal.primary);
    px(ctx, -8, -30, 16, 6, pal.glow);
    px(ctx, -10, -50, 20, 16, pal.metal);
    px(ctx, -5, -56, 10, 8, pal.glow);
    px(ctx, -2, -60, 4, 5, '#ffffff');
    px(ctx, -22, -32, 10, 20, pal.secondary);
    px(ctx, -20, -28, 6, 8, pal.glow);
    if (slash) px(ctx, 12, -30, 18, 7, pal.glow);
  },
  venom(ctx, pal, bob, slash) {
    legs(ctx, pal, bob, false);
    px(ctx, -8, -28, 16, 16, pal.primary);
    px(ctx, -10, -42, 20, 15, pal.secondary);
    px(ctx, -7, -37, 14, 5, pal.glow);
    px(ctx, -12, -30, 5, 12, pal.cape);
    px(ctx, 10, -24, 14, 3, pal.metal);
    px(ctx, 8, -34, 4, 10, pal.accent);
    if (slash) {
      px(ctx, 18, -26, 12, 2, pal.accent);
      px(ctx, 22, -22, 8, 2, pal.glow);
    }
  },
  cleric(ctx, pal, bob, slash, t) {
    cape(ctx, pal, t, true);
    legs(ctx, pal, bob, false);
    px(ctx, -10, -32, 20, 22, pal.primary);
    px(ctx, -8, -26, 16, 3, pal.accent);
    px(ctx, -8, -44, 16, 13, pal.skin);
    px(ctx, -11, -50, 22, 5, pal.accent);
    px(ctx, -2, -58, 4, 8, pal.glow);
    px(ctx, -6, -54, 12, 3, pal.glow);
    px(ctx, 10, -42, 3, 28, pal.metal);
    px(ctx, 5, -50, 14, 10, pal.glow);
    if (slash) px(ctx, 16, -32, 10, 10, pal.accent);
  },
  tinker(ctx, pal, bob, slash) {
    legs(ctx, pal, bob, false);
    torso(ctx, pal, 16, 16, -28);
    px(ctx, -8, -42, 16, 13, pal.skin);
    px(ctx, -11, -41, 22, 6, pal.metal);
    px(ctx, -6, -38, 4, 3, pal.glow);
    px(ctx, 3, -38, 4, 3, pal.glow);
    px(ctx, -18, -30, 8, 14, pal.secondary);
    px(ctx, -16, -26, 4, 4, pal.accent);
    px(ctx, 10, -26, 14, 5, pal.metal);
    px(ctx, 20, -30, 4, 10, pal.secondary);
    if (slash) px(ctx, 18, -30, 10, 10, pal.accent);
  },
  dancer(ctx, pal, bob, slash, t) {
    const sway = Math.sin(t * 8) * 3;
    px(ctx, -16 + sway, -32, 7, 24, pal.cape);
    px(ctx, 9 - sway, -30, 7, 22, pal.glow);
    legs(ctx, pal, bob, false);
    px(ctx, -7, -28, 14, 16, pal.primary);
    px(ctx, -8, -20, 16, 6, pal.accent);
    px(ctx, -7, -42, 14, 13, pal.skin);
    px(ctx, -11, -46, 22, 5, pal.accent);
    px(ctx, 4, -48, 8, 4, pal.glow);
    px(ctx, 10, -28, 12, 10, pal.metal);
    if (slash) px(ctx, 16, -32, 14, 3, pal.glow);
  },
  magma(ctx, pal, bob, slash) {
    px(ctx, -13, -16, 10, 16, pal.secondary);
    px(ctx, 3, -16, 10, 16, pal.secondary);
    px(ctx, -16, -36, 32, 24, pal.primary);
    px(ctx, -7, -30, 5, 12, pal.glow);
    px(ctx, 4, -26, 4, 10, pal.accent);
    px(ctx, -11, -50, 22, 16, pal.secondary);
    px(ctx, -6, -46, 4, 4, pal.glow);
    px(ctx, 3, -46, 4, 4, pal.glow);
    px(ctx, -4, -56, 8, 7, pal.glow);
    px(ctx, slash ? 16 : 14, -32, 14, 14, pal.primary);
    px(ctx, slash ? 26 : 24, -28, 6, 6, pal.glow);
  },
  bard(ctx, pal, bob, slash, t) {
    cape(ctx, pal, t, false);
    legs(ctx, pal, bob, false);
    torso(ctx, pal, 15, 16, -28);
    px(ctx, -8, -42, 16, 13, pal.skin);
    px(ctx, -13, -48, 26, 7, pal.secondary);
    px(ctx, 8, -54, 4, 10, pal.accent);
    px(ctx, -4, -38, 2, 2, '#201018');
    px(ctx, 3, -38, 2, 2, '#201018');
    px(ctx, 10, -30, 14, 12, pal.metal);
    px(ctx, 13, -27, 8, 6, pal.glow);
    px(ctx, 16, -34, 2, 8, pal.accent);
    if (slash) px(ctx, 22, -34, 5, 5, pal.accent);
  },
  void(ctx, pal, bob, slash, t) {
    ctx.globalAlpha = 0.9;
    px(ctx, -12, -10 + Math.sin(t * 5) * 2, 24, 8, pal.secondary);
    cape(ctx, pal, t, true);
    px(ctx, -9, -32, 18, 20, pal.primary);
    px(ctx, -10, -48, 20, 16, pal.secondary);
    px(ctx, -5, -43, 3, 3, pal.glow);
    px(ctx, 2, -43, 3, 3, pal.glow);
    px(ctx, -3, -54, 6, 6, pal.glow);
    px(ctx, 12, -32, 10, 10, pal.glow);
    px(ctx, 16, -28, 4, 4, pal.accent);
    ctx.globalAlpha = 1;
  },
  alchemist(ctx, pal, bob, slash) {
    legs(ctx, pal, bob, false);
    torso(ctx, pal, 16, 16, -28);
    px(ctx, -8, -42, 16, 13, pal.skin);
    px(ctx, -11, -48, 7, 6, pal.accent);
    px(ctx, 4, -48, 7, 6, pal.glow);
    px(ctx, -4, -36, 2, 2, '#201018');
    px(ctx, 3, -36, 2, 2, '#201018');
    px(ctx, -18, -26, 7, 12, pal.secondary);
    px(ctx, -16, -22, 3, 4, pal.glow);
    px(ctx, 10, -24, 7, 10, pal.glow);
    px(ctx, 12, -28, 3, 4, pal.accent);
    if (slash) px(ctx, 16, -32, 8, 8, pal.accent);
  },
  king(ctx, pal, bob, slash, t) {
    cape(ctx, pal, t, true);
    legs(ctx, pal, bob, true);
    torso(ctx, pal, 18, 17, -29);
    px(ctx, -11, -32, 22, 4, pal.accent);
    headHelm(ctx, pal, -44, false);
    px(ctx, -9, -50, 18, 5, pal.accent);
    px(ctx, -9, -55, 3, 6, pal.accent);
    px(ctx, -1, -58, 3, 8, pal.glow);
    px(ctx, 6, -55, 3, 6, pal.accent);
    px(ctx, -14, -24, 5, 12, pal.metal);
    weaponSword(ctx, pal, slash);
  }
};

function drawFighterModel(ctx, fighter, time, scale) {
  const ch = charById(fighter.charId);
  const skin = skinById(fighter.charId, fighter.skinId);
  const pal = skin.pal;
  const bob = fighter.pose === 'run' ? Math.sin(fighter.anim * 14) * 2 : Math.sin(time * 3) * 0.6;
  const slash = fighter.pose === 'slash' || fighter.pose === 'skill' || fighter.slashT > 0;
  const s = scale || 1.45;
  ctx.save();
  ctx.translate(fighter.x, fighter.y);
  ctx.scale(fighter.facing * s, s);
  if (fighter.invuln > 0 && Math.floor(time * 20) % 2 === 0) ctx.globalAlpha = 0.45;
  if (fighter.stealth > 0) ctx.globalAlpha = 0.35;
  drawShadow(ctx);
  drawFx(ctx, skin, time, fighter.pose);
  const drawer = DRAWERS[ch.model] || DRAWERS.knight;
  drawer(ctx, pal, bob, slash, time);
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
    x: canvas.width / 2,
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
  }, time, tall ? 2.5 : 1.55);
}

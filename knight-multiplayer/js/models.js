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
    px(ctx, -15, -25, 30, 3, pal.accent);
    px(ctx, -6, -13, 12, 3, pal.metal);
    px(ctx, -17, -40, 7, 8, pal.accent);
    px(ctx, 10, -40, 7, 8, pal.accent);
    px(ctx, -4, -21, 8, 3, pal.glow);
  }
  if (skin.fx === 'smoke') {
    px(ctx, -20, -58, 13, 8, shade(pal.secondary, -4));
    px(ctx, 8, -56, 11, 7, pal.secondary);
    px(ctx, -22, -36, 10, 20, shade(pal.cape || pal.secondary, -10));
    px(ctx, 12, -30, 9, 14, shade(pal.secondary, 8));
  }
  if (skin.fx === 'aurora') {
    const wave = Math.sin(t * 5) * 2;
    px(ctx, -22, -50 + wave, 7, 16, pal.glow);
    px(ctx, 15, -48 - wave, 7, 16, pal.accent);
    px(ctx, -11, -60, 22, 2, pal.glow);
    px(ctx, -7, -64, 14, 2, pal.accent);
  }
  if (skin.fx === 'crown' || key === 'mythic' || key === 'triumph') {
    px(ctx, -16, -27, 32, 3, pal.accent);
    px(ctx, 13, -64, 3, 13, pal.glow);
    px(ctx, -16, -64, 3, 11, pal.accent);
    px(ctx, -9, -80, 18, 4, pal.accent);
    px(ctx, -11, -84, 3, 6, pal.accent);
    px(ctx, -1, -86, 3, 8, pal.glow);
    px(ctx, 8, -84, 3, 6, pal.accent);
  }
  if (model === 'knight') {
    if (key === 'banner') {
      px(ctx, -28, -58, 5, 26, pal.glow);
      px(ctx, -26, -56, 16, 10, pal.accent);
      px(ctx, -24, -54, 9, 5, pal.glow);
    }
    if (key === 'night') px(ctx, -24, -52, 12, 22, pal.secondary);
    if (key === 'gilded') px(ctx, -26, -38, 9, 18, pal.accent);
    if (key === 'triumph') px(ctx, 18, -52, 4, 30, pal.glow);
  }
  if (model === 'paladin') {
    if (key === 'mythic' || key === 'dawn') {
      px(ctx, -7, -80, 14, 6, pal.glow);
      px(ctx, -2, -86, 4, 8, '#fff6d0');
    }
    if (key === 'cinder') px(ctx, -30, -42, 13, 24, pal.secondary);
    if (key === 'gilded') px(ctx, -28, -40, 11, 20, pal.accent);
  }
  if (model === 'lancer') {
    px(ctx, 10, -42, 18, 3, pal.glow);
    px(ctx, -20, -70, 4, 12, pal.accent);
    px(ctx, 16, -70, 4, 12, pal.accent);
    if (key === 'gilded') px(ctx, -22, -38, 9, 18, pal.accent);
    if (key === 'night') px(ctx, -24, -52, 11, 20, pal.secondary);
    if (key === 'aurora') {
      px(ctx, -18, -76, 7, 14, pal.glow);
      px(ctx, 13, -76, 7, 14, pal.accent);
    }
    if (key === 'mythic') {
      px(ctx, -9, -80, 18, 4, pal.accent);
      px(ctx, 30, -50, 9, 9, pal.glow);
    }
  }
  if (model === 'archer') {
    if (key === 'mythic' || key === 'storm') {
      px(ctx, -18, -64, 6, 12, pal.accent);
      px(ctx, 13, -62, 6, 9, pal.glow);
    }
    if (key === 'night') px(ctx, -24, -46, 11, 20, pal.secondary);
    if (key === 'gilded') px(ctx, -20, -42, 7, 18, pal.accent);
  }
  if (model === 'rogue') {
    if (key === 'obsidian' || key === 'mythic') {
      px(ctx, -9, -50, 18, 4, pal.glow);
      px(ctx, 13, -32, 9, 3, '#f4f7ff');
    }
    if (key === 'violet') px(ctx, -26, -40, 11, 24, pal.glow);
    if (key === 'gilded') {
      px(ctx, 13, -36, 5, 22, pal.accent);
      px(ctx, 20, -34, 5, 22, pal.metal);
    }
  }
  if (model === 'druid') {
    if (key === 'mythic') {
      px(ctx, -9, -82, 18, 4, pal.accent);
      px(ctx, -22, -88, 6, 8, pal.glow);
      px(ctx, 16, -88, 6, 8, pal.glow);
    }
    if (key === 'bloom') {
      px(ctx, -20, -32, 7, 7, pal.glow);
      px(ctx, 16, -28, 6, 6, pal.accent);
      px(ctx, -8, -78, 16, 4, pal.glow);
    }
    if (key === 'gilded') px(ctx, 13, -72, 12, 9, pal.accent);
    if (key === 'moss') px(ctx, -24, -40, 10, 18, pal.secondary);
  }
  if (model === 'golem') {
    if (key === 'mythic') {
      px(ctx, -7, -52, 14, 7, pal.accent);
      px(ctx, -10, -76, 20, 5, pal.accent);
    }
    if (key === 'cobalt') px(ctx, -5, -38, 10, 7, pal.glow);
    if (key === 'gilded') px(ctx, -20, -50, 40, 4, pal.accent);
    if (key === 'rust') px(ctx, -28, -36, 8, 14, pal.secondary);
  }
  if (model === 'monk') {
    if (key === 'mythic') {
      px(ctx, -7, -70, 14, 4, pal.accent);
      px(ctx, -4, -76, 8, 6, pal.glow);
    }
    if (key === 'cloud') px(ctx, 16, -34, 12, 9, pal.glow);
    if (key === 'gilded') px(ctx, -9, -34, 18, 3, pal.accent);
    if (key === 'night') px(ctx, 14, -42, 10, 22, pal.secondary);
  }
  if (model === 'mage') {
    if (key === 'mythic') {
      px(ctx, -5, -90, 10, 7, pal.accent);
      px(ctx, -8, -84, 16, 3, pal.glow);
    }
    if (key === 'pearl') px(ctx, 13, -78, 13, 11, '#ffffff');
    if (key === 'gilded') px(ctx, 15, -62, 4, 24, pal.accent);
    if (key === 'abyss') px(ctx, -24, -40, 10, 20, pal.secondary);
  }
  if (model === 'reaper') {
    if (key === 'mythic') {
      px(ctx, -9, -80, 18, 4, pal.accent);
      px(ctx, 28, -78, 8, 6, pal.glow);
    }
    if (key === 'wisp') px(ctx, 26, -70, 8, 8, pal.glow);
    if (key === 'gilded') px(ctx, 15, -62, 4, 24, pal.accent);
    if (key === 'night') px(ctx, -28, -44, 12, 24, pal.secondary);
  }
  if (model === 'crystal') {
    if (key === 'mythic') {
      px(ctx, -5, -84, 10, 7, pal.accent);
      px(ctx, -8, -78, 16, 3, pal.glow);
    }
    if (key === 'prism') px(ctx, -26, -40, 10, 16, pal.glow);
    if (key === 'gilded') px(ctx, -28, -44, 12, 20, pal.accent);
    if (key === 'obsidian') px(ctx, 14, -36, 10, 18, pal.secondary);
  }
  if (model === 'venom') {
    if (key === 'mythic') {
      px(ctx, -7, -82, 14, 4, pal.accent);
      px(ctx, -18, -86, 5, 8, pal.glow);
      px(ctx, 13, -86, 5, 8, pal.glow);
    }
    if (key === 'bloom') px(ctx, 28, -32, 6, 8, pal.glow);
    if (key === 'gilded') px(ctx, 13, -36, 18, 3, pal.accent);
    if (key === 'night') px(ctx, -24, -38, 10, 18, pal.secondary);
  }
  if (model === 'cleric') {
    if (key === 'mythic') {
      px(ctx, -9, -90, 18, 5, pal.accent);
      px(ctx, -4, -96, 8, 6, pal.glow);
    }
    if (key === 'dawn') px(ctx, 11, -76, 13, 11, pal.glow);
    if (key === 'gilded') px(ctx, -7, -36, 14, 4, pal.accent);
    if (key === 'dusk') px(ctx, -24, -42, 10, 20, pal.secondary);
  }
  if (model === 'tinker') {
    if (key === 'mythic') {
      px(ctx, -7, -78, 14, 4, pal.accent);
      px(ctx, -4, -84, 8, 6, pal.glow);
    }
    if (key === 'neon') px(ctx, -10, -56, 8, 7, pal.glow);
    if (key === 'gilded') px(ctx, 13, -36, 18, 4, pal.accent);
    if (key === 'oil') px(ctx, -32, -34, 10, 16, pal.secondary);
  }
  if (model === 'dancer') {
    if (key === 'mythic') {
      px(ctx, -7, -78, 14, 4, pal.accent);
      px(ctx, -28, -48, 8, 20, pal.glow);
      px(ctx, 20, -46, 8, 18, pal.accent);
    }
    if (key === 'breeze') px(ctx, 16, -42, 13, 11, pal.glow);
    if (key === 'gilded') px(ctx, 13, -38, 16, 4, pal.accent);
    if (key === 'night') px(ctx, -26, -36, 10, 22, pal.secondary);
  }
  if (model === 'magma') {
    if (key === 'mythic') {
      px(ctx, -7, -84, 14, 5, pal.accent);
      px(ctx, -4, -90, 8, 6, pal.glow);
    }
    if (key === 'flare') px(ctx, -5, -38, 10, 7, pal.glow);
    if (key === 'gilded') px(ctx, 20, -30, 10, 10, pal.accent);
    if (key === 'obsidian') px(ctx, -30, -40, 10, 16, pal.secondary);
  }
  if (model === 'bard') {
    if (key === 'mythic') {
      px(ctx, -7, -80, 14, 4, pal.accent);
      px(ctx, 30, -52, 8, 8, pal.glow);
    }
    if (key === 'encore') px(ctx, 30, -48, 7, 7, pal.glow);
    if (key === 'gilded') px(ctx, 13, -40, 18, 4, pal.accent);
    if (key === 'night') px(ctx, -24, -40, 10, 20, pal.secondary);
  }
  if (model === 'void') {
    if (key === 'mythic') {
      px(ctx, -7, -86, 14, 4, pal.accent);
      px(ctx, 22, -48, 12, 12, pal.glow);
    }
    if (key === 'rift') px(ctx, 18, -40, 12, 12, pal.glow);
    if (key === 'gilded') px(ctx, -7, -36, 14, 4, pal.accent);
    if (key === 'night') px(ctx, -24, -38, 10, 20, pal.secondary);
  }
  if (model === 'alchemist') {
    if (key === 'mythic') {
      px(ctx, -7, -80, 14, 4, pal.accent);
      px(ctx, -18, -76, 6, 8, pal.glow);
      px(ctx, 12, -78, 6, 8, pal.accent);
    }
    if (key === 'petal') px(ctx, 22, -44, 7, 7, pal.glow);
    if (key === 'gilded') px(ctx, 13, -34, 10, 12, pal.accent);
    if (key === 'night') px(ctx, -26, -36, 10, 18, pal.secondary);
  }
  if (model === 'king') {
    if (key === 'mythic') {
      px(ctx, -12, -94, 24, 4, pal.accent);
      px(ctx, -4, -100, 8, 6, pal.glow);
    }
    if (key === 'exile') px(ctx, -26, -50, 12, 24, pal.secondary);
    if (key === 'gilded') px(ctx, 16, -48, 5, 26, pal.accent);
    if (key === 'aurora') px(ctx, -20, -70, 8, 12, pal.glow);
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
  cape(ctx, pal, t, -26, -46, 14, 34);
  px(ctx, -24, -48, 8, 6, shade(pal.cape, 18));
  legs(ctx, pal, bob, false, 18);
  px(ctx, -11, -22, 9, 7, pal.metal);
  px(ctx, 3, -22, 9, 7, pal.metal);
  px(ctx, -10, -18, 7, 3, shade(pal.metal, -20));
  px(ctx, 4, -18, 7, 3, shade(pal.metal, -20));
  torso(ctx, pal, -40, 24, 24);
  px(ctx, -10, -36, 20, 4, pal.accent);
  px(ctx, -6, -31, 12, 10, pal.metal);
  px(ctx, -3, -28, 6, 5, pal.glow);
  px(ctx, -2, -27, 4, 3, '#ffffff');
  arms(ctx, pal, -38, slash ? 6 : 0);
  px(ctx, -22, -44, 9, 12, pal.metal);
  px(ctx, 13, -44, 9, 12, pal.metal);
  px(ctx, -20, -42, 6, 4, pal.accent);
  px(ctx, 14, -42, 6, 4, pal.accent);
  px(ctx, -21, -46, 4, 4, pal.glow);
  px(ctx, 17, -46, 4, 4, pal.glow);
  face(ctx, pal, -54);
  px(ctx, -12, -60, 24, 13, pal.metal);
  px(ctx, -10, -54, 20, 5, '#152033');
  px(ctx, -8, -53, 6, 2, pal.glow);
  px(ctx, 2, -53, 6, 2, pal.glow);
  px(ctx, -18, -66, 7, 16, pal.accent);
  px(ctx, 11, -66, 7, 16, pal.accent);
  px(ctx, -24, -72, 8, 8, pal.accent);
  px(ctx, 16, -72, 8, 8, pal.accent);
  px(ctx, -28, -76, 6, 6, shade(pal.accent, 20));
  px(ctx, 22, -76, 6, 6, shade(pal.accent, 20));
  px(ctx, -5, -66, 10, 6, pal.accent);
  px(ctx, -2, -72, 4, 7, pal.glow);
  px(ctx, -1, -76, 2, 5, '#ffffff');
  px(ctx, -28, -40, 13, 24, pal.secondary);
  px(ctx, -26, -38, 9, 20, pal.metal);
  px(ctx, -24, -32, 6, 10, pal.accent);
  px(ctx, -23, -30, 4, 6, pal.glow);
  px(ctx, -22, -28, 2, 2, '#ffffff');
  if (slash) {
    px(ctx, 12, -38, 32, 5, pal.metal);
    px(ctx, 42, -42, 6, 14, pal.glow);
    px(ctx, 16, -42, 24, 2, pal.glow);
    px(ctx, 20, -32, 20, 2, pal.accent);
    px(ctx, 38, -36, 10, 3, '#ffffff');
    px(ctx, 46, -40, 4, 8, pal.accent);
  } else {
    px(ctx, 16, -50, 5, 34, pal.metal);
    px(ctx, 14, -18, 9, 4, pal.accent);
    px(ctx, 17, -54, 3, 6, pal.glow);
    px(ctx, 15, -36, 7, 2, shade(pal.metal, -18));
    px(ctx, 15, -28, 7, 2, shade(pal.metal, 12));
  }
}

function drawEmberPaladin(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t * 0.9, -28, -48, 15, 38);
  legs(ctx, pal, bob, true, 19);
  px(ctx, -13, -23, 10, 8, pal.metal);
  px(ctx, 4, -23, 10, 8, pal.metal);
  torso(ctx, pal, -42, 28, 26);
  px(ctx, -12, -38, 24, 5, pal.accent);
  px(ctx, -8, -32, 16, 10, pal.metal);
  px(ctx, -4, -30, 8, 6, pal.glow);
  px(ctx, -2, -28, 4, 3, '#fff1c2');
  arms(ctx, pal, -40, slash ? 7 : 0);
  px(ctx, -24, -46, 11, 13, pal.metal);
  px(ctx, 13, -46, 11, 13, pal.metal);
  px(ctx, -22, -44, 7, 5, pal.glow);
  px(ctx, 15, -44, 7, 5, pal.glow);
  face(ctx, pal, -56);
  px(ctx, -13, -62, 26, 14, pal.metal);
  px(ctx, -10, -56, 20, 5, '#2a1810');
  px(ctx, -8, -55, 6, 2, pal.glow);
  px(ctx, 2, -55, 6, 2, pal.glow);
  px(ctx, -10, -70, 20, 9, pal.glow);
  px(ctx, -4, -78, 8, 10, '#ffefb0');
  px(ctx, -1, -84, 3, 7, '#ffffff');
  px(ctx, -6, -74, 3, 5, pal.accent);
  px(ctx, 4, -74, 3, 5, pal.accent);
  px(ctx, -32, -44, 17, 30, pal.secondary);
  px(ctx, -30, -42, 13, 26, pal.metal);
  px(ctx, -27, -36, 8, 14, pal.accent);
  px(ctx, -26, -34, 6, 10, pal.glow);
  px(ctx, -24, -30, 3, 4, '#fff1c2');
  for (let i = 0; i < 7; i++) {
    const fy = -20 - ((t * 22 + i * 7) % 34);
    px(ctx, -16 + i * 5, fy, 2, 6, i % 2 ? pal.glow : pal.accent);
  }
  if (slash) {
    px(ctx, 14, -40, 20, 18, pal.metal);
    px(ctx, 32, -46, 13, 26, pal.glow);
    px(ctx, 34, -42, 9, 18, '#fff1c2');
    px(ctx, 30, -50, 7, 7, pal.accent);
    px(ctx, 40, -36, 6, 8, '#ffffff');
  } else {
    px(ctx, 16, -52, 6, 34, pal.secondary);
    px(ctx, 8, -60, 24, 18, pal.metal);
    px(ctx, 12, -58, 16, 8, pal.glow);
    px(ctx, 16, -56, 6, 6, '#fff1c2');
    px(ctx, 18, -66, 5, 8, pal.accent);
    px(ctx, 20, -70, 3, 5, '#ffffff');
  }
}

function drawFrostLancer(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -24, -48, 13, 36);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -40, 20, 24);
  px(ctx, -9, -36, 18, 4, pal.accent);
  px(ctx, -11, -44, 22, 6, '#e8f7ff');
  px(ctx, -8, -42, 16, 2, pal.glow);
  arms(ctx, pal, -38, slash ? 8 : 2);
  px(ctx, -18, -43, 8, 10, pal.metal);
  px(ctx, 10, -43, 8, 10, pal.metal);
  px(ctx, -17, -41, 5, 4, pal.glow);
  px(ctx, 12, -41, 5, 4, pal.glow);
  face(ctx, pal, -54);
  px(ctx, -12, -60, 24, 13, pal.metal);
  px(ctx, -9, -54, 18, 4, '#163044');
  px(ctx, -7, -53, 5, 2, pal.glow);
  px(ctx, 2, -53, 5, 2, pal.glow);
  px(ctx, -20, -72, 7, 20, pal.accent);
  px(ctx, 13, -72, 7, 20, pal.accent);
  px(ctx, -24, -78, 5, 8, pal.glow);
  px(ctx, 19, -78, 5, 8, pal.glow);
  px(ctx, -3, -74, 6, 14, pal.glow);
  px(ctx, -1, -80, 3, 8, '#ffffff');
  px(ctx, -24, -38, 10, 20, pal.secondary);
  px(ctx, -22, -36, 7, 16, pal.metal);
  const reach = slash ? 26 : 22;
  px(ctx, 8, -38, 8, 8, pal.skin);
  px(ctx, 14, -37, reach, 6, pal.metal);
  px(ctx, 14, -35, reach, 2, shade(pal.metal, -24));
  px(ctx, 14 + reach, -44, 12, 22, pal.glow);
  px(ctx, 16 + reach, -40, 8, 14, '#ffffff');
  px(ctx, 13 + reach, -50, 4, 8, pal.accent);
  px(ctx, 21 + reach, -50, 4, 8, pal.accent);
  px(ctx, 17 + reach, -54, 4, 7, '#ffffff');
  px(ctx, 18 + reach, -36, 4, 4, pal.accent);
  if (slash) {
    px(ctx, 16, -30, reach - 2, 2, pal.accent);
    ctx.globalAlpha = 0.42;
    px(ctx, 14, -40, reach + 4, 14, pal.glow);
    ctx.globalAlpha = 1;
  }
  for (let i = 0; i < 7; i++) {
    px(ctx, -26 + i * 3, -28 - ((t * 12 + i * 6) % 24), 2, 2, pal.glow);
  }
}

function drawStormArcher(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t * 1.1, -24, -44, 13, 30);
  legs(ctx, pal, bob, false, 17);
  torso(ctx, pal, -38, 19, 22);
  px(ctx, -9, -34, 18, 3, pal.accent);
  arms(ctx, pal, -36, slash ? 6 : 0);
  face(ctx, pal, -52);
  px(ctx, -13, -60, 26, 12, pal.secondary);
  px(ctx, -11, -56, 22, 5, pal.primary);
  px(ctx, -18, -64, 10, 7, pal.accent);
  px(ctx, 9, -64, 9, 6, pal.glow);
  px(ctx, -5, -68, 10, 6, pal.accent);
  px(ctx, -2, -72, 4, 5, pal.glow);
  px(ctx, -22, -44, 8, 26, pal.accent);
  px(ctx, -24, -40, 4, 16, pal.metal);
  px(ctx, -20, -34, 4, 16, pal.secondary);
  px(ctx, -21, -30, 3, 10, pal.glow);
  px(ctx, -23, -46, 3, 8, pal.metal);
  ctx.strokeStyle = pal.metal;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(16, -32, 18, -1.45, 1.45);
  ctx.stroke();
  ctx.strokeStyle = pal.glow;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(16, -50);
  ctx.lineTo(slash ? 32 : 16, -32);
  ctx.lineTo(16, -14);
  ctx.stroke();
  px(ctx, 12, -36, 8, 9, pal.skin);
  px(ctx, 14, -34, 4, 4, pal.accent);
  px(ctx, 28, -36, 4, 8, pal.glow);
  if (slash) {
    px(ctx, 22, -34, 28, 3, pal.glow);
    px(ctx, 48, -38, 7, 10, pal.accent);
    px(ctx, 28, -40, 3, 2, '#ffe56a');
    px(ctx, 36, -30, 3, 2, '#ffe56a');
    px(ctx, 42, -36, 4, 2, '#ffffff');
    px(ctx, 50, -34, 4, 4, '#ffffff');
  }
  if (Math.sin(t * 14) > 0.3) {
    px(ctx, 18, -54, 2, 10, pal.glow);
    px(ctx, 24, -20, 2, 9, pal.accent);
    px(ctx, 8, -24, 2, 7, '#ffe56a');
    px(ctx, 30, -48, 2, 6, pal.glow);
  }
}

function drawShadowRogue(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t * 1.2, -30, -42, 11, 28);
  legs(ctx, pal, bob, false, 17);
  torso(ctx, pal, -38, 17, 22);
  px(ctx, -8, -34, 16, 3, pal.accent);
  arms(ctx, pal, -36, slash ? 5 : 0);
  px(ctx, -18, -37, 7, 14, shade(pal.primary, 18));
  px(ctx, -18, -24, 7, 5, pal.skin);
  px(ctx, -17, -36, 5, 3, pal.metal);
  face(ctx, pal, -52);
  px(ctx, -13, -60, 26, 17, pal.secondary);
  px(ctx, -11, -54, 22, 10, pal.primary);
  px(ctx, -14, -61, 28, 2, pal.glow);
  px(ctx, -9, -38, 18, 3, pal.accent);
  px(ctx, -8, -49, 6, 3, '#f4f0ff');
  px(ctx, 2, -49, 6, 3, '#f4f0ff');
  px(ctx, -6, -48, 2, 2, pal.glow);
  px(ctx, 3, -48, 2, 2, pal.glow);
  px(ctx, -18, -38, 13, 9, shade(pal.cape, 40));
  px(ctx, 9, -28, 9, 12, pal.secondary);
  px(ctx, -15, -24, 7, 9, pal.metal);
  px(ctx, -12, -64, 8, 6, shade(pal.secondary, 20));
  if (slash) {
    px(ctx, 10, -38, 24, 4, '#f4f7ff');
    px(ctx, 8, -24, 24, 4, pal.glow);
    px(ctx, 32, -42, 5, 12, pal.accent);
    px(ctx, 30, -28, 5, 12, pal.accent);
    px(ctx, 34, -40, 3, 3, '#ffffff');
    px(ctx, 32, -26, 3, 3, '#ffffff');
  } else {
    px(ctx, 13, -38, 5, 26, '#f4f7ff');
    px(ctx, 21, -36, 5, 26, '#d7def0');
    px(ctx, 12, -14, 7, 4, pal.accent);
    px(ctx, 20, -12, 7, 4, pal.accent);
    px(ctx, 14, -40, 3, 5, pal.glow);
    px(ctx, 22, -38, 3, 5, pal.glow);
  }
  ctx.globalAlpha = 0.34;
  px(ctx, -30, -38, 13, 30, pal.glow);
  px(ctx, -26, -20, 8, 16, pal.primary);
  ctx.globalAlpha = 1;
}

function drawGroveDruid(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -26, -48, 16, 38);
  px(ctx, -22, -18, 10, 16, shade(pal.cape, 16));
  legs(ctx, pal, bob, false, 16);
  px(ctx, -12, -38, 24, 24, pal.primary);
  px(ctx, -10, -36, 20, 6, shade(pal.primary, 22));
  px(ctx, -8, -28, 16, 10, shade(pal.secondary, 10));
  px(ctx, -6, -24, 12, 4, pal.accent);
  arms(ctx, pal, -36, 0);
  face(ctx, pal, -52);
  px(ctx, -13, -60, 26, 11, pal.secondary);
  px(ctx, -22, -78, 9, 22, pal.accent);
  px(ctx, 13, -78, 9, 22, pal.accent);
  px(ctx, -28, -86, 8, 10, pal.glow);
  px(ctx, 20, -86, 8, 10, pal.glow);
  px(ctx, -18, -82, 5, 8, shade(pal.accent, 20));
  px(ctx, 13, -82, 5, 8, shade(pal.accent, 20));
  px(ctx, -10, -70, 20, 8, pal.glow);
  px(ctx, -6, -76, 12, 7, pal.accent);
  px(ctx, -2, -80, 4, 5, '#f0d36a');
  px(ctx, 16, -62, 5, 48, pal.secondary);
  px(ctx, 10, -76, 18, 16, pal.glow);
  px(ctx, 12, -80, 14, 6, pal.accent);
  px(ctx, 16, -72, 6, 6, '#f0d36a');
  px(ctx, 18, -68, 3, 3, '#ffffff');
  px(ctx, 8, -70, 6, 8, pal.primary);
  px(ctx, 24, -70, 6, 8, pal.primary);
  if (slash) {
    px(ctx, 16, -42, 22, 7, pal.glow);
    px(ctx, 34, -48, 7, 14, pal.accent);
    px(ctx, 28, -36, 10, 4, pal.primary);
  }
  const leaf = Math.sin(t * 6) * 2;
  px(ctx, -24, -32 + leaf, 7, 7, pal.glow);
  px(ctx, -20, -24 - leaf, 5, 5, pal.accent);
  px(ctx, -16, -16 + leaf, 4, 4, pal.glow);
  px(ctx, 4, -14 - leaf, 4, 4, pal.accent);
}

function drawIronGolem(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, true, 20);
  px(ctx, -22, -50, 44, 34, pal.primary);
  px(ctx, -20, -48, 40, 8, shade(pal.primary, 22));
  px(ctx, -12, -40, 24, 16, pal.metal);
  px(ctx, -6, -36, 12, 10, pal.glow);
  px(ctx, -3, -33, 6, 5, '#ffffff');
  px(ctx, -30, -48, 12, 26, pal.secondary);
  px(ctx, 18, -48, 12, 26, pal.secondary);
  px(ctx, slash ? 20 : 18, -32, 18, 20, pal.secondary);
  px(ctx, -36, -32, 18, 20, pal.secondary);
  px(ctx, slash ? 24 : 22, -28, 10, 10, pal.metal);
  px(ctx, -34, -28, 10, 10, pal.metal);
  px(ctx, -16, -64, 32, 20, pal.metal);
  px(ctx, -12, -56, 24, 7, '#1a2430');
  px(ctx, -9, -55, 7, 4, pal.glow);
  px(ctx, 2, -55, 7, 4, pal.glow);
  px(ctx, -8, -70, 16, 8, pal.accent);
  px(ctx, -4, -74, 8, 5, pal.glow);
  px(ctx, -20, -54, 6, 6, shade(pal.metal, -20));
  px(ctx, 14, -54, 6, 6, shade(pal.metal, -20));
  px(ctx, -26, -52, 8, 10, pal.secondary);
  px(ctx, 18, -52, 8, 10, pal.secondary);
  px(ctx, -18, -22, 8, 6, shade(pal.primary, -16));
  px(ctx, 10, -22, 8, 6, shade(pal.primary, -16));
  if (Math.sin(t * 6) > 0) px(ctx, -2, -40, 5, 5, pal.accent);
}

function drawSkyMonk(ctx, pal, bob, slash, t) {
  const sash = Math.sin(t * 7) * 2;
  px(ctx, -18, -42, 8, 28, pal.cape);
  px(ctx, 12 + sash, -40, 10, 30, pal.accent);
  px(ctx, 16 + sash, -16, 8, 14, pal.glow);
  legs(ctx, pal, bob, false, 16);
  px(ctx, -10, -36, 20, 22, pal.primary);
  px(ctx, -8, -34, 16, 5, shade(pal.primary, 20));
  px(ctx, -9, -22, 18, 5, pal.accent);
  arms(ctx, pal, -34, slash ? 8 : 1);
  px(ctx, -18, -32, 6, 8, pal.skin);
  px(ctx, 12, -32, 6, 8, pal.skin);
  face(ctx, pal, -50);
  px(ctx, -9, -56, 18, 7, pal.skin);
  px(ctx, -8, -58, 16, 4, shade(pal.skin, -12));
  px(ctx, -4, -62, 8, 5, pal.accent);
  px(ctx, -2, -66, 4, 5, pal.glow);
  px(ctx, 14, -28, 16, 5, pal.skin);
  const bead = Math.sin(t * 8) * 2;
  px(ctx, 18, -22 + bead, 4, 4, pal.accent);
  px(ctx, 20, -16 + bead, 4, 4, pal.glow);
  px(ctx, 22, -10 + bead, 4, 4, pal.accent);
  px(ctx, 24, -4 + bead, 3, 3, pal.glow);
  if (slash) {
    px(ctx, 16, -42, 20, 12, pal.glow);
    px(ctx, 26, -30, 16, 10, pal.accent);
    px(ctx, 36, -38, 7, 9, '#fff1c2');
    px(ctx, 20, -22, 12, 6, pal.glow);
  }
}

function drawTideMage(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -26, -48, 15, 40);
  legs(ctx, pal, bob, false, 16);
  px(ctx, -12, -40, 24, 26, pal.primary);
  px(ctx, -10, -38, 20, 6, shade(pal.primary, 20));
  px(ctx, -8, -28, 16, 12, shade(pal.secondary, 8));
  px(ctx, -6, -32, 12, 8, pal.glow);
  px(ctx, -3, -29, 6, 4, '#ffffff');
  arms(ctx, pal, -38, 0);
  face(ctx, pal, -54);
  px(ctx, -15, -62, 30, 12, pal.secondary);
  px(ctx, -12, -74, 24, 14, pal.primary);
  px(ctx, -6, -82, 12, 10, pal.glow);
  px(ctx, -2, -88, 5, 7, '#ffffff');
  px(ctx, -16, -70, 6, 10, pal.secondary);
  px(ctx, 10, -70, 6, 10, pal.secondary);
  px(ctx, 16, -64, 4, 50, pal.metal);
  px(ctx, 10, -78, 18, 16, pal.glow);
  px(ctx, 13, -74, 12, 9, '#ffffff');
  px(ctx, 16, -70, 6, 5, pal.accent);
  const drip = Math.sin(t * 7) * 2;
  px(ctx, 18, -52 + drip, 3, 10, pal.glow);
  px(ctx, 22, -44 - drip, 3, 7, pal.accent);
  px(ctx, 14, -36 + drip, 2, 6, pal.glow);
  if (slash) {
    px(ctx, 16, -44, 18, 18, pal.glow);
    px(ctx, 30, -40, 10, 10, '#ffffff');
    px(ctx, 26, -50, 6, 6, pal.accent);
  }
}

function drawBoneReaper(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -28, -52, 18, 44);
  px(ctx, -26, -20, 12, 18, shade(pal.cape, -16));
  legs(ctx, pal, bob, false, 16);
  px(ctx, -11, -40, 22, 26, pal.primary);
  px(ctx, -9, -38, 18, 6, shade(pal.primary, 18));
  px(ctx, -8, -24, 16, 8, pal.secondary);
  arms(ctx, pal, -38, 0);
  px(ctx, -10, -56, 20, 18, '#f4efe4');
  px(ctx, -8, -52, 6, 6, '#1a1420');
  px(ctx, 2, -52, 6, 6, '#1a1420');
  px(ctx, -6, -46, 12, 3, pal.secondary);
  px(ctx, -4, -43, 8, 2, pal.glow);
  px(ctx, -16, -66, 32, 12, shade(pal.secondary, 28));
  px(ctx, -12, -74, 24, 10, pal.secondary);
  px(ctx, -6, -78, 12, 6, pal.glow);
  px(ctx, 16, -64, 5, 52, shade(pal.metal, -10));
  ctx.strokeStyle = '#f4efe4';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(18, -62, 18, -0.25, 1.85);
  ctx.stroke();
  px(ctx, 30, -74, 8, 6, pal.glow);
  px(ctx, 34, -68, 5, 5, pal.accent);
  px(ctx, 14, -18, 8, 4, pal.metal);
  if (slash) {
    ctx.strokeStyle = pal.glow;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(22, -38, 24, -1.0, 1.0);
    ctx.stroke();
  }
}

function drawCrystalGuard(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -22, -44, 11, 30);
  legs(ctx, pal, bob, false, 17);
  torso(ctx, pal, -40, 22, 24);
  px(ctx, -8, -36, 16, 10, pal.glow);
  px(ctx, -4, -33, 8, 5, '#ffffff');
  arms(ctx, pal, -38, 0);
  face(ctx, pal, -54);
  px(ctx, -14, -64, 28, 16, pal.metal);
  px(ctx, -6, -74, 12, 12, pal.glow);
  px(ctx, -2, -82, 5, 10, '#ffffff');
  px(ctx, -12, -70, 6, 10, pal.accent);
  px(ctx, 6, -70, 6, 10, pal.accent);
  px(ctx, -16, -60, 4, 8, pal.glow);
  px(ctx, 12, -60, 4, 8, pal.glow);
  px(ctx, -32, -48, 16, 32, pal.secondary);
  px(ctx, -30, -44, 12, 22, pal.glow);
  px(ctx, -28, -38, 8, 12, '#ffffff');
  px(ctx, -26, -34, 4, 6, pal.accent);
  px(ctx, -34, -28, 6, 10, pal.metal);
  if (slash) {
    px(ctx, 14, -40, 24, 14, pal.glow);
    px(ctx, 34, -46, 10, 12, '#ffffff');
    px(ctx, 28, -32, 8, 6, pal.accent);
  }
}

function drawVenomAssassin(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -24, -44, 13, 30);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -38, 17, 22);
  arms(ctx, pal, -36, slash ? 5 : 0);
  face(ctx, pal, -52);
  px(ctx, -14, -62, 28, 16, pal.secondary);
  px(ctx, -10, -56, 20, 6, pal.primary);
  px(ctx, -20, -74, 8, 16, pal.accent);
  px(ctx, 12, -74, 8, 16, pal.accent);
  px(ctx, -24, -80, 6, 8, pal.glow);
  px(ctx, 18, -80, 6, 8, pal.glow);
  px(ctx, -8, -50, 5, 4, pal.glow);
  px(ctx, 3, -50, 5, 4, pal.glow);
  px(ctx, -6, -44, 3, 5, '#f4efe4');
  px(ctx, 3, -44, 3, 5, '#f4efe4');
  px(ctx, 14, -34, 20, 5, pal.metal);
  px(ctx, 32, -38, 8, 10, pal.secondary);
  px(ctx, 36, -34, 4, 6, pal.glow);
  const drip = Math.sin(t * 10) > 0 ? 2 : 0;
  px(ctx, 34, -28 + drip, 3, 8, pal.glow);
  px(ctx, -18, -28, 6, 10, pal.secondary);
  if (slash) {
    px(ctx, 16, -38, 20, 5, pal.accent);
    px(ctx, 34, -42, 6, 12, pal.glow);
    px(ctx, 28, -30, 8, 4, pal.glow);
  }
}

function drawSolarCleric(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -26, -48, 15, 40);
  legs(ctx, pal, bob, false, 16);
  px(ctx, -12, -40, 24, 26, pal.primary);
  px(ctx, -10, -38, 20, 6, shade(pal.primary, 22));
  px(ctx, -8, -28, 16, 12, shade(pal.secondary, 8));
  px(ctx, -6, -34, 12, 8, pal.accent);
  px(ctx, -3, -31, 6, 4, '#fff6d0');
  arms(ctx, pal, -38, 0);
  face(ctx, pal, -54);
  px(ctx, -13, -62, 26, 11, pal.secondary);
  px(ctx, -12, -74, 24, 13, pal.glow);
  px(ctx, -6, -82, 12, 9, pal.accent);
  px(ctx, -2, -88, 4, 7, '#ffffff');
  px(ctx, -20, -72, 6, 12, pal.glow);
  px(ctx, 14, -72, 6, 12, pal.glow);
  px(ctx, -24, -66, 4, 8, pal.accent);
  px(ctx, 20, -66, 4, 8, pal.accent);
  px(ctx, 16, -62, 4, 48, pal.metal);
  px(ctx, 10, -76, 18, 16, pal.glow);
  px(ctx, 13, -72, 12, 9, '#fff6d0');
  px(ctx, 16, -68, 6, 5, pal.accent);
  if (slash) {
    px(ctx, 16, -44, 18, 18, pal.accent);
    px(ctx, 30, -40, 10, 10, '#fff6d0');
  }
}

function drawGearTinker(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -38, 20, 23);
  px(ctx, -8, -22, 16, 6, pal.secondary);
  arms(ctx, pal, -36, 0);
  face(ctx, pal, -52);
  px(ctx, -14, -62, 28, 14, pal.metal);
  px(ctx, -11, -58, 9, 8, pal.glow);
  px(ctx, 2, -58, 9, 8, pal.glow);
  px(ctx, -9, -56, 5, 4, '#1a1420');
  px(ctx, 4, -56, 5, 4, '#1a1420');
  px(ctx, -6, -70, 12, 8, pal.accent);
  px(ctx, -2, -76, 4, 7, pal.glow);
  px(ctx, -30, -46, 16, 28, pal.secondary);
  px(ctx, -28, -42, 12, 10, pal.metal);
  px(ctx, -26, -30, 8, 8, pal.glow);
  px(ctx, 14, -36, 20, 8, pal.metal);
  px(ctx, 32, -40, 8, 14, pal.accent);
  px(ctx, 36, -36, 4, 6, pal.glow);
  const gear = Math.floor(t * 8) % 2;
  px(ctx, -30, -30 + gear, 8, 8, pal.metal);
  px(ctx, -28, -20 - gear, 7, 7, pal.accent);
  px(ctx, -26, -50, 8, 8, pal.glow);
  px(ctx, 8, -18, 10, 5, pal.metal);
  if (slash) {
    px(ctx, 16, -42, 18, 18, pal.accent);
    px(ctx, 30, -38, 10, 10, pal.glow);
  }
}

function drawWindDancer(ctx, pal, bob, slash, t) {
  const sway = Math.sin(t * 8) * 4;
  px(ctx, -28 + sway, -46, 14, 38, pal.cape);
  px(ctx, 14 - sway, -44, 14, 36, pal.glow);
  px(ctx, -24 + sway, -16, 10, 16, shade(pal.cape, 20));
  px(ctx, 18 - sway, -14, 10, 14, shade(pal.glow, -10));
  px(ctx, -32 + sway, -28, 8, 18, pal.accent);
  px(ctx, 24 - sway, -26, 8, 16, pal.accent);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -38, 16, 22);
  arms(ctx, pal, -36, 0);
  face(ctx, pal, -52);
  px(ctx, -13, -62, 26, 11, pal.secondary);
  px(ctx, -8, -70, 16, 8, pal.accent);
  px(ctx, -3, -76, 6, 7, pal.glow);
  px(ctx, -18, -58, 6, 10, pal.cape);
  px(ctx, 12, -58, 6, 10, pal.glow);
  px(ctx, 14, -40, 20, 16, pal.metal);
  px(ctx, 16, -38, 16, 4, pal.glow);
  px(ctx, 20, -32, 10, 8, pal.accent);
  if (slash) {
    px(ctx, 16, -44, 22, 6, pal.glow);
    px(ctx, 36, -50, 7, 14, pal.accent);
    px(ctx, 28, -36, 12, 4, pal.glow);
  }
}

function drawMagmaBrute(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, true, 20);
  px(ctx, -22, -50, 44, 34, pal.primary);
  px(ctx, -14, -42, 28, 12, pal.glow);
  px(ctx, -8, -38, 16, 6, pal.accent);
  px(ctx, -6, -32, 12, 8, '#ffefb0');
  px(ctx, slash ? 18 : 16, -34, 18, 20, pal.primary);
  px(ctx, slash ? 22 : 20, -30, 10, 10, pal.glow);
  px(ctx, -34, -34, 18, 20, pal.secondary);
  px(ctx, -32, -30, 10, 10, pal.glow);
  px(ctx, -16, -64, 32, 20, pal.secondary);
  px(ctx, -12, -56, 24, 7, '#2a1008');
  px(ctx, -9, -55, 7, 4, pal.glow);
  px(ctx, 2, -55, 7, 4, pal.glow);
  px(ctx, -10, -74, 20, 12, pal.glow);
  px(ctx, -5, -82, 10, 10, pal.accent);
  px(ctx, -2, -88, 4, 7, '#fff1c2');
  px(ctx, -20, -54, 7, 11, pal.accent);
  px(ctx, 13, -54, 7, 11, pal.accent);
  if (Math.sin(t * 11) > 0) {
    px(ctx, -3, -28, 6, 10, pal.accent);
    px(ctx, 8, -46, 4, 8, pal.glow);
  }
}

function drawPhantomBard(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -24, -46, 14, 34);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -38, 19, 22);
  arms(ctx, pal, -36, 0);
  face(ctx, pal, -52);
  px(ctx, -15, -62, 30, 11, pal.secondary);
  px(ctx, -10, -72, 20, 10, pal.accent);
  px(ctx, -20, -68, 8, 12, pal.glow);
  px(ctx, 12, -70, 10, 8, pal.accent);
  px(ctx, -4, -78, 8, 8, pal.glow);
  px(ctx, 14, -42, 22, 22, pal.metal);
  px(ctx, 16, -40, 18, 6, pal.glow);
  px(ctx, 20, -32, 10, 10, pal.secondary);
  px(ctx, 23, -29, 4, 4, pal.accent);
  px(ctx, 32, -36, 4, 16, pal.metal);
  const note = Math.sin(t * 9) * 3;
  px(ctx, 30, -50 + note, 5, 5, pal.accent);
  px(ctx, 36, -44 + note, 4, 8, pal.glow);
  px(ctx, 38, -38 + note, 3, 3, pal.accent);
  if (slash) {
    px(ctx, 28, -44, 12, 12, pal.accent);
    px(ctx, 38, -40, 6, 6, pal.glow);
  }
}

function drawVoidWalker(ctx, pal, bob, slash, t) {
  const hover = Math.sin(t * 5) * 3;
  ctx.globalAlpha = 0.88;
  px(ctx, -20, -16 + hover, 40, 14, pal.secondary);
  px(ctx, -12, -10 + hover, 24, 8, pal.glow);
  px(ctx, -6, -6 + hover, 12, 4, '#7af0ff');
  ctx.globalAlpha = 1;
  legs(ctx, pal, bob, false, 14);
  torso(ctx, pal, -40, 20, 24);
  px(ctx, -8, -36, 16, 10, pal.glow);
  px(ctx, -4, -33, 8, 5, '#7af0ff');
  arms(ctx, pal, -38, 0);
  px(ctx, 18, -28, 8, 7, pal.skin);
  face(ctx, pal, -54);
  px(ctx, -16, -64, 32, 16, pal.secondary);
  px(ctx, -8, -74, 16, 12, pal.glow);
  px(ctx, -4, -80, 8, 8, '#7af0ff');
  px(ctx, -2, -84, 4, 5, '#ffffff');
  px(ctx, 20, -42, 16, 16, pal.glow);
  px(ctx, 24, -38, 8, 8, '#7af0ff');
  px(ctx, 26, -36, 4, 4, '#ffffff');
  px(ctx, -22, -36, 8, 18, pal.secondary);
  if (slash) {
    px(ctx, 32, -44, 16, 16, pal.glow);
    px(ctx, 44, -40, 8, 8, '#7af0ff');
  }
}

function drawBloomAlchemist(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -22, -44, 12, 30);
  legs(ctx, pal, bob, false, 16);
  torso(ctx, pal, -38, 19, 22);
  px(ctx, -8, -24, 16, 8, pal.secondary);
  arms(ctx, pal, -36, 0);
  face(ctx, pal, -52);
  px(ctx, -13, -62, 26, 11, pal.secondary);
  px(ctx, -20, -72, 10, 12, pal.accent);
  px(ctx, 10, -74, 10, 14, pal.glow);
  px(ctx, -8, -70, 16, 7, pal.accent);
  px(ctx, -4, -76, 8, 6, pal.glow);
  px(ctx, -26, -40, 12, 22, pal.secondary);
  px(ctx, -24, -36, 8, 10, pal.glow);
  px(ctx, 14, -38, 12, 20, pal.glow);
  px(ctx, 16, -34, 8, 10, pal.accent);
  px(ctx, 18, -42, 4, 6, pal.metal);
  const bubble = Math.sin(t * 8) * 2;
  px(ctx, 22, -46 + bubble, 6, 6, pal.accent);
  px(ctx, 28, -40 - bubble, 5, 5, pal.glow);
  px(ctx, 20, -30 + bubble, 4, 4, '#9dffb0');
  if (slash) {
    px(ctx, 16, -42, 16, 16, pal.accent);
    px(ctx, 28, -38, 10, 10, pal.glow);
  }
}

function drawCrownSovereign(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -28, -50, 16, 42);
  px(ctx, -26, -20, 12, 18, shade(pal.cape, 16));
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -42, 24, 26);
  px(ctx, -10, -38, 20, 5, pal.accent);
  px(ctx, -7, -32, 14, 10, pal.metal);
  px(ctx, -4, -29, 8, 5, pal.glow);
  arms(ctx, pal, -40, slash ? 6 : 0);
  face(ctx, pal, -56);
  px(ctx, -13, -62, 26, 13, pal.metal);
  px(ctx, -16, -74, 32, 12, pal.accent);
  px(ctx, -14, -82, 6, 10, pal.accent);
  px(ctx, -3, -86, 6, 14, pal.glow);
  px(ctx, 8, -82, 6, 10, pal.accent);
  px(ctx, -1, -92, 4, 8, '#ffffff');
  px(ctx, -24, -44, 10, 12, pal.metal);
  px(ctx, 14, -44, 10, 12, pal.metal);
  px(ctx, -22, -42, 6, 4, pal.accent);
  px(ctx, 16, -42, 6, 4, pal.accent);
  if (slash) {
    px(ctx, 12, -42, 30, 6, pal.metal);
    px(ctx, 40, -46, 7, 16, pal.glow);
    px(ctx, 16, -46, 22, 2, pal.accent);
    px(ctx, 44, -42, 5, 7, '#ffffff');
  } else {
    px(ctx, 16, -50, 5, 34, pal.metal);
    px(ctx, 17, -56, 3, 7, pal.glow);
    px(ctx, 14, -18, 9, 4, pal.accent);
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
  lancer: 28,
  archer: 22,
  golem: 16,
  magma: 14,
  crystal: 12,
  reaper: 16,
  paladin: 18,
  knight: 16,
  king: 12,
  tinker: 10,
  bard: 10,
  dancer: 12,
  void: 10,
  druid: 8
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
  }, time, tall ? 2.55 : 1.22);
}

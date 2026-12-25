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
      px(ctx, -32, -62, 6, 30, pal.glow);
      px(ctx, -28, -60, 20, 12, pal.accent);
      px(ctx, -26, -56, 12, 6, pal.glow);
      px(ctx, -22, -52, 6, 4, '#ffffff');
    }
    if (key === 'night') {
      px(ctx, -28, -56, 14, 26, pal.secondary);
      px(ctx, -26, -50, 10, 8, shade(pal.secondary, 18));
    }
    if (key === 'gilded') {
      px(ctx, -30, -42, 11, 22, pal.accent);
      px(ctx, -28, -38, 7, 8, pal.glow);
    }
    if (key === 'triumph') {
      px(ctx, 20, -56, 5, 34, pal.glow);
      px(ctx, 18, -60, 10, 6, pal.accent);
    }
  }
  if (model === 'paladin') {
    if (key === 'mythic' || key === 'dawn') {
      px(ctx, -8, -86, 16, 7, pal.glow);
      px(ctx, -3, -94, 6, 10, '#fff6d0');
      px(ctx, -10, -78, 4, 6, pal.accent);
      px(ctx, 6, -78, 4, 6, pal.accent);
    }
    if (key === 'cinder') {
      px(ctx, -34, -46, 15, 28, pal.secondary);
      px(ctx, -32, -40, 10, 10, pal.glow);
    }
    if (key === 'gilded') {
      px(ctx, -32, -44, 13, 24, pal.accent);
      px(ctx, -30, -38, 8, 8, pal.metal);
    }
  }
  if (model === 'lancer') {
    px(ctx, 10, -42, 18, 3, pal.glow);
    px(ctx, -20, -70, 4, 12, pal.accent);
    px(ctx, 16, -70, 4, 12, pal.accent);
    if (key === 'gilded') {
      px(ctx, -26, -42, 11, 22, pal.accent);
      px(ctx, 28, -46, 8, 8, pal.glow);
    }
    if (key === 'night') px(ctx, -28, -56, 13, 24, pal.secondary);
    if (key === 'aurora') {
      px(ctx, -20, -82, 8, 16, pal.glow);
      px(ctx, 14, -82, 8, 16, pal.accent);
      px(ctx, -8, -78, 16, 3, pal.glow);
    }
    if (key === 'mythic') {
      px(ctx, -10, -86, 20, 5, pal.accent);
      px(ctx, 32, -54, 11, 11, pal.glow);
      px(ctx, 34, -50, 6, 6, '#ffffff');
    }
  }
  if (model === 'archer') {
    if (key === 'mythic' || key === 'storm') {
      px(ctx, -20, -70, 8, 14, pal.accent);
      px(ctx, 14, -68, 8, 11, pal.glow);
      px(ctx, -6, -76, 12, 4, pal.accent);
    }
    if (key === 'night') px(ctx, -28, -50, 13, 24, pal.secondary);
    if (key === 'gilded') {
      px(ctx, -24, -46, 9, 22, pal.accent);
      px(ctx, 30, -40, 6, 10, pal.glow);
    }
  }
  if (model === 'rogue') {
    if (key === 'obsidian' || key === 'mythic') {
      px(ctx, -10, -52, 20, 5, pal.glow);
      px(ctx, 14, -34, 11, 4, '#f4f7ff');
      px(ctx, -16, -66, 8, 6, pal.secondary);
    }
    if (key === 'violet') {
      px(ctx, -30, -44, 13, 28, pal.glow);
      px(ctx, 18, -42, 12, 6, pal.accent);
    }
    if (key === 'gilded') {
      px(ctx, 13, -40, 6, 26, pal.accent);
      px(ctx, 21, -38, 6, 26, pal.metal);
      px(ctx, 14, -44, 4, 5, pal.glow);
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
  const sway = Math.sin(t * 5.4) * 2.2;
  cape(ctx, pal, t, -30, -50, 16, 40);
  px(ctx, -28 + sway, -18, 12, 16, shade(pal.cape, -18));
  px(ctx, -26, -52, 10, 7, shade(pal.cape, 22));
  px(ctx, -24, -50, 6, 3, pal.accent);
  legs(ctx, pal, bob, false, 19);
  px(ctx, -12, -24, 10, 8, pal.metal);
  px(ctx, 3, -24, 10, 8, pal.metal);
  px(ctx, -11, -19, 8, 3, shade(pal.metal, -22));
  px(ctx, 4, -19, 8, 3, shade(pal.metal, -22));
  px(ctx, -13, -8 + bob, 11, 5, shade(pal.secondary, -28));
  px(ctx, 2, -8 - bob, 11, 5, shade(pal.secondary, -28));
  torso(ctx, pal, -42, 26, 26);
  px(ctx, -11, -38, 22, 5, pal.accent);
  px(ctx, -7, -32, 14, 12, pal.metal);
  px(ctx, -4, -29, 8, 7, pal.glow);
  px(ctx, -2, -27, 4, 4, '#ffffff');
  px(ctx, -9, -22, 18, 3, shade(pal.primary, -18));
  arms(ctx, pal, -40, slash ? 7 : 0);
  px(ctx, -24, -46, 11, 14, pal.metal);
  px(ctx, 13, -46, 11, 14, pal.metal);
  px(ctx, -22, -44, 7, 5, pal.accent);
  px(ctx, 15, -44, 7, 5, pal.accent);
  px(ctx, -23, -48, 5, 5, pal.glow);
  px(ctx, 18, -48, 5, 5, pal.glow);
  px(ctx, -21, -36, 4, 8, shade(pal.metal, -16));
  px(ctx, 17, -36, 4, 8, shade(pal.metal, -16));
  face(ctx, pal, -56);
  px(ctx, -13, -62, 26, 15, pal.metal);
  px(ctx, -11, -56, 22, 6, '#152033');
  px(ctx, -9, -55, 7, 3, pal.glow);
  px(ctx, 2, -55, 7, 3, pal.glow);
  px(ctx, -7, -54, 2, 1, '#ffffff');
  px(ctx, 4, -54, 2, 1, '#ffffff');
  px(ctx, -20, -70, 8, 18, pal.accent);
  px(ctx, 12, -70, 8, 18, pal.accent);
  px(ctx, -26, -78, 9, 10, pal.accent);
  px(ctx, 17, -78, 9, 10, pal.accent);
  px(ctx, -32, -84, 8, 8, shade(pal.accent, 24));
  px(ctx, 24, -84, 8, 8, shade(pal.accent, 24));
  px(ctx, -34, -80, 4, 5, pal.glow);
  px(ctx, 30, -80, 4, 5, pal.glow);
  px(ctx, -6, -70, 12, 7, pal.accent);
  px(ctx, -3, -76, 6, 8, pal.glow);
  px(ctx, -1, -82, 3, 7, '#ffffff');
  px(ctx, -32, -42, 15, 28, pal.secondary);
  px(ctx, -30, -40, 11, 24, pal.metal);
  px(ctx, -28, -34, 7, 12, pal.accent);
  px(ctx, -26, -31, 4, 7, pal.glow);
  px(ctx, -25, -28, 2, 3, '#ffffff');
  px(ctx, -29, -18, 9, 4, shade(pal.metal, -20));
  if (slash) {
    px(ctx, 12, -40, 36, 6, pal.metal);
    px(ctx, 46, -46, 8, 16, pal.glow);
    px(ctx, 16, -44, 28, 3, pal.glow);
    px(ctx, 20, -32, 24, 3, pal.accent);
    px(ctx, 42, -38, 12, 4, '#ffffff');
    px(ctx, 52, -42, 5, 10, pal.accent);
    px(ctx, 18, -48, 10, 3, pal.glow);
  } else {
    px(ctx, 16, -54, 6, 38, pal.metal);
    px(ctx, 14, -18, 10, 5, pal.accent);
    px(ctx, 17, -58, 4, 7, pal.glow);
    px(ctx, 15, -40, 8, 2, shade(pal.metal, -18));
    px(ctx, 15, -30, 8, 2, shade(pal.metal, 14));
    px(ctx, 18, -50, 2, 8, '#ffffff');
  }
}

function drawEmberPaladin(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t * 0.9, -32, -52, 18, 44);
  px(ctx, -30, -20, 14, 18, shade(pal.cape, -16));
  legs(ctx, pal, bob, true, 20);
  px(ctx, -14, -25, 12, 9, pal.metal);
  px(ctx, 3, -25, 12, 9, pal.metal);
  px(ctx, -15, -10 + bob, 13, 6, shade(pal.secondary, -24));
  px(ctx, 2, -10 - bob, 13, 6, shade(pal.secondary, -24));
  torso(ctx, pal, -44, 30, 28);
  px(ctx, -13, -40, 26, 6, pal.accent);
  px(ctx, -9, -33, 18, 12, pal.metal);
  px(ctx, -5, -30, 10, 8, pal.glow);
  px(ctx, -2, -28, 5, 4, '#fff1c2');
  px(ctx, -11, -22, 22, 4, shade(pal.primary, -20));
  arms(ctx, pal, -42, slash ? 8 : 0);
  px(ctx, -26, -48, 13, 15, pal.metal);
  px(ctx, 13, -48, 13, 15, pal.metal);
  px(ctx, -24, -46, 8, 6, pal.glow);
  px(ctx, 16, -46, 8, 6, pal.glow);
  px(ctx, -23, -38, 5, 9, shade(pal.metal, -18));
  px(ctx, 18, -38, 5, 9, shade(pal.metal, -18));
  face(ctx, pal, -58);
  px(ctx, -14, -64, 28, 16, pal.metal);
  px(ctx, -11, -58, 22, 6, '#2a1810');
  px(ctx, -9, -57, 7, 3, pal.glow);
  px(ctx, 2, -57, 7, 3, pal.glow);
  px(ctx, -12, -72, 24, 10, pal.glow);
  px(ctx, -5, -82, 10, 12, '#ffefb0');
  px(ctx, -2, -90, 4, 9, '#ffffff');
  px(ctx, -8, -76, 4, 6, pal.accent);
  px(ctx, 5, -76, 4, 6, pal.accent);
  px(ctx, -36, -46, 19, 34, pal.secondary);
  px(ctx, -34, -44, 15, 30, pal.metal);
  px(ctx, -31, -38, 10, 16, pal.accent);
  px(ctx, -29, -35, 7, 12, pal.glow);
  px(ctx, -27, -31, 4, 5, '#fff1c2');
  px(ctx, -33, -16, 13, 5, shade(pal.metal, -22));
  for (let i = 0; i < 9; i++) {
    const fy = -18 - ((t * 24 + i * 6) % 40);
    px(ctx, -18 + i * 5, fy, 2, 7, i % 2 ? pal.glow : pal.accent);
    if (i % 3 === 0) px(ctx, -16 + i * 5, fy - 4, 2, 3, '#fff1c2');
  }
  if (slash) {
    px(ctx, 14, -42, 22, 20, pal.metal);
    px(ctx, 34, -50, 15, 30, pal.glow);
    px(ctx, 36, -46, 11, 22, '#fff1c2');
    px(ctx, 32, -54, 8, 8, pal.accent);
    px(ctx, 44, -38, 7, 10, '#ffffff');
    px(ctx, 28, -28, 10, 4, pal.accent);
  } else {
    px(ctx, 16, -56, 7, 38, pal.secondary);
    px(ctx, 6, -64, 28, 20, pal.metal);
    px(ctx, 10, -62, 20, 10, pal.glow);
    px(ctx, 16, -58, 8, 7, '#fff1c2');
    px(ctx, 18, -70, 6, 9, pal.accent);
    px(ctx, 20, -76, 4, 7, '#ffffff');
    px(ctx, 12, -50, 16, 3, shade(pal.metal, -16));
  }
}

function drawFrostLancer(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -26, -50, 15, 40);
  px(ctx, -24, -18, 11, 16, shade(pal.cape, 16));
  legs(ctx, pal, bob, false, 19);
  px(ctx, -12, -22, 9, 7, pal.metal);
  px(ctx, 3, -22, 9, 7, pal.metal);
  torso(ctx, pal, -42, 22, 26);
  px(ctx, -10, -38, 20, 5, pal.accent);
  px(ctx, -12, -46, 24, 7, '#e8f7ff');
  px(ctx, -9, -44, 18, 3, pal.glow);
  px(ctx, -8, -24, 16, 3, shade(pal.primary, -16));
  arms(ctx, pal, -40, slash ? 10 : 3);
  px(ctx, -20, -45, 9, 12, pal.metal);
  px(ctx, 11, -45, 9, 12, pal.metal);
  px(ctx, -18, -43, 6, 5, pal.glow);
  px(ctx, 13, -43, 6, 5, pal.glow);
  face(ctx, pal, -56);
  px(ctx, -13, -62, 26, 15, pal.metal);
  px(ctx, -10, -56, 20, 5, '#163044');
  px(ctx, -8, -55, 6, 3, pal.glow);
  px(ctx, 2, -55, 6, 3, pal.glow);
  px(ctx, -22, -76, 8, 22, pal.accent);
  px(ctx, 14, -76, 8, 22, pal.accent);
  px(ctx, -28, -84, 7, 10, pal.glow);
  px(ctx, 21, -84, 7, 10, pal.glow);
  px(ctx, -30, -78, 4, 6, '#ffffff');
  px(ctx, 26, -78, 4, 6, '#ffffff');
  px(ctx, -4, -78, 8, 16, pal.glow);
  px(ctx, -2, -86, 4, 10, '#ffffff');
  px(ctx, -26, -40, 12, 22, pal.secondary);
  px(ctx, -24, -38, 8, 18, pal.metal);
  px(ctx, -23, -32, 5, 8, pal.glow);
  const reach = slash ? 24 : 20;
  px(ctx, 8, -40, 9, 9, pal.skin);
  px(ctx, 15, -39, reach, 7, pal.metal);
  px(ctx, 15, -37, reach, 3, shade(pal.metal, -24));
  px(ctx, 15, -41, reach, 2, '#ffffff');
  px(ctx, 15 + reach, -48, 13, 24, pal.glow);
  px(ctx, 17 + reach, -44, 9, 16, '#ffffff');
  px(ctx, 14 + reach, -54, 5, 9, pal.accent);
  px(ctx, 22 + reach, -54, 5, 9, pal.accent);
  px(ctx, 18 + reach, -60, 5, 8, '#ffffff');
  px(ctx, 19 + reach, -38, 5, 5, pal.accent);
  px(ctx, 16 + reach, -28, 8, 6, pal.glow);
  if (slash) {
    px(ctx, 16, -30, reach, 3, pal.accent);
    ctx.globalAlpha = 0.46;
    px(ctx, 14, -44, reach + 8, 18, pal.glow);
    ctx.globalAlpha = 1;
    px(ctx, 18 + reach, -50, 8, 4, '#ffffff');
  }
  for (let i = 0; i < 9; i++) {
    px(ctx, -28 + i * 3, -26 - ((t * 14 + i * 5) % 28), 2, 2, pal.glow);
    if (i % 2 === 0) px(ctx, 6 + i * 2, -18 - ((t * 10 + i * 4) % 16), 2, 2, '#ffffff');
  }
}

function drawStormArcher(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t * 1.15, -26, -46, 15, 34);
  px(ctx, -24, -16, 11, 14, shade(pal.cape, 18));
  legs(ctx, pal, bob, false, 18);
  px(ctx, -11, -20, 8, 6, pal.metal);
  px(ctx, 3, -20, 8, 6, pal.metal);
  torso(ctx, pal, -40, 21, 24);
  px(ctx, -10, -36, 20, 4, pal.accent);
  px(ctx, -8, -28, 16, 3, shade(pal.primary, 18));
  arms(ctx, pal, -38, slash ? 7 : 0);
  px(ctx, -20, -42, 8, 12, pal.primary);
  px(ctx, 12, -42, 8, 12, pal.primary);
  face(ctx, pal, -54);
  px(ctx, -14, -62, 28, 14, pal.secondary);
  px(ctx, -12, -58, 24, 6, pal.primary);
  px(ctx, -20, -68, 12, 9, pal.accent);
  px(ctx, 10, -68, 11, 8, pal.glow);
  px(ctx, -22, -64, 6, 6, pal.glow);
  px(ctx, 18, -62, 5, 5, pal.accent);
  px(ctx, -6, -72, 12, 7, pal.accent);
  px(ctx, -3, -78, 6, 7, pal.glow);
  px(ctx, -1, -82, 3, 5, '#ffe56a');
  px(ctx, -24, -46, 9, 28, pal.accent);
  px(ctx, -26, -42, 5, 18, pal.metal);
  px(ctx, -22, -36, 5, 18, pal.secondary);
  px(ctx, -23, -32, 4, 12, pal.glow);
  px(ctx, -25, -50, 4, 10, pal.metal);
  px(ctx, -21, -28, 3, 8, '#ffe56a');
  ctx.strokeStyle = pal.metal;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(18, -34, 20, -1.5, 1.5);
  ctx.stroke();
  ctx.strokeStyle = pal.glow;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(18, -54);
  ctx.lineTo(slash ? 36 : 18, -34);
  ctx.lineTo(18, -14);
  ctx.stroke();
  px(ctx, 13, -38, 9, 10, pal.skin);
  px(ctx, 15, -36, 5, 5, pal.accent);
  px(ctx, 32, -38, 5, 10, pal.glow);
  px(ctx, 16, -54, 4, 4, pal.metal);
  px(ctx, 16, -16, 4, 4, pal.metal);
  if (slash) {
    px(ctx, 24, -36, 32, 4, pal.glow);
    px(ctx, 54, -42, 8, 12, pal.accent);
    px(ctx, 30, -44, 4, 3, '#ffe56a');
    px(ctx, 40, -30, 4, 3, '#ffe56a');
    px(ctx, 48, -38, 5, 3, '#ffffff');
    px(ctx, 58, -36, 5, 5, '#ffffff');
    px(ctx, 36, -42, 3, 8, pal.glow);
  }
  if (Math.sin(t * 14) > 0.2) {
    px(ctx, 20, -58, 3, 12, pal.glow);
    px(ctx, 28, -22, 3, 11, pal.accent);
    px(ctx, 8, -26, 3, 9, '#ffe56a');
    px(ctx, 34, -50, 3, 8, pal.glow);
    px(ctx, 12, -46, 2, 6, '#ffffff');
  }
}

function drawShadowRogue(ctx, pal, bob, slash, t) {
  const scarf = Math.sin(t * 8) * 3;
  cape(ctx, pal, t * 1.25, -32, -46, 13, 32);
  px(ctx, -28, -16, 10, 14, shade(pal.cape, 20));
  px(ctx, 10 + scarf, -40, 16, 6, pal.cape);
  px(ctx, 22 + scarf, -36, 10, 5, shade(pal.cape, 24));
  legs(ctx, pal, bob, false, 18);
  px(ctx, -11, -20, 8, 6, pal.metal);
  px(ctx, 3, -20, 8, 6, pal.metal);
  torso(ctx, pal, -40, 19, 24);
  px(ctx, -9, -36, 18, 4, pal.accent);
  px(ctx, -7, -28, 14, 3, shade(pal.primary, 22));
  arms(ctx, pal, -38, slash ? 6 : 0);
  px(ctx, -20, -39, 8, 16, shade(pal.primary, 22));
  px(ctx, -20, -24, 8, 6, pal.skin);
  px(ctx, -19, -38, 6, 4, pal.metal);
  face(ctx, pal, -54);
  px(ctx, -14, -64, 28, 19, pal.secondary);
  px(ctx, -12, -56, 24, 12, pal.primary);
  px(ctx, -16, -65, 32, 3, pal.glow);
  px(ctx, -10, -40, 20, 4, pal.accent);
  px(ctx, -9, -51, 7, 4, '#f4f0ff');
  px(ctx, 2, -51, 7, 4, '#f4f0ff');
  px(ctx, -7, -50, 3, 2, pal.glow);
  px(ctx, 4, -50, 3, 2, pal.glow);
  px(ctx, -20, -40, 15, 11, shade(pal.cape, 48));
  px(ctx, 10, -30, 11, 14, pal.secondary);
  px(ctx, -16, -26, 8, 10, pal.metal);
  px(ctx, -14, -68, 10, 7, shade(pal.secondary, 24));
  px(ctx, -8, -46, 16, 3, pal.secondary);
  if (slash) {
    px(ctx, 10, -40, 28, 5, '#f4f7ff');
    px(ctx, 8, -24, 28, 5, pal.glow);
    px(ctx, 36, -46, 6, 14, pal.accent);
    px(ctx, 34, -30, 6, 14, pal.accent);
    px(ctx, 40, -42, 4, 4, '#ffffff');
    px(ctx, 38, -26, 4, 4, '#ffffff');
    px(ctx, 18, -44, 12, 2, pal.glow);
  } else {
    px(ctx, 13, -42, 6, 30, '#f4f7ff');
    px(ctx, 22, -40, 6, 30, '#d7def0');
    px(ctx, 12, -14, 8, 5, pal.accent);
    px(ctx, 21, -12, 8, 5, pal.accent);
    px(ctx, 14, -44, 4, 6, pal.glow);
    px(ctx, 23, -42, 4, 6, pal.glow);
    px(ctx, 15, -36, 2, 16, '#ffffff');
    px(ctx, 24, -34, 2, 16, '#ffffff');
  }
  ctx.globalAlpha = 0.4;
  px(ctx, -34, -42, 15, 34, pal.glow);
  px(ctx, -30, -22, 10, 18, pal.primary);
  px(ctx, -28, -50, 8, 8, pal.secondary);
  ctx.globalAlpha = 1;
}

function drawGroveDruid(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -28, -50, 18, 42);
  px(ctx, -24, -18, 12, 18, shade(pal.cape, 16));
  px(ctx, -26, -36, 8, 14, pal.primary);
  legs(ctx, pal, bob, false, 17);
  px(ctx, -13, -40, 26, 26, pal.primary);
  px(ctx, -11, -38, 22, 7, shade(pal.primary, 22));
  px(ctx, -9, -28, 18, 12, shade(pal.secondary, 10));
  px(ctx, -7, -24, 14, 5, pal.accent);
  px(ctx, -10, -20, 20, 3, shade(pal.primary, -14));
  arms(ctx, pal, -38, 0);
  face(ctx, pal, -54);
  px(ctx, -14, -62, 28, 12, pal.secondary);
  px(ctx, -24, -82, 10, 24, pal.accent);
  px(ctx, 14, -82, 10, 24, pal.accent);
  px(ctx, -32, -92, 10, 12, pal.glow);
  px(ctx, 22, -92, 10, 12, pal.glow);
  px(ctx, -20, -86, 6, 10, shade(pal.accent, 20));
  px(ctx, 14, -86, 6, 10, shade(pal.accent, 20));
  px(ctx, -34, -86, 5, 6, pal.primary);
  px(ctx, 29, -86, 5, 6, pal.primary);
  px(ctx, -11, -74, 22, 9, pal.glow);
  px(ctx, -7, -80, 14, 8, pal.accent);
  px(ctx, -2, -86, 5, 6, '#f0d36a');
  px(ctx, 16, -66, 6, 52, pal.secondary);
  px(ctx, 10, -82, 20, 18, pal.glow);
  px(ctx, 12, -86, 16, 7, pal.accent);
  px(ctx, 16, -76, 8, 8, '#f0d36a');
  px(ctx, 18, -72, 4, 4, '#ffffff');
  px(ctx, 8, -74, 7, 9, pal.primary);
  px(ctx, 26, -74, 7, 9, pal.primary);
  px(ctx, 14, -20, 8, 6, pal.secondary);
  if (slash) {
    px(ctx, 16, -44, 26, 8, pal.glow);
    px(ctx, 38, -52, 8, 16, pal.accent);
    px(ctx, 30, -38, 12, 5, pal.primary);
    px(ctx, 42, -44, 6, 6, pal.glow);
  }
  const leaf = Math.sin(t * 6) * 2;
  px(ctx, -26, -34 + leaf, 8, 8, pal.glow);
  px(ctx, -22, -24 - leaf, 6, 6, pal.accent);
  px(ctx, -18, -16 + leaf, 5, 5, pal.glow);
  px(ctx, 4, -14 - leaf, 5, 5, pal.accent);
  px(ctx, 20, -28 + leaf, 4, 4, pal.glow);
}

function drawIronGolem(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, true, 22);
  px(ctx, -16, -12 + bob, 12, 7, shade(pal.secondary, -20));
  px(ctx, 4, -12 - bob, 12, 7, shade(pal.secondary, -20));
  px(ctx, -24, -54, 48, 38, pal.primary);
  px(ctx, -22, -52, 44, 9, shade(pal.primary, 22));
  px(ctx, -14, -42, 28, 18, pal.metal);
  px(ctx, -7, -38, 14, 12, pal.glow);
  px(ctx, -3, -34, 7, 6, '#ffffff');
  px(ctx, -32, -52, 14, 28, pal.secondary);
  px(ctx, 18, -52, 14, 28, pal.secondary);
  px(ctx, slash ? 22 : 20, -34, 20, 22, pal.secondary);
  px(ctx, -40, -34, 20, 22, pal.secondary);
  px(ctx, slash ? 26 : 24, -30, 12, 12, pal.metal);
  px(ctx, -38, -30, 12, 12, pal.metal);
  px(ctx, -18, -68, 36, 22, pal.metal);
  px(ctx, -13, -58, 26, 8, '#1a2430');
  px(ctx, -10, -57, 8, 5, pal.glow);
  px(ctx, 2, -57, 8, 5, pal.glow);
  px(ctx, -10, -76, 20, 10, pal.accent);
  px(ctx, -5, -82, 10, 7, pal.glow);
  px(ctx, -22, -58, 7, 7, shade(pal.metal, -20));
  px(ctx, 15, -58, 7, 7, shade(pal.metal, -20));
  px(ctx, -28, -56, 9, 12, pal.secondary);
  px(ctx, 19, -56, 9, 12, pal.secondary);
  px(ctx, -20, -24, 9, 7, shade(pal.primary, -16));
  px(ctx, 11, -24, 9, 7, shade(pal.primary, -16));
  px(ctx, -8, -48, 16, 3, shade(pal.metal, -18));
  if (Math.sin(t * 6) > 0) px(ctx, -3, -42, 6, 6, pal.accent);
}

function drawSkyMonk(ctx, pal, bob, slash, t) {
  const sash = Math.sin(t * 7) * 3;
  px(ctx, -20, -44, 10, 32, pal.cape);
  px(ctx, 12 + sash, -42, 12, 34, pal.accent);
  px(ctx, 18 + sash, -16, 10, 16, pal.glow);
  px(ctx, -18, -18, 8, 12, shade(pal.cape, 18));
  legs(ctx, pal, bob, false, 17);
  px(ctx, -11, -38, 22, 24, pal.primary);
  px(ctx, -9, -36, 18, 6, shade(pal.primary, 20));
  px(ctx, -10, -22, 20, 6, pal.accent);
  arms(ctx, pal, -36, slash ? 9 : 1);
  px(ctx, -20, -34, 7, 9, pal.skin);
  px(ctx, 13, -34, 7, 9, pal.skin);
  face(ctx, pal, -52);
  px(ctx, -10, -58, 20, 8, pal.skin);
  px(ctx, -9, -60, 18, 5, shade(pal.skin, -12));
  px(ctx, -5, -66, 10, 6, pal.accent);
  px(ctx, -2, -72, 5, 7, pal.glow);
  px(ctx, -1, -76, 3, 5, '#fff1c2');
  px(ctx, 14, -30, 18, 6, pal.skin);
  const bead = Math.sin(t * 8) * 2;
  px(ctx, 18, -22 + bead, 5, 5, pal.accent);
  px(ctx, 21, -16 + bead, 5, 5, pal.glow);
  px(ctx, 24, -10 + bead, 5, 5, pal.accent);
  px(ctx, 26, -4 + bead, 4, 4, pal.glow);
  px(ctx, -8, -48, 16, 2, pal.accent);
  if (slash) {
    px(ctx, 16, -44, 24, 14, pal.glow);
    px(ctx, 30, -32, 18, 12, pal.accent);
    px(ctx, 42, -40, 8, 10, '#fff1c2');
    px(ctx, 22, -22, 14, 7, pal.glow);
    px(ctx, 36, -24, 8, 6, pal.accent);
  }
}

function drawTideMage(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -28, -50, 17, 44);
  px(ctx, -26, -18, 12, 16, shade(pal.cape, 18));
  legs(ctx, pal, bob, false, 17);
  px(ctx, -13, -42, 26, 28, pal.primary);
  px(ctx, -11, -40, 22, 7, shade(pal.primary, 20));
  px(ctx, -9, -28, 18, 14, shade(pal.secondary, 8));
  px(ctx, -7, -34, 14, 10, pal.glow);
  px(ctx, -3, -30, 7, 5, '#ffffff');
  arms(ctx, pal, -40, 0);
  face(ctx, pal, -56);
  px(ctx, -16, -64, 32, 13, pal.secondary);
  px(ctx, -13, -78, 26, 16, pal.primary);
  px(ctx, -7, -88, 14, 12, pal.glow);
  px(ctx, -2, -96, 6, 9, '#ffffff');
  px(ctx, -18, -74, 7, 12, pal.secondary);
  px(ctx, 11, -74, 7, 12, pal.secondary);
  px(ctx, -10, -70, 20, 3, pal.accent);
  px(ctx, 16, -68, 5, 54, pal.metal);
  px(ctx, 10, -84, 20, 18, pal.glow);
  px(ctx, 13, -80, 14, 11, '#ffffff');
  px(ctx, 16, -74, 8, 6, pal.accent);
  px(ctx, 18, -88, 6, 6, pal.glow);
  const drip = Math.sin(t * 7) * 2;
  px(ctx, 18, -54 + drip, 4, 12, pal.glow);
  px(ctx, 24, -46 - drip, 3, 8, pal.accent);
  px(ctx, 14, -36 + drip, 3, 7, pal.glow);
  px(ctx, 22, -28 + drip, 3, 5, '#ffffff');
  if (slash) {
    px(ctx, 16, -46, 22, 20, pal.glow);
    px(ctx, 34, -42, 12, 12, '#ffffff');
    px(ctx, 28, -54, 8, 8, pal.accent);
    px(ctx, 40, -36, 6, 6, pal.glow);
  }
}

function drawBoneReaper(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -30, -54, 20, 48);
  px(ctx, -28, -20, 14, 20, shade(pal.cape, -16));
  px(ctx, -26, -40, 8, 16, pal.secondary);
  legs(ctx, pal, bob, false, 17);
  px(ctx, -12, -42, 24, 28, pal.primary);
  px(ctx, -10, -40, 20, 7, shade(pal.primary, 18));
  px(ctx, -9, -24, 18, 9, pal.secondary);
  arms(ctx, pal, -40, 0);
  px(ctx, -11, -58, 22, 20, '#f4efe4');
  px(ctx, -9, -54, 7, 7, '#1a1420');
  px(ctx, 2, -54, 7, 7, '#1a1420');
  px(ctx, -7, -47, 14, 4, pal.secondary);
  px(ctx, -4, -44, 9, 3, pal.glow);
  px(ctx, -6, -50, 3, 3, pal.glow);
  px(ctx, 4, -50, 3, 3, pal.glow);
  px(ctx, -18, -70, 36, 14, shade(pal.secondary, 28));
  px(ctx, -14, -78, 28, 12, pal.secondary);
  px(ctx, -7, -84, 14, 8, pal.glow);
  px(ctx, -2, -88, 5, 5, pal.accent);
  px(ctx, 16, -68, 6, 56, shade(pal.metal, -10));
  ctx.strokeStyle = '#f4efe4';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(20, -66, 20, -0.25, 1.9);
  ctx.stroke();
  px(ctx, 34, -80, 9, 7, pal.glow);
  px(ctx, 38, -72, 6, 6, pal.accent);
  px(ctx, 14, -18, 10, 5, pal.metal);
  px(ctx, 18, -24, 4, 8, pal.secondary);
  if (slash) {
    ctx.strokeStyle = pal.glow;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(24, -40, 28, -1.05, 1.05);
    ctx.stroke();
    px(ctx, 46, -44, 6, 8, pal.accent);
  }
}

function drawCrystalGuard(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -24, -46, 13, 34);
  legs(ctx, pal, bob, false, 18);
  torso(ctx, pal, -42, 24, 26);
  px(ctx, -9, -38, 18, 12, pal.glow);
  px(ctx, -4, -34, 9, 6, '#ffffff');
  px(ctx, -8, -24, 16, 3, pal.accent);
  arms(ctx, pal, -40, 0);
  face(ctx, pal, -56);
  px(ctx, -15, -66, 30, 18, pal.metal);
  px(ctx, -7, -78, 14, 14, pal.glow);
  px(ctx, -2, -88, 6, 12, '#ffffff');
  px(ctx, -14, -74, 7, 12, pal.accent);
  px(ctx, 7, -74, 7, 12, pal.accent);
  px(ctx, -18, -64, 5, 10, pal.glow);
  px(ctx, 13, -64, 5, 10, pal.glow);
  px(ctx, -36, -52, 18, 36, pal.secondary);
  px(ctx, -34, -48, 14, 26, pal.glow);
  px(ctx, -31, -40, 9, 14, '#ffffff');
  px(ctx, -28, -36, 5, 7, pal.accent);
  px(ctx, -38, -30, 7, 12, pal.metal);
  px(ctx, -32, -18, 10, 4, shade(pal.metal, -16));
  if (Math.sin(t * 5) > 0) px(ctx, -6, -36, 4, 4, '#ffffff');
  if (slash) {
    px(ctx, 14, -42, 28, 16, pal.glow);
    px(ctx, 38, -50, 12, 14, '#ffffff');
    px(ctx, 30, -32, 10, 7, pal.accent);
    px(ctx, 44, -40, 6, 6, pal.glow);
  }
}

function drawVenomAssassin(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -26, -46, 15, 34);
  px(ctx, -24, -16, 11, 14, shade(pal.cape, 16));
  legs(ctx, pal, bob, false, 17);
  torso(ctx, pal, -40, 19, 24);
  px(ctx, -8, -28, 16, 3, pal.accent);
  arms(ctx, pal, -38, slash ? 6 : 0);
  face(ctx, pal, -54);
  px(ctx, -15, -64, 30, 18, pal.secondary);
  px(ctx, -11, -58, 22, 7, pal.primary);
  px(ctx, -22, -78, 9, 18, pal.accent);
  px(ctx, 13, -78, 9, 18, pal.accent);
  px(ctx, -28, -86, 7, 10, pal.glow);
  px(ctx, 21, -86, 7, 10, pal.glow);
  px(ctx, -9, -52, 6, 5, pal.glow);
  px(ctx, 3, -52, 6, 5, pal.glow);
  px(ctx, -7, -45, 4, 6, '#f4efe4');
  px(ctx, 3, -45, 4, 6, '#f4efe4');
  px(ctx, -5, -40, 10, 3, pal.secondary);
  px(ctx, 14, -36, 24, 6, pal.metal);
  px(ctx, 36, -42, 10, 12, pal.secondary);
  px(ctx, 42, -36, 5, 7, pal.glow);
  const drip = Math.sin(t * 10) > 0 ? 2 : 0;
  px(ctx, 40, -28 + drip, 4, 10, pal.glow);
  px(ctx, -20, -30, 7, 12, pal.secondary);
  px(ctx, 16, -22, 8, 10, pal.primary);
  if (slash) {
    px(ctx, 16, -40, 24, 6, pal.accent);
    px(ctx, 38, -46, 7, 14, pal.glow);
    px(ctx, 30, -30, 10, 5, pal.glow);
    px(ctx, 44, -38, 5, 5, '#d4ff7a');
  }
}

function drawSolarCleric(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -28, -50, 17, 44);
  px(ctx, -26, -18, 12, 16, shade(pal.cape, 18));
  legs(ctx, pal, bob, false, 17);
  px(ctx, -13, -42, 26, 28, pal.primary);
  px(ctx, -11, -40, 22, 7, shade(pal.primary, 22));
  px(ctx, -9, -28, 18, 14, shade(pal.secondary, 8));
  px(ctx, -7, -36, 14, 10, pal.accent);
  px(ctx, -3, -32, 7, 5, '#fff6d0');
  arms(ctx, pal, -40, 0);
  face(ctx, pal, -56);
  px(ctx, -14, -64, 28, 12, pal.secondary);
  px(ctx, -13, -78, 26, 15, pal.glow);
  px(ctx, -7, -88, 14, 11, pal.accent);
  px(ctx, -2, -96, 5, 9, '#ffffff');
  px(ctx, -22, -76, 7, 14, pal.glow);
  px(ctx, 15, -76, 7, 14, pal.glow);
  px(ctx, -28, -70, 5, 10, pal.accent);
  px(ctx, 23, -70, 5, 10, pal.accent);
  px(ctx, -18, -82, 4, 8, pal.accent);
  px(ctx, 14, -82, 4, 8, pal.accent);
  px(ctx, 16, -66, 5, 52, pal.metal);
  px(ctx, 10, -82, 20, 18, pal.glow);
  px(ctx, 13, -76, 14, 11, '#fff6d0');
  px(ctx, 16, -70, 8, 6, pal.accent);
  if (Math.sin(t * 4) > 0) px(ctx, -4, -92, 8, 3, '#ffffff');
  if (slash) {
    px(ctx, 16, -46, 22, 20, pal.accent);
    px(ctx, 34, -42, 12, 12, '#fff6d0');
    px(ctx, 40, -36, 6, 6, pal.glow);
  }
}

function drawGearTinker(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, false, 17);
  torso(ctx, pal, -40, 22, 25);
  px(ctx, -9, -22, 18, 7, pal.secondary);
  px(ctx, -8, -34, 16, 3, pal.accent);
  arms(ctx, pal, -38, 0);
  face(ctx, pal, -54);
  px(ctx, -15, -64, 30, 16, pal.metal);
  px(ctx, -12, -60, 10, 9, pal.glow);
  px(ctx, 2, -60, 10, 9, pal.glow);
  px(ctx, -10, -58, 6, 5, '#1a1420');
  px(ctx, 4, -58, 6, 5, '#1a1420');
  px(ctx, -7, -74, 14, 10, pal.accent);
  px(ctx, -2, -82, 5, 9, pal.glow);
  px(ctx, -34, -50, 18, 32, pal.secondary);
  px(ctx, -32, -46, 14, 12, pal.metal);
  px(ctx, -30, -32, 10, 10, pal.glow);
  px(ctx, 14, -38, 24, 9, pal.metal);
  px(ctx, 36, -44, 10, 16, pal.accent);
  px(ctx, 42, -38, 5, 8, pal.glow);
  const gear = Math.floor(t * 8) % 2;
  px(ctx, -34, -32 + gear, 10, 10, pal.metal);
  px(ctx, -32, -20 - gear, 8, 8, pal.accent);
  px(ctx, -30, -54, 10, 10, pal.glow);
  px(ctx, 8, -18, 12, 6, pal.metal);
  px(ctx, -4, -18, 8, 5, pal.secondary);
  if (slash) {
    px(ctx, 16, -44, 22, 20, pal.accent);
    px(ctx, 34, -40, 12, 12, pal.glow);
    px(ctx, 28, -28, 8, 6, pal.metal);
  }
}

function drawWindDancer(ctx, pal, bob, slash, t) {
  const sway = Math.sin(t * 8) * 5;
  px(ctx, -32 + sway, -50, 16, 42, pal.cape);
  px(ctx, 16 - sway, -48, 16, 40, pal.glow);
  px(ctx, -28 + sway, -16, 12, 18, shade(pal.cape, 20));
  px(ctx, 20 - sway, -14, 12, 16, shade(pal.glow, -10));
  px(ctx, -36 + sway, -30, 10, 20, pal.accent);
  px(ctx, 28 - sway, -28, 10, 18, pal.accent);
  px(ctx, -24 + sway, -8, 8, 8, pal.glow);
  legs(ctx, pal, bob, false, 17);
  torso(ctx, pal, -40, 18, 24);
  px(ctx, -7, -28, 14, 3, pal.accent);
  arms(ctx, pal, -38, 0);
  face(ctx, pal, -54);
  px(ctx, -14, -64, 28, 12, pal.secondary);
  px(ctx, -9, -74, 18, 10, pal.accent);
  px(ctx, -3, -82, 7, 9, pal.glow);
  px(ctx, -20, -60, 7, 12, pal.cape);
  px(ctx, 13, -60, 7, 12, pal.glow);
  px(ctx, 14, -42, 24, 18, pal.metal);
  px(ctx, 16, -40, 20, 5, pal.glow);
  px(ctx, 20, -32, 12, 10, pal.accent);
  px(ctx, 32, -36, 6, 8, pal.glow);
  if (slash) {
    px(ctx, 16, -46, 26, 7, pal.glow);
    px(ctx, 40, -54, 8, 16, pal.accent);
    px(ctx, 30, -36, 14, 5, pal.glow);
    px(ctx, 46, -44, 6, 6, '#ffffff');
  }
}

function drawMagmaBrute(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, true, 22);
  px(ctx, -16, -12 + bob, 13, 7, shade(pal.secondary, -18));
  px(ctx, 3, -12 - bob, 13, 7, shade(pal.secondary, -18));
  px(ctx, -24, -54, 48, 38, pal.primary);
  px(ctx, -16, -44, 32, 14, pal.glow);
  px(ctx, -10, -40, 20, 8, pal.accent);
  px(ctx, -7, -34, 14, 10, '#ffefb0');
  px(ctx, slash ? 20 : 18, -36, 20, 22, pal.primary);
  px(ctx, slash ? 24 : 22, -32, 12, 12, pal.glow);
  px(ctx, -38, -36, 20, 22, pal.secondary);
  px(ctx, -36, -32, 12, 12, pal.glow);
  px(ctx, -18, -68, 36, 22, pal.secondary);
  px(ctx, -13, -58, 26, 8, '#2a1008');
  px(ctx, -10, -57, 8, 5, pal.glow);
  px(ctx, 2, -57, 8, 5, pal.glow);
  px(ctx, -12, -80, 24, 14, pal.glow);
  px(ctx, -6, -90, 12, 12, pal.accent);
  px(ctx, -2, -98, 5, 9, '#fff1c2');
  px(ctx, -22, -58, 8, 13, pal.accent);
  px(ctx, 14, -58, 8, 13, pal.accent);
  px(ctx, -10, -50, 20, 3, pal.accent);
  if (Math.sin(t * 11) > 0) {
    px(ctx, -4, -28, 7, 12, pal.accent);
    px(ctx, 9, -48, 5, 10, pal.glow);
    px(ctx, -14, -36, 4, 8, '#fff1c2');
  }
}

function drawPhantomBard(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -26, -48, 16, 38);
  px(ctx, -24, -16, 12, 14, shade(pal.cape, 18));
  legs(ctx, pal, bob, false, 17);
  torso(ctx, pal, -40, 21, 24);
  px(ctx, -8, -28, 16, 3, pal.accent);
  arms(ctx, pal, -38, 0);
  face(ctx, pal, -54);
  px(ctx, -16, -64, 32, 12, pal.secondary);
  px(ctx, -11, -76, 22, 12, pal.accent);
  px(ctx, -22, -72, 10, 14, pal.glow);
  px(ctx, 13, -74, 12, 10, pal.accent);
  px(ctx, -5, -84, 10, 10, pal.glow);
  px(ctx, -2, -90, 5, 7, '#ffe08a');
  px(ctx, 14, -44, 26, 24, pal.metal);
  px(ctx, 16, -42, 22, 7, pal.glow);
  px(ctx, 20, -32, 12, 12, pal.secondary);
  px(ctx, 24, -28, 5, 5, pal.accent);
  px(ctx, 36, -38, 5, 18, pal.metal);
  px(ctx, 18, -22, 16, 4, pal.secondary);
  const note = Math.sin(t * 9) * 3;
  px(ctx, 32, -54 + note, 6, 6, pal.accent);
  px(ctx, 40, -46 + note, 5, 10, pal.glow);
  px(ctx, 42, -38 + note, 4, 4, pal.accent);
  px(ctx, 28, -60 + note, 4, 4, pal.glow);
  if (slash) {
    px(ctx, 30, -46, 14, 14, pal.accent);
    px(ctx, 42, -42, 8, 8, pal.glow);
    px(ctx, 48, -36, 5, 5, '#ffe08a');
  }
}

function drawVoidWalker(ctx, pal, bob, slash, t) {
  const hover = Math.sin(t * 5) * 3;
  ctx.globalAlpha = 0.9;
  px(ctx, -22, -18 + hover, 44, 16, pal.secondary);
  px(ctx, -14, -12 + hover, 28, 10, pal.glow);
  px(ctx, -7, -7 + hover, 14, 5, '#7af0ff');
  px(ctx, -4, -4 + hover, 8, 3, '#ffffff');
  ctx.globalAlpha = 1;
  legs(ctx, pal, bob, false, 15);
  torso(ctx, pal, -42, 22, 26);
  px(ctx, -9, -38, 18, 12, pal.glow);
  px(ctx, -4, -34, 9, 6, '#7af0ff');
  arms(ctx, pal, -40, 0);
  px(ctx, 18, -30, 9, 8, pal.skin);
  face(ctx, pal, -56);
  px(ctx, -18, -68, 36, 18, pal.secondary);
  px(ctx, -9, -80, 18, 14, pal.glow);
  px(ctx, -4, -88, 10, 10, '#7af0ff');
  px(ctx, -2, -94, 5, 7, '#ffffff');
  px(ctx, 20, -46, 18, 18, pal.glow);
  px(ctx, 24, -42, 10, 10, '#7af0ff');
  px(ctx, 27, -38, 5, 5, '#ffffff');
  px(ctx, -24, -38, 10, 20, pal.secondary);
  px(ctx, -20, -50, 6, 8, pal.glow);
  if (slash) {
    px(ctx, 34, -48, 18, 18, pal.glow);
    px(ctx, 48, -42, 10, 10, '#7af0ff');
    px(ctx, 54, -36, 6, 6, '#ffffff');
  }
}

function drawBloomAlchemist(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -24, -46, 14, 34);
  legs(ctx, pal, bob, false, 17);
  torso(ctx, pal, -40, 21, 24);
  px(ctx, -9, -24, 18, 9, pal.secondary);
  px(ctx, -8, -32, 16, 3, pal.accent);
  arms(ctx, pal, -38, 0);
  face(ctx, pal, -54);
  px(ctx, -14, -64, 28, 12, pal.secondary);
  px(ctx, -22, -76, 12, 14, pal.accent);
  px(ctx, 10, -78, 12, 16, pal.glow);
  px(ctx, -9, -74, 18, 8, pal.accent);
  px(ctx, -4, -82, 10, 8, pal.glow);
  px(ctx, -2, -88, 5, 6, '#9dffb0');
  px(ctx, -28, -42, 14, 24, pal.secondary);
  px(ctx, -26, -38, 10, 12, pal.glow);
  px(ctx, 14, -40, 14, 22, pal.glow);
  px(ctx, 16, -36, 10, 12, pal.accent);
  px(ctx, 18, -46, 5, 8, pal.metal);
  px(ctx, -22, -22, 8, 10, pal.accent);
  const bubble = Math.sin(t * 8) * 2;
  px(ctx, 24, -50 + bubble, 7, 7, pal.accent);
  px(ctx, 32, -42 - bubble, 6, 6, pal.glow);
  px(ctx, 22, -30 + bubble, 5, 5, '#9dffb0');
  px(ctx, 28, -24 - bubble, 4, 4, pal.accent);
  if (slash) {
    px(ctx, 16, -44, 18, 18, pal.accent);
    px(ctx, 32, -40, 12, 12, pal.glow);
    px(ctx, 40, -34, 6, 6, '#9dffb0');
  }
}

function drawCrownSovereign(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -32, -54, 18, 46);
  px(ctx, -28, -20, 14, 20, shade(pal.cape, 16));
  px(ctx, -26, -56, 10, 8, shade(pal.cape, 22));
  legs(ctx, pal, bob, false, 19);
  px(ctx, -12, -22, 10, 7, pal.metal);
  px(ctx, 3, -22, 10, 7, pal.metal);
  torso(ctx, pal, -44, 26, 28);
  px(ctx, -11, -40, 22, 6, pal.accent);
  px(ctx, -8, -33, 16, 12, pal.metal);
  px(ctx, -4, -30, 9, 6, pal.glow);
  px(ctx, -9, -22, 18, 3, shade(pal.primary, -16));
  arms(ctx, pal, -42, slash ? 7 : 0);
  face(ctx, pal, -58);
  px(ctx, -14, -64, 28, 15, pal.metal);
  px(ctx, -18, -78, 36, 14, pal.accent);
  px(ctx, -16, -88, 7, 12, pal.accent);
  px(ctx, -3, -94, 7, 18, pal.glow);
  px(ctx, 9, -88, 7, 12, pal.accent);
  px(ctx, -1, -102, 5, 10, '#ffffff');
  px(ctx, -12, -82, 4, 6, pal.glow);
  px(ctx, 8, -82, 4, 6, pal.glow);
  px(ctx, -26, -46, 12, 14, pal.metal);
  px(ctx, 14, -46, 12, 14, pal.metal);
  px(ctx, -24, -44, 7, 5, pal.accent);
  px(ctx, 17, -44, 7, 5, pal.accent);
  if (slash) {
    px(ctx, 12, -44, 34, 7, pal.metal);
    px(ctx, 44, -50, 8, 18, pal.glow);
    px(ctx, 16, -50, 26, 3, pal.accent);
    px(ctx, 50, -44, 6, 8, '#ffffff');
  } else {
    px(ctx, 16, -54, 6, 38, pal.metal);
    px(ctx, 17, -60, 4, 8, pal.glow);
    px(ctx, 14, -18, 10, 5, pal.accent);
    px(ctx, 18, -48, 2, 10, '#ffffff');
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
  lancer: 34,
  archer: 28,
  golem: 16,
  magma: 14,
  crystal: 12,
  reaper: 16,
  paladin: 22,
  knight: 20,
  rogue: 16,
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

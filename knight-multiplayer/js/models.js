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
      px(ctx, -34, -66, 6, 34, pal.glow);
      px(ctx, -30, -64, 22, 14, pal.accent);
      px(ctx, -28, -60, 14, 7, pal.glow);
      px(ctx, -24, -56, 7, 4, '#ffffff');
      px(ctx, -18, -70, 4, 10, pal.accent);
    }
    if (key === 'night') {
      px(ctx, -30, -58, 16, 28, pal.secondary);
      px(ctx, -28, -52, 12, 9, shade(pal.secondary, 18));
      px(ctx, -8, -70, 16, 4, pal.glow);
    }
    if (key === 'gilded') {
      px(ctx, -32, -44, 12, 24, pal.accent);
      px(ctx, -30, -40, 8, 9, pal.glow);
      px(ctx, -36, -78, 6, 8, pal.accent);
      px(ctx, 30, -78, 6, 8, pal.accent);
    }
    if (key === 'triumph') {
      px(ctx, 22, -60, 6, 38, pal.glow);
      px(ctx, 18, -64, 12, 7, pal.accent);
      px(ctx, -10, -88, 20, 4, pal.accent);
      px(ctx, -4, -94, 8, 6, pal.glow);
      px(ctx, -40, -86, 8, 8, pal.accent);
      px(ctx, 32, -86, 8, 8, pal.accent);
    }
    if (key === 'banner') {
      px(ctx, -12, -28, 24, 4, pal.glow);
    }
  }
  if (model === 'paladin') {
    if (key === 'mythic' || key === 'dawn') {
      px(ctx, -10, -90, 20, 8, pal.glow);
      px(ctx, -4, -100, 8, 12, '#fff6d0');
      px(ctx, -12, -82, 5, 7, pal.accent);
      px(ctx, 7, -82, 5, 7, pal.accent);
      px(ctx, -16, -74, 4, 8, pal.glow);
      px(ctx, 12, -74, 4, 8, pal.glow);
    }
    if (key === 'cinder') {
      px(ctx, -38, -48, 16, 30, pal.secondary);
      px(ctx, -36, -42, 11, 11, pal.glow);
      px(ctx, -6, -78, 12, 6, pal.accent);
    }
    if (key === 'gilded') {
      px(ctx, -36, -46, 14, 26, pal.accent);
      px(ctx, -34, -40, 9, 9, pal.metal);
      px(ctx, 18, -70, 8, 10, pal.accent);
    }
    if (key === 'dawn') {
      px(ctx, -8, -42, 16, 8, pal.glow);
      px(ctx, 20, -78, 10, 12, pal.accent);
    }
  }
  if (model === 'lancer') {
    px(ctx, 10, -42, 18, 3, pal.glow);
    px(ctx, -20, -70, 4, 12, pal.accent);
    px(ctx, 16, -70, 4, 12, pal.accent);
    if (key === 'gilded') {
      px(ctx, -28, -44, 12, 24, pal.accent);
      px(ctx, 30, -48, 9, 9, pal.glow);
      px(ctx, -26, -86, 6, 10, pal.accent);
      px(ctx, 20, -86, 6, 10, pal.accent);
    }
    if (key === 'night') {
      px(ctx, -30, -58, 14, 26, pal.secondary);
      px(ctx, -8, -72, 16, 3, pal.glow);
    }
    if (key === 'aurora') {
      px(ctx, -22, -86, 9, 18, pal.glow);
      px(ctx, 15, -86, 9, 18, pal.accent);
      px(ctx, -8, -82, 16, 3, pal.glow);
      px(ctx, 34, -58, 8, 8, pal.glow);
    }
    if (key === 'mythic') {
      px(ctx, -12, -90, 24, 6, pal.accent);
      px(ctx, 34, -58, 12, 12, pal.glow);
      px(ctx, 36, -54, 7, 7, '#ffffff');
      px(ctx, -4, -98, 8, 8, pal.glow);
      px(ctx, -30, -86, 8, 10, pal.accent);
      px(ctx, 22, -86, 8, 10, pal.accent);
    }
  }
  if (model === 'archer') {
    if (key === 'mythic' || key === 'storm') {
      px(ctx, -22, -74, 9, 16, pal.accent);
      px(ctx, 15, -72, 9, 12, pal.glow);
      px(ctx, -7, -80, 14, 5, pal.accent);
      px(ctx, 28, -64, 6, 10, pal.glow);
    }
    if (key === 'night') {
      px(ctx, -30, -52, 14, 26, pal.secondary);
      px(ctx, -10, -70, 20, 4, pal.glow);
    }
    if (key === 'gilded') {
      px(ctx, -26, -48, 10, 24, pal.accent);
      px(ctx, 32, -42, 7, 12, pal.glow);
      px(ctx, -8, -78, 16, 4, pal.accent);
    }
    if (key === 'storm') {
      px(ctx, 28, -70, 8, 10, pal.glow);
      px(ctx, -20, -70, 8, 8, pal.accent);
    }
  }
  if (model === 'rogue') {
    if (key === 'obsidian' || key === 'mythic') {
      px(ctx, -12, -54, 24, 6, pal.glow);
      px(ctx, 14, -36, 12, 5, '#f4f7ff');
      px(ctx, -18, -70, 10, 8, pal.secondary);
      px(ctx, 20, -48, 8, 18, pal.glow);
    }
    if (key === 'violet') {
      px(ctx, -32, -46, 14, 30, pal.glow);
      px(ctx, 18, -44, 14, 7, pal.accent);
      px(ctx, 28, -40, 8, 5, pal.glow);
    }
    if (key === 'gilded') {
      px(ctx, 13, -42, 7, 28, pal.accent);
      px(ctx, 22, -40, 7, 28, pal.metal);
      px(ctx, 14, -46, 5, 6, pal.glow);
      px(ctx, 23, -44, 5, 6, pal.glow);
    }
    if (key === 'violet') {
      px(ctx, -10, -76, 20, 4, pal.glow);
      px(ctx, 26, -36, 10, 6, pal.accent);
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
    if (key === 'bloom') px(ctx, 18, -78, 8, 8, pal.accent);
    if (key === 'mythic') px(ctx, -6, -90, 12, 6, pal.glow);
  }
  if (model === 'golem') {
    if (key === 'mythic') {
      px(ctx, -7, -52, 14, 7, pal.accent);
      px(ctx, -10, -76, 20, 5, pal.accent);
    }
    if (key === 'cobalt') px(ctx, -5, -38, 10, 7, pal.glow);
    if (key === 'gilded') px(ctx, -20, -50, 40, 4, pal.accent);
    if (key === 'rust') px(ctx, -28, -36, 8, 14, pal.secondary);
    if (key === 'mythic') px(ctx, -16, -84, 32, 4, pal.glow);
  }
  if (model === 'monk') {
    if (key === 'mythic') {
      px(ctx, -7, -70, 14, 4, pal.accent);
      px(ctx, -4, -76, 8, 6, pal.glow);
    }
    if (key === 'cloud') px(ctx, 16, -34, 12, 9, pal.glow);
    if (key === 'gilded') px(ctx, -9, -34, 18, 3, pal.accent);
    if (key === 'night') px(ctx, 14, -42, 10, 22, pal.secondary);
    if (key === 'mythic') px(ctx, -12, -80, 24, 4, pal.glow);
  }
  if (model === 'mage') {
    if (key === 'mythic') {
      px(ctx, -5, -90, 10, 7, pal.accent);
      px(ctx, -8, -84, 16, 3, pal.glow);
    }
    if (key === 'pearl') px(ctx, 13, -78, 13, 11, '#ffffff');
    if (key === 'gilded') px(ctx, 15, -62, 4, 24, pal.accent);
    if (key === 'abyss') px(ctx, -24, -40, 10, 20, pal.secondary);
    if (key === 'mythic') px(ctx, -10, -96, 20, 5, pal.glow);
  }
  if (model === 'reaper') {
    if (key === 'mythic') {
      px(ctx, -9, -80, 18, 4, pal.accent);
      px(ctx, 28, -78, 8, 6, pal.glow);
    }
    if (key === 'wisp') px(ctx, 26, -70, 8, 8, pal.glow);
    if (key === 'gilded') px(ctx, 15, -62, 4, 24, pal.accent);
    if (key === 'night') px(ctx, -28, -44, 12, 24, pal.secondary);
    if (key === 'mythic') px(ctx, 32, -84, 10, 8, pal.accent);
  }
  if (model === 'crystal') {
    if (key === 'mythic') {
      px(ctx, -5, -84, 10, 7, pal.accent);
      px(ctx, -8, -78, 16, 3, pal.glow);
    }
    if (key === 'prism') px(ctx, -26, -40, 10, 16, pal.glow);
    if (key === 'gilded') px(ctx, -28, -44, 12, 20, pal.accent);
    if (key === 'obsidian') px(ctx, 14, -36, 10, 18, pal.secondary);
    if (key === 'mythic') px(ctx, -8, -90, 16, 6, pal.glow);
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
    if (key === 'mythic') px(ctx, -8, -90, 16, 5, pal.accent);
  }
  if (model === 'cleric') {
    if (key === 'mythic') {
      px(ctx, -9, -90, 18, 5, pal.accent);
      px(ctx, -4, -96, 8, 6, pal.glow);
    }
    if (key === 'dawn') px(ctx, 11, -76, 13, 11, pal.glow);
    if (key === 'gilded') px(ctx, -7, -36, 14, 4, pal.accent);
    if (key === 'dusk') px(ctx, -24, -42, 10, 20, pal.secondary);
    if (key === 'mythic') px(ctx, -12, -100, 24, 5, pal.glow);
  }
  if (model === 'tinker') {
    if (key === 'mythic') {
      px(ctx, -7, -78, 14, 4, pal.accent);
      px(ctx, -4, -84, 8, 6, pal.glow);
    }
    if (key === 'neon') px(ctx, -10, -56, 8, 7, pal.glow);
    if (key === 'gilded') px(ctx, 13, -36, 18, 4, pal.accent);
    if (key === 'oil') px(ctx, -32, -34, 10, 16, pal.secondary);
    if (key === 'mythic') px(ctx, -10, -88, 20, 5, pal.accent);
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
    if (key === 'mythic') px(ctx, -10, -86, 20, 5, pal.glow);
  }
  if (model === 'magma') {
    if (key === 'mythic') {
      px(ctx, -7, -84, 14, 5, pal.accent);
      px(ctx, -4, -90, 8, 6, pal.glow);
    }
    if (key === 'flare') px(ctx, -5, -38, 10, 7, pal.glow);
    if (key === 'gilded') px(ctx, 20, -30, 10, 10, pal.accent);
    if (key === 'obsidian') px(ctx, -30, -40, 10, 16, pal.secondary);
    if (key === 'mythic') px(ctx, -10, -96, 20, 6, pal.glow);
  }
  if (model === 'bard') {
    if (key === 'mythic') {
      px(ctx, -7, -80, 14, 4, pal.accent);
      px(ctx, 30, -52, 8, 8, pal.glow);
    }
    if (key === 'encore') px(ctx, 30, -48, 7, 7, pal.glow);
    if (key === 'gilded') px(ctx, 13, -40, 18, 4, pal.accent);
    if (key === 'night') px(ctx, -24, -40, 10, 20, pal.secondary);
    if (key === 'mythic') px(ctx, -8, -88, 16, 5, pal.accent);
  }
  if (model === 'void') {
    if (key === 'mythic') {
      px(ctx, -7, -86, 14, 4, pal.accent);
      px(ctx, 22, -48, 12, 12, pal.glow);
    }
    if (key === 'rift') px(ctx, 18, -40, 12, 12, pal.glow);
    if (key === 'gilded') px(ctx, -7, -36, 14, 4, pal.accent);
    if (key === 'night') px(ctx, -24, -38, 10, 20, pal.secondary);
    if (key === 'mythic') px(ctx, -8, -94, 16, 5, pal.glow);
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
    if (key === 'mythic') px(ctx, -8, -90, 16, 5, pal.accent);
  }
  if (model === 'king') {
    if (key === 'mythic') {
      px(ctx, -12, -94, 24, 4, pal.accent);
      px(ctx, -4, -100, 8, 6, pal.glow);
    }
    if (key === 'exile') px(ctx, -26, -50, 12, 24, pal.secondary);
    if (key === 'gilded') px(ctx, 16, -48, 5, 26, pal.accent);
    if (key === 'aurora') px(ctx, -20, -70, 8, 12, pal.glow);
    if (key === 'mythic') px(ctx, -14, -104, 28, 5, pal.glow);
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
  const sway = Math.sin(t * 5.4) * 2.4;
  cape(ctx, pal, t, -34, -52, 18, 44);
  px(ctx, -32 + sway, -16, 14, 16, shade(pal.cape, -18));
  px(ctx, -30, -54, 12, 8, shade(pal.cape, 22));
  px(ctx, -27, -51, 7, 3, pal.accent);
  legs(ctx, pal, bob, false, 20);
  px(ctx, -13, -26, 11, 9, pal.metal);
  px(ctx, 3, -26, 11, 9, pal.metal);
  px(ctx, -12, -20, 9, 3, shade(pal.metal, -22));
  px(ctx, 4, -20, 9, 3, shade(pal.metal, -22));
  px(ctx, -14, -8 + bob, 12, 6, shade(pal.secondary, -28));
  px(ctx, 2, -8 - bob, 12, 6, shade(pal.secondary, -28));
  px(ctx, -12, -4 + bob, 3, 3, pal.accent);
  px(ctx, 8, -4 - bob, 3, 3, pal.accent);
  torso(ctx, pal, -44, 28, 28);
  px(ctx, -12, -40, 24, 5, pal.accent);
  px(ctx, -8, -34, 16, 13, pal.metal);
  px(ctx, -5, -31, 10, 8, pal.glow);
  px(ctx, -2, -28, 4, 4, '#ffffff');
  px(ctx, -10, -22, 20, 3, shade(pal.primary, -18));
  px(ctx, -6, -18, 12, 2, pal.accent);
  arms(ctx, pal, -42, slash ? 8 : 0);
  px(ctx, -26, -48, 12, 15, pal.metal);
  px(ctx, 14, -48, 12, 15, pal.metal);
  px(ctx, -24, -46, 8, 6, pal.accent);
  px(ctx, 16, -46, 8, 6, pal.accent);
  px(ctx, -25, -50, 6, 5, pal.glow);
  px(ctx, 19, -50, 6, 5, pal.glow);
  px(ctx, -23, -37, 5, 9, shade(pal.metal, -16));
  px(ctx, 18, -37, 5, 9, shade(pal.metal, -16));
  face(ctx, pal, -58);
  px(ctx, -14, -64, 28, 16, pal.metal);
  px(ctx, -12, -58, 24, 6, '#152033');
  px(ctx, -10, -57, 8, 3, pal.glow);
  px(ctx, 2, -57, 8, 3, pal.glow);
  px(ctx, -8, -56, 2, 1, '#ffffff');
  px(ctx, 4, -56, 2, 1, '#ffffff');
  px(ctx, -22, -74, 9, 20, pal.accent);
  px(ctx, 13, -74, 9, 20, pal.accent);
  px(ctx, -30, -84, 10, 12, pal.accent);
  px(ctx, 20, -84, 10, 12, pal.accent);
  px(ctx, -38, -92, 10, 10, shade(pal.accent, 24));
  px(ctx, 28, -92, 10, 10, shade(pal.accent, 24));
  px(ctx, -42, -86, 5, 6, pal.glow);
  px(ctx, 37, -86, 5, 6, pal.glow);
  px(ctx, -7, -74, 14, 8, pal.accent);
  px(ctx, -4, -82, 8, 10, pal.glow);
  px(ctx, -1, -90, 3, 9, '#ffffff');
  px(ctx, -42, -80, 7, 6, shade(pal.accent, 18));
  px(ctx, 35, -80, 7, 6, shade(pal.accent, 18));
  px(ctx, -45, -74, 5, 7, pal.glow);
  px(ctx, 40, -74, 5, 7, pal.glow);
  px(ctx, -18, -70, 6, 8, pal.metal);
  px(ctx, 12, -70, 6, 8, pal.metal);
  px(ctx, -16, -36, 4, 10, pal.glow);
  px(ctx, 12, -36, 4, 10, pal.glow);
  px(ctx, -36, -44, 16, 30, pal.secondary);
  px(ctx, -34, -42, 12, 26, pal.metal);
  px(ctx, -31, -36, 8, 14, pal.accent);
  px(ctx, -29, -32, 4, 8, pal.glow);
  px(ctx, -28, -28, 2, 3, '#ffffff');
  px(ctx, -33, -18, 10, 4, shade(pal.metal, -20));
  px(ctx, -32, -46, 4, 4, pal.glow);
  if (slash) {
    px(ctx, 12, -42, 40, 7, pal.metal);
    px(ctx, 50, -50, 9, 18, pal.glow);
    px(ctx, 16, -46, 32, 3, pal.glow);
    px(ctx, 20, -32, 28, 3, pal.accent);
    px(ctx, 46, -40, 14, 4, '#ffffff');
    px(ctx, 58, -46, 6, 12, pal.accent);
    px(ctx, 18, -52, 12, 3, pal.glow);
    px(ctx, 28, -28, 16, 3, pal.glow);
  } else {
    px(ctx, 17, -58, 7, 42, pal.metal);
    px(ctx, 15, -18, 11, 5, pal.accent);
    px(ctx, 18, -64, 5, 8, pal.glow);
    px(ctx, 16, -42, 9, 2, shade(pal.metal, -18));
    px(ctx, 16, -30, 9, 2, shade(pal.metal, 14));
    px(ctx, 19, -54, 2, 10, '#ffffff');
    px(ctx, 20, -68, 3, 5, pal.accent);
  }
}

function drawEmberPaladin(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t * 0.9, -36, -54, 20, 48);
  px(ctx, -34, -18, 16, 18, shade(pal.cape, -16));
  legs(ctx, pal, bob, true, 21);
  px(ctx, -15, -27, 13, 10, pal.metal);
  px(ctx, 3, -27, 13, 10, pal.metal);
  px(ctx, -16, -10 + bob, 14, 7, shade(pal.secondary, -24));
  px(ctx, 2, -10 - bob, 14, 7, shade(pal.secondary, -24));
  torso(ctx, pal, -46, 32, 30);
  px(ctx, -14, -42, 28, 6, pal.accent);
  px(ctx, -10, -35, 20, 14, pal.metal);
  px(ctx, -6, -32, 12, 9, pal.glow);
  px(ctx, -3, -29, 6, 5, '#fff1c2');
  px(ctx, -12, -22, 24, 4, shade(pal.primary, -20));
  px(ctx, -8, -18, 16, 2, pal.accent);
  arms(ctx, pal, -44, slash ? 9 : 0);
  px(ctx, -28, -50, 14, 16, pal.metal);
  px(ctx, 14, -50, 14, 16, pal.metal);
  px(ctx, -26, -48, 9, 7, pal.glow);
  px(ctx, 17, -48, 9, 7, pal.glow);
  px(ctx, -25, -39, 6, 10, shade(pal.metal, -18));
  px(ctx, 19, -39, 6, 10, shade(pal.metal, -18));
  face(ctx, pal, -60);
  px(ctx, -15, -66, 30, 17, pal.metal);
  px(ctx, -12, -60, 24, 6, '#2a1810');
  px(ctx, -10, -59, 8, 3, pal.glow);
  px(ctx, 2, -59, 8, 3, pal.glow);
  px(ctx, -14, -76, 28, 12, pal.glow);
  px(ctx, -8, -86, 16, 12, '#ffefb0');
  px(ctx, -3, -96, 6, 12, '#ffffff');
  px(ctx, -12, -80, 5, 7, pal.accent);
  px(ctx, 7, -80, 5, 7, pal.accent);
  px(ctx, -18, -70, 4, 8, pal.glow);
  px(ctx, 14, -70, 4, 8, pal.glow);
  px(ctx, -20, -88, 6, 10, pal.accent);
  px(ctx, 14, -88, 6, 10, pal.accent);
  px(ctx, -22, -80, 4, 6, pal.glow);
  px(ctx, 18, -80, 4, 6, pal.glow);
  px(ctx, -8, -38, 16, 8, '#3a1810');
  px(ctx, -6, -36, 4, 4, pal.glow);
  px(ctx, 2, -36, 4, 4, pal.accent);
  px(ctx, -2, -34, 4, 3, '#fff1c2');
  px(ctx, -40, -48, 20, 36, pal.secondary);
  px(ctx, -38, -46, 16, 32, pal.metal);
  px(ctx, -34, -40, 11, 18, pal.accent);
  px(ctx, -32, -36, 8, 13, pal.glow);
  px(ctx, -30, -32, 4, 6, '#fff1c2');
  px(ctx, -36, -16, 14, 5, shade(pal.metal, -22));
  px(ctx, -35, -50, 6, 5, pal.glow);
  for (let i = 0; i < 11; i++) {
    const fy = -16 - ((t * 26 + i * 5) % 46);
    px(ctx, -20 + i * 5, fy, 2, 8, i % 2 ? pal.glow : pal.accent);
    if (i % 3 === 0) px(ctx, -18 + i * 5, fy - 5, 2, 4, '#fff1c2');
  }
  if (slash) {
    px(ctx, 14, -44, 24, 22, pal.metal);
    px(ctx, 36, -54, 17, 34, pal.glow);
    px(ctx, 38, -50, 13, 26, '#fff1c2');
    px(ctx, 34, -60, 9, 9, pal.accent);
    px(ctx, 48, -42, 8, 12, '#ffffff');
    px(ctx, 30, -28, 12, 5, pal.accent);
    px(ctx, 42, -24, 8, 4, pal.glow);
  } else {
    px(ctx, 17, -58, 8, 42, pal.secondary);
    px(ctx, 4, -68, 32, 22, pal.metal);
    px(ctx, 8, -66, 24, 12, pal.glow);
    px(ctx, 16, -62, 10, 8, '#fff1c2');
    px(ctx, 18, -76, 7, 10, pal.accent);
    px(ctx, 20, -84, 4, 9, '#ffffff');
    px(ctx, 12, -52, 18, 3, shade(pal.metal, -16));
    px(ctx, 10, -48, 6, 4, pal.glow);
    px(ctx, 28, -48, 6, 4, pal.glow);
  }
}

function drawFrostLancer(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -28, -52, 16, 42);
  px(ctx, -26, -18, 12, 16, shade(pal.cape, 16));
  legs(ctx, pal, bob, false, 20);
  px(ctx, -13, -24, 10, 8, pal.metal);
  px(ctx, 3, -24, 10, 8, pal.metal);
  px(ctx, -12, -8 + bob, 10, 5, shade(pal.secondary, -20));
  px(ctx, 2, -8 - bob, 10, 5, shade(pal.secondary, -20));
  torso(ctx, pal, -44, 24, 28);
  px(ctx, -11, -40, 22, 5, pal.accent);
  px(ctx, -13, -48, 26, 8, '#e8f7ff');
  px(ctx, -10, -46, 20, 3, pal.glow);
  px(ctx, -9, -24, 18, 3, shade(pal.primary, -16));
  arms(ctx, pal, -42, slash ? 11 : 4);
  px(ctx, -22, -47, 10, 13, pal.metal);
  px(ctx, 12, -47, 10, 13, pal.metal);
  px(ctx, -20, -45, 6, 5, pal.glow);
  px(ctx, 14, -45, 6, 5, pal.glow);
  face(ctx, pal, -58);
  px(ctx, -14, -64, 28, 16, pal.metal);
  px(ctx, -11, -58, 22, 5, '#163044');
  px(ctx, -9, -57, 7, 3, pal.glow);
  px(ctx, 2, -57, 7, 3, pal.glow);
  px(ctx, -24, -80, 9, 24, pal.accent);
  px(ctx, 15, -80, 9, 24, pal.accent);
  px(ctx, -32, -90, 8, 12, pal.glow);
  px(ctx, 24, -90, 8, 12, pal.glow);
  px(ctx, -34, -84, 4, 7, '#ffffff');
  px(ctx, 30, -84, 4, 7, '#ffffff');
  px(ctx, -5, -82, 10, 18, pal.glow);
  px(ctx, -2, -92, 4, 12, '#ffffff');
  px(ctx, -18, -72, 8, 10, pal.glow);
  px(ctx, 10, -72, 8, 10, pal.glow);
  px(ctx, -16, -50, 6, 8, '#e8f7ff');
  px(ctx, 10, -50, 6, 8, '#e8f7ff');
  px(ctx, -10, -30, 20, 3, pal.glow);
  px(ctx, -28, -42, 13, 24, pal.secondary);
  px(ctx, -26, -40, 9, 20, pal.metal);
  px(ctx, -24, -34, 5, 9, pal.glow);
  const reach = slash ? 26 : 22;
  px(ctx, 8, -42, 10, 10, pal.skin);
  px(ctx, 16, -41, reach, 8, pal.metal);
  px(ctx, 16, -39, reach, 3, shade(pal.metal, -24));
  px(ctx, 16, -43, reach, 2, '#ffffff');
  px(ctx, 16 + reach, -52, 14, 28, pal.glow);
  px(ctx, 18 + reach, -48, 10, 18, '#ffffff');
  px(ctx, 15 + reach, -60, 6, 11, pal.accent);
  px(ctx, 24 + reach, -60, 6, 11, pal.accent);
  px(ctx, 19 + reach, -68, 6, 10, '#ffffff');
  px(ctx, 20 + reach, -40, 6, 6, pal.accent);
  px(ctx, 17 + reach, -28, 9, 7, pal.glow);
  px(ctx, 18 + reach, -22, 6, 4, '#ffffff');
  if (slash) {
    px(ctx, 16, -30, reach, 3, pal.accent);
    ctx.globalAlpha = 0.46;
    px(ctx, 14, -46, reach + 10, 20, pal.glow);
    ctx.globalAlpha = 1;
    px(ctx, 20 + reach, -54, 9, 5, '#ffffff');
    px(ctx, 12, -50, 10, 4, pal.accent);
  }
  for (let i = 0; i < 11; i++) {
    px(ctx, -30 + i * 3, -28 - ((t * 14 + i * 5) % 32), 2, 2, pal.glow);
    if (i % 2 === 0) px(ctx, 6 + i * 2, -18 - ((t * 10 + i * 4) % 18), 2, 2, '#ffffff');
  }
}

function drawStormArcher(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t * 1.15, -28, -48, 16, 36);
  px(ctx, -26, -16, 12, 14, shade(pal.cape, 18));
  legs(ctx, pal, bob, false, 19);
  px(ctx, -12, -22, 9, 7, pal.metal);
  px(ctx, 3, -22, 9, 7, pal.metal);
  torso(ctx, pal, -42, 22, 26);
  px(ctx, -11, -38, 22, 4, pal.accent);
  px(ctx, -9, -28, 18, 3, shade(pal.primary, 18));
  arms(ctx, pal, -40, slash ? 8 : 0);
  px(ctx, -22, -44, 9, 13, pal.primary);
  px(ctx, 13, -44, 9, 13, pal.primary);
  face(ctx, pal, -56);
  px(ctx, -15, -64, 30, 15, pal.secondary);
  px(ctx, -13, -60, 26, 6, pal.primary);
  px(ctx, -22, -72, 13, 10, pal.accent);
  px(ctx, 11, -72, 12, 9, pal.glow);
  px(ctx, -26, -68, 7, 7, pal.glow);
  px(ctx, 20, -66, 6, 6, pal.accent);
  px(ctx, -7, -76, 14, 8, pal.accent);
  px(ctx, -4, -84, 7, 9, pal.glow);
  px(ctx, -1, -90, 3, 7, '#ffe56a');
  px(ctx, -28, -78, 8, 6, pal.glow);
  px(ctx, 22, -76, 8, 6, pal.accent);
  px(ctx, -18, -46, 6, 8, pal.glow);
  px(ctx, 12, -46, 6, 8, pal.accent);
  px(ctx, -8, -34, 16, 4, pal.glow);
  px(ctx, -26, -48, 10, 30, pal.accent);
  px(ctx, -28, -44, 5, 20, pal.metal);
  px(ctx, -24, -38, 5, 20, pal.secondary);
  px(ctx, -25, -34, 4, 14, pal.glow);
  px(ctx, -27, -52, 4, 11, pal.metal);
  px(ctx, -23, -28, 3, 9, '#ffe56a');
  px(ctx, -20, -54, 3, 8, pal.glow);
  ctx.strokeStyle = pal.metal;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(20, -36, 22, -1.55, 1.55);
  ctx.stroke();
  ctx.strokeStyle = pal.glow;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(20, -58);
  ctx.lineTo(slash ? 40 : 20, -36);
  ctx.lineTo(20, -14);
  ctx.stroke();
  px(ctx, 14, -40, 10, 11, pal.skin);
  px(ctx, 16, -38, 6, 6, pal.accent);
  px(ctx, 36, -40, 6, 11, pal.glow);
  px(ctx, 18, -58, 4, 4, pal.metal);
  px(ctx, 18, -16, 4, 4, pal.metal);
  px(ctx, 34, -58, 5, 8, pal.accent);
  px(ctx, 34, -18, 5, 8, pal.accent);
  if (slash) {
    px(ctx, 26, -38, 36, 4, pal.glow);
    px(ctx, 60, -46, 9, 14, pal.accent);
    px(ctx, 32, -46, 4, 3, '#ffe56a');
    px(ctx, 44, -30, 4, 3, '#ffe56a');
    px(ctx, 52, -40, 5, 3, '#ffffff');
    px(ctx, 64, -38, 6, 6, '#ffffff');
    px(ctx, 38, -44, 3, 9, pal.glow);
    px(ctx, 48, -34, 8, 2, '#ffe56a');
  }
  if (Math.sin(t * 14) > 0.2) {
    px(ctx, 22, -62, 3, 13, pal.glow);
    px(ctx, 30, -22, 3, 12, pal.accent);
    px(ctx, 8, -28, 3, 10, '#ffe56a');
    px(ctx, 38, -52, 3, 9, pal.glow);
    px(ctx, 12, -48, 2, 7, '#ffffff');
    px(ctx, 26, -70, 2, 6, pal.glow);
  }
}

function drawShadowRogue(ctx, pal, bob, slash, t) {
  const scarf = Math.sin(t * 8) * 3.4;
  cape(ctx, pal, t * 1.25, -34, -48, 14, 34);
  px(ctx, -30, -16, 11, 14, shade(pal.cape, 20));
  px(ctx, 10 + scarf, -42, 18, 7, pal.cape);
  px(ctx, 24 + scarf, -38, 12, 6, shade(pal.cape, 24));
  px(ctx, 32 + scarf, -34, 8, 4, pal.glow);
  legs(ctx, pal, bob, false, 19);
  px(ctx, -12, -22, 9, 7, pal.metal);
  px(ctx, 3, -22, 9, 7, pal.metal);
  torso(ctx, pal, -42, 20, 26);
  px(ctx, -10, -38, 20, 4, pal.accent);
  px(ctx, -8, -28, 16, 3, shade(pal.primary, 22));
  arms(ctx, pal, -40, slash ? 7 : 0);
  px(ctx, -22, -41, 9, 17, shade(pal.primary, 22));
  px(ctx, -22, -25, 9, 6, pal.skin);
  px(ctx, -21, -40, 7, 4, pal.metal);
  face(ctx, pal, -56);
  px(ctx, -15, -66, 30, 20, pal.secondary);
  px(ctx, -13, -58, 26, 13, pal.primary);
  px(ctx, -18, -68, 36, 4, pal.glow);
  px(ctx, -11, -42, 22, 4, pal.accent);
  px(ctx, -10, -53, 8, 4, '#f4f0ff');
  px(ctx, 2, -53, 8, 4, '#f4f0ff');
  px(ctx, -8, -52, 3, 2, pal.glow);
  px(ctx, 4, -52, 3, 2, pal.glow);
  px(ctx, -22, -42, 16, 12, shade(pal.cape, 48));
  px(ctx, 11, -32, 12, 15, pal.secondary);
  px(ctx, -17, -28, 9, 11, pal.metal);
  px(ctx, -16, -72, 12, 8, shade(pal.secondary, 24));
  px(ctx, -9, -48, 18, 3, pal.secondary);
  px(ctx, -6, -74, 12, 4, pal.glow);
  px(ctx, -20, -62, 4, 14, pal.glow);
  px(ctx, 16, -62, 4, 14, pal.glow);
  px(ctx, -16, -70, 32, 2, '#f4f7ff');
  px(ctx, -8, -36, 16, 3, pal.glow);
  px(ctx, 18, -28, 8, 10, pal.metal);
  px(ctx, -24, -34, 8, 10, pal.metal);
  if (slash) {
    px(ctx, 10, -42, 32, 5, '#f4f7ff');
    px(ctx, 8, -24, 32, 5, pal.glow);
    px(ctx, 40, -50, 7, 16, pal.accent);
    px(ctx, 38, -32, 7, 16, pal.accent);
    px(ctx, 46, -46, 4, 5, '#ffffff');
    px(ctx, 44, -28, 4, 5, '#ffffff');
    px(ctx, 18, -46, 14, 2, pal.glow);
    px(ctx, 22, -20, 12, 2, pal.accent);
  } else {
    px(ctx, 14, -44, 6, 32, '#f4f7ff');
    px(ctx, 24, -42, 6, 32, '#d7def0');
    px(ctx, 13, -14, 8, 5, pal.accent);
    px(ctx, 23, -12, 8, 5, pal.accent);
    px(ctx, 15, -46, 4, 6, pal.glow);
    px(ctx, 25, -44, 4, 6, pal.glow);
    px(ctx, 16, -38, 2, 18, '#ffffff');
    px(ctx, 26, -36, 2, 18, '#ffffff');
    px(ctx, 12, -48, 4, 4, pal.accent);
    px(ctx, 28, -46, 4, 4, pal.accent);
  }
  ctx.globalAlpha = 0.42;
  px(ctx, -38, -44, 16, 36, pal.glow);
  px(ctx, -34, -22, 11, 18, pal.primary);
  px(ctx, -32, -52, 9, 9, pal.secondary);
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
  px(ctx, -26, -86, 11, 28, pal.accent);
  px(ctx, 15, -86, 11, 28, pal.accent);
  px(ctx, -36, -98, 12, 14, pal.glow);
  px(ctx, 24, -98, 12, 14, pal.glow);
  px(ctx, -40, -92, 6, 8, pal.primary);
  px(ctx, 34, -92, 6, 8, pal.primary);
  px(ctx, -20, -86, 6, 10, shade(pal.accent, 20));
  px(ctx, 14, -86, 6, 10, shade(pal.accent, 20));
  px(ctx, -34, -86, 5, 6, pal.primary);
  px(ctx, 29, -86, 5, 6, pal.primary);
  px(ctx, -11, -74, 22, 9, pal.glow);
  px(ctx, -7, -80, 14, 8, pal.accent);
  px(ctx, -2, -86, 5, 6, '#f0d36a');
  px(ctx, -30, -70, 8, 10, pal.primary);
  px(ctx, 22, -70, 8, 10, pal.primary);
  px(ctx, -8, -46, 16, 6, pal.glow);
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
  legs(ctx, pal, bob, true, 20);
  px(ctx, -18, -22, 14, 10, pal.secondary);
  px(ctx, 4, -22, 14, 10, pal.secondary);
  px(ctx, -17, -12 + bob, 13, 8, shade(pal.secondary, -20));
  px(ctx, 4, -12 - bob, 13, 8, shade(pal.secondary, -20));
  px(ctx, -16, -6 + bob, 4, 4, pal.metal);
  px(ctx, 12, -6 - bob, 4, 4, pal.metal);
  px(ctx, -24, -54, 48, 34, pal.primary);
  px(ctx, -22, -52, 44, 8, shade(pal.primary, 22));
  px(ctx, -14, -44, 28, 16, pal.metal);
  px(ctx, -7, -40, 14, 10, pal.glow);
  px(ctx, -3, -36, 7, 5, '#ffffff');
  px(ctx, -20, -28, 8, 4, shade(pal.primary, -18));
  px(ctx, 12, -28, 8, 4, shade(pal.primary, -18));
  px(ctx, -32, -52, 14, 22, pal.secondary);
  px(ctx, 18, -52, 14, 22, pal.secondary);
  px(ctx, slash ? 22 : 20, -36, 20, 20, pal.secondary);
  px(ctx, -40, -36, 20, 20, pal.secondary);
  px(ctx, slash ? 26 : 24, -32, 12, 12, pal.metal);
  px(ctx, -38, -32, 12, 12, pal.metal);
  px(ctx, slash ? 30 : 28, -28, 6, 6, pal.glow);
  px(ctx, -36, -28, 6, 6, pal.glow);
  px(ctx, -18, -70, 36, 22, pal.metal);
  px(ctx, -13, -60, 26, 8, '#1a2430');
  px(ctx, -10, -59, 8, 5, pal.glow);
  px(ctx, 2, -59, 8, 5, pal.glow);
  px(ctx, -10, -78, 20, 10, pal.accent);
  px(ctx, -5, -86, 10, 8, pal.glow);
  px(ctx, -2, -92, 4, 7, '#ffffff');
  px(ctx, -22, -60, 7, 7, shade(pal.metal, -20));
  px(ctx, 15, -60, 7, 7, shade(pal.metal, -20));
  px(ctx, -28, -58, 9, 12, pal.secondary);
  px(ctx, 19, -58, 9, 12, pal.secondary);
  px(ctx, -8, -48, 16, 3, shade(pal.metal, -18));
  px(ctx, -12, -34, 4, 8, shade(pal.primary, -24));
  px(ctx, 8, -32, 3, 7, shade(pal.primary, -24));
  px(ctx, -26, -64, 8, 8, pal.accent);
  px(ctx, 18, -64, 8, 8, pal.accent);
  px(ctx, -6, -46, 12, 4, pal.glow);
  px(ctx, -20, -18, 8, 6, pal.metal);
  px(ctx, 12, -18, 8, 6, pal.metal);
  if (Math.sin(t * 6) > 0) px(ctx, -3, -42, 6, 6, pal.accent);
}

function drawSkyMonk(ctx, pal, bob, slash, t) {
  const sash = Math.sin(t * 7) * 3.4;
  px(ctx, -24, -46, 12, 36, pal.cape);
  px(ctx, 12 + sash, -44, 14, 38, pal.accent);
  px(ctx, 20 + sash, -16, 12, 18, pal.glow);
  px(ctx, -22, -16, 10, 14, shade(pal.cape, 18));
  px(ctx, 16 + sash, -48, 8, 8, pal.glow);
  legs(ctx, pal, bob, false, 18);
  px(ctx, -12, -40, 24, 26, pal.primary);
  px(ctx, -10, -38, 20, 6, shade(pal.primary, 20));
  px(ctx, -11, -22, 22, 6, pal.accent);
  px(ctx, -8, -18, 16, 2, pal.glow);
  arms(ctx, pal, -38, slash ? 10 : 2);
  px(ctx, -22, -36, 8, 10, pal.skin);
  px(ctx, 14, -36, 8, 10, pal.skin);
  face(ctx, pal, -54);
  px(ctx, -11, -60, 22, 8, pal.skin);
  px(ctx, -10, -62, 20, 5, shade(pal.skin, -12));
  px(ctx, -6, -70, 12, 8, pal.accent);
  px(ctx, -3, -78, 6, 9, pal.glow);
  px(ctx, -1, -84, 3, 7, '#fff1c2');
  px(ctx, -8, -66, 16, 3, pal.secondary);
  px(ctx, 16, -32, 20, 7, pal.skin);
  px(ctx, 32, -34, 8, 8, pal.skin);
  const bead = Math.sin(t * 8) * 2;
  px(ctx, 18, -22 + bead, 5, 5, pal.accent);
  px(ctx, 22, -16 + bead, 5, 5, pal.glow);
  px(ctx, 26, -10 + bead, 5, 5, pal.accent);
  px(ctx, 28, -4 + bead, 4, 4, pal.glow);
  px(ctx, -9, -50, 18, 2, pal.accent);
  px(ctx, -14, -44, 6, 10, pal.glow);
  px(ctx, -18, -58, 6, 8, pal.glow);
  px(ctx, 12, -58, 6, 8, pal.accent);
  px(ctx, -6, -28, 12, 4, pal.glow);
  if (slash) {
    px(ctx, 16, -46, 28, 16, pal.glow);
    px(ctx, 34, -34, 20, 14, pal.accent);
    px(ctx, 48, -42, 9, 12, '#fff1c2');
    px(ctx, 24, -22, 16, 8, pal.glow);
    px(ctx, 40, -24, 9, 7, pal.accent);
    px(ctx, 52, -30, 6, 6, '#ffffff');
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
  px(ctx, -8, -92, 16, 14, pal.glow);
  px(ctx, -3, -102, 7, 12, '#ffffff');
  px(ctx, -12, -84, 6, 8, pal.accent);
  px(ctx, 6, -84, 6, 8, pal.accent);
  px(ctx, -18, -74, 7, 12, pal.secondary);
  px(ctx, 11, -74, 7, 12, pal.secondary);
  px(ctx, -10, -70, 20, 3, pal.accent);
  px(ctx, -20, -60, 8, 10, pal.glow);
  px(ctx, 12, -60, 8, 10, pal.accent);
  px(ctx, -8, -38, 16, 5, pal.glow);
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
  px(ctx, -8, -88, 16, 10, pal.glow);
  px(ctx, -3, -96, 6, 8, pal.accent);
  px(ctx, -20, -74, 6, 10, pal.secondary);
  px(ctx, 14, -74, 6, 10, pal.secondary);
  px(ctx, -16, -62, 6, 8, pal.glow);
  px(ctx, 10, -62, 6, 8, pal.accent);
  px(ctx, -8, -36, 16, 4, pal.glow);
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
  px(ctx, -8, -82, 16, 16, pal.glow);
  px(ctx, -3, -96, 7, 16, '#ffffff');
  px(ctx, -16, -78, 6, 10, pal.accent);
  px(ctx, 10, -78, 6, 10, pal.accent);
  px(ctx, -14, -74, 7, 12, pal.accent);
  px(ctx, 7, -74, 7, 12, pal.accent);
  px(ctx, -18, -64, 5, 10, pal.glow);
  px(ctx, 13, -64, 5, 10, pal.glow);
  px(ctx, -10, -88, 6, 8, pal.accent);
  px(ctx, 4, -88, 6, 8, pal.accent);
  px(ctx, -8, -30, 16, 4, '#ffffff');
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
  px(ctx, -24, -82, 10, 22, pal.accent);
  px(ctx, 14, -82, 10, 22, pal.accent);
  px(ctx, -32, -92, 8, 12, pal.glow);
  px(ctx, 24, -92, 8, 12, pal.glow);
  px(ctx, -28, -70, 6, 8, pal.primary);
  px(ctx, 22, -70, 6, 8, pal.primary);
  px(ctx, -9, -52, 6, 5, pal.glow);
  px(ctx, 3, -52, 6, 5, pal.glow);
  px(ctx, -7, -45, 4, 6, '#f4efe4');
  px(ctx, 3, -45, 4, 6, '#f4efe4');
  px(ctx, -5, -40, 10, 3, pal.secondary);
  px(ctx, -18, -58, 6, 8, pal.glow);
  px(ctx, 12, -58, 6, 8, pal.accent);
  px(ctx, -8, -32, 16, 3, pal.glow);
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
  px(ctx, -8, -92, 16, 13, pal.accent);
  px(ctx, -3, -102, 6, 12, '#ffffff');
  px(ctx, -18, -86, 5, 10, pal.glow);
  px(ctx, 13, -86, 5, 10, pal.glow);
  px(ctx, -22, -76, 7, 14, pal.glow);
  px(ctx, 15, -76, 7, 14, pal.glow);
  px(ctx, -28, -70, 5, 10, pal.accent);
  px(ctx, 23, -70, 5, 10, pal.accent);
  px(ctx, -18, -82, 4, 8, pal.accent);
  px(ctx, 14, -82, 4, 8, pal.accent);
  px(ctx, -16, -60, 6, 8, pal.glow);
  px(ctx, 10, -60, 6, 8, pal.accent);
  px(ctx, -8, -34, 16, 4, pal.glow);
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
  px(ctx, -8, -78, 16, 12, pal.accent);
  px(ctx, -3, -88, 6, 12, pal.glow);
  px(ctx, -16, -70, 6, 8, pal.metal);
  px(ctx, 10, -70, 6, 8, pal.metal);
  px(ctx, -36, -58, 8, 10, pal.glow);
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
  px(ctx, -18, -58, 6, 8, pal.accent);
  px(ctx, 12, -58, 6, 8, pal.glow);
  px(ctx, -6, -28, 12, 4, pal.glow);
  px(ctx, 20, -28, 10, 8, pal.secondary);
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
  px(ctx, -10, -78, 20, 12, pal.accent);
  px(ctx, -4, -88, 8, 12, pal.glow);
  px(ctx, -1, -96, 4, 9, '#ffffff');
  px(ctx, -22, -70, 8, 8, pal.cape);
  px(ctx, 14, -70, 8, 8, pal.glow);
  px(ctx, -20, -60, 7, 12, pal.cape);
  px(ctx, 13, -60, 7, 12, pal.glow);
  px(ctx, -8, -32, 16, 4, pal.glow);
  px(ctx, -16, -48, 6, 8, pal.accent);
  px(ctx, 10, -48, 6, 8, pal.glow);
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
  legs(ctx, pal, bob, true, 20);
  px(ctx, -18, -22, 14, 10, pal.secondary);
  px(ctx, 4, -22, 14, 10, pal.secondary);
  px(ctx, -17, -12 + bob, 14, 8, shade(pal.secondary, -18));
  px(ctx, 3, -12 - bob, 14, 8, shade(pal.secondary, -18));
  px(ctx, -15, -6 + bob, 5, 4, pal.glow);
  px(ctx, 10, -6 - bob, 5, 4, pal.glow);
  px(ctx, -24, -54, 48, 34, pal.primary);
  px(ctx, -16, -46, 32, 14, pal.glow);
  px(ctx, -10, -42, 20, 8, pal.accent);
  px(ctx, -7, -36, 14, 10, '#ffefb0');
  px(ctx, -20, -28, 8, 4, shade(pal.primary, -16));
  px(ctx, 12, -28, 8, 4, shade(pal.primary, -16));
  px(ctx, slash ? 20 : 18, -38, 22, 22, pal.primary);
  px(ctx, slash ? 24 : 22, -34, 14, 14, pal.glow);
  px(ctx, slash ? 28 : 26, -30, 8, 8, '#fff1c2');
  px(ctx, -40, -38, 22, 22, pal.secondary);
  px(ctx, -38, -34, 14, 14, pal.glow);
  px(ctx, -18, -70, 36, 22, pal.secondary);
  px(ctx, -13, -60, 26, 8, '#2a1008');
  px(ctx, -10, -59, 8, 5, pal.glow);
  px(ctx, 2, -59, 8, 5, pal.glow);
  px(ctx, -14, -84, 28, 16, pal.glow);
  px(ctx, -8, -96, 16, 14, pal.accent);
  px(ctx, -3, -106, 6, 12, '#fff1c2');
  px(ctx, -24, -60, 9, 14, pal.accent);
  px(ctx, 15, -60, 9, 14, pal.accent);
  px(ctx, -10, -52, 20, 3, pal.accent);
  px(ctx, -12, -32, 4, 10, pal.accent);
  px(ctx, 8, -30, 3, 8, pal.glow);
  px(ctx, -22, -72, 8, 8, pal.glow);
  px(ctx, 14, -72, 8, 8, pal.accent);
  px(ctx, -8, -44, 16, 5, '#fff1c2');
  px(ctx, -20, -18, 8, 6, pal.glow);
  px(ctx, 12, -18, 8, 6, pal.glow);
  if (Math.sin(t * 11) > 0) {
    px(ctx, -4, -28, 7, 12, pal.accent);
    px(ctx, 9, -50, 5, 10, pal.glow);
    px(ctx, -14, -38, 4, 8, '#fff1c2');
    px(ctx, 2, -100, 3, 6, pal.glow);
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
  px(ctx, -6, -88, 12, 12, pal.glow);
  px(ctx, -2, -96, 5, 9, '#ffe08a');
  px(ctx, -18, -80, 6, 8, pal.accent);
  px(ctx, 12, -80, 6, 8, pal.glow);
  px(ctx, -16, -58, 6, 8, pal.glow);
  px(ctx, 10, -58, 6, 8, pal.accent);
  px(ctx, -8, -32, 16, 3, pal.glow);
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
  px(ctx, -5, -92, 12, 12, '#7af0ff');
  px(ctx, -2, -100, 6, 10, '#ffffff');
  px(ctx, -16, -76, 6, 10, pal.glow);
  px(ctx, 10, -76, 6, 10, pal.glow);
  px(ctx, 20, -46, 18, 18, pal.glow);
  px(ctx, 24, -42, 10, 10, '#7af0ff');
  px(ctx, 27, -38, 5, 5, '#ffffff');
  px(ctx, -20, -62, 6, 10, '#7af0ff');
  px(ctx, 14, -62, 6, 10, pal.glow);
  px(ctx, -8, -34, 16, 4, '#ffffff');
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
  px(ctx, -5, -86, 12, 10, pal.glow);
  px(ctx, -2, -94, 6, 9, '#9dffb0');
  px(ctx, -26, -80, 8, 8, pal.accent);
  px(ctx, 18, -82, 8, 8, pal.glow);
  px(ctx, -16, -58, 6, 8, pal.glow);
  px(ctx, 10, -58, 6, 8, pal.accent);
  px(ctx, -8, -30, 16, 3, pal.glow);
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
  px(ctx, -4, -98, 8, 22, pal.glow);
  px(ctx, 9, -92, 8, 16, pal.accent);
  px(ctx, -1, -110, 6, 14, '#ffffff');
  px(ctx, -20, -86, 6, 10, pal.accent);
  px(ctx, 14, -86, 6, 10, pal.accent);
  px(ctx, -12, -82, 4, 6, pal.glow);
  px(ctx, 8, -82, 4, 6, pal.glow);
  px(ctx, -18, -62, 6, 8, pal.glow);
  px(ctx, 12, -62, 6, 8, pal.accent);
  px(ctx, -8, -28, 16, 4, pal.glow);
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
  lancer: 38,
  archer: 32,
  golem: 18,
  magma: 16,
  crystal: 14,
  reaper: 18,
  paladin: 26,
  knight: 6,
  rogue: 18,
  king: 16,
  tinker: 12,
  bard: 12,
  dancer: 14,
  void: 12,
  druid: 12,
  monk: 10,
  mage: 12,
  cleric: 12,
  venom: 12,
  alchemist: 10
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

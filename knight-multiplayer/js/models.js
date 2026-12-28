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
    px(ctx, -16, -40, 6, 7, pal.accent);
    px(ctx, 10, -40, 6, 7, pal.accent);
    px(ctx, -4, -21, 8, 3, pal.glow);
  }
  if (skin.fx === 'smoke') {
    px(ctx, -20, -58, 13, 8, shade(pal.secondary, -4));
    px(ctx, 8, -56, 11, 7, pal.secondary);
    px(ctx, -30, -28, 8, 14, shade(pal.cape || pal.secondary, -10));
    px(ctx, 14, -26, 7, 12, shade(pal.secondary, 8));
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
  if (key === 'gilded') {
    px(ctx, -18, -46, 8, 10, pal.accent);
    px(ctx, 10, -46, 8, 10, pal.accent);
    px(ctx, -6, -50, 12, 3, pal.glow);
  }
  if (key === 'night' || key === 'cinder' || key === 'obsidian' || key === 'abyss' || key === 'oil' || key === 'dusk' || key === 'exile' || key === 'moss' || key === 'rust') {
    px(ctx, -28, -48, 8, 16, shade(pal.secondary, -6));
    px(ctx, -26, -46, 5, 6, pal.glow);
  }
  if (key === 'aurora' || key === 'storm' || key === 'bloom' || key === 'pearl' || key === 'prism' || key === 'cloud' || key === 'breeze' || key === 'flare' || key === 'encore' || key === 'rift' || key === 'petal' || key === 'dawn' || key === 'violet' || key === 'wisp' || key === 'cobalt' || key === 'neon' || key === 'banner') {
    px(ctx, -20, -58, 6, 14, pal.glow);
    px(ctx, 14, -56, 6, 14, pal.accent);
    px(ctx, -8, -62, 16, 3, pal.glow);
  }
  if (model === 'knight') {
    if (key === 'gilded') {
      px(ctx, -34, -46, 14, 26, pal.accent);
      px(ctx, -32, -42, 10, 10, pal.glow);
      px(ctx, -30, -38, 6, 6, '#6a3e0c');
      px(ctx, -8, -42, 16, 3, '#6a3e0c');
      px(ctx, 18, -70, 6, 24, pal.metal);
      px(ctx, -24, -80, 6, 8, pal.accent);
      px(ctx, 18, -80, 6, 8, pal.accent);
      px(ctx, -28, -124, 6, 8, pal.accent);
      px(ctx, 22, -124, 6, 8, pal.glow);
      px(ctx, -10, -78, 20, 4, pal.accent);
    }
    if (key === 'night') {
      px(ctx, -44, -62, 12, 30, pal.cape);
      px(ctx, -42, -58, 8, 10, shade(pal.cape, 18));
      px(ctx, -10, -72, 20, 5, pal.glow);
      px(ctx, -8, -62, 16, 4, pal.metal);
      px(ctx, -28, -80, 8, 10, pal.metal);
      px(ctx, 20, -80, 8, 10, pal.metal);
      px(ctx, 18, -58, 8, 28, pal.metal);
      px(ctx, -6, -40, 12, 4, pal.glow);
      px(ctx, 20, -84, 6, 18, pal.glow);
    }
    if (key === 'banner') {
      px(ctx, -48, -96, 12, 34, pal.glow);
      px(ctx, -44, -92, 22, 14, pal.accent);
      px(ctx, -40, -88, 14, 8, pal.glow);
      px(ctx, -36, -84, 7, 4, '#ffffff');
      px(ctx, -12, -28, 24, 4, pal.glow);
      px(ctx, 18, -36, 10, 18, pal.accent);
      px(ctx, -10, -32, 20, 4, pal.glow);
    }
    if (key === 'triumph') {
      px(ctx, 22, -60, 6, 38, pal.glow);
      px(ctx, 18, -64, 12, 7, pal.accent);
      px(ctx, -10, -90, 20, 4, pal.accent);
      px(ctx, -4, -96, 8, 6, pal.glow);
      px(ctx, -28, -96, 8, 8, pal.accent);
      px(ctx, 20, -96, 8, 8, pal.glow);
      px(ctx, -4, -118, 8, 22, pal.accent);
      px(ctx, -10, -108, 20, 4, pal.glow);
      px(ctx, -8, -114, 16, 4, pal.accent);
      px(ctx, 24, -54, 8, 22, pal.accent);
    }
    if (key === 'gilded') {
      px(ctx, -46, -56, 8, 12, pal.accent);
      px(ctx, -8, -44, 16, 3, '#6a3e0c');
      px(ctx, 20, -40, 6, 18, pal.metal);
    }
    if (key === 'night') {
      px(ctx, -48, -68, 10, 22, pal.cape);
      px(ctx, -8, -78, 16, 3, pal.glow);
      px(ctx, 18, -36, 6, 16, pal.metal);
    }
    if (key === 'banner') {
      px(ctx, -50, -100, 8, 28, pal.glow);
      px(ctx, -46, -96, 16, 10, pal.accent);
      px(ctx, 16, -28, 8, 12, pal.glow);
    }
    if (key === 'triumph') {
      px(ctx, -8, -102, 16, 4, pal.accent);
      px(ctx, -4, -110, 8, 10, pal.glow);
      px(ctx, -26, -98, 6, 8, pal.glow);
      px(ctx, 20, -98, 6, 8, pal.accent);
    }
    if (key === 'gilded') {
      px(ctx, -30, -130, 5, 6, pal.accent);
      px(ctx, 25, -130, 5, 6, pal.glow);
      px(ctx, -8, -46, 16, 3, '#6a3e0c');
    }
    if (key === 'night') {
      px(ctx, -50, -72, 10, 24, pal.cape);
      px(ctx, -8, -80, 16, 3, pal.glow);
      px(ctx, 20, -40, 6, 14, pal.metal);
    }
    if (key === 'banner') {
      px(ctx, -52, -104, 8, 26, pal.glow);
      px(ctx, 18, -32, 8, 10, pal.accent);
    }
    if (key === 'triumph') {
      px(ctx, -6, -106, 12, 4, pal.glow);
      px(ctx, -3, -116, 6, 12, pal.accent);
      px(ctx, -24, -100, 6, 8, pal.accent);
      px(ctx, 18, -100, 6, 8, pal.glow);
    }
    if (key === 'gilded') {
      px(ctx, -36, -48, 10, 14, pal.accent);
      px(ctx, 22, -72, 6, 16, pal.metal);
      px(ctx, -8, -50, 16, 3, '#6a3e0c');
    }
    if (key === 'night') {
      px(ctx, -46, -66, 10, 22, pal.cape);
      px(ctx, -8, -76, 16, 3, pal.glow);
      px(ctx, 18, -42, 6, 14, pal.metal);
    }
    if (key === 'banner') {
      px(ctx, -50, -98, 10, 24, pal.glow);
      px(ctx, 16, -30, 8, 12, pal.accent);
    }
    if (key === 'triumph') {
      px(ctx, -8, -108, 16, 4, pal.accent);
      px(ctx, -4, -118, 8, 12, pal.glow);
      px(ctx, 22, -58, 6, 18, pal.glow);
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
    if (key === 'cinder') {
      px(ctx, 16, -48, 18, 14, pal.glow);
      px(ctx, 20, -44, 10, 8, pal.accent);
      px(ctx, -8, -84, 16, 6, pal.secondary);
    }
    if (key === 'mythic') {
      px(ctx, 18, -78, 10, 14, pal.glow);
      px(ctx, 22, -86, 4, 8, '#ffffff');
      px(ctx, -28, -92, 8, 16, pal.glow);
      px(ctx, 20, -100, 8, 12, '#fff6d0');
    }
    if (key === 'dawn') {
      px(ctx, -20, -72, 8, 10, pal.glow);
      px(ctx, 12, -72, 8, 10, pal.accent);
    }
    if (key === 'gilded') {
      px(ctx, 50, -88, 8, 10, pal.accent);
      px(ctx, -30, -100, 8, 8, pal.glow);
    }
    if (key === 'cinder') {
      px(ctx, -32, -108, 10, 8, pal.secondary);
      px(ctx, 18, -56, 16, 12, pal.glow);
    }
    if (key === 'dawn') {
      px(ctx, -8, -112, 16, 6, pal.glow);
      px(ctx, 48, -92, 8, 8, pal.accent);
    }
    if (key === 'mythic') {
      px(ctx, -10, -118, 20, 6, pal.glow);
      px(ctx, 52, -96, 8, 10, '#ffffff');
    }
    if (key === 'gilded') {
      px(ctx, -38, -52, 12, 20, pal.accent);
      px(ctx, 22, -76, 8, 10, pal.glow);
      px(ctx, -8, -40, 16, 3, pal.accent);
      px(ctx, -28, -120, 8, 10, pal.accent);
      px(ctx, 50, -92, 8, 10, pal.glow);
    }
    if (key === 'cinder') {
      px(ctx, -36, -70, 12, 18, pal.secondary);
      px(ctx, 18, -52, 14, 12, pal.glow);
      px(ctx, -10, -88, 20, 5, pal.accent);
      px(ctx, -32, -128, 10, 8, pal.secondary);
    }
    if (key === 'dawn') {
      px(ctx, -12, -116, 24, 5, pal.glow);
      px(ctx, 46, -88, 8, 8, pal.accent);
      px(ctx, -22, -76, 8, 8, pal.glow);
      px(ctx, -8, -128, 16, 6, pal.glow);
    }
    if (key === 'mythic') {
      px(ctx, -14, -124, 28, 5, pal.glow);
      px(ctx, 50, -100, 8, 8, '#ffffff');
      px(ctx, -30, -96, 8, 12, pal.accent);
      px(ctx, -8, -136, 16, 6, '#fff6d0');
    }
    if (key === 'gilded') {
      px(ctx, -42, -78, 8, 10, pal.accent);
      px(ctx, 52, -84, 6, 8, pal.glow);
    }
    if (key === 'cinder') {
      px(ctx, -36, -132, 10, 8, pal.secondary);
      px(ctx, 20, -50, 12, 10, pal.glow);
    }
    if (key === 'dawn') {
      px(ctx, -10, -132, 20, 5, pal.glow);
      px(ctx, 48, -96, 8, 8, pal.accent);
    }
    if (key === 'mythic') {
      px(ctx, -12, -140, 24, 5, '#fff6d0');
      px(ctx, 54, -104, 6, 8, '#ffffff');
    }
    if (key === 'gilded') {
      px(ctx, -40, -82, 8, 10, pal.accent);
      px(ctx, 54, -88, 6, 8, pal.glow);
      px(ctx, -8, -42, 16, 3, pal.accent);
    }
    if (key === 'cinder') {
      px(ctx, -38, -136, 10, 8, pal.secondary);
      px(ctx, 22, -54, 12, 10, pal.glow);
    }
    if (key === 'dawn') {
      px(ctx, -12, -136, 24, 5, pal.glow);
      px(ctx, 50, -100, 8, 8, pal.accent);
    }
    if (key === 'mythic') {
      px(ctx, -14, -144, 28, 5, '#fff6d0');
      px(ctx, 56, -108, 6, 8, '#ffffff');
    }
    if (key === 'gilded') {
      px(ctx, -40, -76, 8, 12, pal.accent);
      px(ctx, 50, -80, 8, 10, pal.glow);
      px(ctx, -8, -44, 16, 3, pal.accent);
    }
    if (key === 'cinder') {
      px(ctx, -38, -128, 10, 8, pal.secondary);
      px(ctx, 20, -52, 12, 10, pal.glow);
    }
    if (key === 'dawn') {
      px(ctx, -10, -128, 20, 5, pal.glow);
      px(ctx, 46, -92, 8, 8, pal.accent);
    }
    if (key === 'mythic') {
      px(ctx, -12, -148, 24, 5, '#fff6d0');
      px(ctx, 52, -100, 8, 8, '#ffffff');
      px(ctx, -6, -148, 12, 52, '#fff6d0');
      px(ctx, -34, -112, 8, 28, pal.glow);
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
    if (key === 'night') {
      px(ctx, 18, -42, 22, 4, pal.glow);
      px(ctx, -22, -78, 8, 14, pal.glow);
      px(ctx, 16, -78, 8, 14, pal.accent);
    }
    if (key === 'gilded') {
      px(ctx, 28, -42, 18, 4, pal.accent);
      px(ctx, -10, -74, 20, 4, pal.glow);
    }
    if (key === 'mythic') {
      px(ctx, 40, -50, 10, 10, '#ffffff');
      px(ctx, -8, -92, 16, 4, pal.accent);
      px(ctx, 48, -42, 14, 6, '#ffffff');
      px(ctx, -28, -108, 8, 12, pal.glow);
      px(ctx, 20, -108, 8, 12, pal.accent);
    }
    if (key === 'gilded') {
      px(ctx, -36, -118, 6, 8, pal.accent);
      px(ctx, 30, -118, 6, 8, pal.glow);
      px(ctx, 52, -40, 10, 4, pal.accent);
    }
    if (key === 'night') {
      px(ctx, -26, -86, 52, 6, pal.secondary);
      px(ctx, 54, -42, 8, 6, pal.glow);
    }
    if (key === 'aurora') {
      px(ctx, -40, -120, 6, 10, pal.glow);
      px(ctx, 34, -120, 6, 10, pal.accent);
    }
    if (key === 'mythic') {
      px(ctx, -8, -124, 16, 5, pal.accent);
      px(ctx, 56, -40, 8, 4, '#ffffff');
    }
    if (key === 'gilded') {
      px(ctx, -30, -90, 8, 12, pal.accent);
      px(ctx, 24, -90, 8, 12, pal.glow);
      px(ctx, 50, -42, 10, 4, pal.accent);
    }
    if (key === 'night') {
      px(ctx, -28, -90, 56, 6, pal.secondary);
      px(ctx, 52, -44, 8, 6, pal.glow);
      px(ctx, -10, -76, 20, 3, pal.metal);
    }
    if (key === 'aurora') {
      px(ctx, -38, -124, 6, 10, pal.glow);
      px(ctx, 32, -124, 6, 10, pal.accent);
      px(ctx, 36, -56, 8, 8, pal.glow);
    }
    if (key === 'mythic') {
      px(ctx, -10, -128, 20, 4, pal.accent);
      px(ctx, 54, -42, 8, 4, '#ffffff');
      px(ctx, -32, -112, 8, 10, pal.glow);
      px(ctx, 28, -128, 8, 10, pal.accent);
    }
    if (key === 'gilded') {
      px(ctx, -22, -86, 8, 10, pal.accent);
      px(ctx, 16, -86, 8, 10, pal.glow);
    }
    if (key === 'aurora') {
      px(ctx, 40, -48, 10, 8, pal.glow);
      px(ctx, -24, -90, 8, 12, pal.accent);
    }
    if (key === 'gilded') {
      px(ctx, 56, -40, 8, 4, pal.accent);
      px(ctx, -32, -92, 6, 8, pal.glow);
    }
    if (key === 'night') {
      px(ctx, -30, -92, 60, 5, pal.secondary);
      px(ctx, 54, -42, 8, 5, pal.glow);
    }
    if (key === 'aurora') {
      px(ctx, -42, -128, 6, 10, pal.glow);
      px(ctx, 36, -128, 6, 10, pal.accent);
    }
    if (key === 'mythic') {
      px(ctx, -12, -132, 24, 4, pal.accent);
      px(ctx, 58, -40, 6, 4, '#ffffff');
    }
    if (key === 'gilded') {
      px(ctx, 60, -42, 8, 4, pal.accent);
      px(ctx, -34, -96, 6, 8, pal.glow);
    }
    if (key === 'night') {
      px(ctx, -32, -96, 64, 5, pal.secondary);
      px(ctx, 56, -44, 8, 5, pal.glow);
    }
    if (key === 'aurora') {
      px(ctx, -44, -132, 6, 10, pal.glow);
      px(ctx, 38, -132, 6, 10, pal.accent);
    }
    if (key === 'mythic') {
      px(ctx, -14, -136, 28, 4, pal.accent);
      px(ctx, 60, -42, 6, 4, '#ffffff');
    }
    if (key === 'gilded') {
      px(ctx, 58, -40, 8, 4, pal.accent);
      px(ctx, -30, -94, 6, 8, pal.glow);
    }
    if (key === 'night') {
      px(ctx, -30, -94, 58, 5, pal.secondary);
      px(ctx, 54, -42, 8, 5, pal.glow);
    }
    if (key === 'aurora') {
      px(ctx, -40, -130, 6, 10, pal.glow);
      px(ctx, 34, -130, 6, 10, pal.accent);
    }
    if (key === 'mythic') {
      px(ctx, -12, -140, 24, 4, pal.accent);
      px(ctx, 56, -40, 8, 4, '#ffffff');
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
      px(ctx, -20, -70, 8, 8, pal.accent);
    }
    if (key === 'night') {
      px(ctx, 20, -40, 16, 4, pal.glow);
      px(ctx, -8, -30, 16, 3, pal.accent);
      px(ctx, -28, -58, 10, 18, pal.secondary);
    }
    if (key === 'gilded') {
      px(ctx, 24, -58, 8, 20, pal.accent);
      px(ctx, -18, -78, 8, 8, pal.glow);
    }
    if (key === 'mythic') {
      px(ctx, -10, -86, 20, 5, pal.accent);
    }
    if (key === 'storm') {
      px(ctx, -20, -64, 8, 8, pal.accent);
      px(ctx, -28, -80, 8, 12, pal.accent);
    }
    if (key === 'gilded') {
      px(ctx, -10, -96, 8, 6, pal.glow);
    }
    if (key === 'night') {
      px(ctx, -34, -72, 8, 18, pal.secondary);
    }
    if (key === 'storm') {
      px(ctx, -8, -100, 6, 8, pal.accent);
    }
    if (key === 'mythic') {
      px(ctx, -12, -104, 24, 5, pal.accent);
    }
    if (key === 'gilded') {
      px(ctx, -12, -100, 10, 6, pal.glow);
      px(ctx, -28, -52, 10, 18, pal.accent);
    }
    if (key === 'night') {
      px(ctx, -36, -76, 8, 16, pal.secondary);
      px(ctx, -8, -72, 16, 3, pal.metal);
    }
    if (key === 'storm') {
      px(ctx, -26, -84, 8, 10, pal.accent);
    }
    if (key === 'mythic') {
      px(ctx, -14, -108, 28, 4, pal.accent);
      px(ctx, -8, -86, 16, 4, pal.glow);
    }
    if (key === 'gilded') {
      px(ctx, -22, -90, 8, 10, pal.accent);
      px(ctx, 16, -90, 8, 10, pal.glow);
    }
    if (key === 'storm') {
      px(ctx, -24, -92, 8, 10, pal.accent);
    }
    if (key === 'gilded') {
      px(ctx, -24, -94, 8, 8, pal.accent);
    }
    if (key === 'night') {
      px(ctx, -38, -80, 8, 16, pal.secondary);
    }
    if (key === 'storm') {
      px(ctx, -26, -96, 8, 10, pal.accent);
    }
    if (key === 'mythic') {
      px(ctx, -16, -112, 32, 4, pal.accent);
    }
    if (key === 'gilded') {
      px(ctx, -26, -98, 8, 8, pal.accent);
    }
    if (key === 'night') {
      px(ctx, -40, -84, 8, 16, pal.secondary);
    }
    if (key === 'storm') {
      px(ctx, -28, -100, 8, 10, pal.accent);
    }
    if (key === 'mythic') {
      px(ctx, -18, -116, 36, 4, pal.accent);
    }
    if (key === 'gilded') {
      px(ctx, -26, -92, 8, 8, pal.accent);
    }
    if (key === 'night') {
      px(ctx, -36, -78, 8, 16, pal.secondary);
    }
    if (key === 'storm') {
      px(ctx, -24, -94, 8, 10, pal.accent);
    }
    if (key === 'mythic') {
      px(ctx, -16, -120, 32, 4, pal.accent);
    }
  }
  if (model === 'rogue') {
    if (key === 'obsidian' || key === 'mythic') {
      px(ctx, -18, -70, 10, 8, pal.secondary);
    }
    if (key === 'violet') {
      px(ctx, -22, -68, 8, 8, pal.glow);
      px(ctx, 16, -44, 8, 7, pal.accent);
    }
    if (key === 'gilded') {
      px(ctx, -20, -70, 6, 8, pal.accent);
      px(ctx, 14, -70, 6, 8, pal.metal);
      px(ctx, -18, -68, 3, 4, pal.glow);
      px(ctx, 16, -68, 3, 4, pal.glow);
    }
    if (key === 'violet') {
      px(ctx, -10, -76, 20, 4, pal.glow);
      px(ctx, 18, -36, 8, 6, pal.accent);
    }
    if (key === 'obsidian') {
      px(ctx, -16, -74, 12, 8, pal.secondary);
    }
    if (key === 'gilded') {
      px(ctx, -20, -72, 6, 8, pal.accent);
      px(ctx, -8, -78, 16, 4, pal.glow);
    }
    if (key === 'mythic') {
      px(ctx, -10, -84, 20, 5, pal.accent);
      px(ctx, 16, -72, 6, 8, pal.glow);
    }
    if (key === 'violet') {
      px(ctx, 8, -42, 14, 5, pal.glow);
      px(ctx, -20, -70, 6, 8, pal.accent);
      px(ctx, -22, -72, 6, 8, pal.glow);
      px(ctx, 16, -72, 6, 8, pal.accent);
    }
    if (key === 'gilded') {
      px(ctx, -22, -74, 6, 8, pal.accent);
      px(ctx, 16, -74, 6, 8, pal.metal);
    }
    if (key === 'obsidian') {
      px(ctx, -10, -92, 12, 5, pal.glow);
    }
    if (key === 'violet') {
      px(ctx, 18, -36, 8, 4, pal.accent);
      px(ctx, -10, -92, 12, 5, pal.glow);
    }
    if (key === 'mythic') {
      px(ctx, -10, -104, 20, 5, pal.accent);
    }
    if (key === 'gilded') {
      px(ctx, -22, -76, 6, 8, pal.accent);
      px(ctx, 16, -76, 6, 8, pal.metal);
      px(ctx, -8, -82, 16, 3, pal.glow);
    }
    if (key === 'obsidian') {
      px(ctx, -8, -94, 10, 4, pal.glow);
    }
    if (key === 'violet') {
      px(ctx, 18, -40, 8, 4, pal.accent);
      px(ctx, -8, -94, 10, 4, pal.glow);
      px(ctx, -22, -74, 6, 8, pal.glow);
    }
    if (key === 'mythic') {
      px(ctx, -12, -108, 24, 4, pal.accent);
      px(ctx, -10, -88, 20, 4, pal.glow);
    }
    if (key === 'gilded') {
      px(ctx, -22, -78, 6, 8, pal.accent);
      px(ctx, 16, -78, 6, 8, pal.metal);
    }
    if (key === 'violet') {
      px(ctx, -22, -76, 6, 8, pal.glow);
      px(ctx, 18, -44, 8, 5, pal.accent);
    }
    if (key === 'gilded') {
      px(ctx, -22, -80, 6, 8, pal.accent);
      px(ctx, 16, -80, 6, 8, pal.metal);
    }
    if (key === 'obsidian') {
      px(ctx, -8, -96, 10, 4, pal.glow);
    }
    if (key === 'violet') {
      px(ctx, -22, -78, 6, 8, pal.glow);
      px(ctx, 18, -48, 8, 5, pal.accent);
    }
    if (key === 'mythic') {
      px(ctx, -14, -112, 28, 4, pal.accent);
    }
    if (key === 'gilded') {
      px(ctx, -22, -82, 6, 8, pal.accent);
      px(ctx, 16, -82, 6, 8, pal.metal);
    }
    if (key === 'obsidian') {
      px(ctx, -6, -98, 8, 4, pal.glow);
    }
    if (key === 'violet') {
      px(ctx, -22, -80, 6, 8, pal.glow);
      px(ctx, 18, -50, 8, 5, pal.accent);
    }
    if (key === 'mythic') {
      px(ctx, -16, -116, 32, 4, pal.accent);
    }
    if (key === 'gilded') {
      px(ctx, -20, -72, 5, 8, pal.accent);
      px(ctx, 14, -72, 5, 8, pal.glow);
    }
    if (key === 'obsidian') {
      px(ctx, -18, -80, 36, 6, pal.secondary);
    }
    if (key === 'violet') {
      px(ctx, 12, -44, 14, 5, pal.glow);
      px(ctx, -20, -72, 5, 8, pal.accent);
    }
    if (key === 'mythic') {
      px(ctx, -8, -100, 16, 4, pal.accent);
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
    if (key === 'gilded') { px(ctx, -20, -70, 8, 8, pal.accent); px(ctx, 14, -70, 8, 8, pal.accent); }
    if (key === 'bloom') { px(ctx, -24, -50, 8, 8, pal.glow); px(ctx, 16, -48, 8, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, -34, -116, 6, 8, pal.glow); px(ctx, 28, -116, 6, 8, pal.accent); }
    if (key === 'gilded') { px(ctx, -22, -74, 8, 8, pal.accent); px(ctx, 16, -74, 8, 8, pal.glow); px(ctx, 18, -88, 8, 6, pal.accent); }
    if (key === 'moss') { px(ctx, -26, -44, 10, 16, pal.secondary); px(ctx, -8, -70, 16, 3, pal.glow); }
    if (key === 'bloom') { px(ctx, -26, -54, 8, 8, pal.glow); px(ctx, 18, -52, 8, 8, pal.accent); px(ctx, -6, -82, 12, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -36, -120, 6, 8, pal.glow); px(ctx, 30, -120, 6, 8, pal.accent); px(ctx, -8, -94, 16, 4, pal.accent); }
    if (key === 'gilded') { px(ctx, -24, -78, 8, 8, pal.accent); px(ctx, 18, -78, 8, 8, pal.glow); }
    if (key === 'moss') { px(ctx, -28, -48, 8, 14, pal.secondary); px(ctx, -6, -74, 12, 3, pal.glow); }
    if (key === 'bloom') { px(ctx, -28, -58, 8, 8, pal.glow); px(ctx, 20, -56, 8, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, -10, -128, 20, 4, pal.glow); px(ctx, -4, -134, 8, 6, pal.accent); }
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
    if (key === 'cobalt') { px(ctx, -30, -48, 10, 16, pal.glow); px(ctx, 20, -48, 10, 16, pal.glow); }
    if (key === 'rust') px(ctx, -8, -44, 16, 4, pal.accent);
    if (key === 'gilded') { px(ctx, -50, -44, 8, 20, pal.accent); px(ctx, 42, -44, 8, 20, pal.accent); }
    if (key === 'gilded') { px(ctx, -8, -56, 16, 4, pal.accent); px(ctx, -22, -80, 8, 6, pal.glow); }
    if (key === 'rust') { px(ctx, -30, -40, 8, 12, pal.secondary); px(ctx, -6, -46, 12, 3, pal.accent); }
    if (key === 'cobalt') { px(ctx, -32, -52, 10, 14, pal.glow); px(ctx, 22, -52, 10, 14, pal.glow); }
    if (key === 'mythic') { px(ctx, -18, -88, 36, 4, pal.glow); px(ctx, -8, -56, 16, 4, pal.accent); }
    if (key === 'gilded') { px(ctx, -52, -48, 8, 18, pal.accent); px(ctx, 44, -48, 8, 18, pal.accent); }
    if (key === 'rust') { px(ctx, -32, -44, 8, 12, pal.secondary); px(ctx, -8, -48, 16, 3, pal.accent); }
    if (key === 'cobalt') { px(ctx, -34, -56, 10, 14, pal.glow); px(ctx, 24, -56, 10, 14, pal.glow); }
    if (key === 'mythic') { px(ctx, -20, -92, 40, 4, pal.glow); px(ctx, -6, -60, 12, 4, pal.accent); }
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
    if (key === 'cloud') { px(ctx, -22, -40, 10, 18, pal.glow); px(ctx, 14, -38, 10, 16, pal.accent); }
    if (key === 'night') px(ctx, -8, -64, 16, 4, pal.glow);
    if (key === 'gilded') { px(ctx, -10, -36, 20, 3, pal.accent); px(ctx, 18, -38, 10, 8, pal.glow); }
    if (key === 'night') { px(ctx, 16, -46, 10, 20, pal.secondary); px(ctx, -8, -68, 16, 3, pal.glow); }
    if (key === 'cloud') { px(ctx, -24, -44, 10, 16, pal.glow); px(ctx, 16, -42, 10, 14, pal.accent); }
    if (key === 'mythic') { px(ctx, -14, -84, 28, 4, pal.glow); px(ctx, -6, -78, 12, 4, pal.accent); }
    if (key === 'gilded') { px(ctx, -12, -38, 24, 3, pal.accent); px(ctx, 20, -42, 8, 8, pal.glow); }
    if (key === 'night') { px(ctx, 18, -50, 10, 18, pal.secondary); px(ctx, -10, -72, 20, 3, pal.glow); }
    if (key === 'cloud') { px(ctx, -26, -48, 10, 14, pal.glow); px(ctx, 18, -46, 10, 12, pal.accent); }
    if (key === 'mythic') { px(ctx, -16, -88, 32, 4, pal.glow); px(ctx, -4, -82, 8, 4, pal.accent); }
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
    if (key === 'pearl') { px(ctx, -18, -70, 8, 10, '#ffffff'); px(ctx, 12, -70, 8, 10, pal.glow); }
    if (key === 'abyss') px(ctx, 16, -50, 8, 20, pal.glow);
    if (key === 'gilded') { px(ctx, 16, -66, 4, 22, pal.accent); px(ctx, -8, -92, 16, 4, pal.glow); }
    if (key === 'abyss') { px(ctx, -26, -44, 10, 18, pal.secondary); px(ctx, 18, -54, 8, 16, pal.glow); }
    if (key === 'pearl') { px(ctx, -20, -74, 8, 10, '#ffffff'); px(ctx, 14, -74, 8, 10, pal.glow); }
    if (key === 'mythic') { px(ctx, -12, -100, 24, 4, pal.glow); px(ctx, -6, -94, 12, 4, pal.accent); }
    if (key === 'gilded') { px(ctx, 18, -70, 4, 20, pal.accent); px(ctx, -10, -96, 20, 4, pal.glow); }
    if (key === 'abyss') { px(ctx, -28, -48, 10, 16, pal.secondary); px(ctx, 20, -58, 8, 14, pal.glow); }
    if (key === 'pearl') { px(ctx, -22, -78, 8, 10, '#ffffff'); px(ctx, 16, -78, 8, 10, pal.glow); }
    if (key === 'mythic') { px(ctx, -14, -104, 28, 4, pal.glow); px(ctx, -4, -98, 8, 4, pal.accent); }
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
    if (key === 'wisp') { px(ctx, -20, -60, 8, 8, pal.glow); px(ctx, 18, -58, 8, 8, pal.accent); }
    if (key === 'gilded') px(ctx, 28, -72, 8, 8, pal.accent);
    if (key === 'gilded') { px(ctx, 16, -66, 4, 20, pal.accent); px(ctx, 30, -76, 8, 6, pal.glow); }
    if (key === 'night') { px(ctx, -30, -48, 12, 22, pal.secondary); px(ctx, -8, -72, 16, 3, pal.glow); }
    if (key === 'wisp') { px(ctx, -22, -64, 8, 8, pal.glow); px(ctx, 20, -62, 8, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, 34, -88, 10, 6, pal.accent); px(ctx, -10, -84, 20, 4, pal.glow); }
    if (key === 'gilded') { px(ctx, 18, -70, 4, 18, pal.accent); px(ctx, 32, -80, 8, 6, pal.glow); }
    if (key === 'night') { px(ctx, -32, -52, 12, 20, pal.secondary); px(ctx, -10, -76, 20, 3, pal.glow); }
    if (key === 'wisp') { px(ctx, -24, -68, 8, 8, pal.glow); px(ctx, 22, -66, 8, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, 36, -92, 10, 6, pal.accent); px(ctx, -12, -88, 24, 4, pal.glow); }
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
    if (key === 'prism') { px(ctx, -10, -70, 20, 4, pal.accent); px(ctx, 16, -48, 8, 12, pal.glow); }
    if (key === 'obsidian') px(ctx, -8, -60, 16, 4, pal.glow);
    if (key === 'gilded') { px(ctx, -30, -48, 12, 18, pal.accent); px(ctx, -8, -70, 16, 3, pal.glow); }
    if (key === 'obsidian') { px(ctx, 16, -40, 10, 16, pal.secondary); px(ctx, -8, -64, 16, 3, pal.glow); }
    if (key === 'prism') { px(ctx, -12, -74, 24, 3, pal.accent); px(ctx, 18, -52, 8, 10, pal.glow); }
    if (key === 'mythic') { px(ctx, -10, -94, 20, 4, pal.glow); px(ctx, -6, -88, 12, 4, pal.accent); }
    if (key === 'gilded') { px(ctx, -32, -52, 12, 16, pal.accent); px(ctx, -10, -74, 20, 3, pal.glow); }
    if (key === 'obsidian') { px(ctx, 18, -44, 10, 14, pal.secondary); px(ctx, -10, -68, 20, 3, pal.glow); }
    if (key === 'prism') { px(ctx, -14, -78, 28, 3, pal.accent); px(ctx, 20, -56, 8, 10, pal.glow); }
    if (key === 'mythic') { px(ctx, -12, -98, 24, 4, pal.glow); px(ctx, -4, -92, 8, 4, pal.accent); }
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
    if (key === 'bloom') { px(ctx, -18, -64, 8, 8, pal.glow); px(ctx, 12, -64, 8, 8, pal.accent); }
    if (key === 'gilded') px(ctx, 28, -40, 8, 8, pal.accent);
    if (key === 'gilded') { px(ctx, 14, -38, 16, 3, pal.accent); px(ctx, 30, -42, 6, 6, pal.glow); }
    if (key === 'night') { px(ctx, -26, -42, 10, 16, pal.secondary); px(ctx, -8, -68, 16, 3, pal.glow); }
    if (key === 'bloom') { px(ctx, -20, -68, 8, 8, pal.glow); px(ctx, 14, -68, 8, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, -10, -94, 20, 4, pal.accent); px(ctx, -20, -90, 5, 6, pal.glow); }
    if (key === 'gilded') { px(ctx, 16, -40, 16, 3, pal.accent); px(ctx, 32, -46, 6, 6, pal.glow); }
    if (key === 'night') { px(ctx, -28, -46, 10, 14, pal.secondary); px(ctx, -10, -72, 20, 3, pal.glow); }
    if (key === 'bloom') { px(ctx, -22, -72, 8, 8, pal.glow); px(ctx, 16, -72, 8, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, -12, -98, 24, 4, pal.accent); px(ctx, -22, -94, 5, 6, pal.glow); }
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
    if (key === 'dawn') { px(ctx, -20, -74, 8, 8, pal.glow); px(ctx, 14, -74, 8, 8, pal.accent); }
    if (key === 'dusk') px(ctx, 16, -50, 8, 18, pal.glow);
    if (key === 'gilded') { px(ctx, -8, -38, 16, 3, pal.accent); px(ctx, 18, -70, 8, 8, pal.glow); }
    if (key === 'dusk') { px(ctx, -26, -46, 10, 18, pal.secondary); px(ctx, 18, -54, 8, 14, pal.glow); }
    if (key === 'dawn') { px(ctx, -22, -78, 8, 8, pal.glow); px(ctx, 16, -78, 8, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, -14, -104, 28, 4, pal.glow); px(ctx, -6, -98, 12, 4, pal.accent); }
    if (key === 'gilded') { px(ctx, -10, -40, 20, 3, pal.accent); px(ctx, 20, -74, 8, 8, pal.glow); }
    if (key === 'dusk') { px(ctx, -28, -50, 10, 16, pal.secondary); px(ctx, 20, -58, 8, 12, pal.glow); }
    if (key === 'dawn') { px(ctx, -24, -82, 8, 8, pal.glow); px(ctx, 18, -82, 8, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, -16, -108, 32, 4, pal.glow); px(ctx, -4, -102, 8, 4, pal.accent); }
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
    if (key === 'neon') { px(ctx, 18, -50, 10, 10, pal.glow); px(ctx, -28, -48, 8, 8, pal.accent); }
    if (key === 'oil') px(ctx, 16, -36, 12, 6, pal.metal);
    if (key === 'gilded') { px(ctx, 14, -38, 16, 3, pal.accent); px(ctx, -36, -56, 8, 8, pal.glow); }
    if (key === 'oil') { px(ctx, -34, -38, 10, 14, pal.secondary); px(ctx, 18, -38, 10, 5, pal.metal); }
    if (key === 'neon') { px(ctx, 20, -54, 10, 8, pal.glow); px(ctx, -30, -52, 8, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, -12, -92, 24, 4, pal.accent); px(ctx, -6, -86, 12, 4, pal.glow); }
    if (key === 'gilded') { px(ctx, 16, -42, 16, 3, pal.accent); px(ctx, -38, -60, 8, 8, pal.glow); }
    if (key === 'oil') { px(ctx, -36, -42, 10, 12, pal.secondary); px(ctx, 20, -42, 10, 5, pal.metal); }
    if (key === 'neon') { px(ctx, 22, -58, 10, 8, pal.glow); px(ctx, -32, -56, 8, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, -14, -96, 28, 4, pal.accent); px(ctx, -4, -90, 8, 4, pal.glow); }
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
    if (key === 'breeze') { px(ctx, -30, -44, 10, 16, pal.glow); px(ctx, 20, -42, 10, 16, pal.accent); }
    if (key === 'gilded') px(ctx, -8, -70, 16, 4, pal.accent);
    if (key === 'gilded') { px(ctx, 14, -40, 14, 3, pal.accent); px(ctx, -10, -74, 20, 3, pal.glow); }
    if (key === 'night') { px(ctx, -28, -40, 10, 20, pal.secondary); px(ctx, -8, -68, 16, 3, pal.glow); }
    if (key === 'breeze') { px(ctx, -32, -48, 10, 14, pal.glow); px(ctx, 22, -46, 10, 14, pal.accent); }
    if (key === 'mythic') { px(ctx, -12, -90, 24, 4, pal.glow); px(ctx, -6, -84, 12, 4, pal.accent); }
    if (key === 'gilded') { px(ctx, 16, -44, 14, 3, pal.accent); px(ctx, -12, -78, 24, 3, pal.glow); }
    if (key === 'night') { px(ctx, -30, -44, 10, 18, pal.secondary); px(ctx, -10, -72, 20, 3, pal.glow); }
    if (key === 'breeze') { px(ctx, -34, -52, 10, 12, pal.glow); px(ctx, 24, -50, 10, 12, pal.accent); }
    if (key === 'mythic') { px(ctx, -14, -94, 28, 4, pal.glow); px(ctx, -4, -88, 8, 4, pal.accent); }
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
    if (key === 'flare') { px(ctx, -28, -50, 10, 12, pal.glow); px(ctx, 18, -50, 10, 12, pal.accent); }
    if (key === 'gilded') px(ctx, -8, -40, 16, 4, pal.accent);
    if (key === 'gilded') { px(ctx, 22, -34, 10, 8, pal.accent); px(ctx, -8, -44, 16, 3, pal.glow); }
    if (key === 'obsidian') { px(ctx, -32, -44, 10, 14, pal.secondary); px(ctx, -6, -42, 12, 3, pal.glow); }
    if (key === 'flare') { px(ctx, -30, -54, 10, 10, pal.glow); px(ctx, 20, -54, 10, 10, pal.accent); }
    if (key === 'mythic') { px(ctx, -12, -100, 24, 4, pal.glow); px(ctx, -6, -94, 12, 4, pal.accent); }
    if (key === 'gilded') { px(ctx, 24, -38, 10, 8, pal.accent); px(ctx, -10, -48, 20, 3, pal.glow); }
    if (key === 'obsidian') { px(ctx, -34, -48, 10, 12, pal.secondary); px(ctx, -8, -46, 16, 3, pal.glow); }
    if (key === 'flare') { px(ctx, -32, -58, 10, 10, pal.glow); px(ctx, 22, -58, 10, 10, pal.accent); }
    if (key === 'mythic') { px(ctx, -14, -104, 28, 4, pal.glow); px(ctx, -4, -98, 8, 4, pal.accent); }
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
    if (key === 'encore') { px(ctx, 28, -60, 8, 8, pal.accent); px(ctx, 36, -50, 6, 10, pal.glow); }
    if (key === 'gilded') px(ctx, 20, -36, 12, 4, pal.accent);
    if (key === 'gilded') { px(ctx, 14, -42, 16, 3, pal.accent); px(ctx, 28, -56, 8, 6, pal.glow); }
    if (key === 'night') { px(ctx, -26, -44, 10, 18, pal.secondary); px(ctx, -8, -68, 16, 3, pal.glow); }
    if (key === 'encore') { px(ctx, 30, -64, 8, 8, pal.accent); px(ctx, 38, -54, 6, 8, pal.glow); }
    if (key === 'mythic') { px(ctx, -10, -92, 20, 4, pal.accent); px(ctx, 32, -56, 8, 6, pal.glow); }
    if (key === 'gilded') { px(ctx, 16, -46, 16, 3, pal.accent); px(ctx, 30, -60, 8, 6, pal.glow); }
    if (key === 'night') { px(ctx, -28, -48, 10, 16, pal.secondary); px(ctx, -10, -72, 20, 3, pal.glow); }
    if (key === 'encore') { px(ctx, 32, -68, 8, 8, pal.accent); px(ctx, 40, -58, 6, 8, pal.glow); }
    if (key === 'mythic') { px(ctx, -12, -96, 24, 4, pal.accent); px(ctx, 34, -60, 8, 6, pal.glow); }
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
    if (key === 'rift') { px(ctx, -22, -48, 10, 14, pal.glow); px(ctx, 18, -46, 10, 12, pal.accent); }
    if (key === 'gilded') px(ctx, 24, -42, 8, 8, pal.accent);
    if (key === 'gilded') { px(ctx, -8, -38, 16, 3, pal.accent); px(ctx, 26, -46, 8, 8, pal.glow); }
    if (key === 'night') { px(ctx, -26, -42, 10, 18, pal.secondary); px(ctx, -8, -70, 16, 3, pal.glow); }
    if (key === 'rift') { px(ctx, -24, -52, 10, 12, pal.glow); px(ctx, 20, -50, 10, 10, pal.accent); }
    if (key === 'mythic') { px(ctx, -10, -98, 20, 4, pal.glow); px(ctx, 24, -52, 12, 10, pal.accent); }
    if (key === 'gilded') { px(ctx, -10, -42, 20, 3, pal.accent); px(ctx, 28, -50, 8, 8, pal.glow); }
    if (key === 'night') { px(ctx, -28, -46, 10, 16, pal.secondary); px(ctx, -10, -74, 20, 3, pal.glow); }
    if (key === 'rift') { px(ctx, -26, -56, 10, 12, pal.glow); px(ctx, 22, -54, 10, 10, pal.accent); }
    if (key === 'mythic') { px(ctx, -12, -102, 24, 4, pal.glow); px(ctx, 26, -56, 12, 8, pal.accent); }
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
    if (key === 'petal') { px(ctx, -22, -70, 8, 8, pal.glow); px(ctx, 14, -72, 8, 8, pal.accent); }
    if (key === 'gilded') px(ctx, 18, -38, 10, 10, pal.accent);
    if (key === 'gilded') { px(ctx, 14, -36, 10, 10, pal.accent); px(ctx, -8, -78, 16, 3, pal.glow); }
    if (key === 'night') { px(ctx, -28, -40, 10, 16, pal.secondary); px(ctx, -8, -68, 16, 3, pal.glow); }
    if (key === 'petal') { px(ctx, -24, -74, 8, 8, pal.glow); px(ctx, 16, -76, 8, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, -10, -94, 20, 4, pal.accent); px(ctx, -20, -80, 6, 6, pal.glow); }
    if (key === 'gilded') { px(ctx, 16, -40, 10, 10, pal.accent); px(ctx, -10, -82, 20, 3, pal.glow); }
    if (key === 'night') { px(ctx, -30, -44, 10, 14, pal.secondary); px(ctx, -10, -72, 20, 3, pal.glow); }
    if (key === 'petal') { px(ctx, -26, -78, 8, 8, pal.glow); px(ctx, 18, -80, 8, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, -12, -98, 24, 4, pal.accent); px(ctx, -22, -84, 6, 6, pal.glow); }
  }
  if (model === 'king') {
    if (key === 'mythic') {
      px(ctx, -12, -94, 24, 4, pal.accent);
      px(ctx, -4, -100, 8, 6, pal.glow);
      px(ctx, -6, -120, 12, 6, pal.accent);
    }
    if (key === 'exile') px(ctx, -26, -50, 12, 24, pal.secondary);
    if (key === 'gilded') px(ctx, 16, -48, 5, 26, pal.accent);
    if (key === 'aurora') px(ctx, -20, -70, 8, 12, pal.glow);
    if (key === 'mythic') px(ctx, -14, -104, 28, 5, pal.glow);
    if (key === 'gilded') {
      px(ctx, -16, -70, 6, 8, pal.accent);
      px(ctx, 10, -70, 6, 8, pal.accent);
      px(ctx, -10, -36, 20, 4, '#6a3e08');
      px(ctx, -26, -48, 10, 18, pal.accent);
      px(ctx, 14, -78, 5, 7, '#fff6d0');
      px(ctx, -18, -78, 5, 7, pal.glow);
      px(ctx, -9, -55, 7, 4, '#fff6d0');
      px(ctx, 2, -55, 7, 4, '#fff6d0');
      px(ctx, -7, -54, 3, 3, '#1a1420');
      px(ctx, 4, -54, 3, 3, '#1a1420');
    }
    if (key === 'aurora') { px(ctx, -18, -60, 8, 12, pal.glow); px(ctx, 12, -60, 8, 12, pal.accent); }
    if (key === 'exile') px(ctx, 16, -50, 8, 20, pal.metal);
    if (key === 'gilded') {
      px(ctx, -18, -74, 6, 8, pal.accent);
      px(ctx, 12, -74, 6, 8, pal.glow);
      px(ctx, -8, -40, 16, 3, '#6a3e08');
    }
    if (key === 'exile') { px(ctx, -28, -54, 12, 20, pal.secondary); px(ctx, 18, -54, 8, 16, pal.metal); }
    if (key === 'aurora') { px(ctx, -20, -64, 8, 10, pal.glow); px(ctx, 14, -64, 8, 10, pal.accent); }
    if (key === 'mythic') { px(ctx, -16, -108, 32, 4, pal.glow); px(ctx, -6, -124, 12, 5, pal.accent); }
    if (key === 'gilded') { px(ctx, -20, -78, 6, 8, pal.accent); px(ctx, 14, -78, 6, 8, pal.glow); px(ctx, -10, -42, 20, 3, '#6a3e08'); }
    if (key === 'exile') { px(ctx, -30, -58, 12, 18, pal.secondary); px(ctx, 20, -58, 8, 14, pal.metal); }
    if (key === 'aurora') { px(ctx, -22, -68, 8, 10, pal.glow); px(ctx, 16, -68, 8, 10, pal.accent); }
    if (key === 'mythic') { px(ctx, -18, -112, 36, 4, pal.glow); px(ctx, -4, -128, 8, 5, pal.accent); }
  }
  if (key === 'gilded') {
    px(ctx, -12, -36, 24, 3, pal.accent);
    px(ctx, -8, -18, 16, 3, pal.metal);
  }
  if (model === 'knight' && key === 'gilded') {
    px(ctx, -26, -128, 5, 6, pal.accent);
    px(ctx, 20, -128, 5, 6, pal.glow);
    px(ctx, -8, -42, 16, 3, '#6a3e0c');
  }
  if (model === 'knight' && key === 'night') {
    px(ctx, -46, -70, 10, 26, pal.cape);
    px(ctx, -8, -76, 16, 3, pal.glow);
  }
  if (model === 'paladin' && key === 'cinder') {
    px(ctx, -34, -100, 10, 8, pal.secondary);
    px(ctx, 20, -58, 14, 10, pal.glow);
  }
  if (model === 'lancer' && key === 'mythic') {
    px(ctx, -22, -124, 5, 8, pal.accent);
    px(ctx, 16, -124, 5, 8, pal.glow);
  }
  if (model === 'archer' && key === 'storm') {
    px(ctx, -28, -96, 5, 10, pal.glow);
    px(ctx, 20, -96, 5, 10, pal.accent);
  }
  if (model === 'rogue' && key === 'obsidian') {
    px(ctx, -26, -70, 5, 12, pal.secondary);
  }
  if (model === 'druid' && key === 'bloom') {
    px(ctx, -18, -100, 6, 8, pal.glow);
    px(ctx, 12, -100, 6, 8, pal.accent);
  }
  if (model === 'golem' && key === 'cobalt') {
    px(ctx, -20, -70, 8, 6, pal.glow);
    px(ctx, 12, -70, 8, 6, pal.accent);
  }
  if (model === 'monk' && key === 'cloud') {
    px(ctx, -10, -100, 20, 4, pal.glow);
    px(ctx, 24, -40, 8, 6, pal.accent);
  }
  if (model === 'mage' && key === 'pearl') {
    px(ctx, -8, -140, 16, 6, pal.glow);
    px(ctx, 20, -70, 8, 8, pal.accent);
  }
  if (model === 'reaper' && key === 'wisp') {
    px(ctx, 50, -90, 8, 8, pal.glow);
    px(ctx, -8, -110, 16, 4, pal.accent);
  }
  if (model === 'crystal' && key === 'prism') {
    px(ctx, -8, -130, 16, 6, pal.glow);
    px(ctx, 16, -80, 6, 10, pal.accent);
  }
  if (model === 'venom' && key === 'bloom') {
    px(ctx, -40, -70, 8, 8, pal.glow);
    px(ctx, 32, -70, 8, 8, pal.accent);
  }
  if (model === 'cleric' && key === 'dawn') {
    px(ctx, -8, -108, 16, 4, pal.glow);
    px(ctx, -10, -52, 8, 4, pal.skin);
    px(ctx, 2, -52, 8, 4, pal.skin);
  }
  if (model === 'tinker' && key === 'neon') {
    px(ctx, -40, -50, 8, 8, pal.glow);
    px(ctx, 48, -44, 8, 8, pal.accent);
  }
  if (model === 'dancer' && key === 'breeze') {
    px(ctx, -36, -60, 10, 16, pal.glow);
    px(ctx, 28, -58, 10, 16, pal.accent);
  }
  if (model === 'magma' && key === 'flare') {
    px(ctx, -8, -120, 16, 6, pal.glow);
    px(ctx, 20, -50, 8, 8, pal.accent);
  }
  if (model === 'bard' && key === 'encore') {
    px(ctx, 34, -80, 8, 8, pal.accent);
    px(ctx, -8, -108, 16, 4, pal.glow);
  }
  if (model === 'void' && key === 'rift') {
    px(ctx, 28, -56, 12, 12, pal.glow);
    px(ctx, -8, -90, 16, 4, pal.accent);
  }
  if (model === 'alchemist' && key === 'petal') {
    px(ctx, -20, -86, 8, 8, pal.glow);
    px(ctx, 16, -88, 8, 8, pal.accent);
  }
  if (model === 'king' && key === 'gilded') {
    px(ctx, -10, -36, 20, 4, '#6a3e08');
    px(ctx, -9, -55, 7, 4, '#fff6d0');
    px(ctx, 2, -55, 7, 4, '#fff6d0');
    px(ctx, -7, -54, 3, 3, '#1a1420');
    px(ctx, 4, -54, 3, 3, '#1a1420');
  }
  if (model === 'knight' && key === 'triumph') {
    px(ctx, -8, -108, 16, 4, pal.accent);
    px(ctx, -4, -114, 8, 6, pal.glow);
    px(ctx, -3, -102, 6, 16, pal.accent);
    px(ctx, -2, -88, 4, 12, pal.glow);
  }
  if (model === 'paladin' && key === 'gilded') {
    px(ctx, -28, -48, 12, 18, pal.accent);
    px(ctx, 16, -70, 10, 16, pal.glow);
  }
  if (model === 'paladin' && key === 'cinder') {
    px(ctx, -40, -70, 16, 20, shade(pal.secondary, -8));
    px(ctx, -8, -40, 16, 4, pal.glow);
  }
  if (model === 'paladin' && key === 'dawn') {
    px(ctx, -10, -96, 20, 6, pal.glow);
    px(ctx, 18, -78, 8, 14, pal.accent);
  }
  if (model === 'paladin' && key === 'mythic') {
    px(ctx, -6, -108, 12, 8, '#ffffff');
    px(ctx, -36, -88, 8, 10, pal.glow);
    px(ctx, -35, -100, 8, 16, pal.glow);
    px(ctx, -33, -116, 6, 16, '#fff6d0');
    px(ctx, -31, -132, 5, 16, '#ffffff');
    px(ctx, -6, -148, 12, 52, '#fff6d0');
  }
  if (model === 'lancer' && key === 'gilded') {
    px(ctx, 22, -42, 18, 4, pal.accent);
    px(ctx, -16, -78, 12, 8, pal.glow);
  }
  if (model === 'lancer' && key === 'night') {
    px(ctx, -20, -70, 40, 8, pal.secondary);
    px(ctx, 24, -40, 16, 4, pal.metal);
  }
  if (model === 'lancer' && key === 'aurora') {
    px(ctx, -22, -100, 8, 14, pal.glow);
    px(ctx, 16, -100, 8, 14, pal.accent);
  }
  if (model === 'lancer' && key === 'mythic') {
    px(ctx, -8, -118, 16, 5, pal.accent);
    px(ctx, 28, -42, 10, 6, '#ffffff');
  }
  if (model === 'archer' && key === 'gilded') {
    px(ctx, 18, -50, 10, 16, pal.accent);
    px(ctx, -36, -70, 10, 12, pal.glow);
  }
  if (model === 'archer' && key === 'night') {
    px(ctx, -30, -52, 16, 28, pal.cape);
    px(ctx, 20, -60, 8, 20, pal.metal);
  }
  if (model === 'archer' && key === 'storm') {
    px(ctx, -8, -90, 16, 5, pal.glow);
    px(ctx, 24, -48, 8, 14, pal.accent);
  }
  if (model === 'archer' && key === 'mythic') {
    px(ctx, -8, -100, 16, 5, pal.accent);
  }
  if (model === 'rogue' && key === 'gilded') {
    px(ctx, -20, -72, 5, 8, pal.accent);
    px(ctx, 14, -72, 5, 8, pal.glow);
  }
  if (model === 'rogue' && key === 'obsidian') {
    px(ctx, -18, -78, 36, 8, pal.secondary);
    px(ctx, -20, -72, 5, 8, pal.metal);
  }
  if (model === 'rogue' && key === 'violet') {
    px(ctx, 10, -42, 16, 5, pal.glow);
    px(ctx, -20, -72, 5, 8, pal.accent);
  }
  if (model === 'rogue' && key === 'mythic') {
    px(ctx, -8, -96, 16, 5, pal.accent);
    px(ctx, 16, -74, 5, 8, pal.glow);
  }
  if (model === 'druid' && key !== 'default') {
    px(ctx, -6, -108, 12, 5, pal.accent);
    px(ctx, 18, -70, 8, 10, pal.glow);
  }
  if (model === 'golem' && key !== 'default') {
    px(ctx, -8, -100, 16, 5, pal.accent);
    px(ctx, -40, -36, 10, 10, pal.metal);
  }
  if (model === 'monk' && key !== 'default') {
    px(ctx, -6, -96, 12, 5, pal.glow);
    px(ctx, 20, -36, 8, 8, pal.accent);
  }
  if (model === 'mage' && key !== 'default') {
    px(ctx, -6, -120, 12, 5, pal.glow);
    px(ctx, 20, -70, 8, 10, pal.accent);
  }
  if (model === 'reaper' && key !== 'default') {
    px(ctx, -6, -108, 12, 5, pal.accent);
    px(ctx, 48, -88, 8, 8, pal.glow);
  }
  if (model === 'crystal' && key !== 'default') {
    px(ctx, -6, -108, 12, 5, pal.glow);
    px(ctx, -40, -48, 8, 12, pal.accent);
  }
  if (model === 'venom' && key !== 'default') {
    px(ctx, -6, -96, 12, 5, pal.glow);
    px(ctx, 40, -40, 8, 8, pal.accent);
  }
  if (model === 'cleric' && key !== 'default') {
    px(ctx, -6, -104, 12, 5, pal.glow);
    px(ctx, 20, -64, 8, 8, pal.accent);
  }
  if (model === 'tinker' && key !== 'default') {
    px(ctx, -6, -100, 12, 5, pal.glow);
    px(ctx, 48, -44, 8, 8, pal.accent);
  }
  if (model === 'dancer' && key !== 'default') {
    px(ctx, -6, -104, 12, 5, pal.glow);
    px(ctx, 44, -48, 8, 8, pal.accent);
  }
  if (model === 'magma' && key !== 'default') {
    px(ctx, -6, -112, 12, 5, pal.glow);
    px(ctx, 28, -36, 8, 8, pal.accent);
  }
  if (model === 'bard' && key !== 'default') {
    px(ctx, -6, -108, 12, 5, pal.glow);
    px(ctx, 40, -70, 8, 8, pal.accent);
  }
  if (model === 'void' && key !== 'default') {
    px(ctx, -6, -96, 12, 5, pal.glow);
    px(ctx, 36, -48, 8, 8, '#7af0ff');
  }
  if (model === 'alchemist' && key !== 'default') {
    px(ctx, -6, -112, 12, 5, pal.accent);
    px(ctx, 28, -50, 8, 8, pal.glow);
  }
  if (model === 'king' && key !== 'default' && key !== 'gilded') {
    px(ctx, -6, -112, 12, 5, pal.accent);
    px(ctx, 18, -48, 8, 10, pal.glow);
  }
  if (model === 'druid' && key === 'gilded') {
    px(ctx, -8, -112, 16, 4, pal.accent);
    px(ctx, 20, -74, 6, 10, pal.glow);
  }
  if (model === 'golem' && key === 'gilded') {
    px(ctx, -10, -104, 20, 4, pal.accent);
    px(ctx, -42, -40, 8, 8, pal.metal);
  }
  if (model === 'monk' && key === 'gilded') {
    px(ctx, -8, -100, 16, 4, pal.glow);
    px(ctx, 22, -40, 6, 8, pal.accent);
  }
  if (model === 'mage' && key === 'gilded') {
    px(ctx, -8, -124, 16, 4, pal.glow);
    px(ctx, 18, -74, 6, 10, pal.accent);
  }
  if (model === 'reaper' && key === 'gilded') {
    px(ctx, -8, -112, 16, 4, pal.accent);
    px(ctx, 46, -90, 6, 8, pal.glow);
  }
  if (model === 'crystal' && key === 'gilded') {
    px(ctx, -8, -112, 16, 4, pal.glow);
    px(ctx, -42, -50, 6, 12, pal.accent);
  }
  if (model === 'venom' && key === 'gilded') {
    px(ctx, -8, -100, 16, 4, pal.glow);
    px(ctx, 38, -42, 6, 8, pal.accent);
  }
  if (model === 'cleric' && key === 'gilded') {
    px(ctx, -8, -108, 16, 4, pal.glow);
    px(ctx, 18, -66, 6, 8, pal.accent);
  }
  if (model === 'tinker' && key === 'gilded') {
    px(ctx, -8, -104, 16, 4, pal.glow);
    px(ctx, 46, -46, 6, 8, pal.accent);
  }
  if (model === 'dancer' && key === 'gilded') {
    px(ctx, -8, -108, 16, 4, pal.glow);
    px(ctx, 42, -50, 6, 8, pal.accent);
  }
  if (model === 'magma' && key === 'gilded') {
    px(ctx, -8, -116, 16, 4, pal.glow);
    px(ctx, 26, -38, 6, 8, pal.accent);
  }
  if (model === 'bard' && key === 'gilded') {
    px(ctx, -8, -112, 16, 4, pal.glow);
    px(ctx, 38, -72, 6, 8, pal.accent);
  }
  if (model === 'void' && key === 'gilded') {
    px(ctx, -8, -100, 16, 4, pal.glow);
    px(ctx, 34, -50, 6, 8, '#7af0ff');
  }
  if (model === 'alchemist' && key === 'gilded') {
    px(ctx, -8, -116, 16, 4, pal.accent);
    px(ctx, 26, -52, 6, 8, pal.glow);
  }
  if (model === 'king' && key === 'gilded') {
    px(ctx, -8, -108, 16, 4, pal.accent);
    px(ctx, 16, -50, 6, 10, pal.glow);
  }
  if (model === 'druid' && (key === 'moss' || key === 'bloom' || key === 'mythic')) {
    px(ctx, -10, -116, 20, 4, pal.glow);
    px(ctx, 18, -78, 6, 8, pal.accent);
  }
  if (model === 'golem' && (key === 'rust' || key === 'cobalt' || key === 'mythic')) {
    px(ctx, -12, -108, 24, 4, pal.accent);
    px(ctx, 36, -36, 8, 8, pal.metal);
  }
  if (model === 'monk' && (key === 'night' || key === 'cloud' || key === 'mythic')) {
    px(ctx, -10, -104, 20, 4, pal.glow);
    px(ctx, 18, -44, 6, 8, pal.accent);
  }
  if (model === 'mage' && (key === 'abyss' || key === 'pearl' || key === 'mythic')) {
    px(ctx, -10, -128, 20, 4, pal.glow);
    px(ctx, 16, -78, 6, 10, pal.accent);
  }
  if (model === 'reaper' && (key === 'night' || key === 'wisp' || key === 'mythic')) {
    px(ctx, -10, -116, 20, 4, pal.accent);
    px(ctx, 44, -94, 6, 8, pal.glow);
  }
  if (model === 'crystal' && (key === 'obsidian' || key === 'prism' || key === 'mythic')) {
    px(ctx, -10, -116, 20, 4, pal.glow);
    px(ctx, -44, -54, 6, 12, pal.accent);
  }
  if (model === 'venom' && (key === 'night' || key === 'bloom' || key === 'mythic')) {
    px(ctx, -10, -104, 20, 4, pal.glow);
    px(ctx, 36, -46, 6, 8, pal.accent);
  }
  if (model === 'cleric' && (key === 'dusk' || key === 'dawn' || key === 'mythic')) {
    px(ctx, -10, -112, 20, 4, pal.glow);
    px(ctx, 16, -70, 6, 8, pal.accent);
  }
  if (model === 'tinker' && (key === 'oil' || key === 'neon' || key === 'mythic')) {
    px(ctx, -10, -108, 20, 4, pal.glow);
    px(ctx, 44, -50, 6, 8, pal.accent);
  }
  if (model === 'dancer' && (key === 'night' || key === 'breeze' || key === 'mythic')) {
    px(ctx, -10, -112, 20, 4, pal.glow);
    px(ctx, 40, -54, 6, 8, pal.accent);
  }
  if (model === 'magma' && (key === 'obsidian' || key === 'flare' || key === 'mythic')) {
    px(ctx, -10, -120, 20, 4, pal.glow);
    px(ctx, 24, -42, 6, 8, pal.accent);
  }
  if (model === 'bard' && (key === 'night' || key === 'encore' || key === 'mythic')) {
    px(ctx, -10, -116, 20, 4, pal.glow);
    px(ctx, 36, -76, 6, 8, pal.accent);
  }
  if (model === 'void' && (key === 'night' || key === 'rift' || key === 'mythic')) {
    px(ctx, -10, -104, 20, 4, pal.glow);
    px(ctx, 32, -54, 6, 8, '#7af0ff');
  }
  if (model === 'alchemist' && (key === 'night' || key === 'petal' || key === 'mythic')) {
    px(ctx, -10, -120, 20, 4, pal.accent);
    px(ctx, 24, -56, 6, 8, pal.glow);
  }
  if (model === 'king' && (key === 'exile' || key === 'aurora' || key === 'mythic')) {
    px(ctx, -10, -116, 20, 4, pal.accent);
    px(ctx, 16, -48, 6, 8, pal.glow);
  }

  /* skin-set-upgrade */
  if (key !== 'default') {
    if (model === 'knight') {
      if (key === 'gilded') { px(ctx, -40, -120, 8, 10, pal.accent); px(ctx, 32, -120, 8, 10, pal.accent); px(ctx, -8, -88, 16, 4, pal.glow); }
      if (key === 'night') { px(ctx, -34, -54, 16, 28, pal.cape); px(ctx, -12, -70, 24, 4, pal.metal); }
      if (key === 'banner') { px(ctx, -46, -90, 6, 36, pal.metal); px(ctx, -42, -88, 20, 14, pal.glow); }
      if (key === 'triumph') { px(ctx, -8, -112, 16, 4, pal.accent); px(ctx, -3, -120, 6, 10, pal.glow); }
    } else if (model === 'paladin') {
      if (key === 'gilded') { px(ctx, 18, -80, 24, 16, pal.accent); px(ctx, -10, -40, 20, 6, pal.glow); }
      if (key === 'cinder') { px(ctx, -36, -150, 10, 16, pal.glow); px(ctx, -16, -70, 32, 4, pal.metal); }
      if (key === 'dawn') { px(ctx, -20, -90, 40, 6, pal.glow); px(ctx, -8, -98, 16, 6, pal.accent); }
      if (key === 'mythic') { px(ctx, -14, -100, 28, 8, '#fff1c2'); px(ctx, 20, -86, 20, 14, pal.glow); }
    } else if (model === 'lancer') {
      if (key === 'gilded') { px(ctx, -36, -130, 10, 12, pal.accent); px(ctx, 26, -130, 10, 12, pal.accent); }
      if (key === 'night') { px(ctx, -22, -96, 44, 8, pal.secondary); px(ctx, 32, -100, 8, 20, pal.metal); }
      if (key === 'aurora') { px(ctx, -28, -120, 8, 16, pal.glow); px(ctx, 20, -120, 8, 16, pal.accent); }
      if (key === 'mythic') { px(ctx, -12, -140, 24, 8, pal.glow); px(ctx, 30, -112, 10, 18, '#ffffff'); }
    } else if (model === 'archer') {
      if (key === 'gilded') { px(ctx, 22, -96, 8, 68, pal.accent); px(ctx, -10, -82, 20, 4, pal.glow); }
      if (key === 'night') { px(ctx, -32, -46, 14, 24, pal.secondary); px(ctx, -20, -80, 10, 14, pal.metal); }
      if (key === 'storm') { px(ctx, -24, -90, 12, 16, pal.glow); }
      if (key === 'mythic') { px(ctx, -12, -104, 24, 8, pal.accent); }
    } else if (model === 'rogue') {
      if (key === 'gilded') { px(ctx, 16, -32, 8, 6, pal.accent); px(ctx, -24, -32, 8, 6, pal.accent); }
      if (key === 'obsidian') { px(ctx, -22, -86, 44, 16, pal.secondary); px(ctx, -10, -60, 20, 4, pal.metal); }
      if (key === 'violet') { px(ctx, 18, -46, 8, 6, pal.cape); px(ctx, -8, -84, 16, 6, pal.glow); }
      if (key === 'mythic') { px(ctx, -12, -96, 24, 8, pal.accent); px(ctx, 18, -34, 8, 5, pal.glow); }
    } else if (model === 'druid') {
      px(ctx, -20, -130, 8, 14, pal.glow); px(ctx, 12, -130, 8, 14, pal.accent);
    } else if (model === 'golem') {
      px(ctx, -12, -110, 24, 8, pal.accent); px(ctx, -8, -44, 16, 8, pal.glow);
    } else if (model === 'monk') {
      px(ctx, -16, -110, 32, 6, pal.glow); px(ctx, 18, -28, 8, 16, pal.accent);
    } else if (model === 'mage') {
      px(ctx, -6, -146, 12, 10, pal.glow); px(ctx, 24, -70, 10, 10, '#7ae0ff');
    } else if (model === 'reaper') {
      px(ctx, 46, -104, 14, 18, pal.glow); px(ctx, -16, -80, 32, 6, pal.accent);
    } else if (model === 'crystal') {
      px(ctx, -6, -132, 12, 12, '#ffffff'); px(ctx, -30, -64, 10, 16, pal.glow);
    } else if (model === 'venom') {
      px(ctx, -16, -84, 32, 10, pal.secondary); px(ctx, 22, -44, 8, 12, pal.glow);
    } else if (model === 'cleric') {
      px(ctx, -18, -116, 36, 6, pal.glow); px(ctx, 18, -98, 12, 10, pal.accent);
    } else if (model === 'tinker') {
      px(ctx, -18, -84, 36, 8, pal.accent); px(ctx, 28, -48, 12, 12, pal.glow);
    } else if (model === 'dancer') {
      px(ctx, -32, -56, 8, 28, pal.glow); px(ctx, 24, -52, 8, 28, pal.accent);
    } else if (model === 'magma') {
      px(ctx, -24, -122, 8, 14, pal.glow); px(ctx, 16, -122, 8, 14, pal.accent);
    } else if (model === 'bard') {
      px(ctx, -10, -102, 20, 8, pal.accent); px(ctx, 22, -52, 16, 12, pal.glow);
    } else if (model === 'void') {
      px(ctx, -32, -74, 12, 16, '#7af0ff'); px(ctx, 20, -70, 12, 16, pal.glow);
    } else if (model === 'alchemist') {
      px(ctx, -6, -104, 12, 10, pal.glow); px(ctx, 20, -40, 10, 14, pal.accent);
    } else if (model === 'king') {
      px(ctx, -4, -154, 8, 6, pal.accent); px(ctx, 20, -82, 12, 12, pal.glow);
    }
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
  const flag = Math.sin(t * 7) * 2.4;
  const nightKnight = pal.primary === '#1e3048' || pal.primary === '#24344c' || pal.primary === '#1a2c48';
  const mane = nightKnight ? '#6e86a4' : '#c48a28';
  const cream = nightKnight ? '#d7e6f5' : '#fff6d0';
  const ivory = nightKnight ? '#c5d4e4' : '#f4e0c0';
  cape(ctx, pal, t, -32, -50, 16, 40);
  px(ctx, -30 + sway, -16, 12, 14, shade(pal.cape, -18));
  px(ctx, -42, -84, 4, 40, pal.metal);
  px(ctx, -40, -82, 18, 14, pal.accent);
  px(ctx, -36, -78, 10, 7, pal.glow);
  px(ctx, -33, -75, 5, 3, '#ffffff');
  px(ctx, -38, -90, 4, 10, pal.accent);
  px(ctx, -24 + flag, -80, 12, 8, pal.glow);
  px(ctx, -20 + flag, -76, 6, 4, '#ffffff');
  legs(ctx, pal, bob, false, 20);
  px(ctx, -13, -26, 11, 10, pal.metal);
  px(ctx, 3, -26, 11, 10, pal.metal);
  px(ctx, -14, -8 + bob, 12, 6, shade(pal.secondary, -28));
  px(ctx, 2, -8 - bob, 12, 6, shade(pal.secondary, -28));
  px(ctx, -12, -4 + bob, 3, 3, pal.accent);
  px(ctx, 8, -4 - bob, 3, 3, pal.accent);
  px(ctx, -16, -22, 10, 4, pal.accent);
  px(ctx, 6, -22, 10, 4, pal.accent);
  torso(ctx, pal, -44, 28, 28);
  px(ctx, -12, -40, 24, 5, pal.accent);
  px(ctx, -8, -34, 16, 13, pal.metal);
  px(ctx, -5, -31, 10, 8, pal.glow);
  px(ctx, -2, -28, 4, 4, '#ffffff');
  px(ctx, -10, -22, 20, 3, shade(pal.primary, -18));
  arms(ctx, pal, -42, slash ? 8 : 0);
  px(ctx, -24, -50, 13, 15, pal.metal);
  px(ctx, 11, -50, 13, 15, pal.metal);
  px(ctx, -22, -48, 9, 7, pal.accent);
  px(ctx, 13, -48, 9, 7, pal.accent);
  px(ctx, -30, -50, 12, 16, mane);
  px(ctx, 18, -50, 12, 16, mane);
  px(ctx, -34, -46, 8, 12, shade(mane, 18));
  px(ctx, 26, -46, 8, 12, shade(mane, 18));
  px(ctx, -26, -42, 8, 8, shade(mane, -18));
  px(ctx, 18, -42, 8, 8, shade(mane, -18));
  px(ctx, -22, -54, 10, 8, mane);
  px(ctx, 12, -54, 10, 8, mane);
  face(ctx, pal, -58);
  px(ctx, -16, -68, 32, 18, pal.metal);
  px(ctx, -14, -58, 28, 6, '#152033');
  px(ctx, -12, -57, 10, 4, pal.glow);
  px(ctx, 2, -57, 10, 4, pal.glow);
  px(ctx, -9, -56, 2, 2, '#ffffff');
  px(ctx, 6, -56, 2, 2, '#ffffff');
  px(ctx, -20, -72, 10, 8, pal.metal);
  px(ctx, 10, -72, 10, 8, pal.metal);
  px(ctx, -22, -64, 8, 10, mane);
  px(ctx, 14, -64, 8, 10, mane);
  px(ctx, -26, -60, 6, 8, shade(mane, -16));
  px(ctx, 20, -60, 6, 8, shade(mane, -16));
  px(ctx, -18, -78, 8, 8, pal.accent);
  px(ctx, -22, -86, 8, 10, pal.accent);
  px(ctx, -28, -96, 8, 12, shade(pal.accent, 18));
  px(ctx, -34, -108, 8, 12, pal.glow);
  px(ctx, -32, -118, 7, 10, cream);
  px(ctx, -26, -126, 6, 8, '#ffffff');
  px(ctx, -22, -122, 6, 8, pal.accent);
  px(ctx, -20, -120, 5, 6, pal.accent);
  px(ctx, 10, -78, 8, 8, pal.accent);
  px(ctx, 14, -86, 8, 10, pal.accent);
  px(ctx, 20, -96, 8, 12, shade(pal.accent, 18));
  px(ctx, 26, -108, 8, 12, pal.glow);
  px(ctx, 24, -118, 7, 10, cream);
  px(ctx, 18, -126, 6, 8, '#ffffff');
  px(ctx, 16, -122, 6, 8, pal.accent);
  px(ctx, 14, -120, 5, 6, pal.accent);
  px(ctx, -6, -78, 12, 5, pal.accent);
  px(ctx, -3, -84, 6, 6, pal.glow);
  px(ctx, -44, -54, 24, 40, pal.secondary);
  px(ctx, -42, -52, 20, 36, pal.metal);
  px(ctx, -39, -46, 14, 22, pal.accent);
  px(ctx, -37, -42, 10, 12, pal.glow);
  px(ctx, -35, -38, 6, 6, '#ffffff');
  px(ctx, -36, -30, 10, 4, pal.accent);
  px(ctx, -46, -48, 5, 10, pal.accent);
  px(ctx, -46, -36, 5, 8, pal.glow);
  px(ctx, -40, -16, 16, 6, shade(pal.metal, -20));
  px(ctx, -38, -14, 12, 3, pal.accent);
  px(ctx, -20, -34, 7, 6, pal.skin);
  px(ctx, -14, -18, 10, 8, pal.metal);
  px(ctx, 4, -18, 10, 8, pal.metal);
  if (slash) {
    px(ctx, 16, -38, 8, 6, pal.skin);
    px(ctx, 22, -42, 34, 8, shade(pal.metal, -28));
    px(ctx, 22, -44, 34, 4, pal.metal);
    px(ctx, 54, -52, 10, 20, pal.glow);
    px(ctx, 24, -46, 28, 2, '#ffffff');
    px(ctx, 20, -36, 14, 5, pal.accent);
    px(ctx, 62, -46, 6, 6, '#ffffff');
  } else {
    px(ctx, 15, -32, 7, 6, pal.skin);
    px(ctx, 20, -66, 8, 50, shade(pal.metal, -24));
    px(ctx, 21, -66, 6, 48, pal.metal);
    px(ctx, 23, -60, 2, 20, '#ffffff');
    px(ctx, 16, -18, 16, 5, pal.accent);
    px(ctx, 21, -72, 6, 8, pal.glow);
    px(ctx, 20, -78, 8, 6, pal.accent);
  }
  px(ctx, -24, -130, 4, 4, '#ffffff');
  px(ctx, 20, -130, 4, 4, '#ffffff');
  px(ctx, -10, -74, 20, 3, pal.accent);
  const tail = Math.sin(t * 6) * 2;
  px(ctx, -36, -22 + tail, 10, 7, mane);
  px(ctx, -42, -16 + tail, 8, 6, shade(mane, 16));
  px(ctx, -46, -12 + tail, 6, 5, shade(mane, -14));
  px(ctx, -44, -10 + tail, 4, 4, pal.accent);
  px(ctx, -11, -48, 22, 4, pal.metal);
  px(ctx, -8, -47, 16, 2, pal.accent);
  px(ctx, -11, -56, 3, 3, '#1a1420');
  px(ctx, 6, -56, 3, 3, '#1a1420');
  px(ctx, -16, -50, 32, 7, mane);
  px(ctx, -12, -48, 24, 4, shade(mane, 18));
  px(ctx, -22, -36, 5, 5, pal.accent);
  px(ctx, 17, -36, 5, 5, pal.accent);
  px(ctx, -5, -24, 10, 5, pal.accent);
  px(ctx, -3, -23, 6, 3, pal.glow);
  px(ctx, -18, -70, 8, 4, pal.metal);
  px(ctx, 10, -70, 8, 4, pal.metal);
  px(ctx, -30, -72, 8, 10, mane);
  px(ctx, 22, -72, 8, 10, mane);
  px(ctx, -28, -70, 4, 6, shade(mane, 22));
  px(ctx, 24, -70, 4, 6, shade(mane, 22));
  px(ctx, -22, -76, 10, 5, pal.accent);
  px(ctx, 12, -76, 10, 5, pal.accent);
  px(ctx, -38, -40, 4, 3, '#6a3e0c');
  px(ctx, -32, -40, 4, 3, '#6a3e0c');
  px(ctx, -36, -36, 6, 3, pal.accent);
  px(ctx, -34, -34, 3, 2, '#ffffff');
  px(ctx, -18, -52, 6, 8, mane);
  px(ctx, 12, -52, 6, 8, mane);
  px(ctx, -40, -18 + tail, 5, 4, shade(mane, 20));
  px(ctx, -8, -62, 16, 3, pal.accent);
  px(ctx, -6, -61, 12, 2, pal.glow);
  px(ctx, -4, -34, 8, 6, pal.accent);
  px(ctx, -2, -32, 4, 3, pal.glow);
  px(ctx, -16, -10 + bob, 4, 3, mane);
  px(ctx, 10, -10 - bob, 4, 3, mane);
  px(ctx, -36, -42, 8, 6, pal.accent);
  px(ctx, 28, -42, 8, 6, pal.accent);
  px(ctx, -22, -54, 8, 2, ivory);
  px(ctx, 14, -54, 8, 2, ivory);
  px(ctx, -24, -52, 6, 2, cream);
  px(ctx, 18, -52, 6, 2, cream);
  px(ctx, -8, -52, 16, 4, pal.accent);
  px(ctx, -4, -50, 8, 2, pal.glow);
  px(ctx, -20, -74, 6, 4, mane);
  px(ctx, 14, -74, 6, 4, mane);
  px(ctx, -18, -80, 6, 4, pal.accent);
  px(ctx, 12, -80, 6, 4, pal.accent);
  px(ctx, -14, -12 + bob, 5, 3, mane);
  px(ctx, 9, -12 - bob, 5, 3, mane);
  px(ctx, -12, -10 + bob, 3, 2, pal.accent);
  px(ctx, 11, -10 - bob, 3, 2, pal.accent);
  px(ctx, -10, -50, 20, 6, pal.accent);
  px(ctx, -6, -48, 12, 3, pal.glow);
  px(ctx, -4, -46, 8, 2, cream);
  px(ctx, -16, -49, 6, 2, ivory);
  px(ctx, 10, -49, 6, 2, ivory);
  px(ctx, -18, -47, 4, 2, cream);
  px(ctx, 14, -47, 4, 2, cream);
  px(ctx, -6, -44, 3, 3, '#ffffff');
  px(ctx, 3, -44, 3, 3, '#ffffff');
  px(ctx, -32, -68, 8, 10, mane);
  px(ctx, 24, -68, 8, 10, mane);
  px(ctx, -30, -66, 4, 6, shade(mane, 20));
  px(ctx, 26, -66, 4, 6, shade(mane, 20));
  px(ctx, -8, -82, 16, 3, pal.accent);
  px(ctx, -4, -86, 8, 3, pal.glow);
  px(ctx, -38, -44, 6, 8, pal.accent);
  px(ctx, 32, -44, 6, 8, pal.glow);
  px(ctx, -20, -28, 8, 4, pal.metal);
  px(ctx, 12, -28, 8, 4, pal.metal);
  px(ctx, -18, -26, 4, 2, pal.accent);
  px(ctx, 14, -26, 4, 2, pal.glow);
  px(ctx, -8, -54, 16, 6, pal.skin);
  px(ctx, -4, -52, 8, 4, mane);
  px(ctx, -2, -51, 4, 2, pal.accent);
  px(ctx, -20, -50, 8, 8, mane);
  px(ctx, 12, -50, 8, 8, mane);
  px(ctx, -18, -48, 36, 5, mane);
  px(ctx, -14, -46, 28, 3, shade(mane, 20));
  px(ctx, -16, -14 + bob, 7, 4, mane);
  px(ctx, 9, -14 - bob, 7, 4, mane);
  px(ctx, -14, -12 + bob, 3, 2, pal.accent);
  px(ctx, 11, -12 - bob, 3, 2, pal.accent);
  px(ctx, -22, -82, 8, 4, pal.accent);
  px(ctx, 14, -82, 8, 4, pal.accent);
  px(ctx, -20, -78, 6, 3, pal.glow);
  px(ctx, 14, -78, 6, 3, pal.glow);
  px(ctx, -50, -8 + tail, 6, 5, shade(mane, 22));
  px(ctx, -48, -6 + tail, 4, 3, pal.accent);
  px(ctx, -36, -38, 6, 4, pal.accent);
  px(ctx, -34, -36, 3, 2, '#ffffff');
  px(ctx, -22, -36, 7, 5, pal.accent);
  px(ctx, 15, -36, 7, 5, pal.glow);
  px(ctx, -20, -34, 3, 3, cream);
  px(ctx, 17, -34, 3, 3, pal.accent);
  px(ctx, 22, -80, 6, 6, pal.accent);
  px(ctx, 24, -78, 3, 3, pal.glow);
  px(ctx, -10, -42, 4, 3, pal.metal);
  px(ctx, 6, -42, 4, 3, pal.metal);
  px(ctx, -8, -41, 2, 2, pal.glow);
  px(ctx, 8, -41, 2, 2, pal.glow);
  px(ctx, -34, -74, 6, 8, shade(mane, 26));
  px(ctx, 28, -74, 6, 8, shade(mane, 26));
  px(ctx, -42, -50, 4, 4, pal.accent);
  px(ctx, -28, -50, 4, 4, pal.accent);
  px(ctx, -42, -22, 4, 4, pal.glow);
  px(ctx, -28, -22, 4, 4, pal.glow);
  px(ctx, -22, -82, 8, 4, pal.metal);
  px(ctx, 14, -82, 8, 4, pal.metal);
  px(ctx, -8, -36, 16, 3, pal.accent);
  px(ctx, -6, -34, 12, 2, pal.glow);
  px(ctx, -26, -92, 8, 8, pal.accent);
  px(ctx, 18, -92, 8, 8, pal.accent);
  px(ctx, -32, -112, 8, 8, pal.glow);
  px(ctx, 24, -112, 8, 8, pal.glow);
  px(ctx, -30, -122, 7, 6, cream);
  px(ctx, 23, -122, 7, 6, cream);
  px(ctx, -8, -48, 16, 6, mane);
  px(ctx, -4, -46, 8, 3, shade(mane, 22));
  px(ctx, -6, -44, 4, 3, pal.accent);
  px(ctx, -38, -32, 6, 20, pal.metal);
  px(ctx, -36, -28, 3, 14, pal.accent);
  px(ctx, -34, -24, 2, 8, pal.glow);
  px(ctx, -22, -86, 8, 4, pal.metal);
  px(ctx, 14, -86, 8, 4, pal.metal);
  px(ctx, -20, -84, 4, 2, pal.glow);
  px(ctx, 16, -84, 4, 2, pal.glow);
  px(ctx, -36, -70, 6, 8, mane);
  px(ctx, 30, -70, 6, 8, mane);
  px(ctx, -34, -68, 3, 4, shade(mane, 22));
  px(ctx, 32, -68, 3, 4, shade(mane, 22));
  px(ctx, -10, -56, 20, 3, mane);
  px(ctx, -6, -54, 12, 2, shade(mane, 18));
  px(ctx, -18, -20, 6, 3, pal.metal);
  px(ctx, 12, -20, 6, 3, pal.metal);
  px(ctx, -16, -19, 3, 2, pal.accent);
  px(ctx, 14, -19, 3, 2, pal.glow);
  px(ctx, 18, -22, 10, 4, pal.accent);
  px(ctx, 20, -20, 6, 2, pal.glow);
  px(ctx, -44, -44, 3, 3, pal.glow);
  px(ctx, -29, -44, 3, 3, pal.glow);
  px(ctx, -44, -26, 3, 3, pal.accent);
  px(ctx, -29, -26, 3, 3, pal.accent);
  px(ctx, -20, -76, 8, 4, pal.metal);
  px(ctx, 12, -76, 8, 4, pal.metal);
  px(ctx, -18, -74, 4, 2, pal.glow);
  px(ctx, 14, -74, 4, 2, pal.glow);
  px(ctx, -36, -52, 8, 6, mane);
  px(ctx, 28, -52, 8, 6, mane);
  px(ctx, -34, -50, 4, 3, shade(mane, 20));
  px(ctx, 30, -50, 4, 3, shade(mane, 20));
  px(ctx, -8, -58, 16, 3, mane);
  px(ctx, -4, -56, 8, 2, shade(mane, 18));
  px(ctx, 22, -18, 8, 4, pal.accent);
  px(ctx, 24, -16, 4, 2, pal.glow);
  px(ctx, -18, -8 + bob, 6, 3, mane);
  px(ctx, 12, -8 - bob, 6, 3, mane);
  px(ctx, -16, -6 + bob, 3, 2, pal.accent);
  px(ctx, 14, -6 - bob, 3, 2, pal.accent);
  px(ctx, -22, -88, 6, 4, pal.metal);
  px(ctx, 16, -88, 6, 4, pal.metal);
  px(ctx, -20, -86, 3, 2, pal.glow);
  px(ctx, 18, -86, 3, 2, pal.glow);
  px(ctx, -34, -72, 6, 8, mane);
  px(ctx, 28, -72, 6, 8, mane);
  px(ctx, -32, -70, 3, 4, shade(mane, 24));
  px(ctx, 30, -70, 3, 4, shade(mane, 24));
  px(ctx, -8, -38, 16, 3, pal.accent);
  px(ctx, -4, -36, 8, 2, pal.glow);
  px(ctx, -22, -48, 6, 6, pal.metal);
  px(ctx, 16, -48, 6, 6, pal.metal);
  px(ctx, -20, -46, 3, 3, pal.glow);
  px(ctx, 18, -46, 3, 3, pal.glow);
  px(ctx, -24, -90, 6, 4, pal.metal);
  px(ctx, 18, -90, 6, 4, pal.metal);
  px(ctx, -22, -88, 3, 2, pal.glow);
  px(ctx, 20, -88, 3, 2, pal.glow);
  px(ctx, -26, -94, 6, 4, pal.metal);
  px(ctx, 20, -94, 6, 4, pal.metal);
  px(ctx, -24, -92, 3, 2, pal.glow);
  px(ctx, 22, -92, 3, 2, pal.glow);
  px(ctx, -20, -62, 6, 4, mane);
  px(ctx, 14, -62, 6, 4, mane);
  px(ctx, -18, -60, 3, 2, shade(mane, 22));
  px(ctx, 16, -60, 3, 2, shade(mane, 22));
  px(ctx, -38, -66, 6, 8, mane);
  px(ctx, 32, -66, 6, 8, mane);
  px(ctx, -36, -64, 3, 4, shade(mane, 22));
  px(ctx, 34, -64, 3, 4, shade(mane, 22));
  px(ctx, -24, -96, 6, 4, pal.metal);
  px(ctx, 18, -96, 6, 4, pal.metal);
  px(ctx, -22, -94, 3, 2, pal.glow);
  px(ctx, 20, -94, 3, 2, pal.glow);
  px(ctx, -44, -50, 4, 4, pal.glow);
  px(ctx, -30, -50, 4, 4, pal.glow);
  px(ctx, -18, -4 + bob, 5, 3, mane);
  px(ctx, 13, -4 - bob, 5, 3, mane);
  px(ctx, -16, -2 + bob, 3, 2, pal.accent);
  px(ctx, 15, -2 - bob, 3, 2, pal.accent);
  px(ctx, -22, -58, 6, 3, mane);
  px(ctx, 16, -58, 6, 3, mane);
  px(ctx, -20, -56, 3, 2, shade(mane, 22));
  px(ctx, 17, -56, 3, 2, shade(mane, 22));
  px(ctx, -36, -48, 4, 4, pal.glow);
  px(ctx, -30, -48, 4, 4, pal.accent);
  px(ctx, -24, -98, 6, 3, pal.metal);
  px(ctx, 18, -98, 6, 3, pal.metal);
  px(ctx, -22, -96, 3, 2, pal.glow);
  px(ctx, 20, -96, 3, 2, pal.glow);
  px(ctx, -18, -6 + bob, 4, 2, mane);
  px(ctx, 14, -6 - bob, 4, 2, mane);

  px(ctx, -28, -58, 6, 3, mane);
  px(ctx, 22, -58, 6, 3, mane);
  px(ctx, -26, -56, 3, 2, shade(mane, 22));
  px(ctx, 24, -56, 3, 2, shade(mane, 22));
  px(ctx, -24, -130, 5, 3, pal.metal);
  px(ctx, 19, -130, 5, 3, pal.metal);
  px(ctx, -22, -128, 3, 2, pal.glow);
  px(ctx, 21, -128, 3, 2, pal.glow);
  px(ctx, -40, -42, 4, 4, pal.glow);
  px(ctx, -32, -42, 4, 4, pal.accent);
  px(ctx, -20, -50, 5, 4, pal.metal);
  px(ctx, 15, -50, 5, 4, pal.metal);
  px(ctx, -18, -48, 3, 2, pal.glow);
  px(ctx, 17, -48, 3, 2, pal.glow);

  px(ctx, -30, -60, 5, 3, mane);
  px(ctx, 25, -60, 5, 3, mane);
  px(ctx, -28, -58, 3, 2, shade(mane, 22));
  px(ctx, 26, -58, 3, 2, shade(mane, 22));
  px(ctx, -38, -40, 4, 4, pal.glow);
  px(ctx, -34, -40, 4, 4, pal.accent);
  px(ctx, -18, -52, 4, 3, pal.metal);
  px(ctx, 14, -52, 4, 3, pal.metal);
  px(ctx, -16, -50, 2, 2, pal.glow);
  px(ctx, 16, -50, 2, 2, pal.glow);

  px(ctx, -18, -64, 8, 3, mane);
  px(ctx, 10, -64, 8, 3, mane);
  px(ctx, -16, -62, 4, 2, shade(mane, 22));
  px(ctx, 12, -62, 4, 2, shade(mane, 22));
  px(ctx, -28, -46, 6, 4, pal.accent);
  px(ctx, -26, -44, 3, 2, pal.glow);
  px(ctx, -42, -28, 4, 4, pal.metal);
  px(ctx, -40, -26, 2, 2, pal.glow);
  px(ctx, 22, -58, 3, 16, pal.glow);
  px(ctx, 23, -54, 2, 8, '#ffffff');
  px(ctx, -16, -16, 8, 3, pal.metal);
  px(ctx, 8, -16, 8, 3, pal.metal);
  px(ctx, -14, -14, 4, 2, pal.accent);
  px(ctx, 10, -14, 4, 2, pal.glow);

  px(ctx, -28, -66, 6, 4, mane);
  px(ctx, 22, -66, 6, 4, mane);
  px(ctx, -26, -64, 3, 2, shade(mane, 22));
  px(ctx, 24, -64, 3, 2, shade(mane, 22));
  px(ctx, -8, -40, 16, 3, pal.accent);
  px(ctx, -4, -38, 8, 2, pal.glow);
  px(ctx, -38, -46, 4, 4, pal.glow);
  px(ctx, -32, -46, 4, 4, pal.accent);
  px(ctx, 22, -50, 3, 10, pal.glow);
  px(ctx, 23, -46, 2, 4, '#ffffff');
  px(ctx, -18, -20, 8, 3, pal.metal);
  px(ctx, 10, -20, 8, 3, pal.metal);
  px(ctx, -16, -18, 4, 2, pal.accent);
  px(ctx, 12, -18, 4, 2, pal.glow);

  px(ctx, -34, -50, 5, 6, shade(mane, 28));
  px(ctx, 29, -50, 5, 6, shade(mane, 28));
  px(ctx, -32, -48, 3, 3, shade(mane, 40));
  px(ctx, 31, -48, 3, 3, shade(mane, 40));
  px(ctx, -38, -36, 3, 3, '#ffffff');
  px(ctx, -34, -32, 3, 3, pal.glow);
  px(ctx, 24, -80, 4, 4, pal.accent);
  px(ctx, 25, -78, 2, 2, '#ffffff');
  px(ctx, -16, -6 + bob, 10, 2, pal.metal);
  px(ctx, 6, -6 - bob, 10, 2, pal.metal);
  px(ctx, -14, -4 + bob, 6, 2, pal.accent);
  px(ctx, 8, -4 - bob, 6, 2, pal.glow);
  px(ctx, -22, -32, 8, 7, pal.metal);
  px(ctx, 14, -32, 8, 7, pal.metal);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, cream);
  px(ctx, 18, -28, 2, 2, cream);

  px(ctx, -14, -58, 28, 6, '#152033');
  px(ctx, -12, -57, 10, 4, nightKnight ? '#d7e6f5' : pal.glow);
  px(ctx, 2, -57, 10, 4, nightKnight ? '#d7e6f5' : pal.glow);
  px(ctx, -9, -56, 2, 2, '#ffffff');
  px(ctx, 6, -56, 2, 2, '#ffffff');

  px(ctx, -36, -52, 4, 6, shade(mane, 32));
  px(ctx, 32, -52, 4, 6, shade(mane, 32));
  px(ctx, -34, -50, 2, 3, shade(mane, 44));
  px(ctx, 34, -50, 2, 3, shade(mane, 44));
  px(ctx, -22, -78, 4, 4, pal.metal);
  px(ctx, 18, -78, 4, 4, pal.metal);
  px(ctx, -20, -76, 2, 2, pal.glow);
  px(ctx, 20, -76, 2, 2, pal.glow);
  px(ctx, -40, -34, 3, 3, pal.accent);
  px(ctx, -38, -32, 2, 2, pal.glow);
  px(ctx, 26, -86, 3, 8, pal.glow);
  px(ctx, 27, -82, 2, 4, '#ffffff');
  px(ctx, -18, -10 + bob, 8, 3, pal.metal);
  px(ctx, 10, -10 - bob, 8, 3, pal.metal);
  px(ctx, -16, -8 + bob, 4, 2, pal.accent);
  px(ctx, 12, -8 - bob, 4, 2, pal.glow);

  px(ctx, -36, -54, 4, 5, shade(mane, 36));
  px(ctx, 32, -54, 4, 5, shade(mane, 36));
  px(ctx, -34, -52, 2, 3, shade(mane, 48));
  px(ctx, 34, -52, 2, 3, shade(mane, 48));
  px(ctx, -22, -80, 4, 3, pal.metal);
  px(ctx, 18, -80, 4, 3, pal.metal);
  px(ctx, -20, -78, 2, 2, pal.glow);
  px(ctx, 20, -78, 2, 2, pal.glow);
  px(ctx, -40, -36, 3, 3, pal.accent);
  px(ctx, -38, -34, 2, 2, pal.glow);
  px(ctx, 26, -88, 3, 7, pal.glow);
  px(ctx, 27, -84, 2, 3, '#ffffff');
  px(ctx, -18, -12 + bob, 8, 3, pal.metal);
  px(ctx, 10, -12 - bob, 8, 3, pal.metal);
  px(ctx, -16, -10 + bob, 4, 2, pal.accent);
  px(ctx, 12, -10 - bob, 4, 2, pal.glow);

  px(ctx, -38, -58, 5, 6, shade(mane, 40));
  px(ctx, 33, -58, 5, 6, shade(mane, 40));
  px(ctx, -36, -56, 2, 3, shade(mane, 52));
  px(ctx, 34, -56, 2, 3, shade(mane, 52));
  px(ctx, -24, -84, 4, 4, pal.metal);
  px(ctx, 20, -84, 4, 4, pal.metal);
  px(ctx, -22, -82, 2, 2, pal.glow);
  px(ctx, 22, -82, 2, 2, pal.glow);
  px(ctx, -42, -40, 4, 3, pal.accent);
  px(ctx, -40, -38, 2, 2, pal.glow);
  px(ctx, 26, -92, 3, 8, pal.glow);
  px(ctx, 27, -88, 2, 4, '#ffffff');
  px(ctx, -18, -14 + bob, 8, 3, pal.metal);
  px(ctx, 10, -14 - bob, 8, 3, pal.metal);
  px(ctx, -16, -12 + bob, 4, 2, pal.accent);
  px(ctx, 12, -12 - bob, 4, 2, pal.glow);

  px(ctx, -38, -60, 5, 6, shade(mane, 44));
  px(ctx, 33, -60, 5, 6, shade(mane, 44));
  px(ctx, -36, -58, 2, 3, shade(mane, 56));
  px(ctx, 34, -58, 2, 3, shade(mane, 56));
  px(ctx, -24, -88, 4, 4, pal.metal);
  px(ctx, 20, -88, 4, 4, pal.metal);
  px(ctx, -22, -86, 2, 2, pal.glow);
  px(ctx, 22, -86, 2, 2, pal.glow);
  px(ctx, -42, -42, 4, 3, pal.accent);
  px(ctx, -40, -40, 2, 2, pal.glow);
  px(ctx, 26, -96, 3, 8, pal.glow);
  px(ctx, 27, -92, 2, 4, '#ffffff');
  px(ctx, -18, -16 + bob, 8, 3, pal.metal);
  px(ctx, 10, -16 - bob, 8, 3, pal.metal);
  px(ctx, -16, -14 + bob, 4, 2, pal.accent);
  px(ctx, 12, -14 - bob, 4, 2, pal.glow);

  px(ctx, -38, -62, 5, 6, shade(mane, 48));
  px(ctx, 33, -62, 5, 6, shade(mane, 48));
  px(ctx, -36, -60, 2, 3, shade(mane, 60));
  px(ctx, 34, -60, 2, 3, shade(mane, 60));
  px(ctx, -24, -90, 4, 4, pal.metal);
  px(ctx, 20, -90, 4, 4, pal.metal);
  px(ctx, -22, -88, 2, 2, pal.glow);
  px(ctx, 22, -88, 2, 2, pal.glow);
  px(ctx, -42, -44, 4, 3, pal.accent);
  px(ctx, -40, -42, 2, 2, pal.glow);
  px(ctx, 26, -100, 3, 8, pal.glow);
  px(ctx, 27, -96, 2, 4, '#ffffff');
  px(ctx, -18, -18 + bob, 8, 3, pal.metal);
  px(ctx, 10, -18 - bob, 8, 3, pal.metal);
  px(ctx, -16, -16 + bob, 4, 2, pal.accent);
  px(ctx, 12, -16 - bob, 4, 2, pal.glow);
  px(ctx, -40, -64, 5, 6, shade(mane, 52));
  px(ctx, 35, -64, 5, 6, shade(mane, 52));
  px(ctx, -38, -62, 2, 3, shade(mane, 64));
  px(ctx, 36, -62, 2, 3, shade(mane, 64));
  px(ctx, -24, -92, 4, 4, pal.metal);
  px(ctx, 20, -92, 4, 4, pal.metal);
  px(ctx, -22, -90, 2, 2, pal.glow);
  px(ctx, 22, -90, 2, 2, pal.glow);
  px(ctx, -42, -46, 4, 3, pal.accent);
  px(ctx, -40, -44, 2, 2, pal.glow);
  px(ctx, 26, -104, 3, 8, pal.glow);
  px(ctx, 27, -100, 2, 4, '#ffffff');
  px(ctx, -18, -20 + bob, 8, 3, pal.metal);
  px(ctx, 10, -20 - bob, 8, 3, pal.metal);
  px(ctx, -16, -18 + bob, 4, 2, pal.accent);
  px(ctx, 12, -18 - bob, 4, 2, pal.glow);

  px(ctx, -40, -66, 5, 6, shade(mane, 56));
  px(ctx, 35, -66, 5, 6, shade(mane, 56));
  px(ctx, -38, -64, 2, 3, shade(mane, 68));
  px(ctx, 36, -64, 2, 3, shade(mane, 68));
  px(ctx, -24, -94, 4, 4, pal.metal);
  px(ctx, 20, -94, 4, 4, pal.metal);
  px(ctx, -22, -92, 2, 2, pal.glow);
  px(ctx, 22, -92, 2, 2, pal.glow);
  px(ctx, -42, -48, 4, 3, pal.accent);
  px(ctx, -40, -46, 2, 2, pal.glow);
  px(ctx, 26, -108, 3, 8, pal.glow);
  px(ctx, 27, -104, 2, 4, '#ffffff');
  px(ctx, -18, -22 + bob, 8, 3, pal.metal);
  px(ctx, 10, -22 - bob, 8, 3, pal.metal);
  px(ctx, -16, -20 + bob, 4, 2, pal.accent);
  px(ctx, 12, -20 - bob, 4, 2, pal.glow);

  px(ctx, -42, -68, 5, 6, shade(mane, 60));
  px(ctx, 37, -68, 5, 6, shade(mane, 60));
  px(ctx, -40, -66, 2, 3, shade(mane, 72));
  px(ctx, 38, -66, 2, 3, shade(mane, 72));
  px(ctx, -24, -96, 4, 4, pal.metal);
  px(ctx, 20, -96, 4, 4, pal.metal);
  px(ctx, -22, -94, 2, 2, pal.glow);
  px(ctx, 22, -94, 2, 2, pal.glow);
  px(ctx, -42, -50, 4, 3, pal.accent);
  px(ctx, -40, -48, 2, 2, pal.glow);
  px(ctx, 26, -112, 3, 8, pal.glow);
  px(ctx, 27, -108, 2, 4, '#ffffff');
  px(ctx, -18, -24 + bob, 8, 3, pal.metal);
  px(ctx, 10, -24 - bob, 8, 3, pal.metal);
  px(ctx, -16, -22 + bob, 4, 2, pal.accent);
  px(ctx, 12, -22 - bob, 4, 2, pal.glow);

  px(ctx, -44, -70, 5, 6, shade(mane, 64));
  px(ctx, 39, -70, 5, 6, shade(mane, 64));
  px(ctx, -42, -68, 2, 3, shade(mane, 76));
  px(ctx, 40, -68, 2, 3, shade(mane, 76));
  px(ctx, -24, -98, 4, 4, pal.metal);
  px(ctx, 20, -98, 4, 4, pal.metal);
  px(ctx, -22, -96, 2, 2, pal.glow);
  px(ctx, 22, -96, 2, 2, pal.glow);
  px(ctx, -42, -52, 4, 3, pal.accent);
  px(ctx, -40, -50, 2, 2, pal.glow);
  px(ctx, 26, -116, 3, 8, pal.glow);
  px(ctx, 27, -112, 2, 4, '#ffffff');
  px(ctx, -18, -26 + bob, 8, 3, pal.metal);
  px(ctx, 10, -26 - bob, 8, 3, pal.metal);
  px(ctx, -16, -24 + bob, 4, 2, pal.accent);
  px(ctx, 12, -24 - bob, 4, 2, pal.glow);
  px(ctx, -14, -2 + bob, 4, 2, pal.metal);
  px(ctx, 8, -2 - bob, 4, 2, pal.glow);

  px(ctx, -10, -34, 20, 4, pal.accent);
  px(ctx, -4, -33, 8, 2, pal.glow);
  px(ctx, -16, -30, 6, 8, pal.metal);
  px(ctx, 10, -30, 6, 8, pal.metal);
  px(ctx, -14, -28, 3, 4, pal.accent);
  px(ctx, 12, -28, 3, 4, pal.glow);
  px(ctx, -8, -22, 16, 3, pal.accent);
  px(ctx, -4, -21, 8, 2, pal.glow);
  px(ctx, -44, -40, 4, 4, pal.glow);
  px(ctx, -42, -38, 2, 2, '#ffffff');
  px(ctx, -6, -50, 12, 3, mane);
  px(ctx, -3, -49, 6, 2, cream);
  px(ctx, -18, -18, 6, 3, pal.metal);
  px(ctx, 12, -18, 6, 3, pal.metal);
  px(ctx, -16, -17, 3, 2, pal.accent);
  px(ctx, 14, -17, 3, 2, pal.glow);

  px(ctx, -10, -44, 20, 6, pal.metal);
  px(ctx, -6, -42, 12, 3, pal.accent);
  px(ctx, -3, -41, 6, 2, pal.glow);
  px(ctx, -14, -46, 6, 4, mane);
  px(ctx, 8, -46, 6, 4, mane);
  px(ctx, -12, -45, 3, 2, cream);
  px(ctx, 9, -45, 3, 2, cream);

  px(ctx, -20, -48, 8, 7, pal.metal);
  px(ctx, 12, -48, 8, 7, pal.metal);
  px(ctx, -18, -47, 4, 3, pal.accent);
  px(ctx, 14, -47, 4, 3, pal.glow);
  px(ctx, -19, -46, 2, 2, mane);
  px(ctx, 15, -46, 2, 2, cream);

  px(ctx, -14, -58, 28, 6, '#152033');
  px(ctx, -12, -57, 10, 4, nightKnight ? '#d7e6f5' : pal.glow);
  px(ctx, 2, -57, 10, 4, nightKnight ? '#d7e6f5' : pal.glow);
  px(ctx, -9, -56, 2, 2, '#ffffff');
  px(ctx, 6, -56, 2, 2, '#ffffff');

  px(ctx, -46, -54, 22, 38, shade(pal.secondary, -20));
  px(ctx, -44, -52, 18, 34, pal.metal);
  px(ctx, -41, -46, 12, 20, pal.accent);
  px(ctx, -38, -42, 6, 10, pal.glow);
  px(ctx, -36, -38, 3, 4, '#ffffff');
  px(ctx, 36, -70, 7, 52, shade(pal.metal, -28));
  px(ctx, 37, -68, 5, 48, pal.metal);
  px(ctx, 39, -62, 2, 22, '#ffffff');
  px(ctx, 34, -20, 14, 5, pal.accent);
  px(ctx, 38, -76, 6, 8, pal.glow);
  px(ctx, -16, -70, 32, 16, pal.metal);
  px(ctx, -14, -58, 28, 7, '#101826');
  px(ctx, -11, -56, 8, 4, nightKnight ? '#d7e6f5' : '#9ad0ff');
  px(ctx, 3, -56, 8, 4, nightKnight ? '#d7e6f5' : '#9ad0ff');
  px(ctx, -9, -55, 3, 3, '#1a1420');
  px(ctx, 6, -55, 3, 3, '#1a1420');
  px(ctx, -8, -54, 1, 1, '#ffffff');
  px(ctx, 7, -54, 1, 1, '#ffffff');

  px(ctx, -22, -32, 8, 7, pal.metal);
  px(ctx, 14, -32, 8, 7, pal.metal);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, cream);
  px(ctx, 18, -28, 2, 2, cream);

  px(ctx, -24, -38, 10, 8, pal.metal);
  px(ctx, 14, -38, 10, 8, pal.metal);
  px(ctx, -22, -36, 6, 4, pal.accent);
  px(ctx, 16, -36, 6, 4, pal.glow);
  px(ctx, -20, -34, 3, 2, cream);
  px(ctx, 18, -34, 3, 2, cream);
  px(ctx, -23, -40, 8, 3, mane);
  px(ctx, 15, -40, 8, 3, mane);

  px(ctx, -26, -44, 10, 8, pal.metal);
  px(ctx, 16, -44, 10, 8, pal.metal);
  px(ctx, -24, -42, 6, 4, pal.accent);
  px(ctx, 18, -42, 6, 4, pal.glow);
  px(ctx, -22, -41, 3, 2, cream);
  px(ctx, 20, -41, 3, 2, cream);
  px(ctx, -25, -46, 8, 3, mane);
  px(ctx, 17, -46, 8, 3, mane);

  px(ctx, -12, -50, 24, 6, pal.metal);
  px(ctx, -10, -48, 20, 3, pal.accent);
  px(ctx, -8, -47, 16, 2, cream);
  px(ctx, -14, -52, 8, 4, mane);
  px(ctx, 6, -52, 8, 4, mane);
  px(ctx, -4, -49, 8, 2, pal.glow);

  px(ctx, -16, -70, 32, 16, pal.metal);
  px(ctx, -14, -58, 28, 7, '#101826');
  px(ctx, -11, -56, 8, 4, nightKnight ? '#d7e6f5' : '#9ad0ff');
  px(ctx, 3, -56, 8, 4, nightKnight ? '#d7e6f5' : '#9ad0ff');
  px(ctx, -9, -55, 3, 3, '#1a1420');
  px(ctx, 6, -55, 3, 3, '#1a1420');
  px(ctx, -8, -54, 1, 1, '#ffffff');
  px(ctx, 7, -54, 1, 1, '#ffffff');
  px(ctx, -46, -54, 22, 38, shade(pal.secondary, -20));
  px(ctx, -44, -52, 18, 34, pal.metal);
  px(ctx, -41, -46, 12, 20, pal.accent);
  px(ctx, -38, -42, 6, 10, pal.glow);
  px(ctx, -36, -38, 3, 4, '#ffffff');
  px(ctx, 36, -70, 7, 52, shade(pal.metal, -28));
  px(ctx, 37, -68, 5, 48, pal.metal);
  px(ctx, 39, -62, 2, 22, '#ffffff');
  px(ctx, 34, -20, 14, 5, pal.accent);
  px(ctx, 38, -76, 6, 8, pal.glow);

  px(ctx, -18, -54, 8, 6, pal.metal);
  px(ctx, 10, -54, 8, 6, pal.metal);
  px(ctx, -16, -52, 4, 3, pal.accent);
  px(ctx, 12, -52, 4, 3, pal.glow);
  px(ctx, -14, -51, 2, 2, cream);
  px(ctx, 14, -51, 2, 2, cream);
  px(ctx, -6, -50, 12, 3, pal.metal);
  px(ctx, -3, -49, 6, 2, pal.accent);

  px(ctx, -22, -56, 8, 6, pal.metal);
  px(ctx, 14, -56, 8, 6, pal.metal);
  px(ctx, -20, -54, 4, 3, pal.accent);
  px(ctx, 16, -54, 4, 3, pal.glow);
  px(ctx, -18, -53, 2, 2, cream);
  px(ctx, 18, -53, 2, 2, cream);

  px(ctx, -24, -62, 8, 6, pal.metal);
  px(ctx, 16, -62, 8, 6, pal.metal);
  px(ctx, -22, -60, 4, 3, pal.accent);
  px(ctx, 18, -60, 4, 3, pal.glow);
  px(ctx, -20, -59, 2, 2, cream);
  px(ctx, 20, -59, 2, 2, cream);
  px(ctx, -26, -64, 6, 4, mane);
  px(ctx, 20, -64, 6, 4, mane);

  px(ctx, -18, -66, 8, 4, pal.metal);
  px(ctx, 10, -66, 8, 4, pal.metal);
  px(ctx, -16, -65, 4, 2, pal.accent);
  px(ctx, 12, -65, 4, 2, pal.glow);
  px(ctx, -14, -64, 2, 2, cream);
  px(ctx, 14, -64, 2, 2, cream);


  px(ctx, -28, -68, 8, 8, mane);
  px(ctx, 20, -68, 8, 8, mane);
  px(ctx, -26, -66, 4, 4, pal.accent);
  px(ctx, 22, -66, 4, 4, pal.glow);
  px(ctx, -24, -65, 2, 2, cream);
  px(ctx, 24, -65, 2, 2, cream);

  px(ctx, -16, -70, 32, 16, pal.metal);
  px(ctx, -14, -58, 28, 7, '#101826');
  px(ctx, -11, -56, 8, 4, nightKnight ? '#d7e6f5' : '#9ad0ff');
  px(ctx, 3, -56, 8, 4, nightKnight ? '#d7e6f5' : '#9ad0ff');
  px(ctx, -9, -55, 3, 3, '#1a1420');
  px(ctx, 6, -55, 3, 3, '#1a1420');
  px(ctx, -8, -54, 1, 1, '#ffffff');
  px(ctx, 7, -54, 1, 1, '#ffffff');
  px(ctx, -46, -54, 22, 38, shade(pal.secondary, -20));
  px(ctx, -44, -52, 18, 34, pal.metal);
  px(ctx, -41, -46, 12, 20, pal.accent);
  px(ctx, -38, -42, 6, 10, pal.glow);
  px(ctx, -36, -38, 3, 4, '#ffffff');
  px(ctx, 36, -70, 7, 52, shade(pal.metal, -28));
  px(ctx, 37, -68, 5, 48, pal.metal);
  px(ctx, 39, -62, 2, 22, '#ffffff');
  px(ctx, 34, -20, 14, 5, pal.accent);
  px(ctx, 38, -76, 6, 8, pal.glow);
  px(ctx, 10, -78, 8, 8, pal.accent);
  px(ctx, 14, -86, 8, 10, pal.accent);
  px(ctx, 20, -96, 8, 12, shade(pal.accent, 18));
  px(ctx, 26, -108, 8, 12, pal.glow);
  px(ctx, 24, -118, 7, 10, cream);
  px(ctx, 18, -126, 6, 8, '#ffffff');
  px(ctx, 16, -122, 6, 8, pal.accent);
  px(ctx, 14, -120, 5, 6, pal.accent);

  px(ctx, -8, -50, 16, 5, pal.metal);
  px(ctx, -4, -49, 8, 3, pal.accent);
  px(ctx, -2, -48, 4, 2, cream);

  px(ctx, -8, -44, 16, 4, pal.metal);
  px(ctx, -4, -43, 8, 2, pal.accent);
  px(ctx, -2, -42, 4, 2, cream);

  px(ctx, -8, -38, 16, 4, pal.metal);
  px(ctx, -4, -37, 8, 2, pal.accent);
  px(ctx, -2, -36, 4, 2, cream);

  px(ctx, -8, -32, 16, 4, pal.metal);
  px(ctx, -4, -31, 8, 2, pal.accent);
  px(ctx, -2, -30, 4, 2, cream);

  px(ctx, -16, -26, 12, 4, pal.metal);
  px(ctx, 4, -26, 12, 4, pal.metal);
  px(ctx, -14, -25, 8, 2, pal.accent);
  px(ctx, 6, -25, 8, 2, pal.glow);
  px(ctx, -6, -24, 12, 2, cream);

  px(ctx, -6, -22, 12, 6, pal.metal);
  px(ctx, -4, -21, 8, 4, pal.accent);
  px(ctx, -2, -20, 4, 2, cream);

  px(ctx, -16, -18, 12, 4, pal.metal);
  px(ctx, 4, -18, 12, 4, pal.metal);
  px(ctx, -14, -17, 8, 2, pal.accent);
  px(ctx, 6, -17, 8, 2, pal.glow);
  px(ctx, -6, -16, 12, 2, cream);

  px(ctx, -14, -14, 10, 4, pal.metal);
  px(ctx, 4, -14, 10, 4, pal.metal);
  px(ctx, -12, -13, 6, 2, pal.accent);
  px(ctx, 6, -13, 6, 2, pal.glow);
  px(ctx, -4, -12, 8, 2, cream);

  px(ctx, -12, -10, 8, 3, pal.metal);
  px(ctx, 4, -10, 8, 3, pal.metal);
  px(ctx, -10, -9, 5, 2, pal.accent);
  px(ctx, 6, -9, 5, 2, pal.glow);
  px(ctx, -2, -8, 4, 2, cream);

  px(ctx, -10, -6, 7, 3, pal.metal);
  px(ctx, 4, -6, 7, 3, pal.metal);
  px(ctx, -8, -5, 4, 2, pal.accent);
  px(ctx, 6, -5, 4, 2, pal.glow);
  px(ctx, -2, -4, 4, 2, cream);

  px(ctx, -8, -2, 6, 3, pal.metal);
  px(ctx, 4, -2, 6, 3, pal.metal);
  px(ctx, -6, -1, 3, 2, pal.accent);
  px(ctx, 6, -1, 3, 2, pal.glow);
  px(ctx, -2, 0, 4, 2, cream);

  px(ctx, -7, 2, 5, 2, pal.metal);
  px(ctx, 3, 2, 5, 2, pal.metal);
  px(ctx, -5, 3, 3, 1, pal.accent);
  px(ctx, 5, 3, 3, 1, pal.glow);
  px(ctx, -2, 3, 4, 1, cream);



  px(ctx, -6, 5, 5, 2, pal.metal);
  px(ctx, 3, 5, 5, 2, pal.metal);
  px(ctx, -5, 6, 3, 1, pal.accent);
  px(ctx, 5, 6, 3, 1, pal.glow);
  px(ctx, -2, 6, 4, 1, cream);

  px(ctx, -18, -10, 10, 6, pal.metal);
  px(ctx, 8, -10, 10, 6, pal.metal);
  px(ctx, -16, -8, 6, 3, pal.accent);
  px(ctx, 10, -8, 6, 3, pal.glow);
  px(ctx, -14, -6, 4, 2, cream);
  px(ctx, 12, -6, 4, 2, cream);

  px(ctx, -12, -44, 24, 22, pal.secondary);
  px(ctx, -10, -42, 20, 6, pal.metal);
  px(ctx, -8, -34, 16, 8, pal.primary);
  px(ctx, -16, -70, 32, 16, pal.metal);
  px(ctx, -14, -58, 28, 8, '#101826');
  px(ctx, -12, -56, 10, 6, '#d7e6f5');
  px(ctx, 2, -56, 10, 6, '#d7e6f5');
  px(ctx, -10, -55, 6, 5, '#1a1420');
  px(ctx, 4, -55, 6, 5, '#1a1420');
  px(ctx, -8, -54, 3, 3, '#ffffff');
  px(ctx, 6, -54, 3, 3, '#ffffff');
  px(ctx, -46, -54, 22, 38, shade(pal.secondary, -20));
  px(ctx, -44, -52, 18, 34, pal.metal);
  px(ctx, -41, -46, 12, 20, pal.accent);
  px(ctx, -38, -42, 6, 10, pal.glow);
  px(ctx, -36, -38, 3, 4, '#ffffff');
  px(ctx, 36, -70, 7, 52, shade(pal.metal, -28));
  px(ctx, 37, -68, 5, 48, pal.metal);
  px(ctx, 39, -62, 2, 22, '#ffffff');
  px(ctx, 34, -20, 14, 5, pal.accent);
  px(ctx, 38, -76, 6, 8, pal.glow);

  px(ctx, -16, -70, 32, 16, pal.metal);
  px(ctx, -14, -58, 28, 8, '#101826');
  px(ctx, -12, -56, 10, 6, '#d7e6f5');
  px(ctx, 2, -56, 10, 6, '#d7e6f5');
  px(ctx, -10, -55, 6, 5, '#1a1420');
  px(ctx, 4, -55, 6, 5, '#1a1420');
  px(ctx, -8, -54, 3, 3, '#ffffff');
  px(ctx, 6, -54, 3, 3, '#ffffff');

}

function drawEmberPaladin(ctx, pal, bob, slash, t) {
  const bellows = Math.sin(t * 8) * 2;
  cape(ctx, pal, t * 0.9, -38, -54, 20, 46);
  px(ctx, -36, -16, 16, 16, shade(pal.cape, -16));
  px(ctx, -42, -74, 22, 28, '#2a1008');
  px(ctx, -40, -72, 18, 4, pal.secondary);
  px(ctx, -40, -66 + bellows, 18, 5, pal.glow);
  px(ctx, -40, -59 - bellows, 18, 5, pal.secondary);
  px(ctx, -40, -52 + bellows, 18, 5, pal.accent);
  px(ctx, -44, -68 + bellows, 5, 10, '#4a2410');
  px(ctx, -22, -60 - bellows, 5, 10, '#4a2410');
  px(ctx, -38, -82, 14, 10, pal.secondary);
  px(ctx, -36, -96, 10, 16, pal.glow);
  px(ctx, -35, -100, 8, 8, pal.glow);
  px(ctx, -34, -112, 8, 18, '#fff1c2');
  px(ctx, -33, -116, 6, 8, '#fff1c2');
  px(ctx, -32, -126, 6, 16, '#ffffff');
  px(ctx, -31, -130, 5, 8, '#ffffff');
  px(ctx, -30, -138, 4, 12, '#fff6d0');
  legs(ctx, pal, bob, true, 21);
  px(ctx, -15, -27, 13, 10, pal.metal);
  px(ctx, 3, -27, 13, 10, pal.metal);
  px(ctx, -16, -10 + bob, 14, 7, shade(pal.secondary, -24));
  px(ctx, 2, -10 - bob, 14, 7, shade(pal.secondary, -24));
  torso(ctx, pal, -46, 32, 30);
  px(ctx, -14, -42, 28, 6, pal.accent);
  px(ctx, -13, -37, 26, 18, '#2a1008');
  px(ctx, -11, -35, 22, 14, '#3a1810');
  px(ctx, -9, -33, 18, 2, pal.metal);
  px(ctx, -9, -29, 18, 2, pal.metal);
  px(ctx, -9, -25, 18, 2, pal.metal);
  px(ctx, -4, -32, 8, 10, pal.glow);
  px(ctx, -2, -30, 4, 6, '#fff1c2');
  px(ctx, -12, -20, 24, 4, shade(pal.primary, -20));
  arms(ctx, pal, -44, slash ? 9 : 0);
  px(ctx, -26, -52, 14, 16, pal.metal);
  px(ctx, 12, -52, 14, 16, pal.metal);
  px(ctx, -24, -50, 10, 8, pal.glow);
  px(ctx, 14, -50, 10, 8, pal.glow);
  face(ctx, pal, -60);
  px(ctx, -17, -68, 34, 18, pal.metal);
  px(ctx, -14, -60, 28, 6, '#2a1810');
  px(ctx, -12, -59, 10, 4, pal.glow);
  px(ctx, 2, -59, 10, 4, pal.glow);
  px(ctx, -22, -32, 8, 7, pal.metal);
  px(ctx, 14, -32, 8, 7, pal.metal);
  px(ctx, -20, -30, 4, 3, pal.glow);
  px(ctx, 16, -30, 4, 3, pal.accent);
  px(ctx, -18, -28, 2, 2, '#fff1c2');
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, -10, -58, 3, 3, '#1a1420');
  px(ctx, 5, -58, 3, 3, '#1a1420');
  px(ctx, -9, -57, 1, 1, '#ffffff');
  px(ctx, 6, -57, 1, 1, '#ffffff');
  px(ctx, -10, -78, 20, 10, pal.glow);
  px(ctx, -7, -88, 14, 12, '#ffefb0');
  px(ctx, -4, -98, 8, 12, '#ffffff');
  px(ctx, -2, -106, 4, 8, '#fff6d0');
  px(ctx, -16, -72, 6, 8, pal.accent);
  px(ctx, 10, -72, 6, 8, pal.accent);
  px(ctx, -42, -50, 22, 38, pal.secondary);
  px(ctx, -40, -48, 18, 34, pal.metal);
  px(ctx, -37, -42, 12, 20, pal.accent);
  px(ctx, -35, -38, 8, 14, pal.glow);
  px(ctx, -33, -34, 4, 8, '#fff1c2');
  px(ctx, -38, -14, 14, 5, shade(pal.metal, -22));
  px(ctx, -22, -36, 7, 6, pal.skin);
  for (let i = 0; i < 6; i++) {
    const fy = -18 - ((t * 22 + i * 6) % 28);
    px(ctx, -6 + i * 3, fy, 2, 5, i % 2 ? pal.glow : pal.accent);
  }
  if (slash) {
    px(ctx, 16, -28, 8, 6, pal.skin);
    px(ctx, 20, -32, 20, 7, '#4a2410');
    px(ctx, 38, -54, 30, 26, shade(pal.metal, -18));
    px(ctx, 40, -52, 26, 22, pal.metal);
    px(ctx, 46, -46, 14, 12, pal.glow);
    px(ctx, 50, -42, 7, 6, '#fff1c2');
    px(ctx, 66, -46, 6, 10, '#ffffff');
  } else {
    px(ctx, 16, -30, 8, 6, pal.skin);
    px(ctx, 26, -54, 8, 46, '#4a2410');
    px(ctx, 27, -52, 6, 42, pal.secondary);
    px(ctx, 24, -10, 12, 5, pal.accent);
    px(ctx, 18, -78, 32, 24, shade(pal.metal, -16));
    px(ctx, 20, -76, 28, 20, pal.metal);
    px(ctx, 26, -70, 16, 11, pal.glow);
    px(ctx, 30, -66, 8, 6, '#fff1c2');
    px(ctx, 30, -86, 10, 10, pal.accent);
    px(ctx, 33, -94, 5, 9, '#ffffff');
    px(ctx, 16, -70, 5, 12, shade(pal.metal, -24));
    px(ctx, 48, -70, 5, 12, shade(pal.metal, -24));
  }
  const smoke = Math.sin(t * 6) * 2;
  px(ctx, -30, -142 + smoke, 8, 6, '#5a4038');
  px(ctx, -28, -148 - smoke, 6, 6, '#7a5848');
  px(ctx, -26, -152 + smoke, 5, 5, '#9a7060');
  px(ctx, -24, -156, 4, 4, '#c4a090');
  px(ctx, -12, -80, 24, 3, pal.accent);
  px(ctx, -46, -70 + bellows, 8, 16, '#3a1c10');
  px(ctx, -20, -66 - bellows, 8, 16, '#3a1c10');
  px(ctx, -42, -74, 20, 3, pal.metal);
  px(ctx, -42, -50, 20, 3, pal.metal);
  px(ctx, -38, -88, 12, 8, pal.secondary);
  px(ctx, -36, -92, 8, 6, pal.glow);
  px(ctx, -16, -62, 32, 8, pal.metal);
  px(ctx, -13, -58, 10, 5, '#1a1420');
  px(ctx, 3, -58, 10, 5, '#1a1420');
  px(ctx, -11, -57, 2, 2, '#ffffff');
  px(ctx, 5, -57, 2, 2, '#ffffff');
  px(ctx, -40, -84, 18, 4, pal.metal);
  px(ctx, -36, -88, 10, 5, pal.secondary);
  px(ctx, -8, -38, 16, 3, pal.metal);
  px(ctx, -6, -36, 12, 2, pal.glow);
  px(ctx, 24, -12, 14, 4, pal.accent);
  px(ctx, 26, -54, 8, 4, pal.glow);
  px(ctx, -18, -44, 8, 6, pal.metal);
  px(ctx, -48, -66 + bellows, 6, 4, pal.metal);
  px(ctx, -16, -62 - bellows, 6, 4, pal.metal);
  px(ctx, -40, -90, 16, 4, pal.metal);
  px(ctx, -38, -94, 12, 4, pal.secondary);
  px(ctx, -12, -34, 3, 3, pal.glow);
  px(ctx, 9, -34, 3, 3, pal.glow);
  px(ctx, -6, -22, 12, 3, pal.accent);
  px(ctx, 28, -80, 4, 4, '#fff1c2');
  px(ctx, 42, -88, 3, 3, pal.glow);
  px(ctx, -8, -36, 16, 2, pal.metal);
  px(ctx, -6, -28, 12, 2, pal.glow);
  px(ctx, -2, -34, 4, 8, '#fff1c2');
  px(ctx, -44, -62 + bellows, 4, 8, pal.metal);
  px(ctx, -20, -58 - bellows, 4, 8, pal.metal);
  px(ctx, 22, -8, 16, 3, pal.accent);
  px(ctx, -14, -12 + bob, 6, 3, pal.glow);
  px(ctx, 8, -12 - bob, 6, 3, pal.glow);
  px(ctx, -16, -64, 3, 3, pal.metal);
  px(ctx, 13, -64, 3, 3, pal.metal);
  px(ctx, -8, -24, 16, 2, pal.glow);
  px(ctx, -34, -130, 8, 4, pal.metal);
  px(ctx, -32, -134, 4, 4, pal.secondary);
  px(ctx, -36, -70, 4, 4, pal.glow);
  px(ctx, -18, -62, 4, 4, pal.metal);
  px(ctx, 14, -62, 4, 4, pal.metal);
  px(ctx, -6, -40, 12, 2, '#fff1c2');
  px(ctx, 26, -58, 6, 4, pal.glow);
  px(ctx, -8, -36, 16, 5, pal.metal);
  px(ctx, -4, -34, 8, 3, pal.glow);
  px(ctx, -2, -33, 4, 2, '#fff1c2');
  px(ctx, -50, -66 + bellows, 8, 10, pal.metal);
  px(ctx, -52, -64 + bellows, 4, 6, pal.glow);
  px(ctx, -18, -58 - bellows, 6, 8, pal.metal);
  px(ctx, -14, -70, 28, 4, pal.metal);
  px(ctx, -12, -68, 24, 2, pal.glow);
  px(ctx, -16, -62, 3, 3, pal.metal);
  px(ctx, 13, -62, 3, 3, pal.metal);
  px(ctx, -10, -20, 20, 4, pal.accent);
  px(ctx, -6, -18, 12, 2, pal.glow);
  px(ctx, 22, -16, 12, 4, pal.accent);
  px(ctx, 24, -14, 8, 2, pal.glow);
  px(ctx, -34, -136, 10, 4, pal.metal);
  px(ctx, -32, -140, 6, 4, pal.secondary);
  px(ctx, -30, -144, 4, 4, pal.glow);
  px(ctx, -28, -58, 16, 4, pal.metal);
  px(ctx, -26, -56, 12, 2, pal.glow);
  px(ctx, -18, -48, 8, 10, '#4a2410');
  px(ctx, -16, -46, 4, 6, pal.accent);
  px(ctx, -8, -30, 16, 3, pal.metal);
  px(ctx, -2, -28, 4, 4, pal.glow);
  px(ctx, 28, -72, 4, 4, pal.accent);
  px(ctx, 40, -72, 4, 4, pal.glow);
  px(ctx, 32, -64, 8, 3, pal.metal);
  px(ctx, -46, -58 + bellows, 6, 4, pal.metal);
  px(ctx, -22, -54 - bellows, 6, 4, pal.metal);
  px(ctx, -14, -66, 4, 4, pal.metal);
  px(ctx, 10, -66, 4, 4, pal.metal);
  px(ctx, -6, -32, 4, 4, '#ff7a2a');
  px(ctx, 2, -32, 4, 4, '#ffb347');
  px(ctx, 28, -68, 3, 3, pal.metal);
  px(ctx, 38, -68, 3, 3, pal.glow);
  px(ctx, -18, -66, 4, 6, pal.metal);
  px(ctx, 14, -66, 4, 6, pal.metal);
  px(ctx, -4, -30, 8, 2, '#fff1c2');
  px(ctx, -16, -68, 6, 3, pal.metal);
  px(ctx, 10, -68, 6, 3, pal.metal);
  px(ctx, -12, -40, 3, 3, pal.metal);
  px(ctx, 9, -40, 3, 3, pal.metal);
  px(ctx, 22, -74, 4, 4, pal.accent);
  px(ctx, 42, -74, 4, 4, pal.glow);
  px(ctx, -8, -46, 16, 3, pal.metal);
  px(ctx, -4, -44, 8, 2, pal.glow);
  px(ctx, -6, -26, 12, 4, pal.metal);
  px(ctx, -2, -25, 4, 2, pal.glow);
  px(ctx, -12, -50, 24, 4, pal.metal);
  px(ctx, -8, -48, 16, 2, pal.glow);
  px(ctx, 26, -14, 10, 5, '#4a2410');
  px(ctx, 28, -12, 6, 2, pal.accent);
  px(ctx, -16, -54, 4, 6, pal.metal);
  px(ctx, 12, -54, 4, 6, pal.metal);
  px(ctx, -18, -70, 6, 4, pal.metal);
  px(ctx, 12, -70, 6, 4, pal.metal);
  px(ctx, -16, -69, 3, 2, pal.glow);
  px(ctx, 14, -69, 3, 2, pal.glow);
  px(ctx, -8, -42, 16, 3, pal.metal);
  px(ctx, -4, -40, 8, 2, pal.glow);
  px(ctx, -2, -38, 4, 4, '#ff7a2a');
  px(ctx, 26, -50, 8, 3, '#4a2410');
  px(ctx, 28, -48, 4, 2, pal.accent);
  px(ctx, -46, -64 + bellows, 6, 3, pal.metal);
  px(ctx, -22, -60 - bellows, 6, 3, pal.metal);
  px(ctx, -16, -18 + bob, 6, 3, pal.glow);
  px(ctx, 10, -18 - bob, 6, 3, pal.glow);
  px(ctx, -16, -72, 6, 4, pal.metal);
  px(ctx, 10, -72, 6, 4, pal.metal);
  px(ctx, -14, -71, 3, 2, pal.glow);
  px(ctx, 12, -71, 3, 2, pal.glow);
  px(ctx, -8, -44, 16, 3, pal.metal);
  px(ctx, -4, -42, 8, 2, pal.glow);
  px(ctx, -2, -40, 4, 4, '#ff7a2a');
  px(ctx, 26, -52, 8, 3, '#4a2410');
  px(ctx, 28, -50, 4, 2, pal.accent);
  px(ctx, -48, -62 + bellows, 6, 3, pal.metal);
  px(ctx, -20, -58 - bellows, 6, 3, pal.metal);
  px(ctx, 28, -76, 4, 4, pal.metal);
  px(ctx, 38, -76, 4, 4, pal.glow);
  px(ctx, -36, -96, 10, 3, pal.metal);
  px(ctx, -34, -94, 6, 2, pal.glow);
  px(ctx, -16, -14 + bob, 6, 3, pal.glow);
  px(ctx, 10, -14 - bob, 6, 3, pal.accent);
  px(ctx, -10, -34, 20, 2, pal.metal);
  px(ctx, -8, -32, 16, 2, pal.glow);
  px(ctx, -4, -30, 8, 2, '#ff7a2a');
  px(ctx, 28, -56, 6, 4, '#4a2410');
  px(ctx, 30, -54, 3, 2, pal.accent);
  px(ctx, -18, -74, 6, 3, pal.metal);
  px(ctx, 12, -74, 6, 3, pal.metal);
  px(ctx, -16, -73, 3, 2, pal.glow);
  px(ctx, 14, -73, 3, 2, pal.glow);
  px(ctx, -16, -12 + bob, 6, 3, pal.glow);
  px(ctx, 10, -12 - bob, 6, 3, pal.accent);
  px(ctx, -10, -36, 20, 2, pal.metal);
  px(ctx, -8, -34, 16, 2, pal.glow);
  px(ctx, -4, -32, 8, 2, '#ff7a2a');
  px(ctx, 28, -58, 6, 4, '#4a2410');
  px(ctx, 30, -56, 3, 2, pal.accent);
  px(ctx, -18, -76, 6, 3, pal.metal);
  px(ctx, 12, -76, 6, 3, pal.metal);
  px(ctx, -10, -38, 20, 2, pal.metal);
  px(ctx, -8, -36, 16, 2, pal.glow);
  px(ctx, -4, -34, 8, 2, '#ff7a2a');
  px(ctx, 28, -60, 6, 4, '#4a2410');
  px(ctx, 30, -58, 3, 2, pal.accent);
  px(ctx, -18, -78, 6, 3, pal.metal);
  px(ctx, 12, -78, 6, 3, pal.metal);
  px(ctx, -16, -77, 3, 2, pal.glow);
  px(ctx, 14, -77, 3, 2, pal.glow);
  px(ctx, -16, -10 + bob, 6, 3, pal.glow);
  px(ctx, 10, -10 - bob, 6, 3, pal.accent);
  px(ctx, -8, -40, 16, 2, '#ff7a2a');
  px(ctx, -6, -38, 12, 2, '#fff1c2');
  px(ctx, 28, -62, 6, 3, pal.metal);
  px(ctx, 30, -60, 3, 2, pal.glow);
  px(ctx, -16, -80, 6, 3, pal.metal);
  px(ctx, 10, -80, 6, 3, pal.metal);
  px(ctx, -14, -78, 3, 2, pal.glow);
  px(ctx, 12, -78, 3, 2, pal.glow);

  px(ctx, -8, -42, 16, 2, '#ff7a2a');
  px(ctx, -6, -40, 12, 2, '#fff1c2');
  px(ctx, -4, -38, 8, 2, pal.glow);
  px(ctx, 28, -64, 6, 3, pal.metal);
  px(ctx, 30, -62, 3, 2, pal.glow);
  px(ctx, -16, -82, 6, 3, pal.metal);
  px(ctx, 10, -82, 6, 3, pal.metal);
  px(ctx, -14, -80, 3, 2, pal.glow);
  px(ctx, 12, -80, 3, 2, pal.glow);
  px(ctx, -18, -8 + bob, 6, 3, pal.glow);
  px(ctx, 12, -8 - bob, 6, 3, pal.accent);

  px(ctx, -8, -44, 16, 2, '#ff7a2a');
  px(ctx, -6, -42, 12, 2, '#fff1c2');
  px(ctx, 28, -66, 6, 3, pal.metal);
  px(ctx, 30, -64, 3, 2, pal.glow);
  px(ctx, -16, -84, 6, 3, pal.metal);
  px(ctx, 10, -84, 6, 3, pal.metal);
  px(ctx, -14, -82, 3, 2, pal.glow);
  px(ctx, 12, -82, 3, 2, pal.glow);
  px(ctx, -18, -6 + bob, 6, 3, pal.glow);
  px(ctx, 12, -6 - bob, 6, 3, pal.accent);

  px(ctx, -12, -36, 3, 3, pal.metal);
  px(ctx, 9, -36, 3, 3, pal.metal);
  px(ctx, -11, -35, 2, 2, pal.glow);
  px(ctx, 10, -35, 2, 2, pal.glow);
  px(ctx, -34, -58, 4, 4, pal.accent);
  px(ctx, -32, -56, 2, 2, pal.glow);
  px(ctx, 24, -48, 6, 3, pal.metal);
  px(ctx, 26, -46, 3, 2, pal.glow);
  px(ctx, -12, -62, 24, 2, pal.glow);
  px(ctx, -8, -60, 16, 2, '#fff1c2');
  px(ctx, -16, -18, 8, 3, pal.metal);
  px(ctx, 8, -18, 8, 3, pal.metal);
  px(ctx, -14, -16, 4, 2, pal.accent);
  px(ctx, 10, -16, 4, 2, pal.glow);

  px(ctx, -12, -38, 3, 3, pal.metal);
  px(ctx, 9, -38, 3, 3, pal.metal);
  px(ctx, -11, -37, 2, 2, pal.glow);
  px(ctx, 10, -37, 2, 2, pal.glow);
  px(ctx, -36, -60, 4, 4, pal.accent);
  px(ctx, -34, -58, 2, 2, pal.glow);
  px(ctx, 26, -50, 6, 3, pal.metal);
  px(ctx, 28, -48, 3, 2, pal.glow);
  px(ctx, -12, -64, 24, 2, pal.glow);
  px(ctx, -8, -62, 16, 2, '#fff1c2');
  px(ctx, -16, -20, 8, 3, pal.metal);
  px(ctx, 8, -20, 8, 3, pal.metal);
  px(ctx, -14, -18, 4, 2, pal.accent);
  px(ctx, 10, -18, 4, 2, pal.glow);

  px(ctx, -36, -54, 4, 4, pal.accent);
  px(ctx, -34, -52, 2, 2, pal.glow);
  px(ctx, 26, -52, 6, 3, pal.metal);
  px(ctx, 28, -50, 3, 2, pal.glow);
  px(ctx, 32, -74, 4, 4, pal.accent);
  px(ctx, 33, -72, 2, 2, '#fff1c2');
  px(ctx, -12, -66, 24, 2, pal.glow);
  px(ctx, -8, -64, 16, 2, '#fff1c2');
  px(ctx, -16, -12 + bob, 8, 3, pal.metal);
  px(ctx, 8, -12 - bob, 8, 3, pal.metal);
  px(ctx, -14, -10 + bob, 4, 2, pal.accent);
  px(ctx, 10, -10 - bob, 4, 2, pal.glow);
  px(ctx, -10, -58, 3, 3, '#1a1420');
  px(ctx, 5, -58, 3, 3, '#1a1420');
  px(ctx, -9, -57, 1, 1, '#ffffff');
  px(ctx, 6, -57, 1, 1, '#ffffff');

  px(ctx, -8, -28, 16, 2, pal.glow);
  px(ctx, -6, -26, 12, 2, '#fff1c2');
  px(ctx, -38, -56, 4, 4, pal.accent);
  px(ctx, -36, -54, 2, 2, pal.glow);
  px(ctx, 28, -54, 6, 3, pal.metal);
  px(ctx, 30, -52, 3, 2, pal.glow);
  px(ctx, 34, -76, 4, 4, pal.accent);
  px(ctx, 35, -74, 2, 2, '#fff1c2');
  px(ctx, -12, -68, 24, 2, pal.glow);
  px(ctx, -8, -66, 16, 2, '#fff1c2');
  px(ctx, -18, -14 + bob, 8, 3, pal.metal);
  px(ctx, 10, -14 - bob, 8, 3, pal.metal);
  px(ctx, -16, -12 + bob, 4, 2, pal.accent);
  px(ctx, 12, -12 - bob, 4, 2, pal.glow);

  px(ctx, -8, -30, 16, 2, pal.glow);
  px(ctx, -6, -28, 12, 2, '#fff1c2');
  px(ctx, -38, -58, 4, 4, pal.accent);
  px(ctx, -36, -56, 2, 2, pal.glow);
  px(ctx, 28, -56, 6, 3, pal.metal);
  px(ctx, 30, -54, 3, 2, pal.glow);
  px(ctx, 34, -78, 4, 4, pal.accent);
  px(ctx, 35, -76, 2, 2, '#fff1c2');
  px(ctx, -12, -70, 24, 2, pal.glow);
  px(ctx, -8, -68, 16, 2, '#fff1c2');
  px(ctx, -18, -16 + bob, 8, 3, pal.metal);
  px(ctx, 10, -16 - bob, 8, 3, pal.metal);
  px(ctx, -16, -14 + bob, 4, 2, pal.accent);
  px(ctx, 12, -14 - bob, 4, 2, pal.glow);

  px(ctx, -8, -32, 16, 2, pal.glow);
  px(ctx, -6, -30, 12, 2, '#fff1c2');
  px(ctx, -40, -60, 4, 4, pal.accent);
  px(ctx, -38, -58, 2, 2, pal.glow);
  px(ctx, 28, -58, 6, 3, pal.metal);
  px(ctx, 30, -56, 3, 2, pal.glow);
  px(ctx, 34, -80, 4, 4, pal.accent);
  px(ctx, 35, -78, 2, 2, '#fff1c2');
  px(ctx, -12, -72, 24, 2, pal.glow);
  px(ctx, -8, -70, 16, 2, '#fff1c2');
  px(ctx, -18, -18 + bob, 8, 3, pal.metal);
  px(ctx, 10, -18 - bob, 8, 3, pal.metal);
  px(ctx, -16, -16 + bob, 4, 2, pal.accent);
  px(ctx, 12, -16 - bob, 4, 2, pal.glow);

  px(ctx, -8, -34, 16, 2, pal.glow);
  px(ctx, -6, -32, 12, 2, '#fff1c2');
  px(ctx, -40, -62, 4, 4, pal.accent);
  px(ctx, -38, -60, 2, 2, pal.glow);
  px(ctx, 28, -60, 6, 3, pal.metal);
  px(ctx, 30, -58, 3, 2, pal.glow);
  px(ctx, 34, -82, 4, 4, pal.accent);
  px(ctx, 35, -80, 2, 2, '#fff1c2');
  px(ctx, -12, -74, 24, 2, pal.glow);
  px(ctx, -8, -72, 16, 2, '#fff1c2');
  px(ctx, -18, -20 + bob, 8, 3, pal.metal);
  px(ctx, 10, -20 - bob, 8, 3, pal.metal);
  px(ctx, -16, -18 + bob, 4, 2, pal.accent);
  px(ctx, 12, -18 - bob, 4, 2, pal.glow);

  px(ctx, -8, -36, 16, 2, pal.glow);
  px(ctx, -6, -34, 12, 2, '#fff1c2');
  px(ctx, -40, -64, 4, 4, pal.accent);
  px(ctx, -38, -62, 2, 2, pal.glow);
  px(ctx, 28, -62, 6, 3, pal.metal);
  px(ctx, 30, -60, 3, 2, pal.glow);
  px(ctx, 34, -84, 4, 4, pal.accent);
  px(ctx, 35, -82, 2, 2, '#fff1c2');
  px(ctx, -12, -76, 24, 2, pal.glow);
  px(ctx, -8, -74, 16, 2, '#fff1c2');
  px(ctx, -18, -22 + bob, 8, 3, pal.metal);
  px(ctx, 10, -22 - bob, 8, 3, pal.metal);
  px(ctx, -16, -20 + bob, 4, 2, pal.accent);
  px(ctx, 12, -20 - bob, 4, 2, pal.glow);
  px(ctx, -8, -38, 16, 2, pal.glow);
  px(ctx, -6, -36, 12, 2, '#fff1c2');
  px(ctx, -40, -66, 4, 4, pal.accent);
  px(ctx, -38, -64, 2, 2, pal.glow);
  px(ctx, 28, -64, 6, 3, pal.metal);
  px(ctx, 30, -62, 3, 2, pal.glow);
  px(ctx, 34, -86, 4, 4, pal.accent);
  px(ctx, 35, -84, 2, 2, '#fff1c2');
  px(ctx, -12, -78, 24, 2, pal.glow);
  px(ctx, -8, -76, 16, 2, '#fff1c2');
  px(ctx, -18, -24 + bob, 8, 3, pal.metal);
  px(ctx, 10, -24 - bob, 8, 3, pal.metal);
  px(ctx, -16, -22 + bob, 4, 2, pal.accent);
  px(ctx, 12, -22 - bob, 4, 2, pal.glow);

  px(ctx, -8, -40, 16, 2, pal.glow);
  px(ctx, -6, -38, 12, 2, '#fff1c2');
  px(ctx, -40, -68, 4, 4, pal.accent);
  px(ctx, -38, -66, 2, 2, pal.glow);
  px(ctx, 28, -66, 6, 3, pal.metal);
  px(ctx, 30, -64, 3, 2, pal.glow);
  px(ctx, 34, -88, 4, 4, pal.accent);
  px(ctx, 35, -86, 2, 2, '#fff1c2');
  px(ctx, -12, -80, 24, 2, pal.glow);
  px(ctx, -8, -78, 16, 2, '#fff1c2');
  px(ctx, -18, -26 + bob, 8, 3, pal.metal);
  px(ctx, 10, -26 - bob, 8, 3, pal.metal);
  px(ctx, -16, -24 + bob, 4, 2, pal.accent);
  px(ctx, 12, -24 - bob, 4, 2, pal.glow);

  px(ctx, -8, -42, 16, 2, pal.glow);
  px(ctx, -6, -40, 12, 2, '#fff1c2');
  px(ctx, -40, -70, 4, 4, pal.accent);
  px(ctx, -38, -68, 2, 2, pal.glow);
  px(ctx, 28, -68, 6, 3, pal.metal);
  px(ctx, 30, -66, 3, 2, pal.glow);
  px(ctx, 34, -90, 4, 4, pal.accent);
  px(ctx, 35, -88, 2, 2, '#fff1c2');
  px(ctx, -12, -82, 24, 2, pal.glow);
  px(ctx, -8, -80, 16, 2, '#fff1c2');
  px(ctx, -18, -28 + bob, 8, 3, pal.metal);
  px(ctx, 10, -28 - bob, 8, 3, pal.metal);
  px(ctx, -16, -26 + bob, 4, 2, pal.accent);
  px(ctx, 12, -26 - bob, 4, 2, pal.glow);

  px(ctx, -8, -44, 16, 2, pal.glow);
  px(ctx, -6, -42, 12, 2, '#fff1c2');
  px(ctx, -40, -72, 4, 4, pal.accent);
  px(ctx, -38, -70, 2, 2, pal.glow);
  px(ctx, 28, -70, 6, 3, pal.metal);
  px(ctx, 30, -68, 3, 2, pal.glow);
  px(ctx, 34, -92, 4, 4, pal.accent);
  px(ctx, 35, -90, 2, 2, '#fff1c2');
  px(ctx, -12, -84, 24, 2, pal.glow);
  px(ctx, -8, -82, 16, 2, '#fff1c2');
  px(ctx, -18, -30 + bob, 8, 3, pal.metal);
  px(ctx, 10, -30 - bob, 8, 3, pal.metal);
  px(ctx, -16, -28 + bob, 4, 2, pal.accent);
  px(ctx, 12, -28 - bob, 4, 2, pal.glow);
  px(ctx, -14, -2 + bob, 4, 2, pal.glow);
  px(ctx, 8, -2 - bob, 4, 2, pal.accent);

  px(ctx, -10, -34, 20, 4, pal.glow);
  px(ctx, -4, -33, 8, 2, '#fff1c2');
  px(ctx, -16, -30, 6, 8, pal.metal);
  px(ctx, 10, -30, 6, 8, pal.metal);
  px(ctx, -14, -28, 3, 4, pal.accent);
  px(ctx, 12, -28, 3, 4, pal.glow);
  px(ctx, -8, -40, 16, 3, pal.glow);
  px(ctx, -6, -39, 12, 2, '#fff1c2');
  px(ctx, 32, -78, 6, 4, pal.accent);
  px(ctx, 34, -76, 3, 2, pal.glow);
  px(ctx, -12, -76, 24, 2, pal.metal);
  px(ctx, -8, -74, 16, 2, pal.glow);
  px(ctx, -18, -18, 6, 3, pal.metal);
  px(ctx, 12, -18, 6, 3, pal.metal);
  px(ctx, -16, -17, 3, 2, pal.glow);
  px(ctx, 14, -17, 3, 2, pal.accent);

  px(ctx, -10, -46, 20, 6, pal.metal);
  px(ctx, -6, -44, 12, 3, pal.glow);
  px(ctx, -3, -43, 6, 2, '#fff1c2');
  px(ctx, -14, -48, 6, 4, pal.accent);
  px(ctx, 8, -48, 6, 4, pal.accent);

  px(ctx, -20, -50, 8, 7, pal.metal);
  px(ctx, 12, -50, 8, 7, pal.metal);
  px(ctx, -18, -49, 4, 3, pal.glow);
  px(ctx, 14, -49, 4, 3, pal.accent);
  px(ctx, -19, -48, 2, 2, '#fff1c2');
  px(ctx, 15, -48, 2, 2, pal.glow);

  px(ctx, -10, -58, 3, 3, '#1a1420');
  px(ctx, 5, -58, 3, 3, '#1a1420');
  px(ctx, -9, -57, 1, 1, '#ffffff');
  px(ctx, 6, -57, 1, 1, '#ffffff');

  px(ctx, 22, -56, 8, 48, '#3a1810');
  px(ctx, 24, -54, 5, 44, pal.secondary);
  px(ctx, 14, -82, 36, 26, '#2a1008');
  px(ctx, 16, -80, 32, 22, pal.metal);
  px(ctx, 22, -74, 20, 12, pal.glow);
  px(ctx, 28, -70, 8, 6, '#fff1c2');
  px(ctx, 12, -74, 5, 12, shade(pal.metal, -24));
  px(ctx, 48, -74, 5, 12, shade(pal.metal, -24));
  px(ctx, 26, -90, 10, 10, pal.accent);
  px(ctx, -16, -62, 32, 10, pal.metal);
  px(ctx, -13, -58, 10, 5, '#1a1420');
  px(ctx, 3, -58, 10, 5, '#1a1420');
  px(ctx, -11, -57, 2, 2, '#ffffff');
  px(ctx, 5, -57, 2, 2, '#ffffff');

  px(ctx, -22, -32, 8, 7, pal.metal);
  px(ctx, 14, -32, 8, 7, pal.metal);
  px(ctx, -20, -30, 4, 3, pal.glow);
  px(ctx, 16, -30, 4, 3, pal.accent);
  px(ctx, -18, -28, 2, 2, '#fff1c2');
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, -24, -38, 10, 8, pal.metal);
  px(ctx, 14, -38, 10, 8, pal.metal);
  px(ctx, -22, -36, 6, 4, pal.glow);
  px(ctx, 16, -36, 6, 4, pal.accent);
  px(ctx, -20, -34, 3, 2, '#fff1c2');
  px(ctx, 18, -34, 3, 2, pal.glow);
  px(ctx, -23, -40, 8, 3, pal.accent);
  px(ctx, 15, -40, 8, 3, pal.accent);

  px(ctx, -26, -44, 10, 8, pal.metal);
  px(ctx, 16, -44, 10, 8, pal.metal);
  px(ctx, -24, -42, 6, 4, pal.glow);
  px(ctx, 18, -42, 6, 4, pal.accent);
  px(ctx, -22, -41, 3, 2, '#fff1c2');
  px(ctx, 20, -41, 3, 2, pal.glow);
  px(ctx, -25, -46, 8, 3, pal.accent);
  px(ctx, 17, -46, 8, 3, pal.accent);

  px(ctx, -12, -50, 24, 6, pal.metal);
  px(ctx, -10, -48, 20, 3, pal.glow);
  px(ctx, -8, -47, 16, 2, '#fff1c2');
  px(ctx, -14, -52, 8, 4, pal.accent);
  px(ctx, 6, -52, 8, 4, pal.accent);
  px(ctx, -4, -49, 8, 2, pal.glow);

  px(ctx, 22, -56, 8, 48, '#3a1810');
  px(ctx, 24, -54, 5, 44, pal.secondary);
  px(ctx, 14, -82, 36, 26, '#2a1008');
  px(ctx, 16, -80, 32, 22, pal.metal);
  px(ctx, 22, -74, 20, 12, pal.glow);
  px(ctx, 28, -70, 8, 6, '#fff1c2');
  px(ctx, 12, -74, 5, 12, shade(pal.metal, -24));
  px(ctx, 48, -74, 5, 12, shade(pal.metal, -24));
  px(ctx, 26, -90, 10, 10, pal.accent);
  px(ctx, -16, -62, 32, 10, pal.metal);
  px(ctx, -13, -58, 10, 5, '#1a1420');
  px(ctx, 3, -58, 10, 5, '#1a1420');
  px(ctx, -11, -57, 2, 2, '#ffffff');
  px(ctx, 5, -57, 2, 2, '#ffffff');

  px(ctx, -18, -54, 8, 6, pal.metal);
  px(ctx, 10, -54, 8, 6, pal.metal);
  px(ctx, -16, -52, 4, 3, pal.glow);
  px(ctx, 12, -52, 4, 3, pal.accent);
  px(ctx, -14, -51, 2, 2, '#fff1c2');
  px(ctx, 14, -51, 2, 2, pal.glow);
  px(ctx, -6, -50, 12, 3, pal.metal);
  px(ctx, -3, -49, 6, 2, pal.glow);

  px(ctx, -22, -56, 8, 6, pal.metal);
  px(ctx, 14, -56, 8, 6, pal.metal);
  px(ctx, -20, -54, 4, 3, pal.glow);
  px(ctx, 16, -54, 4, 3, pal.accent);
  px(ctx, -18, -53, 2, 2, '#fff1c2');
  px(ctx, 18, -53, 2, 2, pal.glow);

  px(ctx, -24, -62, 8, 6, pal.metal);
  px(ctx, 16, -62, 8, 6, pal.metal);
  px(ctx, -22, -60, 4, 3, pal.glow);
  px(ctx, 18, -60, 4, 3, pal.accent);
  px(ctx, -20, -59, 2, 2, '#fff1c2');
  px(ctx, 20, -59, 2, 2, pal.glow);

  px(ctx, -18, -66, 8, 4, pal.metal);
  px(ctx, 10, -66, 8, 4, pal.metal);
  px(ctx, -16, -65, 4, 2, pal.glow);
  px(ctx, 12, -65, 4, 2, pal.accent);
  px(ctx, -14, -64, 2, 2, '#fff1c2');
  px(ctx, 14, -64, 2, 2, pal.glow);


  px(ctx, -26, -68, 8, 8, pal.metal);
  px(ctx, 18, -68, 8, 8, pal.metal);
  px(ctx, -24, -66, 4, 4, pal.glow);
  px(ctx, 20, -66, 4, 4, pal.accent);
  px(ctx, -22, -65, 2, 2, '#fff1c2');
  px(ctx, 22, -65, 2, 2, pal.glow);

  px(ctx, 22, -56, 8, 48, '#3a1810');
  px(ctx, 24, -54, 5, 44, pal.secondary);
  px(ctx, 14, -82, 36, 26, '#2a1008');
  px(ctx, 16, -80, 32, 22, pal.metal);
  px(ctx, 22, -74, 20, 12, pal.glow);
  px(ctx, 28, -70, 8, 6, '#fff1c2');
  px(ctx, 12, -74, 5, 12, shade(pal.metal, -24));
  px(ctx, 48, -74, 5, 12, shade(pal.metal, -24));
  px(ctx, 26, -90, 10, 10, pal.accent);
  px(ctx, -16, -62, 32, 10, pal.metal);
  px(ctx, -13, -58, 10, 5, '#1a1420');
  px(ctx, 3, -58, 10, 5, '#1a1420');
  px(ctx, -11, -57, 2, 2, '#ffffff');
  px(ctx, 5, -57, 2, 2, '#ffffff');

  px(ctx, -8, -50, 16, 5, pal.metal);
  px(ctx, -4, -49, 8, 3, pal.glow);
  px(ctx, -2, -48, 4, 2, '#fff1c2');

  px(ctx, -8, -44, 16, 4, pal.metal);
  px(ctx, -4, -43, 8, 2, pal.glow);
  px(ctx, -2, -42, 4, 2, '#fff1c2');

  px(ctx, -8, -38, 16, 4, pal.metal);
  px(ctx, -4, -37, 8, 2, pal.glow);
  px(ctx, -2, -36, 4, 2, '#fff1c2');

  px(ctx, -8, -32, 16, 4, pal.metal);
  px(ctx, -4, -31, 8, 2, pal.glow);
  px(ctx, -2, -30, 4, 2, '#fff1c2');

  px(ctx, -16, -26, 12, 4, pal.metal);
  px(ctx, 4, -26, 12, 4, pal.metal);
  px(ctx, -14, -25, 8, 2, pal.glow);
  px(ctx, 6, -25, 8, 2, pal.accent);
  px(ctx, -6, -24, 12, 2, '#fff1c2');

  px(ctx, -6, -22, 12, 6, pal.metal);
  px(ctx, -4, -21, 8, 4, pal.glow);
  px(ctx, -2, -20, 4, 2, '#fff1c2');

  px(ctx, -16, -18, 12, 4, pal.metal);
  px(ctx, 4, -18, 12, 4, pal.metal);
  px(ctx, -14, -17, 8, 2, pal.glow);
  px(ctx, 6, -17, 8, 2, pal.accent);
  px(ctx, -6, -16, 12, 2, '#fff1c2');

  px(ctx, -14, -14, 10, 4, pal.metal);
  px(ctx, 4, -14, 10, 4, pal.metal);
  px(ctx, -12, -13, 6, 2, pal.glow);
  px(ctx, 6, -13, 6, 2, pal.accent);
  px(ctx, -4, -12, 8, 2, '#fff1c2');

  px(ctx, -12, -10, 8, 3, pal.metal);
  px(ctx, 4, -10, 8, 3, pal.metal);
  px(ctx, -10, -9, 5, 2, pal.glow);
  px(ctx, 6, -9, 5, 2, pal.accent);
  px(ctx, -2, -8, 4, 2, '#fff1c2');

  px(ctx, -10, -6, 7, 3, pal.metal);
  px(ctx, 4, -6, 7, 3, pal.metal);
  px(ctx, -8, -5, 4, 2, pal.glow);
  px(ctx, 6, -5, 4, 2, pal.accent);
  px(ctx, -2, -4, 4, 2, '#fff1c2');

  px(ctx, -8, -2, 6, 3, pal.metal);
  px(ctx, 4, -2, 6, 3, pal.metal);
  px(ctx, -6, -1, 3, 2, pal.glow);
  px(ctx, 6, -1, 3, 2, pal.accent);
  px(ctx, -2, 0, 4, 2, '#fff1c2');

  px(ctx, -7, 2, 5, 2, pal.metal);
  px(ctx, 3, 2, 5, 2, pal.metal);
  px(ctx, -5, 3, 3, 1, pal.glow);
  px(ctx, 5, 3, 3, 1, pal.accent);
  px(ctx, -2, 3, 4, 1, '#fff1c2');



  px(ctx, -6, 5, 5, 2, pal.metal);
  px(ctx, 3, 5, 5, 2, pal.metal);
  px(ctx, -5, 6, 3, 1, pal.glow);
  px(ctx, 5, 6, 3, 1, pal.accent);
  px(ctx, -2, 6, 4, 1, '#fff1c2');

  px(ctx, -18, -10, 10, 6, pal.metal);
  px(ctx, 8, -10, 10, 6, pal.metal);
  px(ctx, -16, -8, 6, 3, pal.glow);
  px(ctx, 10, -8, 6, 3, pal.accent);
  px(ctx, -14, -6, 4, 2, '#fff1c2');
  px(ctx, 12, -6, 4, 2, '#fff1c2');

  px(ctx, 22, -56, 8, 48, '#3a1810');
  px(ctx, 24, -54, 5, 44, pal.secondary);
  px(ctx, 14, -82, 36, 26, '#2a1008');
  px(ctx, 16, -80, 32, 22, pal.metal);
  px(ctx, 22, -74, 20, 12, pal.glow);
  px(ctx, 28, -70, 8, 6, '#fff1c2');
  px(ctx, 12, -74, 5, 12, shade(pal.metal, -24));
  px(ctx, 48, -74, 5, 12, shade(pal.metal, -24));
  px(ctx, 26, -90, 10, 10, pal.accent);
  px(ctx, -16, -62, 32, 10, pal.metal);
  px(ctx, -13, -58, 10, 6, '#1a1420');
  px(ctx, 3, -58, 10, 6, '#1a1420');
  px(ctx, -11, -57, 3, 3, '#ffffff');
  px(ctx, 5, -57, 3, 3, '#ffffff');

}

function drawFrostLancer(ctx, pal, bob, slash, t) {
  const fur = '#4f8eae';
  const hood = '#2f6f90';
  cape(ctx, { ...pal, cape: '#2f6f90' }, t, -28, -50, 16, 38);
  px(ctx, -26, -16, 12, 14, shade(pal.cape, 10));
  legs(ctx, pal, bob, false, 19);
  px(ctx, -12, -22, 9, 7, pal.metal);
  px(ctx, 3, -22, 9, 7, pal.metal);
  px(ctx, -12, -8 + bob, 10, 5, shade(pal.secondary, -20));
  px(ctx, 2, -8 - bob, 10, 5, shade(pal.secondary, -20));
  px(ctx, -14, -6 + bob, 4, 3, '#ffffff');
  px(ctx, 8, -6 - bob, 4, 3, pal.glow);
  torso(ctx, pal, -42, 22, 26);
  px(ctx, -18, -52, 36, 14, fur);
  px(ctx, -16, -50, 32, 8, hood);
  px(ctx, -20, -50, 6, 10, shade(fur, -18));
  px(ctx, 14, -50, 6, 10, shade(fur, -18));
  px(ctx, -10, -36, 20, 4, '#2b6d8a');
  px(ctx, -8, -24, 16, 3, shade(pal.primary, -18));
  arms(ctx, pal, -40, slash ? 10 : 3);
  px(ctx, -22, -46, 10, 14, pal.primary);
  px(ctx, 12, -46, 10, 14, pal.primary);
  px(ctx, -24, -50, 8, 8, fur);
  px(ctx, 16, -50, 8, 8, fur);
  face(ctx, pal, -56);
  px(ctx, -18, -70, 36, 16, hood);
  px(ctx, -22, -66, 8, 14, fur);
  px(ctx, 14, -66, 8, 14, fur);
  px(ctx, -16, -74, 32, 8, pal.primary);
  px(ctx, -14, -64, 28, 5, shade(hood, -16));
  px(ctx, -18, -80, 12, 10, fur);
  px(ctx, -16, -86, 8, 8, pal.primary);
  px(ctx, -20, -94, 7, 12, pal.glow);
  px(ctx, -26, -104, 6, 12, '#ffffff');
  px(ctx, -24, -114, 5, 10, pal.accent);
  px(ctx, -20, -122, 4, 8, '#ffffff');
  px(ctx, -28, -102, 8, 8, pal.glow);
  px(ctx, -32, -108, 6, 8, pal.glow);
  px(ctx, -34, -114, 5, 8, '#d7f6ff');
  px(ctx, -36, -116, 4, 8, '#ffffff');
  px(ctx, -16, -98, 6, 10, pal.glow);
  px(ctx, -14, -106, 5, 8, pal.accent);
  px(ctx, -16, -114, 5, 10, '#d7f6ff');
  px(ctx, 6, -80, 12, 10, fur);
  px(ctx, 8, -86, 8, 8, pal.primary);
  px(ctx, 12, -94, 7, 12, pal.glow);
  px(ctx, 20, -104, 6, 12, '#ffffff');
  px(ctx, 19, -114, 5, 10, pal.accent);
  px(ctx, 16, -122, 4, 8, '#ffffff');
  px(ctx, 22, -102, 8, 8, pal.accent);
  px(ctx, 26, -108, 6, 8, pal.accent);
  px(ctx, 30, -114, 5, 8, '#d7f6ff');
  px(ctx, 32, -116, 4, 8, '#ffffff');
  px(ctx, 12, -98, 6, 10, pal.glow);
  px(ctx, 10, -106, 5, 8, pal.glow);
  px(ctx, 12, -114, 5, 10, '#d7f6ff');
  px(ctx, -4, -88, 8, 14, pal.glow);
  px(ctx, -2, -100, 4, 12, '#ffffff');
  px(ctx, -2, -108, 4, 10, '#ffffff');
  px(ctx, -1, -114, 3, 8, pal.accent);
  px(ctx, -20, -60, 8, 12, fur);
  px(ctx, 12, -60, 8, 12, fur);
  px(ctx, -8, -30, 16, 3, pal.glow);
  const reach = slash ? 36 : 32;
  px(ctx, 14, -36, 8, 6, pal.skin);
  px(ctx, 20, -37, reach, 6, shade(pal.metal, -28));
  px(ctx, 20, -38, reach, 3, '#ffffff');
  px(ctx, 18, -41, 6, 10, pal.accent);
  px(ctx, 28, -40, 4, 3, pal.glow);
  px(ctx, 36, -35, 3, 3, '#ffffff');
  const tip = 20 + reach;
  px(ctx, tip, -41, 6, 9, pal.glow);
  px(ctx, tip + 5, -40, 4, 7, '#ffffff');
  px(ctx, tip + 8, -39, 3, 5, pal.accent);
  px(ctx, tip + 10, -38, 3, 3, '#ffffff');
  px(ctx, tip + 12, -37, 2, 2, pal.glow);
  if (slash) {
    ctx.globalAlpha = 0.4;
    px(ctx, 18, -46, reach + 8, 16, pal.glow);
    ctx.globalAlpha = 1;
    px(ctx, tip + 8, -42, 6, 6, '#ffffff');
  }
  for (let i = 0; i < 6; i++) {
    px(ctx, -16 + i * 4, -18 - ((t * 12 + i * 5) % 20), 2, 2, pal.glow);
  }
  px(ctx, -18, -78, 36, 6, fur);
  px(ctx, -8, -92, 16, 3, pal.accent);
  px(ctx, -10, -100, 6, 8, pal.glow);
  px(ctx, 6, -100, 6, 8, pal.glow);
  px(ctx, -9, -58, 18, 12, pal.skin);
  px(ctx, -6, -54, 4, 4, '#1a1420');
  px(ctx, 2, -54, 4, 4, '#1a1420');
  px(ctx, -5, -53, 1, 1, '#ffffff');
  px(ctx, 3, -53, 1, 1, '#ffffff');
  px(ctx, 30, -42, 4, 4, '#ffffff');
  px(ctx, 42, -34, 3, 3, pal.glow);
  px(ctx, -16, -8 + bob, 6, 4, fur);
  px(ctx, 8, -8 - bob, 6, 4, fur);
  const breath = Math.sin(t * 7) * 2;
  px(ctx, 10, -50 + breath, 6, 3, '#ffffff');
  px(ctx, 16, -48 - breath, 5, 3, pal.glow);
  px(ctx, 32, -42, 6, 6, pal.accent);
  px(ctx, 34, -40, 3, 3, '#ffffff');
  px(ctx, -10, -46, 20, 3, pal.glow);
  px(ctx, -36, -120, 4, 6, '#d7f6ff');
  px(ctx, -38, -122, 3, 8, '#ffffff');
  px(ctx, 32, -120, 4, 6, pal.glow);
  px(ctx, 34, -122, 3, 8, pal.glow);
  px(ctx, -16, -42, 32, 6, fur);
  px(ctx, -14, -40, 28, 3, hood);
  px(ctx, tip + 4, -44, 4, 4, pal.glow);
  px(ctx, -14, -8 + bob, 4, 3, fur);
  px(ctx, 8, -8 - bob, 4, 3, fur);
  px(ctx, -12, -56, 8, 3, fur);
  px(ctx, 4, -56, 8, 3, fur);
  px(ctx, 24, -39, 8, 2, pal.accent);
  px(ctx, 26, -41, 4, 4, pal.glow);
  px(ctx, -6, -48, 12, 3, hood);
  px(ctx, 8, -50 + breath, 4, 2, '#ffffff');
  px(ctx, -18, -10 + bob, 8, 4, fur);
  px(ctx, 8, -10 - bob, 8, 4, fur);
  px(ctx, -24, -48, 8, 6, pal.glow);
  px(ctx, 16, -48, 8, 6, pal.glow);
  px(ctx, -22, -46, 4, 3, '#ffffff');
  px(ctx, 18, -46, 4, 3, '#d7f6ff');
  px(ctx, -22, -28, 8, 6, fur);
  px(ctx, 14, -28, 8, 6, fur);
  px(ctx, -22, -108, 4, 6, pal.glow);
  px(ctx, 18, -108, 4, 6, pal.glow);
  px(ctx, -18, -112, 4, 4, '#ffffff');
  px(ctx, 14, -112, 4, 4, pal.accent);
  px(ctx, -8, -52, 16, 3, fur);
  px(ctx, -12, -50, 8, 2, '#ffffff');
  px(ctx, 4, -50, 8, 2, pal.glow);
  px(ctx, -14, -48, 6, 2, '#d7f6ff');
  px(ctx, 8, -48, 6, 2, '#ffffff');
  px(ctx, 36, -44, 6, 6, pal.glow);
  px(ctx, 38, -42, 3, 3, '#ffffff');
  px(ctx, tip + 2, -46, 4, 4, pal.accent);
  px(ctx, -20, -54, 6, 8, fur);
  px(ctx, 14, -54, 6, 8, fur);
  px(ctx, -18, -46, 36, 4, hood);
  px(ctx, -16, -44, 32, 2, shade(hood, -12));
  px(ctx, -6, -90, 12, 3, pal.accent);
  px(ctx, -2, -94, 4, 4, '#ffffff');
  px(ctx, -22, -30, 8, 6, fur);
  px(ctx, 14, -30, 8, 6, fur);
  px(ctx, -16, -12 + bob, 6, 4, fur);
  px(ctx, 10, -12 - bob, 6, 4, fur);
  px(ctx, -18, -48, 36, 6, fur);
  px(ctx, -16, -46, 32, 3, hood);
  px(ctx, -14, -44, 28, 2, shade(hood, -10));
  px(ctx, -14, -16 + bob, 8, 5, pal.glow);
  px(ctx, 6, -16 - bob, 8, 5, pal.accent);
  px(ctx, -12, -14 + bob, 4, 3, '#ffffff');
  px(ctx, 8, -14 - bob, 4, 3, '#d7f6ff');
  px(ctx, 22, -32, 3, 8, pal.glow);
  px(ctx, 21, -26, 5, 4, pal.accent);
  px(ctx, -8, -58, 16, 3, fur);
  px(ctx, -6, -56, 12, 2, '#ffffff');
  px(ctx, -16, -62, 32, 3, hood);
  px(ctx, 22, -36, 8, 4, '#8a6a40');
  px(ctx, 24, -34, 4, 2, pal.accent);
  px(ctx, -14, -18 + bob, 6, 3, pal.glow);
  px(ctx, 8, -18 - bob, 6, 3, pal.accent);
  px(ctx, -26, -62, 6, 10, fur);
  px(ctx, 20, -62, 6, 10, fur);
  px(ctx, 16, -34, 4, 6, pal.glow);
  px(ctx, 14, -32, 3, 3, pal.accent);
  px(ctx, -10, -66, 20, 3, hood);
  px(ctx, -8, -64, 16, 2, shade(hood, 18));
  px(ctx, -16, -4 + bob, 3, 4, '#ffffff');
  px(ctx, 13, -4 - bob, 3, 4, pal.glow);
  px(ctx, -8, -42, 16, 3, hood);
  px(ctx, -4, -40, 8, 2, fur);
  px(ctx, 18, -34, 6, 4, '#8a6a40');
  px(ctx, 20, -32, 3, 2, pal.accent);
  px(ctx, -22, -72, 6, 8, fur);
  px(ctx, 16, -72, 6, 8, fur);
  px(ctx, -16, -68, 32, 4, hood);
  px(ctx, -12, -66, 24, 2, shade(hood, -14));
  px(ctx, -18, -14 + bob, 8, 4, fur);
  px(ctx, 10, -14 - bob, 8, 4, fur);
  px(ctx, -16, -12 + bob, 4, 2, pal.glow);
  px(ctx, 12, -12 - bob, 4, 2, pal.accent);
  px(ctx, 26, -38, 6, 3, '#8a6a40');
  px(ctx, 28, -36, 3, 2, pal.glow);
  px(ctx, -24, -70, 6, 6, fur);
  px(ctx, 18, -70, 6, 6, fur);
  px(ctx, -8, -60, 16, 3, hood);
  px(ctx, -4, -58, 8, 2, fur);
  px(ctx, -16, -70, 32, 4, hood);
  px(ctx, -12, -68, 24, 2, shade(hood, -12));
  px(ctx, -18, -16 + bob, 8, 4, fur);
  px(ctx, 10, -16 - bob, 8, 4, fur);
  px(ctx, -16, -14 + bob, 4, 2, pal.glow);
  px(ctx, 12, -14 - bob, 4, 2, pal.accent);
  px(ctx, 28, -36, 6, 3, '#8a6a40');
  px(ctx, 30, -34, 3, 2, pal.glow);
  px(ctx, -22, -68, 6, 6, fur);
  px(ctx, 16, -68, 6, 6, fur);
  px(ctx, -18, -64, 36, 3, hood);
  px(ctx, -14, -62, 28, 2, shade(hood, -12));
  px(ctx, 32, -38, 6, 3, '#8a6a40');
  px(ctx, 34, -36, 3, 2, pal.glow);
  px(ctx, -16, -18 + bob, 6, 3, fur);
  px(ctx, 10, -18 - bob, 6, 3, fur);
  px(ctx, -20, -66, 36, 3, hood);
  px(ctx, -16, -64, 28, 2, shade(hood, -12));
  px(ctx, -18, -110, 4, 6, pal.glow);
  px(ctx, 14, -110, 4, 6, pal.accent);
  px(ctx, -16, -108, 2, 3, '#ffffff');
  px(ctx, 16, -108, 2, 3, '#d7f6ff');
  px(ctx, 34, -38, 6, 3, '#8a6a40');
  px(ctx, 36, -36, 3, 2, pal.glow);
  px(ctx, -18, -20 + bob, 6, 3, fur);
  px(ctx, 12, -20 - bob, 6, 3, fur);
  px(ctx, -18, -68, 36, 2, shade(hood, 10));
  px(ctx, -14, -66, 28, 2, hood);
  px(ctx, -16, -112, 4, 4, pal.glow);
  px(ctx, 12, -112, 4, 4, pal.accent);
  px(ctx, 36, -40, 6, 3, '#8a6a40');
  px(ctx, 38, -38, 3, 2, pal.glow);
  px(ctx, -20, -70, 36, 2, shade(hood, 10));
  px(ctx, -16, -68, 28, 2, hood);
  px(ctx, -18, -22 + bob, 6, 3, fur);
  px(ctx, 12, -22 - bob, 6, 3, fur);
  px(ctx, 38, -40, 6, 3, '#8a6a40');
  px(ctx, 40, -38, 3, 2, pal.glow);
  px(ctx, -16, -114, 4, 4, pal.glow);
  px(ctx, 12, -114, 4, 4, pal.accent);
  px(ctx, -14, -112, 2, 2, '#ffffff');
  px(ctx, 14, -112, 2, 2, '#d7f6ff');
  px(ctx, -20, -64, 6, 8, fur);
  px(ctx, 14, -64, 6, 8, fur);
  px(ctx, -18, -62, 3, 4, shade(fur, 18));
  px(ctx, 15, -62, 3, 4, shade(fur, 18));
  px(ctx, 28, -42, 8, 2, pal.glow);
  px(ctx, 30, -40, 4, 2, '#ffffff');
  px(ctx, -16, -24 + bob, 6, 3, fur);
  px(ctx, 10, -24 - bob, 6, 3, fur);

  px(ctx, -22, -66, 6, 8, fur);
  px(ctx, 16, -66, 6, 8, fur);
  px(ctx, -20, -64, 3, 4, shade(fur, 18));
  px(ctx, 18, -64, 3, 4, shade(fur, 18));
  px(ctx, 26, -44, 8, 2, pal.glow);
  px(ctx, 28, -42, 4, 2, '#ffffff');
  px(ctx, 32, -46, 6, 2, pal.accent);
  px(ctx, -18, -26 + bob, 6, 3, fur);
  px(ctx, 12, -26 - bob, 6, 3, fur);
  px(ctx, -16, -24 + bob, 3, 2, shade(fur, 16));
  px(ctx, 14, -24 - bob, 3, 2, shade(fur, 16));

  px(ctx, -24, -68, 6, 8, fur);
  px(ctx, 18, -68, 6, 8, fur);
  px(ctx, -22, -66, 3, 4, shade(fur, 18));
  px(ctx, 20, -66, 3, 4, shade(fur, 18));
  px(ctx, 24, -46, 8, 2, pal.glow);
  px(ctx, 26, -44, 4, 2, '#ffffff');
  px(ctx, 34, -48, 6, 2, pal.accent);
  px(ctx, -18, -28 + bob, 6, 3, fur);
  px(ctx, 12, -28 - bob, 6, 3, fur);
  px(ctx, -16, -26 + bob, 3, 2, shade(fur, 16));
  px(ctx, 14, -26 - bob, 3, 2, shade(fur, 16));

  px(ctx, -24, -72, 6, 8, fur);
  px(ctx, 18, -72, 6, 8, fur);
  px(ctx, -22, -70, 3, 4, shade(fur, 18));
  px(ctx, 20, -70, 3, 4, shade(fur, 18));
  px(ctx, 18, -42, 8, 3, pal.metal);
  px(ctx, 20, -40, 4, 2, pal.glow);
  px(ctx, -14, -66, 28, 2, pal.glow);
  px(ctx, -10, -64, 20, 2, '#ffffff');
  px(ctx, -16, -18 + bob, 6, 3, pal.glow);
  px(ctx, 10, -18 - bob, 6, 3, pal.accent);
  px(ctx, -14, -16 + bob, 3, 2, '#ffffff');
  px(ctx, 12, -16 - bob, 3, 2, pal.glow);

  px(ctx, -26, -74, 6, 8, fur);
  px(ctx, 20, -74, 6, 8, fur);
  px(ctx, -24, -72, 3, 4, shade(fur, 18));
  px(ctx, 22, -72, 3, 4, shade(fur, 18));
  px(ctx, 16, -44, 8, 3, pal.metal);
  px(ctx, 18, -42, 4, 2, pal.glow);
  px(ctx, -14, -68, 28, 2, pal.glow);
  px(ctx, -10, -66, 20, 2, '#ffffff');
  px(ctx, -16, -20 + bob, 6, 3, pal.glow);
  px(ctx, 10, -20 - bob, 6, 3, pal.accent);
  px(ctx, -14, -18 + bob, 3, 2, '#ffffff');
  px(ctx, 12, -18 - bob, 3, 2, pal.glow);

  px(ctx, -18, -76, 36, 2, hood);
  px(ctx, -14, -74, 28, 2, shade(hood, 18));
  px(ctx, 36, -50, 4, 2, '#ffffff');
  px(ctx, 38, -48, 2, 2, pal.glow);
  px(ctx, -6, -90, 4, 4, pal.glow);
  px(ctx, -4, -88, 2, 2, '#ffffff');
  px(ctx, -16, -14 + bob, 6, 3, fur);
  px(ctx, 10, -14 - bob, 6, 3, fur);
  px(ctx, -14, -12 + bob, 3, 2, shade(fur, 16));
  px(ctx, 12, -12 - bob, 3, 2, shade(fur, 16));

  px(ctx, -20, -78, 40, 2, hood);
  px(ctx, -16, -76, 32, 2, shade(hood, 18));
  px(ctx, -18, -62, 4, 6, shade(fur, 20));
  px(ctx, 14, -62, 4, 6, shade(fur, 20));
  px(ctx, 22, -40, 8, 3, pal.metal);
  px(ctx, 24, -38, 4, 2, pal.glow);
  px(ctx, -8, -92, 4, 4, pal.glow);
  px(ctx, -6, -90, 2, 2, '#ffffff');
  px(ctx, 8, -92, 4, 4, pal.accent);
  px(ctx, 10, -90, 2, 2, '#d7f6ff');
  px(ctx, -16, -16 + bob, 6, 3, fur);
  px(ctx, 10, -16 - bob, 6, 3, fur);
  px(ctx, -14, -14 + bob, 3, 2, shade(fur, 16));
  px(ctx, 12, -14 - bob, 3, 2, shade(fur, 16));

  px(ctx, -20, -80, 40, 2, hood);
  px(ctx, -16, -78, 32, 2, shade(hood, 18));
  px(ctx, -18, -64, 4, 6, shade(fur, 22));
  px(ctx, 14, -64, 4, 6, shade(fur, 22));
  px(ctx, 22, -42, 8, 3, pal.metal);
  px(ctx, 24, -40, 4, 2, pal.glow);
  px(ctx, -8, -94, 4, 4, pal.glow);
  px(ctx, -6, -92, 2, 2, '#ffffff');
  px(ctx, 8, -94, 4, 4, pal.accent);
  px(ctx, 10, -92, 2, 2, '#d7f6ff');
  px(ctx, -16, -18 + bob, 6, 3, fur);
  px(ctx, 10, -18 - bob, 6, 3, fur);
  px(ctx, -14, -16 + bob, 3, 2, shade(fur, 16));
  px(ctx, 12, -16 - bob, 3, 2, shade(fur, 16));

  px(ctx, -20, -82, 40, 2, hood);
  px(ctx, -16, -80, 32, 2, shade(hood, 18));
  px(ctx, -18, -66, 4, 6, shade(fur, 24));
  px(ctx, 14, -66, 4, 6, shade(fur, 24));
  px(ctx, 22, -44, 8, 3, pal.metal);
  px(ctx, 24, -42, 4, 2, pal.glow);
  px(ctx, -8, -96, 4, 4, pal.glow);
  px(ctx, -6, -94, 2, 2, '#ffffff');
  px(ctx, 8, -96, 4, 4, pal.accent);
  px(ctx, 10, -94, 2, 2, '#d7f6ff');
  px(ctx, -16, -20 + bob, 6, 3, fur);
  px(ctx, 10, -20 - bob, 6, 3, fur);
  px(ctx, -14, -18 + bob, 3, 2, shade(fur, 16));
  px(ctx, 12, -18 - bob, 3, 2, shade(fur, 16));

  px(ctx, -20, -84, 40, 2, hood);
  px(ctx, -16, -82, 32, 2, shade(hood, 18));
  px(ctx, -18, -68, 4, 6, shade(fur, 26));
  px(ctx, 14, -68, 4, 6, shade(fur, 26));
  px(ctx, 22, -46, 8, 3, pal.metal);
  px(ctx, 24, -44, 4, 2, pal.glow);
  px(ctx, -8, -98, 4, 4, pal.glow);
  px(ctx, -6, -96, 2, 2, '#ffffff');
  px(ctx, 8, -98, 4, 4, pal.accent);
  px(ctx, 10, -96, 2, 2, '#d7f6ff');
  px(ctx, -16, -22 + bob, 6, 3, fur);
  px(ctx, 10, -22 - bob, 6, 3, fur);
  px(ctx, -14, -20 + bob, 3, 2, shade(fur, 16));
  px(ctx, 12, -20 - bob, 3, 2, shade(fur, 16));

  px(ctx, -20, -86, 40, 2, hood);
  px(ctx, -16, -84, 32, 2, shade(hood, 18));
  px(ctx, -18, -70, 4, 6, shade(fur, 28));
  px(ctx, 14, -70, 4, 6, shade(fur, 28));
  px(ctx, 22, -48, 8, 3, pal.metal);
  px(ctx, 24, -46, 4, 2, pal.glow);
  px(ctx, -8, -100, 4, 4, pal.glow);
  px(ctx, -6, -98, 2, 2, '#ffffff');
  px(ctx, 8, -100, 4, 4, pal.accent);
  px(ctx, 10, -98, 2, 2, '#d7f6ff');
  px(ctx, -16, -24 + bob, 6, 3, fur);
  px(ctx, 10, -24 - bob, 6, 3, fur);
  px(ctx, -14, -22 + bob, 3, 2, shade(fur, 16));
  px(ctx, 12, -22 - bob, 3, 2, shade(fur, 16));
  px(ctx, -20, -88, 40, 2, hood);
  px(ctx, -16, -86, 32, 2, shade(hood, 18));
  px(ctx, -18, -72, 4, 6, shade(fur, 30));
  px(ctx, 14, -72, 4, 6, shade(fur, 30));
  px(ctx, 22, -50, 8, 3, pal.metal);
  px(ctx, 24, -48, 4, 2, pal.glow);
  px(ctx, -8, -102, 4, 4, pal.glow);
  px(ctx, -6, -100, 2, 2, '#ffffff');
  px(ctx, 8, -102, 4, 4, pal.accent);
  px(ctx, 10, -100, 2, 2, '#d7f6ff');
  px(ctx, -16, -26 + bob, 6, 3, fur);
  px(ctx, 10, -26 - bob, 6, 3, fur);
  px(ctx, -14, -24 + bob, 3, 2, shade(fur, 16));
  px(ctx, 12, -24 - bob, 3, 2, shade(fur, 16));

  px(ctx, -20, -90, 40, 2, hood);
  px(ctx, -16, -88, 32, 2, shade(hood, 18));
  px(ctx, -18, -74, 4, 6, shade(fur, 32));
  px(ctx, 14, -74, 4, 6, shade(fur, 32));
  px(ctx, 22, -52, 8, 3, pal.metal);
  px(ctx, 24, -50, 4, 2, pal.glow);
  px(ctx, -8, -104, 4, 4, pal.glow);
  px(ctx, -6, -102, 2, 2, '#ffffff');
  px(ctx, 8, -104, 4, 4, pal.accent);
  px(ctx, 10, -102, 2, 2, '#d7f6ff');
  px(ctx, -16, -28 + bob, 6, 3, fur);
  px(ctx, 10, -28 - bob, 6, 3, fur);
  px(ctx, -14, -26 + bob, 3, 2, shade(fur, 16));
  px(ctx, 12, -26 - bob, 3, 2, shade(fur, 16));

  px(ctx, -20, -92, 40, 2, hood);
  px(ctx, -16, -90, 32, 2, shade(hood, 18));
  px(ctx, -18, -76, 4, 6, shade(fur, 34));
  px(ctx, 14, -76, 4, 6, shade(fur, 34));
  px(ctx, 22, -54, 8, 3, pal.metal);
  px(ctx, 24, -52, 4, 2, pal.glow);
  px(ctx, -8, -106, 4, 4, pal.glow);
  px(ctx, -6, -104, 2, 2, '#ffffff');
  px(ctx, 8, -106, 4, 4, pal.accent);
  px(ctx, 10, -104, 2, 2, '#d7f6ff');
  px(ctx, -16, -30 + bob, 6, 3, fur);
  px(ctx, 10, -30 - bob, 6, 3, fur);
  px(ctx, -14, -28 + bob, 3, 2, shade(fur, 16));
  px(ctx, 12, -28 - bob, 3, 2, shade(fur, 16));

  px(ctx, -20, -94, 40, 2, hood);
  px(ctx, -16, -92, 32, 2, shade(hood, 18));
  px(ctx, -18, -78, 4, 6, shade(fur, 36));
  px(ctx, 14, -78, 4, 6, shade(fur, 36));
  px(ctx, 22, -56, 8, 3, pal.metal);
  px(ctx, 24, -54, 4, 2, pal.glow);
  px(ctx, -8, -108, 4, 4, pal.glow);
  px(ctx, -6, -106, 2, 2, '#ffffff');
  px(ctx, 8, -108, 4, 4, pal.accent);
  px(ctx, 10, -106, 2, 2, '#d7f6ff');
  px(ctx, -16, -32 + bob, 6, 3, fur);
  px(ctx, 10, -32 - bob, 6, 3, fur);
  px(ctx, -14, -30 + bob, 3, 2, shade(fur, 16));
  px(ctx, 12, -30 - bob, 3, 2, shade(fur, 16));
  px(ctx, -12, -2 + bob, 4, 2, fur);
  px(ctx, 8, -2 - bob, 4, 2, shade(fur, 16));

  px(ctx, -10, -34, 20, 4, fur);
  px(ctx, -4, -33, 8, 2, shade(fur, 18));
  px(ctx, -16, -30, 6, 8, pal.metal);
  px(ctx, 10, -30, 6, 8, pal.metal);
  px(ctx, -14, -28, 3, 4, pal.glow);
  px(ctx, 12, -28, 3, 4, pal.accent);
  px(ctx, 22, -46, 8, 3, pal.metal);
  px(ctx, 24, -44, 4, 2, pal.glow);
  px(ctx, -8, -100, 4, 4, pal.glow);
  px(ctx, -6, -98, 2, 2, '#ffffff');
  px(ctx, 8, -100, 4, 4, pal.accent);
  px(ctx, 10, -98, 2, 2, '#d7f6ff');
  px(ctx, -18, -70, 4, 6, shade(fur, 28));
  px(ctx, 14, -70, 4, 6, shade(fur, 28));
  px(ctx, -16, -18, 6, 3, fur);
  px(ctx, 10, -18, 6, 3, fur);
  px(ctx, -14, -17, 3, 2, shade(fur, 16));
  px(ctx, 12, -17, 3, 2, shade(fur, 16));

  px(ctx, -10, -44, 20, 6, fur);
  px(ctx, -6, -42, 12, 3, shade(fur, 18));
  px(ctx, -3, -41, 6, 2, pal.glow);
  px(ctx, -14, -46, 6, 4, hood);
  px(ctx, 8, -46, 6, 4, hood);

  px(ctx, -20, -48, 8, 7, fur);
  px(ctx, 12, -48, 8, 7, fur);
  px(ctx, -18, -47, 4, 3, shade(fur, 18));
  px(ctx, 14, -47, 4, 3, pal.glow);
  px(ctx, -19, -46, 2, 2, hood);
  px(ctx, 15, -46, 2, 2, pal.accent);

  px(ctx, -22, -32, 8, 7, fur);
  px(ctx, 14, -32, 8, 7, fur);
  px(ctx, -20, -30, 4, 3, shade(fur, 18));
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, hood);
  px(ctx, 18, -28, 2, 2, pal.accent);

  px(ctx, -9, -58, 18, 12, pal.skin);
  px(ctx, -6, -54, 4, 4, '#1a1420');
  px(ctx, 2, -54, 4, 4, '#1a1420');
  px(ctx, -5, -53, 1, 1, '#ffffff');
  px(ctx, 3, -53, 1, 1, '#ffffff');

  px(ctx, 16, -40, 46, 6, shade(pal.metal, -24));
  px(ctx, 18, -39, 40, 4, pal.metal);
  px(ctx, 54, -42, 10, 8, pal.glow);
  px(ctx, 62, -40, 8, 4, '#ffffff');
  px(ctx, 68, -39, 6, 2, '#d7f6ff');
  px(ctx, 20, -38, 8, 2, pal.accent);
  px(ctx, -18, -70, 36, 16, hood);
  px(ctx, -22, -66, 8, 14, fur);
  px(ctx, 14, -66, 8, 14, fur);
  px(ctx, -9, -58, 18, 12, pal.skin);
  px(ctx, -6, -54, 4, 4, '#1a1420');
  px(ctx, 2, -54, 4, 4, '#1a1420');
  px(ctx, -5, -53, 1, 1, '#ffffff');
  px(ctx, 3, -53, 1, 1, '#ffffff');

  px(ctx, -22, -32, 8, 7, fur);
  px(ctx, 14, -32, 8, 7, fur);
  px(ctx, -20, -30, 4, 3, shade(fur, 18));
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, hood);
  px(ctx, 18, -28, 2, 2, pal.accent);

  px(ctx, -24, -38, 10, 8, fur);
  px(ctx, 14, -38, 10, 8, fur);
  px(ctx, -22, -36, 6, 4, shade(fur, 18));
  px(ctx, 16, -36, 6, 4, pal.glow);
  px(ctx, -20, -34, 3, 2, hood);
  px(ctx, 18, -34, 3, 2, pal.accent);
  px(ctx, -23, -40, 8, 3, hood);
  px(ctx, 15, -40, 8, 3, hood);

  px(ctx, -26, -44, 10, 8, fur);
  px(ctx, 16, -44, 10, 8, fur);
  px(ctx, -24, -42, 6, 4, shade(fur, 18));
  px(ctx, 18, -42, 6, 4, pal.glow);
  px(ctx, -22, -41, 3, 2, hood);
  px(ctx, 20, -41, 3, 2, pal.accent);
  px(ctx, -25, -46, 8, 3, hood);
  px(ctx, 17, -46, 8, 3, hood);

  px(ctx, -12, -50, 24, 6, fur);
  px(ctx, -10, -48, 20, 3, hood);
  px(ctx, -8, -47, 16, 2, pal.glow);
  px(ctx, -14, -52, 8, 4, fur);
  px(ctx, 6, -52, 8, 4, fur);
  px(ctx, -4, -49, 8, 2, pal.accent);

  px(ctx, 16, -40, 46, 6, shade(pal.metal, -24));
  px(ctx, 18, -39, 40, 4, pal.metal);
  px(ctx, 54, -42, 10, 8, pal.glow);
  px(ctx, 62, -40, 8, 4, '#ffffff');
  px(ctx, 68, -39, 6, 2, '#d7f6ff');
  px(ctx, 20, -38, 8, 2, pal.accent);
  px(ctx, -18, -70, 36, 16, hood);
  px(ctx, -22, -66, 8, 14, fur);
  px(ctx, 14, -66, 8, 14, fur);
  px(ctx, -9, -58, 18, 12, pal.skin);
  px(ctx, -6, -54, 4, 4, '#1a1420');
  px(ctx, 2, -54, 4, 4, '#1a1420');
  px(ctx, -5, -53, 1, 1, '#ffffff');
  px(ctx, 3, -53, 1, 1, '#ffffff');

  px(ctx, -16, -48, 6, 5, fur);
  px(ctx, 10, -48, 6, 5, fur);
  px(ctx, -14, -46, 3, 3, shade(fur, 18));
  px(ctx, 12, -46, 3, 3, pal.glow);
  px(ctx, -12, -45, 2, 2, hood);
  px(ctx, 14, -45, 2, 2, pal.accent);
  px(ctx, -5, -46, 10, 3, fur);
  px(ctx, -2, -45, 4, 2, pal.glow);

  px(ctx, -20, -54, 7, 6, fur);
  px(ctx, 13, -54, 7, 6, fur);
  px(ctx, -18, -52, 4, 3, shade(fur, 18));
  px(ctx, 14, -52, 4, 3, pal.glow);
  px(ctx, -16, -51, 2, 2, hood);
  px(ctx, 16, -51, 2, 2, pal.accent);

  px(ctx, -22, -60, 7, 6, fur);
  px(ctx, 15, -60, 7, 6, fur);
  px(ctx, -20, -58, 4, 3, shade(fur, 18));
  px(ctx, 16, -58, 4, 3, pal.glow);
  px(ctx, -18, -57, 2, 2, hood);
  px(ctx, 18, -57, 2, 2, pal.accent);

  px(ctx, -16, -64, 7, 4, fur);
  px(ctx, 9, -64, 7, 4, fur);
  px(ctx, -14, -63, 4, 2, shade(fur, 18));
  px(ctx, 11, -63, 4, 2, pal.glow);
  px(ctx, -12, -62, 2, 2, hood);
  px(ctx, 13, -62, 2, 2, pal.accent);


  px(ctx, -26, -66, 8, 8, fur);
  px(ctx, 18, -66, 8, 8, fur);
  px(ctx, -24, -64, 4, 4, shade(fur, 18));
  px(ctx, 20, -64, 4, 4, pal.glow);
  px(ctx, -22, -63, 2, 2, hood);
  px(ctx, 22, -63, 2, 2, pal.accent);

  px(ctx, 16, -40, 46, 6, shade(pal.metal, -24));
  px(ctx, 18, -39, 40, 4, pal.metal);
  px(ctx, 54, -42, 10, 8, pal.glow);
  px(ctx, 62, -40, 8, 4, '#ffffff');
  px(ctx, 68, -39, 6, 2, '#d7f6ff');
  px(ctx, 20, -38, 8, 2, pal.accent);
  px(ctx, -18, -70, 36, 16, hood);
  px(ctx, -22, -66, 8, 14, fur);
  px(ctx, 14, -66, 8, 14, fur);
  px(ctx, -9, -58, 18, 12, pal.skin);
  px(ctx, -6, -54, 4, 4, '#1a1420');
  px(ctx, 2, -54, 4, 4, '#1a1420');
  px(ctx, -5, -53, 1, 1, '#ffffff');
  px(ctx, 3, -53, 1, 1, '#ffffff');

  px(ctx, -5, -48, 10, 4, pal.skin);
  px(ctx, -2, -47, 4, 3, shade(fur, 18));
  px(ctx, -1, -46, 2, 2, pal.glow);

  px(ctx, -5, -42, 10, 3, pal.skin);
  px(ctx, -3, -41, 6, 2, shade(fur, 8));
  px(ctx, -1, -40, 2, 1, pal.glow);

  px(ctx, -5, -36, 10, 3, pal.skin);
  px(ctx, -3, -35, 6, 2, shade(fur, 8));
  px(ctx, -1, -34, 2, 1, pal.glow);

  px(ctx, -5, -30, 10, 3, fur);
  px(ctx, -3, -29, 6, 2, shade(fur, 8));
  px(ctx, -1, -28, 2, 1, pal.glow);

  px(ctx, -14, -26, 10, 4, fur);
  px(ctx, 4, -26, 10, 4, fur);
  px(ctx, -12, -25, 6, 2, shade(fur, 18));
  px(ctx, 6, -25, 6, 2, pal.glow);
  px(ctx, -4, -24, 8, 2, hood);

  px(ctx, -5, -22, 10, 5, fur);
  px(ctx, -3, -21, 6, 3, shade(fur, 18));
  px(ctx, -1, -20, 2, 2, pal.glow);

  px(ctx, -14, -18, 10, 4, fur);
  px(ctx, 4, -18, 10, 4, fur);
  px(ctx, -12, -17, 6, 2, shade(fur, 18));
  px(ctx, 6, -17, 6, 2, pal.glow);
  px(ctx, -4, -16, 8, 2, hood);

  px(ctx, -12, -14, 8, 4, fur);
  px(ctx, 4, -14, 8, 4, fur);
  px(ctx, -10, -13, 5, 2, shade(fur, 18));
  px(ctx, 6, -13, 5, 2, pal.glow);
  px(ctx, -3, -12, 6, 2, hood);

  px(ctx, -10, -10, 7, 3, fur);
  px(ctx, 4, -10, 7, 3, fur);
  px(ctx, -8, -9, 4, 2, shade(fur, 18));
  px(ctx, 6, -9, 4, 2, pal.glow);
  px(ctx, -2, -8, 4, 2, hood);

  px(ctx, -8, -6, 6, 3, fur);
  px(ctx, 4, -6, 6, 3, fur);
  px(ctx, -6, -5, 3, 2, shade(fur, 18));
  px(ctx, 6, -5, 3, 2, pal.glow);
  px(ctx, -2, -4, 4, 2, hood);

  px(ctx, -8, -2, 6, 3, fur);
  px(ctx, 4, -2, 6, 3, fur);
  px(ctx, -6, -1, 3, 2, shade(fur, 18));
  px(ctx, 6, -1, 3, 2, pal.glow);
  px(ctx, -2, 0, 4, 2, hood);

  px(ctx, -7, 2, 5, 2, fur);
  px(ctx, 3, 2, 5, 2, fur);
  px(ctx, -5, 3, 3, 1, shade(fur, 18));
  px(ctx, 5, 3, 3, 1, pal.glow);
  px(ctx, -2, 3, 4, 1, hood);



  px(ctx, -6, 5, 5, 2, fur);
  px(ctx, 3, 5, 5, 2, fur);
  px(ctx, -5, 6, 3, 1, shade(fur, 18));
  px(ctx, 5, 6, 3, 1, pal.glow);
  px(ctx, -2, 6, 4, 1, hood);

  px(ctx, -18, -10, 10, 6, fur);
  px(ctx, 8, -10, 10, 6, fur);
  px(ctx, -16, -8, 6, 3, shade(fur, 18));
  px(ctx, 10, -8, 6, 3, pal.glow);
  px(ctx, -14, -6, 4, 2, hood);
  px(ctx, 12, -6, 4, 2, hood);

  px(ctx, 16, -40, 46, 6, shade(pal.metal, -24));
  px(ctx, 18, -39, 40, 4, pal.metal);
  px(ctx, 54, -42, 10, 8, pal.glow);
  px(ctx, 62, -40, 8, 4, '#ffffff');
  px(ctx, 68, -39, 6, 2, '#d7f6ff');
  px(ctx, 20, -38, 8, 2, pal.accent);
  px(ctx, -18, -70, 36, 16, hood);
  px(ctx, -22, -66, 8, 14, fur);
  px(ctx, 14, -66, 8, 14, fur);
  px(ctx, -10, -58, 20, 14, pal.skin);
  px(ctx, -7, -54, 5, 5, '#1a1420');
  px(ctx, 2, -54, 5, 5, '#1a1420');
  px(ctx, -6, -53, 2, 2, '#ffffff');
  px(ctx, 3, -53, 2, 2, '#ffffff');

}

function drawStormArcher(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t * 1.15, -28, -48, 14, 34);
  px(ctx, -26, -14, 12, 12, shade(pal.cape, 18));
  legs(ctx, { ...pal, secondary: shade(pal.primary, -8) }, bob, false, 19);
  px(ctx, -12, -22, 9, 7, pal.metal);
  px(ctx, 3, -22, 9, 7, pal.metal);
  px(ctx, -12, -8 + bob, 10, 5, shade(pal.primary, 10));
  px(ctx, 2, -8 - bob, 10, 5, shade(pal.primary, 10));
  torso(ctx, pal, -42, 22, 26);
  px(ctx, -11, -38, 22, 4, pal.accent);
  px(ctx, -9, -28, 18, 3, shade(pal.primary, 18));
  arms(ctx, pal, -40, slash ? 8 : 0);
  px(ctx, -18, -43, 7, 11, pal.primary);
  px(ctx, 11, -43, 7, 11, pal.primary);
  face(ctx, pal, -54);
  px(ctx, -16, -66, 32, 12, pal.secondary);
  px(ctx, -14, -62, 28, 5, pal.primary);
  px(ctx, -18, -70, 36, 5, pal.accent);
  px(ctx, -8, -78, 16, 8, pal.glow);
  px(ctx, -4, -86, 8, 8, '#ffe56a');
  px(ctx, -2, -92, 4, 6, pal.glow);
  px(ctx, -22, -78, 7, 16, pal.accent);
  px(ctx, -26, -90, 6, 14, '#ffe56a');
  px(ctx, -20, -100, 5, 10, pal.glow);
  px(ctx, 15, -78, 7, 16, pal.glow);
  px(ctx, 20, -90, 6, 14, '#ffe56a');
  px(ctx, 18, -100, 5, 10, pal.accent);
  px(ctx, -8, -34, 16, 4, pal.glow);
  px(ctx, -40, -62, 16, 40, pal.secondary);
  px(ctx, -38, -58, 12, 32, pal.accent);
  px(ctx, -39, -68, 14, 8, pal.metal);
  px(ctx, -36, -80, 6, 14, '#ffe56a');
  px(ctx, -34, -78, 3, 16, pal.glow);
  px(ctx, -32, -88, 4, 12, '#ffffff');
  px(ctx, -42, -76, 4, 14, '#ffe56a');
  px(ctx, -40, -88, 3, 12, pal.glow);
  px(ctx, -28, -84, 4, 12, '#ffe56a');
  px(ctx, -26, -94, 3, 10, pal.glow);
  px(ctx, -18, -42, 6, 8, pal.metal);
  px(ctx, 12, -42, 6, 8, pal.metal);
  px(ctx, -16, -40, 3, 4, pal.glow);
  px(ctx, 14, -40, 3, 4, '#ffe56a');
  px(ctx, 16, -72, 6, 10, pal.metal);
  px(ctx, 22, -64, 7, 12, pal.metal);
  px(ctx, 28, -52, 8, 14, pal.metal);
  px(ctx, 32, -38, 8, 14, pal.metal);
  px(ctx, 28, -24, 8, 12, pal.metal);
  px(ctx, 22, -14, 7, 8, pal.metal);
  px(ctx, 16, -8, 7, 5, pal.metal);
  px(ctx, 18, -70, 2, 62, '#efe6ff');
  px(ctx, 17, -66, 4, 8, pal.metal);
  px(ctx, 20, -54, 6, 8, pal.metal);
  px(ctx, 26, -42, 6, 8, pal.metal);
  px(ctx, 24, -28, 6, 8, pal.metal);
  px(ctx, 20, -16, 6, 6, pal.metal);
  px(ctx, 14, -36, 8, 8, pal.skin);
  px(ctx, 20, -36, 18, 3, pal.glow);
  px(ctx, 36, -40, 7, 8, pal.accent);
  px(ctx, 42, -38, 4, 4, '#ffffff');
  if (slash) {
    px(ctx, 22, -37, 34, 3, pal.glow);
    px(ctx, 54, -43, 8, 12, pal.accent);
    px(ctx, 60, -39, 5, 5, '#ffffff');
  }
  px(ctx, -8, -84, 16, 3, pal.accent);
  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -5, -51, 1, 1, '#ffffff');
  px(ctx, 3, -51, 1, 1, '#ffffff');
  px(ctx, 16, -72, 8, 4, shade(pal.metal, -30));
  px(ctx, 30, -40, 10, 4, shade(pal.metal, -30));
  px(ctx, 22, -16, 9, 4, shade(pal.metal, -30));
  px(ctx, 18, -8, 8, 3, shade(pal.metal, -24));
  px(ctx, -40, -64, 16, 6, pal.secondary);
  px(ctx, -38, -70, 12, 6, pal.accent);
  px(ctx, -8, -42, 22, 3, pal.secondary);
  px(ctx, 10, -40, 8, 3, pal.accent);
  px(ctx, 18, -70, 2, 62, '#ffffff');
  px(ctx, -36, -54, 4, 18, pal.metal);
  px(ctx, -4, -78, 8, 4, pal.glow);
  px(ctx, -30, -98, 4, 10, '#ffe56a');
  px(ctx, 24, -98, 4, 10, pal.glow);
  px(ctx, 30, -42, 6, 8, pal.accent);
  px(ctx, 32, -40, 3, 4, '#ffffff');
  px(ctx, -38, -48, 8, 3, pal.metal);
  px(ctx, -10, -80, 20, 3, pal.accent);
  px(ctx, -2, -96, 4, 6, '#ffe56a');
  px(ctx, 20, -36, 8, 6, pal.secondary);
  px(ctx, 22, -34, 4, 3, pal.glow);
  px(ctx, -34, -100, 4, 8, '#ffe56a');
  px(ctx, 26, -104, 4, 8, pal.glow);
  px(ctx, -8, -30, 16, 3, pal.accent);
  px(ctx, 16, -70, 6, 4, shade(pal.metal, -24));
  px(ctx, 18, -8, 8, 4, shade(pal.metal, -24));
  px(ctx, -34, -72, 8, 3, pal.metal);
  px(ctx, -32, -70, 4, 2, pal.glow);
  px(ctx, -30, -90, 3, 8, '#ffe56a');
  px(ctx, 22, -92, 3, 8, pal.glow);
  px(ctx, -24, -96, 4, 8, '#ffffff');
  px(ctx, 18, -96, 4, 8, pal.accent);
  px(ctx, -8, -74, 16, 3, pal.glow);
  px(ctx, 28, -44, 6, 4, pal.accent);
  px(ctx, 16, -38, 10, 6, pal.secondary);
  px(ctx, 18, -36, 6, 3, pal.glow);
  px(ctx, -38, -50, 10, 4, pal.metal);
  px(ctx, -36, -48, 6, 2, pal.glow);
  px(ctx, -34, -62, 8, 3, pal.accent);
  px(ctx, -32, -88, 4, 10, '#ffe56a');
  px(ctx, 22, -88, 4, 10, pal.glow);
  px(ctx, -6, -82, 12, 3, pal.accent);
  px(ctx, -4, -86, 8, 3, pal.glow);
  px(ctx, 16, -72, 6, 4, shade(pal.metal, -20));
  px(ctx, 30, -40, 8, 4, shade(pal.metal, -20));
  px(ctx, 20, -14, 8, 4, shade(pal.metal, -20));
  px(ctx, -10, -28, 20, 3, pal.accent);
  px(ctx, -6, -26, 12, 2, pal.glow);
  px(ctx, -20, -76, 8, 12, pal.accent);
  px(ctx, 12, -76, 8, 12, pal.glow);
  px(ctx, -18, -40, 6, 18, pal.metal);
  px(ctx, -16, -38, 3, 14, pal.accent);
  px(ctx, 8, -36, 10, 3, pal.metal);
  px(ctx, 10, -34, 6, 2, pal.glow);
  px(ctx, -22, -78, 8, 10, pal.accent);
  px(ctx, 14, -78, 8, 10, pal.glow);
  px(ctx, -24, -86, 6, 8, '#ffe56a');
  px(ctx, 18, -86, 6, 8, pal.accent);
  px(ctx, 18, -38, 8, 6, pal.secondary);
  px(ctx, 20, -36, 4, 3, pal.glow);
  px(ctx, -36, -46, 8, 4, pal.metal);
  px(ctx, -34, -44, 4, 2, pal.glow);
  px(ctx, -40, -66, 16, 4, pal.metal);
  px(ctx, -14, -10 + bob, 6, 3, pal.accent);
  px(ctx, 8, -10 - bob, 6, 3, pal.glow);
  px(ctx, 18, -40, 2, 8, '#ffe56a');
  px(ctx, -38, -64, 12, 2, pal.glow);
  px(ctx, -16, -70, 32, 6, pal.secondary);
  px(ctx, -12, -68, 24, 3, pal.primary);
  px(ctx, -34, -78, 3, 10, '#ffe56a');
  px(ctx, -30, -82, 3, 12, pal.glow);
  px(ctx, -8, -72, 16, 3, pal.accent);
  px(ctx, -6, -74, 12, 2, pal.glow);
  px(ctx, -16, -64, 32, 4, pal.primary);
  px(ctx, -12, -62, 24, 2, pal.secondary);
  px(ctx, 18, -38, 4, 4, pal.accent);
  px(ctx, 20, -36, 2, 2, '#ffffff');
  px(ctx, -36, -52, 8, 3, pal.metal);
  px(ctx, -34, -50, 4, 2, pal.glow);
  px(ctx, -18, -74, 8, 10, pal.secondary);
  px(ctx, 10, -74, 8, 10, pal.secondary);
  px(ctx, -20, -72, 6, 8, pal.accent);
  px(ctx, 14, -72, 6, 8, pal.glow);
  px(ctx, -18, -70, 3, 4, '#ffe56a');
  px(ctx, 16, -70, 3, 4, pal.accent);
  px(ctx, 16, -10, 8, 4, pal.metal);
  px(ctx, 18, -8, 4, 2, pal.glow);
  px(ctx, -36, -46, 8, 3, pal.metal);
  px(ctx, -34, -44, 4, 2, pal.glow);
  px(ctx, -14, -16 + bob, 6, 3, pal.accent);
  px(ctx, 8, -16 - bob, 6, 3, pal.glow);
  px(ctx, 18, -72, 6, 4, pal.metal);
  px(ctx, 20, -70, 3, 2, pal.glow);
  px(ctx, -22, -74, 6, 8, pal.accent);
  px(ctx, 16, -74, 6, 8, pal.glow);
  px(ctx, -20, -72, 3, 4, '#ffe56a');
  px(ctx, 18, -72, 3, 4, pal.accent);
  px(ctx, 16, -12, 8, 4, pal.metal);
  px(ctx, 18, -10, 4, 2, pal.glow);
  px(ctx, -38, -48, 8, 3, pal.metal);
  px(ctx, -36, -46, 4, 2, pal.glow);
  px(ctx, -18, -68, 36, 3, pal.primary);
  px(ctx, -14, -66, 28, 2, pal.secondary);
  px(ctx, 16, -14, 8, 3, pal.metal);
  px(ctx, 18, -12, 4, 2, pal.glow);
  px(ctx, -36, -50, 8, 3, pal.metal);
  px(ctx, -34, -48, 4, 2, pal.glow);
  px(ctx, -18, -66, 36, 3, pal.primary);
  px(ctx, -14, -64, 28, 2, pal.secondary);
  px(ctx, -38, -52, 8, 3, pal.metal);
  px(ctx, -36, -50, 4, 2, pal.glow);
  px(ctx, 16, -8, 8, 4, pal.metal);
  px(ctx, 18, -6, 4, 2, pal.glow);
  px(ctx, -16, -18 + bob, 6, 3, pal.accent);
  px(ctx, 10, -18 - bob, 6, 3, pal.glow);
  px(ctx, 18, -10, 8, 3, pal.metal);
  px(ctx, 20, -8, 4, 2, pal.glow);
  px(ctx, -40, -54, 8, 3, pal.metal);
  px(ctx, -38, -52, 4, 2, pal.glow);
  px(ctx, -16, -68, 32, 2, pal.primary);
  px(ctx, -12, -66, 24, 2, pal.secondary);
  px(ctx, -18, -64, 32, 2, pal.primary);
  px(ctx, -14, -62, 24, 2, pal.secondary);
  px(ctx, -40, -56, 8, 3, pal.metal);
  px(ctx, -38, -54, 4, 2, pal.glow);
  px(ctx, 16, -6, 8, 4, pal.metal);
  px(ctx, 18, -4, 4, 2, pal.glow);
  px(ctx, -16, -20 + bob, 6, 3, pal.accent);
  px(ctx, 10, -20 - bob, 6, 3, pal.glow);
  px(ctx, -42, -50, 8, 3, pal.metal);
  px(ctx, -40, -48, 4, 2, pal.glow);
  px(ctx, 15, -74, 8, 12, '#2a2270');
  px(ctx, 21, -66, 9, 14, '#2a2270');
  px(ctx, 27, -54, 10, 16, '#2a2270');
  px(ctx, 31, -40, 10, 16, '#2a2270');
  px(ctx, 27, -26, 10, 14, '#2a2270');
  px(ctx, 21, -16, 9, 10, '#2a2270');
  px(ctx, 15, -10, 9, 7, '#2a2270');
  px(ctx, 17, -72, 5, 9, pal.metal);
  px(ctx, 23, -64, 6, 11, pal.metal);
  px(ctx, 29, -52, 7, 13, pal.metal);
  px(ctx, 33, -38, 7, 13, pal.metal);
  px(ctx, 29, -24, 7, 11, pal.metal);
  px(ctx, 23, -14, 6, 7, pal.metal);
  px(ctx, 17, -8, 6, 4, pal.metal);
  px(ctx, 19, -70, 2, 60, '#ffffff');
  px(ctx, -16, -68, 32, 2, pal.glow);
  px(ctx, -12, -66, 24, 2, pal.accent);
  px(ctx, -38, -64, 8, 3, pal.metal);
  px(ctx, -36, -62, 4, 2, pal.glow);
  px(ctx, 18, -72, 4, 4, pal.accent);
  px(ctx, 20, -70, 2, 2, '#ffffff');
  px(ctx, -14, -22 + bob, 6, 3, pal.accent);
  px(ctx, 8, -22 - bob, 6, 3, pal.glow);

  px(ctx, -18, -70, 36, 2, pal.glow);
  px(ctx, -14, -68, 28, 2, pal.accent);
  px(ctx, -40, -66, 8, 3, pal.metal);
  px(ctx, -38, -64, 4, 2, pal.glow);
  px(ctx, 16, -74, 4, 4, pal.accent);
  px(ctx, 18, -72, 2, 2, '#ffffff');
  px(ctx, -16, -24 + bob, 6, 3, pal.accent);
  px(ctx, 10, -24 - bob, 6, 3, pal.glow);

  px(ctx, -20, -72, 40, 2, pal.glow);
  px(ctx, -16, -70, 32, 2, pal.accent);
  px(ctx, -42, -68, 8, 3, pal.metal);
  px(ctx, -40, -66, 4, 2, pal.glow);
  px(ctx, 14, -76, 4, 4, pal.accent);
  px(ctx, 16, -74, 2, 2, '#ffffff');
  px(ctx, -16, -26 + bob, 6, 3, pal.accent);
  px(ctx, 10, -26 - bob, 6, 3, pal.glow);

  px(ctx, -38, -92, 4, 8, '#ffe56a');
  px(ctx, -36, -90, 2, 4, pal.glow);
  px(ctx, -30, -96, 3, 8, pal.accent);
  px(ctx, -28, -94, 2, 4, '#ffffff');
  px(ctx, -16, -72, 32, 2, pal.accent);
  px(ctx, -12, -70, 24, 2, pal.glow);
  px(ctx, 28, -70, 4, 10, pal.metal);
  px(ctx, 30, -66, 2, 6, pal.glow);
  px(ctx, 34, -48, 4, 8, pal.metal);
  px(ctx, 36, -44, 2, 4, pal.glow);
  px(ctx, -16, -18 + bob, 6, 3, pal.accent);
  px(ctx, 10, -18 - bob, 6, 3, pal.glow);

  px(ctx, -40, -94, 4, 8, '#ffe56a');
  px(ctx, -38, -92, 2, 4, pal.glow);
  px(ctx, -32, -98, 3, 8, pal.accent);
  px(ctx, -30, -96, 2, 4, '#ffffff');
  px(ctx, -16, -74, 32, 2, pal.accent);
  px(ctx, -12, -72, 24, 2, pal.glow);
  px(ctx, 28, -72, 4, 10, pal.metal);
  px(ctx, 30, -68, 2, 6, pal.glow);
  px(ctx, 34, -50, 4, 8, pal.metal);
  px(ctx, 36, -46, 2, 4, pal.glow);
  px(ctx, -16, -20 + bob, 6, 3, pal.accent);
  px(ctx, 10, -20 - bob, 6, 3, pal.glow);

  px(ctx, -36, -72, 6, 2, pal.metal);
  px(ctx, -34, -70, 3, 2, pal.glow);
  px(ctx, -20, -78, 4, 3, pal.accent);
  px(ctx, -18, -76, 2, 2, '#ffffff');
  px(ctx, 19, -42, 2, 10, '#ffffff');
  px(ctx, 20, -38, 1, 6, pal.glow);
  px(ctx, -14, -12 + bob, 6, 3, pal.accent);
  px(ctx, 8, -12 - bob, 6, 3, pal.glow);

  px(ctx, -38, -74, 6, 2, pal.metal);
  px(ctx, -36, -72, 3, 2, pal.glow);
  px(ctx, -6, -80, 12, 2, pal.accent);
  px(ctx, -4, -78, 8, 2, '#ffe56a');
  px(ctx, 18, -38, 6, 3, pal.metal);
  px(ctx, 20, -36, 3, 2, pal.glow);
  px(ctx, 19, -44, 2, 8, '#ffffff');
  px(ctx, 20, -40, 1, 4, pal.glow);
  px(ctx, -16, -14 + bob, 6, 3, pal.accent);
  px(ctx, 10, -14 - bob, 6, 3, pal.glow);

  px(ctx, -40, -76, 6, 2, pal.metal);
  px(ctx, -38, -74, 3, 2, pal.glow);
  px(ctx, -6, -82, 12, 2, pal.accent);
  px(ctx, -4, -80, 8, 2, '#ffe56a');
  px(ctx, 18, -40, 6, 3, pal.metal);
  px(ctx, 20, -38, 3, 2, pal.glow);
  px(ctx, 19, -46, 2, 8, '#ffffff');
  px(ctx, 20, -42, 1, 4, pal.glow);
  px(ctx, -16, -16 + bob, 6, 3, pal.accent);
  px(ctx, 10, -16 - bob, 6, 3, pal.glow);

  px(ctx, -42, -78, 6, 2, pal.metal);
  px(ctx, -40, -76, 3, 2, pal.glow);
  px(ctx, -6, -84, 12, 2, pal.accent);
  px(ctx, -4, -82, 8, 2, '#ffe56a');
  px(ctx, 18, -42, 6, 3, pal.metal);
  px(ctx, 20, -40, 3, 2, pal.glow);
  px(ctx, 19, -48, 2, 8, '#ffffff');
  px(ctx, 20, -44, 1, 4, pal.glow);
  px(ctx, -16, -18 + bob, 6, 3, pal.accent);
  px(ctx, 10, -18 - bob, 6, 3, pal.glow);

  px(ctx, -44, -80, 6, 2, pal.metal);
  px(ctx, -42, -78, 3, 2, pal.glow);
  px(ctx, -6, -86, 12, 2, pal.accent);
  px(ctx, -4, -84, 8, 2, '#ffe56a');
  px(ctx, 18, -44, 6, 3, pal.metal);
  px(ctx, 20, -42, 3, 2, pal.glow);
  px(ctx, 19, -50, 2, 8, '#ffffff');
  px(ctx, 20, -46, 1, 4, pal.glow);
  px(ctx, -16, -20 + bob, 6, 3, pal.accent);
  px(ctx, 10, -20 - bob, 6, 3, pal.glow);

  px(ctx, -46, -82, 6, 2, pal.metal);
  px(ctx, -44, -80, 3, 2, pal.glow);
  px(ctx, -6, -88, 12, 2, pal.accent);
  px(ctx, -4, -86, 8, 2, '#ffe56a');
  px(ctx, 18, -46, 6, 3, pal.metal);
  px(ctx, 20, -44, 3, 2, pal.glow);
  px(ctx, 19, -52, 2, 8, '#ffffff');
  px(ctx, 20, -48, 1, 4, pal.glow);
  px(ctx, -16, -22 + bob, 6, 3, pal.accent);
  px(ctx, 10, -22 - bob, 6, 3, pal.glow);
  px(ctx, -48, -84, 6, 2, pal.metal);
  px(ctx, -46, -82, 3, 2, pal.glow);
  px(ctx, -6, -90, 12, 2, pal.accent);
  px(ctx, -4, -88, 8, 2, '#ffe56a');
  px(ctx, 18, -48, 6, 3, pal.metal);
  px(ctx, 20, -46, 3, 2, pal.glow);
  px(ctx, 19, -54, 2, 8, '#ffffff');
  px(ctx, 20, -50, 1, 4, pal.glow);
  px(ctx, -16, -24 + bob, 6, 3, pal.accent);
  px(ctx, 10, -24 - bob, 6, 3, pal.glow);

  px(ctx, -50, -86, 6, 2, pal.metal);
  px(ctx, -48, -84, 3, 2, pal.glow);
  px(ctx, -6, -92, 12, 2, pal.accent);
  px(ctx, -4, -90, 8, 2, '#ffe56a');
  px(ctx, 18, -50, 6, 3, pal.metal);
  px(ctx, 20, -48, 3, 2, pal.glow);
  px(ctx, 19, -56, 2, 8, '#ffffff');
  px(ctx, 20, -52, 1, 4, pal.glow);
  px(ctx, -16, -26 + bob, 6, 3, pal.accent);
  px(ctx, 10, -26 - bob, 6, 3, pal.glow);

  px(ctx, -52, -88, 6, 2, pal.metal);
  px(ctx, -50, -86, 3, 2, pal.glow);
  px(ctx, -6, -94, 12, 2, pal.accent);
  px(ctx, -4, -92, 8, 2, '#ffe56a');
  px(ctx, 18, -52, 6, 3, pal.metal);
  px(ctx, 20, -50, 3, 2, pal.glow);
  px(ctx, 19, -58, 2, 8, '#ffffff');
  px(ctx, 20, -54, 1, 4, pal.glow);
  px(ctx, -16, -28 + bob, 6, 3, pal.accent);
  px(ctx, 10, -28 - bob, 6, 3, pal.glow);

  px(ctx, -54, -90, 6, 2, pal.metal);
  px(ctx, -52, -88, 3, 2, pal.glow);
  px(ctx, -6, -96, 12, 2, pal.accent);
  px(ctx, -4, -94, 8, 2, '#ffe56a');
  px(ctx, 18, -54, 6, 3, pal.metal);
  px(ctx, 20, -52, 3, 2, pal.glow);
  px(ctx, 19, -60, 2, 8, '#ffffff');
  px(ctx, 20, -56, 1, 4, pal.glow);
  px(ctx, -16, -30 + bob, 6, 3, pal.accent);
  px(ctx, 10, -30 - bob, 6, 3, pal.glow);
  px(ctx, -12, -2 + bob, 4, 2, pal.accent);
  px(ctx, 8, -2 - bob, 4, 2, pal.glow);

  px(ctx, -10, -34, 20, 4, pal.accent);
  px(ctx, -4, -33, 8, 2, pal.glow);
  px(ctx, -16, -30, 6, 8, pal.metal);
  px(ctx, 10, -30, 6, 8, pal.metal);
  px(ctx, -14, -28, 3, 4, pal.accent);
  px(ctx, 12, -28, 3, 4, pal.glow);
  px(ctx, 18, -42, 6, 3, pal.metal);
  px(ctx, 20, -40, 3, 2, pal.glow);
  px(ctx, 19, -48, 2, 8, '#ffffff');
  px(ctx, -44, -70, 6, 3, pal.metal);
  px(ctx, -42, -68, 3, 2, pal.glow);
  px(ctx, -6, -82, 12, 2, pal.accent);
  px(ctx, -4, -80, 8, 2, '#ffe56a');
  px(ctx, -16, -18, 6, 3, pal.accent);
  px(ctx, 10, -18, 6, 3, pal.glow);

  px(ctx, -10, -44, 20, 6, pal.metal);
  px(ctx, -6, -42, 12, 3, pal.accent);
  px(ctx, -3, -41, 6, 2, pal.glow);
  px(ctx, -14, -46, 6, 4, pal.secondary);
  px(ctx, 8, -46, 6, 4, pal.secondary);

  px(ctx, -20, -48, 8, 7, pal.metal);
  px(ctx, 12, -48, 8, 7, pal.metal);
  px(ctx, -18, -47, 4, 3, pal.accent);
  px(ctx, 14, -47, 4, 3, pal.glow);
  px(ctx, -19, -46, 2, 2, pal.secondary);
  px(ctx, 15, -46, 2, 2, '#ffe56a');

  px(ctx, -22, -32, 8, 7, pal.metal);
  px(ctx, 14, -32, 8, 7, pal.metal);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.secondary);
  px(ctx, 18, -28, 2, 2, '#ffe56a');

  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -5, -51, 1, 1, '#ffffff');
  px(ctx, 3, -51, 1, 1, '#ffffff');

  px(ctx, 15, -74, 8, 10, '#1a1840');
  px(ctx, 20, -68, 8, 10, '#1a1840');
  px(ctx, 25, -60, 8, 10, '#1a1840');
  px(ctx, 29, -52, 8, 10, '#1a1840');
  px(ctx, 32, -44, 8, 10, '#1a1840');
  px(ctx, 34, -36, 8, 10, '#1a1840');
  px(ctx, 34, -28, 8, 10, '#1a1840');
  px(ctx, 32, -20, 8, 10, '#1a1840');
  px(ctx, 29, -12, 8, 10, '#1a1840');
  px(ctx, 25, -6, 8, 10, '#1a1840');
  px(ctx, 20, 0, 8, 8, '#1a1840');
  px(ctx, 15, 4, 8, 8, '#1a1840');
  px(ctx, 17, -72, 5, 8, pal.metal);
  px(ctx, 22, -66, 5, 8, pal.metal);
  px(ctx, 27, -58, 5, 8, pal.glow);
  px(ctx, 31, -50, 5, 8, pal.metal);
  px(ctx, 34, -42, 5, 8, pal.metal);
  px(ctx, 36, -34, 5, 8, pal.glow);
  px(ctx, 36, -26, 5, 8, pal.metal);
  px(ctx, 34, -18, 5, 8, pal.metal);
  px(ctx, 31, -10, 5, 8, pal.metal);
  px(ctx, 27, -4, 5, 8, pal.metal);
  px(ctx, 22, 2, 5, 6, pal.metal);
  px(ctx, 17, 6, 5, 5, pal.metal);
  px(ctx, 18, -70, 2, 74, '#ffffff');
  px(ctx, 22, -36, 10, 4, pal.accent);
  px(ctx, -40, -60, 14, 36, shade(pal.secondary, -16));
  px(ctx, -38, -56, 10, 28, pal.accent);
  px(ctx, -36, -66, 10, 8, pal.metal);
  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -5, -51, 1, 1, '#ffffff');
  px(ctx, 3, -51, 1, 1, '#ffffff');

  px(ctx, -22, -32, 8, 7, pal.metal);
  px(ctx, 14, -32, 8, 7, pal.metal);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.secondary);
  px(ctx, 18, -28, 2, 2, '#ffe56a');

  px(ctx, -24, -38, 10, 8, pal.metal);
  px(ctx, 14, -38, 10, 8, pal.metal);
  px(ctx, -22, -36, 6, 4, pal.accent);
  px(ctx, 16, -36, 6, 4, pal.glow);
  px(ctx, -20, -34, 3, 2, pal.secondary);
  px(ctx, 18, -34, 3, 2, '#ffe56a');
  px(ctx, -23, -40, 8, 3, pal.secondary);
  px(ctx, 15, -40, 8, 3, pal.secondary);

  px(ctx, -26, -44, 10, 8, pal.metal);
  px(ctx, 16, -44, 10, 8, pal.metal);
  px(ctx, -24, -42, 6, 4, pal.accent);
  px(ctx, 18, -42, 6, 4, pal.glow);
  px(ctx, -22, -41, 3, 2, pal.secondary);
  px(ctx, 20, -41, 3, 2, '#ffe56a');
  px(ctx, -25, -46, 8, 3, pal.secondary);
  px(ctx, 17, -46, 8, 3, pal.secondary);

  px(ctx, -12, -50, 24, 6, pal.metal);
  px(ctx, -10, -48, 20, 3, pal.accent);
  px(ctx, -8, -47, 16, 2, '#ffe56a');
  px(ctx, -14, -52, 8, 4, pal.secondary);
  px(ctx, 6, -52, 8, 4, pal.secondary);
  px(ctx, -4, -49, 8, 2, pal.glow);

  px(ctx, 15, -74, 8, 10, '#1a1840');
  px(ctx, 20, -68, 8, 10, '#1a1840');
  px(ctx, 25, -60, 8, 10, '#1a1840');
  px(ctx, 29, -52, 8, 10, '#1a1840');
  px(ctx, 32, -44, 8, 10, '#1a1840');
  px(ctx, 34, -36, 8, 10, '#1a1840');
  px(ctx, 34, -28, 8, 10, '#1a1840');
  px(ctx, 32, -20, 8, 10, '#1a1840');
  px(ctx, 29, -12, 8, 10, '#1a1840');
  px(ctx, 25, -6, 8, 10, '#1a1840');
  px(ctx, 20, 0, 8, 8, '#1a1840');
  px(ctx, 15, 4, 8, 8, '#1a1840');
  px(ctx, 17, -72, 5, 8, pal.metal);
  px(ctx, 22, -66, 5, 8, pal.metal);
  px(ctx, 27, -58, 5, 8, pal.glow);
  px(ctx, 31, -50, 5, 8, pal.metal);
  px(ctx, 34, -42, 5, 8, pal.metal);
  px(ctx, 36, -34, 5, 8, pal.glow);
  px(ctx, 36, -26, 5, 8, pal.metal);
  px(ctx, 34, -18, 5, 8, pal.metal);
  px(ctx, 31, -10, 5, 8, pal.metal);
  px(ctx, 27, -4, 5, 8, pal.metal);
  px(ctx, 22, 2, 5, 6, pal.metal);
  px(ctx, 17, 6, 5, 5, pal.metal);
  px(ctx, 18, -70, 2, 74, '#ffffff');
  px(ctx, 22, -36, 10, 4, pal.accent);
  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -5, -51, 1, 1, '#ffffff');
  px(ctx, 3, -51, 1, 1, '#ffffff');

  px(ctx, -16, -46, 6, 5, pal.metal);
  px(ctx, 10, -46, 6, 5, pal.metal);
  px(ctx, -14, -44, 3, 3, pal.accent);
  px(ctx, 12, -44, 3, 3, pal.glow);
  px(ctx, -12, -43, 2, 2, pal.secondary);
  px(ctx, 14, -43, 2, 2, '#ffe56a');
  px(ctx, -5, -44, 10, 3, pal.metal);
  px(ctx, -2, -43, 4, 2, pal.accent);

  px(ctx, -18, -50, 6, 5, pal.metal);
  px(ctx, 12, -50, 6, 5, pal.metal);
  px(ctx, -16, -48, 3, 3, pal.accent);
  px(ctx, 14, -48, 3, 3, pal.glow);
  px(ctx, -14, -47, 2, 2, pal.secondary);
  px(ctx, 16, -47, 2, 2, '#ffe56a');

  px(ctx, -20, -56, 6, 5, pal.metal);
  px(ctx, 14, -56, 6, 5, pal.metal);
  px(ctx, -18, -54, 3, 3, pal.accent);
  px(ctx, 16, -54, 3, 3, pal.glow);
  px(ctx, -16, -53, 2, 2, pal.secondary);
  px(ctx, 18, -53, 2, 2, '#ffe56a');

  px(ctx, -16, -60, 6, 4, pal.metal);
  px(ctx, 10, -60, 6, 4, pal.metal);
  px(ctx, -14, -59, 3, 2, pal.accent);
  px(ctx, 12, -59, 3, 2, pal.glow);
  px(ctx, -12, -58, 2, 2, pal.secondary);
  px(ctx, 14, -58, 2, 2, '#ffe56a');


  px(ctx, -24, -62, 7, 8, pal.metal);
  px(ctx, 17, -62, 7, 8, pal.metal);
  px(ctx, -22, -60, 3, 4, pal.accent);
  px(ctx, 19, -60, 3, 4, pal.glow);
  px(ctx, -20, -59, 2, 2, pal.secondary);
  px(ctx, 21, -59, 2, 2, '#ffe56a');

  px(ctx, 15, -74, 8, 10, '#1a1840');
  px(ctx, 20, -68, 8, 10, '#1a1840');
  px(ctx, 25, -60, 8, 10, '#1a1840');
  px(ctx, 29, -52, 8, 10, '#1a1840');
  px(ctx, 32, -44, 8, 10, '#1a1840');
  px(ctx, 34, -36, 8, 10, '#1a1840');
  px(ctx, 34, -28, 8, 10, '#1a1840');
  px(ctx, 32, -20, 8, 10, '#1a1840');
  px(ctx, 29, -12, 8, 10, '#1a1840');
  px(ctx, 25, -6, 8, 10, '#1a1840');
  px(ctx, 20, 0, 8, 8, '#1a1840');
  px(ctx, 15, 4, 8, 8, '#1a1840');
  px(ctx, 17, -72, 5, 8, pal.metal);
  px(ctx, 22, -66, 5, 8, pal.metal);
  px(ctx, 27, -58, 5, 8, pal.glow);
  px(ctx, 31, -50, 5, 8, pal.metal);
  px(ctx, 34, -42, 5, 8, pal.metal);
  px(ctx, 36, -34, 5, 8, pal.glow);
  px(ctx, 36, -26, 5, 8, pal.metal);
  px(ctx, 34, -18, 5, 8, pal.metal);
  px(ctx, 31, -10, 5, 8, pal.metal);
  px(ctx, 27, -4, 5, 8, pal.metal);
  px(ctx, 22, 2, 5, 6, pal.metal);
  px(ctx, 17, 6, 5, 5, pal.metal);
  px(ctx, 18, -70, 2, 74, '#ffffff');
  px(ctx, 22, -36, 10, 4, pal.accent);
  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -5, -51, 1, 1, '#ffffff');
  px(ctx, 3, -51, 1, 1, '#ffffff');

  px(ctx, -5, -46, 10, 4, pal.skin);
  px(ctx, -2, -45, 4, 3, pal.accent);
  px(ctx, -1, -44, 2, 2, pal.glow);

  px(ctx, -5, -40, 10, 3, pal.skin);
  px(ctx, -3, -39, 6, 2, pal.accent);
  px(ctx, -1, -38, 2, 1, pal.glow);

  px(ctx, -5, -34, 10, 3, pal.skin);
  px(ctx, -3, -33, 6, 2, pal.accent);
  px(ctx, -1, -32, 2, 1, pal.glow);

  px(ctx, -5, -28, 10, 3, pal.skin);
  px(ctx, -3, -27, 6, 2, pal.accent);
  px(ctx, -1, -26, 2, 1, pal.glow);

  px(ctx, -14, -24, 10, 4, pal.metal);
  px(ctx, 4, -24, 10, 4, pal.metal);
  px(ctx, -12, -23, 6, 2, pal.accent);
  px(ctx, 6, -23, 6, 2, pal.glow);
  px(ctx, -4, -22, 8, 2, '#ffe56a');

  px(ctx, -5, -20, 10, 5, pal.metal);
  px(ctx, -3, -19, 6, 3, pal.accent);
  px(ctx, -1, -18, 2, 2, '#ffe56a');

  px(ctx, -14, -16, 10, 4, pal.metal);
  px(ctx, 4, -16, 10, 4, pal.metal);
  px(ctx, -12, -15, 6, 2, pal.accent);
  px(ctx, 6, -15, 6, 2, pal.glow);
  px(ctx, -4, -14, 8, 2, '#ffe56a');

  px(ctx, -12, -12, 8, 4, pal.metal);
  px(ctx, 4, -12, 8, 4, pal.metal);
  px(ctx, -10, -11, 5, 2, pal.accent);
  px(ctx, 6, -11, 5, 2, pal.glow);
  px(ctx, -3, -10, 6, 2, '#ffe56a');

  px(ctx, -10, -8, 7, 3, pal.metal);
  px(ctx, 4, -8, 7, 3, pal.metal);
  px(ctx, -8, -7, 4, 2, pal.accent);
  px(ctx, 6, -7, 4, 2, pal.glow);
  px(ctx, -2, -6, 4, 2, '#ffe56a');

  px(ctx, -8, -4, 6, 3, pal.metal);
  px(ctx, 4, -4, 6, 3, pal.metal);
  px(ctx, -6, -3, 3, 2, pal.accent);
  px(ctx, 6, -3, 3, 2, pal.glow);
  px(ctx, -2, -2, 4, 2, '#ffe56a');

  px(ctx, -8, 0, 6, 2, pal.metal);
  px(ctx, 4, 0, 6, 2, pal.metal);
  px(ctx, -6, 1, 3, 2, pal.accent);
  px(ctx, 6, 1, 3, 2, pal.glow);
  px(ctx, -2, 1, 4, 2, '#ffe56a');

  px(ctx, -7, 3, 5, 2, pal.metal);
  px(ctx, 3, 3, 5, 2, pal.metal);
  px(ctx, -5, 4, 3, 1, pal.accent);
  px(ctx, 5, 4, 3, 1, pal.glow);
  px(ctx, -2, 4, 4, 1, '#ffe56a');



  px(ctx, -6, 5, 5, 2, pal.metal);
  px(ctx, 3, 5, 5, 2, pal.metal);
  px(ctx, -5, 6, 3, 1, pal.accent);
  px(ctx, 5, 6, 3, 1, pal.glow);
  px(ctx, -2, 6, 4, 1, '#ffe56a');

  px(ctx, -18, -10, 10, 6, pal.metal);
  px(ctx, 8, -10, 10, 6, pal.metal);
  px(ctx, -16, -8, 6, 3, pal.accent);
  px(ctx, 10, -8, 6, 3, pal.glow);
  px(ctx, -14, -6, 4, 2, '#ffe56a');
  px(ctx, 12, -6, 4, 2, '#ffe56a');

  px(ctx, 15, -74, 8, 10, '#1a1840');
  px(ctx, 20, -68, 8, 10, '#1a1840');
  px(ctx, 25, -60, 8, 10, '#1a1840');
  px(ctx, 29, -52, 8, 10, '#1a1840');
  px(ctx, 32, -44, 8, 10, '#1a1840');
  px(ctx, 34, -36, 8, 10, '#1a1840');
  px(ctx, 34, -28, 8, 10, '#1a1840');
  px(ctx, 32, -20, 8, 10, '#1a1840');
  px(ctx, 29, -12, 8, 10, '#1a1840');
  px(ctx, 25, -6, 8, 10, '#1a1840');
  px(ctx, 20, 0, 8, 8, '#1a1840');
  px(ctx, 15, 4, 8, 8, '#1a1840');
  px(ctx, 17, -72, 5, 8, pal.metal);
  px(ctx, 22, -66, 5, 8, pal.metal);
  px(ctx, 27, -58, 5, 8, pal.glow);
  px(ctx, 31, -50, 5, 8, pal.metal);
  px(ctx, 34, -42, 5, 8, pal.metal);
  px(ctx, 36, -34, 5, 8, pal.glow);
  px(ctx, 36, -26, 5, 8, pal.metal);
  px(ctx, 34, -18, 5, 8, pal.metal);
  px(ctx, 31, -10, 5, 8, pal.metal);
  px(ctx, 27, -4, 5, 8, pal.metal);
  px(ctx, 22, 2, 5, 6, pal.metal);
  px(ctx, 17, 6, 5, 5, pal.metal);
  px(ctx, 18, -70, 2, 74, '#ffffff');
  px(ctx, 16, -76, 6, 8, '#1a1840');
  px(ctx, 21, -68, 6, 8, '#1a1840');
  px(ctx, 25, -60, 6, 8, '#1a1840');
  px(ctx, 28, -52, 6, 8, '#1a1840');
  px(ctx, 30, -44, 6, 8, '#1a1840');
  px(ctx, 31, -36, 6, 8, '#1a1840');
  px(ctx, 31, -28, 6, 8, '#1a1840');
  px(ctx, 30, -20, 6, 8, '#1a1840');
  px(ctx, 28, -12, 6, 8, '#1a1840');
  px(ctx, 25, -4, 6, 8, '#1a1840');
  px(ctx, 21, 2, 6, 6, '#1a1840');
  px(ctx, 18, -74, 4, 6, pal.metal);
  px(ctx, 23, -66, 4, 6, pal.metal);
  px(ctx, 27, -58, 4, 6, pal.glow);
  px(ctx, 30, -50, 4, 6, pal.metal);
  px(ctx, 32, -42, 4, 6, pal.metal);
  px(ctx, 33, -34, 4, 6, pal.glow);
  px(ctx, 33, -26, 4, 6, pal.metal);
  px(ctx, 32, -18, 4, 6, pal.metal);
  px(ctx, 30, -10, 4, 6, pal.metal);
  px(ctx, 27, -2, 4, 6, pal.metal);
  px(ctx, 23, 4, 4, 5, pal.metal);
  px(ctx, 19, -72, 2, 76, '#ffffff');
  px(ctx, -10, -56, 20, 14, pal.skin);
  px(ctx, -7, -52, 5, 5, '#1a1420');
  px(ctx, 2, -52, 5, 5, '#1a1420');
  px(ctx, -6, -51, 2, 2, '#ffffff');
  px(ctx, 3, -51, 2, 2, '#ffffff');

  px(ctx, 16, -78, 6, 8, '#1a1840');
  px(ctx, 19, -72, 6, 8, '#1a1840');
  px(ctx, 22, -66, 6, 8, '#1a1840');
  px(ctx, 25, -60, 6, 8, '#1a1840');
  px(ctx, 28, -54, 6, 8, '#1a1840');
  px(ctx, 30, -48, 6, 8, '#1a1840');
  px(ctx, 32, -42, 6, 8, '#1a1840');
  px(ctx, 33, -36, 6, 8, '#1a1840');
  px(ctx, 33, -30, 6, 8, '#1a1840');
  px(ctx, 33, -24, 6, 8, '#1a1840');
  px(ctx, 32, -18, 6, 8, '#1a1840');
  px(ctx, 30, -12, 6, 8, '#1a1840');
  px(ctx, 28, -6, 6, 8, '#1a1840');
  px(ctx, 25, 0, 6, 6, '#1a1840');
  px(ctx, 22, 4, 6, 5, '#1a1840');
  px(ctx, 18, -76, 4, 6, pal.metal);
  px(ctx, 21, -70, 4, 6, pal.metal);
  px(ctx, 24, -64, 4, 6, pal.glow);
  px(ctx, 27, -58, 4, 6, pal.metal);
  px(ctx, 30, -52, 4, 6, pal.metal);
  px(ctx, 32, -46, 4, 6, pal.glow);
  px(ctx, 34, -40, 4, 6, pal.metal);
  px(ctx, 35, -34, 4, 6, pal.metal);
  px(ctx, 35, -28, 4, 6, pal.glow);
  px(ctx, 35, -22, 4, 6, pal.metal);
  px(ctx, 34, -16, 4, 6, pal.metal);
  px(ctx, 32, -10, 4, 6, pal.metal);
  px(ctx, 30, -4, 4, 6, pal.metal);
  px(ctx, 27, 1, 4, 5, pal.metal);
  px(ctx, 24, 5, 4, 4, pal.metal);
  px(ctx, 20, -74, 2, 80, '#ffffff');
  px(ctx, -10, -56, 20, 14, pal.skin);
  px(ctx, -7, -52, 5, 5, '#1a1420');
  px(ctx, 2, -52, 5, 5, '#1a1420');
  px(ctx, -6, -51, 2, 2, '#ffffff');
  px(ctx, 3, -51, 2, 2, '#ffffff');

  px(ctx, 15, -76, 8, 10, '#1a1840');
  px(ctx, 20, -68, 8, 10, '#1a1840');
  px(ctx, 25, -58, 8, 10, '#1a1840');
  px(ctx, 30, -46, 8, 10, '#1a1840');
  px(ctx, 33, -34, 8, 10, '#1a1840');
  px(ctx, 33, -22, 8, 10, '#1a1840');
  px(ctx, 30, -10, 8, 10, '#1a1840');
  px(ctx, 25, 0, 8, 8, '#1a1840');
  px(ctx, 20, 8, 8, 6, '#1a1840');
  px(ctx, 17, -74, 5, 8, pal.metal);
  px(ctx, 22, -66, 5, 8, pal.metal);
  px(ctx, 27, -56, 5, 8, pal.glow);
  px(ctx, 32, -44, 5, 8, pal.metal);
  px(ctx, 35, -32, 5, 8, pal.metal);
  px(ctx, 35, -20, 5, 8, pal.glow);
  px(ctx, 32, -8, 5, 8, pal.metal);
  px(ctx, 27, 2, 5, 6, pal.metal);
  px(ctx, 22, 10, 5, 5, pal.metal);
  px(ctx, 19, -72, 2, 80, '#ffffff');
  px(ctx, -10, -56, 20, 14, pal.skin);
  px(ctx, -7, -52, 5, 5, '#1a1420');
  px(ctx, 2, -52, 5, 5, '#1a1420');
  px(ctx, -6, -51, 2, 2, '#ffffff');
  px(ctx, 3, -51, 2, 2, '#ffffff');

}

function drawShadowRogue(ctx, pal, bob, slash, t) {
  const scarf = Math.sin(t * 8) * 2.2;
  cape(ctx, pal, t * 1.25, -18, -38, 8, 22);
  px(ctx, -16, -16, 6, 10, shade(pal.cape, 24));
  px(ctx, 6, -40, 12, 5, pal.cape);
  px(ctx, 14, -38, 6, 3, shade(pal.cape, 28));
  legs(ctx, { ...pal, secondary: shade(pal.primary, -6) }, bob, false, 19);
  px(ctx, -12, -22, 9, 7, pal.metal);
  px(ctx, 3, -22, 9, 7, pal.metal);
  px(ctx, -12, -8 + bob, 10, 5, shade(pal.primary, 18));
  px(ctx, 2, -8 - bob, 10, 5, shade(pal.primary, 18));
  torso(ctx, pal, -42, 20, 26);
  px(ctx, -10, -38, 20, 4, pal.accent);
  px(ctx, -9, -34, 18, 8, shade(pal.primary, 28));
  px(ctx, -8, -32, 16, 3, pal.glow);
  px(ctx, -16, -28, 6, 6, pal.secondary);
  px(ctx, 10, -28, 6, 6, pal.secondary);
  px(ctx, -14, -26, 3, 3, pal.glow);
  px(ctx, 12, -26, 3, 3, pal.accent);
  arms(ctx, pal, -40, slash ? 7 : 0);
  px(ctx, -18, -40, 7, 14, shade(pal.primary, 28));
  px(ctx, -18, -26, 7, 5, pal.skin);
  px(ctx, 11, -40, 7, 14, shade(pal.primary, 28));
  face(ctx, pal, -56);
  px(ctx, -18, -74, 36, 24, pal.secondary);
  px(ctx, -14, -62, 28, 12, pal.primary);
  px(ctx, -10, -40, 20, 8, shade(pal.primary, 28));
  px(ctx, -8, -38, 16, 4, pal.glow);
  px(ctx, -19, -76, 38, 5, pal.glow);
  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.secondary);
  px(ctx, 18, -28, 2, 2, pal.metal);

  px(ctx, -11, -53, 8, 5, '#f4f0ff');
  px(ctx, 3, -53, 8, 5, '#f4f0ff');
  px(ctx, -9, -52, 3, 3, '#1a1420');
  px(ctx, 6, -52, 3, 3, '#1a1420');
  px(ctx, -8, -51, 1, 1, '#ffffff');
  px(ctx, 7, -51, 1, 1, '#ffffff');
  px(ctx, -10, -44, 20, 3, pal.accent);
  px(ctx, -16, -40, 8, 6, pal.secondary);
  px(ctx, 8, -40, 8, 6, pal.secondary);
  px(ctx, -12, -48, 24, 6, shade(pal.secondary, 18));
  px(ctx, -8, -34, 16, 3, pal.glow);
  if (slash) {
    px(ctx, 12, -36, 7, 6, pal.skin);
    px(ctx, 18, -44, 28, 5, '#f4f7ff');
    px(ctx, 16, -26, 28, 5, pal.glow);
    px(ctx, 44, -50, 6, 14, pal.accent);
    px(ctx, 42, -30, 6, 14, pal.accent);
    px(ctx, 48, -48, 4, 5, '#ffffff');
    px(ctx, 46, -28, 4, 5, '#ffffff');
  } else {
    px(ctx, -22, -32, 8, 7, pal.skin);
    px(ctx, 14, -32, 8, 7, pal.skin);
    px(ctx, -25, -34, 4, 16, '#f4f7ff');
    px(ctx, -24, -38, 3, 4, pal.glow);
    px(ctx, -23, -42, 2, 4, '#ffffff');
    px(ctx, -23, -46, 1, 4, '#ffffff');
    px(ctx, -27, -18, 8, 3, pal.accent);
    px(ctx, -24, -32, 2, 12, '#ffffff');
    px(ctx, 17, -34, 4, 16, '#e8eefc');
    px(ctx, 18, -38, 3, 4, pal.glow);
    px(ctx, 19, -42, 2, 4, '#ffffff');
    px(ctx, 19, -46, 1, 4, '#ffffff');
    px(ctx, 15, -18, 8, 3, pal.accent);
    px(ctx, 18, -32, 2, 12, '#ffffff');
  }
  px(ctx, 10, -36, 8, 3, shade(pal.cape, 18));
  px(ctx, -14, -48, 28, 3, pal.glow);
  px(ctx, -16, -78, 32, 10, pal.secondary);
  px(ctx, -12, -84, 24, 8, pal.primary);
  px(ctx, -6, -88, 12, 5, pal.secondary);
  px(ctx, -10, -58, 20, 12, pal.skin);
  px(ctx, -7, -54, 4, 4, '#1a1420');
  px(ctx, 3, -54, 4, 4, '#1a1420');
  px(ctx, -6, -53, 1, 1, '#ffffff');
  px(ctx, 4, -53, 1, 1, '#ffffff');
  px(ctx, -4, -48, 8, 2, pal.accent);
  px(ctx, -20, -44, 8, 16, pal.primary);
  px(ctx, 12, -44, 8, 16, pal.primary);
  px(ctx, -16, -24, 6, 7, pal.secondary);
  px(ctx, 10, -24, 6, 7, pal.secondary);
  px(ctx, -14, -22, 3, 3, pal.glow);
  px(ctx, 12, -22, 3, 3, pal.accent);
  px(ctx, -12, -70, 24, 4, pal.glow);
  px(ctx, -8, -46, 16, 2, pal.accent);
  px(ctx, -4, -92, 8, 6, pal.secondary);
  px(ctx, -2, -96, 4, 5, pal.primary);
  px(ctx, -26, -28, 8, 4, pal.accent);
  px(ctx, 16, -28, 8, 4, pal.accent);
  px(ctx, 12, -36, 6, 3, pal.glow);
  px(ctx, -18, -30, 4, 4, pal.glow);
  px(ctx, 14, -30, 4, 4, pal.accent);
  px(ctx, -6, -26, 12, 3, pal.accent);
  px(ctx, -2, -25, 4, 2, pal.glow);
  px(ctx, -8, -90, 16, 4, pal.secondary);
  px(ctx, -4, -94, 8, 4, pal.primary);
  px(ctx, -20, -36, 6, 8, pal.secondary);
  px(ctx, 14, -36, 6, 8, pal.secondary);
  px(ctx, -18, -34, 3, 3, pal.glow);
  px(ctx, 16, -34, 3, 3, pal.accent);
  px(ctx, -10, -50, 20, 4, pal.secondary);
  px(ctx, -8, -48, 16, 2, pal.glow);
  px(ctx, -6, -24, 12, 3, pal.accent);
  px(ctx, -2, -23, 4, 2, pal.glow);
  px(ctx, -28, -34, 6, 4, pal.metal);
  px(ctx, 18, -34, 6, 4, pal.metal);
  px(ctx, -26, -66, 4, 6, '#ffffff');
  px(ctx, 20, -68, 4, 6, pal.glow);
  px(ctx, -6, -26, 12, 4, pal.accent);
  px(ctx, -2, -25, 4, 2, pal.glow);
  px(ctx, -18, -28, 6, 6, pal.secondary);
  px(ctx, 12, -28, 6, 6, pal.secondary);
  px(ctx, 8, -38, 8, 3, pal.cape);
  px(ctx, -16, -72, 32, 6, pal.secondary);
  px(ctx, -12, -70, 24, 3, pal.primary);
  px(ctx, -10, -46, 20, 5, shade(pal.secondary, 12));
  px(ctx, -8, -44, 16, 3, pal.glow);
  px(ctx, -24, -36, 6, 8, pal.metal);
  px(ctx, 18, -36, 6, 8, pal.metal);
  px(ctx, -22, -34, 3, 3, pal.glow);
  px(ctx, 20, -34, 3, 3, pal.accent);
  px(ctx, -8, -80, 16, 4, pal.secondary);
  px(ctx, -4, -84, 8, 4, pal.primary);
  px(ctx, -14, -22, 6, 4, pal.glow);
  px(ctx, 8, -22, 6, 4, pal.accent);
  px(ctx, -20, -68, 8, 16, pal.secondary);
  px(ctx, 12, -68, 8, 16, pal.secondary);
  px(ctx, -18, -52, 6, 12, pal.primary);
  px(ctx, 12, -52, 6, 12, pal.primary);
  px(ctx, -10, -28, 20, 4, pal.accent);
  px(ctx, -3, -27, 6, 3, pal.glow);
  px(ctx, -28, -34, 8, 3, pal.metal);
  px(ctx, 18, -34, 8, 3, pal.metal);
  px(ctx, -26, -36, 4, 6, pal.glow);
  px(ctx, 22, -36, 4, 6, pal.accent);
  px(ctx, -16, -40, 6, 10, pal.primary);
  px(ctx, 10, -40, 6, 10, pal.primary);
  px(ctx, -24, -34, 8, 5, pal.secondary);
  px(ctx, 16, -34, 8, 5, pal.secondary);
  px(ctx, -22, -32, 4, 3, pal.glow);
  px(ctx, 18, -32, 4, 3, pal.accent);
  px(ctx, -14, -14 + bob, 8, 3, pal.secondary);
  px(ctx, 6, -14 - bob, 8, 3, pal.secondary);
  px(ctx, -28, -32, 8, 3, pal.metal);
  px(ctx, 18, -32, 8, 3, pal.metal);
  px(ctx, -8, -22, 4, 10, pal.metal);
  px(ctx, -6, -20, 2, 6, pal.glow);
  px(ctx, -20, -70, 8, 14, pal.secondary);
  px(ctx, 12, -70, 8, 14, pal.secondary);
  px(ctx, -18, -68, 4, 8, pal.primary);
  px(ctx, 14, -68, 4, 8, pal.primary);
  px(ctx, 10, -42, 6, 6, pal.cape);
  px(ctx, 12, -40, 3, 3, pal.accent);
  px(ctx, -14, -6 + bob, 12, 2, shade(pal.primary, -18));
  px(ctx, 2, -6 - bob, 12, 2, shade(pal.primary, -18));
  px(ctx, -8, -22, 4, 12, pal.metal);
  px(ctx, -6, -18, 2, 8, pal.glow);
  px(ctx, -18, -76, 6, 8, pal.secondary);
  px(ctx, 12, -76, 6, 8, pal.secondary);
  px(ctx, -20, -74, 6, 10, pal.secondary);
  px(ctx, 14, -74, 6, 10, pal.secondary);
  px(ctx, -18, -72, 3, 6, pal.primary);
  px(ctx, 16, -72, 3, 6, pal.primary);
  px(ctx, -26, -66, 4, 5, pal.metal);
  px(ctx, 20, -68, 4, 5, pal.metal);
  px(ctx, -24, -64, 2, 3, pal.glow);
  px(ctx, 22, -66, 2, 3, pal.accent);
  px(ctx, 12, -34, 6, 3, pal.cape);
  px(ctx, -14, -18 + bob, 6, 3, pal.secondary);
  px(ctx, 8, -18 - bob, 6, 3, pal.secondary);
  px(ctx, -22, -76, 6, 10, pal.secondary);
  px(ctx, 16, -76, 6, 10, pal.secondary);
  px(ctx, -20, -74, 3, 6, pal.primary);
  px(ctx, 18, -74, 3, 6, pal.primary);
  px(ctx, -28, -64, 4, 5, pal.metal);
  px(ctx, 22, -66, 4, 5, pal.metal);
  px(ctx, -26, -62, 2, 3, pal.glow);
  px(ctx, 24, -64, 2, 3, pal.accent);
  px(ctx, -8, -20, 16, 3, pal.accent);
  px(ctx, -4, -18, 8, 2, pal.glow);
  px(ctx, -22, -78, 6, 8, pal.secondary);
  px(ctx, 16, -78, 6, 8, pal.secondary);
  px(ctx, -20, -76, 3, 5, pal.primary);
  px(ctx, 18, -76, 3, 5, pal.primary);
  px(ctx, -10, -36, 20, 6, shade(pal.primary, 30));
  px(ctx, -8, -34, 16, 3, pal.glow);
  px(ctx, -28, -62, 3, 10, '#ffffff');
  px(ctx, 22, -64, 3, 10, pal.glow);
  px(ctx, -24, -80, 6, 8, pal.secondary);
  px(ctx, 18, -80, 6, 8, pal.secondary);
  px(ctx, -22, -78, 3, 5, pal.primary);
  px(ctx, 20, -78, 3, 5, pal.primary);
  px(ctx, -8, -90, 16, 4, pal.secondary);
  px(ctx, -4, -92, 8, 3, pal.primary);
  px(ctx, -26, -64, 3, 8, '#ffffff');
  px(ctx, 22, -66, 3, 8, pal.glow);
  px(ctx, -10, -22, 20, 3, pal.accent);
  px(ctx, -6, -20, 12, 2, pal.glow);
  px(ctx, -8, -94, 16, 3, pal.secondary);
  px(ctx, -4, -96, 8, 3, pal.primary);
  px(ctx, -10, -24, 20, 3, pal.accent);
  px(ctx, -6, -22, 12, 2, pal.glow);
  px(ctx, -26, -62, 3, 8, '#ffffff');
  px(ctx, 22, -64, 3, 8, pal.glow);
  px(ctx, -14, -16 + bob, 6, 3, pal.secondary);
  px(ctx, 8, -16 - bob, 6, 3, pal.secondary);
  px(ctx, -16, -70, 32, 3, shade(pal.secondary, 18));
  px(ctx, -12, -68, 24, 2, pal.primary);
  px(ctx, -28, -36, 4, 4, pal.glow);
  px(ctx, 24, -38, 4, 4, pal.accent);
  px(ctx, -26, -60, 3, 6, '#ffffff');
  px(ctx, 22, -62, 3, 6, pal.glow);

  px(ctx, -18, -72, 36, 3, shade(pal.secondary, 18));
  px(ctx, -14, -70, 28, 2, pal.primary);
  px(ctx, -30, -38, 4, 4, pal.glow);
  px(ctx, 26, -40, 4, 4, pal.accent);
  px(ctx, -28, -58, 3, 6, '#ffffff');
  px(ctx, 24, -60, 3, 6, pal.glow);
  px(ctx, -16, -18 + bob, 6, 3, pal.secondary);
  px(ctx, 10, -18 - bob, 6, 3, pal.secondary);

  px(ctx, -20, -74, 40, 3, shade(pal.secondary, 18));
  px(ctx, -16, -72, 32, 2, pal.primary);
  px(ctx, -32, -40, 4, 4, pal.glow);
  px(ctx, 28, -42, 4, 4, pal.accent);
  px(ctx, -30, -56, 3, 6, '#ffffff');
  px(ctx, 26, -58, 3, 6, pal.glow);
  px(ctx, -16, -20 + bob, 6, 3, pal.secondary);
  px(ctx, 10, -20 - bob, 6, 3, pal.secondary);

  px(ctx, -8, -78, 16, 2, pal.glow);
  px(ctx, -4, -76, 8, 2, '#ffffff');
  px(ctx, -28, -48, 3, 10, pal.metal);
  px(ctx, -26, -44, 2, 6, pal.glow);
  px(ctx, 24, -50, 3, 10, pal.metal);
  px(ctx, 26, -46, 2, 6, pal.accent);
  px(ctx, 10, -38, 6, 4, pal.accent);
  px(ctx, 12, -36, 3, 2, pal.glow);
  px(ctx, -16, -14 + bob, 6, 3, pal.metal);
  px(ctx, 10, -14 - bob, 6, 3, pal.metal);
  px(ctx, -14, -12 + bob, 3, 2, pal.glow);
  px(ctx, 12, -12 - bob, 3, 2, pal.accent);

  px(ctx, -8, -80, 16, 2, pal.glow);
  px(ctx, -4, -78, 8, 2, '#ffffff');
  px(ctx, -28, -50, 3, 10, pal.metal);
  px(ctx, -26, -46, 2, 6, pal.glow);
  px(ctx, 24, -52, 3, 10, pal.metal);
  px(ctx, 26, -48, 2, 6, pal.accent);
  px(ctx, 10, -40, 6, 4, pal.accent);
  px(ctx, 12, -38, 3, 2, pal.glow);
  px(ctx, -16, -16 + bob, 6, 3, pal.metal);
  px(ctx, 10, -16 - bob, 6, 3, pal.metal);
  px(ctx, -14, -14 + bob, 3, 2, pal.glow);
  px(ctx, 12, -14 - bob, 3, 2, pal.accent);

  px(ctx, -20, -70, 10, 3, shade(pal.secondary, 22));
  px(ctx, 10, -70, 10, 3, shade(pal.secondary, 22));
  px(ctx, -30, -54, 3, 8, pal.metal);
  px(ctx, -28, -50, 2, 4, '#ffffff');
  px(ctx, 26, -56, 3, 8, pal.metal);
  px(ctx, 28, -52, 2, 4, pal.glow);
  px(ctx, -14, -10 + bob, 6, 3, pal.metal);
  px(ctx, 8, -10 - bob, 6, 3, pal.metal);

  px(ctx, -8, -82, 16, 2, pal.glow);
  px(ctx, -4, -80, 8, 2, '#ffffff');
  px(ctx, -22, -72, 8, 3, shade(pal.secondary, 24));
  px(ctx, 14, -72, 8, 3, shade(pal.secondary, 24));
  px(ctx, -32, -56, 3, 8, pal.metal);
  px(ctx, -30, -52, 2, 4, '#ffffff');
  px(ctx, 28, -58, 3, 8, pal.metal);
  px(ctx, 30, -54, 2, 4, pal.glow);
  px(ctx, 8, -42, 6, 4, pal.accent);
  px(ctx, 10, -40, 3, 2, pal.glow);
  px(ctx, -16, -12 + bob, 6, 3, pal.metal);
  px(ctx, 10, -12 - bob, 6, 3, pal.metal);

  px(ctx, -8, -84, 16, 2, pal.glow);
  px(ctx, -4, -82, 8, 2, '#ffffff');
  px(ctx, -22, -74, 8, 3, shade(pal.secondary, 24));
  px(ctx, 14, -74, 8, 3, shade(pal.secondary, 24));
  px(ctx, -32, -58, 3, 8, pal.metal);
  px(ctx, -30, -54, 2, 4, '#ffffff');
  px(ctx, 28, -60, 3, 8, pal.metal);
  px(ctx, 30, -56, 2, 4, pal.glow);
  px(ctx, 8, -44, 6, 4, pal.accent);
  px(ctx, 10, -42, 3, 2, pal.glow);
  px(ctx, -16, -14 + bob, 6, 3, pal.metal);
  px(ctx, 10, -14 - bob, 6, 3, pal.metal);

  px(ctx, -8, -86, 16, 2, pal.glow);
  px(ctx, -4, -84, 8, 2, '#ffffff');
  px(ctx, -22, -76, 8, 3, shade(pal.secondary, 24));
  px(ctx, 14, -76, 8, 3, shade(pal.secondary, 24));
  px(ctx, -32, -60, 3, 8, pal.metal);
  px(ctx, -30, -56, 2, 4, '#ffffff');
  px(ctx, 28, -62, 3, 8, pal.metal);
  px(ctx, 30, -58, 2, 4, pal.glow);
  px(ctx, 8, -46, 6, 4, pal.accent);
  px(ctx, 10, -44, 3, 2, pal.glow);
  px(ctx, -16, -16 + bob, 6, 3, pal.metal);
  px(ctx, 10, -16 - bob, 6, 3, pal.metal);

  px(ctx, -8, -88, 16, 2, pal.glow);
  px(ctx, -4, -86, 8, 2, '#ffffff');
  px(ctx, -22, -78, 8, 3, shade(pal.secondary, 24));
  px(ctx, 14, -78, 8, 3, shade(pal.secondary, 24));
  px(ctx, -32, -62, 3, 8, pal.metal);
  px(ctx, -30, -58, 2, 4, '#ffffff');
  px(ctx, 28, -64, 3, 8, pal.metal);
  px(ctx, 30, -60, 2, 4, pal.glow);
  px(ctx, 8, -48, 6, 4, pal.accent);
  px(ctx, 10, -46, 3, 2, pal.glow);
  px(ctx, -16, -18 + bob, 6, 3, pal.metal);
  px(ctx, 10, -18 - bob, 6, 3, pal.metal);

  px(ctx, -8, -90, 16, 2, pal.glow);
  px(ctx, -4, -88, 8, 2, '#ffffff');
  px(ctx, -22, -80, 8, 3, shade(pal.secondary, 24));
  px(ctx, 14, -80, 8, 3, shade(pal.secondary, 24));
  px(ctx, -32, -64, 3, 8, pal.metal);
  px(ctx, -30, -60, 2, 4, '#ffffff');
  px(ctx, 28, -66, 3, 8, pal.metal);
  px(ctx, 30, -62, 2, 4, pal.glow);
  px(ctx, 8, -50, 6, 4, pal.accent);
  px(ctx, 10, -48, 3, 2, pal.glow);
  px(ctx, -16, -20 + bob, 6, 3, pal.metal);
  px(ctx, 10, -20 - bob, 6, 3, pal.metal);
  px(ctx, -8, -92, 16, 2, pal.glow);
  px(ctx, -4, -90, 8, 2, '#ffffff');
  px(ctx, -22, -82, 8, 3, shade(pal.secondary, 24));
  px(ctx, 14, -82, 8, 3, shade(pal.secondary, 24));
  px(ctx, -32, -66, 3, 8, pal.metal);
  px(ctx, -30, -62, 2, 4, '#ffffff');
  px(ctx, 28, -68, 3, 8, pal.metal);
  px(ctx, 30, -64, 2, 4, pal.glow);
  px(ctx, 8, -52, 6, 4, pal.accent);
  px(ctx, 10, -50, 3, 2, pal.glow);
  px(ctx, -16, -22 + bob, 6, 3, pal.metal);
  px(ctx, 10, -22 - bob, 6, 3, pal.metal);

  px(ctx, -8, -94, 16, 2, pal.glow);
  px(ctx, -4, -92, 8, 2, '#ffffff');
  px(ctx, -22, -84, 8, 3, shade(pal.secondary, 24));
  px(ctx, 14, -84, 8, 3, shade(pal.secondary, 24));
  px(ctx, -32, -68, 3, 8, pal.metal);
  px(ctx, -30, -64, 2, 4, '#ffffff');
  px(ctx, 28, -70, 3, 8, pal.metal);
  px(ctx, 30, -66, 2, 4, pal.glow);
  px(ctx, 8, -54, 6, 4, pal.accent);
  px(ctx, 10, -52, 3, 2, pal.glow);
  px(ctx, -16, -24 + bob, 6, 3, pal.metal);
  px(ctx, 10, -24 - bob, 6, 3, pal.metal);

  px(ctx, -8, -96, 16, 2, pal.glow);
  px(ctx, -4, -94, 8, 2, '#ffffff');
  px(ctx, -22, -86, 8, 3, shade(pal.secondary, 24));
  px(ctx, 14, -86, 8, 3, shade(pal.secondary, 24));
  px(ctx, -32, -70, 3, 8, pal.metal);
  px(ctx, -30, -66, 2, 4, '#ffffff');
  px(ctx, 28, -72, 3, 8, pal.metal);
  px(ctx, 30, -68, 2, 4, pal.glow);
  px(ctx, 8, -56, 6, 4, pal.accent);
  px(ctx, 10, -54, 3, 2, pal.glow);
  px(ctx, -16, -26 + bob, 6, 3, pal.metal);
  px(ctx, 10, -26 - bob, 6, 3, pal.metal);

  px(ctx, -8, -98, 16, 2, pal.glow);
  px(ctx, -4, -96, 8, 2, '#ffffff');
  px(ctx, -22, -88, 8, 3, shade(pal.secondary, 24));
  px(ctx, 14, -88, 8, 3, shade(pal.secondary, 24));
  px(ctx, -32, -72, 3, 8, pal.metal);
  px(ctx, -30, -68, 2, 4, '#ffffff');
  px(ctx, 28, -74, 3, 8, pal.metal);
  px(ctx, 30, -70, 2, 4, pal.glow);
  px(ctx, 8, -58, 6, 4, pal.accent);
  px(ctx, 10, -56, 3, 2, pal.glow);
  px(ctx, -16, -28 + bob, 6, 3, pal.metal);
  px(ctx, 10, -28 - bob, 6, 3, pal.metal);
  px(ctx, -12, -2 + bob, 4, 2, pal.metal);
  px(ctx, 8, -2 - bob, 4, 2, pal.glow);

  px(ctx, -10, -34, 20, 4, pal.accent);
  px(ctx, -4, -33, 8, 2, pal.glow);
  px(ctx, -16, -30, 6, 8, pal.metal);
  px(ctx, 10, -30, 6, 8, pal.metal);
  px(ctx, -14, -28, 3, 4, pal.glow);
  px(ctx, 12, -28, 3, 4, pal.accent);
  px(ctx, -6, -28, 12, 3, pal.accent);
  px(ctx, -3, -27, 6, 2, pal.glow);
  px(ctx, -32, -60, 3, 8, pal.metal);
  px(ctx, -30, -56, 2, 4, '#ffffff');
  px(ctx, 28, -62, 3, 8, pal.metal);
  px(ctx, 30, -58, 2, 4, pal.glow);
  px(ctx, 8, -46, 6, 4, pal.accent);
  px(ctx, 10, -44, 3, 2, pal.glow);
  px(ctx, -16, -18, 6, 3, pal.metal);
  px(ctx, 10, -18, 6, 3, pal.metal);

  px(ctx, -10, -42, 20, 5, pal.primary);
  px(ctx, -6, -40, 12, 3, pal.accent);
  px(ctx, -3, -39, 6, 2, pal.glow);
  px(ctx, -14, -44, 6, 4, pal.secondary);
  px(ctx, 8, -44, 6, 4, pal.secondary);

  px(ctx, -20, -46, 8, 7, pal.primary);
  px(ctx, 12, -46, 8, 7, pal.primary);
  px(ctx, -18, -45, 4, 3, pal.accent);
  px(ctx, 14, -45, 4, 3, pal.glow);
  px(ctx, -19, -44, 2, 2, pal.secondary);
  px(ctx, 15, -44, 2, 2, pal.metal);

  px(ctx, -11, -53, 8, 5, '#f4f0ff');
  px(ctx, 3, -53, 8, 5, '#f4f0ff');
  px(ctx, -9, -52, 3, 3, '#1a1420');
  px(ctx, 6, -52, 3, 3, '#1a1420');
  px(ctx, -8, -51, 1, 1, '#ffffff');
  px(ctx, 7, -51, 1, 1, '#ffffff');

  px(ctx, -20, -74, 40, 22, shade(pal.secondary, -22));
  px(ctx, -16, -62, 32, 12, pal.primary);
  px(ctx, -18, -78, 36, 6, pal.secondary);
  px(ctx, -8, -88, 16, 12, pal.secondary);
  px(ctx, -4, -96, 8, 10, pal.primary);
  px(ctx, 8, -42, 12, 4, pal.cape);
  px(ctx, 16, -40, 6, 3, shade(pal.cape, 20));
  px(ctx, -25, -34, 4, 16, shade(pal.metal, -20));
  px(ctx, -24, -32, 2, 14, pal.metal);
  px(ctx, -23, -30, 1, 10, '#ffffff');
  px(ctx, -24, -38, 3, 4, pal.metal);
  px(ctx, -23, -42, 2, 4, '#ffffff');
  px(ctx, -23, -46, 1, 4, '#ffffff');
  px(ctx, -27, -18, 8, 3, pal.accent);
  px(ctx, 17, -34, 4, 16, shade(pal.metal, -20));
  px(ctx, 18, -32, 2, 14, pal.metal);
  px(ctx, 19, -30, 1, 10, '#ffffff');
  px(ctx, 18, -38, 3, 4, pal.metal);
  px(ctx, 19, -42, 2, 4, '#ffffff');
  px(ctx, 19, -46, 1, 4, '#ffffff');
  px(ctx, 15, -18, 8, 3, pal.accent);
  px(ctx, -10, -56, 20, 16, pal.skin);
  px(ctx, -8, -44, 16, 6, pal.skin);
  px(ctx, -9, -52, 4, 4, '#1a1420');
  px(ctx, 5, -52, 4, 4, '#1a1420');
  px(ctx, -8, -51, 1, 1, '#ffffff');
  px(ctx, 6, -51, 1, 1, '#ffffff');
  px(ctx, -4, -42, 8, 2, shade(pal.skin, -30));

  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.secondary);
  px(ctx, 18, -28, 2, 2, pal.metal);

  px(ctx, -24, -38, 10, 8, pal.primary);
  px(ctx, 14, -38, 10, 8, pal.primary);
  px(ctx, -22, -36, 6, 4, pal.accent);
  px(ctx, 16, -36, 6, 4, pal.glow);
  px(ctx, -20, -34, 3, 2, pal.secondary);
  px(ctx, 18, -34, 3, 2, pal.metal);
  px(ctx, -23, -40, 8, 3, pal.secondary);
  px(ctx, 15, -40, 8, 3, pal.secondary);

  px(ctx, -26, -44, 10, 8, pal.primary);
  px(ctx, 16, -44, 10, 8, pal.primary);
  px(ctx, -24, -42, 6, 4, pal.accent);
  px(ctx, 18, -42, 6, 4, pal.glow);
  px(ctx, -22, -41, 3, 2, pal.secondary);
  px(ctx, 20, -41, 3, 2, pal.metal);
  px(ctx, -25, -46, 8, 3, pal.secondary);
  px(ctx, 17, -46, 8, 3, pal.secondary);

  px(ctx, -12, -50, 24, 6, pal.primary);
  px(ctx, -10, -48, 20, 3, pal.accent);
  px(ctx, -8, -47, 16, 2, pal.glow);
  px(ctx, -14, -52, 8, 4, pal.secondary);
  px(ctx, 6, -52, 8, 4, pal.secondary);
  px(ctx, -4, -49, 8, 2, pal.metal);

  px(ctx, -25, -34, 4, 16, shade(pal.metal, -20));
  px(ctx, -24, -32, 2, 14, pal.metal);
  px(ctx, -23, -30, 1, 10, '#ffffff');
  px(ctx, -24, -38, 3, 4, pal.metal);
  px(ctx, -23, -42, 2, 4, '#ffffff');
  px(ctx, -23, -46, 1, 4, '#ffffff');
  px(ctx, -27, -18, 8, 3, pal.accent);
  px(ctx, 17, -34, 4, 16, shade(pal.metal, -20));
  px(ctx, 18, -32, 2, 14, pal.metal);
  px(ctx, 19, -30, 1, 10, '#ffffff');
  px(ctx, 18, -38, 3, 4, pal.metal);
  px(ctx, 19, -42, 2, 4, '#ffffff');
  px(ctx, 19, -46, 1, 4, '#ffffff');
  px(ctx, 15, -18, 8, 3, pal.accent);
  px(ctx, -20, -74, 40, 22, shade(pal.secondary, -22));
  px(ctx, -16, -62, 32, 12, pal.primary);
  px(ctx, -18, -78, 36, 6, pal.secondary);
  px(ctx, -8, -88, 16, 12, pal.secondary);
  px(ctx, -4, -96, 8, 10, pal.primary);
  px(ctx, -10, -56, 20, 16, pal.skin);
  px(ctx, -8, -44, 16, 6, pal.skin);
  px(ctx, -9, -52, 4, 4, '#1a1420');
  px(ctx, 5, -52, 4, 4, '#1a1420');
  px(ctx, -8, -51, 1, 1, '#ffffff');
  px(ctx, 6, -51, 1, 1, '#ffffff');
  px(ctx, -4, -42, 8, 2, shade(pal.skin, -30));

  px(ctx, -18, -50, 6, 5, pal.primary);
  px(ctx, 12, -50, 6, 5, pal.primary);
  px(ctx, -16, -48, 3, 3, pal.accent);
  px(ctx, 14, -48, 3, 3, pal.glow);
  px(ctx, -14, -47, 2, 2, pal.secondary);
  px(ctx, 16, -47, 2, 2, pal.metal);

  px(ctx, -20, -56, 6, 5, pal.primary);
  px(ctx, 14, -56, 6, 5, pal.primary);
  px(ctx, -18, -54, 3, 3, pal.accent);
  px(ctx, 16, -54, 3, 3, pal.glow);
  px(ctx, -16, -53, 2, 2, pal.secondary);
  px(ctx, 18, -53, 2, 2, pal.metal);

  px(ctx, -16, -60, 6, 4, pal.primary);
  px(ctx, 10, -60, 6, 4, pal.primary);
  px(ctx, -14, -59, 3, 2, pal.accent);
  px(ctx, 12, -59, 3, 2, pal.glow);
  px(ctx, -12, -58, 2, 2, pal.secondary);
  px(ctx, 14, -58, 2, 2, pal.metal);


  px(ctx, -24, -64, 7, 8, pal.primary);
  px(ctx, 17, -64, 7, 8, pal.primary);
  px(ctx, -22, -62, 3, 4, pal.accent);
  px(ctx, 19, -62, 3, 4, pal.glow);
  px(ctx, -20, -61, 2, 2, pal.secondary);
  px(ctx, 21, -61, 2, 2, pal.metal);

  px(ctx, -28, -50, 8, 14, pal.secondary);
  px(ctx, 20, -50, 8, 14, pal.secondary);
  px(ctx, -26, -48, 6, 12, pal.primary);
  px(ctx, 20, -48, 6, 12, pal.primary);
  px(ctx, -26, -52, 6, 4, pal.secondary);
  px(ctx, 20, -52, 6, 4, pal.secondary);
  px(ctx, -22, -76, 44, 26, shade(pal.secondary, -18));
  px(ctx, -18, -64, 36, 14, pal.primary);
  px(ctx, -20, -80, 40, 6, pal.secondary);
  px(ctx, -10, -90, 20, 12, pal.secondary);
  px(ctx, -6, -98, 12, 10, pal.primary);
  px(ctx, -24, -70, 6, 18, pal.secondary);
  px(ctx, 18, -70, 6, 18, pal.secondary);
  px(ctx, -16, -48, 8, 10, pal.primary);
  px(ctx, 8, -48, 8, 10, pal.primary);
  px(ctx, -8, -40, 16, 4, pal.cape);
  px(ctx, 6, -38, 6, 3, shade(pal.cape, 18));
  px(ctx, -25, -34, 4, 16, shade(pal.metal, -18));
  px(ctx, -24, -32, 2, 14, pal.metal);
  px(ctx, -23, -30, 1, 10, '#ffffff');
  px(ctx, -24, -38, 3, 4, pal.metal);
  px(ctx, -23, -42, 2, 4, '#ffffff');
  px(ctx, -23, -46, 1, 4, '#ffffff');
  px(ctx, -27, -18, 8, 3, pal.accent);
  px(ctx, 17, -34, 4, 16, shade(pal.metal, -18));
  px(ctx, 18, -32, 2, 14, pal.metal);
  px(ctx, 19, -30, 1, 10, '#ffffff');
  px(ctx, 18, -38, 3, 4, pal.metal);
  px(ctx, 19, -42, 2, 4, '#ffffff');
  px(ctx, 19, -46, 1, 4, '#ffffff');
  px(ctx, 15, -18, 8, 3, pal.accent);
  px(ctx, -10, -56, 20, 16, pal.skin);
  px(ctx, -8, -44, 16, 6, pal.skin);
  px(ctx, -9, -52, 4, 4, '#1a1420');
  px(ctx, 5, -52, 4, 4, '#1a1420');
  px(ctx, -8, -51, 1, 1, '#ffffff');
  px(ctx, 6, -51, 1, 1, '#ffffff');
  px(ctx, -4, -42, 8, 2, shade(pal.skin, -30));

  px(ctx, -5, -46, 10, 4, pal.skin);
  px(ctx, -2, -45, 4, 3, shade(pal.skin, -20));
  px(ctx, -1, -44, 2, 2, pal.glow);

  px(ctx, -5, -40, 10, 3, pal.skin);
  px(ctx, -3, -39, 6, 2, shade(pal.skin, -28));
  px(ctx, -1, -38, 2, 1, pal.glow);

  px(ctx, -5, -34, 10, 3, pal.skin);
  px(ctx, -3, -33, 6, 2, shade(pal.skin, -28));
  px(ctx, -1, -32, 2, 1, pal.glow);

  px(ctx, -5, -28, 10, 3, pal.skin);
  px(ctx, -3, -27, 6, 2, shade(pal.skin, -28));
  px(ctx, -1, -26, 2, 1, pal.glow);

  px(ctx, -12, -24, 8, 3, pal.cape);
  px(ctx, 4, -24, 8, 3, pal.cape);
  px(ctx, -10, -23, 5, 2, shade(pal.cape, 18));
  px(ctx, 6, -23, 5, 2, pal.glow);
  px(ctx, -3, -22, 6, 2, pal.accent);

  px(ctx, -4, -20, 8, 4, pal.cape);
  px(ctx, -2, -19, 4, 2, pal.glow);
  px(ctx, -1, -18, 2, 1, pal.accent);

  px(ctx, -12, -16, 8, 3, pal.cape);
  px(ctx, 4, -16, 8, 3, pal.cape);
  px(ctx, -10, -15, 5, 2, shade(pal.cape, 18));
  px(ctx, 6, -15, 5, 2, pal.glow);
  px(ctx, -3, -14, 6, 2, pal.accent);

  px(ctx, -10, -12, 7, 3, pal.cape);
  px(ctx, 4, -12, 7, 3, pal.cape);
  px(ctx, -8, -11, 4, 2, shade(pal.cape, 18));
  px(ctx, 6, -11, 4, 2, pal.glow);
  px(ctx, -2, -10, 5, 2, pal.accent);

  px(ctx, -8, -8, 6, 3, pal.cape);
  px(ctx, 4, -8, 6, 3, pal.cape);
  px(ctx, -6, -7, 3, 2, shade(pal.cape, 18));
  px(ctx, 6, -7, 3, 2, pal.glow);
  px(ctx, -1, -6, 3, 2, pal.accent);

  px(ctx, -6, -4, 5, 3, pal.cape);
  px(ctx, 4, -4, 5, 3, pal.cape);
  px(ctx, -5, -3, 3, 2, shade(pal.cape, 18));
  px(ctx, 5, -3, 3, 2, pal.glow);
  px(ctx, -1, -2, 3, 2, pal.accent);

  px(ctx, -6, 0, 5, 2, pal.cape);
  px(ctx, 4, 0, 5, 2, pal.cape);
  px(ctx, -5, 1, 3, 2, shade(pal.cape, 18));
  px(ctx, 5, 1, 3, 2, pal.glow);
  px(ctx, -1, 1, 3, 2, pal.accent);

  px(ctx, -5, 3, 4, 2, pal.cape);
  px(ctx, 3, 3, 4, 2, pal.cape);
  px(ctx, -4, 4, 2, 1, shade(pal.cape, 18));
  px(ctx, 4, 4, 2, 1, pal.glow);
  px(ctx, -1, 4, 3, 1, pal.accent);



  px(ctx, -6, 5, 5, 2, pal.cape);
  px(ctx, 3, 5, 5, 2, pal.cape);
  px(ctx, -5, 6, 3, 1, shade(pal.cape, 18));
  px(ctx, 5, 6, 3, 1, pal.glow);
  px(ctx, -2, 6, 4, 1, pal.accent);

  px(ctx, -18, -10, 10, 6, pal.cape);
  px(ctx, 8, -10, 10, 6, pal.cape);
  px(ctx, -16, -8, 6, 3, shade(pal.cape, 18));
  px(ctx, 10, -8, 6, 3, pal.glow);
  px(ctx, -14, -6, 4, 2, pal.accent);
  px(ctx, 12, -6, 4, 2, pal.accent);

  px(ctx, -28, -36, 6, 20, shade(pal.metal, -18));
  px(ctx, -27, -34, 4, 16, pal.metal);
  px(ctx, -26, -32, 2, 12, '#ffffff');
  px(ctx, -27, -40, 4, 5, pal.metal);
  px(ctx, -26, -46, 3, 6, '#ffffff');
  px(ctx, -26, -52, 2, 6, '#ffffff');
  px(ctx, -30, -18, 10, 4, pal.accent);
  px(ctx, 20, -36, 6, 20, shade(pal.metal, -18));
  px(ctx, 21, -34, 4, 16, pal.metal);
  px(ctx, 22, -32, 2, 12, '#ffffff');
  px(ctx, 21, -40, 4, 5, pal.metal);
  px(ctx, 22, -46, 3, 6, '#ffffff');
  px(ctx, 22, -52, 2, 6, '#ffffff');
  px(ctx, 18, -18, 10, 4, pal.accent);
  px(ctx, -10, -56, 20, 16, pal.skin);
  px(ctx, -8, -44, 16, 6, pal.skin);
  px(ctx, -9, -52, 5, 5, '#1a1420');
  px(ctx, 4, -52, 5, 5, '#1a1420');
  px(ctx, -8, -51, 2, 2, '#ffffff');
  px(ctx, 5, -51, 2, 2, '#ffffff');
  px(ctx, -4, -42, 8, 2, shade(pal.skin, -30));

}

function drawGroveDruid(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -26, -48, 14, 36);
  px(ctx, -22, -16, 10, 14, shade(pal.cape, 16));
  legs(ctx, { ...pal, secondary: shade(pal.primary, -10) }, bob, false, 17);
  px(ctx, -13, -8 + bob, 10, 5, shade(pal.primary, 16));
  px(ctx, 3, -8 - bob, 10, 5, shade(pal.primary, 16));
  px(ctx, -13, -40, 26, 26, pal.primary);
  px(ctx, -11, -38, 22, 7, shade(pal.primary, 22));
  px(ctx, -9, -28, 18, 12, shade(pal.secondary, 10));
  px(ctx, -7, -24, 14, 5, pal.accent);
  arms(ctx, pal, -38, 0);
  face(ctx, pal, -54);
  px(ctx, -12, -62, 24, 8, pal.secondary);
  px(ctx, -10, -68, 20, 6, pal.primary);
  px(ctx, -14, -76, 6, 12, pal.accent);
  px(ctx, -20, -88, 6, 14, pal.primary);
  px(ctx, -28, -98, 6, 11, pal.glow);
  px(ctx, -22, -106, 5, 8, '#f0d36a');
  px(ctx, -32, -92, 6, 8, pal.accent);
  px(ctx, -18, -108, 4, 6, pal.glow);
  px(ctx, 9, -76, 6, 12, pal.accent);
  px(ctx, 14, -88, 6, 14, pal.primary);
  px(ctx, 20, -98, 6, 11, pal.glow);
  px(ctx, 16, -106, 5, 8, '#f0d36a');
  px(ctx, 26, -92, 6, 8, pal.accent);
  px(ctx, 14, -108, 4, 6, pal.glow);
  px(ctx, -6, -76, 12, 6, pal.glow);
  px(ctx, -3, -84, 6, 8, pal.accent);
  px(ctx, -8, -90, 16, 4, pal.glow);
  px(ctx, -8, -46, 16, 6, pal.glow);
  px(ctx, 18, -36, 8, 6, pal.skin);
  px(ctx, 22, -70, 6, 52, pal.glow);
  px(ctx, 23, -68, 4, 48, pal.accent);
  px(ctx, 18, -84, 14, 12, pal.glow);
  px(ctx, 20, -88, 10, 5, pal.accent);
  px(ctx, 22, -80, 6, 6, '#f0d36a');
  px(ctx, 24, -76, 3, 3, '#ffffff');
  px(ctx, 14, -20, 8, 6, pal.secondary);
  if (slash) {
    px(ctx, 16, -44, 26, 8, pal.glow);
    px(ctx, 38, -52, 8, 16, pal.accent);
    px(ctx, 30, -38, 12, 5, pal.primary);
  }
  const leaf = Math.sin(t * 6) * 2;
  px(ctx, -24, -32 + leaf, 7, 7, pal.glow);
  px(ctx, -20, -22 - leaf, 5, 5, pal.accent);
  px(ctx, 18, -26 + leaf, 4, 4, pal.glow);
  px(ctx, -32, -104, 8, 6, pal.primary);
  px(ctx, -36, -112, 5, 8, pal.glow);
  px(ctx, 26, -104, 8, 6, pal.primary);
  px(ctx, 30, -112, 5, 8, pal.accent);
  px(ctx, -8, -96, 16, 4, pal.glow);
  px(ctx, 26, -92, 8, 10, pal.accent);
  px(ctx, 28, -100, 4, 8, '#f0d36a');
  px(ctx, -34, -100, 8, 6, pal.primary);
  px(ctx, -40, -104, 4, 6, pal.accent);
  px(ctx, 28, -100, 8, 6, pal.primary);
  px(ctx, 34, -104, 4, 6, pal.glow);
  px(ctx, -10, -100, 20, 4, pal.primary);
  px(ctx, -6, -108, 12, 6, pal.glow);
  px(ctx, -28, -44, 8, 10, pal.glow);
  px(ctx, 16, -42, 8, 10, pal.accent);
  px(ctx, 20, -92, 8, 6, '#f0d36a');
  px(ctx, 22, -96, 4, 4, '#ffffff');
  px(ctx, -18, -36, 6, 8, pal.primary);
  px(ctx, 12, -34, 6, 8, pal.secondary);
  px(ctx, -10, -112, 20, 5, pal.glow);
  px(ctx, -6, -118, 12, 6, pal.accent);
  px(ctx, -2, -124, 4, 6, '#f0d36a');
  px(ctx, -32, -112, 8, 6, pal.primary);
  px(ctx, -36, -116, 6, 8, pal.glow);
  px(ctx, 26, -112, 8, 6, pal.primary);
  px(ctx, 30, -116, 6, 8, pal.accent);
  px(ctx, -8, -50, 16, 8, shade(pal.secondary, 12));
  px(ctx, -6, -48, 12, 4, pal.glow);
  px(ctx, -4, -46, 3, 3, '#f0d36a');
  px(ctx, 2, -46, 3, 3, pal.accent);
  px(ctx, -18, -42, 8, 12, pal.primary);
  px(ctx, 10, -42, 8, 12, pal.secondary);
  px(ctx, -22, -38, 6, 8, pal.glow);
  px(ctx, 16, -38, 6, 8, pal.accent);
  px(ctx, -10, -18, 8, 6, shade(pal.primary, -12));
  px(ctx, 2, -18, 8, 6, shade(pal.primary, -12));
  px(ctx, -18, -28, 6, 10, pal.primary);
  px(ctx, 12, -28, 6, 10, pal.secondary);
  px(ctx, -12, -50, 8, 8, pal.glow);
  px(ctx, 4, -50, 8, 8, pal.accent);
  px(ctx, -8, -46, 16, 3, shade(pal.secondary, 16));
  px(ctx, -30, -100, 10, 8, pal.primary);
  px(ctx, -34, -100, 5, 8, pal.glow);
  px(ctx, 24, -100, 10, 8, pal.primary);
  px(ctx, 28, -100, 5, 8, pal.accent);
  px(ctx, 24, -78, 6, 10, pal.primary);
  px(ctx, -10, -70, 20, 10, pal.secondary);
  px(ctx, -8, -62, 16, 8, pal.primary);
  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -5, -51, 1, 1, '#ffffff');
  px(ctx, 3, -51, 1, 1, '#ffffff');
  px(ctx, -16, -78, 6, 10, pal.accent);
  px(ctx, 10, -78, 6, 10, pal.accent);
  px(ctx, -22, -86, 6, 12, pal.primary);
  px(ctx, 16, -86, 6, 12, pal.primary);
  px(ctx, -4, -118, 8, 10, pal.glow);
  px(ctx, -2, -126, 5, 8, pal.accent);
  px(ctx, -12, -70, 24, 5, pal.primary);
  px(ctx, -8, -68, 16, 3, pal.glow);
  px(ctx, 22, -74, 8, 10, pal.accent);
  px(ctx, 24, -80, 4, 6, '#f0d36a');
  px(ctx, -26, -108, 6, 8, pal.glow);
  px(ctx, 20, -108, 6, 8, pal.accent);
  px(ctx, 26, -64, 6, 10, pal.primary);
  px(ctx, -18, -24, 6, 6, pal.glow);
  px(ctx, 12, -24, 6, 6, pal.accent);
  px(ctx, -4, -130, 8, 6, '#f0d36a');
  px(ctx, -8, -54, 16, 4, pal.glow);
  px(ctx, 20, -86, 8, 6, '#f0d36a');
  px(ctx, -14, -20, 6, 4, pal.accent);
  px(ctx, 8, -20, 6, 4, pal.glow);
  px(ctx, -6, -42, 12, 3, pal.glow);
  px(ctx, 22, -70, 6, 8, pal.accent);
  px(ctx, -28, -90, 6, 8, pal.primary);
  px(ctx, 24, -90, 6, 8, pal.glow);
  px(ctx, -8, -44, 16, 4, pal.glow);
  px(ctx, -4, -42, 8, 2, '#f0d36a');
  px(ctx, 20, -78, 8, 8, pal.accent);
  px(ctx, 22, -84, 4, 6, '#f0d36a');
  px(ctx, -22, -32, 6, 8, pal.primary);
  px(ctx, 16, -32, 6, 8, pal.secondary);
  px(ctx, -6, -128, 12, 4, pal.glow);
  px(ctx, -2, -134, 6, 6, '#f0d36a');
  px(ctx, -16, -22, 6, 4, pal.accent);
  px(ctx, 10, -22, 6, 4, pal.glow);
  px(ctx, -16, -46, 32, 5, pal.glow);
  px(ctx, -12, -44, 24, 3, pal.accent);
  px(ctx, -20, -28, 8, 10, pal.primary);
  px(ctx, 12, -28, 8, 10, pal.secondary);
  px(ctx, 24, -78, 6, 8, pal.glow);
  px(ctx, 26, -84, 4, 6, '#f0d36a');
  px(ctx, -10, -48, 20, 4, pal.accent);
  px(ctx, -6, -46, 12, 2, pal.glow);
  px(ctx, 22, -72, 6, 8, pal.primary);
  px(ctx, -14, -18 + bob, 6, 3, pal.accent);
  px(ctx, 8, -18 - bob, 6, 3, pal.glow);
  px(ctx, -20, -36, 8, 6, pal.primary);
  px(ctx, 12, -36, 8, 6, pal.secondary);
  px(ctx, -18, -34, 4, 3, pal.glow);
  px(ctx, 14, -34, 4, 3, pal.accent);
  px(ctx, -16, -20 + bob, 6, 3, pal.accent);
  px(ctx, 10, -20 - bob, 6, 3, pal.glow);
  px(ctx, -14, -18 + bob, 3, 2, pal.glow);
  px(ctx, 12, -18 - bob, 3, 2, pal.accent);
  px(ctx, -8, -50, 16, 3, pal.glow);
  px(ctx, 22, -76, 6, 6, pal.accent);
  px(ctx, -16, -22 + bob, 6, 3, pal.accent);
  px(ctx, 10, -22 - bob, 6, 3, pal.glow);
  px(ctx, -14, -20 + bob, 3, 2, pal.glow);
  px(ctx, 12, -20 - bob, 3, 2, pal.accent);
  px(ctx, -8, -52, 16, 3, pal.glow);
  px(ctx, 20, -74, 6, 6, pal.accent);
  px(ctx, -16, -18 + bob, 6, 3, pal.accent);
  px(ctx, 10, -18 - bob, 6, 3, pal.glow);
  px(ctx, -8, -54, 16, 3, pal.glow);
  px(ctx, -16, -16 + bob, 6, 3, pal.accent);
  px(ctx, 10, -16 - bob, 6, 3, pal.glow);
  px(ctx, -14, -14 + bob, 3, 2, pal.glow);
  px(ctx, 12, -14 - bob, 3, 2, pal.accent);
  px(ctx, -8, -56, 16, 3, pal.glow);
  px(ctx, -16, -12 + bob, 6, 3, pal.accent);
  px(ctx, 10, -12 - bob, 6, 3, pal.glow);
  px(ctx, -8, -58, 16, 3, pal.glow);
  px(ctx, -16, -6 + bob, 6, 3, pal.accent);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -8, -62, 16, 3, pal.glow);
  px(ctx, -16, -4 + bob, 6, 3, pal.metal);
  px(ctx, 10, -4 - bob, 6, 3, pal.glow);
  px(ctx, -14, -2 + bob, 3, 2, pal.accent);
  px(ctx, 12, -2 - bob, 3, 2, pal.glow);
  px(ctx, -8, -64, 16, 2, pal.accent);

  px(ctx, -16, -6 + bob, 6, 3, pal.metal);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -14, -4 + bob, 3, 2, pal.accent);
  px(ctx, 12, -4 - bob, 3, 2, pal.glow);
  px(ctx, -8, -66, 16, 2, pal.accent);

  px(ctx, -16, -8 + bob, 6, 3, pal.metal);
  px(ctx, 10, -8 - bob, 6, 3, pal.glow);
  px(ctx, -14, -6 + bob, 3, 2, pal.accent);
  px(ctx, 12, -6 - bob, 3, 2, pal.glow);
  px(ctx, -8, -68, 16, 2, pal.accent);
  px(ctx, -16, -10 + bob, 6, 3, pal.metal);
  px(ctx, 10, -10 - bob, 6, 3, pal.glow);
  px(ctx, -14, -8 + bob, 3, 2, pal.accent);
  px(ctx, 12, -8 - bob, 3, 2, pal.glow);


  px(ctx, -16, -12 + bob, 6, 3, pal.metal);
  px(ctx, 10, -12 - bob, 6, 3, pal.glow);
  px(ctx, -14, -10 + bob, 3, 2, pal.accent);
  px(ctx, 12, -10 - bob, 3, 2, pal.glow);

  px(ctx, -16, -14 + bob, 6, 3, pal.metal);
  px(ctx, 10, -14 - bob, 6, 3, pal.glow);
  px(ctx, -14, -12 + bob, 3, 2, pal.accent);
  px(ctx, 12, -12 - bob, 3, 2, pal.glow);

  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -5, -51, 1, 1, '#ffffff');
  px(ctx, 3, -51, 1, 1, '#ffffff');
  px(ctx, -4, -47, 8, 2, shade(pal.skin, -24));
  px(ctx, -16, -16 + bob, 6, 3, pal.metal);
  px(ctx, 10, -16 - bob, 6, 3, pal.glow);
  px(ctx, -14, -14 + bob, 3, 2, pal.accent);
  px(ctx, 12, -14 - bob, 3, 2, pal.glow);
  px(ctx, -16, -18 + bob, 6, 3, pal.metal);
  px(ctx, 10, -18 - bob, 6, 3, pal.glow);
  px(ctx, -14, -16 + bob, 3, 2, pal.accent);
  px(ctx, 12, -16 - bob, 3, 2, pal.glow);
  px(ctx, -16, -20 + bob, 6, 3, pal.metal);
  px(ctx, 10, -20 - bob, 6, 3, pal.glow);
  px(ctx, -14, -18 + bob, 3, 2, pal.accent);
  px(ctx, 12, -18 - bob, 3, 2, pal.glow);

  px(ctx, -16, -22 + bob, 6, 3, pal.metal);
  px(ctx, 10, -22 - bob, 6, 3, pal.glow);
  px(ctx, -14, -20 + bob, 3, 2, pal.accent);
  px(ctx, 12, -20 - bob, 3, 2, pal.glow);

  px(ctx, -16, -24 + bob, 6, 3, pal.metal);
  px(ctx, 10, -24 - bob, 6, 3, pal.glow);
  px(ctx, -14, -22 + bob, 3, 2, pal.accent);
  px(ctx, 12, -22 - bob, 3, 2, pal.glow);

  px(ctx, -16, -28 + bob, 6, 3, pal.metal);
  px(ctx, 10, -28 - bob, 6, 3, pal.glow);
  px(ctx, -14, -26 + bob, 3, 2, pal.accent);
  px(ctx, 12, -26 - bob, 3, 2, pal.glow);


  px(ctx, -16, -30 + bob, 6, 3, pal.metal);
  px(ctx, 10, -30 - bob, 6, 3, pal.glow);
  px(ctx, -14, -28 + bob, 3, 2, pal.accent);
  px(ctx, 12, -28 - bob, 3, 2, pal.glow);

  px(ctx, -16, -32 + bob, 6, 3, pal.metal);
  px(ctx, 10, -32 - bob, 6, 3, pal.glow);
  px(ctx, -14, -30 + bob, 3, 2, pal.accent);
  px(ctx, 12, -30 - bob, 3, 2, pal.glow);

  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -5, -51, 1, 1, '#ffffff');
  px(ctx, 3, -51, 1, 1, '#ffffff');
  px(ctx, -16, -26 + bob, 6, 3, pal.metal);
  px(ctx, 10, -26 - bob, 6, 3, pal.glow);
  px(ctx, -14, -24 + bob, 3, 2, pal.accent);
  px(ctx, 12, -24 - bob, 3, 2, pal.glow);
  px(ctx, -8, -34, 16, 3, pal.accent);
  px(ctx, -4, -33, 8, 2, pal.glow);
  px(ctx, -16, -18, 6, 3, pal.metal);
  px(ctx, 10, -18, 6, 3, pal.glow);

  px(ctx, -10, -42, 20, 5, pal.primary);
  px(ctx, -6, -40, 12, 3, pal.accent);
  px(ctx, -3, -39, 6, 2, pal.glow);

  px(ctx, -10, -34, 20, 4, pal.accent);

  px(ctx, -20, -46, 8, 7, pal.primary);
  px(ctx, 12, -46, 8, 7, pal.primary);
  px(ctx, -18, -45, 4, 3, pal.accent);
  px(ctx, 14, -45, 4, 3, pal.glow);
  px(ctx, -4, -33, 8, 2, pal.glow);
  px(ctx, -16, -30, 6, 8, pal.metal);
  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, 10, -30, 6, 8, pal.metal);
  px(ctx, -18, -96, 5, 22, pal.primary);
  px(ctx, -16, -94, 3, 18, pal.glow);
  px(ctx, 13, -96, 5, 22, pal.primary);
  px(ctx, 15, -94, 3, 18, pal.accent);
  px(ctx, -4, -118, 8, 28, pal.primary);
  px(ctx, -2, -116, 4, 24, pal.glow);
  px(ctx, -6, -100, 12, 6, pal.accent);
  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -5, -51, 1, 1, '#ffffff');
  px(ctx, 3, -51, 1, 1, '#ffffff');


  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, -24, -38, 10, 8, pal.primary);
  px(ctx, 14, -38, 10, 8, pal.primary);
  px(ctx, -22, -36, 6, 4, pal.accent);
  px(ctx, 16, -36, 6, 4, pal.glow);
  px(ctx, -20, -34, 3, 2, pal.primary);
  px(ctx, 18, -34, 3, 2, pal.glow);
  px(ctx, -23, -40, 8, 3, pal.secondary);
  px(ctx, 15, -40, 8, 3, pal.secondary);

  px(ctx, -26, -44, 10, 8, pal.primary);
  px(ctx, 16, -44, 10, 8, pal.primary);
  px(ctx, -24, -42, 6, 4, pal.accent);
  px(ctx, 18, -42, 6, 4, pal.glow);
  px(ctx, -22, -41, 3, 2, pal.primary);
  px(ctx, 20, -41, 3, 2, pal.glow);
  px(ctx, -25, -46, 8, 3, pal.secondary);
  px(ctx, 17, -46, 8, 3, pal.secondary);

  px(ctx, -12, -50, 24, 6, pal.primary);
  px(ctx, -10, -48, 20, 3, pal.accent);
  px(ctx, -8, -47, 16, 2, pal.glow);
  px(ctx, -14, -52, 8, 4, pal.secondary);
  px(ctx, 6, -52, 8, 4, pal.secondary);
  px(ctx, -4, -49, 8, 2, pal.glow);

  px(ctx, -18, -96, 5, 22, pal.primary);
  px(ctx, -16, -94, 3, 18, pal.glow);
  px(ctx, 13, -96, 5, 22, pal.primary);
  px(ctx, 15, -94, 3, 18, pal.accent);
  px(ctx, -16, -78, 6, 12, pal.primary);
  px(ctx, 12, -78, 6, 12, pal.primary);
  px(ctx, -4, -118, 8, 28, pal.primary);
  px(ctx, -2, -116, 4, 24, pal.glow);
  px(ctx, -6, -100, 12, 6, pal.accent);
  px(ctx, -4, -92, 8, 16, pal.primary);
  px(ctx, -2, -90, 4, 12, pal.glow);
  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -5, -51, 1, 1, '#ffffff');
  px(ctx, 3, -51, 1, 1, '#ffffff');

  px(ctx, -16, -46, 6, 5, pal.primary);
  px(ctx, 10, -46, 6, 5, pal.primary);
  px(ctx, -14, -44, 3, 3, pal.accent);
  px(ctx, 12, -44, 3, 3, pal.glow);
  px(ctx, -5, -44, 10, 3, pal.primary);
  px(ctx, -2, -43, 4, 2, pal.glow);
  px(ctx, -18, -96, 5, 22, pal.primary);
  px(ctx, -16, -94, 3, 18, pal.glow);
  px(ctx, 13, -96, 5, 22, pal.primary);
  px(ctx, 15, -94, 3, 18, pal.accent);
  px(ctx, -16, -78, 6, 12, pal.primary);
  px(ctx, 12, -78, 6, 12, pal.primary);
  px(ctx, -4, -118, 8, 28, pal.primary);
  px(ctx, -2, -116, 4, 24, pal.glow);
  px(ctx, -6, -100, 12, 6, pal.accent);
  px(ctx, -4, -92, 8, 16, pal.primary);
  px(ctx, -2, -90, 4, 12, pal.glow);
  px(ctx, -18, -50, 6, 5, pal.primary);
  px(ctx, 12, -50, 6, 5, pal.primary);
  px(ctx, -16, -48, 3, 3, pal.accent);
  px(ctx, 14, -48, 3, 3, pal.glow);

  px(ctx, -20, -56, 6, 5, pal.primary);
  px(ctx, 14, -56, 6, 5, pal.primary);
  px(ctx, -18, -54, 3, 3, pal.accent);
  px(ctx, 16, -54, 3, 3, pal.glow);

  px(ctx, -18, -60, 6, 4, pal.primary);
  px(ctx, 12, -60, 6, 4, pal.primary);
  px(ctx, -16, -59, 3, 2, pal.glow);
  px(ctx, 14, -59, 3, 2, pal.glow);


  px(ctx, -24, -62, 7, 8, pal.primary);
  px(ctx, 17, -62, 7, 8, pal.primary);
  px(ctx, -22, -60, 3, 4, pal.accent);
  px(ctx, 19, -60, 3, 4, pal.glow);

  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -5, -51, 1, 1, '#ffffff');
  px(ctx, 3, -51, 1, 1, '#ffffff');

  px(ctx, -5, -46, 10, 4, pal.skin);
  px(ctx, -2, -45, 4, 3, pal.accent);
  px(ctx, -1, -44, 2, 2, pal.glow);

  px(ctx, -5, -40, 10, 3, pal.skin);
  px(ctx, -3, -39, 6, 2, pal.accent);
  px(ctx, -1, -38, 2, 1, pal.glow);

  px(ctx, -5, -34, 10, 3, pal.skin);
  px(ctx, -3, -33, 6, 2, pal.accent);
  px(ctx, -1, -32, 2, 1, pal.glow);

  px(ctx, -5, -28, 10, 3, pal.skin);
  px(ctx, -3, -27, 6, 2, pal.accent);
  px(ctx, -1, -26, 2, 1, pal.glow);

  px(ctx, -14, -24, 10, 4, pal.primary);
  px(ctx, 4, -24, 10, 4, pal.primary);
  px(ctx, -12, -23, 6, 2, pal.accent);
  px(ctx, 6, -23, 6, 2, pal.glow);
  px(ctx, -5, -20, 10, 5, pal.primary);
  px(ctx, -3, -19, 6, 3, pal.accent);
  px(ctx, -1, -18, 2, 2, pal.glow);
  px(ctx, -14, -16, 10, 4, pal.primary);
  px(ctx, 4, -16, 10, 4, pal.primary);
  px(ctx, -12, -15, 6, 2, pal.accent);
  px(ctx, 6, -15, 6, 2, pal.glow);
  px(ctx, -4, -14, 8, 2, pal.glow);

  px(ctx, -12, -12, 8, 4, pal.primary);
  px(ctx, 4, -12, 8, 4, pal.primary);
  px(ctx, -10, -11, 5, 2, pal.accent);
  px(ctx, 6, -11, 5, 2, pal.glow);
  px(ctx, -3, -10, 6, 2, pal.glow);

  px(ctx, -10, -8, 7, 3, pal.primary);
  px(ctx, 4, -8, 7, 3, pal.primary);
  px(ctx, -8, -7, 4, 2, pal.accent);
  px(ctx, 6, -7, 4, 2, pal.glow);
  px(ctx, -2, -6, 4, 2, pal.glow);

  px(ctx, -8, -4, 6, 3, pal.primary);
  px(ctx, 4, -4, 6, 3, pal.primary);
  px(ctx, -6, -3, 3, 2, pal.accent);
  px(ctx, 6, -3, 3, 2, pal.glow);
  px(ctx, -2, -2, 4, 2, pal.glow);

  px(ctx, -8, 0, 6, 2, pal.primary);
  px(ctx, 4, 0, 6, 2, pal.primary);
  px(ctx, -6, 1, 3, 2, pal.accent);
  px(ctx, 6, 1, 3, 2, pal.glow);
  px(ctx, -2, 1, 4, 2, pal.glow);

  px(ctx, -7, 3, 5, 2, pal.primary);
  px(ctx, 3, 3, 5, 2, pal.primary);
  px(ctx, -5, 4, 3, 1, pal.accent);
  px(ctx, 5, 4, 3, 1, pal.glow);
  px(ctx, -2, 4, 4, 1, pal.glow);



  px(ctx, -6, 5, 5, 2, pal.primary);
  px(ctx, 3, 5, 5, 2, pal.primary);
  px(ctx, -5, 6, 3, 1, pal.accent);
  px(ctx, 5, 6, 3, 1, pal.glow);
  px(ctx, -2, 6, 4, 1, pal.glow);

  px(ctx, -18, -10, 10, 6, pal.primary);
  px(ctx, 8, -10, 10, 6, pal.primary);
  px(ctx, -16, -8, 6, 3, pal.accent);
  px(ctx, 10, -8, 6, 3, pal.glow);
  px(ctx, -14, -6, 4, 2, pal.glow);
  px(ctx, 12, -6, 4, 2, pal.glow);

  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -5, -51, 1, 1, '#ffffff');
  px(ctx, 3, -51, 1, 1, '#ffffff');

}


function drawIronGolem(ctx, pal, bob, slash, t) {
  legs(ctx, { ...pal, secondary: shade(pal.metal, -28) }, bob, true, 20);
  px(ctx, -18, -22, 14, 10, pal.metal);
  px(ctx, 4, -22, 14, 10, pal.metal);
  px(ctx, -17, -12 + bob, 13, 8, shade(pal.metal, -18));
  px(ctx, 4, -12 - bob, 13, 8, shade(pal.metal, -18));
  px(ctx, -16, -5 + bob, 12, 4, shade(pal.metal, -24));
  px(ctx, 4, -5 - bob, 12, 4, shade(pal.metal, -24));
  px(ctx, -24, -54, 48, 34, shade(pal.primary, 18));
  px(ctx, -22, -52, 44, 8, shade(pal.metal, 10));
  px(ctx, -14, -44, 28, 16, pal.metal);
  px(ctx, -7, -40, 14, 10, pal.glow);
  px(ctx, -3, -36, 7, 5, '#ffffff');
  px(ctx, -22, -50, 4, 4, pal.accent);
  px(ctx, 18, -50, 4, 4, pal.accent);
  px(ctx, -20, -28, 8, 4, shade(pal.primary, -18));
  px(ctx, 12, -28, 8, 4, shade(pal.primary, -18));
  px(ctx, -28, -50, 10, 14, pal.secondary);
  px(ctx, 18, -50, 10, 14, pal.secondary);
  px(ctx, -32, -40, 10, 12, pal.secondary);
  px(ctx, 22, -40, 10, 12, pal.secondary);
  px(ctx, slash ? 26 : 24, -40, 22, 22, pal.metal);
  px(ctx, -44, -40, 22, 22, pal.metal);
  px(ctx, slash ? 31 : 29, -35, 11, 11, pal.glow);
  px(ctx, -39, -35, 11, 11, pal.glow);
  px(ctx, -42, -28, 8, 8, pal.secondary);
  px(ctx, 34, -28, 8, 8, pal.secondary);
  px(ctx, -30, -46, 8, 10, pal.secondary);
  px(ctx, 22, -46, 8, 10, pal.secondary);
  px(ctx, -18, -70, 36, 22, pal.metal);
  px(ctx, -13, -60, 26, 8, '#1a2430');
  px(ctx, -10, -59, 8, 5, pal.glow);
  px(ctx, 2, -59, 8, 5, pal.glow);
  px(ctx, -12, -80, 24, 12, pal.accent);
  px(ctx, -8, -88, 16, 10, pal.glow);
  px(ctx, -4, -94, 8, 8, '#ffffff');
  px(ctx, -16, -76, 6, 6, pal.metal);
  px(ctx, 10, -76, 6, 6, pal.metal);
  px(ctx, -22, -60, 7, 7, shade(pal.metal, -20));
  px(ctx, 15, -60, 7, 7, shade(pal.metal, -20));
  px(ctx, -26, -56, 7, 8, pal.secondary);
  px(ctx, 19, -56, 7, 8, pal.secondary);
  px(ctx, -8, -48, 16, 3, shade(pal.metal, -18));
  px(ctx, -12, -34, 4, 8, shade(pal.primary, -24));
  px(ctx, 8, -32, 3, 7, shade(pal.primary, -24));
  px(ctx, -26, -64, 8, 8, pal.accent);
  px(ctx, 18, -64, 8, 8, pal.accent);
  px(ctx, -6, -46, 12, 4, pal.glow);
  px(ctx, -20, -18, 8, 6, pal.metal);
  px(ctx, 12, -18, 8, 6, pal.metal);
  if (Math.sin(t * 6) > 0) px(ctx, -3, -42, 6, 6, pal.accent);
  px(ctx, -48, -42, 8, 24, pal.metal);
  px(ctx, 40, -42, 8, 24, pal.metal);
  px(ctx, -46, -18, 10, 8, pal.secondary);
  px(ctx, 36, -18, 10, 8, pal.secondary);
  px(ctx, -8, -100, 16, 6, pal.accent);
  px(ctx, -4, -108, 8, 8, pal.glow);
  px(ctx, -50, -46, 8, 18, pal.metal);
  px(ctx, 42, -46, 8, 18, pal.metal);
  px(ctx, -52, -28, 10, 10, pal.secondary);
  px(ctx, 42, -28, 10, 10, pal.secondary);
  px(ctx, -10, -38, 20, 4, pal.glow);
  px(ctx, -6, -36, 12, 2, '#ffffff');
  px(ctx, -20, -84, 8, 6, pal.accent);
  px(ctx, 12, -84, 8, 6, pal.accent);
  px(ctx, -2, -114, 4, 6, '#ffffff');
  px(ctx, -54, -34, 12, 14, pal.metal);
  px(ctx, 42, -34, 12, 14, pal.metal);
  px(ctx, -16, -8 + bob, 12, 5, shade(pal.metal, -28));
  px(ctx, 4, -8 - bob, 12, 5, shade(pal.metal, -28));
  px(ctx, -20, -46, 4, 4, pal.accent);
  px(ctx, 16, -46, 4, 4, pal.accent);
  px(ctx, -8, -26, 4, 4, pal.glow);
  px(ctx, 6, -26, 4, 4, pal.glow);
  px(ctx, -14, -74, 4, 4, pal.metal);
  px(ctx, 10, -74, 4, 4, pal.metal);
  px(ctx, -18, -48, 4, 4, pal.accent);
  px(ctx, 14, -48, 4, 4, pal.accent);
  px(ctx, -10, -30, 4, 4, pal.glow);
  px(ctx, 6, -30, 4, 4, pal.glow);
  px(ctx, -50, -40, 8, 16, pal.metal);
  px(ctx, 42, -40, 8, 16, pal.metal);
  px(ctx, -8, -90, 16, 3, pal.accent);
  px(ctx, -28, -52, 8, 6, pal.metal);
  px(ctx, 20, -52, 8, 6, pal.metal);
  px(ctx, -24, -24, 6, 8, pal.secondary);
  px(ctx, 18, -24, 6, 8, pal.secondary);
  px(ctx, -10, -16, 8, 5, pal.metal);
  px(ctx, 2, -16, 8, 5, pal.metal);
  px(ctx, -12, -78, 24, 10, pal.metal);
  px(ctx, -10, -60, 8, 6, pal.glow);
  px(ctx, 2, -60, 8, 6, pal.glow);
  px(ctx, -8, -59, 3, 3, '#1a1420');
  px(ctx, 4, -59, 3, 3, '#1a1420');
  px(ctx, -6, -86, 12, 8, pal.accent);
  px(ctx, -4, -94, 8, 8, pal.glow);
  px(ctx, -14, -76, 28, 5, pal.metal);
  px(ctx, -10, -74, 20, 3, pal.glow);
  px(ctx, -22, -20, 10, 6, pal.metal);
  px(ctx, 12, -20, 10, 6, pal.metal);
  px(ctx, -22, -46, 4, 4, pal.accent);
  px(ctx, 18, -46, 4, 4, pal.accent);
  px(ctx, -8, -100, 16, 3, pal.glow);
  px(ctx, -46, -22, 8, 6, pal.metal);
  px(ctx, 38, -22, 8, 6, pal.metal);
  px(ctx, -14, -12 + bob, 10, 4, shade(pal.metal, -30));
  px(ctx, 4, -12 - bob, 10, 4, shade(pal.metal, -30));
  px(ctx, -8, -48, 16, 4, pal.accent);
  px(ctx, -4, -46, 8, 2, pal.glow);
  px(ctx, -20, -28, 6, 8, pal.metal);
  px(ctx, 14, -28, 6, 8, pal.metal);
  px(ctx, -8, -36, 16, 3, pal.accent);
  px(ctx, -4, -34, 8, 2, pal.glow);
  px(ctx, -46, -36, 6, 8, pal.metal);
  px(ctx, 40, -36, 6, 8, pal.metal);
  px(ctx, -10, -42, 20, 4, pal.glow);
  px(ctx, -6, -40, 12, 2, '#ffffff');
  px(ctx, -20, -24, 8, 6, pal.metal);
  px(ctx, 12, -24, 8, 6, pal.metal);
  px(ctx, -48, -30, 8, 8, pal.secondary);
  px(ctx, 40, -30, 8, 8, pal.secondary);
  px(ctx, -6, -104, 12, 4, pal.accent);
  px(ctx, -2, -110, 6, 6, pal.glow);
  px(ctx, -16, -30, 32, 4, pal.metal);
  px(ctx, -8, -28, 16, 2, pal.accent);
  px(ctx, -22, -18, 8, 6, pal.metal);
  px(ctx, 14, -18, 8, 6, pal.metal);
  px(ctx, -10, -64, 20, 3, pal.glow);
  px(ctx, -12, -44, 24, 4, pal.accent);
  px(ctx, -8, -42, 16, 2, pal.glow);
  px(ctx, -18, -16 + bob, 10, 4, pal.metal);
  px(ctx, 8, -16 - bob, 10, 4, pal.metal);
  px(ctx, -12, -20 + bob, 8, 3, pal.accent);
  px(ctx, 4, -20 - bob, 8, 3, pal.glow);
  px(ctx, -8, -38, 16, 4, pal.metal);
  px(ctx, -4, -36, 8, 2, pal.accent);
  px(ctx, -22, -24, 8, 6, pal.metal);
  px(ctx, 14, -24, 8, 6, pal.metal);
  px(ctx, -18, -18 + bob, 10, 4, pal.metal);
  px(ctx, 8, -18 - bob, 10, 4, pal.metal);
  px(ctx, -16, -16 + bob, 6, 2, pal.accent);
  px(ctx, 10, -16 - bob, 6, 2, pal.glow);
  px(ctx, -10, -40, 20, 3, pal.glow);
  px(ctx, -6, -38, 12, 2, pal.accent);
  px(ctx, -18, -20 + bob, 10, 4, pal.metal);
  px(ctx, 8, -20 - bob, 10, 4, pal.metal);
  px(ctx, -16, -18 + bob, 6, 2, pal.accent);
  px(ctx, 10, -18 - bob, 6, 2, pal.glow);
  px(ctx, -10, -42, 20, 3, pal.glow);
  px(ctx, -6, -40, 12, 2, pal.accent);
  px(ctx, -16, -16 + bob, 6, 2, pal.accent);
  px(ctx, 10, -16 - bob, 6, 2, pal.glow);
  px(ctx, -10, -44, 20, 3, pal.glow);
  px(ctx, -18, -14 + bob, 8, 3, pal.metal);
  px(ctx, 10, -14 - bob, 8, 3, pal.metal);
  px(ctx, -16, -12 + bob, 4, 2, pal.accent);
  px(ctx, 12, -12 - bob, 4, 2, pal.glow);
  px(ctx, -10, -46, 20, 3, pal.glow);
  px(ctx, -18, -10 + bob, 8, 3, pal.metal);
  px(ctx, 10, -10 - bob, 8, 3, pal.metal);
  px(ctx, -10, -48, 20, 3, pal.glow);
  px(ctx, -16, -6 + bob, 6, 3, pal.metal);
  px(ctx, 10, -6 - bob, 6, 3, pal.accent);
  px(ctx, -8, -62, 16, 3, pal.accent);
  px(ctx, -16, -4 + bob, 6, 3, pal.metal);
  px(ctx, 10, -4 - bob, 6, 3, pal.glow);
  px(ctx, -14, -2 + bob, 3, 2, pal.accent);
  px(ctx, 12, -2 - bob, 3, 2, pal.glow);
  px(ctx, -8, -64, 16, 2, pal.accent);

  px(ctx, -16, -6 + bob, 6, 3, pal.metal);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -14, -4 + bob, 3, 2, pal.accent);
  px(ctx, 12, -4 - bob, 3, 2, pal.glow);
  px(ctx, -8, -66, 16, 2, pal.accent);

  px(ctx, -16, -8 + bob, 6, 3, pal.metal);
  px(ctx, 10, -8 - bob, 6, 3, pal.glow);
  px(ctx, -14, -6 + bob, 3, 2, pal.accent);
  px(ctx, 12, -6 - bob, 3, 2, pal.glow);
  px(ctx, -8, -68, 16, 2, pal.accent);
  px(ctx, -18, -10 + bob, 8, 3, pal.metal);
  px(ctx, 10, -10 - bob, 8, 3, pal.glow);
  px(ctx, -16, -8 + bob, 4, 2, pal.accent);
  px(ctx, 12, -8 - bob, 4, 2, pal.glow);


  px(ctx, -18, -12 + bob, 8, 3, pal.metal);
  px(ctx, 10, -12 - bob, 8, 3, pal.glow);
  px(ctx, -16, -10 + bob, 4, 2, pal.accent);
  px(ctx, 12, -10 - bob, 4, 2, pal.glow);


  px(ctx, -18, -14 + bob, 8, 3, pal.metal);
  px(ctx, 10, -14 - bob, 8, 3, pal.glow);
  px(ctx, -16, -12 + bob, 4, 2, pal.accent);
  px(ctx, 12, -12 - bob, 4, 2, pal.glow);

  px(ctx, -10, -58, 20, 10, pal.metal);
  px(ctx, -8, -55, 6, 5, pal.glow);
  px(ctx, 2, -55, 6, 5, pal.glow);
  px(ctx, -6, -54, 2, 3, '#1a1420');
  px(ctx, 4, -54, 2, 3, '#1a1420');
  px(ctx, -18, -16 + bob, 8, 3, pal.metal);
  px(ctx, 10, -16 - bob, 8, 3, pal.glow);
  px(ctx, -16, -14 + bob, 4, 2, pal.accent);
  px(ctx, 12, -14 - bob, 4, 2, pal.glow);
  px(ctx, -18, -18 + bob, 8, 3, pal.metal);
  px(ctx, 10, -18 - bob, 8, 3, pal.glow);
  px(ctx, -16, -16 + bob, 4, 2, pal.accent);
  px(ctx, 12, -16 - bob, 4, 2, pal.glow);
  px(ctx, -18, -20 + bob, 8, 3, pal.metal);
  px(ctx, 10, -20 - bob, 8, 3, pal.glow);
  px(ctx, -16, -18 + bob, 4, 2, pal.accent);
  px(ctx, 12, -18 - bob, 4, 2, pal.glow);

  px(ctx, -18, -22 + bob, 8, 3, pal.metal);
  px(ctx, 10, -22 - bob, 8, 3, pal.glow);
  px(ctx, -16, -20 + bob, 4, 2, pal.accent);
  px(ctx, 12, -20 - bob, 4, 2, pal.glow);

  px(ctx, -18, -24 + bob, 8, 3, pal.metal);
  px(ctx, 10, -24 - bob, 8, 3, pal.glow);
  px(ctx, -16, -22 + bob, 4, 2, pal.accent);
  px(ctx, 12, -22 - bob, 4, 2, pal.glow);

  px(ctx, -18, -28 + bob, 8, 3, pal.metal);
  px(ctx, 10, -28 - bob, 8, 3, pal.glow);
  px(ctx, -16, -26 + bob, 4, 2, pal.accent);
  px(ctx, 12, -26 - bob, 4, 2, pal.glow);


  px(ctx, -18, -30 + bob, 8, 3, pal.metal);
  px(ctx, 10, -30 - bob, 8, 3, pal.glow);
  px(ctx, -16, -28 + bob, 4, 2, pal.accent);
  px(ctx, 12, -28 - bob, 4, 2, pal.glow);

  px(ctx, -18, -32 + bob, 8, 3, pal.metal);
  px(ctx, 10, -32 - bob, 8, 3, pal.glow);
  px(ctx, -16, -30 + bob, 4, 2, pal.accent);
  px(ctx, 12, -30 - bob, 4, 2, pal.glow);

  px(ctx, -10, -58, 20, 10, pal.metal);
  px(ctx, -8, -55, 6, 5, pal.glow);
  px(ctx, 2, -55, 6, 5, pal.glow);
  px(ctx, -6, -54, 2, 3, '#1a1420');
  px(ctx, 4, -54, 2, 3, '#1a1420');
  px(ctx, -16, -26 + bob, 6, 3, pal.metal);
  px(ctx, 10, -26 - bob, 6, 3, pal.glow);
  px(ctx, -14, -24 + bob, 3, 2, pal.accent);
  px(ctx, 12, -24 - bob, 3, 2, pal.glow);
  px(ctx, -10, -36, 20, 3, pal.accent);
  px(ctx, -6, -35, 12, 2, pal.glow);
  px(ctx, -18, -18, 8, 3, pal.metal);
  px(ctx, 10, -18, 8, 3, pal.glow);

  px(ctx, -12, -44, 24, 6, pal.metal);
  px(ctx, -6, -42, 12, 3, pal.accent);
  px(ctx, -3, -41, 6, 2, pal.glow);

  px(ctx, -12, -34, 24, 4, pal.accent);

  px(ctx, -20, -46, 8, 7, pal.metal);
  px(ctx, 12, -46, 8, 7, pal.metal);
  px(ctx, -18, -45, 4, 3, pal.accent);
  px(ctx, 14, -45, 4, 3, pal.glow);
  px(ctx, -6, -33, 12, 2, pal.glow);
  px(ctx, -18, -30, 8, 8, pal.metal);
  px(ctx, -22, -32, 8, 7, pal.metal);
  px(ctx, 14, -32, 8, 7, pal.metal);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.metal);
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, 10, -30, 8, 8, pal.metal);
  px(ctx, -10, -58, 20, 10, pal.metal);
  px(ctx, -8, -55, 6, 5, pal.glow);
  px(ctx, 2, -55, 6, 5, pal.glow);
  px(ctx, -6, -54, 2, 3, '#1a1420');
  px(ctx, 4, -54, 2, 3, '#1a1420');


  px(ctx, -22, -32, 8, 7, pal.metal);
  px(ctx, 14, -32, 8, 7, pal.metal);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.metal);
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, -26, -38, 12, 8, pal.metal);
  px(ctx, 14, -38, 12, 8, pal.metal);
  px(ctx, -24, -36, 8, 4, pal.accent);
  px(ctx, 16, -36, 8, 4, pal.glow);
  px(ctx, -22, -34, 4, 2, pal.metal);
  px(ctx, 18, -34, 4, 2, pal.glow);
  px(ctx, -25, -40, 10, 3, pal.secondary);
  px(ctx, 15, -40, 10, 3, pal.secondary);

  px(ctx, -28, -44, 12, 8, pal.metal);
  px(ctx, 16, -44, 12, 8, pal.metal);
  px(ctx, -26, -42, 8, 4, pal.accent);
  px(ctx, 18, -42, 8, 4, pal.glow);
  px(ctx, -24, -41, 4, 2, pal.metal);
  px(ctx, 20, -41, 4, 2, pal.glow);
  px(ctx, -27, -46, 10, 3, pal.secondary);
  px(ctx, 17, -46, 10, 3, pal.secondary);

  px(ctx, -12, -50, 24, 6, pal.metal);
  px(ctx, -10, -48, 20, 3, pal.accent);
  px(ctx, -8, -47, 16, 2, pal.glow);
  px(ctx, -14, -52, 8, 4, pal.secondary);
  px(ctx, 6, -52, 8, 4, pal.secondary);
  px(ctx, -4, -49, 8, 2, pal.glow);

  px(ctx, -10, -58, 20, 10, pal.metal);
  px(ctx, -8, -55, 6, 5, pal.glow);
  px(ctx, 2, -55, 6, 5, pal.glow);
  px(ctx, -6, -54, 2, 3, '#1a1420');
  px(ctx, 4, -54, 2, 3, '#1a1420');

  px(ctx, -16, -48, 6, 5, pal.metal);
  px(ctx, 10, -48, 6, 5, pal.metal);
  px(ctx, -14, -46, 3, 3, pal.accent);
  px(ctx, 12, -46, 3, 3, pal.glow);
  px(ctx, -5, -46, 10, 3, pal.metal);
  px(ctx, -2, -45, 4, 2, pal.glow);
  px(ctx, -20, -52, 7, 6, pal.metal);
  px(ctx, 13, -52, 7, 6, pal.metal);
  px(ctx, -18, -50, 4, 3, pal.accent);
  px(ctx, 14, -50, 4, 3, pal.glow);

  px(ctx, -22, -58, 7, 6, pal.metal);
  px(ctx, 15, -58, 7, 6, pal.metal);
  px(ctx, -20, -56, 4, 3, pal.accent);
  px(ctx, 16, -56, 4, 3, pal.glow);

  px(ctx, -18, -60, 6, 4, pal.metal);
  px(ctx, 12, -60, 6, 4, pal.metal);
  px(ctx, -16, -59, 3, 2, pal.glow);
  px(ctx, 14, -59, 3, 2, pal.glow);


  px(ctx, -24, -64, 7, 8, pal.metal);
  px(ctx, 17, -64, 7, 8, pal.metal);
  px(ctx, -22, -62, 3, 4, pal.accent);
  px(ctx, 19, -62, 3, 4, pal.glow);

  px(ctx, -10, -58, 20, 10, pal.metal);
  px(ctx, -8, -55, 6, 5, pal.glow);
  px(ctx, 2, -55, 6, 5, pal.glow);
  px(ctx, -6, -54, 2, 3, '#1a1420');
  px(ctx, 4, -54, 2, 3, '#1a1420');

  px(ctx, -6, -48, 12, 4, pal.metal);
  px(ctx, -3, -47, 6, 3, pal.accent);
  px(ctx, -1, -46, 2, 2, pal.glow);

  px(ctx, -6, -42, 12, 3, pal.metal);
  px(ctx, -3, -41, 6, 2, pal.accent);
  px(ctx, -1, -40, 2, 1, pal.glow);

  px(ctx, -6, -36, 12, 3, pal.metal);
  px(ctx, -3, -35, 6, 2, pal.accent);
  px(ctx, -1, -34, 2, 1, pal.glow);

  px(ctx, -6, -30, 12, 3, pal.metal);
  px(ctx, -3, -29, 6, 2, pal.accent);
  px(ctx, -1, -28, 2, 1, pal.glow);

  px(ctx, -16, -26, 12, 4, pal.metal);
  px(ctx, 4, -26, 12, 4, pal.metal);
  px(ctx, -14, -25, 8, 2, pal.accent);
  px(ctx, 6, -25, 8, 2, pal.glow);
  px(ctx, -6, -22, 12, 6, pal.metal);
  px(ctx, -4, -21, 8, 4, pal.accent);
  px(ctx, -2, -20, 4, 2, pal.glow);
  px(ctx, -16, -18, 12, 4, pal.metal);
  px(ctx, 4, -18, 12, 4, pal.metal);
  px(ctx, -14, -17, 8, 2, pal.accent);
  px(ctx, 6, -17, 8, 2, pal.glow);
  px(ctx, -6, -16, 12, 2, pal.glow);

  px(ctx, -14, -14, 10, 4, pal.metal);
  px(ctx, 4, -14, 10, 4, pal.metal);
  px(ctx, -12, -13, 6, 2, pal.accent);
  px(ctx, 6, -13, 6, 2, pal.glow);
  px(ctx, -4, -12, 8, 2, pal.glow);

  px(ctx, -12, -10, 8, 3, pal.metal);
  px(ctx, 4, -10, 8, 3, pal.metal);
  px(ctx, -10, -9, 5, 2, pal.accent);
  px(ctx, 6, -9, 5, 2, pal.glow);
  px(ctx, -2, -8, 4, 2, pal.glow);

  px(ctx, -10, -6, 7, 3, pal.metal);
  px(ctx, 4, -6, 7, 3, pal.metal);
  px(ctx, -8, -5, 4, 2, pal.accent);
  px(ctx, 6, -5, 4, 2, pal.glow);
  px(ctx, -2, -4, 4, 2, pal.glow);

  px(ctx, -8, -2, 6, 3, pal.metal);
  px(ctx, 4, -2, 6, 3, pal.metal);
  px(ctx, -6, -1, 3, 2, pal.accent);
  px(ctx, 6, -1, 3, 2, pal.glow);
  px(ctx, -2, 0, 4, 2, pal.glow);

  px(ctx, -7, 2, 5, 2, pal.metal);
  px(ctx, 3, 2, 5, 2, pal.metal);
  px(ctx, -5, 3, 3, 1, pal.accent);
  px(ctx, 5, 3, 3, 1, pal.glow);
  px(ctx, -2, 3, 4, 1, pal.glow);



  px(ctx, -6, 5, 5, 2, pal.metal);
  px(ctx, 3, 5, 5, 2, pal.metal);
  px(ctx, -5, 6, 3, 1, pal.accent);
  px(ctx, 5, 6, 3, 1, pal.glow);
  px(ctx, -2, 6, 4, 1, pal.glow);

  px(ctx, -18, -10, 10, 6, pal.metal);
  px(ctx, 8, -10, 10, 6, pal.metal);
  px(ctx, -16, -8, 6, 3, pal.accent);
  px(ctx, 10, -8, 6, 3, pal.glow);
  px(ctx, -14, -6, 4, 2, pal.glow);
  px(ctx, 12, -6, 4, 2, pal.glow);

  px(ctx, -12, -60, 24, 14, pal.metal);
  px(ctx, -9, -56, 7, 6, pal.glow);
  px(ctx, 2, -56, 7, 6, pal.glow);
  px(ctx, -7, -55, 4, 4, '#1a1420');
  px(ctx, 4, -55, 4, 4, '#1a1420');
  px(ctx, -6, -54, 2, 2, '#ffffff');
  px(ctx, 5, -54, 2, 2, '#ffffff');

}


function drawSkyMonk(ctx, pal, bob, slash, t) {
  const sash = Math.sin(t * 7) * 3.4;
  px(ctx, -24, -46, 12, 36, pal.cape);
  px(ctx, 12 + sash, -44, 14, 38, pal.accent);
  px(ctx, 20 + sash, -16, 12, 18, pal.glow);
  px(ctx, -22, -16, 10, 14, shade(pal.cape, 18));
  px(ctx, 16 + sash, -48, 8, 8, pal.glow);
  legs(ctx, { ...pal, secondary: shade(pal.primary, -18) }, bob, false, 18);
  px(ctx, -12, -8 + bob, 10, 5, pal.accent);
  px(ctx, 2, -8 - bob, 10, 5, pal.accent);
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
  px(ctx, -8, -70, 16, 8, pal.accent);
  px(ctx, -5, -78, 10, 8, pal.glow);
  px(ctx, -2, -84, 5, 6, '#fff1c2');
  px(ctx, -12, -66, 6, 6, pal.secondary);
  px(ctx, 6, -66, 6, 6, pal.secondary);
  px(ctx, -8, -66, 16, 3, pal.secondary);
  px(ctx, 16, -32, 20, 7, pal.skin);
  px(ctx, 32, -34, 8, 8, pal.skin);
  const bead = Math.sin(t * 8) * 1.2;
  px(ctx, 14, -28 + bead, 4, 18, pal.secondary);
  px(ctx, 15, -26 + bead, 5, 5, pal.accent);
  px(ctx, 16, -20 + bead, 5, 5, pal.glow);
  px(ctx, 15, -14 + bead, 5, 5, pal.accent);
  px(ctx, 16, -8 + bead, 5, 5, pal.glow);
  px(ctx, -28, -54, 12, 8, pal.glow);
  px(ctx, -32, -48, 8, 6, '#fff1c2');
  px(ctx, -8, -82, 16, 4, pal.secondary);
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
  px(ctx, -36, -62, 10, 10, pal.glow);
  px(ctx, -40, -54, 8, 8, '#fff1c2');
  px(ctx, 8, -86, 8, 8, pal.accent);
  px(ctx, 10, -92, 6, 8, pal.glow);
  px(ctx, -8, -90, 16, 8, pal.secondary);
  px(ctx, -6, -98, 12, 10, pal.glow);
  px(ctx, -4, -106, 8, 8, '#fff1c2');
  px(ctx, 28, -40, 10, 6, pal.skin);
  px(ctx, 36, -42, 6, 6, pal.skin);
  px(ctx, -30, -40, 8, 6, pal.glow);
  px(ctx, 14, -52, 18, 4, pal.accent);
  px(ctx, -8, -112, 16, 8, pal.glow);
  px(ctx, -4, -118, 8, 8, '#fff1c2');
  px(ctx, 34, -28, 10, 8, pal.skin);
  px(ctx, -16, -48, 8, 6, pal.accent);
  px(ctx, 8, -48, 8, 6, pal.glow);
  px(ctx, -6, -36, 12, 3, pal.glow);
  px(ctx, 20, -48, 6, 6, pal.accent);
  px(ctx, -20, -36, 7, 8, pal.accent);
  px(ctx, 13, -36, 7, 8, pal.glow);
  px(ctx, -18, -34, 4, 4, pal.glow);
  px(ctx, 15, -34, 4, 4, pal.accent);
  px(ctx, -6, -72, 12, 3, pal.secondary);
  px(ctx, -18, -48, 6, 10, pal.accent);
  px(ctx, 12, -48, 6, 10, pal.glow);
  px(ctx, -10, -20, 8, 5, pal.accent);
  px(ctx, 2, -20, 8, 5, pal.accent);
  px(ctx, 22, -46, 10, 6, pal.skin);
  px(ctx, -8, -68, 16, 8, pal.accent);
  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -5, -51, 1, 1, '#ffffff');
  px(ctx, 3, -51, 1, 1, '#ffffff');
  px(ctx, -4, -78, 8, 10, pal.glow);
  px(ctx, -2, -88, 5, 10, '#fff1c2');
  px(ctx, -10, -72, 20, 4, pal.accent);
  px(ctx, -6, -70, 12, 2, pal.glow);
  px(ctx, 18, -26, 8, 8, pal.accent);
  px(ctx, 22, -20, 6, 6, pal.glow);
  px(ctx, -34, -58, 8, 8, pal.glow);
  px(ctx, 18, -52, 10, 8, '#fff1c2');
  px(ctx, -6, -122, 12, 8, pal.accent);
  px(ctx, 30, -12 + bead, 4, 4, pal.glow);
  px(ctx, -16, -30, 6, 6, pal.accent);
  px(ctx, -8, -78, 16, 3, pal.glow);
  px(ctx, 24, -24, 6, 8, pal.accent);
  px(ctx, -28, -24, 6, 8, pal.glow);
  px(ctx, -6, -40, 12, 3, pal.glow);
  px(ctx, 20, -36, 6, 6, pal.accent);
  px(ctx, -22, -40, 6, 6, pal.glow);
  px(ctx, -8, -44, 16, 3, pal.glow);
  px(ctx, 24, -30, 8, 6, pal.skin);
  px(ctx, 30, -32, 6, 6, pal.skin);
  px(ctx, -18, -28, 6, 6, pal.accent);
  px(ctx, 12, -28, 6, 6, pal.glow);
  px(ctx, -6, -126, 12, 6, pal.accent);
  px(ctx, -4, -130, 8, 6, pal.glow);
  px(ctx, 6, -96, 6, 10, pal.accent);
  px(ctx, 8, -104, 5, 10, pal.glow);
  px(ctx, 28, -20 + bead, 4, 4, pal.glow);
  px(ctx, -14, -46, 28, 4, pal.accent);
  px(ctx, -10, -44, 20, 2, pal.glow);
  px(ctx, -18, -22, 6, 6, pal.glow);
  px(ctx, 12, -22, 6, 6, pal.accent);
  px(ctx, 22, -28, 8, 8, pal.skin);
  px(ctx, -8, -48, 16, 4, pal.accent);
  px(ctx, -4, -46, 8, 2, pal.glow);
  px(ctx, 18, -24, 6, 6, pal.glow);
  px(ctx, -12, -16 + bob, 6, 3, pal.accent);
  px(ctx, 6, -16 - bob, 6, 3, pal.glow);
  px(ctx, -18, -34, 6, 8, pal.accent);
  px(ctx, 12, -34, 6, 8, pal.glow);
  px(ctx, -16, -32, 3, 4, pal.metal);
  px(ctx, 14, -32, 3, 4, pal.metal);
  px(ctx, -14, -18 + bob, 6, 3, pal.accent);
  px(ctx, 8, -18 - bob, 6, 3, pal.glow);
  px(ctx, -12, -16 + bob, 3, 2, pal.glow);
  px(ctx, 10, -16 - bob, 3, 2, pal.accent);
  px(ctx, -8, -50, 16, 3, pal.accent);
  px(ctx, 20, -26, 6, 6, pal.glow);
  px(ctx, -14, -20 + bob, 6, 3, pal.accent);
  px(ctx, 8, -20 - bob, 6, 3, pal.glow);
  px(ctx, -12, -18 + bob, 3, 2, pal.glow);
  px(ctx, 10, -18 - bob, 3, 2, pal.accent);
  px(ctx, -8, -52, 16, 3, pal.accent);
  px(ctx, 18, -24, 6, 6, pal.glow);
  px(ctx, -12, -16 + bob, 6, 3, pal.accent);
  px(ctx, 6, -16 - bob, 6, 3, pal.glow);
  px(ctx, -8, -54, 16, 3, pal.accent);
  px(ctx, -14, -14 + bob, 6, 3, pal.accent);
  px(ctx, 8, -14 - bob, 6, 3, pal.glow);
  px(ctx, -12, -12 + bob, 3, 2, pal.glow);
  px(ctx, 10, -12 - bob, 3, 2, pal.accent);
  px(ctx, -8, -56, 16, 3, pal.accent);
  px(ctx, -14, -10 + bob, 6, 3, pal.accent);
  px(ctx, 8, -10 - bob, 6, 3, pal.glow);
  px(ctx, -8, -58, 16, 3, pal.accent);
  px(ctx, -16, -6 + bob, 6, 3, pal.accent);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -8, -62, 16, 3, pal.glow);
  px(ctx, -16, -4 + bob, 6, 3, pal.metal);
  px(ctx, 10, -4 - bob, 6, 3, pal.glow);
  px(ctx, -14, -2 + bob, 3, 2, pal.accent);
  px(ctx, 12, -2 - bob, 3, 2, pal.glow);
  px(ctx, -8, -64, 16, 2, pal.accent);

  px(ctx, -16, -6 + bob, 6, 3, pal.metal);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -14, -4 + bob, 3, 2, pal.accent);
  px(ctx, 12, -4 - bob, 3, 2, pal.glow);
  px(ctx, -8, -66, 16, 2, pal.accent);

  px(ctx, -16, -8 + bob, 6, 3, pal.metal);
  px(ctx, 10, -8 - bob, 6, 3, pal.glow);
  px(ctx, -14, -6 + bob, 3, 2, pal.accent);
  px(ctx, 12, -6 - bob, 3, 2, pal.glow);
  px(ctx, -8, -68, 16, 2, pal.accent);
  px(ctx, -16, -10 + bob, 6, 3, pal.metal);
  px(ctx, 10, -10 - bob, 6, 3, pal.glow);
  px(ctx, -14, -8 + bob, 3, 2, pal.accent);
  px(ctx, 12, -8 - bob, 3, 2, pal.glow);

  px(ctx, -16, -12 + bob, 6, 3, pal.metal);
  px(ctx, 10, -12 - bob, 6, 3, pal.glow);
  px(ctx, -14, -10 + bob, 3, 2, pal.accent);
  px(ctx, 12, -10 - bob, 3, 2, pal.glow);

  px(ctx, -16, -14 + bob, 6, 3, pal.metal);
  px(ctx, 10, -14 - bob, 6, 3, pal.glow);
  px(ctx, -14, -12 + bob, 3, 2, pal.accent);
  px(ctx, 12, -12 - bob, 3, 2, pal.glow);

  face(ctx, pal, -54);
  px(ctx, -5, -49, 3, 3, '#1a1420');
  px(ctx, 2, -49, 3, 3, '#1a1420');
  px(ctx, -4, -48, 1, 1, '#ffffff');
  px(ctx, 3, -48, 1, 1, '#ffffff');
  px(ctx, -16, -16 + bob, 6, 3, pal.metal);
  px(ctx, 10, -16 - bob, 6, 3, pal.glow);
  px(ctx, -14, -14 + bob, 3, 2, pal.accent);
  px(ctx, 12, -14 - bob, 3, 2, pal.glow);
  px(ctx, -16, -18 + bob, 6, 3, pal.metal);
  px(ctx, 10, -18 - bob, 6, 3, pal.glow);
  px(ctx, -14, -16 + bob, 3, 2, pal.accent);
  px(ctx, 12, -16 - bob, 3, 2, pal.glow);
  px(ctx, -16, -20 + bob, 6, 3, pal.metal);
  px(ctx, 10, -20 - bob, 6, 3, pal.glow);
  px(ctx, -14, -18 + bob, 3, 2, pal.accent);
  px(ctx, 12, -18 - bob, 3, 2, pal.glow);

  px(ctx, -16, -22 + bob, 6, 3, pal.metal);
  px(ctx, 10, -22 - bob, 6, 3, pal.glow);
  px(ctx, -14, -20 + bob, 3, 2, pal.accent);
  px(ctx, 12, -20 - bob, 3, 2, pal.glow);

  px(ctx, -16, -24 + bob, 6, 3, pal.metal);
  px(ctx, 10, -24 - bob, 6, 3, pal.glow);
  px(ctx, -14, -22 + bob, 3, 2, pal.accent);
  px(ctx, 12, -22 - bob, 3, 2, pal.glow);

  px(ctx, -16, -28 + bob, 6, 3, pal.metal);
  px(ctx, 10, -28 - bob, 6, 3, pal.glow);
  px(ctx, -14, -26 + bob, 3, 2, pal.accent);
  px(ctx, 12, -26 - bob, 3, 2, pal.glow);


  px(ctx, -16, -30 + bob, 6, 3, pal.metal);
  px(ctx, 10, -30 - bob, 6, 3, pal.glow);
  px(ctx, -14, -28 + bob, 3, 2, pal.accent);
  px(ctx, 12, -28 - bob, 3, 2, pal.glow);

  px(ctx, -16, -32 + bob, 6, 3, pal.metal);
  px(ctx, 10, -32 - bob, 6, 3, pal.glow);
  px(ctx, -14, -30 + bob, 3, 2, pal.accent);
  px(ctx, 12, -30 - bob, 3, 2, pal.glow);

  face(ctx, pal, -54);
  px(ctx, -5, -49, 3, 3, '#1a1420');
  px(ctx, 2, -49, 3, 3, '#1a1420');
  px(ctx, -4, -48, 1, 1, '#ffffff');
  px(ctx, 3, -48, 1, 1, '#ffffff');
  px(ctx, -16, -26 + bob, 6, 3, pal.metal);
  px(ctx, 10, -26 - bob, 6, 3, pal.glow);
  px(ctx, -14, -24 + bob, 3, 2, pal.accent);
  px(ctx, 12, -24 - bob, 3, 2, pal.glow);
  px(ctx, -8, -32, 16, 3, pal.accent);
  px(ctx, -4, -31, 8, 2, pal.glow);
  px(ctx, -16, -18, 6, 3, pal.metal);
  px(ctx, 10, -18, 6, 3, pal.glow);

  px(ctx, -10, -42, 20, 5, pal.primary);
  px(ctx, -6, -40, 12, 3, pal.accent);
  px(ctx, -3, -39, 6, 2, pal.glow);

  px(ctx, -10, -34, 20, 4, pal.accent);

  px(ctx, -20, -46, 8, 7, pal.primary);
  px(ctx, 12, -46, 8, 7, pal.primary);
  px(ctx, -18, -45, 4, 3, pal.accent);
  px(ctx, 14, -45, 4, 3, pal.glow);
  px(ctx, -4, -33, 8, 2, pal.glow);
  px(ctx, -16, -30, 6, 8, pal.metal);
  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, 10, -30, 6, 8, pal.metal);
  face(ctx, pal, -54);
  px(ctx, -5, -49, 3, 3, '#1a1420');
  px(ctx, 2, -49, 3, 3, '#1a1420');
  px(ctx, -4, -48, 1, 1, '#ffffff');
  px(ctx, 3, -48, 1, 1, '#ffffff');


  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, -24, -38, 10, 8, pal.primary);
  px(ctx, 14, -38, 10, 8, pal.primary);
  px(ctx, -22, -36, 6, 4, pal.accent);
  px(ctx, 16, -36, 6, 4, pal.glow);
  px(ctx, -20, -34, 3, 2, pal.primary);
  px(ctx, 18, -34, 3, 2, pal.glow);
  px(ctx, -23, -40, 8, 3, pal.secondary);
  px(ctx, 15, -40, 8, 3, pal.secondary);

  px(ctx, -26, -44, 10, 8, pal.primary);
  px(ctx, 16, -44, 10, 8, pal.primary);
  px(ctx, -24, -42, 6, 4, pal.accent);
  px(ctx, 18, -42, 6, 4, pal.glow);
  px(ctx, -22, -41, 3, 2, pal.primary);
  px(ctx, 20, -41, 3, 2, pal.glow);
  px(ctx, -25, -46, 8, 3, pal.secondary);
  px(ctx, 17, -46, 8, 3, pal.secondary);

  px(ctx, -12, -50, 24, 6, pal.primary);
  px(ctx, -10, -48, 20, 3, pal.accent);
  px(ctx, -8, -47, 16, 2, pal.glow);
  px(ctx, -14, -52, 8, 4, pal.secondary);
  px(ctx, 6, -52, 8, 4, pal.secondary);
  px(ctx, -4, -49, 8, 2, pal.glow);

  px(ctx, -5, -49, 3, 3, '#1a1420');
  px(ctx, 2, -49, 3, 3, '#1a1420');
  px(ctx, -4, -48, 1, 1, '#ffffff');
  px(ctx, 3, -48, 1, 1, '#ffffff');

  px(ctx, -16, -44, 6, 5, pal.primary);
  px(ctx, 10, -44, 6, 5, pal.primary);
  px(ctx, -14, -42, 3, 3, pal.accent);
  px(ctx, 12, -42, 3, 3, pal.glow);
  px(ctx, -5, -42, 10, 3, pal.primary);
  px(ctx, -2, -41, 4, 2, pal.glow);
  px(ctx, -18, -46, 6, 5, pal.primary);
  px(ctx, 12, -46, 6, 5, pal.primary);
  px(ctx, -16, -44, 3, 3, pal.accent);
  px(ctx, 14, -44, 3, 3, pal.glow);

  px(ctx, -20, -52, 6, 5, pal.primary);
  px(ctx, 14, -52, 6, 5, pal.primary);
  px(ctx, -18, -50, 3, 3, pal.accent);
  px(ctx, 16, -50, 3, 3, pal.glow);

  px(ctx, -18, -60, 6, 4, pal.primary);
  px(ctx, 12, -60, 6, 4, pal.primary);
  px(ctx, -16, -59, 3, 2, pal.glow);
  px(ctx, 14, -59, 3, 2, pal.glow);


  px(ctx, -24, -62, 7, 8, pal.primary);
  px(ctx, 17, -62, 7, 8, pal.primary);
  px(ctx, -22, -60, 3, 4, pal.accent);
  px(ctx, 19, -60, 3, 4, pal.glow);

  px(ctx, -5, -49, 3, 3, '#1a1420');
  px(ctx, 2, -49, 3, 3, '#1a1420');
  px(ctx, -4, -48, 1, 1, '#ffffff');
  px(ctx, 3, -48, 1, 1, '#ffffff');

  px(ctx, -5, -44, 10, 4, pal.skin);
  px(ctx, -2, -43, 4, 3, pal.accent);
  px(ctx, -1, -42, 2, 2, pal.glow);

  px(ctx, -5, -38, 10, 3, pal.skin);
  px(ctx, -3, -37, 6, 2, pal.accent);
  px(ctx, -1, -36, 2, 1, pal.glow);

  px(ctx, -5, -32, 10, 3, pal.skin);
  px(ctx, -3, -31, 6, 2, pal.accent);
  px(ctx, -1, -30, 2, 1, pal.glow);

  px(ctx, -5, -26, 10, 3, pal.skin);
  px(ctx, -3, -25, 6, 2, pal.accent);
  px(ctx, -1, -24, 2, 1, pal.glow);

  px(ctx, -14, -22, 10, 4, pal.primary);
  px(ctx, 4, -22, 10, 4, pal.primary);
  px(ctx, -12, -21, 6, 2, pal.accent);
  px(ctx, 6, -21, 6, 2, pal.glow);
  px(ctx, -5, -18, 10, 5, pal.primary);
  px(ctx, -3, -17, 6, 3, pal.accent);
  px(ctx, -1, -16, 2, 2, pal.glow);
  px(ctx, -14, -14, 10, 4, pal.primary);
  px(ctx, 4, -14, 10, 4, pal.primary);
  px(ctx, -12, -13, 6, 2, pal.accent);
  px(ctx, 6, -13, 6, 2, pal.glow);
  px(ctx, -4, -12, 8, 2, pal.glow);

  px(ctx, -12, -10, 8, 4, pal.primary);
  px(ctx, 4, -10, 8, 4, pal.primary);
  px(ctx, -10, -9, 5, 2, pal.accent);
  px(ctx, 6, -9, 5, 2, pal.glow);
  px(ctx, -3, -8, 6, 2, pal.glow);

  px(ctx, -10, -6, 7, 3, pal.primary);
  px(ctx, 4, -6, 7, 3, pal.primary);
  px(ctx, -8, -5, 4, 2, pal.accent);
  px(ctx, 6, -5, 4, 2, pal.glow);
  px(ctx, -2, -4, 4, 2, pal.glow);

  px(ctx, -8, -2, 6, 2, pal.primary);
  px(ctx, 4, -2, 6, 2, pal.primary);
  px(ctx, -6, -1, 3, 2, pal.accent);
  px(ctx, 6, -1, 3, 2, pal.glow);
  px(ctx, -2, 0, 4, 2, pal.glow);

  px(ctx, -8, 2, 6, 2, pal.primary);
  px(ctx, 4, 2, 6, 2, pal.primary);
  px(ctx, -6, 3, 3, 1, pal.accent);
  px(ctx, 6, 3, 3, 1, pal.glow);
  px(ctx, -2, 3, 4, 1, pal.glow);

  px(ctx, -7, 4, 5, 1, pal.primary);
  px(ctx, 3, 4, 5, 1, pal.primary);
  px(ctx, -5, 5, 3, 1, pal.accent);
  px(ctx, 5, 5, 3, 1, pal.glow);
  px(ctx, -2, 5, 4, 1, pal.glow);



  px(ctx, -6, 5, 5, 2, pal.primary);
  px(ctx, 3, 5, 5, 2, pal.primary);
  px(ctx, -5, 6, 3, 1, pal.accent);
  px(ctx, 5, 6, 3, 1, pal.glow);
  px(ctx, -2, 6, 4, 1, pal.glow);

  px(ctx, -18, -10, 10, 6, pal.primary);
  px(ctx, 8, -10, 10, 6, pal.primary);
  px(ctx, -16, -8, 6, 3, pal.accent);
  px(ctx, 10, -8, 6, 3, pal.glow);
  px(ctx, -14, -6, 4, 2, pal.glow);
  px(ctx, 12, -6, 4, 2, pal.glow);

  px(ctx, -5, -49, 3, 3, '#1a1420');
  px(ctx, 2, -49, 3, 3, '#1a1420');
  px(ctx, -4, -48, 1, 1, '#ffffff');
  px(ctx, 3, -48, 1, 1, '#ffffff');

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
  px(ctx, -22, -80, 44, 18, pal.primary);
  px(ctx, -16, -94, 32, 16, pal.glow);
  px(ctx, -10, -106, 20, 14, '#ffffff');
  px(ctx, -5, -116, 10, 10, pal.accent);
  px(ctx, -2, -122, 5, 7, '#ffffff');
  px(ctx, -22, -80, 8, 10, pal.accent);
  px(ctx, 14, -80, 8, 10, pal.accent);
  px(ctx, -8, -90, 16, 4, pal.glow);
  px(ctx, -18, -74, 7, 12, pal.secondary);
  px(ctx, 11, -74, 7, 12, pal.secondary);
  px(ctx, -10, -70, 20, 3, pal.accent);
  px(ctx, -20, -60, 8, 10, pal.glow);
  px(ctx, 12, -60, 8, 10, pal.accent);
  px(ctx, -8, -38, 16, 5, pal.glow);
  px(ctx, 22, -62, 6, 50, pal.metal);
  px(ctx, 16, -36, 8, 6, pal.skin);
  px(ctx, 16, -78, 20, 18, pal.glow);
  px(ctx, 19, -74, 14, 11, '#ffffff');
  px(ctx, 22, -68, 8, 6, pal.accent);
  px(ctx, 24, -84, 6, 6, pal.glow);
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
  px(ctx, -4, -130, 8, 8, '#ffffff');
  px(ctx, -1, -138, 4, 8, pal.accent);
  px(ctx, -26, -88, 8, 8, pal.glow);
  px(ctx, 18, -88, 8, 8, pal.accent);
  px(ctx, -8, -128, 6, 6, pal.glow);
  px(ctx, -6, -134, 4, 5, '#ffffff');
  px(ctx, -28, -70, 10, 8, pal.glow);
  px(ctx, 18, -70, 10, 8, pal.accent);
  px(ctx, 22, -86, 8, 10, pal.primary);
  px(ctx, 26, -90, 8, 8, pal.glow);
  px(ctx, 24, -94, 6, 6, pal.glow);
  px(ctx, 22, -92, 8, 8, pal.glow);
  px(ctx, 24, -90, 4, 4, '#ffffff');
  px(ctx, -12, -48, 24, 4, pal.glow);
  px(ctx, 20, -50, 6, 10, pal.accent);
  px(ctx, -6, -136, 12, 8, '#ffffff');
  px(ctx, -2, -144, 5, 8, pal.accent);
  px(ctx, 16, -96, 8, 10, pal.primary);
  px(ctx, 18, -100, 10, 10, pal.glow);
  px(ctx, -18, -48, 8, 6, pal.accent);
  px(ctx, 10, -48, 8, 6, pal.glow);
  px(ctx, -6, -42, 12, 3, '#ffffff');
  px(ctx, 20, -44, 6, 8, pal.accent);
  px(ctx, -22, -36, 6, 8, pal.glow);
  px(ctx, -10, -100, 20, 4, pal.glow);
  px(ctx, -6, -108, 12, 4, '#ffffff');
  px(ctx, 24, -72, 6, 10, pal.accent);
  px(ctx, -28, -64, 6, 10, pal.glow);
  px(ctx, 18, -40, 8, 4, pal.accent);
  px(ctx, -24, -86, 10, 8, pal.primary);
  px(ctx, 14, -86, 10, 8, pal.secondary);
  px(ctx, -8, -44, 16, 4, '#7ae0ff');
  px(ctx, 20, -58, 6, 12, pal.glow);
  px(ctx, -10, -62, 20, 8, pal.secondary);
  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -5, -51, 1, 1, '#ffffff');
  px(ctx, 3, -51, 1, 1, '#ffffff');
  px(ctx, -8, -78, 16, 10, pal.primary);
  px(ctx, -6, -90, 12, 12, pal.glow);
  px(ctx, -4, -102, 8, 10, '#ffffff');
  px(ctx, -2, -112, 5, 10, pal.accent);
  px(ctx, -4, -122, 8, 12, pal.glow);
  px(ctx, -2, -132, 5, 10, '#ffffff');
  px(ctx, -12, -70, 24, 5, pal.primary);
  px(ctx, -8, -68, 16, 3, pal.glow);
  px(ctx, 18, -70, 8, 12, pal.accent);
  px(ctx, 20, -76, 4, 6, '#ffffff');
  px(ctx, -30, -78, 6, 8, pal.glow);
  px(ctx, 14, -100, 12, 12, pal.primary);
  px(ctx, 18, -104, 8, 8, pal.glow);
  px(ctx, 16, -108, 6, 8, '#ffffff');
  px(ctx, 14, -104, 10, 8, pal.glow);
  px(ctx, 26, -40 + drip, 3, 6, pal.glow);
  px(ctx, -8, -140, 6, 6, pal.accent);
  px(ctx, 18, -28, 4, 4, '#ffffff');
  px(ctx, -10, -72, 20, 3, pal.glow);
  px(ctx, 22, -82, 6, 8, pal.accent);
  px(ctx, -6, -20, 12, 3, pal.glow);
  px(ctx, 20, -50, 6, 8, pal.glow);
  px(ctx, -26, -48, 6, 8, pal.accent);
  px(ctx, -4, -140, 8, 4, '#ffffff');
  px(ctx, -8, -46, 16, 3, '#7ae0ff');
  px(ctx, 22, -54, 6, 10, pal.glow);
  px(ctx, -24, -40, 6, 8, pal.accent);
  px(ctx, 18, -36, 6, 6, pal.glow);
  px(ctx, -6, -142, 12, 4, '#ffffff');
  px(ctx, -2, -148, 5, 6, pal.accent);
  px(ctx, 20, -64, 6, 8, pal.accent);
  px(ctx, -12, -46, 24, 4, '#7ae0ff');
  px(ctx, -8, -44, 16, 2, pal.glow);
  px(ctx, 22, -58, 8, 10, pal.glow);
  px(ctx, 24, -64, 4, 6, '#ffffff');
  px(ctx, -16, -22, 6, 6, pal.accent);
  px(ctx, 10, -22, 6, 6, pal.glow);
  px(ctx, -10, -50, 20, 4, '#7ae0ff');
  px(ctx, 20, -52, 6, 8, pal.glow);
  px(ctx, -12, -16 + bob, 6, 3, pal.accent);
  px(ctx, 6, -16 - bob, 6, 3, pal.glow);
  px(ctx, 22, -70, 6, 6, pal.glow);
  px(ctx, 24, -68, 3, 3, '#ffffff');
  px(ctx, -16, -28, 6, 6, pal.accent);
  px(ctx, 10, -28, 6, 6, pal.glow);
  px(ctx, -14, -18 + bob, 6, 3, pal.accent);
  px(ctx, 8, -18 - bob, 6, 3, pal.glow);
  px(ctx, -12, -16 + bob, 3, 2, '#7ae0ff');
  px(ctx, 10, -16 - bob, 3, 2, pal.glow);
  px(ctx, -8, -52, 16, 3, '#7ae0ff');
  px(ctx, 22, -66, 6, 6, pal.glow);
  px(ctx, -14, -20 + bob, 6, 3, pal.accent);
  px(ctx, 8, -20 - bob, 6, 3, pal.glow);
  px(ctx, -12, -18 + bob, 3, 2, '#7ae0ff');
  px(ctx, 10, -18 - bob, 3, 2, pal.glow);
  px(ctx, -8, -54, 16, 3, '#7ae0ff');
  px(ctx, 20, -64, 6, 6, pal.glow);
  px(ctx, -12, -16 + bob, 6, 3, '#7ae0ff');
  px(ctx, 6, -16 - bob, 6, 3, pal.glow);
  px(ctx, -8, -56, 16, 3, pal.glow);
  px(ctx, -14, -14 + bob, 6, 3, '#7ae0ff');
  px(ctx, 8, -14 - bob, 6, 3, pal.glow);
  px(ctx, -12, -12 + bob, 3, 2, pal.glow);
  px(ctx, 10, -12 - bob, 3, 2, '#7ae0ff');
  px(ctx, -8, -58, 16, 3, pal.glow);
  px(ctx, -14, -10 + bob, 6, 3, '#7ae0ff');
  px(ctx, 8, -10 - bob, 6, 3, pal.glow);
  px(ctx, -8, -60, 16, 3, pal.glow);
  px(ctx, -16, -6 + bob, 6, 3, '#7ae0ff');
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -8, -62, 16, 3, pal.glow);

  px(ctx, -16, -12 + bob, 6, 3, pal.metal);
  px(ctx, 10, -12 - bob, 6, 3, pal.glow);
  px(ctx, -14, -10 + bob, 3, 2, '#7ae0ff');
  px(ctx, 12, -10 - bob, 3, 2, pal.glow);

  px(ctx, -9, -70, 18, 12, pal.skin);
  px(ctx, -6, -66, 4, 4, '#1a1420');
  px(ctx, 2, -66, 4, 4, '#1a1420');
  px(ctx, -5, -65, 1, 1, '#ffffff');
  px(ctx, 3, -65, 1, 1, '#ffffff');
  px(ctx, -4, -61, 8, 2, shade(pal.skin, -24));
  px(ctx, -16, -4 + bob, 6, 3, pal.metal);
  px(ctx, 10, -4 - bob, 6, 3, pal.glow);
  px(ctx, -14, -2 + bob, 3, 2, pal.accent);
  px(ctx, 12, -2 - bob, 3, 2, pal.glow);
  px(ctx, -8, -64, 16, 2, pal.accent);

  px(ctx, -16, -6 + bob, 6, 3, pal.metal);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -14, -4 + bob, 3, 2, pal.accent);
  px(ctx, 12, -4 - bob, 3, 2, pal.glow);
  px(ctx, -8, -66, 16, 2, pal.accent);

  px(ctx, -16, -8 + bob, 6, 3, pal.metal);
  px(ctx, 10, -8 - bob, 6, 3, pal.glow);
  px(ctx, -14, -6 + bob, 3, 2, pal.accent);
  px(ctx, 12, -6 - bob, 3, 2, pal.glow);
  px(ctx, -8, -68, 16, 2, pal.accent);
  px(ctx, -16, -10 + bob, 6, 3, pal.metal);
  px(ctx, 10, -10 - bob, 6, 3, pal.glow);
  px(ctx, -14, -8 + bob, 3, 2, '#7ae0ff');
  px(ctx, 12, -8 - bob, 3, 2, pal.glow);

  px(ctx, -16, -12 + bob, 6, 3, pal.metal);
  px(ctx, 10, -12 - bob, 6, 3, pal.glow);
  px(ctx, -14, -10 + bob, 3, 2, '#7ae0ff');
  px(ctx, 12, -10 - bob, 3, 2, pal.glow);

  px(ctx, -9, -58, 18, 12, pal.skin);
  px(ctx, -6, -54, 4, 4, '#1a1420');
  px(ctx, 2, -54, 4, 4, '#1a1420');
  px(ctx, -5, -53, 1, 1, '#ffffff');
  px(ctx, 3, -53, 1, 1, '#ffffff');
  px(ctx, -4, -49, 8, 2, shade(pal.skin, -24));
  px(ctx, -16, -14 + bob, 6, 3, pal.metal);
  px(ctx, 10, -14 - bob, 6, 3, pal.glow);
  px(ctx, -14, -12 + bob, 3, 2, '#7ae0ff');
  px(ctx, 12, -12 - bob, 3, 2, pal.glow);
  px(ctx, -16, -18 + bob, 6, 3, pal.metal);
  px(ctx, 10, -18 - bob, 6, 3, pal.glow);
  px(ctx, -14, -16 + bob, 3, 2, pal.accent);
  px(ctx, 12, -16 - bob, 3, 2, pal.glow);
  px(ctx, -16, -20 + bob, 6, 3, pal.metal);
  px(ctx, 10, -20 - bob, 6, 3, pal.glow);
  px(ctx, -14, -18 + bob, 3, 2, '#7ae0ff');
  px(ctx, 12, -18 - bob, 3, 2, pal.glow);

  px(ctx, -16, -22 + bob, 6, 3, pal.metal);
  px(ctx, 10, -22 - bob, 6, 3, pal.glow);
  px(ctx, -14, -20 + bob, 3, 2, '#7ae0ff');
  px(ctx, 12, -20 - bob, 3, 2, pal.glow);

  px(ctx, -16, -24 + bob, 6, 3, pal.metal);
  px(ctx, 10, -24 - bob, 6, 3, pal.glow);
  px(ctx, -14, -22 + bob, 3, 2, '#7ae0ff');
  px(ctx, 12, -22 - bob, 3, 2, pal.glow);

  px(ctx, -16, -28 + bob, 6, 3, pal.metal);
  px(ctx, 10, -28 - bob, 6, 3, pal.glow);
  px(ctx, -14, -26 + bob, 3, 2, '#7ae0ff');
  px(ctx, 12, -26 - bob, 3, 2, pal.glow);


  px(ctx, -16, -30 + bob, 6, 3, pal.metal);
  px(ctx, 10, -30 - bob, 6, 3, pal.glow);
  px(ctx, -14, -28 + bob, 3, 2, '#7ae0ff');
  px(ctx, 12, -28 - bob, 3, 2, pal.glow);

  px(ctx, -16, -32 + bob, 6, 3, pal.metal);
  px(ctx, 10, -32 - bob, 6, 3, pal.glow);
  px(ctx, -14, -30 + bob, 3, 2, '#7ae0ff');
  px(ctx, 12, -30 - bob, 3, 2, pal.glow);

  px(ctx, -9, -58, 18, 12, pal.skin);
  px(ctx, -6, -54, 4, 4, '#1a1420');
  px(ctx, 2, -54, 4, 4, '#1a1420');
  px(ctx, -5, -53, 1, 1, '#ffffff');
  px(ctx, 3, -53, 1, 1, '#ffffff');
  px(ctx, -16, -26 + bob, 6, 3, pal.metal);
  px(ctx, 10, -26 - bob, 6, 3, pal.glow);
  px(ctx, -14, -24 + bob, 3, 2, '#7ae0ff');
  px(ctx, 12, -24 - bob, 3, 2, pal.glow);
  px(ctx, -8, -34, 16, 3, pal.glow);
  px(ctx, -4, -33, 8, 2, '#7ae0ff');
  px(ctx, -16, -18, 6, 3, pal.metal);
  px(ctx, 10, -18, 6, 3, pal.glow);

  px(ctx, -10, -42, 20, 5, pal.primary);
  px(ctx, -6, -40, 12, 3, pal.glow);
  px(ctx, -3, -39, 6, 2, '#7ae0ff');

  px(ctx, -10, -34, 20, 4, pal.glow);

  px(ctx, -20, -46, 8, 7, pal.primary);
  px(ctx, 12, -46, 8, 7, pal.primary);
  px(ctx, -18, -45, 4, 3, pal.glow);
  px(ctx, 14, -45, 4, 3, '#7ae0ff');
  px(ctx, -4, -33, 8, 2, '#7ae0ff');
  px(ctx, -16, -30, 6, 8, pal.metal);
  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.glow);
  px(ctx, 16, -30, 4, 3, '#7ae0ff');
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, '#7ae0ff');

  px(ctx, 10, -30, 6, 8, pal.metal);
  px(ctx, -9, -58, 18, 12, pal.skin);
  px(ctx, -6, -54, 4, 4, '#1a1420');
  px(ctx, 2, -54, 4, 4, '#1a1420');
  px(ctx, -5, -53, 1, 1, '#ffffff');
  px(ctx, 3, -53, 1, 1, '#ffffff');


  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.glow);
  px(ctx, 16, -30, 4, 3, '#7ae0ff');
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, '#7ae0ff');

  px(ctx, -24, -38, 10, 8, pal.primary);
  px(ctx, 14, -38, 10, 8, pal.primary);
  px(ctx, -22, -36, 6, 4, pal.glow);
  px(ctx, 16, -36, 6, 4, '#7ae0ff');
  px(ctx, -20, -34, 3, 2, pal.primary);
  px(ctx, 18, -34, 3, 2, '#7ae0ff');
  px(ctx, -23, -40, 8, 3, pal.secondary);
  px(ctx, 15, -40, 8, 3, pal.secondary);

  px(ctx, -26, -44, 10, 8, pal.primary);
  px(ctx, 16, -44, 10, 8, pal.primary);
  px(ctx, -24, -42, 6, 4, pal.glow);
  px(ctx, 18, -42, 6, 4, '#7ae0ff');
  px(ctx, -22, -41, 3, 2, pal.primary);
  px(ctx, 20, -41, 3, 2, '#7ae0ff');
  px(ctx, -25, -46, 8, 3, pal.secondary);
  px(ctx, 17, -46, 8, 3, pal.secondary);

  px(ctx, -12, -50, 24, 6, pal.primary);
  px(ctx, -10, -48, 20, 3, pal.glow);
  px(ctx, -8, -47, 16, 2, '#7ae0ff');
  px(ctx, -14, -52, 8, 4, pal.secondary);
  px(ctx, 6, -52, 8, 4, pal.secondary);
  px(ctx, -4, -49, 8, 2, '#7ae0ff');

  px(ctx, -9, -58, 18, 12, pal.skin);
  px(ctx, -6, -54, 4, 4, '#1a1420');
  px(ctx, 2, -54, 4, 4, '#1a1420');
  px(ctx, -5, -53, 1, 1, '#ffffff');
  px(ctx, 3, -53, 1, 1, '#ffffff');

  px(ctx, -16, -48, 6, 5, pal.primary);
  px(ctx, 10, -48, 6, 5, pal.primary);
  px(ctx, -14, -46, 3, 3, pal.glow);
  px(ctx, 12, -46, 3, 3, '#7ae0ff');
  px(ctx, -5, -46, 10, 3, pal.primary);
  px(ctx, -2, -45, 4, 2, '#7ae0ff');
  px(ctx, -18, -52, 6, 5, pal.primary);
  px(ctx, 12, -52, 6, 5, pal.primary);
  px(ctx, -16, -50, 3, 3, pal.glow);
  px(ctx, 14, -50, 3, 3, '#7ae0ff');

  px(ctx, -20, -58, 6, 5, pal.primary);
  px(ctx, 14, -58, 6, 5, pal.primary);
  px(ctx, -18, -56, 3, 3, pal.glow);
  px(ctx, 16, -56, 3, 3, '#7ae0ff');

  px(ctx, -18, -60, 6, 4, pal.primary);
  px(ctx, 12, -60, 6, 4, pal.primary);
  px(ctx, -16, -59, 3, 2, '#7ae0ff');
  px(ctx, 14, -59, 3, 2, '#7ae0ff');


  px(ctx, -24, -62, 7, 8, pal.primary);
  px(ctx, 17, -62, 7, 8, pal.primary);
  px(ctx, -22, -60, 3, 4, pal.glow);
  px(ctx, 19, -60, 3, 4, '#7ae0ff');

  px(ctx, -9, -58, 18, 12, pal.skin);
  px(ctx, -6, -54, 4, 4, '#1a1420');
  px(ctx, 2, -54, 4, 4, '#1a1420');
  px(ctx, -5, -53, 1, 1, '#ffffff');
  px(ctx, 3, -53, 1, 1, '#ffffff');

  px(ctx, -5, -48, 10, 4, pal.skin);
  px(ctx, -2, -47, 4, 3, pal.glow);
  px(ctx, -1, -46, 2, 2, '#7ae0ff');

  px(ctx, -5, -42, 10, 3, pal.skin);
  px(ctx, -3, -41, 6, 2, pal.glow);
  px(ctx, -1, -40, 2, 1, '#7ae0ff');

  px(ctx, -5, -36, 10, 3, pal.skin);
  px(ctx, -3, -35, 6, 2, pal.glow);
  px(ctx, -1, -34, 2, 1, '#7ae0ff');

  px(ctx, -5, -30, 10, 3, pal.skin);
  px(ctx, -3, -29, 6, 2, pal.glow);
  px(ctx, -1, -28, 2, 1, '#7ae0ff');

  px(ctx, -14, -26, 10, 4, pal.primary);
  px(ctx, 4, -26, 10, 4, pal.primary);
  px(ctx, -12, -25, 6, 2, pal.glow);
  px(ctx, 6, -25, 6, 2, '#7ae0ff');
  px(ctx, -5, -22, 10, 5, pal.primary);
  px(ctx, -3, -21, 6, 3, pal.glow);
  px(ctx, -1, -20, 2, 2, '#7ae0ff');
  px(ctx, -14, -18, 10, 4, pal.primary);
  px(ctx, 4, -18, 10, 4, pal.primary);
  px(ctx, -12, -17, 6, 2, pal.glow);
  px(ctx, 6, -17, 6, 2, '#7ae0ff');
  px(ctx, -4, -16, 8, 2, '#7ae0ff');

  px(ctx, -12, -14, 8, 4, pal.primary);
  px(ctx, 4, -14, 8, 4, pal.primary);
  px(ctx, -10, -13, 5, 2, pal.glow);
  px(ctx, 6, -13, 5, 2, '#7ae0ff');
  px(ctx, -3, -12, 6, 2, '#7ae0ff');

  px(ctx, -10, -10, 7, 3, pal.primary);
  px(ctx, 4, -10, 7, 3, pal.primary);
  px(ctx, -8, -9, 4, 2, pal.glow);
  px(ctx, 6, -9, 4, 2, '#7ae0ff');
  px(ctx, -2, -8, 4, 2, '#7ae0ff');

  px(ctx, -8, -6, 6, 3, pal.primary);
  px(ctx, 4, -6, 6, 3, pal.primary);
  px(ctx, -6, -5, 3, 2, pal.glow);
  px(ctx, 6, -5, 3, 2, '#7ae0ff');
  px(ctx, -2, -4, 4, 2, '#7ae0ff');

  px(ctx, -8, -2, 6, 3, pal.primary);
  px(ctx, 4, -2, 6, 3, pal.primary);
  px(ctx, -6, -1, 3, 2, pal.glow);
  px(ctx, 6, -1, 3, 2, '#7ae0ff');
  px(ctx, -2, 0, 4, 2, '#7ae0ff');

  px(ctx, -7, 2, 5, 2, pal.primary);
  px(ctx, 3, 2, 5, 2, pal.primary);
  px(ctx, -5, 3, 3, 1, pal.glow);
  px(ctx, 5, 3, 3, 1, '#7ae0ff');
  px(ctx, -2, 3, 4, 1, '#7ae0ff');



  px(ctx, -6, 5, 5, 2, pal.primary);
  px(ctx, 3, 5, 5, 2, pal.primary);
  px(ctx, -5, 6, 3, 1, pal.glow);
  px(ctx, 5, 6, 3, 1, '#7ae0ff');
  px(ctx, -2, 6, 4, 1, '#7ae0ff');

  px(ctx, -18, -10, 10, 6, pal.primary);
  px(ctx, 8, -10, 10, 6, pal.primary);
  px(ctx, -16, -8, 6, 3, pal.glow);
  px(ctx, 10, -8, 6, 3, '#7ae0ff');
  px(ctx, -14, -6, 4, 2, '#7ae0ff');
  px(ctx, 12, -6, 4, 2, '#7ae0ff');

  px(ctx, -10, -58, 20, 14, pal.skin);
  px(ctx, -7, -54, 5, 5, '#1a1420');
  px(ctx, 2, -54, 5, 5, '#1a1420');
  px(ctx, -6, -53, 2, 2, '#ffffff');
  px(ctx, 3, -53, 2, 2, '#ffffff');

}


function drawBoneReaper(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -30, -54, 20, 48);
  px(ctx, -28, -20, 14, 20, shade(pal.cape, -16));
  px(ctx, -26, -40, 8, 16, pal.secondary);
  legs(ctx, { ...pal, secondary: shade(pal.metal, -40) }, bob, false, 17);
  px(ctx, -12, -8 + bob, 10, 5, pal.glow);
  px(ctx, 2, -8 - bob, 10, 5, pal.glow);
  px(ctx, -12, -42, 24, 28, shade(pal.primary, 22));
  px(ctx, -10, -40, 20, 7, shade(pal.metal, -8));
  px(ctx, -9, -24, 18, 9, pal.secondary);
  arms(ctx, pal, -40, 0);
  px(ctx, -11, -58, 22, 20, '#f4efe4');
  px(ctx, -9, -54, 7, 7, '#1a1420');
  px(ctx, 2, -54, 7, 7, '#1a1420');
  px(ctx, -7, -47, 14, 4, pal.secondary);
  px(ctx, -4, -44, 9, 3, pal.glow);
  px(ctx, -6, -50, 3, 3, pal.glow);
  px(ctx, 4, -50, 3, 3, pal.glow);
  px(ctx, -18, -70, 36, 14, shade(pal.secondary, 36));
  px(ctx, -14, -78, 28, 12, shade(pal.secondary, 18));
  px(ctx, -10, -88, 20, 12, pal.glow);
  px(ctx, -5, -140, 10, 54, pal.glow);
  px(ctx, -4, -96, 8, 8, pal.accent);
  px(ctx, -16, -84, 6, 8, '#f4efe4');
  px(ctx, 10, -84, 6, 8, '#f4efe4');
  px(ctx, -20, -74, 6, 10, pal.secondary);
  px(ctx, 14, -74, 6, 10, pal.secondary);
  px(ctx, -16, -62, 6, 8, pal.glow);
  px(ctx, 10, -62, 6, 8, pal.accent);
  px(ctx, -8, -36, 16, 4, pal.glow);
  px(ctx, 14, -36, 8, 6, pal.skin);
  px(ctx, 16, -68, 6, 56, shade(pal.metal, -10));
  ctx.strokeStyle = '#f4efe4';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(24, -70, 28, -0.4, 2.15);
  ctx.stroke();
  px(ctx, 42, -90, 12, 14, pal.glow);
  px(ctx, 48, -82, 7, 9, pal.accent);
  px(ctx, 52, -76, 5, 6, '#ffffff');
  px(ctx, 36, -96, 8, 8, pal.glow);
  px(ctx, 16, -72, 8, 6, pal.metal);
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
  px(ctx, 54, -98, 8, 10, pal.glow);
  px(ctx, 58, -90, 5, 6, '#ffffff');
  px(ctx, -8, -104, 16, 10, pal.accent);
  px(ctx, -4, -114, 8, 12, pal.glow);
  px(ctx, -6, -108, 12, 8, pal.accent);
  px(ctx, -14, -60, 8, 8, '#f4efe4');
  px(ctx, 6, -60, 8, 8, '#f4efe4');
  px(ctx, -12, -58, 4, 4, pal.glow);
  px(ctx, 8, -58, 4, 4, pal.glow);
  px(ctx, 48, -100, 10, 8, pal.accent);
  px(ctx, 56, -94, 6, 6, '#ffffff');
  px(ctx, -22, -90, 8, 8, pal.glow);
  px(ctx, 14, -90, 8, 8, pal.accent);
  px(ctx, -6, -118, 12, 4, pal.accent);
  px(ctx, 60, -88, 8, 10, pal.glow);
  px(ctx, 64, -80, 5, 6, '#ffffff');
  px(ctx, -6, -122, 12, 8, pal.accent);
  px(ctx, -8, -128, 16, 10, pal.glow);
  px(ctx, -10, -36, 4, 10, '#f4efe4');
  px(ctx, -4, -36, 4, 10, '#f4efe4');
  px(ctx, 2, -36, 4, 10, '#f4efe4');
  px(ctx, 8, -36, 4, 10, '#f4efe4');
  px(ctx, -12, -28, 24, 3, pal.secondary);
  px(ctx, -20, -66, 6, 10, '#f4efe4');
  px(ctx, 14, -66, 6, 10, '#f4efe4');
  px(ctx, 50, -86, 8, 8, pal.glow);
  px(ctx, -8, -100, 16, 3, pal.accent);
  px(ctx, 22, -28, 6, 8, pal.metal);
  px(ctx, -18, -48, 6, 10, '#f4efe4');
  px(ctx, 12, -48, 6, 10, '#f4efe4');
  px(ctx, -8, -20, 16, 4, pal.secondary);
  px(ctx, 46, -72, 8, 6, pal.glow);
  px(ctx, -12, -60, 24, 18, '#f4efe4');
  px(ctx, -9, -54, 7, 7, '#1a1420');
  px(ctx, 2, -54, 7, 7, '#1a1420');
  px(ctx, -7, -52, 2, 2, pal.glow);
  px(ctx, 4, -52, 2, 2, pal.glow);
  px(ctx, -10, -72, 20, 10, shade(pal.secondary, 28));
  px(ctx, -6, -82, 12, 10, pal.glow);
  px(ctx, -12, -74, 24, 5, shade(pal.secondary, 28));
  px(ctx, -8, -72, 16, 3, pal.glow);
  px(ctx, 18, -70, 8, 8, pal.metal);
  px(ctx, -18, -28, 6, 8, '#f4efe4');
  px(ctx, 62, -84, 6, 8, pal.glow);
  px(ctx, -24, -96, 6, 8, pal.accent);
  px(ctx, 16, -96, 6, 8, pal.glow);
  px(ctx, -6, -40, 12, 3, '#f4efe4');
  px(ctx, 48, -68, 6, 6, '#ffffff');
  px(ctx, -8, -78, 16, 3, pal.glow);
  px(ctx, 54, -76, 6, 8, pal.accent);
  px(ctx, -16, -22, 6, 6, '#f4efe4');
  px(ctx, 48, -70, 6, 6, pal.glow);
  px(ctx, -8, -44, 16, 3, pal.accent);
  px(ctx, 20, -36, 6, 8, '#f4efe4');
  px(ctx, -10, -48, 20, 3, '#f4efe4');
  px(ctx, 50, -80, 8, 6, pal.glow);
  px(ctx, 56, -74, 5, 5, '#ffffff');
  px(ctx, -18, -30, 6, 8, '#f4efe4');
  px(ctx, 12, -30, 6, 8, '#f4efe4');
  px(ctx, -6, -134, 12, 8, pal.accent);
  px(ctx, -4, -140, 8, 8, pal.glow);
  px(ctx, 48, -64, 6, 6, pal.glow);
  px(ctx, -18, -46, 8, 12, pal.secondary);
  px(ctx, -16, -42, 4, 8, pal.glow);
  px(ctx, -15, -40, 2, 4, '#c9f0a8');
  px(ctx, 14, -28, 8, 8, '#f4efe4');
  px(ctx, -20, -22, 6, 6, '#f4efe4');
  px(ctx, -10, -48, 20, 4, pal.glow);
  px(ctx, 46, -70, 6, 6, pal.accent);
  px(ctx, -12, -16 + bob, 6, 3, '#f4efe4');
  px(ctx, 6, -16 - bob, 6, 3, pal.glow);
  px(ctx, -18, -58, 8, 10, pal.secondary);
  px(ctx, 10, -58, 8, 10, pal.secondary);
  px(ctx, -16, -56, 4, 6, pal.glow);
  px(ctx, 12, -56, 4, 6, pal.accent);
  px(ctx, -14, -18 + bob, 6, 3, '#f4efe4');
  px(ctx, 8, -18 - bob, 6, 3, pal.glow);
  px(ctx, -12, -16 + bob, 3, 2, pal.glow);
  px(ctx, 10, -16 - bob, 3, 2, pal.accent);
  px(ctx, -8, -50, 16, 3, pal.glow);
  px(ctx, 46, -68, 6, 6, pal.accent);
  px(ctx, -14, -20 + bob, 6, 3, '#f4efe4');
  px(ctx, 8, -20 - bob, 6, 3, pal.glow);
  px(ctx, -12, -18 + bob, 3, 2, pal.glow);
  px(ctx, 10, -18 - bob, 3, 2, pal.accent);
  px(ctx, -8, -52, 16, 3, pal.glow);
  px(ctx, 44, -66, 6, 6, pal.accent);
  px(ctx, -12, -16 + bob, 6, 3, '#f4efe4');
  px(ctx, 6, -16 - bob, 6, 3, pal.glow);
  px(ctx, -8, -54, 16, 3, pal.glow);
  px(ctx, -14, -14 + bob, 6, 3, '#f4efe4');
  px(ctx, 8, -14 - bob, 6, 3, pal.glow);
  px(ctx, -12, -12 + bob, 3, 2, pal.glow);
  px(ctx, 10, -12 - bob, 3, 2, pal.accent);
  px(ctx, -8, -56, 16, 3, pal.glow);
  px(ctx, -14, -10 + bob, 6, 3, '#f4efe4');
  px(ctx, 8, -10 - bob, 6, 3, pal.glow);
  px(ctx, -8, -58, 16, 3, pal.glow);
  px(ctx, -16, -6 + bob, 6, 3, '#f4efe4');
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -8, -62, 16, 3, pal.glow);
  px(ctx, -16, -4 + bob, 6, 3, pal.metal);
  px(ctx, 10, -4 - bob, 6, 3, pal.glow);
  px(ctx, -14, -2 + bob, 3, 2, pal.accent);
  px(ctx, 12, -2 - bob, 3, 2, pal.glow);
  px(ctx, -8, -64, 16, 2, pal.accent);

  px(ctx, -16, -6 + bob, 6, 3, pal.metal);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -14, -4 + bob, 3, 2, pal.accent);
  px(ctx, 12, -4 - bob, 3, 2, pal.glow);
  px(ctx, -8, -66, 16, 2, pal.accent);

  px(ctx, -16, -8 + bob, 6, 3, pal.metal);
  px(ctx, 10, -8 - bob, 6, 3, pal.glow);
  px(ctx, -14, -6 + bob, 3, 2, pal.accent);
  px(ctx, 12, -6 - bob, 3, 2, pal.glow);
  px(ctx, -8, -68, 16, 2, pal.accent);
  px(ctx, -16, -10 + bob, 6, 3, pal.metal);
  px(ctx, 10, -10 - bob, 6, 3, pal.glow);
  px(ctx, -14, -8 + bob, 3, 2, '#f4efe4');
  px(ctx, 12, -8 - bob, 3, 2, pal.glow);


  px(ctx, -16, -12 + bob, 6, 3, pal.metal);
  px(ctx, 10, -12 - bob, 6, 3, pal.glow);
  px(ctx, -14, -10 + bob, 3, 2, '#f4efe4');
  px(ctx, 12, -10 - bob, 3, 2, pal.glow);

  px(ctx, -16, -14 + bob, 6, 3, pal.metal);
  px(ctx, 10, -14 - bob, 6, 3, pal.glow);
  px(ctx, -14, -12 + bob, 3, 2, '#f4efe4');
  px(ctx, 12, -12 - bob, 3, 2, pal.glow);

  px(ctx, -11, -58, 22, 18, '#f4efe4');
  px(ctx, -9, -54, 7, 7, '#1a1420');
  px(ctx, 2, -54, 7, 7, '#1a1420');
  px(ctx, -7, -52, 2, 2, pal.glow);
  px(ctx, 4, -52, 2, 2, pal.glow);
  px(ctx, -16, -16 + bob, 6, 3, pal.metal);
  px(ctx, 10, -16 - bob, 6, 3, pal.glow);
  px(ctx, -14, -14 + bob, 3, 2, '#f4efe4');
  px(ctx, 12, -14 - bob, 3, 2, pal.glow);
  px(ctx, -16, -18 + bob, 6, 3, pal.metal);
  px(ctx, 10, -18 - bob, 6, 3, pal.glow);
  px(ctx, -14, -16 + bob, 3, 2, pal.accent);
  px(ctx, 12, -16 - bob, 3, 2, pal.glow);
  px(ctx, -16, -20 + bob, 6, 3, pal.metal);
  px(ctx, 10, -20 - bob, 6, 3, pal.glow);
  px(ctx, -14, -18 + bob, 3, 2, '#f4efe4');
  px(ctx, 12, -18 - bob, 3, 2, pal.glow);

  px(ctx, -16, -22 + bob, 6, 3, pal.metal);
  px(ctx, 10, -22 - bob, 6, 3, pal.glow);
  px(ctx, -14, -20 + bob, 3, 2, '#f4efe4');
  px(ctx, 12, -20 - bob, 3, 2, pal.glow);

  px(ctx, -16, -24 + bob, 6, 3, pal.metal);
  px(ctx, 10, -24 - bob, 6, 3, pal.glow);
  px(ctx, -14, -22 + bob, 3, 2, '#f4efe4');
  px(ctx, 12, -22 - bob, 3, 2, pal.glow);

  px(ctx, -16, -28 + bob, 6, 3, pal.metal);
  px(ctx, 10, -28 - bob, 6, 3, pal.glow);
  px(ctx, -14, -26 + bob, 3, 2, '#f4efe4');
  px(ctx, 12, -26 - bob, 3, 2, pal.glow);


  px(ctx, -16, -30 + bob, 6, 3, pal.metal);
  px(ctx, 10, -30 - bob, 6, 3, pal.glow);
  px(ctx, -14, -28 + bob, 3, 2, '#f4efe4');
  px(ctx, 12, -28 - bob, 3, 2, pal.glow);

  px(ctx, -16, -32 + bob, 6, 3, pal.metal);
  px(ctx, 10, -32 - bob, 6, 3, pal.glow);
  px(ctx, -14, -30 + bob, 3, 2, '#f4efe4');
  px(ctx, 12, -30 - bob, 3, 2, pal.glow);

  px(ctx, -11, -58, 22, 18, '#f4efe4');
  px(ctx, -9, -54, 7, 7, '#1a1420');
  px(ctx, 2, -54, 7, 7, '#1a1420');
  px(ctx, -7, -52, 2, 2, pal.glow);
  px(ctx, 4, -52, 2, 2, pal.glow);
  px(ctx, -16, -26 + bob, 6, 3, pal.metal);
  px(ctx, 10, -26 - bob, 6, 3, pal.glow);
  px(ctx, -14, -24 + bob, 3, 2, '#f4efe4');
  px(ctx, 12, -24 - bob, 3, 2, pal.glow);
  px(ctx, -8, -34, 16, 3, pal.glow);
  px(ctx, -4, -33, 8, 2, '#c9f0a8');
  px(ctx, -16, -18, 6, 3, pal.metal);
  px(ctx, 10, -18, 6, 3, pal.glow);

  px(ctx, -10, -42, 20, 5, pal.secondary);
  px(ctx, -6, -40, 12, 3, pal.glow);
  px(ctx, -3, -39, 6, 2, '#c9f0a8');

  px(ctx, -10, -34, 20, 4, pal.glow);

  px(ctx, -20, -46, 8, 7, pal.secondary);
  px(ctx, 12, -46, 8, 7, pal.secondary);
  px(ctx, -18, -45, 4, 3, pal.glow);
  px(ctx, 14, -45, 4, 3, '#c9f0a8');
  px(ctx, -4, -33, 8, 2, '#c9f0a8');
  px(ctx, -16, -30, 6, 8, pal.metal);
  px(ctx, -22, -32, 8, 7, pal.secondary);
  px(ctx, 14, -32, 8, 7, pal.secondary);
  px(ctx, -20, -30, 4, 3, pal.glow);
  px(ctx, 16, -30, 4, 3, '#c9f0a8');
  px(ctx, -18, -28, 2, 2, pal.secondary);
  px(ctx, 18, -28, 2, 2, '#c9f0a8');

  px(ctx, 10, -30, 6, 8, pal.metal);
  px(ctx, -11, -58, 22, 18, '#f4efe4');
  px(ctx, -9, -54, 7, 7, '#1a1420');
  px(ctx, 2, -54, 7, 7, '#1a1420');
  px(ctx, -7, -52, 2, 2, pal.glow);
  px(ctx, 4, -52, 2, 2, pal.glow);


  px(ctx, -22, -32, 8, 7, pal.secondary);
  px(ctx, 14, -32, 8, 7, pal.secondary);
  px(ctx, -20, -30, 4, 3, pal.glow);
  px(ctx, 16, -30, 4, 3, '#c9f0a8');
  px(ctx, -18, -28, 2, 2, pal.secondary);
  px(ctx, 18, -28, 2, 2, '#c9f0a8');

  px(ctx, -24, -38, 10, 8, pal.secondary);
  px(ctx, 14, -38, 10, 8, pal.secondary);
  px(ctx, -22, -36, 6, 4, pal.glow);
  px(ctx, 16, -36, 6, 4, '#c9f0a8');
  px(ctx, -20, -34, 3, 2, pal.secondary);
  px(ctx, 18, -34, 3, 2, '#c9f0a8');
  px(ctx, -23, -40, 8, 3, pal.primary);
  px(ctx, 15, -40, 8, 3, pal.primary);

  px(ctx, -26, -44, 10, 8, pal.secondary);
  px(ctx, 16, -44, 10, 8, pal.secondary);
  px(ctx, -24, -42, 6, 4, pal.glow);
  px(ctx, 18, -42, 6, 4, '#c9f0a8');
  px(ctx, -22, -41, 3, 2, pal.secondary);
  px(ctx, 20, -41, 3, 2, '#c9f0a8');
  px(ctx, -25, -46, 8, 3, pal.primary);
  px(ctx, 17, -46, 8, 3, pal.primary);

  px(ctx, -12, -50, 24, 6, pal.secondary);
  px(ctx, -10, -48, 20, 3, pal.glow);
  px(ctx, -8, -47, 16, 2, '#c9f0a8');
  px(ctx, -14, -52, 8, 4, pal.primary);
  px(ctx, 6, -52, 8, 4, pal.primary);
  px(ctx, -4, -49, 8, 2, '#c9f0a8');

  px(ctx, -11, -58, 22, 18, '#f4efe4');
  px(ctx, -9, -54, 7, 7, '#1a1420');
  px(ctx, 2, -54, 7, 7, '#1a1420');
  px(ctx, -7, -52, 2, 2, pal.glow);
  px(ctx, 4, -52, 2, 2, pal.glow);

  px(ctx, -16, -46, 6, 5, pal.secondary);
  px(ctx, 10, -46, 6, 5, pal.secondary);
  px(ctx, -14, -44, 3, 3, pal.glow);
  px(ctx, 12, -44, 3, 3, '#c9f0a8');
  px(ctx, -5, -44, 10, 3, '#f4efe4');
  px(ctx, -2, -43, 4, 2, pal.glow);
  px(ctx, -18, -50, 6, 5, pal.secondary);
  px(ctx, 12, -50, 6, 5, pal.secondary);
  px(ctx, -16, -48, 3, 3, pal.glow);
  px(ctx, 14, -48, 3, 3, '#c9f0a8');

  px(ctx, -20, -56, 6, 5, pal.secondary);
  px(ctx, 14, -56, 6, 5, pal.secondary);
  px(ctx, -18, -54, 3, 3, pal.glow);
  px(ctx, 16, -54, 3, 3, '#c9f0a8');

  px(ctx, -18, -60, 6, 4, pal.secondary);
  px(ctx, 12, -60, 6, 4, pal.secondary);
  px(ctx, -16, -59, 3, 2, '#c9f0a8');
  px(ctx, 14, -59, 3, 2, '#c9f0a8');


  px(ctx, -24, -62, 7, 8, pal.secondary);
  px(ctx, 17, -62, 7, 8, pal.secondary);
  px(ctx, -22, -60, 3, 4, pal.glow);
  px(ctx, 19, -60, 3, 4, '#c9f0a8');

  px(ctx, -11, -58, 22, 18, '#f4efe4');
  px(ctx, -9, -54, 7, 7, '#1a1420');
  px(ctx, 2, -54, 7, 7, '#1a1420');
  px(ctx, -7, -52, 2, 2, pal.glow);
  px(ctx, 4, -52, 2, 2, pal.glow);

  px(ctx, -4, -46, 8, 4, '#f4efe4');
  px(ctx, -2, -45, 4, 3, pal.glow);
  px(ctx, -1, -44, 2, 2, '#c9f0a8');

  px(ctx, -4, -40, 8, 3, '#f4efe4');
  px(ctx, -2, -39, 4, 2, pal.glow);
  px(ctx, -1, -38, 2, 1, '#c9f0a8');

  px(ctx, -4, -34, 8, 3, '#f4efe4');
  px(ctx, -2, -33, 4, 2, pal.glow);
  px(ctx, -1, -32, 2, 1, '#c9f0a8');

  px(ctx, -4, -28, 8, 3, '#f4efe4');
  px(ctx, -2, -27, 4, 2, pal.glow);
  px(ctx, -1, -26, 2, 1, '#c9f0a8');

  px(ctx, -12, -24, 8, 3, pal.secondary);
  px(ctx, 4, -24, 8, 3, pal.secondary);
  px(ctx, -10, -23, 5, 2, pal.glow);
  px(ctx, 6, -23, 5, 2, '#c9f0a8');
  px(ctx, -4, -20, 8, 5, pal.secondary);
  px(ctx, -2, -19, 4, 3, pal.glow);
  px(ctx, -1, -18, 2, 2, '#c9f0a8');
  px(ctx, -12, -16, 8, 3, pal.secondary);
  px(ctx, 4, -16, 8, 3, pal.secondary);
  px(ctx, -10, -15, 5, 2, pal.glow);
  px(ctx, 6, -15, 5, 2, '#c9f0a8');
  px(ctx, -3, -14, 6, 2, '#c9f0a8');

  px(ctx, -10, -12, 7, 3, pal.secondary);
  px(ctx, 4, -12, 7, 3, pal.secondary);
  px(ctx, -8, -11, 4, 2, pal.glow);
  px(ctx, 6, -11, 4, 2, '#c9f0a8');
  px(ctx, -2, -10, 5, 2, '#c9f0a8');

  px(ctx, -8, -8, 6, 3, pal.secondary);
  px(ctx, 4, -8, 6, 3, pal.secondary);
  px(ctx, -6, -7, 3, 2, pal.glow);
  px(ctx, 6, -7, 3, 2, '#c9f0a8');
  px(ctx, -1, -6, 3, 2, '#c9f0a8');

  px(ctx, -6, -4, 5, 3, pal.secondary);
  px(ctx, 4, -4, 5, 3, pal.secondary);
  px(ctx, -5, -3, 3, 2, pal.glow);
  px(ctx, 5, -3, 3, 2, '#c9f0a8');
  px(ctx, -1, -2, 3, 2, '#c9f0a8');

  px(ctx, -6, 0, 5, 2, pal.secondary);
  px(ctx, 4, 0, 5, 2, pal.secondary);
  px(ctx, -5, 1, 3, 2, pal.glow);
  px(ctx, 5, 1, 3, 2, '#c9f0a8');
  px(ctx, -1, 1, 3, 2, '#c9f0a8');

  px(ctx, -5, 3, 4, 2, pal.secondary);
  px(ctx, 3, 3, 4, 2, pal.secondary);
  px(ctx, -4, 4, 2, 1, pal.glow);
  px(ctx, 4, 4, 2, 1, '#c9f0a8');
  px(ctx, -1, 4, 3, 1, '#c9f0a8');



  px(ctx, -6, 5, 5, 2, pal.secondary);
  px(ctx, 3, 5, 5, 2, pal.secondary);
  px(ctx, -5, 6, 3, 1, pal.glow);
  px(ctx, 5, 6, 3, 1, '#c9f0a8');
  px(ctx, -2, 6, 4, 1, '#c9f0a8');

  px(ctx, -18, -10, 10, 6, pal.secondary);
  px(ctx, 8, -10, 10, 6, pal.secondary);
  px(ctx, -16, -8, 6, 3, pal.glow);
  px(ctx, 10, -8, 6, 3, '#c9f0a8');
  px(ctx, -14, -6, 4, 2, '#c9f0a8');
  px(ctx, 12, -6, 4, 2, '#c9f0a8');

  px(ctx, -11, -58, 22, 18, '#f4efe4');
  px(ctx, -9, -54, 7, 7, '#1a1420');
  px(ctx, 2, -54, 7, 7, '#1a1420');
  px(ctx, -7, -52, 2, 2, pal.glow);
  px(ctx, 4, -52, 2, 2, pal.glow);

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
  px(ctx, -12, -58, 24, 6, '#163044');
  px(ctx, -10, -57, 8, 3, pal.glow);
  px(ctx, 2, -57, 8, 3, pal.glow);
  px(ctx, -12, -84, 24, 18, pal.glow);
  px(ctx, -8, -98, 16, 14, '#ffffff');
  px(ctx, -4, -108, 8, 10, pal.accent);
  px(ctx, -22, -92, 8, 12, pal.glow);
  px(ctx, 14, -92, 8, 12, pal.accent);
  px(ctx, -20, -86, 8, 14, pal.accent);
  px(ctx, 12, -86, 8, 14, pal.accent);
  px(ctx, -26, -78, 6, 12, pal.glow);
  px(ctx, 20, -78, 6, 12, pal.glow);
  px(ctx, -16, -96, 6, 10, '#ffffff');
  px(ctx, 10, -96, 6, 10, pal.glow);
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
  px(ctx, -4, -118, 8, 8, '#ffffff');
  px(ctx, -28, -92, 6, 10, pal.glow);
  px(ctx, 22, -92, 6, 10, pal.accent);
  px(ctx, -42, -56, 8, 20, pal.glow);
  px(ctx, -2, -124, 6, 8, pal.accent);
  px(ctx, -44, -48, 6, 14, pal.accent);
  px(ctx, -30, -70, 8, 8, pal.glow);
  px(ctx, 16, -70, 8, 8, pal.accent);
  px(ctx, -8, -42, 16, 3, '#ffffff');
  px(ctx, -10, -116, 20, 6, pal.glow);
  px(ctx, -4, -122, 8, 6, pal.accent);
  px(ctx, -46, -62, 8, 16, pal.glow);
  px(ctx, -8, -48, 16, 4, '#ffffff');
  px(ctx, -18, -44, 6, 8, pal.accent);
  px(ctx, 12, -44, 6, 8, pal.glow);
  px(ctx, -4, -100, 8, 6, pal.glow);
  px(ctx, -10, -92, 6, 8, pal.accent);
  px(ctx, 4, -92, 6, 8, pal.glow);
  px(ctx, -40, -44, 6, 16, pal.glow);
  px(ctx, -8, -36, 16, 2, '#ffffff');
  px(ctx, -2, -120, 4, 6, pal.accent);
  px(ctx, -22, -70, 8, 14, pal.glow);
  px(ctx, 14, -70, 8, 14, pal.accent);
  px(ctx, -26, -58, 6, 16, pal.metal);
  px(ctx, 20, -58, 6, 16, pal.metal);
  px(ctx, -10, -18, 8, 5, pal.glow);
  px(ctx, 2, -18, 8, 5, pal.glow);
  px(ctx, -10, -78, 20, 12, pal.glow);
  px(ctx, -8, -88, 16, 10, '#ffffff');
  px(ctx, -4, -96, 8, 8, pal.accent);
  px(ctx, -10, -58, 8, 5, pal.glow);
  px(ctx, 2, -58, 8, 5, pal.glow);
  px(ctx, -8, -57, 3, 3, '#1a1420');
  px(ctx, 4, -57, 3, 3, '#1a1420');
  px(ctx, -12, -72, 24, 4, pal.metal);
  px(ctx, -8, -70, 16, 2, pal.glow);
  px(ctx, -38, -40, 6, 10, pal.accent);
  px(ctx, -28, -88, 6, 8, pal.glow);
  px(ctx, 22, -88, 6, 8, pal.accent);
  px(ctx, -6, -112, 12, 4, '#ffffff');
  px(ctx, -34, -28, 6, 8, pal.glow);
  px(ctx, 16, -24, 6, 6, pal.accent);
  px(ctx, -8, -76, 16, 3, pal.glow);
  px(ctx, -32, -44, 6, 8, pal.accent);
  px(ctx, 18, -36, 6, 8, pal.glow);
  px(ctx, -6, -40, 12, 3, '#ffffff');
  px(ctx, -36, -52, 6, 8, pal.glow);
  px(ctx, 16, -48, 6, 8, pal.accent);
  px(ctx, -8, -44, 16, 3, '#ffffff');
  px(ctx, -40, -36, 6, 10, pal.glow);
  px(ctx, -30, -24, 8, 6, pal.metal);
  px(ctx, -4, -116, 8, 4, pal.accent);
  px(ctx, 18, -40, 6, 8, pal.glow);
  px(ctx, -22, -62, 6, 10, pal.metal);
  px(ctx, 14, -62, 6, 10, pal.metal);
  px(ctx, -14, -46, 28, 4, pal.glow);
  px(ctx, -8, -44, 16, 2, '#ffffff');
  px(ctx, -18, -22, 6, 6, pal.metal);
  px(ctx, 12, -22, 6, 6, pal.metal);
  px(ctx, -4, -108, 8, 4, pal.glow);
  px(ctx, -10, -50, 20, 4, pal.accent);
  px(ctx, -6, -48, 12, 2, '#ffffff');
  px(ctx, -12, -16 + bob, 6, 3, pal.metal);
  px(ctx, 6, -16 - bob, 6, 3, pal.glow);
  px(ctx, -22, -50, 8, 8, pal.glow);
  px(ctx, 14, -50, 8, 8, pal.accent);
  px(ctx, -20, -48, 4, 4, '#ffffff');
  px(ctx, 16, -48, 4, 4, pal.metal);
  px(ctx, -14, -18 + bob, 6, 3, pal.metal);
  px(ctx, 8, -18 - bob, 6, 3, pal.glow);
  px(ctx, -12, -16 + bob, 3, 2, pal.glow);
  px(ctx, 10, -16 - bob, 3, 2, '#ffffff');
  px(ctx, -8, -52, 16, 3, pal.glow);
  px(ctx, -4, -110, 8, 4, pal.accent);
  px(ctx, -14, -20 + bob, 6, 3, pal.metal);
  px(ctx, 8, -20 - bob, 6, 3, pal.glow);
  px(ctx, -12, -18 + bob, 3, 2, pal.glow);
  px(ctx, 10, -18 - bob, 3, 2, '#ffffff');
  px(ctx, -8, -54, 16, 3, pal.glow);
  px(ctx, -4, -112, 8, 4, pal.accent);
  px(ctx, -12, -16 + bob, 6, 3, pal.metal);
  px(ctx, 6, -16 - bob, 6, 3, pal.glow);
  px(ctx, -8, -56, 16, 3, pal.glow);
  px(ctx, -14, -14 + bob, 6, 3, pal.metal);
  px(ctx, 8, -14 - bob, 6, 3, pal.glow);
  px(ctx, -12, -12 + bob, 3, 2, pal.glow);
  px(ctx, 10, -12 - bob, 3, 2, '#ffffff');
  px(ctx, -8, -58, 16, 3, pal.glow);
  px(ctx, -14, -10 + bob, 6, 3, pal.metal);
  px(ctx, 8, -10 - bob, 6, 3, pal.glow);
  px(ctx, -8, -60, 16, 3, pal.glow);
  px(ctx, -16, -6 + bob, 6, 3, pal.metal);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -8, -62, 16, 3, pal.glow);
  px(ctx, -16, -4 + bob, 6, 3, pal.metal);
  px(ctx, 10, -4 - bob, 6, 3, pal.glow);
  px(ctx, -14, -2 + bob, 3, 2, pal.accent);
  px(ctx, 12, -2 - bob, 3, 2, pal.glow);
  px(ctx, -8, -64, 16, 2, pal.accent);

  px(ctx, -16, -6 + bob, 6, 3, pal.metal);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -14, -4 + bob, 3, 2, pal.accent);
  px(ctx, 12, -4 - bob, 3, 2, pal.glow);
  px(ctx, -8, -66, 16, 2, pal.accent);

  px(ctx, -16, -8 + bob, 6, 3, pal.metal);
  px(ctx, 10, -8 - bob, 6, 3, pal.glow);
  px(ctx, -14, -6 + bob, 3, 2, pal.accent);
  px(ctx, 12, -6 - bob, 3, 2, pal.glow);
  px(ctx, -8, -68, 16, 2, pal.accent);
  px(ctx, -16, -10 + bob, 6, 3, pal.metal);
  px(ctx, 10, -10 - bob, 6, 3, pal.glow);
  px(ctx, -14, -8 + bob, 3, 2, pal.accent);
  px(ctx, 12, -8 - bob, 3, 2, pal.glow);


  px(ctx, -16, -12 + bob, 6, 3, pal.metal);
  px(ctx, 10, -12 - bob, 6, 3, pal.glow);
  px(ctx, -14, -10 + bob, 3, 2, pal.accent);
  px(ctx, 12, -10 - bob, 3, 2, pal.glow);


  px(ctx, -16, -14 + bob, 6, 3, pal.metal);
  px(ctx, 10, -14 - bob, 6, 3, pal.glow);
  px(ctx, -14, -12 + bob, 3, 2, pal.accent);
  px(ctx, 12, -12 - bob, 3, 2, pal.glow);

  px(ctx, -12, -58, 24, 8, '#163044');
  px(ctx, -10, -57, 8, 4, pal.glow);
  px(ctx, 2, -57, 8, 4, pal.glow);
  px(ctx, -8, -56, 3, 3, '#1a1420');
  px(ctx, 4, -56, 3, 3, '#1a1420');
  px(ctx, -7, -55, 1, 1, '#ffffff');
  px(ctx, 5, -55, 1, 1, '#ffffff');
  px(ctx, -16, -16 + bob, 6, 3, pal.metal);
  px(ctx, 10, -16 - bob, 6, 3, pal.glow);
  px(ctx, -14, -14 + bob, 3, 2, pal.accent);
  px(ctx, 12, -14 - bob, 3, 2, pal.glow);
  px(ctx, -16, -18 + bob, 6, 3, pal.metal);
  px(ctx, 10, -18 - bob, 6, 3, pal.glow);
  px(ctx, -14, -16 + bob, 3, 2, pal.accent);
  px(ctx, 12, -16 - bob, 3, 2, pal.glow);
  px(ctx, -16, -20 + bob, 6, 3, pal.metal);
  px(ctx, 10, -20 - bob, 6, 3, pal.glow);
  px(ctx, -14, -18 + bob, 3, 2, pal.accent);
  px(ctx, 12, -18 - bob, 3, 2, pal.glow);

  px(ctx, -16, -22 + bob, 6, 3, pal.metal);
  px(ctx, 10, -22 - bob, 6, 3, pal.glow);
  px(ctx, -14, -20 + bob, 3, 2, pal.accent);
  px(ctx, 12, -20 - bob, 3, 2, pal.glow);

  px(ctx, -16, -24 + bob, 6, 3, pal.metal);
  px(ctx, 10, -24 - bob, 6, 3, pal.glow);
  px(ctx, -14, -22 + bob, 3, 2, pal.accent);
  px(ctx, 12, -22 - bob, 3, 2, pal.glow);

  px(ctx, -16, -28 + bob, 6, 3, pal.metal);
  px(ctx, 10, -28 - bob, 6, 3, pal.glow);
  px(ctx, -14, -26 + bob, 3, 2, pal.accent);
  px(ctx, 12, -26 - bob, 3, 2, pal.glow);


  px(ctx, -16, -30 + bob, 6, 3, pal.metal);
  px(ctx, 10, -30 - bob, 6, 3, pal.glow);
  px(ctx, -14, -28 + bob, 3, 2, pal.accent);
  px(ctx, 12, -28 - bob, 3, 2, pal.glow);

  px(ctx, -16, -32 + bob, 6, 3, pal.metal);
  px(ctx, 10, -32 - bob, 6, 3, pal.glow);
  px(ctx, -14, -30 + bob, 3, 2, pal.accent);
  px(ctx, 12, -30 - bob, 3, 2, pal.glow);

  px(ctx, -12, -58, 24, 8, '#163044');
  px(ctx, -10, -57, 8, 4, pal.glow);
  px(ctx, 2, -57, 8, 4, pal.glow);
  px(ctx, -8, -56, 3, 3, '#1a1420');
  px(ctx, 4, -56, 3, 3, '#1a1420');
  px(ctx, -7, -55, 1, 1, '#ffffff');
  px(ctx, 5, -55, 1, 1, '#ffffff');
  px(ctx, -16, -26 + bob, 6, 3, pal.metal);
  px(ctx, 10, -26 - bob, 6, 3, pal.glow);
  px(ctx, -14, -24 + bob, 3, 2, pal.accent);
  px(ctx, 12, -24 - bob, 3, 2, pal.glow);
  px(ctx, -8, -34, 16, 3, pal.accent);
  px(ctx, -4, -33, 8, 2, pal.glow);
  px(ctx, -16, -18, 6, 3, pal.metal);
  px(ctx, 10, -18, 6, 3, pal.glow);

  px(ctx, -10, -42, 20, 5, pal.metal);
  px(ctx, -6, -40, 12, 3, pal.accent);
  px(ctx, -3, -39, 6, 2, pal.glow);

  px(ctx, -10, -34, 20, 4, pal.accent);

  px(ctx, -20, -46, 8, 7, pal.metal);
  px(ctx, 12, -46, 8, 7, pal.metal);
  px(ctx, -18, -45, 4, 3, pal.accent);
  px(ctx, 14, -45, 4, 3, pal.glow);
  px(ctx, -4, -33, 8, 2, pal.glow);
  px(ctx, -16, -30, 6, 8, pal.metal);
  px(ctx, -22, -32, 8, 7, pal.metal);
  px(ctx, 14, -32, 8, 7, pal.metal);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.metal);
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, 10, -30, 6, 8, pal.metal);
  px(ctx, -12, -58, 24, 8, '#163044');
  px(ctx, -10, -57, 8, 4, pal.glow);
  px(ctx, 2, -57, 8, 4, pal.glow);
  px(ctx, -8, -56, 3, 3, '#1a1420');
  px(ctx, 4, -56, 3, 3, '#1a1420');
  px(ctx, -7, -55, 1, 1, '#ffffff');
  px(ctx, 5, -55, 1, 1, '#ffffff');


  px(ctx, -22, -32, 8, 7, pal.metal);
  px(ctx, 14, -32, 8, 7, pal.metal);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.metal);
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, -24, -38, 10, 8, pal.metal);
  px(ctx, 14, -38, 10, 8, pal.metal);
  px(ctx, -22, -36, 6, 4, pal.accent);
  px(ctx, 16, -36, 6, 4, pal.glow);
  px(ctx, -20, -34, 3, 2, pal.metal);
  px(ctx, 18, -34, 3, 2, pal.glow);
  px(ctx, -23, -40, 8, 3, pal.secondary);
  px(ctx, 15, -40, 8, 3, pal.secondary);

  px(ctx, -26, -44, 10, 8, pal.metal);
  px(ctx, 16, -44, 10, 8, pal.metal);
  px(ctx, -24, -42, 6, 4, pal.accent);
  px(ctx, 18, -42, 6, 4, pal.glow);
  px(ctx, -22, -41, 3, 2, pal.metal);
  px(ctx, 20, -41, 3, 2, pal.glow);
  px(ctx, -25, -46, 8, 3, pal.secondary);
  px(ctx, 17, -46, 8, 3, pal.secondary);

  px(ctx, -12, -50, 24, 6, pal.metal);
  px(ctx, -10, -48, 20, 3, pal.accent);
  px(ctx, -8, -47, 16, 2, pal.glow);
  px(ctx, -14, -52, 8, 4, pal.secondary);
  px(ctx, 6, -52, 8, 4, pal.secondary);
  px(ctx, -4, -49, 8, 2, pal.glow);

  px(ctx, -12, -58, 24, 8, '#163044');
  px(ctx, -10, -57, 8, 4, pal.glow);
  px(ctx, 2, -57, 8, 4, pal.glow);
  px(ctx, -8, -56, 3, 3, '#1a1420');
  px(ctx, 4, -56, 3, 3, '#1a1420');
  px(ctx, -7, -55, 1, 1, '#ffffff');
  px(ctx, 5, -55, 1, 1, '#ffffff');

  px(ctx, -16, -50, 6, 5, pal.metal);
  px(ctx, 10, -50, 6, 5, pal.metal);
  px(ctx, -14, -48, 3, 3, pal.accent);
  px(ctx, 12, -48, 3, 3, pal.glow);
  px(ctx, -5, -48, 10, 3, pal.metal);
  px(ctx, -2, -47, 4, 2, pal.glow);
  px(ctx, -18, -52, 6, 5, pal.metal);
  px(ctx, 12, -52, 6, 5, pal.metal);
  px(ctx, -16, -50, 3, 3, pal.accent);
  px(ctx, 14, -50, 3, 3, pal.glow);

  px(ctx, -20, -58, 6, 5, pal.metal);
  px(ctx, 14, -58, 6, 5, pal.metal);
  px(ctx, -18, -56, 3, 3, pal.accent);
  px(ctx, 16, -56, 3, 3, pal.glow);

  px(ctx, -18, -60, 6, 4, pal.metal);
  px(ctx, 12, -60, 6, 4, pal.metal);
  px(ctx, -16, -59, 3, 2, pal.glow);
  px(ctx, 14, -59, 3, 2, pal.glow);


  px(ctx, -24, -62, 7, 8, pal.metal);
  px(ctx, 17, -62, 7, 8, pal.metal);
  px(ctx, -22, -60, 3, 4, pal.accent);
  px(ctx, 19, -60, 3, 4, pal.glow);

  px(ctx, -12, -58, 24, 8, '#163044');
  px(ctx, -10, -57, 8, 4, pal.glow);
  px(ctx, 2, -57, 8, 4, pal.glow);
  px(ctx, -8, -56, 3, 3, '#1a1420');
  px(ctx, 4, -56, 3, 3, '#1a1420');
  px(ctx, -7, -55, 1, 1, '#ffffff');
  px(ctx, 5, -55, 1, 1, '#ffffff');

  px(ctx, -6, -50, 12, 4, pal.metal);
  px(ctx, -3, -49, 6, 3, pal.accent);
  px(ctx, -1, -48, 2, 2, pal.glow);

  px(ctx, -6, -44, 12, 3, pal.metal);
  px(ctx, -3, -43, 6, 2, pal.accent);
  px(ctx, -1, -42, 2, 1, pal.glow);

  px(ctx, -6, -38, 12, 3, pal.metal);
  px(ctx, -3, -37, 6, 2, pal.accent);
  px(ctx, -1, -36, 2, 1, pal.glow);

  px(ctx, -6, -32, 12, 3, pal.metal);
  px(ctx, -3, -31, 6, 2, pal.accent);
  px(ctx, -1, -30, 2, 1, pal.glow);

  px(ctx, -16, -26, 12, 4, pal.metal);
  px(ctx, 4, -26, 12, 4, pal.metal);
  px(ctx, -14, -25, 8, 2, pal.accent);
  px(ctx, 6, -25, 8, 2, pal.glow);
  px(ctx, -6, -22, 12, 6, pal.metal);
  px(ctx, -4, -21, 8, 4, pal.accent);
  px(ctx, -2, -20, 4, 2, pal.glow);
  px(ctx, -16, -18, 12, 4, pal.metal);
  px(ctx, 4, -18, 12, 4, pal.metal);
  px(ctx, -14, -17, 8, 2, pal.accent);
  px(ctx, 6, -17, 8, 2, pal.glow);
  px(ctx, -6, -16, 12, 2, pal.glow);

  px(ctx, -14, -14, 10, 4, pal.metal);
  px(ctx, 4, -14, 10, 4, pal.metal);
  px(ctx, -12, -13, 6, 2, pal.accent);
  px(ctx, 6, -13, 6, 2, pal.glow);
  px(ctx, -4, -12, 8, 2, pal.glow);

  px(ctx, -12, -10, 8, 3, pal.metal);
  px(ctx, 4, -10, 8, 3, pal.metal);
  px(ctx, -10, -9, 5, 2, pal.accent);
  px(ctx, 6, -9, 5, 2, pal.glow);
  px(ctx, -2, -8, 4, 2, pal.glow);

  px(ctx, -10, -6, 7, 3, pal.metal);
  px(ctx, 4, -6, 7, 3, pal.metal);
  px(ctx, -8, -5, 4, 2, pal.accent);
  px(ctx, 6, -5, 4, 2, pal.glow);
  px(ctx, -2, -4, 4, 2, pal.glow);

  px(ctx, -8, -2, 6, 3, pal.metal);
  px(ctx, 4, -2, 6, 3, pal.metal);
  px(ctx, -6, -1, 3, 2, pal.accent);
  px(ctx, 6, -1, 3, 2, pal.glow);
  px(ctx, -2, 0, 4, 2, pal.glow);

  px(ctx, -7, 2, 5, 2, pal.metal);
  px(ctx, 3, 2, 5, 2, pal.metal);
  px(ctx, -5, 3, 3, 1, pal.accent);
  px(ctx, 5, 3, 3, 1, pal.glow);
  px(ctx, -2, 3, 4, 1, pal.glow);



  px(ctx, -6, 5, 5, 2, pal.metal);
  px(ctx, 3, 5, 5, 2, pal.metal);
  px(ctx, -5, 6, 3, 1, pal.accent);
  px(ctx, 5, 6, 3, 1, pal.glow);
  px(ctx, -2, 6, 4, 1, pal.glow);

  px(ctx, -18, -10, 10, 6, pal.metal);
  px(ctx, 8, -10, 10, 6, pal.metal);
  px(ctx, -16, -8, 6, 3, pal.accent);
  px(ctx, 10, -8, 6, 3, pal.glow);
  px(ctx, -14, -6, 4, 2, pal.glow);
  px(ctx, 12, -6, 4, 2, pal.glow);

  px(ctx, -12, -58, 24, 8, '#163044');
  px(ctx, -10, -57, 8, 4, pal.glow);
  px(ctx, 2, -57, 8, 4, pal.glow);
  px(ctx, -8, -56, 3, 3, '#1a1420');
  px(ctx, 4, -56, 3, 3, '#1a1420');
  px(ctx, -7, -55, 1, 1, '#ffffff');
  px(ctx, 5, -55, 1, 1, '#ffffff');

  px(ctx, -12, -58, 24, 10, '#163044');
  px(ctx, -10, -56, 8, 6, '#d8f8ff');
  px(ctx, 2, -56, 8, 6, '#d8f8ff');
  px(ctx, -8, -55, 4, 4, '#1a1420');
  px(ctx, 4, -55, 4, 4, '#1a1420');
  px(ctx, -7, -54, 2, 2, '#ffffff');
  px(ctx, 5, -54, 2, 2, '#ffffff');

}


function drawVenomAssassin(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -26, -46, 15, 34);
  px(ctx, -24, -16, 11, 14, shade(pal.cape, 16));
  legs(ctx, { ...pal, secondary: shade(pal.primary, -8) }, bob, false, 17);
  px(ctx, -12, -8 + bob, 10, 5, pal.glow);
  px(ctx, 2, -8 - bob, 10, 5, pal.glow);
  torso(ctx, pal, -40, 19, 24);
  px(ctx, -8, -28, 16, 3, pal.accent);
  arms(ctx, pal, -38, slash ? 6 : 0);
  face(ctx, pal, -54);
  px(ctx, -15, -64, 30, 18, pal.secondary);
  px(ctx, -11, -58, 22, 7, pal.primary);
  px(ctx, -26, -76, 14, 22, pal.primary);
  px(ctx, -36, -68, 12, 16, pal.accent);
  px(ctx, -42, -58, 8, 10, pal.glow);
  px(ctx, 12, -76, 14, 22, pal.primary);
  px(ctx, 24, -68, 12, 16, pal.accent);
  px(ctx, 34, -58, 8, 10, pal.glow);
  px(ctx, -22, -88, 12, 14, pal.glow);
  px(ctx, 10, -88, 12, 14, pal.glow);
  px(ctx, -8, -92, 16, 6, pal.accent);
  px(ctx, -8, -80, 16, 6, pal.secondary);
  px(ctx, -8, -72, 16, 6, pal.secondary);
  px(ctx, -9, -52, 6, 5, pal.glow);
  px(ctx, 3, -52, 6, 5, pal.glow);
  px(ctx, -7, -45, 4, 6, '#f4efe4');
  px(ctx, 3, -45, 4, 6, '#f4efe4');
  px(ctx, -5, -40, 10, 3, pal.secondary);
  px(ctx, -18, -58, 6, 8, pal.glow);
  px(ctx, 12, -58, 6, 8, pal.accent);
  px(ctx, -8, -32, 16, 3, pal.glow);
  px(ctx, 12, -34, 8, 6, pal.skin);
  px(ctx, 16, -36, 26, 6, pal.metal);
  px(ctx, 40, -40, 8, 12, pal.secondary);
  px(ctx, 44, -36, 5, 8, pal.glow);
  const drip = Math.sin(t * 10) > 0 ? 2 : 0;
  px(ctx, 45, -32 + drip, 4, 10, pal.glow);
  px(ctx, 46, -22 + drip, 3, 6, pal.accent);
  px(ctx, -20, -30, 7, 12, pal.secondary);
  px(ctx, 16, -22, 8, 10, pal.primary);
  if (slash) {
    px(ctx, 16, -40, 24, 6, pal.accent);
    px(ctx, 38, -46, 7, 14, pal.glow);
    px(ctx, 30, -30, 10, 5, pal.glow);
    px(ctx, 44, -38, 5, 5, '#d4ff7a');
  }
  px(ctx, -42, -64, 8, 8, pal.glow);
  px(ctx, 40, -64, 8, 8, pal.accent);
  px(ctx, -6, -100, 12, 6, pal.glow);
  px(ctx, 18, -42, 28, 4, pal.metal);
  px(ctx, 44, -46, 8, 10, pal.secondary);
  px(ctx, -44, -56, 6, 8, pal.accent);
  px(ctx, 44, -56, 6, 8, pal.glow);
  px(ctx, -8, -106, 16, 4, pal.accent);
  px(ctx, -4, -112, 8, 5, pal.glow);
  px(ctx, -10, -42, 4, 6, '#f4efe4');
  px(ctx, 6, -42, 4, 6, '#f4efe4');
  px(ctx, 46, -28, 3, 8, pal.glow);
  px(ctx, -28, -70, 8, 10, pal.primary);
  px(ctx, 20, -70, 8, 10, pal.primary);
  px(ctx, -40, -60, 8, 10, pal.glow);
  px(ctx, 40, -62, 8, 10, pal.accent);
  px(ctx, -8, -118, 16, 5, pal.glow);
  px(ctx, -12, -38, 8, 4, pal.accent);
  px(ctx, 4, -38, 8, 4, pal.glow);
  px(ctx, -6, -34, 12, 3, pal.secondary);
  px(ctx, 18, -28, 6, 8, pal.glow);
  px(ctx, -40, -70, 6, 10, pal.accent);
  px(ctx, 38, -70, 6, 10, pal.glow);
  px(ctx, -8, -86, 16, 3, pal.secondary);
  px(ctx, 20, -24, 8, 6, pal.primary);
  px(ctx, -18, -24, 6, 8, pal.glow);
  px(ctx, -16, -48, 6, 8, pal.accent);
  px(ctx, 10, -48, 6, 8, pal.glow);
  px(ctx, -8, -20, 16, 3, pal.secondary);
  px(ctx, 28, -48, 8, 6, pal.metal);
  px(ctx, -28, -70, 10, 18, pal.primary);
  px(ctx, 18, -70, 10, 18, pal.primary);
  px(ctx, -34, -62, 8, 12, pal.accent);
  px(ctx, 26, -62, 8, 12, pal.accent);
  px(ctx, -8, -78, 16, 8, pal.secondary);
  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -7, -44, 3, 6, '#f4efe4');
  px(ctx, 4, -44, 3, 6, '#f4efe4');
  px(ctx, -4, -112, 8, 10, pal.glow);
  px(ctx, -2, -120, 5, 8, pal.accent);
  px(ctx, -40, -60, 8, 10, pal.primary);
  px(ctx, 38, -60, 8, 10, pal.primary);
  px(ctx, -12, -70, 24, 4, pal.secondary);
  px(ctx, -8, -68, 16, 2, pal.glow);
  px(ctx, 18, -32, 8, 6, pal.metal);
  px(ctx, -22, -34, 6, 8, pal.accent);
  px(ctx, -44, -52, 6, 10, pal.glow);
  px(ctx, 40, -52, 6, 10, pal.accent);
  px(ctx, -8, -124, 6, 6, pal.glow);
  px(ctx, -10, -40, 4, 5, '#f4efe4');
  px(ctx, 6, -40, 4, 5, '#f4efe4');
  px(ctx, -8, -72, 16, 3, pal.glow);
  px(ctx, 22, -36, 6, 4, pal.accent);
  px(ctx, -24, -28, 6, 6, pal.glow);
  px(ctx, -8, -42, 16, 3, pal.accent);
  px(ctx, 24, -44, 6, 6, pal.glow);
  px(ctx, -30, -40, 6, 8, pal.primary);
  px(ctx, -8, -46, 16, 3, pal.glow);
  px(ctx, 28, -40, 8, 4, pal.metal);
  px(ctx, 42, -34, 6, 8, pal.glow);
  px(ctx, -36, -64, 6, 10, pal.accent);
  px(ctx, 30, -64, 6, 10, pal.glow);
  px(ctx, -6, -126, 12, 4, pal.accent);
  px(ctx, -2, -132, 6, 6, pal.glow);
  px(ctx, -12, -48, 24, 5, pal.secondary);
  px(ctx, -8, -46, 16, 3, pal.glow);
  px(ctx, -6, -44, 4, 3, pal.accent);
  px(ctx, 2, -44, 4, 3, pal.accent);
  px(ctx, 26, -38, 8, 4, pal.metal);
  px(ctx, -18, -22, 6, 6, pal.glow);
  px(ctx, 12, -22, 6, 6, pal.accent);
  px(ctx, -10, -50, 20, 4, pal.glow);
  px(ctx, 24, -42, 6, 6, pal.accent);
  px(ctx, -12, -14 + bob, 6, 3, pal.glow);
  px(ctx, 6, -14 - bob, 6, 3, pal.accent);
  px(ctx, -8, -50, 4, 6, '#ffffff');
  px(ctx, 4, -50, 4, 6, pal.accent);
  px(ctx, -6, -48, 2, 3, pal.glow);
  px(ctx, 6, -48, 2, 3, pal.glow);
  px(ctx, -14, -16 + bob, 6, 3, pal.glow);
  px(ctx, 8, -16 - bob, 6, 3, pal.accent);
  px(ctx, -12, -14 + bob, 3, 2, pal.accent);
  px(ctx, 10, -14 - bob, 3, 2, pal.glow);
  px(ctx, -8, -52, 16, 3, pal.glow);
  px(ctx, 26, -40, 6, 6, pal.accent);
  px(ctx, -14, -18 + bob, 6, 3, pal.glow);
  px(ctx, 8, -18 - bob, 6, 3, pal.accent);
  px(ctx, -12, -16 + bob, 3, 2, pal.accent);
  px(ctx, 10, -16 - bob, 3, 2, pal.glow);
  px(ctx, -8, -54, 16, 3, pal.glow);
  px(ctx, 24, -38, 6, 6, pal.accent);
  px(ctx, -12, -14 + bob, 6, 3, pal.glow);
  px(ctx, 6, -14 - bob, 6, 3, pal.accent);
  px(ctx, -8, -56, 16, 3, pal.glow);
  px(ctx, -14, -12 + bob, 6, 3, pal.glow);
  px(ctx, 8, -12 - bob, 6, 3, pal.accent);
  px(ctx, -12, -10 + bob, 3, 2, pal.accent);
  px(ctx, 10, -10 - bob, 3, 2, pal.glow);
  px(ctx, -8, -58, 16, 3, pal.glow);
  px(ctx, -14, -8 + bob, 6, 3, pal.glow);
  px(ctx, 8, -8 - bob, 6, 3, pal.accent);
  px(ctx, -8, -60, 16, 3, pal.glow);
  px(ctx, -16, -6 + bob, 6, 3, pal.glow);
  px(ctx, 10, -6 - bob, 6, 3, pal.accent);
  px(ctx, -8, -62, 16, 3, pal.accent);
  px(ctx, -16, -4 + bob, 6, 3, pal.metal);
  px(ctx, 10, -4 - bob, 6, 3, pal.glow);
  px(ctx, -14, -2 + bob, 3, 2, pal.accent);
  px(ctx, 12, -2 - bob, 3, 2, pal.glow);
  px(ctx, -8, -64, 16, 2, pal.accent);

  px(ctx, -16, -6 + bob, 6, 3, pal.metal);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -14, -4 + bob, 3, 2, pal.accent);
  px(ctx, 12, -4 - bob, 3, 2, pal.glow);
  px(ctx, -8, -66, 16, 2, pal.accent);

  px(ctx, -16, -8 + bob, 6, 3, pal.metal);
  px(ctx, 10, -8 - bob, 6, 3, pal.glow);
  px(ctx, -14, -6 + bob, 3, 2, pal.accent);
  px(ctx, 12, -6 - bob, 3, 2, pal.glow);
  px(ctx, -8, -68, 16, 2, pal.accent);
  px(ctx, -16, -10 + bob, 6, 3, pal.metal);
  px(ctx, 10, -10 - bob, 6, 3, pal.glow);
  px(ctx, -14, -8 + bob, 3, 2, pal.accent);
  px(ctx, 12, -8 - bob, 3, 2, pal.glow);


  px(ctx, -16, -12 + bob, 6, 3, pal.metal);
  px(ctx, 10, -12 - bob, 6, 3, pal.glow);
  px(ctx, -14, -10 + bob, 3, 2, pal.accent);
  px(ctx, 12, -10 - bob, 3, 2, pal.glow);


  px(ctx, -16, -14 + bob, 6, 3, pal.metal);
  px(ctx, 10, -14 - bob, 6, 3, pal.glow);
  px(ctx, -14, -12 + bob, 3, 2, pal.accent);
  px(ctx, 12, -12 - bob, 3, 2, pal.glow);

  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');
  px(ctx, -16, -16 + bob, 6, 3, pal.metal);
  px(ctx, 10, -16 - bob, 6, 3, pal.glow);
  px(ctx, -14, -14 + bob, 3, 2, pal.accent);
  px(ctx, 12, -14 - bob, 3, 2, pal.glow);
  px(ctx, -16, -18 + bob, 6, 3, pal.metal);
  px(ctx, 10, -18 - bob, 6, 3, pal.glow);
  px(ctx, -14, -16 + bob, 3, 2, pal.accent);
  px(ctx, 12, -16 - bob, 3, 2, pal.glow);
  px(ctx, -16, -20 + bob, 6, 3, pal.metal);
  px(ctx, 10, -20 - bob, 6, 3, pal.glow);
  px(ctx, -14, -18 + bob, 3, 2, pal.accent);
  px(ctx, 12, -18 - bob, 3, 2, pal.glow);

  px(ctx, -16, -22 + bob, 6, 3, pal.metal);
  px(ctx, 10, -22 - bob, 6, 3, pal.glow);
  px(ctx, -14, -20 + bob, 3, 2, pal.accent);
  px(ctx, 12, -20 - bob, 3, 2, pal.glow);

  px(ctx, -16, -24 + bob, 6, 3, pal.metal);
  px(ctx, 10, -24 - bob, 6, 3, pal.glow);
  px(ctx, -14, -22 + bob, 3, 2, pal.accent);
  px(ctx, 12, -22 - bob, 3, 2, pal.glow);

  px(ctx, -16, -28 + bob, 6, 3, pal.metal);
  px(ctx, 10, -28 - bob, 6, 3, pal.glow);
  px(ctx, -14, -26 + bob, 3, 2, pal.accent);
  px(ctx, 12, -26 - bob, 3, 2, pal.glow);


  px(ctx, -16, -30 + bob, 6, 3, pal.metal);
  px(ctx, 10, -30 - bob, 6, 3, pal.glow);
  px(ctx, -14, -28 + bob, 3, 2, pal.accent);
  px(ctx, 12, -28 - bob, 3, 2, pal.glow);

  px(ctx, -16, -32 + bob, 6, 3, pal.metal);
  px(ctx, 10, -32 - bob, 6, 3, pal.glow);
  px(ctx, -14, -30 + bob, 3, 2, pal.accent);
  px(ctx, 12, -30 - bob, 3, 2, pal.glow);

  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');
  px(ctx, -16, -26 + bob, 6, 3, pal.metal);
  px(ctx, 10, -26 - bob, 6, 3, pal.glow);
  px(ctx, -14, -24 + bob, 3, 2, pal.accent);
  px(ctx, 12, -24 - bob, 3, 2, pal.glow);
  px(ctx, -8, -32, 16, 3, pal.accent);
  px(ctx, -4, -31, 8, 2, pal.glow);
  px(ctx, -16, -18, 6, 3, pal.metal);
  px(ctx, 10, -18, 6, 3, pal.glow);

  px(ctx, -10, -42, 20, 5, pal.primary);
  px(ctx, -6, -40, 12, 3, pal.accent);
  px(ctx, -3, -39, 6, 2, pal.glow);

  px(ctx, -10, -34, 20, 4, pal.accent);

  px(ctx, -20, -46, 8, 7, pal.primary);
  px(ctx, 12, -46, 8, 7, pal.primary);
  px(ctx, -18, -45, 4, 3, pal.accent);
  px(ctx, 14, -45, 4, 3, pal.glow);
  px(ctx, -4, -33, 8, 2, pal.glow);
  px(ctx, -16, -30, 6, 8, pal.metal);
  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, 10, -30, 6, 8, pal.metal);
  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');


  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, -24, -38, 10, 8, pal.primary);
  px(ctx, 14, -38, 10, 8, pal.primary);
  px(ctx, -22, -36, 6, 4, pal.accent);
  px(ctx, 16, -36, 6, 4, pal.glow);
  px(ctx, -20, -34, 3, 2, pal.primary);
  px(ctx, 18, -34, 3, 2, pal.glow);
  px(ctx, -23, -40, 8, 3, pal.secondary);
  px(ctx, 15, -40, 8, 3, pal.secondary);

  px(ctx, -26, -44, 10, 8, pal.primary);
  px(ctx, 16, -44, 10, 8, pal.primary);
  px(ctx, -24, -42, 6, 4, pal.accent);
  px(ctx, 18, -42, 6, 4, pal.glow);
  px(ctx, -22, -41, 3, 2, pal.primary);
  px(ctx, 20, -41, 3, 2, pal.glow);
  px(ctx, -25, -46, 8, 3, pal.secondary);
  px(ctx, 17, -46, 8, 3, pal.secondary);

  px(ctx, -12, -50, 24, 6, pal.primary);
  px(ctx, -10, -48, 20, 3, pal.accent);
  px(ctx, -8, -47, 16, 2, pal.glow);
  px(ctx, -14, -52, 8, 4, pal.secondary);
  px(ctx, 6, -52, 8, 4, pal.secondary);
  px(ctx, -4, -49, 8, 2, pal.glow);

  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');

  px(ctx, -16, -44, 6, 5, pal.primary);
  px(ctx, 10, -44, 6, 5, pal.primary);
  px(ctx, -14, -42, 3, 3, pal.accent);
  px(ctx, 12, -42, 3, 3, pal.glow);
  px(ctx, -5, -42, 10, 3, pal.primary);
  px(ctx, -2, -41, 4, 2, pal.glow);
  px(ctx, -18, -48, 6, 5, pal.primary);
  px(ctx, 12, -48, 6, 5, pal.primary);
  px(ctx, -16, -46, 3, 3, pal.accent);
  px(ctx, 14, -46, 3, 3, pal.glow);

  px(ctx, -20, -54, 6, 5, pal.primary);
  px(ctx, 14, -54, 6, 5, pal.primary);
  px(ctx, -18, -52, 3, 3, pal.accent);
  px(ctx, 16, -52, 3, 3, pal.glow);

  px(ctx, -18, -60, 6, 4, pal.primary);
  px(ctx, 12, -60, 6, 4, pal.primary);
  px(ctx, -16, -59, 3, 2, pal.glow);
  px(ctx, 14, -59, 3, 2, pal.glow);

  px(ctx, -24, -62, 7, 8, pal.primary);
  px(ctx, 17, -62, 7, 8, pal.primary);
  px(ctx, -22, -60, 3, 4, pal.accent);
  px(ctx, 19, -60, 3, 4, pal.glow);

  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');

  px(ctx, -5, -44, 10, 4, pal.skin);
  px(ctx, -2, -43, 4, 3, pal.accent);
  px(ctx, -1, -42, 2, 2, pal.glow);

  px(ctx, -5, -38, 10, 3, pal.skin);
  px(ctx, -3, -37, 6, 2, pal.accent);
  px(ctx, -1, -36, 2, 1, pal.glow);

  px(ctx, -5, -32, 10, 3, pal.skin);
  px(ctx, -3, -31, 6, 2, pal.accent);
  px(ctx, -1, -30, 2, 1, pal.glow);

  px(ctx, -5, -26, 10, 3, pal.skin);
  px(ctx, -3, -25, 6, 2, pal.accent);
  px(ctx, -1, -24, 2, 1, pal.glow);

  px(ctx, -14, -22, 10, 4, pal.primary);
  px(ctx, 4, -22, 10, 4, pal.primary);
  px(ctx, -12, -21, 6, 2, pal.accent);
  px(ctx, 6, -21, 6, 2, pal.glow);
  px(ctx, -5, -18, 10, 5, pal.primary);
  px(ctx, -3, -17, 6, 3, pal.accent);
  px(ctx, -1, -16, 2, 2, pal.glow);
  px(ctx, -14, -14, 10, 4, pal.primary);
  px(ctx, 4, -14, 10, 4, pal.primary);
  px(ctx, -12, -13, 6, 2, pal.accent);
  px(ctx, 6, -13, 6, 2, pal.glow);
  px(ctx, -4, -12, 8, 2, pal.glow);

  px(ctx, -12, -10, 8, 4, pal.primary);
  px(ctx, 4, -10, 8, 4, pal.primary);
  px(ctx, -10, -9, 5, 2, pal.accent);
  px(ctx, 6, -9, 5, 2, pal.glow);
  px(ctx, -3, -8, 6, 2, pal.glow);

  px(ctx, -10, -6, 7, 3, pal.primary);
  px(ctx, 4, -6, 7, 3, pal.primary);
  px(ctx, -8, -5, 4, 2, pal.accent);
  px(ctx, 6, -5, 4, 2, pal.glow);
  px(ctx, -2, -4, 4, 2, pal.glow);

  px(ctx, -8, -2, 6, 2, pal.primary);
  px(ctx, 4, -2, 6, 2, pal.primary);
  px(ctx, -6, -1, 3, 2, pal.accent);
  px(ctx, 6, -1, 3, 2, pal.glow);
  px(ctx, -2, 0, 4, 2, pal.glow);

  px(ctx, -8, 2, 6, 2, pal.primary);
  px(ctx, 4, 2, 6, 2, pal.primary);
  px(ctx, -6, 3, 3, 1, pal.accent);
  px(ctx, 6, 3, 3, 1, pal.glow);
  px(ctx, -2, 3, 4, 1, pal.glow);

  px(ctx, -7, 4, 5, 1, pal.primary);
  px(ctx, 3, 4, 5, 1, pal.primary);
  px(ctx, -5, 5, 3, 1, pal.accent);
  px(ctx, 5, 5, 3, 1, pal.glow);
  px(ctx, -2, 5, 4, 1, pal.glow);



  px(ctx, -6, 5, 5, 2, pal.primary);
  px(ctx, 3, 5, 5, 2, pal.primary);
  px(ctx, -5, 6, 3, 1, pal.accent);
  px(ctx, 5, 6, 3, 1, pal.glow);
  px(ctx, -2, 6, 4, 1, pal.glow);

  px(ctx, -18, -10, 10, 6, pal.primary);
  px(ctx, 8, -10, 10, 6, pal.primary);
  px(ctx, -16, -8, 6, 3, pal.accent);
  px(ctx, 10, -8, 6, 3, pal.glow);
  px(ctx, -14, -6, 4, 2, pal.glow);
  px(ctx, 12, -6, 4, 2, pal.glow);

  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');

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
  px(ctx, -14, -42, 28, 2, shade(pal.secondary, -10));
  px(ctx, -13, -18, 26, 4, shade(pal.secondary, -8));
  px(ctx, -8, -16, 16, 2, pal.accent);
  arms(ctx, pal, -40, 0);
  face(ctx, pal, -52);
  px(ctx, -14, -60, 28, 8, pal.secondary);
  px(ctx, -16, -72, 32, 12, pal.secondary);
  px(ctx, -14, -70, 28, 6, pal.accent);
  px(ctx, -12, -82, 24, 8, shade(pal.accent, -18));
  px(ctx, -10, -80, 20, 5, pal.glow);
  px(ctx, -26, -80, 8, 8, shade(pal.accent, -12));
  px(ctx, 18, -80, 8, 8, shade(pal.accent, -12));
  px(ctx, -24, -78, 5, 5, pal.glow);
  px(ctx, 19, -78, 5, 5, pal.glow);
  px(ctx, -32, -74, 6, 6, pal.accent);
  px(ctx, 26, -74, 6, 6, pal.accent);
  px(ctx, -8, -92, 16, 6, shade(pal.accent, -10));
  px(ctx, -6, -90, 12, 4, '#fff6d0');
  px(ctx, -4, -100, 8, 6, pal.accent);
  px(ctx, -2, -98, 4, 4, '#ffffff');
  px(ctx, -20, -92, 6, 6, pal.accent);
  px(ctx, 14, -92, 6, 6, pal.accent);
  px(ctx, -18, -88, 4, 4, pal.glow);
  px(ctx, 14, -88, 4, 4, pal.glow);
  px(ctx, -18, -64, 6, 8, pal.glow);
  px(ctx, 12, -64, 6, 8, pal.accent);
  px(ctx, -18, -74, 4, 6, pal.accent);
  px(ctx, 14, -74, 4, 6, pal.accent);
  px(ctx, -16, -58, 6, 6, pal.glow);
  px(ctx, 10, -58, 6, 6, pal.accent);
  px(ctx, -8, -34, 16, 4, pal.glow);
  px(ctx, 22, -60, 6, 48, pal.metal);
  px(ctx, 16, -36, 8, 6, pal.skin);
  px(ctx, 18, -70, 16, 14, shade(pal.accent, -16));
  px(ctx, 20, -68, 12, 10, pal.glow);
  px(ctx, 22, -66, 8, 6, '#fff6d0');
  px(ctx, 24, -64, 4, 4, pal.accent);
  if (Math.sin(t * 4) > 0) px(ctx, -4, -84, 8, 3, pal.glow);
  if (slash) {
    px(ctx, 16, -46, 22, 20, pal.accent);
    px(ctx, 34, -42, 12, 12, '#fff6d0');
    px(ctx, 40, -36, 6, 6, pal.glow);
  }
  px(ctx, -4, -106, 8, 5, pal.glow);
  px(ctx, -34, -78, 6, 6, pal.accent);
  px(ctx, 28, -78, 6, 6, pal.accent);
  px(ctx, -8, -96, 16, 3, pal.accent);
  px(ctx, -12, -104, 24, 3, shade(pal.accent, -14));
  px(ctx, -8, -110, 16, 3, pal.glow);
  px(ctx, -5, -116, 10, 3, '#fff6d0');
  px(ctx, -38, -80, 5, 5, pal.accent);
  px(ctx, 33, -80, 5, 5, pal.glow);
  px(ctx, -10, -40, 20, 3, pal.accent);
  px(ctx, -4, -120, 8, 4, pal.accent);
  px(ctx, -10, -48, 20, 4, pal.accent);
  px(ctx, -8, -44, 16, 3, '#fff6d0');
  px(ctx, 18, -48, 6, 10, pal.glow);
  px(ctx, -22, -52, 6, 10, pal.accent);
  face(ctx, pal, -52);
  px(ctx, -6, -42, 12, 3, '#fff6d0');
  px(ctx, -12, -58, 24, 4, pal.secondary);
  px(ctx, -22, -68, 6, 8, pal.accent);
  px(ctx, 16, -68, 6, 8, pal.glow);
  px(ctx, -6, -76, 12, 3, pal.secondary);
  px(ctx, 20, -54, 6, 8, pal.metal);
  px(ctx, -28, -46, 6, 10, pal.glow);
  px(ctx, -16, -50, 6, 8, pal.accent);
  px(ctx, 10, -50, 6, 8, pal.glow);
  px(ctx, -10, -20, 8, 5, pal.metal);
  px(ctx, 2, -20, 8, 5, pal.metal);
  px(ctx, -20, -86, 6, 6, pal.accent);
  px(ctx, 14, -86, 6, 6, pal.glow);
  px(ctx, -12, -78, 24, 10, pal.secondary);
  px(ctx, -10, -70, 20, 8, pal.accent);
  px(ctx, -9, -54, 18, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');
  px(ctx, -12, -66, 24, 4, pal.accent);
  px(ctx, -8, -64, 16, 2, pal.glow);
  px(ctx, 20, -58, 6, 10, pal.metal);
  px(ctx, -8, -88, 16, 8, pal.glow);
  px(ctx, -4, -96, 8, 8, pal.accent);
  px(ctx, -4, -104, 8, 10, pal.glow);
  px(ctx, -2, -112, 5, 8, '#fff6d0');
  px(ctx, -22, -78, 8, 6, pal.accent);
  px(ctx, 14, -78, 8, 6, pal.glow);
  px(ctx, -6, -118, 12, 4, '#fff6d0');
  px(ctx, 22, -48, 6, 8, pal.metal);
  px(ctx, -18, -36, 6, 6, pal.glow);
  px(ctx, -8, -80, 16, 3, pal.glow);
  px(ctx, 18, -56, 6, 8, pal.accent);
  px(ctx, -6, -20, 12, 3, pal.metal);
  px(ctx, -8, -44, 16, 3, pal.glow);
  px(ctx, 20, -44, 6, 8, pal.accent);
  px(ctx, -22, -40, 6, 8, pal.glow);
  px(ctx, -8, -48, 16, 3, pal.accent);
  px(ctx, 20, -52, 6, 8, pal.metal);
  px(ctx, -26, -44, 6, 8, pal.glow);
  px(ctx, -6, -122, 12, 4, '#fff6d0');
  px(ctx, 18, -62, 6, 8, pal.glow);
  px(ctx, -16, -24, 6, 4, pal.metal);
  px(ctx, 10, -24, 6, 4, pal.metal);
  px(ctx, -12, -46, 24, 4, pal.glow);
  px(ctx, -8, -44, 16, 2, '#fff6d0');
  px(ctx, 20, -50, 8, 10, pal.metal);
  px(ctx, 22, -56, 4, 6, pal.glow);
  px(ctx, -4, -116, 8, 4, pal.accent);
  px(ctx, -10, -50, 20, 4, pal.glow);
  px(ctx, 18, -46, 6, 8, pal.metal);
  px(ctx, -12, -16 + bob, 6, 3, pal.metal);
  px(ctx, 6, -16 - bob, 6, 3, pal.glow);
  px(ctx, -12, -18, 24, 4, pal.accent);
  px(ctx, -8, -16, 16, 2, pal.glow);
  px(ctx, -16, -28, 6, 6, pal.metal);
  px(ctx, 10, -28, 6, 6, pal.metal);
  px(ctx, -14, -18 + bob, 6, 3, pal.metal);
  px(ctx, 8, -18 - bob, 6, 3, pal.glow);
  px(ctx, -12, -16 + bob, 3, 2, pal.glow);
  px(ctx, 10, -16 - bob, 3, 2, pal.accent);
  px(ctx, -8, -52, 16, 3, pal.glow);
  px(ctx, 20, -48, 6, 6, pal.metal);
  px(ctx, -14, -20 + bob, 6, 3, pal.metal);
  px(ctx, 8, -20 - bob, 6, 3, pal.glow);
  px(ctx, -12, -18 + bob, 3, 2, pal.glow);
  px(ctx, 10, -18 - bob, 3, 2, pal.accent);
  px(ctx, -8, -54, 16, 3, pal.glow);
  px(ctx, 18, -46, 6, 6, pal.metal);
  px(ctx, -12, -16 + bob, 6, 3, pal.metal);
  px(ctx, 6, -16 - bob, 6, 3, pal.glow);
  px(ctx, -8, -56, 16, 3, pal.glow);
  px(ctx, -14, -14 + bob, 6, 3, pal.metal);
  px(ctx, 8, -14 - bob, 6, 3, pal.glow);
  px(ctx, -12, -12 + bob, 3, 2, pal.glow);
  px(ctx, 10, -12 - bob, 3, 2, pal.accent);
  px(ctx, -8, -58, 16, 3, pal.glow);
  px(ctx, -14, -10 + bob, 6, 3, pal.metal);
  px(ctx, 8, -10 - bob, 6, 3, pal.glow);
  px(ctx, -8, -60, 16, 3, pal.glow);
  px(ctx, -16, -6 + bob, 6, 3, pal.metal);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -8, -62, 16, 3, pal.glow);
  px(ctx, -16, -4 + bob, 6, 3, pal.metal);
  px(ctx, 10, -4 - bob, 6, 3, pal.glow);
  px(ctx, -14, -2 + bob, 3, 2, pal.accent);
  px(ctx, 12, -2 - bob, 3, 2, pal.glow);
  px(ctx, -8, -64, 16, 2, pal.accent);

  px(ctx, -16, -6 + bob, 6, 3, pal.metal);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -14, -4 + bob, 3, 2, pal.accent);
  px(ctx, 12, -4 - bob, 3, 2, pal.glow);
  px(ctx, -8, -66, 16, 2, pal.accent);

  px(ctx, -16, -8 + bob, 6, 3, pal.metal);
  px(ctx, 10, -8 - bob, 6, 3, pal.glow);
  px(ctx, -14, -6 + bob, 3, 2, pal.accent);
  px(ctx, 12, -6 - bob, 3, 2, pal.glow);
  px(ctx, -8, -68, 16, 2, pal.accent);
  px(ctx, -16, -10 + bob, 6, 3, pal.metal);
  px(ctx, 10, -10 - bob, 6, 3, pal.glow);
  px(ctx, -14, -8 + bob, 3, 2, pal.accent);
  px(ctx, 12, -8 - bob, 3, 2, pal.glow);


  px(ctx, -16, -12 + bob, 6, 3, pal.metal);
  px(ctx, 10, -12 - bob, 6, 3, pal.glow);
  px(ctx, -14, -10 + bob, 3, 2, pal.accent);
  px(ctx, 12, -10 - bob, 3, 2, pal.glow);


  px(ctx, -16, -14 + bob, 6, 3, pal.metal);
  px(ctx, 10, -14 - bob, 6, 3, pal.glow);
  px(ctx, -14, -12 + bob, 3, 2, pal.accent);
  px(ctx, 12, -12 - bob, 3, 2, pal.glow);

  px(ctx, -8, -52, 16, 12, pal.skin);
  px(ctx, -6, -48, 4, 4, '#1a1420');
  px(ctx, 2, -48, 4, 4, '#1a1420');
  px(ctx, -5, -47, 1, 1, '#ffffff');
  px(ctx, 3, -47, 1, 1, '#ffffff');
  px(ctx, -4, -43, 8, 2, shade(pal.skin, -24));
  px(ctx, -16, -16 + bob, 6, 3, pal.metal);
  px(ctx, 10, -16 - bob, 6, 3, pal.glow);
  px(ctx, -14, -14 + bob, 3, 2, pal.accent);
  px(ctx, 12, -14 - bob, 3, 2, pal.glow);
  px(ctx, -16, -18 + bob, 6, 3, pal.metal);
  px(ctx, 10, -18 - bob, 6, 3, pal.glow);
  px(ctx, -14, -16 + bob, 3, 2, pal.accent);
  px(ctx, 12, -16 - bob, 3, 2, pal.glow);
  px(ctx, -16, -20 + bob, 6, 3, pal.metal);
  px(ctx, 10, -20 - bob, 6, 3, pal.glow);
  px(ctx, -14, -18 + bob, 3, 2, pal.accent);
  px(ctx, 12, -18 - bob, 3, 2, pal.glow);

  px(ctx, -16, -22 + bob, 6, 3, pal.metal);
  px(ctx, 10, -22 - bob, 6, 3, pal.glow);
  px(ctx, -14, -20 + bob, 3, 2, pal.accent);
  px(ctx, 12, -20 - bob, 3, 2, pal.glow);

  px(ctx, -16, -24 + bob, 6, 3, pal.metal);
  px(ctx, 10, -24 - bob, 6, 3, pal.glow);
  px(ctx, -14, -22 + bob, 3, 2, pal.accent);
  px(ctx, 12, -22 - bob, 3, 2, pal.glow);

  px(ctx, -16, -28 + bob, 6, 3, pal.metal);
  px(ctx, 10, -28 - bob, 6, 3, pal.glow);
  px(ctx, -14, -26 + bob, 3, 2, pal.accent);
  px(ctx, 12, -26 - bob, 3, 2, pal.glow);


  px(ctx, -16, -30 + bob, 6, 3, pal.metal);
  px(ctx, 10, -30 - bob, 6, 3, pal.glow);
  px(ctx, -14, -28 + bob, 3, 2, pal.accent);
  px(ctx, 12, -28 - bob, 3, 2, pal.glow);

  px(ctx, -16, -32 + bob, 6, 3, pal.metal);
  px(ctx, 10, -32 - bob, 6, 3, pal.glow);
  px(ctx, -14, -30 + bob, 3, 2, pal.accent);
  px(ctx, 12, -30 - bob, 3, 2, pal.glow);

  px(ctx, -8, -52, 16, 12, pal.skin);
  px(ctx, -6, -48, 4, 4, '#1a1420');
  px(ctx, 2, -48, 4, 4, '#1a1420');
  px(ctx, -5, -47, 1, 1, '#ffffff');
  px(ctx, 3, -47, 1, 1, '#ffffff');
  px(ctx, -16, -26 + bob, 6, 3, pal.metal);
  px(ctx, 10, -26 - bob, 6, 3, pal.glow);
  px(ctx, -14, -24 + bob, 3, 2, pal.accent);
  px(ctx, 12, -24 - bob, 3, 2, pal.glow);
  px(ctx, -8, -32, 16, 3, pal.accent);
  px(ctx, -4, -31, 8, 2, pal.glow);
  px(ctx, -16, -18, 6, 3, pal.metal);
  px(ctx, 10, -18, 6, 3, pal.glow);

  px(ctx, -10, -42, 20, 5, pal.primary);
  px(ctx, -6, -40, 12, 3, pal.accent);
  px(ctx, -3, -39, 6, 2, pal.glow);

  px(ctx, -10, -34, 20, 4, pal.accent);

  px(ctx, -20, -46, 8, 7, pal.primary);
  px(ctx, 12, -46, 8, 7, pal.primary);
  px(ctx, -18, -45, 4, 3, pal.accent);
  px(ctx, 14, -45, 4, 3, pal.glow);
  px(ctx, -4, -33, 8, 2, pal.glow);
  px(ctx, -16, -30, 6, 8, pal.metal);
  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, 10, -30, 6, 8, pal.metal);
  px(ctx, -8, -52, 16, 12, pal.skin);
  px(ctx, -6, -48, 4, 4, '#1a1420');
  px(ctx, 2, -48, 4, 4, '#1a1420');
  px(ctx, -5, -47, 1, 1, '#ffffff');
  px(ctx, 3, -47, 1, 1, '#ffffff');


  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, -24, -38, 10, 8, pal.primary);
  px(ctx, 14, -38, 10, 8, pal.primary);
  px(ctx, -22, -36, 6, 4, pal.accent);
  px(ctx, 16, -36, 6, 4, pal.glow);
  px(ctx, -20, -34, 3, 2, pal.primary);
  px(ctx, 18, -34, 3, 2, pal.glow);
  px(ctx, -23, -40, 8, 3, pal.secondary);
  px(ctx, 15, -40, 8, 3, pal.secondary);

  px(ctx, -26, -44, 10, 8, pal.primary);
  px(ctx, 16, -44, 10, 8, pal.primary);
  px(ctx, -24, -42, 6, 4, pal.accent);
  px(ctx, 18, -42, 6, 4, pal.glow);
  px(ctx, -22, -41, 3, 2, pal.primary);
  px(ctx, 20, -41, 3, 2, pal.glow);
  px(ctx, -25, -46, 8, 3, pal.secondary);
  px(ctx, 17, -46, 8, 3, pal.secondary);

  px(ctx, -12, -50, 24, 6, pal.primary);
  px(ctx, -10, -48, 20, 3, pal.accent);
  px(ctx, -8, -47, 16, 2, pal.glow);
  px(ctx, -14, -52, 8, 4, pal.secondary);
  px(ctx, 6, -52, 8, 4, pal.secondary);
  px(ctx, -4, -49, 8, 2, pal.glow);

  px(ctx, -8, -52, 16, 12, pal.skin);
  px(ctx, -6, -48, 4, 4, '#1a1420');
  px(ctx, 2, -48, 4, 4, '#1a1420');
  px(ctx, -5, -47, 1, 1, '#ffffff');
  px(ctx, 3, -47, 1, 1, '#ffffff');

  px(ctx, -16, -42, 6, 5, pal.primary);
  px(ctx, 10, -42, 6, 5, pal.primary);
  px(ctx, -14, -40, 3, 3, pal.accent);
  px(ctx, 12, -40, 3, 3, pal.glow);
  px(ctx, -5, -40, 10, 3, pal.primary);
  px(ctx, -2, -39, 4, 2, pal.glow);
  px(ctx, -18, -46, 6, 5, pal.primary);
  px(ctx, 12, -46, 6, 5, pal.primary);
  px(ctx, -16, -44, 3, 3, pal.accent);
  px(ctx, 14, -44, 3, 3, pal.glow);

  px(ctx, -20, -52, 6, 5, pal.primary);
  px(ctx, 14, -52, 6, 5, pal.primary);
  px(ctx, -18, -50, 3, 3, pal.accent);
  px(ctx, 16, -50, 3, 3, pal.glow);

  px(ctx, -18, -60, 6, 4, pal.primary);
  px(ctx, 12, -60, 6, 4, pal.primary);
  px(ctx, -16, -59, 3, 2, pal.glow);
  px(ctx, 14, -59, 3, 2, pal.glow);


  px(ctx, -24, -62, 7, 8, pal.primary);
  px(ctx, 17, -62, 7, 8, pal.primary);
  px(ctx, -22, -60, 3, 4, pal.accent);
  px(ctx, 19, -60, 3, 4, pal.glow);

  px(ctx, -8, -52, 16, 12, pal.skin);
  px(ctx, -6, -48, 4, 4, '#1a1420');
  px(ctx, 2, -48, 4, 4, '#1a1420');
  px(ctx, -5, -47, 1, 1, '#ffffff');
  px(ctx, 3, -47, 1, 1, '#ffffff');

  px(ctx, -5, -42, 10, 4, pal.skin);
  px(ctx, -2, -41, 4, 3, pal.accent);
  px(ctx, -1, -40, 2, 2, pal.glow);

  px(ctx, -5, -36, 10, 3, pal.skin);
  px(ctx, -3, -35, 6, 2, pal.accent);
  px(ctx, -1, -34, 2, 1, pal.glow);

  px(ctx, -5, -30, 10, 3, pal.skin);
  px(ctx, -3, -29, 6, 2, pal.accent);
  px(ctx, -1, -28, 2, 1, pal.glow);

  px(ctx, -5, -24, 10, 3, pal.skin);
  px(ctx, -3, -23, 6, 2, pal.accent);
  px(ctx, -1, -22, 2, 1, pal.glow);

  px(ctx, -14, -20, 10, 4, pal.primary);
  px(ctx, 4, -20, 10, 4, pal.primary);
  px(ctx, -12, -19, 6, 2, pal.accent);
  px(ctx, 6, -19, 6, 2, pal.glow);
  px(ctx, -5, -16, 10, 5, pal.primary);
  px(ctx, -3, -15, 6, 3, pal.accent);
  px(ctx, -1, -14, 2, 2, pal.glow);
  px(ctx, -14, -12, 10, 4, pal.primary);
  px(ctx, 4, -12, 10, 4, pal.primary);
  px(ctx, -12, -11, 6, 2, pal.accent);
  px(ctx, 6, -11, 6, 2, pal.glow);
  px(ctx, -4, -10, 8, 2, pal.glow);

  px(ctx, -12, -8, 8, 4, pal.primary);
  px(ctx, 4, -8, 8, 4, pal.primary);
  px(ctx, -10, -7, 5, 2, pal.accent);
  px(ctx, 6, -7, 5, 2, pal.glow);
  px(ctx, -3, -6, 6, 2, pal.glow);

  px(ctx, -10, -4, 7, 3, pal.primary);
  px(ctx, 4, -4, 7, 3, pal.primary);
  px(ctx, -8, -3, 4, 2, pal.accent);
  px(ctx, 6, -3, 4, 2, pal.glow);
  px(ctx, -2, -2, 4, 2, pal.glow);

  px(ctx, -8, 0, 6, 2, pal.primary);
  px(ctx, 4, 0, 6, 2, pal.primary);
  px(ctx, -6, 1, 3, 1, pal.accent);
  px(ctx, 6, 1, 3, 1, pal.glow);
  px(ctx, -2, 1, 4, 1, pal.glow);

  px(ctx, -8, 2, 6, 2, pal.primary);
  px(ctx, 4, 2, 6, 2, pal.primary);
  px(ctx, -6, 3, 3, 1, pal.accent);
  px(ctx, 6, 3, 3, 1, pal.glow);
  px(ctx, -2, 3, 4, 1, pal.glow);

  px(ctx, -7, 4, 5, 1, pal.primary);
  px(ctx, 3, 4, 5, 1, pal.primary);
  px(ctx, -5, 5, 3, 1, pal.accent);
  px(ctx, 5, 5, 3, 1, pal.glow);
  px(ctx, -2, 5, 4, 1, pal.glow);



  px(ctx, -6, 5, 5, 2, pal.primary);
  px(ctx, 3, 5, 5, 2, pal.primary);
  px(ctx, -5, 6, 3, 1, pal.accent);
  px(ctx, 5, 6, 3, 1, pal.glow);
  px(ctx, -2, 6, 4, 1, pal.glow);

  px(ctx, -18, -10, 10, 6, pal.primary);
  px(ctx, 8, -10, 10, 6, pal.primary);
  px(ctx, -16, -8, 6, 3, pal.accent);
  px(ctx, 10, -8, 6, 3, pal.glow);
  px(ctx, -14, -6, 4, 2, pal.glow);
  px(ctx, 12, -6, 4, 2, pal.glow);

  px(ctx, -8, -52, 16, 12, pal.skin);
  px(ctx, -6, -48, 4, 4, '#1a1420');
  px(ctx, 2, -48, 4, 4, '#1a1420');
  px(ctx, -5, -47, 1, 1, '#ffffff');
  px(ctx, 3, -47, 1, 1, '#ffffff');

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
  px(ctx, -38, -60, 10, 12, pal.glow);
  px(ctx, -36, -52, 20, 36, pal.secondary);
  px(ctx, -34, -48, 16, 14, pal.metal);
  px(ctx, -32, -32, 12, 12, pal.glow);
  px(ctx, -30, -20, 8, 8, pal.accent);
  px(ctx, 12, -34, 8, 6, pal.skin);
  px(ctx, 16, -40, 30, 11, pal.metal);
  px(ctx, 44, -48, 12, 20, pal.accent);
  px(ctx, 52, -42, 6, 10, pal.glow);
  px(ctx, 48, -52, 6, 6, pal.metal);
  const gear = Math.floor(t * 8) % 2;
  px(ctx, -34, -32 + gear, 10, 10, pal.metal);
  px(ctx, -32, -20 - gear, 8, 8, pal.accent);
  px(ctx, -30, -54, 10, 10, pal.glow);
  px(ctx, 8, -18, 12, 6, pal.metal);
  px(ctx, -4, -18, 8, 5, pal.secondary);
  px(ctx, -18, -58, 6, 8, pal.accent);
  px(ctx, 12, -58, 6, 8, pal.glow);
  px(ctx, -6, -28, 12, 4, pal.glow);
  px(ctx, 10, -28, 10, 8, pal.secondary);
  px(ctx, 12, -22, 8, 6, pal.metal);
  if (slash) {
    px(ctx, 16, -44, 22, 20, pal.accent);
    px(ctx, 34, -40, 12, 12, pal.glow);
    px(ctx, 28, -28, 8, 6, pal.metal);
  }
  px(ctx, -42, -68, 12, 10, pal.glow);
  px(ctx, 50, -56, 8, 8, pal.accent);
  px(ctx, -6, -98, 12, 10, pal.glow);
  px(ctx, 18, -28, 14, 8, pal.metal);
  px(ctx, -8, -106, 16, 10, pal.accent);
  px(ctx, -4, -112, 8, 8, pal.glow);
  px(ctx, -44, -40, 8, 8, pal.metal);
  px(ctx, -40, -28, 6, 6, pal.accent);
  px(ctx, 42, -38, 10, 8, pal.glow);
  px(ctx, -18, -48, 6, 6, pal.accent);
  px(ctx, 12, -48, 6, 6, pal.glow);
  px(ctx, -48, -44, 10, 12, pal.metal);
  px(ctx, -46, -28, 8, 8, pal.accent);
  px(ctx, 48, -46, 8, 10, pal.glow);
  px(ctx, -6, -116, 12, 8, pal.accent);
  px(ctx, -8, -46, 16, 4, pal.metal);
  px(ctx, -4, -42, 8, 4, pal.glow);
  px(ctx, 16, -24, 8, 6, pal.accent);
  px(ctx, -20, -24, 6, 8, pal.metal);
  px(ctx, -46, -58, 8, 8, pal.glow);
  px(ctx, 44, -42, 8, 8, pal.accent);
  px(ctx, -8, -70, 16, 3, pal.metal);
  px(ctx, 14, -18, 8, 5, pal.accent);
  px(ctx, -28, -36, 6, 8, pal.secondary);
  px(ctx, -16, -46, 6, 8, pal.accent);
  px(ctx, 10, -46, 6, 8, pal.glow);
  px(ctx, -10, -16, 8, 5, pal.metal);
  px(ctx, 2, -16, 8, 5, pal.metal);
  px(ctx, 20, -52, 10, 8, pal.secondary);
  px(ctx, -8, -72, 16, 10, pal.metal);
  px(ctx, -6, -82, 12, 10, pal.accent);
  px(ctx, -3, -90, 6, 8, pal.glow);
  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -12, -70, 24, 4, pal.metal);
  px(ctx, -8, -68, 16, 2, pal.glow);
  px(ctx, -40, -48, 8, 10, pal.accent);
  px(ctx, 42, -40, 8, 8, pal.glow);
  px(ctx, -8, -96, 16, 4, pal.metal);
  px(ctx, 16, -54, 10, 8, pal.glow);
  px(ctx, -28, -36, 6, 6, pal.accent);
  px(ctx, 28, -30, 8, 8, pal.glow);
  px(ctx, -4, -108, 8, 6, '#7ad0ff');
  px(ctx, -8, -72, 16, 3, pal.glow);
  px(ctx, 40, -36, 6, 8, pal.accent);
  px(ctx, -18, -22, 6, 6, pal.metal);
  px(ctx, -8, -40, 16, 3, pal.glow);
  px(ctx, 28, -48, 6, 6, pal.accent);
  px(ctx, -32, -40, 6, 8, pal.metal);
  px(ctx, -8, -44, 16, 3, pal.accent);
  px(ctx, 36, -32, 8, 6, pal.metal);
  px(ctx, 42, -38, 8, 8, pal.glow);
  px(ctx, -38, -44, 8, 8, pal.accent);
  px(ctx, -6, -122, 12, 8, pal.glow);
  px(ctx, -4, -128, 8, 8, pal.accent);
  px(ctx, -42, -62, 10, 8, pal.glow);
  px(ctx, 46, -50, 8, 8, pal.accent);
  px(ctx, 40, -42, 8, 6, pal.metal);
  px(ctx, 20, -20, 8, 5, pal.metal);
  px(ctx, -14, -58, 28, 4, pal.metal);
  px(ctx, -10, -56, 8, 3, pal.glow);
  px(ctx, 2, -56, 8, 3, '#7ad0ff');
  px(ctx, -16, -22, 6, 6, pal.metal);
  px(ctx, 10, -22, 6, 6, pal.metal);
  px(ctx, 42, -44, 8, 6, pal.accent);
  px(ctx, -10, -48, 20, 4, pal.glow);
  px(ctx, 38, -40, 6, 6, pal.accent);
  px(ctx, -12, -16 + bob, 6, 3, pal.metal);
  px(ctx, 6, -16 - bob, 6, 3, pal.glow);
  px(ctx, -14, -62, 28, 3, pal.metal);
  px(ctx, -8, -60, 6, 4, pal.glow);
  px(ctx, 2, -60, 6, 4, '#7ad0ff');
  px(ctx, -14, -18 + bob, 6, 3, pal.metal);
  px(ctx, 8, -18 - bob, 6, 3, pal.glow);
  px(ctx, -12, -16 + bob, 3, 2, pal.glow);
  px(ctx, 10, -16 - bob, 3, 2, pal.accent);
  px(ctx, -8, -50, 16, 3, pal.glow);
  px(ctx, 40, -42, 6, 6, pal.accent);
  px(ctx, -14, -20 + bob, 6, 3, pal.metal);
  px(ctx, 8, -20 - bob, 6, 3, pal.glow);
  px(ctx, -12, -18 + bob, 3, 2, pal.glow);
  px(ctx, 10, -18 - bob, 3, 2, pal.accent);
  px(ctx, -8, -52, 16, 3, pal.glow);
  px(ctx, 38, -40, 6, 6, pal.accent);
  px(ctx, -12, -16 + bob, 6, 3, pal.metal);
  px(ctx, 6, -16 - bob, 6, 3, pal.glow);
  px(ctx, -8, -54, 16, 3, pal.glow);
  px(ctx, -14, -14 + bob, 6, 3, pal.metal);
  px(ctx, 8, -14 - bob, 6, 3, pal.glow);
  px(ctx, -12, -12 + bob, 3, 2, pal.glow);
  px(ctx, 10, -12 - bob, 3, 2, pal.accent);
  px(ctx, -8, -56, 16, 3, pal.glow);
  px(ctx, -14, -10 + bob, 6, 3, pal.metal);
  px(ctx, 8, -10 - bob, 6, 3, pal.glow);
  px(ctx, -8, -58, 16, 3, pal.glow);
  px(ctx, -16, -6 + bob, 6, 3, pal.metal);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -8, -62, 16, 3, pal.glow);
  px(ctx, -16, -4 + bob, 6, 3, pal.metal);
  px(ctx, 10, -4 - bob, 6, 3, pal.glow);
  px(ctx, -14, -2 + bob, 3, 2, pal.accent);
  px(ctx, 12, -2 - bob, 3, 2, pal.glow);
  px(ctx, -8, -64, 16, 2, pal.accent);

  px(ctx, -16, -6 + bob, 6, 3, pal.metal);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -14, -4 + bob, 3, 2, pal.accent);
  px(ctx, 12, -4 - bob, 3, 2, pal.glow);
  px(ctx, -8, -66, 16, 2, pal.accent);

  px(ctx, -16, -8 + bob, 6, 3, pal.metal);
  px(ctx, 10, -8 - bob, 6, 3, pal.glow);
  px(ctx, -14, -6 + bob, 3, 2, pal.accent);
  px(ctx, 12, -6 - bob, 3, 2, pal.glow);
  px(ctx, -8, -68, 16, 2, pal.accent);
  px(ctx, -16, -10 + bob, 6, 3, pal.metal);
  px(ctx, 10, -10 - bob, 6, 3, pal.glow);
  px(ctx, -14, -8 + bob, 3, 2, pal.accent);
  px(ctx, 12, -8 - bob, 3, 2, pal.glow);


  px(ctx, -16, -12 + bob, 6, 3, pal.metal);
  px(ctx, 10, -12 - bob, 6, 3, pal.glow);
  px(ctx, -14, -10 + bob, 3, 2, pal.accent);
  px(ctx, 12, -10 - bob, 3, 2, pal.glow);


  px(ctx, -16, -14 + bob, 6, 3, pal.metal);
  px(ctx, 10, -14 - bob, 6, 3, pal.glow);
  px(ctx, -14, -12 + bob, 3, 2, pal.accent);
  px(ctx, 12, -12 - bob, 3, 2, pal.glow);

  px(ctx, -12, -60, 10, 9, pal.glow);
  px(ctx, 2, -60, 10, 9, pal.glow);
  px(ctx, -10, -58, 6, 5, '#1a1420');
  px(ctx, 4, -58, 6, 5, '#1a1420');
  px(ctx, -8, -57, 2, 2, '#ffffff');
  px(ctx, 6, -57, 2, 2, '#ffffff');
  px(ctx, -16, -16 + bob, 6, 3, pal.metal);
  px(ctx, 10, -16 - bob, 6, 3, pal.glow);
  px(ctx, -14, -14 + bob, 3, 2, pal.accent);
  px(ctx, 12, -14 - bob, 3, 2, pal.glow);
  px(ctx, -12, -60, 10, 9, pal.glow);
  px(ctx, 2, -60, 10, 9, pal.glow);
  px(ctx, -16, -18 + bob, 6, 3, pal.metal);
  px(ctx, 10, -18 - bob, 6, 3, pal.glow);
  px(ctx, -14, -16 + bob, 3, 2, pal.accent);
  px(ctx, 12, -16 - bob, 3, 2, pal.glow);
  px(ctx, -16, -20 + bob, 6, 3, pal.metal);
  px(ctx, 10, -20 - bob, 6, 3, pal.glow);
  px(ctx, -14, -18 + bob, 3, 2, pal.accent);
  px(ctx, 12, -18 - bob, 3, 2, pal.glow);

  px(ctx, -16, -22 + bob, 6, 3, pal.metal);
  px(ctx, 10, -22 - bob, 6, 3, pal.glow);
  px(ctx, -14, -20 + bob, 3, 2, pal.accent);
  px(ctx, 12, -20 - bob, 3, 2, pal.glow);

  px(ctx, -16, -24 + bob, 6, 3, pal.metal);
  px(ctx, 10, -24 - bob, 6, 3, pal.glow);
  px(ctx, -14, -22 + bob, 3, 2, pal.accent);
  px(ctx, 12, -22 - bob, 3, 2, pal.glow);

  px(ctx, -16, -28 + bob, 6, 3, pal.metal);
  px(ctx, 10, -28 - bob, 6, 3, pal.glow);
  px(ctx, -14, -26 + bob, 3, 2, pal.accent);
  px(ctx, 12, -26 - bob, 3, 2, pal.glow);


  px(ctx, -16, -30 + bob, 6, 3, pal.metal);
  px(ctx, 10, -30 - bob, 6, 3, pal.glow);
  px(ctx, -14, -28 + bob, 3, 2, pal.accent);
  px(ctx, 12, -28 - bob, 3, 2, pal.glow);

  px(ctx, -16, -32 + bob, 6, 3, pal.metal);
  px(ctx, 10, -32 - bob, 6, 3, pal.glow);
  px(ctx, -14, -30 + bob, 3, 2, pal.accent);
  px(ctx, 12, -30 - bob, 3, 2, pal.glow);

  px(ctx, -10, -58, 6, 5, '#1a1420');
  px(ctx, 4, -58, 6, 5, '#1a1420');
  px(ctx, -8, -57, 2, 2, '#ffffff');
  px(ctx, 6, -57, 2, 2, '#ffffff');
  px(ctx, -16, -26 + bob, 6, 3, pal.metal);
  px(ctx, 10, -26 - bob, 6, 3, pal.glow);
  px(ctx, -14, -24 + bob, 3, 2, pal.accent);
  px(ctx, 12, -24 - bob, 3, 2, pal.glow);
  px(ctx, -8, -32, 16, 3, pal.accent);
  px(ctx, -4, -31, 8, 2, pal.glow);
  px(ctx, -16, -18, 6, 3, pal.metal);
  px(ctx, 10, -18, 6, 3, pal.glow);

  px(ctx, -10, -42, 20, 5, pal.primary);
  px(ctx, -6, -40, 12, 3, pal.accent);
  px(ctx, -3, -39, 6, 2, pal.glow);

  px(ctx, -10, -34, 20, 4, pal.accent);

  px(ctx, -20, -46, 8, 7, pal.primary);
  px(ctx, 12, -46, 8, 7, pal.primary);
  px(ctx, -18, -45, 4, 3, pal.accent);
  px(ctx, 14, -45, 4, 3, pal.glow);
  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, -4, -33, 8, 2, pal.glow);
  px(ctx, -16, -30, 6, 8, pal.metal);
  px(ctx, 10, -30, 6, 8, pal.metal);
  px(ctx, -10, -58, 6, 5, '#1a1420');
  px(ctx, 4, -58, 6, 5, '#1a1420');
  px(ctx, -8, -57, 2, 2, '#ffffff');
  px(ctx, 6, -57, 2, 2, '#ffffff');


  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, -24, -38, 10, 8, pal.primary);
  px(ctx, 14, -38, 10, 8, pal.primary);
  px(ctx, -22, -36, 6, 4, pal.accent);
  px(ctx, 16, -36, 6, 4, pal.glow);
  px(ctx, -20, -34, 3, 2, pal.primary);
  px(ctx, 18, -34, 3, 2, pal.glow);
  px(ctx, -23, -40, 8, 3, pal.secondary);
  px(ctx, 15, -40, 8, 3, pal.secondary);

  px(ctx, -26, -44, 10, 8, pal.primary);
  px(ctx, 16, -44, 10, 8, pal.primary);
  px(ctx, -24, -42, 6, 4, pal.accent);
  px(ctx, 18, -42, 6, 4, pal.glow);
  px(ctx, -22, -41, 3, 2, pal.primary);
  px(ctx, 20, -41, 3, 2, pal.glow);
  px(ctx, -25, -46, 8, 3, pal.secondary);
  px(ctx, 17, -46, 8, 3, pal.secondary);

  px(ctx, -12, -50, 24, 6, pal.primary);
  px(ctx, -10, -48, 20, 3, pal.accent);
  px(ctx, -8, -47, 16, 2, pal.glow);
  px(ctx, -14, -52, 8, 4, pal.secondary);
  px(ctx, 6, -52, 8, 4, pal.secondary);
  px(ctx, -4, -49, 8, 2, pal.glow);

  px(ctx, -10, -58, 6, 5, '#1a1420');
  px(ctx, 4, -58, 6, 5, '#1a1420');
  px(ctx, -8, -57, 2, 2, '#ffffff');
  px(ctx, 6, -57, 2, 2, '#ffffff');

  px(ctx, -16, -50, 6, 5, pal.primary);
  px(ctx, 10, -50, 6, 5, pal.primary);
  px(ctx, -14, -48, 3, 3, pal.accent);
  px(ctx, 12, -48, 3, 3, pal.glow);
  px(ctx, -5, -50, 10, 3, pal.primary);
  px(ctx, -2, -49, 4, 2, pal.glow);
  px(ctx, -18, -52, 6, 5, pal.primary);
  px(ctx, 12, -52, 6, 5, pal.primary);
  px(ctx, -16, -50, 3, 3, pal.accent);
  px(ctx, 14, -50, 3, 3, pal.glow);

  px(ctx, -20, -58, 6, 5, pal.primary);
  px(ctx, 14, -58, 6, 5, pal.primary);
  px(ctx, -18, -56, 3, 3, pal.accent);
  px(ctx, 16, -56, 3, 3, pal.glow);

  px(ctx, -18, -60, 6, 4, pal.primary);
  px(ctx, 12, -60, 6, 4, pal.primary);
  px(ctx, -16, -59, 3, 2, pal.glow);
  px(ctx, 14, -59, 3, 2, pal.glow);


  px(ctx, -24, -62, 7, 8, pal.primary);
  px(ctx, 17, -62, 7, 8, pal.primary);
  px(ctx, -22, -60, 3, 4, pal.accent);
  px(ctx, 19, -60, 3, 4, pal.glow);

  px(ctx, -10, -58, 6, 5, '#1a1420');
  px(ctx, 4, -58, 6, 5, '#1a1420');
  px(ctx, -8, -57, 2, 2, '#ffffff');
  px(ctx, 6, -57, 2, 2, '#ffffff');

  px(ctx, -5, -50, 10, 4, pal.skin);
  px(ctx, -2, -49, 4, 3, pal.accent);
  px(ctx, -1, -48, 2, 2, pal.glow);

  px(ctx, -5, -44, 10, 3, pal.skin);
  px(ctx, -3, -43, 6, 2, pal.accent);
  px(ctx, -1, -42, 2, 1, pal.glow);

  px(ctx, -5, -38, 10, 3, pal.skin);
  px(ctx, -3, -37, 6, 2, pal.accent);
  px(ctx, -1, -36, 2, 1, pal.glow);

  px(ctx, -5, -32, 10, 3, pal.skin);
  px(ctx, -3, -31, 6, 2, pal.accent);
  px(ctx, -1, -30, 2, 1, pal.glow);

  px(ctx, -14, -26, 10, 4, pal.primary);
  px(ctx, 4, -26, 10, 4, pal.primary);
  px(ctx, -12, -25, 6, 2, pal.accent);
  px(ctx, 6, -25, 6, 2, pal.glow);
  px(ctx, -5, -22, 10, 5, pal.primary);
  px(ctx, -3, -21, 6, 3, pal.accent);
  px(ctx, -1, -20, 2, 2, pal.glow);
  px(ctx, -14, -18, 10, 4, pal.primary);
  px(ctx, 4, -18, 10, 4, pal.primary);
  px(ctx, -12, -17, 6, 2, pal.accent);
  px(ctx, 6, -17, 6, 2, pal.glow);
  px(ctx, -4, -16, 8, 2, pal.glow);

  px(ctx, -12, -14, 8, 4, pal.primary);
  px(ctx, 4, -14, 8, 4, pal.primary);
  px(ctx, -10, -13, 5, 2, pal.accent);
  px(ctx, 6, -13, 5, 2, pal.glow);
  px(ctx, -3, -12, 6, 2, pal.glow);

  px(ctx, -10, -10, 7, 3, pal.primary);
  px(ctx, 4, -10, 7, 3, pal.primary);
  px(ctx, -8, -9, 4, 2, pal.accent);
  px(ctx, 6, -9, 4, 2, pal.glow);
  px(ctx, -2, -8, 4, 2, pal.glow);

  px(ctx, -8, -6, 6, 3, pal.primary);
  px(ctx, 4, -6, 6, 3, pal.primary);
  px(ctx, -6, -5, 3, 2, pal.accent);
  px(ctx, 6, -5, 3, 2, pal.glow);
  px(ctx, -2, -4, 4, 2, pal.glow);

  px(ctx, -8, -2, 6, 3, pal.primary);
  px(ctx, 4, -2, 6, 3, pal.primary);
  px(ctx, -6, -1, 3, 2, pal.accent);
  px(ctx, 6, -1, 3, 2, pal.glow);
  px(ctx, -2, 0, 4, 2, pal.glow);

  px(ctx, -7, 2, 5, 2, pal.primary);
  px(ctx, 3, 2, 5, 2, pal.primary);
  px(ctx, -5, 3, 3, 1, pal.accent);
  px(ctx, 5, 3, 3, 1, pal.glow);
  px(ctx, -2, 3, 4, 1, pal.glow);



  px(ctx, -6, 5, 5, 2, pal.primary);
  px(ctx, 3, 5, 5, 2, pal.primary);
  px(ctx, -5, 6, 3, 1, pal.accent);
  px(ctx, 5, 6, 3, 1, pal.glow);
  px(ctx, -2, 6, 4, 1, pal.glow);

  px(ctx, -18, -10, 10, 6, pal.primary);
  px(ctx, 8, -10, 10, 6, pal.primary);
  px(ctx, -16, -8, 6, 3, pal.accent);
  px(ctx, 10, -8, 6, 3, pal.glow);
  px(ctx, -14, -6, 4, 2, pal.glow);
  px(ctx, 12, -6, 4, 2, pal.glow);

  px(ctx, -10, -58, 6, 5, '#1a1420');
  px(ctx, 4, -58, 6, 5, '#1a1420');
  px(ctx, -8, -57, 2, 2, '#ffffff');
  px(ctx, 6, -57, 2, 2, '#ffffff');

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
  px(ctx, 12, -34, 8, 6, pal.skin);
  px(ctx, -16, -34, 8, 6, pal.skin);
  px(ctx, 16, -50, 32, 28, pal.metal);
  px(ctx, 18, -48, 28, 7, pal.glow);
  px(ctx, 22, -38, 18, 14, pal.accent);
  px(ctx, 42, -44, 10, 12, pal.glow);
  px(ctx, 46, -36, 6, 6, '#ffffff');
  px(ctx, -36, -50, 24, 26, pal.glow);
  px(ctx, -34, -46, 20, 8, pal.accent);
  px(ctx, -30, -34, 12, 12, '#ffffff');
  px(ctx, -38, -40, 6, 8, pal.glow);
  px(ctx, 20, -52, 6, 6, pal.accent);
  px(ctx, -26, -50, 6, 6, pal.glow);
  if (slash) {
    px(ctx, 16, -46, 26, 7, pal.glow);
    px(ctx, 40, -54, 8, 16, pal.accent);
    px(ctx, 30, -36, 14, 5, pal.glow);
    px(ctx, 46, -44, 6, 6, '#ffffff');
  }
  px(ctx, -42 + sway, -58, 12, 28, pal.accent);
  px(ctx, 30 - sway, -56, 12, 26, pal.glow);
  px(ctx, -2, -104, 6, 8, '#ffffff');
  px(ctx, 48, -52, 8, 8, pal.accent);
  px(ctx, 18, -54, 28, 4, pal.accent);
  px(ctx, 22, -42, 20, 3, pal.glow);
  px(ctx, 26, -32, 14, 3, '#ffffff');
  px(ctx, -34, -54, 20, 4, pal.accent);
  px(ctx, -30, -42, 14, 3, pal.glow);
  px(ctx, -6, -100, 12, 4, pal.accent);
  px(ctx, -4, -110, 8, 6, pal.glow);
  px(ctx, 44, -48, 6, 6, pal.accent);
  px(ctx, 50, -56, 10, 10, pal.glow);
  px(ctx, -46 + sway, -62, 10, 12, pal.accent);
  px(ctx, -6, -116, 12, 5, pal.glow);
  px(ctx, -10, -46, 20, 4, pal.accent);
  px(ctx, -8, -42, 16, 3, pal.glow);
  px(ctx, 18, -28, 8, 6, pal.accent);
  px(ctx, -24, -28, 8, 6, pal.glow);
  px(ctx, -8, -70, 16, 3, pal.secondary);
  px(ctx, 46, -40, 6, 8, pal.accent);
  px(ctx, -40, -44, 6, 8, pal.glow);
  px(ctx, -4, -92, 8, 4, pal.accent);
  px(ctx, 18, -22, 6, 6, pal.glow);
  px(ctx, -12, -48, 6, 8, pal.accent);
  px(ctx, 8, -48, 6, 8, pal.glow);
  px(ctx, -10, -18, 8, 5, pal.metal);
  px(ctx, 2, -18, 8, 5, pal.metal);
  px(ctx, -8, -68, 16, 3, pal.secondary);
  px(ctx, -8, -72, 16, 10, pal.accent);
  px(ctx, -4, -82, 8, 10, pal.glow);
  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -12, -70, 24, 4, pal.secondary);
  px(ctx, -8, -68, 16, 2, pal.glow);
  px(ctx, 18, -46, 8, 8, pal.accent);
  px(ctx, -28, -44, 8, 8, pal.glow);
  px(ctx, -36 + sway, -28, 10, 16, pal.glow);
  px(ctx, 22 - sway, -26, 10, 16, pal.cape);
  px(ctx, -4, -90, 8, 6, pal.accent);
  px(ctx, 20, -36, 6, 6, pal.glow);
  px(ctx, -18, -20, 6, 5, pal.metal);
  px(ctx, -8, -74, 16, 3, pal.glow);
  px(ctx, 16, -52, 8, 6, pal.accent);
  px(ctx, -22, -36, 6, 8, pal.glow);
  px(ctx, -8, -40, 16, 3, pal.accent);
  px(ctx, 20, -40, 6, 6, pal.glow);
  px(ctx, -26, -44, 6, 8, pal.glow);
  px(ctx, -8, -44, 16, 3, pal.glow);
  px(ctx, 22, -48, 8, 6, pal.accent);
  px(ctx, -32 + sway, -36, 8, 12, pal.glow);
  px(ctx, 24 - sway, -34, 8, 12, pal.cape);
  px(ctx, -4, -118, 8, 4, '#ffffff');
  px(ctx, 46, -40, 6, 6, pal.accent);
  px(ctx, -12, -46, 24, 4, pal.glow);
  px(ctx, -8, -44, 16, 2, '#ffffff');
  px(ctx, -28 + sway, -42, 10, 16, pal.accent);
  px(ctx, 18 - sway, -40, 10, 16, pal.cape);
  px(ctx, 20, -36, 8, 6, pal.metal);
  px(ctx, -10, -50, 20, 4, pal.glow);
  px(ctx, 18, -32, 6, 6, pal.accent);
  px(ctx, -12, -14 + bob, 6, 3, pal.glow);
  px(ctx, 6, -14 - bob, 6, 3, pal.accent);
  px(ctx, -16, -70, 8, 6, pal.accent);
  px(ctx, 8, -70, 8, 6, pal.glow);
  px(ctx, -14, -68, 4, 3, '#ffffff');
  px(ctx, 10, -68, 4, 3, pal.accent);
  px(ctx, -14, -16 + bob, 6, 3, pal.glow);
  px(ctx, 8, -16 - bob, 6, 3, pal.accent);
  px(ctx, -12, -14 + bob, 3, 2, pal.accent);
  px(ctx, 10, -14 - bob, 3, 2, pal.glow);
  px(ctx, -8, -52, 16, 3, pal.glow);
  px(ctx, 20, -34, 6, 6, pal.accent);
  px(ctx, -14, -18 + bob, 6, 3, pal.glow);
  px(ctx, 8, -18 - bob, 6, 3, pal.accent);
  px(ctx, -12, -16 + bob, 3, 2, pal.accent);
  px(ctx, 10, -16 - bob, 3, 2, pal.glow);
  px(ctx, -8, -54, 16, 3, pal.glow);
  px(ctx, 18, -32, 6, 6, pal.accent);
  px(ctx, -12, -14 + bob, 6, 3, pal.glow);
  px(ctx, 6, -14 - bob, 6, 3, pal.accent);
  px(ctx, -8, -56, 16, 3, pal.glow);
  px(ctx, -14, -12 + bob, 6, 3, pal.glow);
  px(ctx, 8, -12 - bob, 6, 3, pal.accent);
  px(ctx, -12, -10 + bob, 3, 2, pal.accent);
  px(ctx, 10, -10 - bob, 3, 2, pal.glow);
  px(ctx, -8, -58, 16, 3, pal.glow);
  px(ctx, -14, -8 + bob, 6, 3, pal.glow);
  px(ctx, 8, -8 - bob, 6, 3, pal.accent);
  px(ctx, -8, -60, 16, 3, pal.glow);
  px(ctx, -16, -6 + bob, 6, 3, pal.glow);
  px(ctx, 10, -6 - bob, 6, 3, pal.accent);
  px(ctx, -8, -62, 16, 3, pal.accent);
  px(ctx, -16, -4 + bob, 6, 3, pal.metal);
  px(ctx, 10, -4 - bob, 6, 3, pal.glow);
  px(ctx, -14, -2 + bob, 3, 2, pal.accent);
  px(ctx, 12, -2 - bob, 3, 2, pal.glow);
  px(ctx, -8, -64, 16, 2, pal.accent);

  px(ctx, -16, -6 + bob, 6, 3, pal.metal);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -14, -4 + bob, 3, 2, pal.accent);
  px(ctx, 12, -4 - bob, 3, 2, pal.glow);
  px(ctx, -8, -66, 16, 2, pal.accent);

  px(ctx, -16, -8 + bob, 6, 3, pal.metal);
  px(ctx, 10, -8 - bob, 6, 3, pal.glow);
  px(ctx, -14, -6 + bob, 3, 2, pal.accent);
  px(ctx, 12, -6 - bob, 3, 2, pal.glow);
  px(ctx, -8, -68, 16, 2, pal.accent);
  px(ctx, -16, -10 + bob, 6, 3, pal.metal);
  px(ctx, 10, -10 - bob, 6, 3, pal.glow);
  px(ctx, -14, -8 + bob, 3, 2, pal.accent);
  px(ctx, 12, -8 - bob, 3, 2, pal.glow);


  px(ctx, -16, -12 + bob, 6, 3, pal.metal);
  px(ctx, 10, -12 - bob, 6, 3, pal.glow);
  px(ctx, -14, -10 + bob, 3, 2, pal.accent);
  px(ctx, 12, -10 - bob, 3, 2, pal.glow);


  px(ctx, -16, -14 + bob, 6, 3, pal.metal);
  px(ctx, 10, -14 - bob, 6, 3, pal.glow);
  px(ctx, -14, -12 + bob, 3, 2, pal.accent);
  px(ctx, 12, -12 - bob, 3, 2, pal.glow);

  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');
  px(ctx, -4, -45, 8, 2, shade(pal.skin, -24));
  px(ctx, -16, -16 + bob, 6, 3, pal.metal);
  px(ctx, 10, -16 - bob, 6, 3, pal.glow);
  px(ctx, -14, -14 + bob, 3, 2, pal.accent);
  px(ctx, 12, -14 - bob, 3, 2, pal.glow);
  px(ctx, -16, -18 + bob, 6, 3, pal.metal);
  px(ctx, 10, -18 - bob, 6, 3, pal.glow);
  px(ctx, -14, -16 + bob, 3, 2, pal.accent);
  px(ctx, 12, -16 - bob, 3, 2, pal.glow);
  px(ctx, -16, -20 + bob, 6, 3, pal.metal);
  px(ctx, 10, -20 - bob, 6, 3, pal.glow);
  px(ctx, -14, -18 + bob, 3, 2, pal.accent);
  px(ctx, 12, -18 - bob, 3, 2, pal.glow);

  px(ctx, -16, -22 + bob, 6, 3, pal.metal);
  px(ctx, 10, -22 - bob, 6, 3, pal.glow);
  px(ctx, -14, -20 + bob, 3, 2, pal.accent);
  px(ctx, 12, -20 - bob, 3, 2, pal.glow);

  px(ctx, -16, -24 + bob, 6, 3, pal.metal);
  px(ctx, 10, -24 - bob, 6, 3, pal.glow);
  px(ctx, -14, -22 + bob, 3, 2, pal.accent);
  px(ctx, 12, -22 - bob, 3, 2, pal.glow);

  px(ctx, -16, -28 + bob, 6, 3, pal.metal);
  px(ctx, 10, -28 - bob, 6, 3, pal.glow);
  px(ctx, -14, -26 + bob, 3, 2, pal.accent);
  px(ctx, 12, -26 - bob, 3, 2, pal.glow);


  px(ctx, -16, -30 + bob, 6, 3, pal.metal);
  px(ctx, 10, -30 - bob, 6, 3, pal.glow);
  px(ctx, -14, -28 + bob, 3, 2, pal.accent);
  px(ctx, 12, -28 - bob, 3, 2, pal.glow);

  px(ctx, -16, -32 + bob, 6, 3, pal.metal);
  px(ctx, 10, -32 - bob, 6, 3, pal.glow);
  px(ctx, -14, -30 + bob, 3, 2, pal.accent);
  px(ctx, 12, -30 - bob, 3, 2, pal.glow);

  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');
  px(ctx, -16, -26 + bob, 6, 3, pal.metal);
  px(ctx, 10, -26 - bob, 6, 3, pal.glow);
  px(ctx, -14, -24 + bob, 3, 2, pal.accent);
  px(ctx, 12, -24 - bob, 3, 2, pal.glow);
  px(ctx, -8, -32, 16, 3, pal.glow);
  px(ctx, -4, -31, 8, 2, pal.accent);
  px(ctx, -16, -18, 6, 3, pal.glow);
  px(ctx, 10, -18, 6, 3, pal.accent);

  px(ctx, -10, -42, 20, 5, pal.primary);
  px(ctx, -6, -40, 12, 3, pal.glow);
  px(ctx, -3, -39, 6, 2, pal.accent);

  px(ctx, -10, -34, 20, 4, pal.glow);

  px(ctx, -20, -46, 8, 7, pal.primary);
  px(ctx, 12, -46, 8, 7, pal.primary);
  px(ctx, -18, -45, 4, 3, pal.glow);
  px(ctx, 14, -45, 4, 3, pal.accent);
  px(ctx, -4, -33, 8, 2, pal.accent);
  px(ctx, -16, -30, 6, 8, pal.metal);
  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.glow);
  px(ctx, 16, -30, 4, 3, pal.accent);
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, pal.accent);

  px(ctx, 10, -30, 6, 8, pal.metal);
  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');


  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.glow);
  px(ctx, 16, -30, 4, 3, pal.accent);
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, pal.accent);

  px(ctx, -24, -38, 10, 8, pal.primary);
  px(ctx, 14, -38, 10, 8, pal.primary);
  px(ctx, -22, -36, 6, 4, pal.glow);
  px(ctx, 16, -36, 6, 4, pal.accent);
  px(ctx, -20, -34, 3, 2, pal.primary);
  px(ctx, 18, -34, 3, 2, pal.accent);
  px(ctx, -23, -40, 8, 3, pal.secondary);
  px(ctx, 15, -40, 8, 3, pal.secondary);

  px(ctx, -26, -44, 10, 8, pal.primary);
  px(ctx, 16, -44, 10, 8, pal.primary);
  px(ctx, -24, -42, 6, 4, pal.glow);
  px(ctx, 18, -42, 6, 4, pal.accent);
  px(ctx, -22, -41, 3, 2, pal.primary);
  px(ctx, 20, -41, 3, 2, pal.accent);
  px(ctx, -25, -46, 8, 3, pal.secondary);
  px(ctx, 17, -46, 8, 3, pal.secondary);

  px(ctx, -12, -50, 24, 6, pal.primary);
  px(ctx, -10, -48, 20, 3, pal.glow);
  px(ctx, -8, -47, 16, 2, pal.accent);
  px(ctx, -14, -52, 8, 4, pal.secondary);
  px(ctx, 6, -52, 8, 4, pal.secondary);
  px(ctx, -4, -49, 8, 2, pal.accent);

  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');

  px(ctx, -16, -44, 6, 5, pal.primary);
  px(ctx, 10, -44, 6, 5, pal.primary);
  px(ctx, -14, -42, 3, 3, pal.glow);
  px(ctx, 12, -42, 3, 3, pal.accent);
  px(ctx, -5, -42, 10, 3, pal.primary);
  px(ctx, -2, -41, 4, 2, pal.accent);
  px(ctx, -18, -48, 6, 5, pal.primary);
  px(ctx, 12, -48, 6, 5, pal.primary);
  px(ctx, -16, -46, 3, 3, pal.glow);
  px(ctx, 14, -46, 3, 3, pal.accent);

  px(ctx, -20, -54, 6, 5, pal.primary);
  px(ctx, 14, -54, 6, 5, pal.primary);
  px(ctx, -18, -52, 3, 3, pal.glow);
  px(ctx, 16, -52, 3, 3, pal.accent);

  px(ctx, -18, -60, 6, 4, pal.primary);
  px(ctx, 12, -60, 6, 4, pal.primary);
  px(ctx, -16, -59, 3, 2, pal.accent);
  px(ctx, 14, -59, 3, 2, pal.accent);

  px(ctx, -24, -62, 7, 8, pal.primary);
  px(ctx, 17, -62, 7, 8, pal.primary);
  px(ctx, -22, -60, 3, 4, pal.glow);
  px(ctx, 19, -60, 3, 4, pal.accent);

  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');

  px(ctx, -5, -44, 10, 4, pal.skin);
  px(ctx, -2, -43, 4, 3, pal.glow);
  px(ctx, -1, -42, 2, 2, pal.accent);

  px(ctx, -5, -38, 10, 3, pal.skin);
  px(ctx, -3, -37, 6, 2, pal.glow);
  px(ctx, -1, -36, 2, 1, pal.accent);

  px(ctx, -5, -32, 10, 3, pal.skin);
  px(ctx, -3, -31, 6, 2, pal.glow);
  px(ctx, -1, -30, 2, 1, pal.accent);

  px(ctx, -5, -26, 10, 3, pal.skin);
  px(ctx, -3, -25, 6, 2, pal.glow);
  px(ctx, -1, -24, 2, 1, pal.accent);

  px(ctx, -14, -22, 10, 4, pal.primary);
  px(ctx, 4, -22, 10, 4, pal.primary);
  px(ctx, -12, -21, 6, 2, pal.glow);
  px(ctx, 6, -21, 6, 2, pal.accent);
  px(ctx, -5, -18, 10, 5, pal.primary);
  px(ctx, -3, -17, 6, 3, pal.glow);
  px(ctx, -1, -16, 2, 2, pal.accent);
  px(ctx, -14, -14, 10, 4, pal.primary);
  px(ctx, 4, -14, 10, 4, pal.primary);
  px(ctx, -12, -13, 6, 2, pal.glow);
  px(ctx, 6, -13, 6, 2, pal.accent);
  px(ctx, -4, -12, 8, 2, pal.accent);

  px(ctx, -12, -10, 8, 4, pal.primary);
  px(ctx, 4, -10, 8, 4, pal.primary);
  px(ctx, -10, -9, 5, 2, pal.glow);
  px(ctx, 6, -9, 5, 2, pal.accent);
  px(ctx, -3, -8, 6, 2, pal.accent);

  px(ctx, -10, -6, 7, 3, pal.primary);
  px(ctx, 4, -6, 7, 3, pal.primary);
  px(ctx, -8, -5, 4, 2, pal.glow);
  px(ctx, 6, -5, 4, 2, pal.accent);
  px(ctx, -2, -4, 4, 2, pal.accent);

  px(ctx, -8, -2, 6, 2, pal.primary);
  px(ctx, 4, -2, 6, 2, pal.primary);
  px(ctx, -6, -1, 3, 2, pal.glow);
  px(ctx, 6, -1, 3, 2, pal.accent);
  px(ctx, -2, 0, 4, 2, pal.accent);

  px(ctx, -8, 2, 6, 2, pal.primary);
  px(ctx, 4, 2, 6, 2, pal.primary);
  px(ctx, -6, 3, 3, 1, pal.glow);
  px(ctx, 6, 3, 3, 1, pal.accent);
  px(ctx, -2, 3, 4, 1, pal.accent);

  px(ctx, -7, 4, 5, 1, pal.primary);
  px(ctx, 3, 4, 5, 1, pal.primary);
  px(ctx, -5, 5, 3, 1, pal.glow);
  px(ctx, 5, 5, 3, 1, pal.accent);
  px(ctx, -2, 5, 4, 1, pal.accent);



  px(ctx, -6, 5, 5, 2, pal.primary);
  px(ctx, 3, 5, 5, 2, pal.primary);
  px(ctx, -5, 6, 3, 1, pal.glow);
  px(ctx, 5, 6, 3, 1, pal.accent);
  px(ctx, -2, 6, 4, 1, pal.accent);

  px(ctx, -18, -10, 10, 6, pal.primary);
  px(ctx, 8, -10, 10, 6, pal.primary);
  px(ctx, -16, -8, 6, 3, pal.glow);
  px(ctx, 10, -8, 6, 3, pal.accent);
  px(ctx, -14, -6, 4, 2, pal.accent);
  px(ctx, 12, -6, 4, 2, pal.accent);

  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');

}


function drawMagmaBrute(ctx, pal, bob, slash, t) {
  legs(ctx, pal, bob, true, 20);
  px(ctx, -18, -22, 14, 10, pal.secondary);
  px(ctx, 4, -22, 14, 10, pal.secondary);
  px(ctx, -17, -12 + bob, 14, 8, shade(pal.secondary, -18));
  px(ctx, 3, -12 - bob, 14, 8, shade(pal.secondary, -18));
  px(ctx, -16, -6 + bob, 14, 6, pal.secondary);
  px(ctx, 2, -6 - bob, 14, 6, pal.secondary);
  px(ctx, -15, -4 + bob, 6, 4, pal.glow);
  px(ctx, 10, -4 - bob, 6, 4, pal.glow);
  px(ctx, -24, -54, 48, 34, pal.primary);
  px(ctx, -18, -50, 6, 18, pal.glow);
  px(ctx, 12, -48, 5, 16, pal.accent);
  px(ctx, -16, -46, 32, 14, pal.glow);
  px(ctx, -10, -42, 20, 8, pal.accent);
  px(ctx, -7, -36, 14, 10, '#ffefb0');
  px(ctx, -20, -28, 8, 4, shade(pal.primary, -16));
  px(ctx, 12, -28, 8, 4, shade(pal.primary, -16));
  px(ctx, -28, -48, 12, 14, pal.secondary);
  px(ctx, 16, -48, 12, 14, pal.secondary);
  px(ctx, -34, -40, 12, 12, pal.primary);
  px(ctx, 22, -40, 12, 12, pal.primary);
  px(ctx, slash ? 22 : 20, -36, 18, 18, pal.primary);
  px(ctx, slash ? 25 : 23, -33, 12, 12, pal.glow);
  px(ctx, slash ? 28 : 26, -30, 6, 6, '#fff1c2');
  px(ctx, -38, -36, 18, 18, pal.secondary);
  px(ctx, -35, -33, 12, 12, pal.glow);
  px(ctx, -18, -70, 36, 22, pal.secondary);
  px(ctx, -13, -60, 26, 8, '#2a1008');
  px(ctx, -10, -59, 8, 5, pal.glow);
  px(ctx, 2, -59, 8, 5, pal.glow);
  px(ctx, -8, -58, 3, 3, '#fff1c2');
  px(ctx, 4, -58, 3, 3, '#fff1c2');
  px(ctx, -18, -84, 36, 16, '#ffefb0');
  px(ctx, -14, -96, 12, 14, '#fff6d0');
  px(ctx, 2, -98, 12, 16, '#ffe08a');
  px(ctx, -6, -106, 10, 12, '#ffffff');
  px(ctx, -22, -78, 8, 10, pal.glow);
  px(ctx, 14, -78, 8, 10, pal.accent);
  px(ctx, -20, -88, 8, 10, pal.accent);
  px(ctx, 12, -88, 8, 10, pal.accent);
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
  px(ctx, -44, -38, 10, 22, pal.primary);
  px(ctx, 34, -38, 10, 22, pal.primary);
  px(ctx, -42, -20, 12, 8, pal.secondary);
  px(ctx, 30, -20, 12, 8, pal.secondary);
  px(ctx, -8, -114, 16, 8, '#fff6d0');
  px(ctx, -6, -122, 12, 6, '#ffffff');
  px(ctx, -22, -92, 6, 8, pal.glow);
  px(ctx, 16, -94, 6, 8, pal.accent);
  px(ctx, -28, -44, 6, 12, pal.glow);
  px(ctx, 22, -42, 6, 12, pal.accent);
  px(ctx, -48, -42, 6, 14, pal.secondary);
  px(ctx, 42, -42, 6, 14, pal.secondary);
  px(ctx, -18, -6 + bob, 14, 5, pal.secondary);
  px(ctx, 4, -6 - bob, 14, 5, pal.secondary);
  px(ctx, -8, -128, 16, 6, '#fff6d0');
  px(ctx, -4, -134, 8, 6, '#ffffff');
  px(ctx, -12, -50, 4, 12, pal.accent);
  px(ctx, 8, -48, 4, 10, pal.glow);
  px(ctx, -6, -30, 12, 3, '#fff1c2');
  px(ctx, -18, -40, 6, 8, pal.glow);
  px(ctx, 12, -40, 6, 8, pal.accent);
  px(ctx, -26, -50, 6, 10, pal.glow);
  px(ctx, 20, -50, 6, 10, pal.accent);
  px(ctx, -8, -78, 16, 3, pal.glow);
  px(ctx, -16, -8 + bob, 6, 3, pal.accent);
  px(ctx, 10, -8 - bob, 6, 3, pal.glow);
  px(ctx, -30, -52, 8, 8, pal.secondary);
  px(ctx, 22, -52, 8, 8, pal.secondary);
  px(ctx, -12, -16, 10, 5, pal.secondary);
  px(ctx, 2, -16, 10, 5, pal.secondary);
  px(ctx, -12, -78, 24, 12, pal.secondary);
  px(ctx, -8, -88, 16, 10, '#ffefb0');
  px(ctx, -4, -96, 8, 8, '#fff6d0');
  px(ctx, -10, -60, 8, 6, pal.glow);
  px(ctx, 2, -60, 8, 6, pal.glow);
  px(ctx, -8, -59, 3, 3, '#1a1420');
  px(ctx, 4, -59, 3, 3, '#1a1420');
  px(ctx, -16, -22, 12, 8, pal.secondary);
  px(ctx, 4, -22, 12, 8, pal.secondary);
  px(ctx, -12, -76, 24, 4, pal.secondary);
  px(ctx, -8, -74, 16, 2, pal.glow);
  px(ctx, -20, -18, 8, 6, pal.glow);
  px(ctx, 12, -18, 8, 6, pal.accent);
  px(ctx, -8, -100, 16, 4, '#ffefb0');
  px(ctx, -28, -40, 6, 8, pal.glow);
  px(ctx, 22, -40, 6, 8, pal.accent);
  px(ctx, -16, -12 + bob, 12, 4, shade(pal.secondary, -20));
  px(ctx, 4, -12 - bob, 12, 4, shade(pal.secondary, -20));
  px(ctx, -4, -70, 8, 3, '#ff7a2a');
  px(ctx, -8, -52, 16, 4, pal.glow);
  px(ctx, -18, -36, 6, 8, pal.accent);
  px(ctx, 12, -36, 6, 8, pal.glow);
  px(ctx, -8, -42, 16, 3, pal.accent);
  px(ctx, 18, -44, 6, 6, pal.glow);
  px(ctx, -22, -40, 6, 8, pal.secondary);
  px(ctx, -10, -46, 20, 4, pal.glow);
  px(ctx, -6, -44, 12, 2, '#fff1c2');
  px(ctx, -20, -20, 8, 6, pal.glow);
  px(ctx, 12, -20, 8, 6, pal.accent);
  px(ctx, -6, -136, 12, 4, '#ffffff');
  px(ctx, -28, -46, 6, 8, pal.glow);
  px(ctx, 22, -46, 6, 8, pal.accent);
  px(ctx, -14, -40, 28, 4, pal.glow);
  px(ctx, -8, -38, 16, 2, '#fff1c2');
  px(ctx, -20, -22, 8, 6, pal.glow);
  px(ctx, 12, -22, 8, 6, pal.accent);
  px(ctx, -6, -128, 12, 4, pal.accent);
  px(ctx, -12, -44, 24, 4, pal.glow);
  px(ctx, -16, -18 + bob, 10, 4, pal.secondary);
  px(ctx, 6, -18 - bob, 10, 4, pal.secondary);
  px(ctx, -12, -14 + bob, 6, 3, pal.glow);
  px(ctx, 6, -14 - bob, 6, 3, pal.accent);
  px(ctx, -22, -36, 8, 6, pal.glow);
  px(ctx, 14, -36, 8, 6, pal.accent);
  px(ctx, -20, -34, 4, 3, '#fff1c2');
  px(ctx, 16, -34, 4, 3, pal.glow);
  px(ctx, -18, -16 + bob, 10, 4, pal.secondary);
  px(ctx, 8, -16 - bob, 10, 4, pal.secondary);
  px(ctx, -16, -14 + bob, 6, 2, pal.glow);
  px(ctx, 10, -14 - bob, 6, 2, pal.accent);
  px(ctx, -8, -42, 16, 3, pal.glow);
  px(ctx, -4, -132, 8, 4, pal.accent);
  px(ctx, -18, -18 + bob, 10, 4, pal.secondary);
  px(ctx, 8, -18 - bob, 10, 4, pal.secondary);
  px(ctx, -16, -16 + bob, 6, 2, pal.glow);
  px(ctx, 10, -16 - bob, 6, 2, pal.accent);
  px(ctx, -8, -44, 16, 3, pal.glow);
  px(ctx, -4, -134, 8, 4, pal.accent);
  px(ctx, -16, -14 + bob, 6, 2, pal.glow);
  px(ctx, 10, -14 - bob, 6, 2, pal.accent);
  px(ctx, -8, -46, 16, 3, pal.glow);
  px(ctx, -18, -12 + bob, 8, 3, pal.secondary);
  px(ctx, 10, -12 - bob, 8, 3, pal.secondary);
  px(ctx, -16, -10 + bob, 4, 2, pal.glow);
  px(ctx, 12, -10 - bob, 4, 2, pal.accent);
  px(ctx, -8, -48, 16, 3, pal.glow);
  px(ctx, -18, -8 + bob, 8, 3, pal.secondary);
  px(ctx, 10, -8 - bob, 8, 3, pal.secondary);
  px(ctx, -8, -50, 16, 3, pal.glow);
  px(ctx, -16, -6 + bob, 6, 3, pal.secondary);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -8, -62, 16, 3, pal.glow);
  px(ctx, -16, -4 + bob, 6, 3, pal.metal);
  px(ctx, 10, -4 - bob, 6, 3, pal.glow);
  px(ctx, -14, -2 + bob, 3, 2, pal.accent);
  px(ctx, 12, -2 - bob, 3, 2, pal.glow);
  px(ctx, -8, -64, 16, 2, pal.accent);

  px(ctx, -16, -6 + bob, 6, 3, pal.metal);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -14, -4 + bob, 3, 2, pal.accent);
  px(ctx, 12, -4 - bob, 3, 2, pal.glow);
  px(ctx, -8, -66, 16, 2, pal.accent);

  px(ctx, -16, -8 + bob, 6, 3, pal.metal);
  px(ctx, 10, -8 - bob, 6, 3, pal.glow);
  px(ctx, -14, -6 + bob, 3, 2, pal.accent);
  px(ctx, 12, -6 - bob, 3, 2, pal.glow);
  px(ctx, -8, -68, 16, 2, pal.accent);
  px(ctx, -18, -10 + bob, 8, 3, pal.metal);
  px(ctx, 10, -10 - bob, 8, 3, pal.glow);
  px(ctx, -16, -8 + bob, 4, 2, pal.accent);
  px(ctx, 12, -8 - bob, 4, 2, pal.glow);


  px(ctx, -18, -12 + bob, 8, 3, pal.metal);
  px(ctx, 10, -12 - bob, 8, 3, pal.glow);
  px(ctx, -16, -10 + bob, 4, 2, pal.accent);
  px(ctx, 12, -10 - bob, 4, 2, pal.glow);


  px(ctx, -18, -14 + bob, 8, 3, pal.metal);
  px(ctx, 10, -14 - bob, 8, 3, pal.glow);
  px(ctx, -16, -12 + bob, 4, 2, pal.accent);
  px(ctx, 12, -12 - bob, 4, 2, pal.glow);

  px(ctx, -10, -58, 20, 12, pal.primary);
  px(ctx, -8, -55, 6, 5, '#ffefb0');
  px(ctx, 2, -55, 6, 5, '#ffefb0');
  px(ctx, -6, -54, 2, 3, '#1a1420');
  px(ctx, 4, -54, 2, 3, '#1a1420');
  px(ctx, -18, -16 + bob, 8, 3, pal.metal);
  px(ctx, 10, -16 - bob, 8, 3, pal.glow);
  px(ctx, -16, -14 + bob, 4, 2, pal.accent);
  px(ctx, 12, -14 - bob, 4, 2, pal.glow);
  px(ctx, -18, -18 + bob, 8, 3, pal.metal);
  px(ctx, 10, -18 - bob, 8, 3, pal.glow);
  px(ctx, -16, -16 + bob, 4, 2, pal.accent);
  px(ctx, 12, -16 - bob, 4, 2, pal.glow);
  px(ctx, -18, -20 + bob, 8, 3, pal.metal);
  px(ctx, 10, -20 - bob, 8, 3, pal.glow);
  px(ctx, -16, -18 + bob, 4, 2, pal.accent);
  px(ctx, 12, -18 - bob, 4, 2, pal.glow);

  px(ctx, -18, -22 + bob, 8, 3, pal.metal);
  px(ctx, 10, -22 - bob, 8, 3, pal.glow);
  px(ctx, -16, -20 + bob, 4, 2, pal.accent);
  px(ctx, 12, -20 - bob, 4, 2, pal.glow);

  px(ctx, -18, -24 + bob, 8, 3, pal.metal);
  px(ctx, 10, -24 - bob, 8, 3, pal.glow);
  px(ctx, -16, -22 + bob, 4, 2, pal.accent);
  px(ctx, 12, -22 - bob, 4, 2, pal.glow);

  px(ctx, -18, -28 + bob, 8, 3, pal.metal);
  px(ctx, 10, -28 - bob, 8, 3, pal.glow);
  px(ctx, -16, -26 + bob, 4, 2, pal.accent);
  px(ctx, 12, -26 - bob, 4, 2, pal.glow);


  px(ctx, -18, -30 + bob, 8, 3, pal.metal);
  px(ctx, 10, -30 - bob, 8, 3, pal.glow);
  px(ctx, -16, -28 + bob, 4, 2, pal.accent);
  px(ctx, 12, -28 - bob, 4, 2, pal.glow);

  px(ctx, -18, -32 + bob, 8, 3, pal.metal);
  px(ctx, 10, -32 - bob, 8, 3, pal.glow);
  px(ctx, -16, -30 + bob, 4, 2, pal.accent);
  px(ctx, 12, -30 - bob, 4, 2, pal.glow);

  px(ctx, -10, -58, 20, 12, pal.primary);
  px(ctx, -8, -55, 6, 5, '#ffefb0');
  px(ctx, 2, -55, 6, 5, '#ffefb0');
  px(ctx, -6, -54, 2, 3, '#1a1420');
  px(ctx, 4, -54, 2, 3, '#1a1420');
  px(ctx, -16, -26 + bob, 6, 3, pal.metal);
  px(ctx, 10, -26 - bob, 6, 3, pal.glow);
  px(ctx, -14, -24 + bob, 3, 2, pal.accent);
  px(ctx, 12, -24 - bob, 3, 2, pal.glow);
  px(ctx, -10, -36, 20, 3, pal.glow);
  px(ctx, -6, -35, 12, 2, pal.accent);
  px(ctx, -18, -18, 8, 3, pal.metal);
  px(ctx, 10, -18, 8, 3, pal.glow);

  px(ctx, -12, -44, 24, 6, pal.secondary);
  px(ctx, -6, -42, 12, 3, pal.glow);
  px(ctx, -3, -41, 6, 2, pal.accent);

  px(ctx, -12, -34, 24, 4, pal.glow);

  px(ctx, -20, -46, 8, 7, pal.secondary);
  px(ctx, 12, -46, 8, 7, pal.secondary);
  px(ctx, -18, -45, 4, 3, pal.glow);
  px(ctx, 14, -45, 4, 3, pal.accent);
  px(ctx, -6, -33, 12, 2, pal.accent);
  px(ctx, -18, -30, 8, 8, pal.metal);
  px(ctx, -22, -32, 8, 7, pal.secondary);
  px(ctx, 14, -32, 8, 7, pal.secondary);
  px(ctx, -20, -30, 4, 3, pal.glow);
  px(ctx, 16, -30, 4, 3, pal.accent);
  px(ctx, -18, -28, 2, 2, pal.secondary);
  px(ctx, 18, -28, 2, 2, pal.accent);

  px(ctx, 10, -30, 8, 8, pal.metal);
  px(ctx, -10, -58, 20, 12, pal.primary);
  px(ctx, -8, -55, 6, 5, '#ffefb0');
  px(ctx, 2, -55, 6, 5, '#ffefb0');
  px(ctx, -6, -54, 2, 3, '#1a1420');
  px(ctx, 4, -54, 2, 3, '#1a1420');


  px(ctx, -22, -32, 8, 7, pal.secondary);
  px(ctx, 14, -32, 8, 7, pal.secondary);
  px(ctx, -20, -30, 4, 3, pal.glow);
  px(ctx, 16, -30, 4, 3, pal.accent);
  px(ctx, -18, -28, 2, 2, pal.secondary);
  px(ctx, 18, -28, 2, 2, pal.accent);

  px(ctx, -26, -38, 12, 8, pal.secondary);
  px(ctx, 14, -38, 12, 8, pal.secondary);
  px(ctx, -24, -36, 8, 4, pal.glow);
  px(ctx, 16, -36, 8, 4, pal.accent);
  px(ctx, -22, -34, 4, 2, pal.secondary);
  px(ctx, 18, -34, 4, 2, pal.accent);
  px(ctx, -25, -40, 10, 3, pal.primary);
  px(ctx, 15, -40, 10, 3, pal.primary);

  px(ctx, -28, -44, 12, 8, pal.secondary);
  px(ctx, 16, -44, 12, 8, pal.secondary);
  px(ctx, -26, -42, 8, 4, pal.glow);
  px(ctx, 18, -42, 8, 4, pal.accent);
  px(ctx, -24, -41, 4, 2, pal.secondary);
  px(ctx, 20, -41, 4, 2, pal.accent);
  px(ctx, -27, -46, 10, 3, pal.primary);
  px(ctx, 17, -46, 10, 3, pal.primary);

  px(ctx, -12, -50, 24, 6, pal.secondary);
  px(ctx, -10, -48, 20, 3, pal.glow);
  px(ctx, -8, -47, 16, 2, pal.accent);
  px(ctx, -14, -52, 8, 4, pal.primary);
  px(ctx, 6, -52, 8, 4, pal.primary);
  px(ctx, -4, -49, 8, 2, pal.accent);

  px(ctx, -10, -58, 20, 12, pal.primary);
  px(ctx, -8, -55, 6, 5, '#ffefb0');
  px(ctx, 2, -55, 6, 5, '#ffefb0');
  px(ctx, -6, -54, 2, 3, '#1a1420');
  px(ctx, 4, -54, 2, 3, '#1a1420');

  px(ctx, -16, -48, 6, 5, pal.secondary);
  px(ctx, 10, -48, 6, 5, pal.secondary);
  px(ctx, -14, -46, 3, 3, pal.glow);
  px(ctx, 12, -46, 3, 3, pal.accent);
  px(ctx, -5, -46, 10, 3, pal.primary);
  px(ctx, -2, -45, 4, 2, pal.accent);
  px(ctx, -20, -52, 7, 6, pal.secondary);
  px(ctx, 13, -52, 7, 6, pal.secondary);
  px(ctx, -18, -50, 4, 3, pal.glow);
  px(ctx, 14, -50, 4, 3, pal.accent);

  px(ctx, -22, -58, 7, 6, pal.secondary);
  px(ctx, 15, -58, 7, 6, pal.secondary);
  px(ctx, -20, -56, 4, 3, pal.glow);
  px(ctx, 16, -56, 4, 3, pal.accent);

  px(ctx, -18, -60, 6, 4, pal.secondary);
  px(ctx, 12, -60, 6, 4, pal.secondary);
  px(ctx, -16, -59, 3, 2, pal.accent);
  px(ctx, 14, -59, 3, 2, pal.accent);


  px(ctx, -24, -64, 7, 8, pal.secondary);
  px(ctx, 17, -64, 7, 8, pal.secondary);
  px(ctx, -22, -62, 3, 4, pal.glow);
  px(ctx, 19, -62, 3, 4, pal.accent);

  px(ctx, -10, -58, 20, 12, pal.primary);
  px(ctx, -8, -55, 6, 5, '#ffefb0');
  px(ctx, 2, -55, 6, 5, '#ffefb0');
  px(ctx, -6, -54, 2, 3, '#1a1420');
  px(ctx, 4, -54, 2, 3, '#1a1420');

  px(ctx, -6, -48, 12, 4, pal.primary);
  px(ctx, -3, -47, 6, 3, pal.glow);
  px(ctx, -1, -46, 2, 2, pal.accent);

  px(ctx, -6, -42, 12, 3, pal.primary);
  px(ctx, -3, -41, 6, 2, pal.glow);
  px(ctx, -1, -40, 2, 1, pal.accent);

  px(ctx, -6, -36, 12, 3, pal.primary);
  px(ctx, -3, -35, 6, 2, pal.glow);
  px(ctx, -1, -34, 2, 1, pal.accent);

  px(ctx, -6, -30, 12, 3, pal.primary);
  px(ctx, -3, -29, 6, 2, pal.glow);
  px(ctx, -1, -28, 2, 1, pal.accent);

  px(ctx, -16, -26, 12, 4, pal.primary);
  px(ctx, 4, -26, 12, 4, pal.primary);
  px(ctx, -14, -25, 8, 2, pal.glow);
  px(ctx, 6, -25, 8, 2, pal.accent);
  px(ctx, -6, -22, 12, 6, pal.primary);
  px(ctx, -4, -21, 8, 4, pal.glow);
  px(ctx, -2, -20, 4, 2, pal.accent);
  px(ctx, -16, -18, 12, 4, pal.primary);
  px(ctx, 4, -18, 12, 4, pal.primary);
  px(ctx, -14, -17, 8, 2, pal.glow);
  px(ctx, 6, -17, 8, 2, pal.accent);
  px(ctx, -6, -16, 12, 2, pal.accent);

  px(ctx, -14, -14, 10, 4, pal.primary);
  px(ctx, 4, -14, 10, 4, pal.primary);
  px(ctx, -12, -13, 6, 2, pal.glow);
  px(ctx, 6, -13, 6, 2, pal.accent);
  px(ctx, -4, -12, 8, 2, pal.accent);

  px(ctx, -12, -10, 8, 3, pal.primary);
  px(ctx, 4, -10, 8, 3, pal.primary);
  px(ctx, -10, -9, 5, 2, pal.glow);
  px(ctx, 6, -9, 5, 2, pal.accent);
  px(ctx, -2, -8, 4, 2, pal.accent);

  px(ctx, -10, -6, 7, 3, pal.primary);
  px(ctx, 4, -6, 7, 3, pal.primary);
  px(ctx, -8, -5, 4, 2, pal.glow);
  px(ctx, 6, -5, 4, 2, pal.accent);
  px(ctx, -2, -4, 4, 2, pal.accent);

  px(ctx, -8, -2, 6, 3, pal.primary);
  px(ctx, 4, -2, 6, 3, pal.primary);
  px(ctx, -6, -1, 3, 2, pal.glow);
  px(ctx, 6, -1, 3, 2, pal.accent);
  px(ctx, -2, 0, 4, 2, pal.accent);

  px(ctx, -7, 2, 5, 2, pal.primary);
  px(ctx, 3, 2, 5, 2, pal.primary);
  px(ctx, -5, 3, 3, 1, pal.glow);
  px(ctx, 5, 3, 3, 1, pal.accent);
  px(ctx, -2, 3, 4, 1, pal.accent);



  px(ctx, -6, 5, 5, 2, pal.primary);
  px(ctx, 3, 5, 5, 2, pal.primary);
  px(ctx, -5, 6, 3, 1, pal.glow);
  px(ctx, 5, 6, 3, 1, pal.accent);
  px(ctx, -2, 6, 4, 1, pal.accent);

  px(ctx, -18, -10, 10, 6, pal.primary);
  px(ctx, 8, -10, 10, 6, pal.primary);
  px(ctx, -16, -8, 6, 3, pal.glow);
  px(ctx, 10, -8, 6, 3, pal.accent);
  px(ctx, -14, -6, 4, 2, pal.accent);
  px(ctx, 12, -6, 4, 2, pal.accent);

  px(ctx, -10, -58, 20, 12, pal.primary);
  px(ctx, -8, -55, 6, 5, '#ffefb0');
  px(ctx, 2, -55, 6, 5, '#ffefb0');
  px(ctx, -6, -54, 2, 3, '#1a1420');
  px(ctx, 4, -54, 2, 3, '#1a1420');

}


function drawPhantomBard(ctx, pal, bob, slash, t) {
  cape(ctx, pal, t, -26, -48, 16, 38);
  px(ctx, -24, -16, 12, 14, shade(pal.cape, 18));
  legs(ctx, pal, bob, false, 17);
  torso(ctx, pal, -40, 21, 24);
  px(ctx, -8, -28, 16, 3, pal.accent);
  arms(ctx, pal, -38, 0);
  face(ctx, pal, -54);
  px(ctx, -16, -64, 32, 12, shade(pal.secondary, 20));
  px(ctx, -11, -76, 22, 12, pal.accent);
  px(ctx, -22, -72, 10, 14, pal.glow);
  px(ctx, 13, -74, 12, 10, pal.accent);
  px(ctx, -8, -86, 16, 10, pal.glow);
  px(ctx, -3, -94, 6, 8, '#ffe08a');
  px(ctx, 10, -84, 8, 6, pal.accent);
  px(ctx, -18, -80, 6, 8, pal.accent);
  px(ctx, 12, -80, 6, 8, pal.glow);
  px(ctx, -16, -58, 6, 8, pal.glow);
  px(ctx, 10, -58, 6, 8, pal.accent);
  px(ctx, -8, -32, 16, 3, pal.glow);
  px(ctx, 12, -34, 8, 6, pal.skin);
  px(ctx, 12, -44, 26, 28, pal.metal);
  px(ctx, 14, -40, 22, 20, pal.secondary);
  px(ctx, 20, -34, 10, 10, pal.accent);
  px(ctx, 36, -62, 7, 38, pal.metal);
  px(ctx, 32, -70, 16, 10, pal.glow);
  px(ctx, 38, -78, 7, 10, pal.accent);
  px(ctx, 18, -30, 16, 3, '#ffffff');
  px(ctx, 20, -28, 14, 3, '#ffffff');
  px(ctx, 20, -24, 14, 2, pal.glow);
  px(ctx, 34, -48, 3, 22, pal.accent);
  const note = Math.sin(t * 9) * 3;
  px(ctx, 34, -58 + note, 5, 5, pal.accent);
  px(ctx, 38, -52 + note, 4, 8, pal.glow);
  px(ctx, 36, -46 + note, 4, 4, pal.accent);
  if (slash) {
    px(ctx, 30, -46, 14, 14, pal.accent);
    px(ctx, 42, -42, 8, 8, pal.glow);
    px(ctx, 48, -36, 5, 5, '#ffe08a');
  }
  px(ctx, -6, -102, 12, 10, pal.glow);
  px(ctx, 40, -84, 6, 8, pal.accent);
  px(ctx, 18, -48, 20, 4, '#ffffff');
  px(ctx, 44, -40, 8, 18, pal.metal);
  px(ctx, -8, -110, 16, 8, pal.accent);
  px(ctx, -4, -116, 8, 8, pal.glow);
  px(ctx, 36, -86, 10, 6, pal.accent);
  px(ctx, 42, -92, 6, 6, pal.glow);
  px(ctx, 16, -52, 18, 3, pal.accent);
  px(ctx, -24, -70, 8, 8, pal.glow);
  px(ctx, 14, -70, 8, 8, pal.accent);
  px(ctx, 46, -72, 8, 8, pal.glow);
  px(ctx, 40, -96, 8, 6, pal.accent);
  px(ctx, -6, -124, 12, 10, pal.glow);
  px(ctx, -10, -46, 20, 4, pal.accent);
  px(ctx, -8, -42, 16, 3, pal.glow);
  px(ctx, 18, -36, 6, 8, pal.accent);
  px(ctx, 42, -58, 4, 12, pal.glow);
  px(ctx, -20, -62, 6, 8, pal.accent);
  px(ctx, 12, -62, 6, 8, pal.glow);
  px(ctx, 28, -36, 4, 14, pal.accent);
  px(ctx, -6, -90, 12, 3, pal.glow);
  px(ctx, 40, -66, 6, 8, pal.metal);
  px(ctx, -18, -68, 8, 10, pal.accent);
  px(ctx, 12, -68, 8, 10, pal.glow);
  px(ctx, 14, -50, 24, 8, pal.metal);
  px(ctx, 18, -46, 16, 4, pal.accent);
  px(ctx, -8, -20, 16, 3, pal.glow);
  px(ctx, -10, -72, 20, 10, pal.accent);
  px(ctx, -6, -82, 12, 10, pal.glow);
  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -12, -70, 24, 4, pal.accent);
  px(ctx, -8, -68, 16, 2, pal.glow);
  px(ctx, 40, -74, 8, 8, pal.metal);
  px(ctx, -20, -64, 6, 8, pal.glow);
  px(ctx, -6, -90, 12, 4, pal.accent);
  px(ctx, 28, -42, 10, 3, pal.glow);
  px(ctx, 32, -38, 8, 2, pal.accent);
  px(ctx, -24, -36, 6, 8, pal.glow);
  px(ctx, 18, -78, 6, 6, pal.metal);
  px(ctx, -8, -74, 16, 3, pal.glow);
  px(ctx, 34, -46, 8, 4, pal.accent);
  px(ctx, -16, -24, 6, 6, pal.glow);
  px(ctx, -8, -40, 16, 3, pal.accent);
  px(ctx, 22, -40, 6, 6, pal.glow);
  px(ctx, 36, -52, 6, 6, pal.metal);
  px(ctx, -8, -44, 16, 3, pal.glow);
  px(ctx, 38, -44, 8, 6, pal.accent);
  px(ctx, 42, -80, 6, 8, pal.glow);
  px(ctx, -20, -28, 6, 6, pal.accent);
  px(ctx, -6, -128, 12, 8, pal.glow);
  px(ctx, -4, -134, 8, 8, pal.accent);
  px(ctx, 30, -34, 8, 3, pal.metal);
  px(ctx, -12, -46, 24, 4, pal.accent);
  px(ctx, -8, -44, 16, 2, pal.glow);
  px(ctx, 34, -58, 6, 8, pal.glow);
  px(ctx, 36, -64, 4, 6, pal.accent);
  px(ctx, -16, -22, 6, 6, pal.glow);
  px(ctx, 10, -22, 6, 6, pal.accent);
  px(ctx, -10, -50, 20, 4, pal.accent);
  px(ctx, 32, -54, 6, 6, pal.glow);
  px(ctx, -12, -14 + bob, 6, 3, pal.glow);
  px(ctx, 6, -14 - bob, 6, 3, pal.accent);
  px(ctx, 28, -42, 4, 8, pal.metal);
  px(ctx, 30, -40, 2, 4, pal.glow);
  px(ctx, -16, -36, 6, 6, pal.accent);
  px(ctx, 10, -36, 6, 6, pal.glow);
  px(ctx, -14, -16 + bob, 6, 3, pal.glow);
  px(ctx, 8, -16 - bob, 6, 3, pal.accent);
  px(ctx, -12, -14 + bob, 3, 2, pal.accent);
  px(ctx, 10, -14 - bob, 3, 2, pal.glow);
  px(ctx, -8, -52, 16, 3, pal.accent);
  px(ctx, 32, -56, 6, 6, pal.glow);
  px(ctx, -14, -18 + bob, 6, 3, pal.glow);
  px(ctx, 8, -18 - bob, 6, 3, pal.accent);
  px(ctx, -12, -16 + bob, 3, 2, pal.accent);
  px(ctx, 10, -16 - bob, 3, 2, pal.glow);
  px(ctx, -8, -54, 16, 3, pal.accent);
  px(ctx, 30, -54, 6, 6, pal.glow);
  px(ctx, -12, -14 + bob, 6, 3, pal.glow);
  px(ctx, 6, -14 - bob, 6, 3, pal.accent);
  px(ctx, -8, -56, 16, 3, pal.accent);
  px(ctx, -14, -12 + bob, 6, 3, pal.glow);
  px(ctx, 8, -12 - bob, 6, 3, pal.accent);
  px(ctx, -12, -10 + bob, 3, 2, pal.accent);
  px(ctx, 10, -10 - bob, 3, 2, pal.glow);
  px(ctx, -8, -58, 16, 3, pal.accent);
  px(ctx, -14, -8 + bob, 6, 3, pal.glow);
  px(ctx, 8, -8 - bob, 6, 3, pal.accent);
  px(ctx, -8, -60, 16, 3, pal.accent);
  px(ctx, -16, -6 + bob, 6, 3, pal.glow);
  px(ctx, 10, -6 - bob, 6, 3, pal.accent);
  px(ctx, -8, -62, 16, 3, pal.accent);
  px(ctx, -16, -4 + bob, 6, 3, pal.metal);
  px(ctx, 10, -4 - bob, 6, 3, pal.glow);
  px(ctx, -14, -2 + bob, 3, 2, pal.accent);
  px(ctx, 12, -2 - bob, 3, 2, pal.glow);
  px(ctx, -8, -64, 16, 2, pal.accent);

  px(ctx, -16, -6 + bob, 6, 3, pal.metal);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -14, -4 + bob, 3, 2, pal.accent);
  px(ctx, 12, -4 - bob, 3, 2, pal.glow);
  px(ctx, -8, -66, 16, 2, pal.accent);

  px(ctx, -16, -8 + bob, 6, 3, pal.metal);
  px(ctx, 10, -8 - bob, 6, 3, pal.glow);
  px(ctx, -14, -6 + bob, 3, 2, pal.accent);
  px(ctx, 12, -6 - bob, 3, 2, pal.glow);
  px(ctx, -8, -68, 16, 2, pal.accent);
  px(ctx, -16, -10 + bob, 6, 3, pal.metal);
  px(ctx, 10, -10 - bob, 6, 3, pal.glow);
  px(ctx, -14, -8 + bob, 3, 2, pal.accent);
  px(ctx, 12, -8 - bob, 3, 2, pal.glow);


  px(ctx, -16, -12 + bob, 6, 3, pal.metal);
  px(ctx, 10, -12 - bob, 6, 3, pal.glow);
  px(ctx, -14, -10 + bob, 3, 2, pal.accent);
  px(ctx, 12, -10 - bob, 3, 2, pal.glow);


  px(ctx, -16, -14 + bob, 6, 3, pal.metal);
  px(ctx, 10, -14 - bob, 6, 3, pal.glow);
  px(ctx, -14, -12 + bob, 3, 2, pal.accent);
  px(ctx, 12, -12 - bob, 3, 2, pal.glow);

  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');
  px(ctx, -16, -16 + bob, 6, 3, pal.metal);
  px(ctx, 10, -16 - bob, 6, 3, pal.glow);
  px(ctx, -14, -14 + bob, 3, 2, pal.accent);
  px(ctx, 12, -14 - bob, 3, 2, pal.glow);
  px(ctx, -16, -18 + bob, 6, 3, pal.metal);
  px(ctx, 10, -18 - bob, 6, 3, pal.glow);
  px(ctx, -14, -16 + bob, 3, 2, pal.accent);
  px(ctx, 12, -16 - bob, 3, 2, pal.glow);
  px(ctx, -16, -20 + bob, 6, 3, pal.metal);
  px(ctx, 10, -20 - bob, 6, 3, pal.glow);
  px(ctx, -14, -18 + bob, 3, 2, pal.accent);
  px(ctx, 12, -18 - bob, 3, 2, pal.glow);

  px(ctx, -16, -22 + bob, 6, 3, pal.metal);
  px(ctx, 10, -22 - bob, 6, 3, pal.glow);
  px(ctx, -14, -20 + bob, 3, 2, pal.accent);
  px(ctx, 12, -20 - bob, 3, 2, pal.glow);

  px(ctx, -16, -24 + bob, 6, 3, pal.metal);
  px(ctx, 10, -24 - bob, 6, 3, pal.glow);
  px(ctx, -14, -22 + bob, 3, 2, pal.accent);
  px(ctx, 12, -22 - bob, 3, 2, pal.glow);

  px(ctx, -16, -28 + bob, 6, 3, pal.metal);
  px(ctx, 10, -28 - bob, 6, 3, pal.glow);
  px(ctx, -14, -26 + bob, 3, 2, pal.accent);
  px(ctx, 12, -26 - bob, 3, 2, pal.glow);


  px(ctx, -16, -30 + bob, 6, 3, pal.metal);
  px(ctx, 10, -30 - bob, 6, 3, pal.glow);
  px(ctx, -14, -28 + bob, 3, 2, pal.accent);
  px(ctx, 12, -28 - bob, 3, 2, pal.glow);

  px(ctx, -16, -32 + bob, 6, 3, pal.metal);
  px(ctx, 10, -32 - bob, 6, 3, pal.glow);
  px(ctx, -14, -30 + bob, 3, 2, pal.accent);
  px(ctx, 12, -30 - bob, 3, 2, pal.glow);

  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');
  px(ctx, -16, -26 + bob, 6, 3, pal.metal);
  px(ctx, 10, -26 - bob, 6, 3, pal.glow);
  px(ctx, -14, -24 + bob, 3, 2, pal.accent);
  px(ctx, 12, -24 - bob, 3, 2, pal.glow);
  px(ctx, -8, -32, 16, 3, pal.accent);
  px(ctx, -4, -31, 8, 2, pal.glow);
  px(ctx, -16, -18, 6, 3, pal.metal);
  px(ctx, 10, -18, 6, 3, pal.glow);

  px(ctx, -10, -42, 20, 5, pal.primary);
  px(ctx, -6, -40, 12, 3, pal.accent);
  px(ctx, -3, -39, 6, 2, pal.glow);

  px(ctx, -10, -34, 20, 4, pal.accent);

  px(ctx, -20, -46, 8, 7, pal.primary);
  px(ctx, 12, -46, 8, 7, pal.primary);
  px(ctx, -18, -45, 4, 3, pal.accent);
  px(ctx, 14, -45, 4, 3, pal.glow);
  px(ctx, -4, -33, 8, 2, pal.glow);
  px(ctx, -16, -30, 6, 8, pal.metal);
  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, 10, -30, 6, 8, pal.metal);
  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');


  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, -24, -38, 10, 8, pal.primary);
  px(ctx, 14, -38, 10, 8, pal.primary);
  px(ctx, -22, -36, 6, 4, pal.accent);
  px(ctx, 16, -36, 6, 4, pal.glow);
  px(ctx, -20, -34, 3, 2, pal.primary);
  px(ctx, 18, -34, 3, 2, pal.glow);
  px(ctx, -23, -40, 8, 3, pal.secondary);
  px(ctx, 15, -40, 8, 3, pal.secondary);

  px(ctx, -26, -44, 10, 8, pal.primary);
  px(ctx, 16, -44, 10, 8, pal.primary);
  px(ctx, -24, -42, 6, 4, pal.accent);
  px(ctx, 18, -42, 6, 4, pal.glow);
  px(ctx, -22, -41, 3, 2, pal.primary);
  px(ctx, 20, -41, 3, 2, pal.glow);
  px(ctx, -25, -46, 8, 3, pal.secondary);
  px(ctx, 17, -46, 8, 3, pal.secondary);

  px(ctx, -12, -50, 24, 6, pal.primary);
  px(ctx, -10, -48, 20, 3, pal.accent);
  px(ctx, -8, -47, 16, 2, pal.glow);
  px(ctx, -14, -52, 8, 4, pal.secondary);
  px(ctx, 6, -52, 8, 4, pal.secondary);
  px(ctx, -4, -49, 8, 2, pal.glow);

  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');

  px(ctx, -16, -44, 6, 5, pal.primary);
  px(ctx, 10, -44, 6, 5, pal.primary);
  px(ctx, -14, -42, 3, 3, pal.accent);
  px(ctx, 12, -42, 3, 3, pal.glow);
  px(ctx, -5, -42, 10, 3, pal.primary);
  px(ctx, -2, -41, 4, 2, pal.glow);
  px(ctx, -18, -48, 6, 5, pal.primary);
  px(ctx, 12, -48, 6, 5, pal.primary);
  px(ctx, -16, -46, 3, 3, pal.accent);
  px(ctx, 14, -46, 3, 3, pal.glow);

  px(ctx, -20, -54, 6, 5, pal.primary);
  px(ctx, 14, -54, 6, 5, pal.primary);
  px(ctx, -18, -52, 3, 3, pal.accent);
  px(ctx, 16, -52, 3, 3, pal.glow);

  px(ctx, -18, -60, 6, 4, pal.primary);
  px(ctx, 12, -60, 6, 4, pal.primary);
  px(ctx, -16, -59, 3, 2, pal.glow);
  px(ctx, 14, -59, 3, 2, pal.glow);

  px(ctx, -24, -62, 7, 8, pal.primary);
  px(ctx, 17, -62, 7, 8, pal.primary);
  px(ctx, -22, -60, 3, 4, pal.accent);
  px(ctx, 19, -60, 3, 4, pal.glow);

  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');

  px(ctx, -5, -44, 10, 4, pal.skin);
  px(ctx, -2, -43, 4, 3, pal.accent);
  px(ctx, -1, -42, 2, 2, pal.glow);

  px(ctx, -5, -38, 10, 3, pal.skin);
  px(ctx, -3, -37, 6, 2, pal.accent);
  px(ctx, -1, -36, 2, 1, pal.glow);

  px(ctx, -5, -32, 10, 3, pal.skin);
  px(ctx, -3, -31, 6, 2, pal.accent);
  px(ctx, -1, -30, 2, 1, pal.glow);

  px(ctx, -5, -26, 10, 3, pal.skin);
  px(ctx, -3, -25, 6, 2, pal.accent);
  px(ctx, -1, -24, 2, 1, pal.glow);

  px(ctx, -14, -22, 10, 4, pal.primary);
  px(ctx, 4, -22, 10, 4, pal.primary);
  px(ctx, -12, -21, 6, 2, pal.accent);
  px(ctx, 6, -21, 6, 2, pal.glow);
  px(ctx, -5, -18, 10, 5, pal.primary);
  px(ctx, -3, -17, 6, 3, pal.accent);
  px(ctx, -1, -16, 2, 2, pal.glow);
  px(ctx, -14, -14, 10, 4, pal.primary);
  px(ctx, 4, -14, 10, 4, pal.primary);
  px(ctx, -12, -13, 6, 2, pal.accent);
  px(ctx, 6, -13, 6, 2, pal.glow);
  px(ctx, -4, -12, 8, 2, pal.glow);

  px(ctx, -12, -10, 8, 4, pal.primary);
  px(ctx, 4, -10, 8, 4, pal.primary);
  px(ctx, -10, -9, 5, 2, pal.accent);
  px(ctx, 6, -9, 5, 2, pal.glow);
  px(ctx, -3, -8, 6, 2, pal.glow);

  px(ctx, -10, -6, 7, 3, pal.primary);
  px(ctx, 4, -6, 7, 3, pal.primary);
  px(ctx, -8, -5, 4, 2, pal.accent);
  px(ctx, 6, -5, 4, 2, pal.glow);
  px(ctx, -2, -4, 4, 2, pal.glow);

  px(ctx, -8, -2, 6, 2, pal.primary);
  px(ctx, 4, -2, 6, 2, pal.primary);
  px(ctx, -6, -1, 3, 2, pal.accent);
  px(ctx, 6, -1, 3, 2, pal.glow);
  px(ctx, -2, 0, 4, 2, pal.glow);

  px(ctx, -8, 2, 6, 2, pal.primary);
  px(ctx, 4, 2, 6, 2, pal.primary);
  px(ctx, -6, 3, 3, 1, pal.accent);
  px(ctx, 6, 3, 3, 1, pal.glow);
  px(ctx, -2, 3, 4, 1, pal.glow);

  px(ctx, -7, 4, 5, 1, pal.primary);
  px(ctx, 3, 4, 5, 1, pal.primary);
  px(ctx, -5, 5, 3, 1, pal.accent);
  px(ctx, 5, 5, 3, 1, pal.glow);
  px(ctx, -2, 5, 4, 1, pal.glow);



  px(ctx, -6, 5, 5, 2, pal.primary);
  px(ctx, 3, 5, 5, 2, pal.primary);
  px(ctx, -5, 6, 3, 1, pal.accent);
  px(ctx, 5, 6, 3, 1, pal.glow);
  px(ctx, -2, 6, 4, 1, pal.glow);

  px(ctx, -18, -10, 10, 6, pal.primary);
  px(ctx, 8, -10, 10, 6, pal.primary);
  px(ctx, -16, -8, 6, 3, pal.accent);
  px(ctx, 10, -8, 6, 3, pal.glow);
  px(ctx, -14, -6, 4, 2, pal.glow);
  px(ctx, 12, -6, 4, 2, pal.glow);

  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');

}


function drawVoidWalker(ctx, pal, bob, slash, t) {
  const hover = Math.sin(t * 5) * 2;
  ctx.globalAlpha = 0.85;
  px(ctx, -16, -10 + hover, 32, 8, pal.secondary);
  px(ctx, -10, -6 + hover, 20, 5, pal.glow);
  px(ctx, -5, -3 + hover, 10, 3, '#7af0ff');
  ctx.globalAlpha = 1;
  legs(ctx, { ...pal, secondary: shade(pal.primary, -4) }, bob, false, 18);
  px(ctx, -13, -5 + bob, 11, 5, '#7af0ff');
  px(ctx, 2, -5 - bob, 11, 5, '#7af0ff');
  px(ctx, -11, -3 + bob, 4, 2, '#ffffff');
  px(ctx, 5, -3 - bob, 4, 2, '#ffffff');
  torso(ctx, pal, -42, 22, 26);
  px(ctx, -9, -38, 18, 12, pal.glow);
  px(ctx, -4, -34, 9, 6, '#7af0ff');
  arms(ctx, pal, -40, 0);
  px(ctx, -18, -40, 7, 14, pal.primary);
  px(ctx, 11, -40, 7, 14, pal.primary);
  px(ctx, 16, -36, 8, 6, pal.skin);
  px(ctx, -6, -46, 12, 6, pal.secondary);
  face(ctx, pal, -54);
  px(ctx, -8, -51, 6, 6, '#1a1420');
  px(ctx, 2, -51, 6, 6, '#1a1420');
  px(ctx, -7, -50, 3, 3, '#ffffff');
  px(ctx, 3, -50, 3, 3, '#ffffff');
  px(ctx, -13, -4 + bob, 12, 6, '#7af0ff');
  px(ctx, 1, -4 - bob, 12, 6, '#7af0ff');
  px(ctx, -14, -64, 28, 12, pal.secondary);
  px(ctx, -8, -74, 16, 10, pal.glow);
  px(ctx, -4, -82, 8, 8, '#7af0ff');
  px(ctx, -2, -88, 4, 7, '#ffffff');
  px(ctx, -16, -68, 5, 8, pal.glow);
  px(ctx, 11, -68, 5, 8, pal.glow);
  px(ctx, 16, -40, 12, 7, pal.primary);
  px(ctx, 24, -54, 22, 22, pal.glow);
  px(ctx, 28, -50, 14, 14, '#7af0ff');
  px(ctx, 32, -46, 7, 7, '#ffffff');
  px(ctx, 22, -48, 6, 10, pal.primary);
  px(ctx, 28, -54, 6, 6, pal.accent);
  px(ctx, -8, -70, 16, 4, '#7af0ff');
  px(ctx, -8, -34, 16, 4, '#ffffff');
  px(ctx, -22, -38, 8, 18, pal.secondary);
  if (slash) {
    px(ctx, 34, -48, 16, 16, pal.glow);
    px(ctx, 46, -42, 8, 8, '#7af0ff');
    px(ctx, 52, -36, 5, 5, '#ffffff');
  }
  px(ctx, -15, -6 + bob, 14, 7, '#7af0ff');
  px(ctx, 1, -6 - bob, 14, 7, '#7af0ff');
  px(ctx, 28, -56, 22, 22, pal.glow);
  px(ctx, 32, -52, 14, 14, '#7af0ff');
  px(ctx, 36, -48, 6, 6, '#ffffff');
  px(ctx, -10, -52, 8, 8, '#ffffff');
  px(ctx, 2, -52, 8, 8, '#ffffff');
  px(ctx, 30, -60, 8, 4, pal.accent);
  px(ctx, 40, -42, 6, 4, pal.glow);
  px(ctx, -6, -92, 12, 4, '#7af0ff');
  px(ctx, -2, -98, 4, 5, '#ffffff');
  px(ctx, -18, -44, 6, 10, pal.glow);
  px(ctx, -16, -4 + bob, 14, 6, '#7af0ff');
  px(ctx, 2, -4 - bob, 14, 6, '#7af0ff');
  px(ctx, 46, -50, 8, 8, '#7af0ff');
  px(ctx, 22, -42, 8, 8, pal.primary);
  px(ctx, -8, -46, 16, 4, '#7af0ff');
  px(ctx, -6, -42, 12, 3, '#ffffff');
  px(ctx, 18, -36, 6, 8, pal.glow);
  px(ctx, -16, -36, 6, 10, pal.secondary);
  px(ctx, -14, -8 + bob, 12, 5, '#7af0ff');
  px(ctx, 2, -8 - bob, 12, 5, '#7af0ff');
  px(ctx, -9, -52, 7, 7, '#ffffff');
  px(ctx, 2, -52, 7, 7, '#ffffff');
  px(ctx, 34, -40, 8, 6, '#7af0ff');
  px(ctx, -8, -76, 16, 3, pal.glow);
  px(ctx, -20, -58, 6, 12, pal.secondary);
  px(ctx, 14, -58, 6, 12, pal.secondary);
  px(ctx, -8, -28, 16, 3, '#7af0ff');
  px(ctx, -10, -70, 20, 10, pal.secondary);
  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -7, -52, 5, 5, '#1a1420');
  px(ctx, 2, -52, 5, 5, '#1a1420');
  px(ctx, -6, -51, 2, 2, '#ffffff');
  px(ctx, 3, -51, 2, 2, '#ffffff');
  px(ctx, -13, -6 + bob, 12, 6, '#7af0ff');
  px(ctx, 1, -6 - bob, 12, 6, '#7af0ff');
  px(ctx, -12, -70, 24, 4, pal.secondary);
  px(ctx, -8, -68, 16, 2, '#7af0ff');
  px(ctx, 26, -58, 8, 6, pal.glow);
  px(ctx, -8, -78, 16, 4, '#7af0ff');
  px(ctx, 30, -48, 8, 8, '#7af0ff');
  px(ctx, -16, -8 + bob, 14, 4, '#7af0ff');
  px(ctx, 2, -8 - bob, 14, 4, '#7af0ff');
  px(ctx, -4, -84, 8, 6, pal.glow);
  px(ctx, -8, -74, 16, 3, '#7af0ff');
  px(ctx, 22, -42, 6, 8, pal.glow);
  px(ctx, -18, -36, 6, 8, pal.accent);
  px(ctx, -6, -40, 12, 3, '#7af0ff');
  px(ctx, 18, -48, 6, 6, pal.glow);
  px(ctx, -20, -44, 6, 8, pal.secondary);
  px(ctx, -8, -44, 16, 3, '#7af0ff');
  px(ctx, 32, -44, 8, 6, '#ffffff');
  px(ctx, -16, -10 + bob, 12, 4, '#7af0ff');
  px(ctx, 4, -10 - bob, 12, 4, '#7af0ff');
  px(ctx, -6, -100, 12, 4, '#7af0ff');
  px(ctx, 26, -52, 6, 6, pal.glow);
  px(ctx, -14, -46, 28, 4, '#7af0ff');
  px(ctx, -8, -44, 16, 2, pal.glow);
  px(ctx, -18, -16 + bob, 12, 5, '#7af0ff');
  px(ctx, 6, -16 - bob, 12, 5, '#7af0ff');
  px(ctx, -8, -54, 4, 4, '#7af0ff');
  px(ctx, 4, -54, 4, 4, '#ffffff');
  px(ctx, -10, -48, 20, 4, pal.glow);
  px(ctx, 24, -46, 6, 6, '#7af0ff');
  px(ctx, -14, -8 + bob, 8, 3, '#7af0ff');
  px(ctx, 6, -8 - bob, 8, 3, '#ffffff');
  px(ctx, -4, -94, 8, 4, '#7af0ff');
  px(ctx, -3, -90, 6, 4, '#ffffff');
  px(ctx, -10, -58, 4, 4, '#7af0ff');
  px(ctx, 6, -58, 4, 4, '#ffffff');
  px(ctx, -8, -56, 2, 2, pal.glow);
  px(ctx, 8, -56, 2, 2, '#7af0ff');
  px(ctx, -14, -10 + bob, 8, 3, '#7af0ff');
  px(ctx, 6, -10 - bob, 8, 3, '#ffffff');
  px(ctx, -12, -8 + bob, 4, 2, '#ffffff');
  px(ctx, 8, -8 - bob, 4, 2, '#7af0ff');
  px(ctx, -8, -50, 16, 3, '#7af0ff');
  px(ctx, 24, -48, 6, 6, pal.glow);
  px(ctx, -14, -12 + bob, 8, 3, '#7af0ff');
  px(ctx, 6, -12 - bob, 8, 3, '#ffffff');
  px(ctx, -12, -10 + bob, 4, 2, '#ffffff');
  px(ctx, 8, -10 - bob, 4, 2, '#7af0ff');
  px(ctx, -8, -52, 16, 3, '#7af0ff');
  px(ctx, 22, -46, 6, 6, pal.glow);
  px(ctx, -12, -8 + bob, 6, 3, '#7af0ff');
  px(ctx, 6, -8 - bob, 6, 3, '#ffffff');
  px(ctx, -8, -54, 16, 3, '#7af0ff');
  px(ctx, -14, -6 + bob, 8, 3, '#7af0ff');
  px(ctx, 6, -6 - bob, 8, 3, '#ffffff');
  px(ctx, -12, -4 + bob, 4, 2, '#ffffff');
  px(ctx, 8, -4 - bob, 4, 2, '#7af0ff');
  px(ctx, -8, -56, 16, 3, '#7af0ff');
  px(ctx, -14, -2 + bob, 8, 3, '#7af0ff');
  px(ctx, 6, -2 - bob, 8, 3, '#ffffff');
  px(ctx, -8, -58, 16, 3, '#7af0ff');
  px(ctx, -16, -6 + bob, 6, 3, '#7af0ff');
  px(ctx, 10, -6 - bob, 6, 3, '#ffffff');
  px(ctx, -8, -62, 16, 3, '#ffffff');
  px(ctx, -16, -4 + bob, 6, 3, pal.metal);
  px(ctx, 10, -4 - bob, 6, 3, pal.glow);
  px(ctx, -14, -2 + bob, 3, 2, pal.accent);
  px(ctx, 12, -2 - bob, 3, 2, pal.glow);
  px(ctx, -8, -64, 16, 2, pal.accent);

  px(ctx, -16, -6 + bob, 6, 3, pal.metal);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -14, -4 + bob, 3, 2, pal.accent);
  px(ctx, 12, -4 - bob, 3, 2, pal.glow);
  px(ctx, -8, -66, 16, 2, pal.accent);

  px(ctx, -16, -8 + bob, 6, 3, pal.metal);
  px(ctx, 10, -8 - bob, 6, 3, pal.glow);
  px(ctx, -14, -6 + bob, 3, 2, pal.accent);
  px(ctx, 12, -6 - bob, 3, 2, pal.glow);
  px(ctx, -8, -68, 16, 2, pal.accent);
  px(ctx, -16, -4 + bob, 6, 3, '#7af0ff');
  px(ctx, 10, -4 - bob, 6, 3, '#ffffff');
  px(ctx, -14, -2 + bob, 3, 2, pal.glow);
  px(ctx, 12, -2 - bob, 3, 2, '#7af0ff');


  px(ctx, -16, -6 + bob, 6, 3, '#7af0ff');
  px(ctx, 10, -6 - bob, 6, 3, '#ffffff');
  px(ctx, -14, -4 + bob, 3, 2, pal.glow);
  px(ctx, 12, -4 - bob, 3, 2, '#7af0ff');


  px(ctx, -16, -8 + bob, 6, 3, '#7af0ff');
  px(ctx, 10, -8 - bob, 6, 3, '#ffffff');
  px(ctx, -14, -6 + bob, 3, 2, pal.glow);
  px(ctx, 12, -6 - bob, 3, 2, '#7af0ff');

  px(ctx, -9, -56, 18, 13, pal.skin);
  px(ctx, -8, -52, 6, 6, '#1a1420');
  px(ctx, 2, -52, 6, 6, '#1a1420');
  px(ctx, -6, -50, 2, 2, '#7af0ff');
  px(ctx, 4, -50, 2, 2, '#7af0ff');
  px(ctx, -16, -10 + bob, 6, 3, '#7af0ff');
  px(ctx, 10, -10 - bob, 6, 3, '#ffffff');
  px(ctx, -14, -8 + bob, 3, 2, pal.glow);
  px(ctx, 12, -8 - bob, 3, 2, '#7af0ff');
  px(ctx, -9, -56, 18, 13, pal.skin);
  px(ctx, -16, -12 + bob, 6, 3, '#7af0ff');
  px(ctx, 10, -12 - bob, 6, 3, '#ffffff');
  px(ctx, -14, -10 + bob, 3, 2, pal.glow);
  px(ctx, 12, -10 - bob, 3, 2, '#7af0ff');
  px(ctx, -16, -14 + bob, 6, 3, '#7af0ff');
  px(ctx, 10, -14 - bob, 6, 3, '#ffffff');
  px(ctx, -14, -12 + bob, 3, 2, pal.glow);
  px(ctx, 12, -12 - bob, 3, 2, '#7af0ff');

  px(ctx, -16, -16 + bob, 6, 3, '#7af0ff');
  px(ctx, 10, -16 - bob, 6, 3, '#ffffff');
  px(ctx, -14, -14 + bob, 3, 2, pal.glow);
  px(ctx, 12, -14 - bob, 3, 2, '#7af0ff');

  px(ctx, -16, -18 + bob, 6, 3, '#7af0ff');
  px(ctx, 10, -18 - bob, 6, 3, '#ffffff');
  px(ctx, -14, -16 + bob, 3, 2, pal.glow);
  px(ctx, 12, -16 - bob, 3, 2, '#7af0ff');

  px(ctx, -16, -20 + bob, 6, 3, '#7af0ff');
  px(ctx, 10, -20 - bob, 6, 3, '#ffffff');
  px(ctx, -14, -18 + bob, 3, 2, pal.glow);
  px(ctx, 12, -18 - bob, 3, 2, '#7af0ff');

  px(ctx, -16, -24 + bob, 6, 3, '#7af0ff');
  px(ctx, 10, -24 - bob, 6, 3, '#ffffff');
  px(ctx, -14, -22 + bob, 3, 2, pal.glow);
  px(ctx, 12, -22 - bob, 3, 2, '#7af0ff');


  px(ctx, -16, -26 + bob, 6, 3, '#7af0ff');
  px(ctx, 10, -26 - bob, 6, 3, '#ffffff');
  px(ctx, -14, -24 + bob, 3, 2, pal.glow);
  px(ctx, 12, -24 - bob, 3, 2, '#7af0ff');

  px(ctx, -16, -28 + bob, 6, 3, '#7af0ff');
  px(ctx, 10, -28 - bob, 6, 3, '#ffffff');
  px(ctx, -14, -26 + bob, 3, 2, pal.glow);
  px(ctx, 12, -26 - bob, 3, 2, '#7af0ff');

  px(ctx, -8, -52, 6, 6, '#1a1420');
  px(ctx, 2, -52, 6, 6, '#1a1420');
  px(ctx, -6, -50, 2, 2, '#7af0ff');
  px(ctx, 4, -50, 2, 2, '#7af0ff');
  px(ctx, -16, -22 + bob, 6, 3, '#7af0ff');
  px(ctx, 10, -22 - bob, 6, 3, '#ffffff');
  px(ctx, -14, -20 + bob, 3, 2, pal.glow);
  px(ctx, 12, -20 - bob, 3, 2, '#7af0ff');
  px(ctx, -8, -30, 16, 3, pal.glow);
  px(ctx, -4, -29, 8, 2, '#7af0ff');
  px(ctx, -16, -16, 6, 3, '#7af0ff');
  px(ctx, 10, -16, 6, 3, '#ffffff');

  px(ctx, -10, -38, 20, 5, pal.primary);
  px(ctx, -6, -36, 12, 3, pal.glow);
  px(ctx, -3, -35, 6, 2, '#7af0ff');

  px(ctx, -10, -30, 20, 4, pal.glow);

  px(ctx, -20, -42, 8, 7, pal.primary);
  px(ctx, 12, -42, 8, 7, pal.primary);
  px(ctx, -18, -41, 4, 3, pal.glow);
  px(ctx, 14, -41, 4, 3, '#7af0ff');
  px(ctx, -4, -29, 8, 2, '#7af0ff');
  px(ctx, -16, -26, 6, 8, '#7af0ff');
  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.glow);
  px(ctx, 16, -30, 4, 3, '#7af0ff');
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, '#7af0ff');

  px(ctx, 10, -26, 6, 8, '#ffffff');
  px(ctx, -8, -52, 6, 6, '#1a1420');
  px(ctx, 2, -52, 6, 6, '#1a1420');
  px(ctx, -6, -50, 2, 2, '#7af0ff');
  px(ctx, 4, -50, 2, 2, '#7af0ff');


  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.glow);
  px(ctx, 16, -30, 4, 3, '#7af0ff');
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, '#7af0ff');

  px(ctx, -24, -38, 10, 8, pal.primary);
  px(ctx, 14, -38, 10, 8, pal.primary);
  px(ctx, -22, -36, 6, 4, pal.glow);
  px(ctx, 16, -36, 6, 4, '#7af0ff');
  px(ctx, -20, -34, 3, 2, pal.primary);
  px(ctx, 18, -34, 3, 2, '#7af0ff');
  px(ctx, -23, -40, 8, 3, pal.secondary);
  px(ctx, 15, -40, 8, 3, pal.secondary);

  px(ctx, -26, -44, 10, 8, pal.primary);
  px(ctx, 16, -44, 10, 8, pal.primary);
  px(ctx, -24, -42, 6, 4, pal.glow);
  px(ctx, 18, -42, 6, 4, '#7af0ff');
  px(ctx, -22, -41, 3, 2, pal.primary);
  px(ctx, 20, -41, 3, 2, '#7af0ff');
  px(ctx, -25, -46, 8, 3, pal.secondary);
  px(ctx, 17, -46, 8, 3, pal.secondary);

  px(ctx, -12, -50, 24, 6, pal.primary);
  px(ctx, -10, -48, 20, 3, pal.glow);
  px(ctx, -8, -47, 16, 2, '#7af0ff');
  px(ctx, -14, -52, 8, 4, pal.secondary);
  px(ctx, 6, -52, 8, 4, pal.secondary);
  px(ctx, -4, -49, 8, 2, '#7af0ff');

  px(ctx, -8, -52, 6, 6, '#1a1420');
  px(ctx, 2, -52, 6, 6, '#1a1420');
  px(ctx, -6, -50, 2, 2, '#7af0ff');
  px(ctx, 4, -50, 2, 2, '#7af0ff');

  px(ctx, -16, -44, 6, 5, pal.primary);
  px(ctx, 10, -44, 6, 5, pal.primary);
  px(ctx, -14, -42, 3, 3, pal.glow);
  px(ctx, 12, -42, 3, 3, '#7af0ff');
  px(ctx, -5, -44, 10, 3, pal.primary);
  px(ctx, -2, -43, 4, 2, '#7af0ff');
  px(ctx, -18, -48, 6, 5, pal.primary);
  px(ctx, 12, -48, 6, 5, pal.primary);
  px(ctx, -16, -46, 3, 3, pal.glow);
  px(ctx, 14, -46, 3, 3, '#7af0ff');

  px(ctx, -20, -54, 6, 5, pal.primary);
  px(ctx, 14, -54, 6, 5, pal.primary);
  px(ctx, -18, -52, 3, 3, pal.glow);
  px(ctx, 16, -52, 3, 3, '#7af0ff');

  px(ctx, -18, -60, 6, 4, pal.primary);
  px(ctx, 12, -60, 6, 4, pal.primary);
  px(ctx, -16, -59, 3, 2, '#7af0ff');
  px(ctx, 14, -59, 3, 2, '#7af0ff');


  px(ctx, -24, -62, 7, 8, pal.primary);
  px(ctx, 17, -62, 7, 8, pal.primary);
  px(ctx, -22, -60, 3, 4, pal.glow);
  px(ctx, 19, -60, 3, 4, '#7af0ff');

  px(ctx, -8, -52, 6, 6, '#1a1420');
  px(ctx, 2, -52, 6, 6, '#1a1420');
  px(ctx, -6, -50, 2, 2, '#7af0ff');
  px(ctx, 4, -50, 2, 2, '#7af0ff');

  px(ctx, -5, -44, 10, 4, pal.skin);
  px(ctx, -2, -43, 4, 3, pal.glow);
  px(ctx, -1, -42, 2, 2, '#7af0ff');

  px(ctx, -5, -38, 10, 3, pal.skin);
  px(ctx, -3, -37, 6, 2, pal.glow);
  px(ctx, -1, -36, 2, 1, '#7af0ff');

  px(ctx, -5, -32, 10, 3, pal.skin);
  px(ctx, -3, -31, 6, 2, pal.glow);
  px(ctx, -1, -30, 2, 1, '#7af0ff');

  px(ctx, -5, -26, 10, 3, pal.skin);
  px(ctx, -3, -25, 6, 2, pal.glow);
  px(ctx, -1, -24, 2, 1, '#7af0ff');

  px(ctx, -14, -22, 10, 4, pal.primary);
  px(ctx, 4, -22, 10, 4, pal.primary);
  px(ctx, -12, -21, 6, 2, pal.glow);
  px(ctx, 6, -21, 6, 2, '#7af0ff');
  px(ctx, -5, -18, 10, 5, pal.primary);
  px(ctx, -3, -17, 6, 3, pal.glow);
  px(ctx, -1, -16, 2, 2, '#7af0ff');
  px(ctx, -14, -14, 10, 4, pal.primary);
  px(ctx, 4, -14, 10, 4, pal.primary);
  px(ctx, -12, -13, 6, 2, pal.glow);
  px(ctx, 6, -13, 6, 2, '#7af0ff');
  px(ctx, -4, -12, 8, 2, '#7af0ff');

  px(ctx, -12, -10, 8, 4, pal.primary);
  px(ctx, 4, -10, 8, 4, pal.primary);
  px(ctx, -10, -9, 5, 2, pal.glow);
  px(ctx, 6, -9, 5, 2, '#7af0ff');
  px(ctx, -3, -8, 6, 2, '#7af0ff');

  px(ctx, -10, -6, 7, 3, pal.primary);
  px(ctx, 4, -6, 7, 3, pal.primary);
  px(ctx, -8, -5, 4, 2, pal.glow);
  px(ctx, 6, -5, 4, 2, '#7af0ff');
  px(ctx, -2, -4, 4, 2, '#7af0ff');

  px(ctx, -8, -2, 6, 2, pal.primary);
  px(ctx, 4, -2, 6, 2, pal.primary);
  px(ctx, -6, -1, 3, 2, pal.glow);
  px(ctx, 6, -1, 3, 2, '#7af0ff');
  px(ctx, -2, 0, 4, 2, '#7af0ff');

  px(ctx, -8, 2, 6, 2, pal.primary);
  px(ctx, 4, 2, 6, 2, pal.primary);
  px(ctx, -6, 3, 3, 1, pal.glow);
  px(ctx, 6, 3, 3, 1, '#7af0ff');
  px(ctx, -2, 3, 4, 1, '#7af0ff');

  px(ctx, -7, 4, 5, 1, pal.primary);
  px(ctx, 3, 4, 5, 1, pal.primary);
  px(ctx, -5, 5, 3, 1, pal.glow);
  px(ctx, 5, 5, 3, 1, '#7af0ff');
  px(ctx, -2, 5, 4, 1, '#7af0ff');



  px(ctx, -6, 5, 5, 2, pal.primary);
  px(ctx, 3, 5, 5, 2, pal.primary);
  px(ctx, -5, 6, 3, 1, pal.glow);
  px(ctx, 5, 6, 3, 1, '#7af0ff');
  px(ctx, -2, 6, 4, 1, '#7af0ff');

  px(ctx, -18, -10, 10, 6, pal.primary);
  px(ctx, 8, -10, 10, 6, pal.primary);
  px(ctx, -16, -8, 6, 3, pal.glow);
  px(ctx, 10, -8, 6, 3, '#7af0ff');
  px(ctx, -14, -6, 4, 2, '#7af0ff');
  px(ctx, 12, -6, 4, 2, '#7af0ff');

  px(ctx, -11, -56, 22, 14, pal.skin);
  px(ctx, -8, -52, 6, 6, '#1a1420');
  px(ctx, 2, -52, 6, 6, '#1a1420');
  px(ctx, -6, -50, 2, 2, '#7af0ff');
  px(ctx, 4, -50, 2, 2, '#7af0ff');
  px(ctx, -7, -49, 1, 1, '#ffffff');
  px(ctx, 5, -49, 1, 1, '#ffffff');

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
  px(ctx, -32, -48, 18, 30, pal.secondary);
  px(ctx, -30, -44, 14, 16, pal.glow);
  px(ctx, -28, -54, 10, 10, pal.accent);
  px(ctx, 14, -46, 18, 28, pal.glow);
  px(ctx, 16, -42, 14, 16, pal.accent);
  px(ctx, 18, -56, 8, 12, pal.metal);
  px(ctx, 22, -62, 5, 8, '#9dffb0');
  px(ctx, -22, -28, 10, 12, pal.glow);
  px(ctx, 26, -24, 10, 12, pal.accent);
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
  px(ctx, -36, -58, 10, 16, pal.glow);
  px(ctx, 30, -62, 10, 18, pal.accent);
  px(ctx, -4, -102, 8, 8, '#9dffb0');
  px(ctx, 20, -70, 6, 8, pal.metal);
  px(ctx, -10, -108, 20, 4, pal.accent);
  px(ctx, -6, -114, 12, 4, pal.glow);
  px(ctx, -2, -120, 6, 5, '#9dffb0');
  px(ctx, -28, -84, 6, 6, pal.glow);
  px(ctx, 22, -86, 6, 6, pal.accent);
  px(ctx, 28, -48, 8, 10, pal.metal);
  px(ctx, 30, -54, 4, 6, '#9dffb0');
  px(ctx, -34, -36, 8, 8, pal.accent);
  px(ctx, 34, -70, 10, 16, pal.glow);
  px(ctx, 36, -76, 6, 8, pal.metal);
  px(ctx, -8, -126, 16, 5, pal.accent);
  px(ctx, -10, -36, 20, 4, pal.accent);
  px(ctx, -8, -32, 16, 3, pal.glow);
  px(ctx, 20, -36, 6, 10, pal.metal);
  px(ctx, -26, -40, 6, 8, pal.glow);
  px(ctx, -18, -70, 6, 8, pal.accent);
  px(ctx, 12, -70, 6, 8, pal.glow);
  px(ctx, 32, -36, 6, 10, pal.metal);
  px(ctx, -30, -32, 6, 8, pal.accent);
  px(ctx, -6, -90, 12, 3, pal.glow);
  px(ctx, -18, -48, 6, 8, pal.accent);
  px(ctx, 10, -48, 6, 8, pal.glow);
  px(ctx, -24, -56, 8, 10, pal.secondary);
  px(ctx, 16, -56, 8, 10, pal.glow);
  px(ctx, -8, -20, 16, 3, pal.accent);
  px(ctx, -8, -72, 16, 10, pal.accent);
  px(ctx, -4, -82, 8, 10, pal.glow);
  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -12, -70, 24, 4, pal.accent);
  px(ctx, -8, -68, 16, 2, pal.glow);
  px(ctx, 28, -58, 8, 10, pal.metal);
  px(ctx, -28, -50, 8, 8, pal.glow);
  px(ctx, -6, -90, 12, 4, pal.accent);
  px(ctx, 22, -44, 6, 10, pal.glow);
  px(ctx, -22, -40, 6, 8, pal.accent);
  px(ctx, 30, -70, 6, 8, '#9dffb0');
  px(ctx, -4, -100, 8, 6, pal.glow);
  px(ctx, -8, -74, 16, 3, pal.glow);
  px(ctx, 24, -52, 6, 8, '#9dffb0');
  px(ctx, -18, -28, 6, 6, pal.accent);
  px(ctx, -8, -40, 16, 3, pal.glow);
  px(ctx, 22, -40, 6, 6, pal.accent);
  px(ctx, 28, -62, 6, 8, pal.metal);
  px(ctx, -8, -44, 16, 3, pal.accent);
  px(ctx, 26, -48, 8, 8, pal.glow);
  px(ctx, -30, -44, 8, 8, pal.accent);
  px(ctx, -6, -128, 12, 4, pal.glow);
  px(ctx, 20, -58, 6, 8, pal.metal);
  px(ctx, -20, -24, 6, 6, pal.glow);
  px(ctx, -12, -46, 24, 4, pal.accent);
  px(ctx, -8, -44, 16, 2, pal.glow);
  px(ctx, 24, -54, 8, 10, pal.metal);
  px(ctx, 26, -60, 4, 6, '#9dffb0');
  px(ctx, -28, -40, 8, 10, pal.accent);
  px(ctx, -16, -22, 6, 6, pal.glow);
  px(ctx, 10, -22, 6, 6, pal.accent);
  px(ctx, -10, -48, 20, 4, pal.glow);
  px(ctx, 22, -52, 6, 8, pal.metal);
  px(ctx, -12, -14 + bob, 6, 3, pal.glow);
  px(ctx, 6, -14 - bob, 6, 3, pal.accent);
  px(ctx, -18, -28, 6, 8, pal.metal);
  px(ctx, 12, -28, 6, 8, pal.accent);
  px(ctx, -16, -26, 3, 4, pal.glow);
  px(ctx, 14, -26, 3, 4, '#9dffb0');
  px(ctx, -14, -16 + bob, 6, 3, pal.glow);
  px(ctx, 8, -16 - bob, 6, 3, pal.accent);
  px(ctx, -12, -14 + bob, 3, 2, pal.accent);
  px(ctx, 10, -14 - bob, 3, 2, '#9dffb0');
  px(ctx, -8, -50, 16, 3, pal.glow);
  px(ctx, 24, -56, 6, 6, pal.metal);
  px(ctx, -14, -18 + bob, 6, 3, pal.glow);
  px(ctx, 8, -18 - bob, 6, 3, pal.accent);
  px(ctx, -12, -16 + bob, 3, 2, pal.accent);
  px(ctx, 10, -16 - bob, 3, 2, '#9dffb0');
  px(ctx, -8, -52, 16, 3, pal.glow);
  px(ctx, 22, -54, 6, 6, pal.metal);
  px(ctx, -12, -14 + bob, 6, 3, pal.glow);
  px(ctx, 6, -14 - bob, 6, 3, pal.accent);
  px(ctx, -8, -54, 16, 3, pal.glow);
  px(ctx, -14, -12 + bob, 6, 3, pal.glow);
  px(ctx, 8, -12 - bob, 6, 3, pal.accent);
  px(ctx, -12, -10 + bob, 3, 2, pal.accent);
  px(ctx, 10, -10 - bob, 3, 2, '#9dffb0');
  px(ctx, -8, -56, 16, 3, pal.glow);
  px(ctx, -14, -8 + bob, 6, 3, pal.glow);
  px(ctx, 8, -8 - bob, 6, 3, pal.accent);
  px(ctx, -8, -58, 16, 3, pal.glow);
  px(ctx, -16, -6 + bob, 6, 3, pal.glow);
  px(ctx, 10, -6 - bob, 6, 3, pal.accent);
  px(ctx, -8, -62, 16, 3, pal.accent);
  px(ctx, -16, -4 + bob, 6, 3, pal.metal);
  px(ctx, 10, -4 - bob, 6, 3, pal.glow);
  px(ctx, -14, -2 + bob, 3, 2, pal.accent);
  px(ctx, 12, -2 - bob, 3, 2, pal.glow);
  px(ctx, -8, -64, 16, 2, pal.accent);

  px(ctx, -16, -6 + bob, 6, 3, pal.metal);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -14, -4 + bob, 3, 2, pal.accent);
  px(ctx, 12, -4 - bob, 3, 2, pal.glow);
  px(ctx, -8, -66, 16, 2, pal.accent);

  px(ctx, -16, -8 + bob, 6, 3, pal.metal);
  px(ctx, 10, -8 - bob, 6, 3, pal.glow);
  px(ctx, -14, -6 + bob, 3, 2, pal.accent);
  px(ctx, 12, -6 - bob, 3, 2, pal.glow);
  px(ctx, -8, -68, 16, 2, pal.accent);
  px(ctx, -16, -10 + bob, 6, 3, pal.metal);
  px(ctx, 10, -10 - bob, 6, 3, pal.glow);
  px(ctx, -14, -8 + bob, 3, 2, pal.accent);
  px(ctx, 12, -8 - bob, 3, 2, pal.glow);


  px(ctx, -16, -12 + bob, 6, 3, pal.metal);
  px(ctx, 10, -12 - bob, 6, 3, pal.glow);
  px(ctx, -14, -10 + bob, 3, 2, pal.accent);
  px(ctx, 12, -10 - bob, 3, 2, pal.glow);


  px(ctx, -16, -14 + bob, 6, 3, pal.metal);
  px(ctx, 10, -14 - bob, 6, 3, pal.glow);
  px(ctx, -14, -12 + bob, 3, 2, pal.accent);
  px(ctx, 12, -12 - bob, 3, 2, pal.glow);

  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');
  px(ctx, -4, -45, 8, 2, shade(pal.skin, -24));
  px(ctx, -16, -16 + bob, 6, 3, pal.metal);
  px(ctx, 10, -16 - bob, 6, 3, pal.glow);
  px(ctx, -14, -14 + bob, 3, 2, pal.accent);
  px(ctx, 12, -14 - bob, 3, 2, pal.glow);
  px(ctx, -16, -18 + bob, 6, 3, pal.metal);
  px(ctx, 10, -18 - bob, 6, 3, pal.glow);
  px(ctx, -14, -16 + bob, 3, 2, pal.accent);
  px(ctx, 12, -16 - bob, 3, 2, pal.glow);
  px(ctx, -16, -20 + bob, 6, 3, pal.metal);
  px(ctx, 10, -20 - bob, 6, 3, pal.glow);
  px(ctx, -14, -18 + bob, 3, 2, pal.accent);
  px(ctx, 12, -18 - bob, 3, 2, pal.glow);

  px(ctx, -16, -22 + bob, 6, 3, pal.metal);
  px(ctx, 10, -22 - bob, 6, 3, pal.glow);
  px(ctx, -14, -20 + bob, 3, 2, pal.accent);
  px(ctx, 12, -20 - bob, 3, 2, pal.glow);

  px(ctx, -16, -24 + bob, 6, 3, pal.metal);
  px(ctx, 10, -24 - bob, 6, 3, pal.glow);
  px(ctx, -14, -22 + bob, 3, 2, pal.accent);
  px(ctx, 12, -22 - bob, 3, 2, pal.glow);

  px(ctx, -16, -28 + bob, 6, 3, pal.metal);
  px(ctx, 10, -28 - bob, 6, 3, pal.glow);
  px(ctx, -14, -26 + bob, 3, 2, pal.accent);
  px(ctx, 12, -26 - bob, 3, 2, pal.glow);


  px(ctx, -16, -30 + bob, 6, 3, pal.metal);
  px(ctx, 10, -30 - bob, 6, 3, pal.glow);
  px(ctx, -14, -28 + bob, 3, 2, pal.accent);
  px(ctx, 12, -28 - bob, 3, 2, pal.glow);

  px(ctx, -16, -32 + bob, 6, 3, pal.metal);
  px(ctx, 10, -32 - bob, 6, 3, pal.glow);
  px(ctx, -14, -30 + bob, 3, 2, pal.accent);
  px(ctx, 12, -30 - bob, 3, 2, pal.glow);

  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');
  px(ctx, -16, -26 + bob, 6, 3, pal.metal);
  px(ctx, 10, -26 - bob, 6, 3, pal.glow);
  px(ctx, -14, -24 + bob, 3, 2, pal.accent);
  px(ctx, 12, -24 - bob, 3, 2, pal.glow);
  px(ctx, -8, -32, 16, 3, pal.accent);
  px(ctx, -4, -31, 8, 2, pal.glow);
  px(ctx, -16, -18, 6, 3, pal.metal);
  px(ctx, 10, -18, 6, 3, pal.glow);

  px(ctx, -10, -42, 20, 5, pal.primary);
  px(ctx, -6, -40, 12, 3, pal.accent);
  px(ctx, -3, -39, 6, 2, pal.glow);

  px(ctx, -10, -34, 20, 4, pal.accent);

  px(ctx, -20, -46, 8, 7, pal.primary);
  px(ctx, 12, -46, 8, 7, pal.primary);
  px(ctx, -18, -45, 4, 3, pal.accent);
  px(ctx, 14, -45, 4, 3, pal.glow);
  px(ctx, -4, -33, 8, 2, pal.glow);
  px(ctx, -16, -30, 6, 8, pal.metal);
  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, 10, -30, 6, 8, pal.metal);
  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');


  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, -24, -38, 10, 8, pal.primary);
  px(ctx, 14, -38, 10, 8, pal.primary);
  px(ctx, -22, -36, 6, 4, pal.accent);
  px(ctx, 16, -36, 6, 4, pal.glow);
  px(ctx, -20, -34, 3, 2, pal.primary);
  px(ctx, 18, -34, 3, 2, pal.glow);
  px(ctx, -23, -40, 8, 3, pal.secondary);
  px(ctx, 15, -40, 8, 3, pal.secondary);

  px(ctx, -26, -44, 10, 8, pal.primary);
  px(ctx, 16, -44, 10, 8, pal.primary);
  px(ctx, -24, -42, 6, 4, pal.accent);
  px(ctx, 18, -42, 6, 4, pal.glow);
  px(ctx, -22, -41, 3, 2, pal.primary);
  px(ctx, 20, -41, 3, 2, pal.glow);
  px(ctx, -25, -46, 8, 3, pal.secondary);
  px(ctx, 17, -46, 8, 3, pal.secondary);

  px(ctx, -12, -50, 24, 6, pal.primary);
  px(ctx, -10, -48, 20, 3, pal.accent);
  px(ctx, -8, -47, 16, 2, pal.glow);
  px(ctx, -14, -52, 8, 4, pal.secondary);
  px(ctx, 6, -52, 8, 4, pal.secondary);
  px(ctx, -4, -49, 8, 2, pal.glow);

  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');

  px(ctx, -16, -44, 6, 5, pal.primary);
  px(ctx, 10, -44, 6, 5, pal.primary);
  px(ctx, -14, -42, 3, 3, pal.accent);
  px(ctx, 12, -42, 3, 3, pal.glow);
  px(ctx, -5, -42, 10, 3, pal.primary);
  px(ctx, -2, -41, 4, 2, pal.glow);
  px(ctx, -18, -48, 6, 5, pal.primary);
  px(ctx, 12, -48, 6, 5, pal.primary);
  px(ctx, -16, -46, 3, 3, pal.accent);
  px(ctx, 14, -46, 3, 3, pal.glow);

  px(ctx, -20, -54, 6, 5, pal.primary);
  px(ctx, 14, -54, 6, 5, pal.primary);
  px(ctx, -18, -52, 3, 3, pal.accent);
  px(ctx, 16, -52, 3, 3, pal.glow);

  px(ctx, -18, -60, 6, 4, pal.primary);
  px(ctx, 12, -60, 6, 4, pal.primary);
  px(ctx, -16, -59, 3, 2, pal.glow);
  px(ctx, 14, -59, 3, 2, pal.glow);


  px(ctx, -24, -62, 7, 8, pal.primary);
  px(ctx, 17, -62, 7, 8, pal.primary);
  px(ctx, -22, -60, 3, 4, pal.accent);
  px(ctx, 19, -60, 3, 4, pal.glow);

  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');

  px(ctx, -5, -44, 10, 4, pal.skin);
  px(ctx, -2, -43, 4, 3, pal.accent);
  px(ctx, -1, -42, 2, 2, pal.glow);

  px(ctx, -5, -38, 10, 3, pal.skin);
  px(ctx, -3, -37, 6, 2, pal.accent);
  px(ctx, -1, -36, 2, 1, pal.glow);

  px(ctx, -5, -32, 10, 3, pal.skin);
  px(ctx, -3, -31, 6, 2, pal.accent);
  px(ctx, -1, -30, 2, 1, pal.glow);

  px(ctx, -5, -26, 10, 3, pal.skin);
  px(ctx, -3, -25, 6, 2, pal.accent);
  px(ctx, -1, -24, 2, 1, pal.glow);

  px(ctx, -14, -22, 10, 4, pal.primary);
  px(ctx, 4, -22, 10, 4, pal.primary);
  px(ctx, -12, -21, 6, 2, pal.accent);
  px(ctx, 6, -21, 6, 2, pal.glow);
  px(ctx, -5, -18, 10, 5, pal.primary);
  px(ctx, -3, -17, 6, 3, pal.accent);
  px(ctx, -1, -16, 2, 2, pal.glow);
  px(ctx, -14, -14, 10, 4, pal.primary);
  px(ctx, 4, -14, 10, 4, pal.primary);
  px(ctx, -12, -13, 6, 2, pal.accent);
  px(ctx, 6, -13, 6, 2, pal.glow);
  px(ctx, -4, -12, 8, 2, pal.glow);

  px(ctx, -12, -10, 8, 4, pal.primary);
  px(ctx, 4, -10, 8, 4, pal.primary);
  px(ctx, -10, -9, 5, 2, pal.accent);
  px(ctx, 6, -9, 5, 2, pal.glow);
  px(ctx, -3, -8, 6, 2, pal.glow);

  px(ctx, -10, -6, 7, 3, pal.primary);
  px(ctx, 4, -6, 7, 3, pal.primary);
  px(ctx, -8, -5, 4, 2, pal.accent);
  px(ctx, 6, -5, 4, 2, pal.glow);
  px(ctx, -2, -4, 4, 2, pal.glow);

  px(ctx, -8, -2, 6, 2, pal.primary);
  px(ctx, 4, -2, 6, 2, pal.primary);
  px(ctx, -6, -1, 3, 2, pal.accent);
  px(ctx, 6, -1, 3, 2, pal.glow);
  px(ctx, -2, 0, 4, 2, pal.glow);

  px(ctx, -8, 2, 6, 2, pal.primary);
  px(ctx, 4, 2, 6, 2, pal.primary);
  px(ctx, -6, 3, 3, 1, pal.accent);
  px(ctx, 6, 3, 3, 1, pal.glow);
  px(ctx, -2, 3, 4, 1, pal.glow);

  px(ctx, -7, 4, 5, 1, pal.primary);
  px(ctx, 3, 4, 5, 1, pal.primary);
  px(ctx, -5, 5, 3, 1, pal.accent);
  px(ctx, 5, 5, 3, 1, pal.glow);
  px(ctx, -2, 5, 4, 1, pal.glow);



  px(ctx, -6, 5, 5, 2, pal.primary);
  px(ctx, 3, 5, 5, 2, pal.primary);
  px(ctx, -5, 6, 3, 1, pal.accent);
  px(ctx, 5, 6, 3, 1, pal.glow);
  px(ctx, -2, 6, 4, 1, pal.glow);

  px(ctx, -18, -10, 10, 6, pal.primary);
  px(ctx, 8, -10, 10, 6, pal.primary);
  px(ctx, -16, -8, 6, 3, pal.accent);
  px(ctx, 10, -8, 6, 3, pal.glow);
  px(ctx, -14, -6, 4, 2, pal.glow);
  px(ctx, 12, -6, 4, 2, pal.glow);

  px(ctx, -8, -54, 16, 12, pal.skin);
  px(ctx, -6, -50, 4, 4, '#1a1420');
  px(ctx, 2, -50, 4, 4, '#1a1420');
  px(ctx, -5, -49, 1, 1, '#ffffff');
  px(ctx, 3, -49, 1, 1, '#ffffff');

}


function drawCrownSovereign(ctx, pal, bob, slash, t) {
  const sway = Math.sin(t * 5) * 2;
  px(ctx, -28 + sway, -50, 14, 40, pal.cape);
  px(ctx, -30 + sway, -28, 16, 18, shade(pal.cape, -12));
  px(ctx, -26, -52, 10, 6, shade(pal.cape, 18));
  legs(ctx, pal, bob, false, 19);
  px(ctx, -12, -22, 10, 7, pal.metal);
  px(ctx, 3, -22, 10, 7, pal.metal);
  torso(ctx, pal, -44, 26, 28);
  px(ctx, -11, -40, 22, 6, pal.accent);
  px(ctx, -8, -33, 16, 12, pal.metal);
  px(ctx, -4, -30, 9, 6, pal.glow);
  px(ctx, -9, -22, 18, 3, shade(pal.primary, -16));
  arms(ctx, pal, -42, slash ? 7 : 0);
  face(ctx, pal, -56);
  px(ctx, -13, -62, 26, 10, pal.metal);
  px(ctx, -11, -56, 22, 5, '#2a2010');
  px(ctx, -9, -55, 7, 4, '#fff6d0');
  px(ctx, 2, -55, 7, 4, '#fff6d0');
  px(ctx, -7, -54, 3, 3, '#1a1420');
  px(ctx, 4, -54, 3, 3, '#1a1420');
  px(ctx, -18, -76, 36, 12, pal.accent);
  px(ctx, -16, -88, 8, 14, pal.accent);
  px(ctx, -5, -96, 10, 20, pal.glow);
  px(ctx, 8, -88, 8, 14, pal.accent);
  px(ctx, -2, -106, 6, 12, '#ffffff');
  px(ctx, -20, -84, 5, 10, pal.glow);
  px(ctx, 15, -84, 5, 10, pal.glow);
  px(ctx, -8, -82, 16, 4, '#fff6d0');
  px(ctx, -18, -80, 5, 8, pal.glow);
  px(ctx, 13, -80, 5, 8, pal.glow);
  px(ctx, -16, -76, 4, 8, pal.accent);
  px(ctx, 12, -76, 4, 8, pal.accent);
  px(ctx, -6, -78, 12, 3, '#fff6d0');
  px(ctx, -8, -28, 16, 4, pal.glow);
  px(ctx, -24, -46, 11, 12, pal.metal);
  px(ctx, 13, -46, 11, 12, pal.metal);
  px(ctx, -22, -44, 6, 4, pal.accent);
  px(ctx, 16, -44, 6, 4, pal.accent);
  if (slash) {
    px(ctx, 12, -42, 30, 6, shade(pal.metal, -24));
    px(ctx, 12, -44, 30, 3, pal.metal);
    px(ctx, 40, -50, 7, 16, pal.glow);
    px(ctx, 16, -48, 22, 2, pal.accent);
    px(ctx, 46, -44, 5, 6, '#ffffff');
  } else {
    px(ctx, 14, -34, 7, 6, pal.skin);
    px(ctx, 18, -52, 5, 36, shade(pal.metal, -28));
    px(ctx, 19, -52, 3, 34, pal.metal);
    px(ctx, 20, -46, 1, 12, '#ffffff');
    px(ctx, 16, -18, 10, 4, pal.accent);
    px(ctx, 18, -58, 4, 6, pal.glow);
  }
  px(ctx, -22, -92, 6, 10, pal.accent);
  px(ctx, 16, -92, 6, 10, pal.accent);
  px(ctx, -4, -114, 8, 8, '#ffffff');
  px(ctx, -3, -118, 6, 10, pal.glow);
  px(ctx, -10, -100, 20, 4, pal.glow);
  px(ctx, 22, -56, 6, 28, pal.metal);
  px(ctx, -8, -120, 16, 4, pal.accent);
  px(ctx, -4, -126, 8, 5, pal.glow);
  px(ctx, -24, -98, 5, 8, pal.glow);
  px(ctx, 19, -98, 5, 8, pal.glow);
  px(ctx, -28, -48, 8, 16, pal.cape);
  px(ctx, 18, -40, 8, 6, pal.accent);
  px(ctx, -12, -36, 24, 3, pal.glow);
  px(ctx, -8, -132, 16, 5, pal.accent);
  px(ctx, -4, -140, 8, 8, pal.glow);
  px(ctx, -3, -134, 6, 8, pal.accent);
  px(ctx, -2, -128, 4, 8, pal.glow);
  px(ctx, -26, -104, 6, 8, pal.glow);
  px(ctx, 20, -104, 6, 8, pal.accent);
  px(ctx, -10, -48, 20, 4, pal.accent);
  px(ctx, -8, -44, 16, 3, '#fff6d0');
  px(ctx, -16, -18, 10, 6, pal.metal);
  px(ctx, 6, -18, 10, 6, pal.metal);
  px(ctx, -6, -110, 12, 3, '#ffffff');
  px(ctx, -14, -24, 10, 5, pal.metal);
  px(ctx, 4, -24, 10, 5, pal.metal);
  px(ctx, -12, -22, 6, 3, pal.accent);
  px(ctx, 6, -22, 6, 3, pal.accent);
  px(ctx, -10, -70, 20, 3, pal.glow);
  px(ctx, 20, -48, 6, 8, pal.metal);
  px(ctx, -26, -50, 8, 12, pal.metal);
  px(ctx, 18, -50, 8, 12, pal.metal);
  px(ctx, -10, -16, 8, 5, pal.metal);
  px(ctx, 2, -16, 8, 5, pal.metal);
  px(ctx, -8, -68, 16, 3, pal.accent);
  px(ctx, -14, -74, 28, 10, pal.accent);
  px(ctx, -12, -66, 24, 6, pal.metal);
  px(ctx, -8, -64, 16, 3, pal.glow);
  px(ctx, -10, -84, 8, 12, pal.accent);
  px(ctx, -2, -92, 6, 16, pal.glow);
  px(ctx, 6, -84, 8, 12, pal.accent);
  px(ctx, -9, -56, 18, 12, pal.skin);
  px(ctx, -6, -52, 4, 4, '#1a1420');
  px(ctx, 2, -52, 4, 4, '#1a1420');
  px(ctx, -4, -100, 8, 12, pal.glow);
  px(ctx, -2, -110, 5, 10, '#ffffff');
  px(ctx, -12, -70, 24, 4, pal.metal);
  px(ctx, -8, -68, 16, 2, pal.glow);
  px(ctx, 20, -46, 8, 8, pal.accent);
  px(ctx, -22, -42, 6, 8, pal.glow);
  px(ctx, -8, -116, 16, 4, pal.accent);
  px(ctx, -8, -54, 16, 3, pal.glow);
  px(ctx, 18, -38, 6, 8, pal.accent);
  px(ctx, -20, -28, 6, 6, pal.metal);
  px(ctx, -14, -78, 6, 8, pal.glow);
  px(ctx, 8, -78, 6, 8, pal.accent);
  px(ctx, 22, -36, 8, 10, pal.metal);
  px(ctx, -26, -30, 8, 10, pal.cape);
  px(ctx, -8, -40, 16, 3, pal.accent);
  px(ctx, 18, -44, 6, 6, pal.glow);
  px(ctx, -22, -40, 6, 8, pal.metal);
  px(ctx, -10, -44, 20, 3, pal.glow);
  px(ctx, 20, -42, 8, 8, pal.metal);
  px(ctx, -24, -36, 8, 8, pal.cape);
  px(ctx, -6, -144, 12, 4, pal.accent);
  px(ctx, -2, -150, 6, 6, pal.glow);
  px(ctx, -3, -146, 6, 6, pal.accent);
  px(ctx, -4, -138, 8, 6, pal.glow);
  px(ctx, -3, -122, 6, 8, pal.accent);
  px(ctx, 16, -28, 8, 5, pal.metal);
  px(ctx, -14, -28, 8, 5, pal.metal);
  px(ctx, -12, -46, 24, 4, pal.glow);
  px(ctx, -8, -44, 16, 2, pal.accent);
  px(ctx, -8, -138, 4, 4, pal.glow);
  px(ctx, 4, -138, 4, 4, pal.accent);
  px(ctx, 20, -48, 8, 8, pal.metal);
  px(ctx, -16, -22, 6, 6, pal.metal);
  px(ctx, 10, -22, 6, 6, pal.metal);
  px(ctx, -10, -50, 20, 4, pal.accent);
  px(ctx, -6, -48, 12, 2, pal.glow);
  px(ctx, -12, -16 + bob, 6, 3, pal.metal);
  px(ctx, 6, -16 - bob, 6, 3, pal.glow);
  px(ctx, -6, -136, 12, 4, pal.accent);
  px(ctx, -4, -146, 8, 4, pal.glow);
  px(ctx, -5, -132, 10, 8, pal.glow);
  px(ctx, -4, -126, 8, 6, pal.accent);
  px(ctx, -24, -48, 8, 6, pal.metal);
  px(ctx, -22, -46, 4, 3, pal.accent);
  px(ctx, -16, -32, 6, 6, pal.metal);
  px(ctx, 10, -32, 6, 6, pal.metal);
  px(ctx, -14, -18 + bob, 6, 3, pal.metal);
  px(ctx, 8, -18 - bob, 6, 3, pal.glow);
  px(ctx, -12, -16 + bob, 3, 2, pal.glow);
  px(ctx, 10, -16 - bob, 3, 2, pal.accent);
  px(ctx, -8, -52, 16, 3, pal.glow);
  px(ctx, -4, -140, 8, 4, pal.accent);
  px(ctx, -14, -20 + bob, 6, 3, pal.metal);
  px(ctx, 8, -20 - bob, 6, 3, pal.glow);
  px(ctx, -12, -18 + bob, 3, 2, pal.glow);
  px(ctx, 10, -18 - bob, 3, 2, pal.accent);
  px(ctx, -8, -54, 16, 3, pal.glow);
  px(ctx, -4, -142, 8, 4, pal.accent);
  px(ctx, -14, -14 + bob, 6, 3, pal.metal);
  px(ctx, 8, -14 - bob, 6, 3, pal.glow);
  px(ctx, -8, -56, 16, 3, pal.glow);
  px(ctx, -16, -12 + bob, 6, 3, pal.metal);
  px(ctx, 10, -12 - bob, 6, 3, pal.glow);
  px(ctx, -14, -10 + bob, 3, 2, pal.glow);
  px(ctx, 12, -10 - bob, 3, 2, pal.accent);
  px(ctx, -8, -58, 16, 3, pal.glow);
  px(ctx, -16, -8 + bob, 6, 3, pal.metal);
  px(ctx, 10, -8 - bob, 6, 3, pal.glow);
  px(ctx, -8, -60, 16, 3, pal.glow);
  px(ctx, -16, -6 + bob, 6, 3, pal.metal);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -8, -62, 16, 3, pal.glow);
  px(ctx, -16, -14 + bob, 6, 3, pal.metal);
  px(ctx, 10, -14 - bob, 6, 3, pal.glow);
  px(ctx, -14, -12 + bob, 3, 2, pal.accent);
  px(ctx, 12, -12 - bob, 3, 2, pal.glow);
  px(ctx, -11, -58, 22, 14, pal.skin);
  px(ctx, -8, -54, 4, 4, '#1a1420');
  px(ctx, 4, -54, 4, 4, '#1a1420');
  px(ctx, -7, -53, 1, 1, '#ffffff');
  px(ctx, 5, -53, 1, 1, '#ffffff');
  px(ctx, -4, -48, 8, 2, shade(pal.skin, -28));
  px(ctx, -16, -78, 32, 6, pal.accent);
  px(ctx, -18, -86, 6, 12, pal.accent);
  px(ctx, 12, -86, 6, 12, pal.accent);
  px(ctx, -4, -96, 8, 14, pal.glow);
  px(ctx, -2, -104, 4, 8, '#ffffff');
  px(ctx, -16, -4 + bob, 6, 3, pal.metal);
  px(ctx, 10, -4 - bob, 6, 3, pal.glow);
  px(ctx, -14, -2 + bob, 3, 2, pal.accent);
  px(ctx, 12, -2 - bob, 3, 2, pal.glow);
  px(ctx, -8, -64, 16, 2, pal.accent);

  px(ctx, -16, -6 + bob, 6, 3, pal.metal);
  px(ctx, 10, -6 - bob, 6, 3, pal.glow);
  px(ctx, -14, -4 + bob, 3, 2, pal.accent);
  px(ctx, 12, -4 - bob, 3, 2, pal.glow);
  px(ctx, -8, -66, 16, 2, pal.accent);

  px(ctx, -16, -8 + bob, 6, 3, pal.metal);
  px(ctx, 10, -8 - bob, 6, 3, pal.glow);
  px(ctx, -14, -6 + bob, 3, 2, pal.accent);
  px(ctx, 12, -6 - bob, 3, 2, pal.glow);
  px(ctx, -8, -68, 16, 2, pal.accent);
  px(ctx, -16, -10 + bob, 6, 3, pal.metal);
  px(ctx, 10, -10 - bob, 6, 3, pal.glow);
  px(ctx, -14, -8 + bob, 3, 2, pal.accent);
  px(ctx, 12, -8 - bob, 3, 2, pal.glow);

  px(ctx, -16, -12 + bob, 6, 3, pal.metal);
  px(ctx, 10, -12 - bob, 6, 3, pal.glow);
  px(ctx, -14, -10 + bob, 3, 2, pal.accent);
  px(ctx, 12, -10 - bob, 3, 2, pal.glow);
  px(ctx, -16, -14 + bob, 6, 3, pal.metal);
  px(ctx, 10, -14 - bob, 6, 3, pal.glow);
  px(ctx, -14, -12 + bob, 3, 2, pal.accent);
  px(ctx, 12, -12 - bob, 3, 2, pal.glow);
  px(ctx, -11, -58, 22, 14, pal.skin);
  px(ctx, -16, -18 + bob, 6, 3, pal.metal);
  px(ctx, 10, -18 - bob, 6, 3, pal.glow);
  px(ctx, -14, -16 + bob, 3, 2, pal.accent);
  px(ctx, 12, -16 - bob, 3, 2, pal.glow);
  px(ctx, -16, -20 + bob, 6, 3, pal.metal);
  px(ctx, 10, -20 - bob, 6, 3, pal.glow);
  px(ctx, -14, -18 + bob, 3, 2, pal.accent);
  px(ctx, 12, -18 - bob, 3, 2, pal.glow);

  px(ctx, -16, -22 + bob, 6, 3, pal.metal);
  px(ctx, 10, -22 - bob, 6, 3, pal.glow);
  px(ctx, -14, -20 + bob, 3, 2, pal.accent);
  px(ctx, 12, -20 - bob, 3, 2, pal.glow);

  px(ctx, -16, -24 + bob, 6, 3, pal.metal);
  px(ctx, 10, -24 - bob, 6, 3, pal.glow);
  px(ctx, -14, -22 + bob, 3, 2, pal.accent);
  px(ctx, 12, -22 - bob, 3, 2, pal.glow);

  px(ctx, -16, -28 + bob, 6, 3, pal.metal);
  px(ctx, 10, -28 - bob, 6, 3, pal.glow);
  px(ctx, -14, -26 + bob, 3, 2, pal.accent);
  px(ctx, 12, -26 - bob, 3, 2, pal.glow);


  px(ctx, -16, -30 + bob, 6, 3, pal.metal);
  px(ctx, 10, -30 - bob, 6, 3, pal.glow);
  px(ctx, -14, -28 + bob, 3, 2, pal.accent);
  px(ctx, 12, -28 - bob, 3, 2, pal.glow);

  px(ctx, -16, -32 + bob, 6, 3, pal.metal);
  px(ctx, 10, -32 - bob, 6, 3, pal.glow);
  px(ctx, -14, -30 + bob, 3, 2, pal.accent);
  px(ctx, 12, -30 - bob, 3, 2, pal.glow);

  if (pal.primary === '#221c34') {
    px(ctx, -18, -78, 36, 14, '#2c2644');
    px(ctx, -16, -92, 8, 18, '#3a3458');
    px(ctx, 8, -92, 8, 18, '#3a3458');
    px(ctx, -6, -102, 12, 28, '#4a4468');
    px(ctx, -20, -86, 6, 12, '#3a3458');
    px(ctx, 14, -86, 6, 12, '#3a3458');
    px(ctx, -16, -80, 32, 3, '#5a5478');
    px(ctx, -5, -112, 10, 16, '#3a3458');
    px(ctx, -4, -126, 8, 16, '#4a4468');
    px(ctx, -5, -140, 10, 16, '#3a3458');
    px(ctx, -4, -150, 8, 12, '#5a5478');
    px(ctx, -2, -154, 4, 6, '#6a6488');
    px(ctx, -3, -146, 6, 8, '#4a4468');
    px(ctx, -11, -58, 22, 14, pal.skin);
  }

  px(ctx, -8, -54, 4, 4, '#1a1420');
  px(ctx, 4, -54, 4, 4, '#1a1420');
  px(ctx, -7, -53, 1, 1, '#ffffff');
  px(ctx, 5, -53, 1, 1, '#ffffff');
  px(ctx, -16, -26 + bob, 6, 3, pal.metal);
  px(ctx, 10, -26 - bob, 6, 3, pal.glow);
  px(ctx, -14, -24 + bob, 3, 2, pal.accent);
  px(ctx, 12, -24 - bob, 3, 2, pal.glow);
  px(ctx, -8, -32, 16, 3, pal.accent);
  px(ctx, -4, -31, 8, 2, pal.glow);
  px(ctx, -16, -18, 6, 3, pal.metal);
  px(ctx, 10, -18, 6, 3, pal.glow);

  px(ctx, -10, -42, 20, 5, pal.primary);
  px(ctx, -6, -40, 12, 3, pal.accent);
  px(ctx, -3, -39, 6, 2, pal.glow);

  px(ctx, -10, -34, 20, 4, pal.accent);

  px(ctx, -20, -46, 8, 7, pal.primary);
  px(ctx, 12, -46, 8, 7, pal.primary);
  px(ctx, -18, -45, 4, 3, pal.accent);
  px(ctx, 14, -45, 4, 3, pal.glow);
  px(ctx, -4, -33, 8, 2, pal.glow);
  px(ctx, -16, -30, 6, 8, pal.metal);
  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, 10, -30, 6, 8, pal.metal);
  px(ctx, -8, -54, 4, 4, '#1a1420');
  px(ctx, 4, -54, 4, 4, '#1a1420');
  px(ctx, -7, -53, 1, 1, '#ffffff');
  px(ctx, 5, -53, 1, 1, '#ffffff');


  px(ctx, -22, -32, 8, 7, pal.primary);
  px(ctx, 14, -32, 8, 7, pal.primary);
  px(ctx, -20, -30, 4, 3, pal.accent);
  px(ctx, 16, -30, 4, 3, pal.glow);
  px(ctx, -18, -28, 2, 2, pal.primary);
  px(ctx, 18, -28, 2, 2, pal.glow);

  px(ctx, -24, -38, 10, 8, pal.primary);
  px(ctx, 14, -38, 10, 8, pal.primary);
  px(ctx, -22, -36, 6, 4, pal.accent);
  px(ctx, 16, -36, 6, 4, pal.glow);
  px(ctx, -20, -34, 3, 2, pal.primary);
  px(ctx, 18, -34, 3, 2, pal.glow);
  px(ctx, -23, -40, 8, 3, pal.secondary);
  px(ctx, 15, -40, 8, 3, pal.secondary);

  px(ctx, -26, -44, 10, 8, pal.primary);
  px(ctx, 16, -44, 10, 8, pal.primary);
  px(ctx, -24, -42, 6, 4, pal.accent);
  px(ctx, 18, -42, 6, 4, pal.glow);
  px(ctx, -22, -41, 3, 2, pal.primary);
  px(ctx, 20, -41, 3, 2, pal.glow);
  px(ctx, -25, -46, 8, 3, pal.secondary);
  px(ctx, 17, -46, 8, 3, pal.secondary);

  px(ctx, -12, -50, 24, 6, pal.primary);
  px(ctx, -10, -48, 20, 3, pal.accent);
  px(ctx, -8, -47, 16, 2, pal.glow);
  px(ctx, -14, -52, 8, 4, pal.secondary);
  px(ctx, 6, -52, 8, 4, pal.secondary);
  px(ctx, -4, -49, 8, 2, pal.glow);

  px(ctx, -8, -54, 4, 4, '#1a1420');
  px(ctx, 4, -54, 4, 4, '#1a1420');
  px(ctx, -7, -53, 1, 1, '#ffffff');
  px(ctx, 5, -53, 1, 1, '#ffffff');

  px(ctx, -16, -48, 6, 5, pal.primary);
  px(ctx, 10, -48, 6, 5, pal.primary);
  px(ctx, -14, -46, 3, 3, pal.accent);
  px(ctx, 12, -46, 3, 3, pal.glow);
  px(ctx, -18, -50, 6, 5, pal.primary);
  px(ctx, 12, -50, 6, 5, pal.primary);
  px(ctx, -16, -48, 3, 3, pal.accent);
  px(ctx, 14, -48, 3, 3, pal.glow);

  px(ctx, -20, -56, 6, 5, pal.primary);
  px(ctx, 14, -56, 6, 5, pal.primary);
  px(ctx, -18, -54, 3, 3, pal.accent);
  px(ctx, 16, -54, 3, 3, pal.glow);

  px(ctx, -18, -60, 6, 4, pal.primary);
  px(ctx, 12, -60, 6, 4, pal.primary);
  px(ctx, -16, -59, 3, 2, pal.glow);
  px(ctx, 14, -59, 3, 2, pal.glow);


  px(ctx, -24, -62, 7, 8, pal.primary);
  px(ctx, 17, -62, 7, 8, pal.primary);
  px(ctx, -22, -60, 3, 4, pal.accent);
  px(ctx, 19, -60, 3, 4, pal.glow);

  px(ctx, -11, -58, 22, 14, pal.skin);
  px(ctx, -8, -54, 4, 4, '#1a1420');
  px(ctx, 4, -54, 4, 4, '#1a1420');
  px(ctx, -7, -53, 1, 1, '#ffffff');
  px(ctx, 5, -53, 1, 1, '#ffffff');

  px(ctx, -5, -48, 10, 4, pal.skin);
  px(ctx, -2, -47, 4, 3, pal.accent);
  px(ctx, -1, -46, 2, 2, pal.glow);

  px(ctx, -5, -42, 10, 3, pal.skin);
  px(ctx, -3, -41, 6, 2, pal.accent);
  px(ctx, -1, -40, 2, 1, pal.glow);

  px(ctx, -5, -36, 10, 3, pal.skin);
  px(ctx, -3, -35, 6, 2, pal.accent);
  px(ctx, -1, -34, 2, 1, pal.glow);

  px(ctx, -5, -30, 10, 3, pal.skin);
  px(ctx, -3, -29, 6, 2, pal.accent);
  px(ctx, -1, -28, 2, 1, pal.glow);

  px(ctx, -14, -26, 10, 4, pal.primary);
  px(ctx, 4, -26, 10, 4, pal.primary);
  px(ctx, -12, -25, 6, 2, pal.accent);
  px(ctx, 6, -25, 6, 2, pal.glow);
  px(ctx, -5, -22, 10, 5, pal.primary);
  px(ctx, -3, -21, 6, 3, pal.accent);
  px(ctx, -1, -20, 2, 2, pal.glow);
  px(ctx, -14, -18, 10, 4, pal.primary);
  px(ctx, 4, -18, 10, 4, pal.primary);
  px(ctx, -12, -17, 6, 2, pal.accent);
  px(ctx, 6, -17, 6, 2, pal.glow);
  px(ctx, -4, -16, 8, 2, pal.glow);

  px(ctx, -12, -14, 8, 4, pal.primary);
  px(ctx, 4, -14, 8, 4, pal.primary);
  px(ctx, -10, -13, 5, 2, pal.accent);
  px(ctx, 6, -13, 5, 2, pal.glow);
  px(ctx, -3, -12, 6, 2, pal.glow);

  px(ctx, -10, -10, 7, 3, pal.primary);
  px(ctx, 4, -10, 7, 3, pal.primary);
  px(ctx, -8, -9, 4, 2, pal.accent);
  px(ctx, 6, -9, 4, 2, pal.glow);
  px(ctx, -2, -8, 4, 2, pal.glow);

  px(ctx, -8, -6, 6, 3, pal.primary);
  px(ctx, 4, -6, 6, 3, pal.primary);
  px(ctx, -6, -5, 3, 2, pal.accent);
  px(ctx, 6, -5, 3, 2, pal.glow);
  px(ctx, -2, -4, 4, 2, pal.glow);

  px(ctx, -8, -2, 6, 3, pal.primary);
  px(ctx, 4, -2, 6, 3, pal.primary);
  px(ctx, -6, -1, 3, 2, pal.accent);
  px(ctx, 6, -1, 3, 2, pal.glow);
  px(ctx, -2, 0, 4, 2, pal.glow);

  px(ctx, -7, 2, 5, 2, pal.primary);
  px(ctx, 3, 2, 5, 2, pal.primary);
  px(ctx, -5, 3, 3, 1, pal.accent);
  px(ctx, 5, 3, 3, 1, pal.glow);
  px(ctx, -2, 3, 4, 1, pal.glow);



  px(ctx, -6, 5, 5, 2, pal.primary);
  px(ctx, 3, 5, 5, 2, pal.primary);
  px(ctx, -5, 6, 3, 1, pal.accent);
  px(ctx, 5, 6, 3, 1, pal.glow);
  px(ctx, -2, 6, 4, 1, pal.glow);

  px(ctx, -18, -10, 10, 6, pal.primary);
  px(ctx, 8, -10, 10, 6, pal.primary);
  px(ctx, -16, -8, 6, 3, pal.accent);
  px(ctx, 10, -8, 6, 3, pal.glow);
  px(ctx, -14, -6, 4, 2, pal.glow);
  px(ctx, 12, -6, 4, 2, pal.glow);

  px(ctx, -11, -58, 22, 14, pal.skin);
  px(ctx, -8, -54, 5, 5, '#1a1420');
  px(ctx, 4, -54, 5, 5, '#1a1420');
  px(ctx, -7, -53, 2, 2, '#ffffff');
  px(ctx, 5, -53, 2, 2, '#ffffff');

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
  const wave = Math.sin(t * 6) * 1.5;
  if (model === 'knight') {
    if (key === 'gilded') { px(ctx, -8, -52, 16, 3, pal.accent); px(ctx, -30, -128, 5, 6, pal.glow); px(ctx, 25, -128, 5, 6, pal.accent); }
    if (key === 'night') { px(ctx, -46, -54, 10, 22, pal.cape); px(ctx, -8, -76, 16, 3, pal.glow); }
    if (key === 'banner') { px(ctx, -50, -88, 10, 26, pal.glow); px(ctx, -46, -84, 16, 8, pal.accent); }
    if (key === 'triumph') { px(ctx, -8, -100, 16, 4, pal.accent); px(ctx, -4, -110, 8, 12, pal.glow); }
    if (key === 'gilded') { px(ctx, -34, -48, 8, 6, pal.accent); px(ctx, -8, -44, 16, 3, pal.metal); }
    if (key === 'night') { px(ctx, 18, -48, 6, 14, pal.metal); px(ctx, -8, -70, 16, 3, pal.glow); }
    if (key === 'banner') { px(ctx, 16, -36, 8, 10, pal.glow); px(ctx, -48, -92, 8, 8, pal.accent); }
    if (key === 'triumph') { px(ctx, -4, -116, 8, 8, pal.glow); px(ctx, 20, -56, 6, 10, pal.accent); }
    if (key === 'gilded') { px(ctx, -8, -48, 16, 3, pal.accent); px(ctx, -28, -132, 4, 6, pal.glow); px(ctx, 24, -132, 4, 6, pal.accent); }
    if (key === 'night') { px(ctx, -48, -60, 8, 18, pal.cape); px(ctx, -8, -74, 16, 3, pal.metal); }
    if (key === 'banner') { px(ctx, -52, -96, 8, 20, pal.glow); px(ctx, 18, -34, 6, 10, pal.accent); }
    if (key === 'triumph') { px(ctx, -3, -118, 6, 8, pal.accent); px(ctx, 22, -60, 6, 12, pal.glow); }
    if (key === 'gilded') { px(ctx, -36, -46, 6, 6, pal.accent); px(ctx, 28, -46, 6, 6, pal.glow); }
    if (key === 'night') { px(ctx, 20, -52, 6, 12, '#6e86a4'); px(ctx, -8, -72, 16, 3, '#9bb0c8'); }
    if (key === 'banner') { px(ctx, -54, -100, 8, 16, pal.glow); px(ctx, 16, -32, 6, 8, pal.accent); }
    if (key === 'triumph') { px(ctx, -3, -120, 6, 6, pal.glow); px(ctx, -8, -86, 16, 3, pal.accent); }
    if (key === 'gilded') { px(ctx, -22, -34, 6, 4, pal.accent); px(ctx, 16, -34, 6, 4, pal.glow); }
    if (key === 'night') { px(ctx, -22, -34, 6, 4, '#6e86a4'); px(ctx, 16, -34, 6, 4, '#9bb0c8'); }
    if (key === 'banner') { px(ctx, -22, -34, 6, 4, pal.glow); px(ctx, 16, -34, 6, 4, pal.accent); }
    if (key === 'triumph') { px(ctx, -22, -34, 6, 4, pal.accent); px(ctx, 16, -34, 6, 4, pal.glow); }
    if (key === 'gilded') { px(ctx, -34, -74, 6, 8, pal.accent); px(ctx, 28, -74, 6, 8, pal.glow); }
    if (key === 'night') { px(ctx, -34, -74, 6, 8, pal.metal); px(ctx, 28, -74, 6, 8, pal.glow); }
    if (key === 'banner') { px(ctx, -34, -74, 6, 8, pal.glow); px(ctx, 28, -74, 6, 8, pal.accent); }
    if (key === 'triumph') { px(ctx, -34, -74, 6, 8, pal.accent); px(ctx, 28, -74, 6, 8, pal.glow); }
  } else if (model === 'paladin') {
    if (key === 'gilded') { px(ctx, -10, -40, 20, 3, pal.accent); px(ctx, 28, -90, 6, 6, pal.glow); px(ctx, -6, -44, 12, 3, pal.metal); px(ctx, -8, -36, 16, 3, pal.accent); }
    if (key === 'cinder') { px(ctx, -44, -70, 8, 16, pal.secondary); px(ctx, -8, -78, 16, 3, pal.glow); px(ctx, 24, -70, 6, 10, pal.glow); px(ctx, -36, -92, 8, 4, pal.metal); }
    if (key === 'dawn') { px(ctx, -6, -112, 12, 4, pal.glow); px(ctx, 30, -70, 6, 10, pal.accent); px(ctx, -8, -86, 16, 3, pal.accent); px(ctx, 26, -78, 6, 6, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -118, 16, 4, pal.accent); px(ctx, -4, -124, 8, 6, pal.glow); px(ctx, 26, -80, 6, 8, '#fff1c2'); px(ctx, -6, -128, 12, 3, pal.accent); }
    if (key === 'gilded') { px(ctx, -8, -38, 16, 3, pal.metal); px(ctx, 26, -84, 6, 6, pal.accent); }
    if (key === 'cinder') { px(ctx, -40, -66, 6, 12, pal.glow); px(ctx, 22, -64, 6, 8, pal.accent); }
    if (key === 'dawn') { px(ctx, -8, -90, 16, 3, pal.glow); px(ctx, 28, -74, 6, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, -6, -132, 12, 3, pal.glow); px(ctx, 24, -84, 6, 6, '#ffffff'); }
    if (key === 'gilded') { px(ctx, -10, -36, 20, 3, pal.accent); px(ctx, 28, -78, 6, 6, pal.glow); }
    if (key === 'cinder') { px(ctx, -42, -64, 6, 10, pal.glow); px(ctx, 20, -60, 6, 8, pal.accent); }
    if (key === 'dawn') { px(ctx, -6, -94, 12, 3, pal.accent); px(ctx, 26, -70, 6, 6, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -136, 16, 3, pal.accent); px(ctx, 22, -80, 6, 6, '#fff1c2'); px(ctx, -6, -148, 12, 52, '#fff6d0'); }
    if (key === 'gilded') { px(ctx, -8, -28, 16, 3, pal.accent); px(ctx, 28, -64, 4, 4, pal.glow); }
    if (key === 'cinder') { px(ctx, -8, -28, 16, 3, pal.glow); px(ctx, 26, -62, 4, 4, pal.accent); }
    if (key === 'dawn') { px(ctx, -8, -28, 16, 3, pal.accent); px(ctx, 28, -66, 4, 4, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -28, 16, 3, '#fff1c2'); px(ctx, 26, -64, 4, 4, pal.glow); }
    if (key === 'gilded') { px(ctx, -16, -68, 6, 3, pal.accent); px(ctx, 10, -68, 6, 3, pal.glow); }
    if (key === 'cinder') { px(ctx, -16, -68, 6, 3, pal.glow); px(ctx, 10, -68, 6, 3, pal.accent); }
    if (key === 'dawn') { px(ctx, -16, -68, 6, 3, pal.accent); px(ctx, 10, -68, 6, 3, pal.glow); }
    if (key === 'mythic') { px(ctx, -16, -68, 6, 3, '#fff1c2'); px(ctx, 10, -68, 6, 3, pal.glow); }
  } else if (model === 'lancer') {
    if (key === 'gilded') { px(ctx, 40, -42, 8, 4, pal.accent); px(ctx, -8, -90, 16, 3, pal.glow); px(ctx, 46, -40, 6, 4, pal.metal); px(ctx, 36, -38, 6, 3, pal.accent); }
    if (key === 'night') { px(ctx, -22, -78, 44, 6, pal.secondary); px(ctx, 36, -40, 6, 4, pal.glow); px(ctx, -16, -84, 8, 6, pal.glow); px(ctx, -8, -72, 16, 3, pal.metal); }
    if (key === 'aurora') { px(ctx, -28, -110, 4, 10, pal.glow); px(ctx, 24, -110, 4, 10, pal.accent); px(ctx, -6, -94, 12, 3, pal.glow); px(ctx, -4, -118, 8, 4, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -96, 16, 4, pal.accent); px(ctx, -4, -102, 8, 6, '#ffffff'); px(ctx, 42, -44, 6, 6, pal.glow); px(ctx, -6, -108, 12, 3, pal.glow); }
    if (key === 'gilded') { px(ctx, 44, -38, 6, 4, pal.glow); px(ctx, -6, -86, 12, 3, pal.accent); }
    if (key === 'night') { px(ctx, -18, -80, 36, 4, pal.secondary); px(ctx, 38, -36, 6, 4, pal.metal); }
    if (key === 'aurora') { px(ctx, -24, -114, 4, 8, pal.accent); px(ctx, 20, -114, 4, 8, pal.glow); }
    if (key === 'mythic') { px(ctx, -6, -112, 12, 3, pal.accent); px(ctx, 40, -40, 6, 4, '#ffffff'); }
    if (key === 'gilded') { px(ctx, 48, -36, 6, 4, pal.accent); px(ctx, -8, -82, 16, 3, pal.glow); px(ctx, 22, -34, 6, 3, pal.accent); }
    if (key === 'night') { px(ctx, -20, -76, 40, 4, pal.secondary); px(ctx, 36, -34, 6, 4, pal.metal); px(ctx, 22, -34, 6, 3, pal.glow); }
    if (key === 'aurora') { px(ctx, -26, -118, 4, 8, pal.glow); px(ctx, 22, -118, 4, 8, pal.accent); px(ctx, 22, -34, 6, 3, pal.accent); }
    if (key === 'mythic') { px(ctx, -4, -116, 8, 4, '#ffffff'); px(ctx, 42, -38, 6, 4, pal.glow); px(ctx, 22, -34, 6, 3, '#ffffff'); }
    if (key === 'gilded') { px(ctx, -26, -62, 6, 8, pal.accent); px(ctx, 20, -62, 6, 8, pal.glow); }
    if (key === 'night') { px(ctx, -26, -62, 6, 8, pal.secondary); px(ctx, 20, -62, 6, 8, pal.glow); }
    if (key === 'aurora') { px(ctx, -26, -62, 6, 8, pal.glow); px(ctx, 20, -62, 6, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, -26, -62, 6, 8, '#ffffff'); px(ctx, 20, -62, 6, 8, pal.glow); }
  } else if (model === 'archer') {
    if (key === 'gilded') { px(ctx, 32, -42, 6, 6, pal.accent); px(ctx, -38, -72, 8, 4, pal.glow); px(ctx, 36, -40, 4, 4, pal.metal); px(ctx, -34, -68, 6, 3, pal.accent); }
    if (key === 'night') { px(ctx, -30, -52, 10, 20, pal.cape); px(ctx, -6, -80, 12, 3, pal.glow); px(ctx, -36, -60, 6, 10, pal.secondary); px(ctx, 18, -48, 6, 8, pal.metal); }
    if (key === 'storm') { px(ctx, -28, -100, 4, 10, pal.glow); px(ctx, 22, -100, 4, 10, pal.accent); px(ctx, -4, -88, 8, 4, pal.glow); px(ctx, -2, -104, 6, 4, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -100, 16, 4, pal.accent); px(ctx, -2, -106, 6, 6, pal.glow); px(ctx, 28, -44, 6, 6, pal.accent); px(ctx, -6, -110, 12, 3, pal.glow); }
    if (key === 'gilded') { px(ctx, 34, -38, 6, 4, pal.glow); px(ctx, -36, -64, 6, 3, pal.accent); }
    if (key === 'night') { px(ctx, -32, -56, 8, 14, pal.cape); px(ctx, 16, -44, 6, 6, pal.metal); }
    if (key === 'storm') { px(ctx, -24, -104, 4, 8, pal.accent); px(ctx, 20, -104, 4, 8, pal.glow); }
    if (key === 'mythic') { px(ctx, -6, -114, 12, 3, pal.accent); px(ctx, 26, -40, 6, 4, pal.glow); }
    if (key === 'gilded') { px(ctx, 36, -36, 6, 4, pal.accent); px(ctx, -38, -62, 6, 3, pal.glow); px(ctx, -14, -10, 6, 3, pal.accent); }
    if (key === 'night') { px(ctx, -34, -54, 8, 12, pal.cape); px(ctx, 14, -42, 6, 6, pal.metal); px(ctx, -14, -10, 6, 3, pal.glow); }
    if (key === 'storm') { px(ctx, -26, -108, 4, 8, pal.accent); px(ctx, 18, -108, 4, 8, pal.glow); px(ctx, -14, -10, 6, 3, pal.accent); }
    if (key === 'mythic') { px(ctx, -4, -118, 8, 4, pal.glow); px(ctx, 24, -38, 6, 4, pal.accent); px(ctx, -14, -10, 6, 3, pal.glow); }
    if (key === 'gilded') { px(ctx, -16, -70, 32, 4, pal.accent); px(ctx, -8, -74, 16, 3, pal.glow); }
    if (key === 'night') { px(ctx, -16, -70, 32, 4, pal.secondary); px(ctx, -8, -74, 16, 3, pal.glow); }
    if (key === 'storm') { px(ctx, -16, -70, 32, 4, pal.glow); px(ctx, -8, -74, 16, 3, pal.accent); }
    if (key === 'mythic') { px(ctx, -16, -70, 32, 4, pal.accent); px(ctx, -8, -74, 16, 3, pal.glow); }
  } else if (model === 'rogue') {
    if (key === 'gilded') { px(ctx, -26, -30, 8, 3, pal.accent); px(ctx, 16, -30, 8, 3, pal.glow); px(ctx, -4, -28, 8, 3, pal.metal); px(ctx, -8, -36, 16, 3, pal.accent); }
    if (key === 'obsidian') { px(ctx, -20, -80, 40, 6, pal.secondary); px(ctx, -18, -36, 6, 6, pal.secondary); px(ctx, -8, -72, 16, 3, pal.metal); }
    if (key === 'violet') { px(ctx, -6, -94, 12, 4, pal.glow); px(ctx, 16, -40, 8, 3, pal.accent); px(ctx, 18, -34, 6, 4, pal.glow); px(ctx, -4, -98, 8, 3, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -100, 16, 4, pal.accent); px(ctx, -3, -106, 6, 6, pal.glow); px(ctx, -6, -90, 12, 3, pal.accent); px(ctx, -4, -110, 8, 3, pal.glow); }
    if (key === 'gilded') { px(ctx, -24, -32, 6, 3, pal.accent); px(ctx, 18, -32, 6, 3, pal.glow); }
    if (key === 'obsidian') { px(ctx, -18, -76, 36, 4, pal.secondary); px(ctx, 20 + wave, -34, 8, 3, pal.glow); }
    if (key === 'violet') { px(ctx, -4, -100, 8, 3, pal.accent); px(ctx, 22, -36, 6, 3, pal.glow); }
    if (key === 'mythic') { px(ctx, -6, -114, 12, 3, pal.accent); px(ctx, -2, -118, 6, 4, pal.glow); }
    if (key === 'gilded') { px(ctx, -26, -30, 6, 3, pal.accent); px(ctx, 18, -30, 6, 3, pal.glow); px(ctx, -14, -14, 8, 3, pal.accent); }
    if (key === 'obsidian') { px(ctx, -16, -74, 32, 4, pal.secondary); px(ctx, 18 + wave, -32, 8, 3, pal.glow); px(ctx, -14, -14, 8, 3, pal.glow); }
    if (key === 'violet') { px(ctx, -2, -102, 8, 3, pal.accent); px(ctx, 20, -34, 6, 3, pal.glow); px(ctx, -14, -14, 8, 3, pal.accent); }
    if (key === 'mythic') { px(ctx, -4, -120, 8, 4, pal.accent); px(ctx, -8, -28, 16, 3, pal.glow); px(ctx, -14, -14, 8, 3, pal.glow); }
    if (key === 'gilded') { px(ctx, -8, -22, 4, 10, pal.accent); px(ctx, -20, -70, 8, 10, pal.glow); }
    if (key === 'obsidian') { px(ctx, -8, -22, 4, 10, pal.metal); px(ctx, -20, -70, 8, 10, pal.secondary); }
    if (key === 'violet') { px(ctx, -8, -22, 4, 10, pal.glow); px(ctx, -20, -70, 8, 10, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -22, 4, 10, pal.accent); px(ctx, -20, -70, 8, 10, pal.glow); }
  } else if (model === 'druid') {
    if (key === 'gilded') { px(ctx, 22, -86, 8, 6, pal.accent); px(ctx, -8, -120, 16, 3, pal.glow); px(ctx, 24, -78, 6, 6, pal.metal); px(ctx, -8, -44, 16, 3, pal.accent); }
    if (key === 'moss') { px(ctx, -28, -50, 8, 16, pal.secondary); px(ctx, -6, -78, 12, 3, pal.glow); px(ctx, 16, -40, 6, 8, pal.glow); }
    if (key === 'bloom') { px(ctx, -30, -108, 6, 8, pal.glow); px(ctx, 24, -108, 6, 8, pal.accent); px(ctx, -6, -96, 12, 3, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -128, 16, 4, pal.accent); px(ctx, -3, -134, 6, 6, pal.glow); px(ctx, 20, -90, 6, 6, pal.glow); }
    if (key === 'gilded') { px(ctx, 20, -82, 6, 6, pal.glow); px(ctx, -6, -42, 12, 3, pal.metal); }
    if (key === 'moss') { px(ctx, -26, -46, 6, 12, pal.secondary); px(ctx, 14, -36, 6, 6, pal.glow); }
    if (key === 'bloom') { px(ctx, -26, -112, 6, 6, pal.accent); px(ctx, 22, -112, 6, 6, pal.glow); }
    if (key === 'mythic') { px(ctx, -6, -138, 12, 3, pal.accent); px(ctx, 18, -86, 6, 6, pal.glow); }
  } else if (model === 'golem') {
    if (key === 'gilded') { px(ctx, -10, -48, 20, 3, pal.accent); px(ctx, -6, -108, 12, 3, pal.glow); px(ctx, -8, -52, 16, 3, pal.metal); px(ctx, -8, -40, 16, 3, pal.accent); }
    if (key === 'rust') { px(ctx, -50, -36, 8, 12, pal.secondary); px(ctx, 42, -36, 8, 12, pal.secondary); px(ctx, -8, -40, 16, 3, pal.glow); }
    if (key === 'cobalt') { px(ctx, -8, -100, 16, 4, pal.glow); px(ctx, 40, -28, 6, 8, pal.accent); px(ctx, -6, -90, 12, 3, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -116, 16, 4, pal.accent); px(ctx, -3, -122, 6, 6, pal.glow); px(ctx, 36, -40, 6, 8, pal.glow); }
    if (key === 'gilded') { px(ctx, -8, -46, 16, 3, pal.metal); px(ctx, -4, -104, 8, 3, pal.accent); }
    if (key === 'rust') { px(ctx, -48, -32, 6, 10, pal.secondary); px(ctx, 40, -32, 6, 10, pal.secondary); }
    if (key === 'cobalt') { px(ctx, -6, -96, 12, 3, pal.glow); px(ctx, 38, -24, 6, 6, pal.accent); }
    if (key === 'mythic') { px(ctx, -6, -126, 12, 3, pal.accent); px(ctx, 34, -36, 6, 6, pal.glow); }
  } else if (model === 'monk') {
    if (key === 'gilded') { px(ctx, -8, -86, 16, 3, pal.accent); px(ctx, 30, -20, 5, 5, pal.glow); px(ctx, -6, -80, 12, 3, pal.metal); px(ctx, -8, -40, 16, 3, pal.accent); }
    if (key === 'night') { px(ctx, -28, -48, 8, 16, pal.cape); px(ctx, -6, -80, 12, 3, pal.glow); px(ctx, 18, -36, 6, 8, pal.glow); }
    if (key === 'cloud') { px(ctx, -36, -60, 8, 8, pal.glow); px(ctx, 28, -58, 8, 8, pal.accent); px(ctx, -4, -90, 8, 4, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -118, 16, 4, pal.accent); px(ctx, -3, -124, 6, 6, pal.glow); px(ctx, 22, -28, 6, 6, pal.glow); }
    if (key === 'gilded') { px(ctx, -6, -82, 12, 3, pal.accent); px(ctx, 28, -18, 5, 5, pal.glow); }
    if (key === 'night') { px(ctx, -26, -44, 6, 12, pal.cape); px(ctx, 16, -32, 6, 6, pal.glow); }
    if (key === 'cloud') { px(ctx, -32, -56, 6, 6, pal.accent); px(ctx, 26, -54, 6, 6, pal.glow); }
    if (key === 'mythic') { px(ctx, -6, -128, 12, 3, pal.accent); px(ctx, 20, -24, 6, 6, pal.glow); }
  } else if (model === 'mage') {
    if (key === 'gilded') { px(ctx, 22, -80, 8, 6, pal.accent); px(ctx, -8, -150, 16, 3, pal.glow); px(ctx, 20, -70, 6, 6, pal.metal); px(ctx, -8, -44, 16, 3, pal.accent); }
    if (key === 'abyss') { px(ctx, -30, -54, 8, 18, pal.cape); px(ctx, -6, -80, 12, 3, pal.glow); px(ctx, 16, -40, 6, 8, pal.glow); }
    if (key === 'pearl') { px(ctx, -3, -152, 6, 8, pal.glow); px(ctx, -6, -156, 12, 4, pal.glow); px(ctx, 26, -90, 6, 8, '#ffffff'); px(ctx, -8, -70, 16, 3, pal.accent); }
    if (key === 'mythic') { px(ctx, -3, -160, 6, 16, pal.glow); px(ctx, -8, -158, 16, 4, pal.accent); px(ctx, -3, -166, 6, 8, pal.glow); px(ctx, 22, -80, 6, 8, pal.glow); }
    if (key === 'gilded') { px(ctx, 20, -76, 6, 6, pal.glow); px(ctx, -6, -146, 12, 3, pal.accent); }
    if (key === 'abyss') { px(ctx, -28, -50, 6, 14, pal.cape); px(ctx, 14, -36, 6, 6, pal.glow); }
    if (key === 'pearl') { px(ctx, -4, -160, 8, 4, '#ffffff'); px(ctx, 24, -86, 6, 6, pal.glow); }
    if (key === 'mythic') { px(ctx, -3, -170, 6, 8, pal.glow); px(ctx, -6, -172, 12, 4, pal.accent); px(ctx, 20, -76, 6, 6, pal.glow); }
  } else if (model === 'reaper') {
    if (key === 'gilded') { px(ctx, 50, -90, 8, 6, pal.accent); px(ctx, -8, -120, 16, 3, pal.glow); px(ctx, 46, -80, 6, 6, pal.metal); px(ctx, -8, -44, 16, 3, pal.accent); }
    if (key === 'night') { px(ctx, -32, -56, 8, 20, pal.cape); px(ctx, -6, -88, 12, 3, pal.glow); px(ctx, 18, -40, 6, 8, pal.glow); }
    if (key === 'wisp') { px(ctx, 56, -96, 6, 8, pal.glow); px(ctx, -20, -100, 6, 8, pal.accent); px(ctx, -6, -90, 12, 3, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -128, 16, 4, pal.accent); px(ctx, -3, -134, 6, 6, pal.glow); px(ctx, 52, -88, 6, 6, pal.accent); }
    if (key === 'gilded') { px(ctx, 48, -84, 6, 6, pal.glow); px(ctx, -6, -116, 12, 3, pal.accent); }
    if (key === 'night') { px(ctx, -30, -52, 6, 16, pal.cape); px(ctx, 16, -36, 6, 6, pal.glow); }
    if (key === 'wisp') { px(ctx, 54, -92, 6, 6, pal.accent); px(ctx, -18, -96, 6, 6, pal.glow); }
    if (key === 'mythic') { px(ctx, -6, -138, 12, 3, pal.accent); px(ctx, 50, -84, 6, 6, pal.glow); }
  } else if (model === 'crystal') {
    if (key === 'gilded') { px(ctx, -36, -40, 8, 6, pal.accent); px(ctx, -6, -112, 12, 3, pal.glow); px(ctx, -32, -36, 6, 6, pal.metal); px(ctx, -8, -44, 16, 3, pal.accent); }
    if (key === 'obsidian') { px(ctx, -28, -50, 8, 16, pal.secondary); px(ctx, -6, -78, 12, 3, pal.glow); px(ctx, 16, -36, 6, 8, pal.glow); }
    if (key === 'prism') { px(ctx, -26, -96, 6, 8, pal.glow); px(ctx, 20, -96, 6, 8, pal.accent); px(ctx, -6, -100, 12, 3, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -120, 16, 4, pal.accent); px(ctx, -3, -126, 6, 6, pal.glow); px(ctx, 18, -40, 6, 8, pal.glow); }
    if (key === 'gilded') { px(ctx, -34, -36, 6, 6, pal.glow); px(ctx, -4, -108, 8, 3, pal.accent); }
    if (key === 'obsidian') { px(ctx, -26, -46, 6, 12, pal.secondary); px(ctx, 14, -32, 6, 6, pal.glow); }
    if (key === 'prism') { px(ctx, -22, -100, 6, 6, pal.accent); px(ctx, 18, -100, 6, 6, pal.glow); }
    if (key === 'mythic') { px(ctx, -6, -130, 12, 3, pal.accent); px(ctx, 16, -36, 6, 6, pal.glow); }
  } else if (model === 'venom') {
    if (key === 'gilded') { px(ctx, 20, -34, 8, 4, pal.accent); px(ctx, -8, -120, 16, 3, pal.glow); px(ctx, 22, -32, 6, 4, pal.metal); px(ctx, -8, -44, 16, 3, pal.accent); }
    if (key === 'night') { px(ctx, -28, -50, 8, 16, pal.cape); px(ctx, -6, -80, 12, 3, pal.glow); px(ctx, 16, -36, 6, 6, pal.glow); }
    if (key === 'bloom') { px(ctx, -42, -58, 6, 10, pal.glow); px(ctx, 38, -58, 6, 10, pal.accent); px(ctx, -6, -90, 12, 3, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -128, 16, 4, pal.accent); px(ctx, -3, -134, 6, 6, pal.glow); px(ctx, 20, -40, 6, 6, pal.glow); }
    if (key === 'gilded') { px(ctx, 22, -30, 6, 4, pal.glow); px(ctx, -6, -116, 12, 3, pal.accent); }
    if (key === 'night') { px(ctx, -26, -46, 6, 12, pal.cape); px(ctx, 14, -32, 6, 6, pal.glow); }
    if (key === 'bloom') { px(ctx, -38, -54, 6, 8, pal.accent); px(ctx, 36, -54, 6, 8, pal.glow); }
    if (key === 'mythic') { px(ctx, -6, -138, 12, 3, pal.accent); px(ctx, 18, -36, 6, 6, pal.glow); }
  } else if (model === 'cleric') {
    if (key === 'gilded') { px(ctx, 20, -60, 8, 6, pal.accent); px(ctx, -8, -116, 16, 3, pal.glow); px(ctx, 18, -52, 6, 6, pal.metal); px(ctx, -8, -44, 16, 3, pal.accent); }
    if (key === 'dusk') { px(ctx, -30, -54, 8, 18, pal.cape); px(ctx, -6, -80, 12, 3, pal.glow); px(ctx, 16, -40, 6, 8, pal.glow); }
    if (key === 'dawn') { px(ctx, -20, -90, 8, 6, pal.glow); px(ctx, 12, -90, 8, 6, pal.accent); px(ctx, -6, -96, 12, 3, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -122, 16, 4, pal.accent); px(ctx, -3, -128, 6, 6, pal.glow); px(ctx, 18, -56, 6, 6, pal.accent); }
    if (key === 'gilded') { px(ctx, 18, -56, 6, 6, pal.glow); px(ctx, -6, -112, 12, 3, pal.accent); }
    if (key === 'dusk') { px(ctx, -28, -50, 6, 14, pal.cape); px(ctx, 14, -36, 6, 6, pal.glow); }
    if (key === 'dawn') { px(ctx, -18, -86, 6, 6, pal.accent); px(ctx, 10, -86, 6, 6, pal.glow); }
    if (key === 'mythic') { px(ctx, -6, -132, 12, 3, pal.accent); px(ctx, 16, -52, 6, 6, pal.glow); }
  } else if (model === 'tinker') {
    if (key === 'gilded') { px(ctx, 36, -36, 8, 6, pal.accent); px(ctx, -6, -100, 12, 3, pal.glow); px(ctx, 32, -32, 6, 6, pal.metal); px(ctx, -8, -44, 16, 3, pal.accent); }
    if (key === 'oil') { px(ctx, -28, -48, 8, 14, pal.secondary); px(ctx, -6, -78, 12, 3, pal.glow); px(ctx, 18, -36, 6, 6, pal.glow); }
    if (key === 'neon') { px(ctx, -8, -96, 16, 3, pal.glow); px(ctx, 44, -32, 6, 6, pal.accent); px(ctx, -6, -88, 12, 3, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -108, 16, 4, pal.accent); px(ctx, -3, -114, 6, 6, pal.glow); px(ctx, 38, -40, 6, 6, pal.glow); }
    if (key === 'gilded') { px(ctx, 34, -32, 6, 6, pal.glow); px(ctx, -4, -96, 8, 3, pal.accent); }
    if (key === 'oil') { px(ctx, -26, -44, 6, 10, pal.secondary); px(ctx, 16, -32, 6, 6, pal.glow); }
    if (key === 'neon') { px(ctx, -6, -92, 12, 3, pal.accent); px(ctx, 42, -28, 6, 6, pal.glow); }
    if (key === 'mythic') { px(ctx, -6, -118, 12, 3, pal.accent); px(ctx, 36, -36, 6, 6, pal.glow); }
  } else if (model === 'dancer') {
    if (key === 'gilded') { px(ctx, 18, -48, 8, 6, pal.accent); px(ctx, -6, -90, 12, 3, pal.glow); px(ctx, 16, -42, 6, 6, pal.metal); px(ctx, -8, -44, 16, 3, pal.accent); }
    if (key === 'night') { px(ctx, -34, -46, 8, 18, pal.cape); px(ctx, -6, -78, 12, 3, pal.glow); px(ctx, 18, -36, 6, 8, pal.glow); }
    if (key === 'breeze') { px(ctx, -38 + wave, -30, 8, 14, pal.glow); px(ctx, 24 - wave, -28, 8, 14, pal.accent); px(ctx, -6, -84, 12, 3, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -98, 16, 4, pal.accent); px(ctx, -3, -104, 6, 6, pal.glow); px(ctx, 16, -44, 6, 6, pal.accent); }
    if (key === 'gilded') { px(ctx, 16, -44, 6, 6, pal.glow); px(ctx, -4, -86, 8, 3, pal.accent); }
    if (key === 'night') { px(ctx, -32, -42, 6, 14, pal.cape); px(ctx, 16, -32, 6, 6, pal.glow); }
    if (key === 'breeze') { px(ctx, -34 + wave, -26, 6, 10, pal.accent); px(ctx, 22 - wave, -24, 6, 10, pal.glow); }
    if (key === 'mythic') { px(ctx, -6, -108, 12, 3, pal.accent); px(ctx, 14, -40, 6, 6, pal.glow); }
  } else if (model === 'magma') {
    if (key === 'gilded') { px(ctx, -10, -40, 20, 3, pal.accent); px(ctx, -6, -100, 12, 3, pal.glow); px(ctx, -8, -44, 16, 3, pal.metal); px(ctx, -8, -36, 16, 3, pal.accent); }
    if (key === 'obsidian') { px(ctx, -30, -42, 8, 14, pal.secondary); px(ctx, 22, -42, 8, 14, pal.secondary); px(ctx, -6, -48, 12, 3, pal.glow); }
    if (key === 'flare') { px(ctx, -8, -104, 16, 4, pal.glow); px(ctx, 24, -50, 6, 8, pal.accent); px(ctx, -6, -90, 12, 3, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -112, 16, 4, pal.accent); px(ctx, -3, -118, 6, 6, pal.glow); px(ctx, 20, -44, 6, 8, pal.glow); }
    if (key === 'gilded') { px(ctx, -8, -42, 16, 3, pal.metal); px(ctx, -4, -96, 8, 3, pal.accent); }
    if (key === 'obsidian') { px(ctx, -28, -38, 6, 10, pal.secondary); px(ctx, 20, -38, 6, 10, pal.secondary); }
    if (key === 'flare') { px(ctx, -6, -100, 12, 3, pal.accent); px(ctx, 22, -46, 6, 6, pal.glow); }
    if (key === 'mythic') { px(ctx, -6, -122, 12, 3, pal.accent); px(ctx, 18, -40, 6, 6, pal.glow); }
  } else if (model === 'bard') {
    if (key === 'gilded') { px(ctx, 28, -48, 10, 3, pal.accent); px(ctx, -6, -90, 12, 3, pal.glow); px(ctx, 30, -44, 6, 4, pal.metal); px(ctx, -8, -44, 16, 3, pal.accent); }
    if (key === 'night') { px(ctx, -28, -50, 8, 16, pal.cape); px(ctx, -6, -80, 12, 3, pal.glow); px(ctx, 16, -36, 6, 8, pal.glow); }
    if (key === 'encore') { px(ctx, 36, -70, 6, 8, pal.glow); px(ctx, -20, -78, 6, 8, pal.accent); px(ctx, -6, -86, 12, 3, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -100, 16, 4, pal.accent); px(ctx, -3, -106, 6, 6, pal.glow); px(ctx, 32, -50, 6, 6, pal.accent); }
    if (key === 'gilded') { px(ctx, 30, -44, 6, 3, pal.glow); px(ctx, -4, -86, 8, 3, pal.accent); }
    if (key === 'night') { px(ctx, -26, -46, 6, 12, pal.cape); px(ctx, 14, -32, 6, 6, pal.glow); }
    if (key === 'encore') { px(ctx, 34, -66, 6, 6, pal.accent); px(ctx, -18, -74, 6, 6, pal.glow); }
    if (key === 'mythic') { px(ctx, -6, -110, 12, 3, pal.accent); px(ctx, 30, -46, 6, 6, pal.glow); }
  } else if (model === 'void') {
    if (key === 'gilded') { px(ctx, 28, -50, 8, 6, pal.accent); px(ctx, -6, -84, 12, 3, pal.glow); px(ctx, 24, -44, 6, 6, pal.metal); px(ctx, -8, -44, 16, 3, pal.accent); }
    if (key === 'night') { px(ctx, -22, -50, 8, 16, pal.cape); px(ctx, -6, -78, 12, 3, '#7af0ff'); px(ctx, 16, -36, 6, 8, pal.glow); }
    if (key === 'rift') { px(ctx, 32, -56, 8, 8, '#7af0ff'); px(ctx, -8, -86, 16, 3, pal.glow); px(ctx, -6, -80, 12, 3, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -92, 16, 4, pal.accent); px(ctx, -3, -98, 6, 6, pal.glow); px(ctx, 26, -48, 6, 6, '#7af0ff'); }
    if (key === 'gilded') { px(ctx, 26, -46, 6, 6, pal.glow); px(ctx, -4, -80, 8, 3, pal.accent); }
    if (key === 'night') { px(ctx, -20, -46, 6, 12, pal.cape); px(ctx, 14, -32, 6, 6, '#7af0ff'); }
    if (key === 'rift') { px(ctx, 30, -52, 6, 6, pal.glow); px(ctx, -6, -82, 12, 3, pal.accent); }
    if (key === 'mythic') { px(ctx, -6, -102, 12, 3, pal.accent); px(ctx, 24, -44, 6, 6, '#7af0ff'); }
  } else if (model === 'alchemist') {
    if (key === 'gilded') { px(ctx, 26, -56, 8, 6, pal.accent); px(ctx, -6, -100, 12, 3, pal.glow); px(ctx, 24, -50, 6, 6, pal.metal); px(ctx, -8, -44, 16, 3, pal.accent); }
    if (key === 'night') { px(ctx, -26, -48, 8, 16, pal.cape); px(ctx, -6, -78, 12, 3, pal.glow); px(ctx, 16, -36, 6, 8, pal.glow); }
    if (key === 'petal') { px(ctx, 30, -68, 6, 8, pal.glow); px(ctx, -24, -56, 6, 8, pal.accent); px(ctx, -6, -86, 12, 3, pal.glow); }
    if (key === 'mythic') { px(ctx, -8, -108, 16, 4, pal.accent); px(ctx, -3, -114, 6, 6, pal.glow); px(ctx, 26, -58, 6, 6, pal.accent); }
    if (key === 'gilded') { px(ctx, 24, -52, 6, 6, pal.glow); px(ctx, -4, -96, 8, 3, pal.accent); }
    if (key === 'night') { px(ctx, -24, -44, 6, 12, pal.cape); px(ctx, 14, -32, 6, 6, pal.glow); }
    if (key === 'petal') { px(ctx, 28, -64, 6, 6, pal.accent); px(ctx, -22, -52, 6, 6, pal.glow); }
    if (key === 'mythic') { px(ctx, -6, -118, 12, 3, pal.accent); px(ctx, 24, -54, 6, 6, pal.glow); }
  } else if (model === 'king') {
    if (key === 'gilded') { px(ctx, -8, -50, 16, 3, pal.accent); px(ctx, 20, -48, 6, 8, pal.glow); px(ctx, -6, -46, 12, 3, pal.metal); px(ctx, -8, -40, 16, 3, pal.accent); }
    if (key === 'exile') { px(ctx, -30, -52, 8, 18, pal.cape); px(ctx, -6, -88, 12, 3, pal.glow); px(ctx, 16, -40, 6, 8, pal.glow); }
    if (key === 'aurora') { px(ctx, -8, -114, 16, 3, pal.glow); px(ctx, 18, -70, 6, 8, pal.accent); px(ctx, -6, -100, 12, 3, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -120, 16, 4, pal.accent); px(ctx, -3, -126, 6, 6, pal.glow); px(ctx, 18, -48, 6, 6, pal.glow); }
    if (key === 'gilded') { px(ctx, -6, -48, 12, 3, pal.metal); px(ctx, 18, -44, 6, 6, pal.accent); }
    if (key === 'exile') { px(ctx, -28, -48, 6, 14, pal.cape); px(ctx, 14, -36, 6, 6, pal.glow); }
    if (key === 'aurora') { px(ctx, -6, -110, 12, 3, pal.accent); px(ctx, 16, -66, 6, 6, pal.glow); }
    if (key === 'mythic') { px(ctx, -6, -130, 12, 3, pal.accent); px(ctx, 16, -44, 6, 6, pal.glow); }
    if (key === 'gilded') { px(ctx, -8, -42, 16, 3, pal.accent); px(ctx, 16, -40, 6, 6, pal.glow); }
    if (key === 'exile') { px(ctx, -26, -44, 6, 12, pal.cape); px(ctx, 12, -34, 6, 6, pal.glow); }
    if (key === 'aurora') { px(ctx, -4, -106, 8, 3, pal.accent); px(ctx, 14, -62, 6, 6, pal.glow); }
    if (key === 'mythic') { px(ctx, -4, -134, 8, 4, pal.glow); px(ctx, 14, -40, 6, 6, pal.accent); }
  }
  if (model === 'druid' && key !== 'default') { px(ctx, -8, -48, 16, 3, pal.glow); px(ctx, 20, -80, 6, 6, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -8, -36, 16, 3, pal.accent); px(ctx, -4, -108, 8, 4, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -8, -42, 16, 3, pal.glow); px(ctx, 22, -28, 6, 6, pal.accent); }
  if (model === 'mage' && key !== 'default') { px(ctx, -8, -48, 16, 3, '#7ae0ff'); px(ctx, 22, -60, 6, 6, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -16, -44, 6, 8, pal.glow); px(ctx, 46, -68, 6, 6, pal.accent); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -8, -42, 16, 3, '#ffffff'); px(ctx, -4, -112, 8, 4, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -8, -46, 16, 3, pal.glow); px(ctx, 28, -40, 6, 6, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -8, -46, 16, 3, pal.glow); px(ctx, 18, -58, 6, 6, pal.accent); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -8, -42, 16, 3, pal.glow); px(ctx, 40, -38, 6, 6, pal.accent); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -8, -42, 16, 3, pal.glow); px(ctx, 22, -44, 6, 6, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -8, -40, 16, 3, pal.glow); px(ctx, -4, -130, 8, 4, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -8, -42, 16, 3, pal.glow); px(ctx, 34, -60, 6, 6, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -8, -42, 16, 3, '#7af0ff'); px(ctx, -16, -14, 10, 4, '#7af0ff'); px(ctx, 6, -14, 10, 4, '#7af0ff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -8, -42, 16, 3, pal.glow); px(ctx, 24, -56, 6, 6, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -8, -42, 16, 3, pal.glow); px(ctx, -6, -142, 12, 3, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.accent); px(ctx, 22, -70, 4, 6, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -10, -42, 20, 3, pal.glow); px(ctx, -16, -14, 8, 3, pal.metal); px(ctx, 8, -14, 8, 3, pal.metal); }
  if (model === 'monk' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.accent); px(ctx, 18, -22, 4, 4, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -10, -48, 20, 3, pal.glow); px(ctx, 20, -50, 4, 6, '#7ae0ff'); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.glow); px(ctx, 44, -68, 4, 4, pal.accent); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -10, -48, 20, 3, pal.accent); px(ctx, -4, -106, 8, 3, '#ffffff'); }
  if (model === 'venom' && key !== 'default') { px(ctx, -10, -48, 20, 3, pal.accent); px(ctx, 24, -40, 4, 4, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -10, -48, 20, 3, pal.accent); px(ctx, 18, -44, 4, 6, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.accent); px(ctx, 38, -38, 4, 4, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -10, -48, 20, 3, pal.accent); px(ctx, 18, -30, 4, 4, pal.glow); }
  if (model === 'magma' && key !== 'default') { px(ctx, -10, -42, 20, 3, pal.accent); px(ctx, -14, -16, 8, 3, pal.secondary); px(ctx, 6, -16, 8, 3, pal.secondary); }
  if (model === 'bard' && key !== 'default') { px(ctx, -10, -48, 20, 3, pal.accent); px(ctx, 32, -52, 4, 4, pal.glow); }
  if (model === 'void' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.glow); px(ctx, 24, -44, 4, 4, '#7af0ff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.accent); px(ctx, 22, -50, 4, 6, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -10, -48, 20, 3, pal.accent); px(ctx, -4, -136, 8, 3, pal.glow); }
  if (model === 'druid' && key !== 'default') { px(ctx, -12, -16, 6, 3, pal.glow); px(ctx, 6, -16, 6, 3, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -12, -18, 8, 3, pal.accent); px(ctx, 4, -18, 8, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -12, -16, 6, 3, pal.glow); px(ctx, 6, -16, 6, 3, pal.accent); }
  if (model === 'mage' && key !== 'default') { px(ctx, -12, -16, 6, 3, '#7ae0ff'); px(ctx, 6, -16, 6, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -12, -16, 6, 3, '#f4efe4'); px(ctx, 6, -16, 6, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -12, -16, 6, 3, pal.metal); px(ctx, 6, -16, 6, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -12, -14, 6, 3, pal.glow); px(ctx, 6, -14, 6, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -12, -16, 6, 3, pal.metal); px(ctx, 6, -16, 6, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -12, -16, 6, 3, pal.metal); px(ctx, 6, -16, 6, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -12, -14, 6, 3, pal.glow); px(ctx, 6, -14, 6, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -12, -14, 6, 3, pal.glow); px(ctx, 6, -14, 6, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -12, -14, 6, 3, pal.glow); px(ctx, 6, -14, 6, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -14, -8, 8, 3, '#7af0ff'); px(ctx, 6, -8, 8, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -12, -14, 6, 3, pal.glow); px(ctx, 6, -14, 6, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -12, -16, 6, 3, pal.metal); px(ctx, 6, -16, 6, 3, pal.glow); }
  if (model === 'knight' && key === 'gilded') { px(ctx, -8, -48, 16, 3, pal.accent); px(ctx, -36, -30, 4, 10, pal.glow); }
  if (model === 'knight' && key === 'night') { px(ctx, -8, -48, 16, 3, pal.metal); px(ctx, -36, -30, 4, 10, pal.glow); }
  if (model === 'knight' && key === 'banner') { px(ctx, -8, -48, 16, 3, pal.glow); px(ctx, -36, -30, 4, 10, pal.accent); }
  if (model === 'knight' && key === 'triumph') { px(ctx, -8, -48, 16, 3, pal.accent); px(ctx, -36, -30, 4, 10, pal.glow); }
  if (model === 'paladin' && key === 'gilded') { px(ctx, -6, -26, 12, 3, pal.accent); px(ctx, -12, -50, 24, 3, pal.glow); }
  if (model === 'paladin' && key === 'cinder') { px(ctx, -6, -26, 12, 3, pal.glow); px(ctx, -12, -50, 24, 3, pal.metal); }
  if (model === 'paladin' && key === 'dawn') { px(ctx, -6, -26, 12, 3, pal.accent); px(ctx, -12, -50, 24, 3, pal.glow); }
  if (model === 'paladin' && key === 'mythic') { px(ctx, -6, -26, 12, 3, '#fff1c2'); px(ctx, -12, -50, 24, 3, pal.glow); }
  if (model === 'lancer' && key === 'gilded') { px(ctx, -8, -42, 16, 3, pal.accent); px(ctx, -16, -4, 3, 4, pal.glow); }
  if (model === 'lancer' && key === 'night') { px(ctx, -8, -42, 16, 3, pal.secondary); px(ctx, 13, -4, 3, 4, pal.glow); }
  if (model === 'lancer' && key === 'aurora') { px(ctx, -8, -42, 16, 3, pal.glow); px(ctx, -16, -4, 3, 4, pal.accent); }
  if (model === 'lancer' && key === 'mythic') { px(ctx, -8, -42, 16, 3, '#ffffff'); px(ctx, 13, -4, 3, 4, pal.glow); }
  if (model === 'archer' && key === 'gilded') { px(ctx, -16, -64, 32, 3, pal.accent); px(ctx, 18, -38, 4, 4, pal.glow); }
  if (model === 'archer' && key === 'night') { px(ctx, -16, -64, 32, 3, pal.secondary); px(ctx, 18, -38, 4, 4, pal.metal); }
  if (model === 'archer' && key === 'storm') { px(ctx, -16, -64, 32, 3, pal.glow); px(ctx, 18, -38, 4, 4, pal.accent); }
  if (model === 'archer' && key === 'mythic') { px(ctx, -16, -64, 32, 3, pal.accent); px(ctx, 18, -38, 4, 4, pal.glow); }
  if (model === 'rogue' && key === 'gilded') { px(ctx, 10, -42, 6, 4, pal.accent); px(ctx, -14, -6, 12, 2, pal.glow); }
  if (model === 'rogue' && key === 'obsidian') { px(ctx, 10, -42, 6, 4, pal.metal); px(ctx, 2, -6, 12, 2, pal.glow); }
  if (model === 'rogue' && key === 'violet') { px(ctx, 10, -42, 6, 4, pal.accent); px(ctx, -14, -6, 12, 2, pal.glow); }
  if (model === 'rogue' && key === 'mythic') { px(ctx, 10, -42, 6, 4, pal.glow); px(ctx, 2, -6, 12, 2, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -20, -36, 8, 4, pal.glow); px(ctx, 12, -36, 8, 4, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -8, -38, 16, 3, pal.glow); px(ctx, -22, -24, 8, 4, pal.metal); }
  if (model === 'monk' && key !== 'default') { px(ctx, -18, -34, 6, 4, pal.accent); px(ctx, 12, -34, 6, 4, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, 22, -70, 6, 4, pal.glow); px(ctx, -16, -28, 6, 4, '#7ae0ff'); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -18, -58, 8, 4, pal.glow); px(ctx, 10, -58, 8, 4, pal.accent); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -22, -50, 8, 4, pal.glow); px(ctx, 14, -50, 8, 4, pal.accent); }
  if (model === 'venom' && key !== 'default') { px(ctx, -8, -50, 4, 4, pal.glow); px(ctx, 4, -50, 4, 4, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -12, -18, 24, 3, pal.glow); px(ctx, -16, -28, 6, 4, pal.metal); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -14, -62, 28, 3, pal.glow); px(ctx, -8, -60, 6, 3, pal.accent); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -16, -70, 8, 4, pal.accent); px(ctx, 8, -70, 8, 4, pal.glow); }
  if (model === 'magma' && key !== 'default') { px(ctx, -22, -36, 8, 4, pal.glow); px(ctx, 14, -36, 8, 4, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, 28, -42, 4, 6, pal.metal); px(ctx, -16, -36, 6, 4, pal.glow); }
  if (model === 'void' && key !== 'default') { px(ctx, -10, -58, 4, 3, '#7af0ff'); px(ctx, 6, -58, 4, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -18, -28, 6, 4, pal.glow); px(ctx, 12, -28, 6, 4, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -24, -48, 8, 4, pal.metal); px(ctx, -16, -32, 6, 4, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -18, -22, 6, 3, pal.metal); px(ctx, 12, -22, 6, 3, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -16, -20, 6, 3, pal.glow); px(ctx, 10, -20, 6, 3, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -16, -16, 6, 3, pal.glow); px(ctx, 10, -16, 6, 3, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -14, -16, 6, 3, pal.accent); px(ctx, 8, -16, 6, 3, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -14, -16, 6, 3, pal.secondary); px(ctx, 8, -16, 6, 3, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -14, -18, 6, 3, pal.accent); px(ctx, 8, -18, 6, 3, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -16, -16, 8, 3, pal.metal); px(ctx, 8, -16, 8, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -12, -16, 6, 3, pal.accent); px(ctx, 6, -16, 6, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -12, -16, 6, 3, '#7ae0ff'); px(ctx, 6, -16, 6, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -12, -16, 6, 3, '#f4efe4'); px(ctx, 6, -16, 6, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -12, -16, 6, 3, pal.metal); px(ctx, 6, -16, 6, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -12, -14, 6, 3, pal.glow); px(ctx, 6, -14, 6, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -12, -16, 6, 3, pal.metal); px(ctx, 6, -16, 6, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -12, -16, 6, 3, pal.metal); px(ctx, 6, -16, 6, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -12, -14, 6, 3, pal.glow); px(ctx, 6, -14, 6, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -14, -14, 6, 3, pal.glow); px(ctx, 8, -14, 6, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -12, -14, 6, 3, pal.glow); px(ctx, 6, -14, 6, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -12, -8, 6, 3, '#7af0ff'); px(ctx, 6, -8, 6, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -12, -14, 6, 3, pal.glow); px(ctx, 6, -14, 6, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -12, -16, 6, 3, pal.metal); px(ctx, 6, -16, 6, 3, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -16, -20, 6, 3, pal.metal); px(ctx, 10, -20, 6, 3, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -16, -18, 6, 3, pal.glow); px(ctx, 10, -18, 6, 3, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -16, -14, 6, 3, pal.glow); px(ctx, 10, -14, 6, 3, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -14, -14, 6, 3, pal.accent); px(ctx, 8, -14, 6, 3, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -14, -14, 6, 3, pal.secondary); px(ctx, 8, -14, 6, 3, pal.accent); }
  if (model === 'knight' && key === 'gilded') { px(ctx, -10, -44, 20, 2, pal.accent); px(ctx, -34, -28, 4, 8, pal.glow); }
  if (model === 'knight' && key === 'night') { px(ctx, -10, -44, 20, 2, pal.metal); px(ctx, -34, -28, 4, 8, pal.glow); }
  if (model === 'knight' && key === 'banner') { px(ctx, -10, -44, 20, 2, pal.glow); px(ctx, -34, -28, 4, 8, pal.accent); }
  if (model === 'knight' && key === 'triumph') { px(ctx, -10, -44, 20, 2, pal.accent); px(ctx, -34, -28, 4, 8, pal.glow); }
  if (model === 'paladin' && key === 'gilded') { px(ctx, -8, -24, 16, 2, pal.accent); px(ctx, -10, -46, 20, 2, pal.glow); }
  if (model === 'paladin' && key === 'cinder') { px(ctx, -8, -24, 16, 2, pal.glow); px(ctx, -10, -46, 20, 2, pal.metal); }
  if (model === 'paladin' && key === 'dawn') { px(ctx, -8, -24, 16, 2, pal.accent); px(ctx, -10, -46, 20, 2, pal.glow); }
  if (model === 'paladin' && key === 'mythic') { px(ctx, -8, -24, 16, 2, '#fff1c2'); px(ctx, -10, -46, 20, 2, pal.glow); }
  if (model === 'lancer' && key === 'gilded') { px(ctx, -8, -40, 16, 2, pal.accent); px(ctx, -16, -2, 3, 3, pal.glow); }
  if (model === 'lancer' && key === 'night') { px(ctx, -8, -40, 16, 2, pal.secondary); px(ctx, 13, -2, 3, 3, pal.glow); }
  if (model === 'lancer' && key === 'aurora') { px(ctx, -8, -40, 16, 2, pal.glow); px(ctx, -16, -2, 3, 3, pal.accent); }
  if (model === 'lancer' && key === 'mythic') { px(ctx, -8, -40, 16, 2, '#ffffff'); px(ctx, 13, -2, 3, 3, pal.glow); }
  if (model === 'archer' && key === 'gilded') { px(ctx, -14, -62, 28, 2, pal.accent); px(ctx, 16, -36, 4, 3, pal.glow); }
  if (model === 'archer' && key === 'night') { px(ctx, -14, -62, 28, 2, pal.secondary); px(ctx, 16, -36, 4, 3, pal.metal); }
  if (model === 'archer' && key === 'storm') { px(ctx, -14, -62, 28, 2, pal.glow); px(ctx, 16, -36, 4, 3, pal.accent); }
  if (model === 'archer' && key === 'mythic') { px(ctx, -14, -62, 28, 2, pal.accent); px(ctx, 16, -36, 4, 3, pal.glow); }
  if (model === 'rogue' && key === 'gilded') { px(ctx, 8, -40, 6, 3, pal.accent); px(ctx, -12, -4, 10, 2, pal.glow); }
  if (model === 'rogue' && key === 'obsidian') { px(ctx, 8, -40, 6, 3, pal.metal); px(ctx, 2, -4, 10, 2, pal.glow); }
  if (model === 'rogue' && key === 'violet') { px(ctx, 8, -40, 6, 3, pal.accent); px(ctx, -12, -4, 10, 2, pal.glow); }
  if (model === 'rogue' && key === 'mythic') { px(ctx, 8, -40, 6, 3, pal.glow); px(ctx, 2, -4, 10, 2, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -14, -16, 6, 3, pal.accent); px(ctx, 8, -16, 6, 3, pal.glow); }
  if (model === 'druid' && key !== 'default') { px(ctx, -10, -40, 20, 2, pal.glow); px(ctx, 18, -72, 4, 4, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -10, -36, 20, 2, pal.accent); px(ctx, -14, -12, 8, 3, pal.metal); }
  if (model === 'monk' && key !== 'default') { px(ctx, -10, -40, 20, 2, pal.glow); px(ctx, 16, -20, 4, 4, pal.accent); }
  if (model === 'mage' && key !== 'default') { px(ctx, -10, -40, 20, 2, '#7ae0ff'); px(ctx, 18, -48, 4, 4, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -10, -40, 20, 2, pal.glow); px(ctx, 42, -64, 4, 4, pal.accent); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -10, -40, 20, 2, pal.accent); px(ctx, -4, -108, 8, 3, '#ffffff'); }
  if (model === 'venom' && key !== 'default') { px(ctx, -10, -40, 20, 2, pal.glow); px(ctx, 22, -36, 4, 4, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -10, -40, 20, 2, pal.glow); px(ctx, 16, -42, 4, 4, pal.accent); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -10, -40, 20, 2, pal.glow); px(ctx, 36, -34, 4, 4, pal.accent); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -10, -40, 20, 2, pal.glow); px(ctx, 16, -28, 4, 4, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -10, -38, 20, 2, pal.glow); px(ctx, -12, -12, 8, 3, pal.secondary); }
  if (model === 'bard' && key !== 'default') { px(ctx, -10, -40, 20, 2, pal.glow); px(ctx, 30, -50, 4, 4, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -10, -40, 20, 2, '#7af0ff'); px(ctx, 20, -40, 4, 4, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -10, -40, 20, 2, pal.glow); px(ctx, 20, -48, 4, 4, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -10, -40, 20, 2, pal.glow); px(ctx, -4, -138, 8, 3, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -16, -14, 8, 3, pal.metal); px(ctx, 8, -14, 8, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -12, -14, 6, 3, pal.accent); px(ctx, 6, -14, 6, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -12, -14, 6, 3, '#7ae0ff'); px(ctx, 6, -14, 6, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -12, -14, 6, 3, '#f4efe4'); px(ctx, 6, -14, 6, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -12, -14, 6, 3, pal.metal); px(ctx, 6, -14, 6, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -12, -12, 6, 3, pal.glow); px(ctx, 6, -12, 6, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -12, -14, 6, 3, pal.metal); px(ctx, 6, -14, 6, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -12, -14, 6, 3, pal.metal); px(ctx, 6, -14, 6, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -12, -12, 6, 3, pal.glow); px(ctx, 6, -12, 6, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -14, -12, 6, 3, pal.glow); px(ctx, 8, -12, 6, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -12, -12, 6, 3, pal.glow); px(ctx, 6, -12, 6, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -12, -6, 6, 3, '#7af0ff'); px(ctx, 6, -6, 6, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -12, -12, 6, 3, pal.glow); px(ctx, 6, -12, 6, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -12, -14, 6, 3, pal.metal); px(ctx, 6, -14, 6, 3, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -16, -18, 6, 3, pal.metal); px(ctx, 10, -18, 6, 3, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -16, -16, 6, 3, pal.glow); px(ctx, 10, -16, 6, 3, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -16, -12, 6, 3, pal.glow); px(ctx, 10, -12, 6, 3, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -14, -12, 6, 3, pal.accent); px(ctx, 8, -12, 6, 3, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -14, -12, 6, 3, pal.secondary); px(ctx, 8, -12, 6, 3, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -14, -14, 6, 3, pal.accent); px(ctx, 8, -14, 6, 3, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -16, -12, 8, 3, pal.metal); px(ctx, 8, -12, 8, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -12, -12, 6, 3, pal.accent); px(ctx, 6, -12, 6, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -12, -12, 6, 3, '#7ae0ff'); px(ctx, 6, -12, 6, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -12, -12, 6, 3, '#f4efe4'); px(ctx, 6, -12, 6, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -12, -12, 6, 3, pal.metal); px(ctx, 6, -12, 6, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -12, -10, 6, 3, pal.glow); px(ctx, 6, -10, 6, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -12, -12, 6, 3, pal.metal); px(ctx, 6, -12, 6, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -12, -12, 6, 3, pal.metal); px(ctx, 6, -12, 6, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -12, -10, 6, 3, pal.glow); px(ctx, 6, -10, 6, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -14, -10, 6, 3, pal.glow); px(ctx, 8, -10, 6, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -12, -10, 6, 3, pal.glow); px(ctx, 6, -10, 6, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -12, -4, 6, 3, '#7af0ff'); px(ctx, 6, -4, 6, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -12, -10, 6, 3, pal.glow); px(ctx, 6, -10, 6, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -12, -12, 6, 3, pal.metal); px(ctx, 6, -12, 6, 3, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.accent); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -16, -10, 6, 3, pal.glow); px(ctx, 10, -10, 6, 3, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -14, -8, 6, 3, pal.accent); px(ctx, 8, -8, 6, 3, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -14, -8, 6, 3, pal.glow); px(ctx, 8, -8, 6, 3, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -14, -8, 6, 3, pal.glow); px(ctx, 8, -8, 6, 3, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -16, -10, 8, 3, pal.accent); px(ctx, 8, -10, 8, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -14, -8, 6, 3, pal.accent); px(ctx, 8, -8, 6, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -14, -8, 6, 3, '#7ae0ff'); px(ctx, 8, -8, 6, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -14, -8, 6, 3, '#f4efe4'); px(ctx, 8, -8, 6, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -14, -8, 6, 3, pal.metal); px(ctx, 8, -8, 6, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -14, -6, 6, 3, pal.glow); px(ctx, 8, -6, 6, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -14, -8, 6, 3, pal.metal); px(ctx, 8, -8, 6, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -14, -8, 6, 3, pal.metal); px(ctx, 8, -8, 6, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -14, -6, 6, 3, pal.glow); px(ctx, 8, -6, 6, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -14, -6, 6, 3, pal.glow); px(ctx, 8, -6, 6, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -14, -2, 6, 3, '#7af0ff'); px(ctx, 8, -2, 6, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -14, -6, 6, 3, pal.glow); px(ctx, 8, -6, 6, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -14, -8, 6, 3, pal.metal); px(ctx, 8, -8, 6, 3, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -16, -6, 6, 3, pal.accent); px(ctx, 10, -6, 6, 3, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -16, -6, 6, 3, pal.glow); px(ctx, 10, -6, 6, 3, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -14, -6, 6, 3, pal.accent); px(ctx, 8, -6, 6, 3, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -14, -6, 6, 3, pal.glow); px(ctx, 8, -6, 6, 3, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -14, -6, 6, 3, pal.glow); px(ctx, 8, -6, 6, 3, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -16, -8, 8, 3, pal.accent); px(ctx, 8, -8, 8, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -14, -6, 6, 3, pal.accent); px(ctx, 8, -6, 6, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -14, -6, 6, 3, '#7ae0ff'); px(ctx, 8, -6, 6, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -14, -6, 6, 3, '#f4efe4'); px(ctx, 8, -6, 6, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -14, -6, 6, 3, pal.metal); px(ctx, 8, -6, 6, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -14, -4, 6, 3, pal.glow); px(ctx, 8, -4, 6, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -14, -6, 6, 3, pal.metal); px(ctx, 8, -6, 6, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -14, -6, 6, 3, pal.metal); px(ctx, 8, -6, 6, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -14, -4, 6, 3, pal.glow); px(ctx, 8, -4, 6, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -16, -6, 6, 3, pal.glow); px(ctx, 10, -6, 6, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -14, -4, 6, 3, pal.glow); px(ctx, 8, -4, 6, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -14, 0, 6, 3, '#7af0ff'); px(ctx, 8, 0, 6, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -14, -4, 6, 3, pal.glow); px(ctx, 8, -4, 6, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -14, -6, 6, 3, pal.metal); px(ctx, 8, -6, 6, 3, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -10, -30, 20, 3, pal.accent); px(ctx, -28, -42, 6, 8, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -10, -28, 20, 3, pal.glow); px(ctx, 24, -54, 6, 8, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -10, -28, 20, 3, pal.glow); px(ctx, 28, -36, 6, 4, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -10, -28, 20, 3, pal.accent); px(ctx, -36, -44, 6, 6, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -8, -26, 16, 3, pal.accent); px(ctx, 16, -32, 6, 6, pal.glow); }
  if (model === 'druid' && key !== 'default') { px(ctx, -8, -28, 16, 3, pal.glow); px(ctx, 18, -70, 6, 6, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -10, -28, 20, 3, pal.metal); px(ctx, -6, -36, 12, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -8, -28, 16, 3, pal.accent); px(ctx, 16, -28, 6, 8, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -8, -28, 16, 3, '#7ae0ff'); px(ctx, 18, -60, 6, 6, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -8, -28, 16, 3, pal.glow); px(ctx, 40, -62, 6, 6, pal.accent); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -8, -28, 16, 3, pal.metal); px(ctx, -4, -108, 8, 4, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -8, -26, 16, 3, pal.glow); px(ctx, 20, -36, 6, 6, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -8, -28, 16, 3, pal.metal); px(ctx, 16, -44, 6, 6, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -8, -26, 16, 3, pal.metal); px(ctx, 34, -38, 6, 6, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -8, -26, 16, 3, pal.glow); px(ctx, 16, -30, 6, 6, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -10, -28, 20, 3, pal.glow); px(ctx, -4, -128, 8, 4, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -8, -26, 16, 3, pal.glow); px(ctx, 26, -52, 6, 6, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -8, -26, 16, 3, '#7af0ff'); px(ctx, 18, -44, 6, 6, pal.glow); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -8, -26, 16, 3, pal.glow); px(ctx, 18, -52, 6, 6, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -8, -28, 16, 3, pal.metal); px(ctx, -4, -136, 8, 4, pal.glow); }

  if (model === 'knight' && key !== 'default') { px(ctx, -22, -50, 5, 4, pal.metal); px(ctx, 17, -50, 5, 4, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -20, -48, 5, 4, pal.glow); px(ctx, 15, -48, 5, 4, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -18, -46, 5, 4, pal.glow); px(ctx, 13, -46, 5, 4, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -16, -44, 5, 4, pal.accent); px(ctx, 11, -44, 5, 4, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -16, -42, 5, 4, pal.glow); px(ctx, 11, -42, 5, 4, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -16, -44, 5, 4, pal.glow); px(ctx, 11, -44, 5, 4, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -20, -46, 6, 4, pal.metal); px(ctx, 14, -46, 6, 4, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -16, -42, 5, 4, pal.accent); px(ctx, 11, -42, 5, 4, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -16, -44, 5, 4, '#7ae0ff'); px(ctx, 11, -44, 5, 4, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -16, -44, 5, 4, '#f4efe4'); px(ctx, 11, -44, 5, 4, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -16, -44, 5, 4, pal.metal); px(ctx, 11, -44, 5, 4, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -16, -42, 5, 4, pal.glow); px(ctx, 11, -42, 5, 4, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -16, -44, 5, 4, pal.metal); px(ctx, 11, -44, 5, 4, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -16, -42, 5, 4, pal.metal); px(ctx, 11, -42, 5, 4, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -16, -42, 5, 4, pal.glow); px(ctx, 11, -42, 5, 4, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -18, -44, 6, 4, pal.glow); px(ctx, 12, -44, 6, 4, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -16, -42, 5, 4, pal.glow); px(ctx, 11, -42, 5, 4, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -16, -42, 5, 4, '#7af0ff'); px(ctx, 11, -42, 5, 4, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -16, -42, 5, 4, pal.glow); px(ctx, 11, -42, 5, 4, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -16, -44, 5, 4, pal.metal); px(ctx, 11, -44, 5, 4, pal.glow); }

  if (model === 'knight' && key !== 'default') { px(ctx, -16, -10, 6, 3, pal.accent); px(ctx, 10, -10, 6, 3, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -16, -10, 6, 3, pal.glow); px(ctx, 10, -10, 6, 3, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -16, -10, 6, 3, pal.glow); px(ctx, 10, -10, 6, 3, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -14, -10, 6, 3, pal.accent); px(ctx, 8, -10, 6, 3, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -14, -10, 6, 3, pal.glow); px(ctx, 8, -10, 6, 3, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -14, -10, 6, 3, pal.glow); px(ctx, 8, -10, 6, 3, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -16, -10, 8, 3, pal.accent); px(ctx, 8, -10, 8, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -14, -10, 6, 3, pal.accent); px(ctx, 8, -10, 6, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -14, -10, 6, 3, '#7ae0ff'); px(ctx, 8, -10, 6, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -14, -10, 6, 3, '#f4efe4'); px(ctx, 8, -10, 6, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -14, -10, 6, 3, pal.metal); px(ctx, 8, -10, 6, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -14, -8, 6, 3, pal.glow); px(ctx, 8, -8, 6, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -14, -10, 6, 3, pal.metal); px(ctx, 8, -10, 6, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -14, -10, 6, 3, pal.metal); px(ctx, 8, -10, 6, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -14, -8, 6, 3, pal.glow); px(ctx, 8, -8, 6, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -16, -10, 6, 3, pal.glow); px(ctx, 10, -10, 6, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -14, -8, 6, 3, pal.glow); px(ctx, 8, -8, 6, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -14, -2, 6, 3, '#7af0ff'); px(ctx, 8, -2, 6, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -14, -8, 6, 3, pal.glow); px(ctx, 8, -8, 6, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -14, -10, 6, 3, pal.metal); px(ctx, 8, -10, 6, 3, pal.glow); }

  if (model === 'knight' && key !== 'default') { px(ctx, -16, -16, 8, 3, pal.metal); px(ctx, 8, -16, 8, 3, pal.glow); px(ctx, -28, -46, 6, 4, pal.accent); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -16, -18, 8, 3, pal.glow); px(ctx, 8, -18, 8, 3, pal.accent); px(ctx, 24, -48, 6, 3, pal.metal); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -16, -18, 6, 3, pal.glow); px(ctx, 10, -18, 6, 3, pal.accent); px(ctx, 18, -42, 8, 3, pal.metal); }
  if (model === 'archer' && key !== 'default') { px(ctx, -16, -18, 6, 3, pal.accent); px(ctx, 10, -18, 6, 3, pal.glow); px(ctx, -38, -92, 4, 8, pal.accent); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -16, -14, 6, 3, pal.glow); px(ctx, 10, -14, 6, 3, pal.accent); px(ctx, 10, -38, 6, 4, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -16, -10, 6, 3, pal.glow); px(ctx, 10, -10, 6, 3, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -18, -10, 8, 3, pal.metal); px(ctx, 10, -10, 8, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -16, -10, 6, 3, pal.accent); px(ctx, 10, -10, 6, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -16, -10, 6, 3, '#7ae0ff'); px(ctx, 10, -10, 6, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -16, -10, 6, 3, '#f4efe4'); px(ctx, 10, -10, 6, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -16, -10, 6, 3, pal.metal); px(ctx, 10, -10, 6, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -16, -10, 6, 3, pal.glow); px(ctx, 10, -10, 6, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -16, -10, 6, 3, pal.metal); px(ctx, 10, -10, 6, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -16, -10, 6, 3, pal.metal); px(ctx, 10, -10, 6, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -16, -10, 6, 3, pal.glow); px(ctx, 10, -10, 6, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -18, -10, 8, 3, pal.glow); px(ctx, 10, -10, 8, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -16, -10, 6, 3, pal.glow); px(ctx, 10, -10, 6, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -16, -4, 6, 3, '#7af0ff'); px(ctx, 10, -4, 6, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -16, -10, 6, 3, pal.glow); px(ctx, 10, -10, 6, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -16, -10, 6, 3, pal.metal); px(ctx, 10, -10, 6, 3, pal.glow); }

  if (model === 'knight' && key !== 'default') { px(ctx, -18, -22, 8, 3, pal.metal); px(ctx, 10, -22, 8, 3, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -18, -22, 8, 3, pal.glow); px(ctx, 10, -22, 8, 3, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -16, -22, 6, 3, pal.glow); px(ctx, 10, -22, 6, 3, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -16, -22, 6, 3, pal.accent); px(ctx, 10, -22, 6, 3, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -16, -18, 6, 3, pal.glow); px(ctx, 10, -18, 6, 3, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -16, -14, 6, 3, pal.glow); px(ctx, 10, -14, 6, 3, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -18, -14, 8, 3, pal.metal); px(ctx, 10, -14, 8, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -16, -14, 6, 3, pal.accent); px(ctx, 10, -14, 6, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -16, -14, 6, 3, '#7ae0ff'); px(ctx, 10, -14, 6, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -16, -14, 6, 3, '#f4efe4'); px(ctx, 10, -14, 6, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -16, -14, 6, 3, pal.metal); px(ctx, 10, -14, 6, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -16, -14, 6, 3, pal.glow); px(ctx, 10, -14, 6, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -16, -14, 6, 3, pal.metal); px(ctx, 10, -14, 6, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -16, -14, 6, 3, pal.metal); px(ctx, 10, -14, 6, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -16, -14, 6, 3, pal.glow); px(ctx, 10, -14, 6, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -18, -14, 8, 3, pal.glow); px(ctx, 10, -14, 8, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -16, -14, 6, 3, pal.glow); px(ctx, 10, -14, 6, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -16, -8, 6, 3, '#7af0ff'); px(ctx, 10, -8, 6, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -16, -14, 6, 3, pal.glow); px(ctx, 10, -14, 6, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -16, -14, 6, 3, pal.metal); px(ctx, 10, -14, 6, 3, pal.glow); }

  if (model === 'knight' && key !== 'default') { px(ctx, -16, -8, 8, 3, pal.metal); px(ctx, 8, -8, 8, 3, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -16, -8, 8, 3, pal.glow); px(ctx, 8, -8, 8, 3, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.accent); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -18, -8, 8, 3, pal.metal); px(ctx, 10, -8, 8, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.accent); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -16, -8, 6, 3, '#7ae0ff'); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -16, -8, 6, 3, '#f4efe4'); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.metal); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.metal); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.metal); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -18, -8, 8, 3, pal.glow); px(ctx, 10, -8, 8, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -16, -2, 6, 3, '#7af0ff'); px(ctx, 10, -2, 6, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.metal); px(ctx, 10, -8, 6, 3, pal.glow); }

  if (model === 'knight' && key !== 'default') { px(ctx, -22, -36, 6, 3, pal.metal); px(ctx, 16, -36, 6, 3, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -22, -36, 6, 3, pal.glow); px(ctx, 16, -36, 6, 3, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -20, -36, 6, 3, pal.glow); px(ctx, 14, -36, 6, 3, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -20, -36, 6, 3, pal.accent); px(ctx, 14, -36, 6, 3, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -20, -34, 6, 3, pal.glow); px(ctx, 14, -34, 6, 3, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -20, -34, 6, 3, pal.glow); px(ctx, 14, -34, 6, 3, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -22, -34, 8, 3, pal.metal); px(ctx, 14, -34, 8, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -20, -34, 6, 3, pal.accent); px(ctx, 14, -34, 6, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -20, -34, 6, 3, '#7ae0ff'); px(ctx, 14, -34, 6, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -20, -34, 6, 3, '#f4efe4'); px(ctx, 14, -34, 6, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -20, -34, 6, 3, pal.metal); px(ctx, 14, -34, 6, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -20, -34, 6, 3, pal.glow); px(ctx, 14, -34, 6, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -20, -34, 6, 3, pal.metal); px(ctx, 14, -34, 6, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -20, -34, 6, 3, pal.metal); px(ctx, 14, -34, 6, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -20, -34, 6, 3, pal.glow); px(ctx, 14, -34, 6, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -22, -34, 8, 3, pal.glow); px(ctx, 14, -34, 8, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -20, -34, 6, 3, pal.glow); px(ctx, 14, -34, 6, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -20, -10, 6, 3, '#7af0ff'); px(ctx, 14, -10, 6, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -20, -34, 6, 3, pal.glow); px(ctx, 14, -34, 6, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -20, -34, 6, 3, pal.metal); px(ctx, 14, -34, 6, 3, pal.glow); }

  if (model === 'knight' && key !== 'default') { px(ctx, -10, -50, 20, 3, pal.accent); px(ctx, -6, -48, 12, 2, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -10, -50, 20, 3, pal.glow); px(ctx, -6, -48, 12, 2, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -10, -50, 20, 3, pal.glow); px(ctx, -6, -48, 12, 2, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -10, -50, 20, 3, pal.accent); px(ctx, -6, -48, 12, 2, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -10, -48, 20, 3, pal.glow); px(ctx, -6, -46, 12, 2, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -10, -48, 20, 3, pal.glow); px(ctx, -6, -46, 12, 2, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -12, -48, 24, 3, pal.metal); px(ctx, -6, -46, 12, 2, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -10, -48, 20, 3, pal.accent); px(ctx, -6, -46, 12, 2, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -10, -48, 20, 3, '#7ae0ff'); px(ctx, -6, -46, 12, 2, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -10, -48, 20, 3, '#f4efe4'); px(ctx, -6, -46, 12, 2, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -10, -48, 20, 3, pal.metal); px(ctx, -6, -46, 12, 2, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -10, -48, 20, 3, pal.glow); px(ctx, -6, -46, 12, 2, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -10, -48, 20, 3, pal.metal); px(ctx, -6, -46, 12, 2, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -10, -48, 20, 3, pal.metal); px(ctx, -6, -46, 12, 2, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -10, -48, 20, 3, pal.glow); px(ctx, -6, -46, 12, 2, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -12, -48, 24, 3, pal.glow); px(ctx, -6, -46, 12, 2, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -10, -48, 20, 3, pal.glow); px(ctx, -6, -46, 12, 2, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -10, -48, 20, 3, '#7af0ff'); px(ctx, -6, -46, 12, 2, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -10, -48, 20, 3, pal.glow); px(ctx, -6, -46, 12, 2, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -10, -50, 20, 3, pal.metal); px(ctx, -6, -48, 12, 2, pal.glow); }

  if (model === 'knight' && key !== 'default') { px(ctx, -24, -42, 6, 3, pal.metal); px(ctx, 18, -42, 6, 3, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -24, -42, 6, 3, pal.glow); px(ctx, 18, -42, 6, 3, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -22, -42, 6, 3, pal.glow); px(ctx, 16, -42, 6, 3, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -22, -42, 6, 3, pal.accent); px(ctx, 16, -42, 6, 3, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -22, -40, 6, 3, pal.glow); px(ctx, 16, -40, 6, 3, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -22, -40, 6, 3, pal.glow); px(ctx, 16, -40, 6, 3, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -24, -40, 8, 3, pal.metal); px(ctx, 16, -40, 8, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -22, -40, 6, 3, pal.accent); px(ctx, 16, -40, 6, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -22, -40, 6, 3, '#7ae0ff'); px(ctx, 16, -40, 6, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -22, -40, 6, 3, '#f4efe4'); px(ctx, 16, -40, 6, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -22, -40, 6, 3, pal.metal); px(ctx, 16, -40, 6, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -22, -40, 6, 3, pal.glow); px(ctx, 16, -40, 6, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -22, -40, 6, 3, pal.metal); px(ctx, 16, -40, 6, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -22, -40, 6, 3, pal.metal); px(ctx, 16, -40, 6, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -22, -40, 6, 3, pal.glow); px(ctx, 16, -40, 6, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -24, -40, 8, 3, pal.glow); px(ctx, 16, -40, 8, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -22, -40, 6, 3, pal.glow); px(ctx, 16, -40, 6, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -22, -16, 6, 3, '#7af0ff'); px(ctx, 16, -16, 6, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -22, -40, 6, 3, pal.glow); px(ctx, 16, -40, 6, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -22, -42, 6, 3, pal.metal); px(ctx, 16, -42, 6, 3, pal.glow); }

  if (model === 'knight' && key !== 'default') { px(ctx, -16, -28, 6, 3, pal.metal); px(ctx, 10, -28, 6, 3, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -16, -28, 6, 3, pal.glow); px(ctx, 10, -28, 6, 3, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -16, -28, 6, 3, pal.glow); px(ctx, 10, -28, 6, 3, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -16, -28, 6, 3, pal.accent); px(ctx, 10, -28, 6, 3, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -16, -28, 6, 3, pal.glow); px(ctx, 10, -28, 6, 3, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -16, -28, 6, 3, pal.glow); px(ctx, 10, -28, 6, 3, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -18, -28, 8, 3, pal.metal); px(ctx, 10, -28, 8, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -16, -28, 6, 3, pal.accent); px(ctx, 10, -28, 6, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -16, -28, 6, 3, '#7ae0ff'); px(ctx, 10, -28, 6, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -16, -28, 6, 3, '#f4efe4'); px(ctx, 10, -28, 6, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -16, -28, 6, 3, pal.metal); px(ctx, 10, -28, 6, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -16, -28, 6, 3, pal.glow); px(ctx, 10, -28, 6, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -16, -28, 6, 3, pal.metal); px(ctx, 10, -28, 6, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -16, -28, 6, 3, pal.metal); px(ctx, 10, -28, 6, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -16, -28, 6, 3, pal.glow); px(ctx, 10, -28, 6, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -18, -28, 8, 3, pal.glow); px(ctx, 10, -28, 8, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -16, -28, 6, 3, pal.glow); px(ctx, 10, -28, 6, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -16, -20, 6, 3, '#7af0ff'); px(ctx, 10, -20, 6, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -16, -28, 6, 3, pal.glow); px(ctx, 10, -28, 6, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -16, -28, 6, 3, pal.metal); px(ctx, 10, -28, 6, 3, pal.glow); }

  if (model === 'knight' && key !== 'default') { px(ctx, -16, -18, 6, 3, pal.metal); px(ctx, 10, -18, 6, 3, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -16, -18, 6, 3, pal.glow); px(ctx, 10, -18, 6, 3, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -16, -18, 6, 3, pal.glow); px(ctx, 10, -18, 6, 3, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -16, -18, 6, 3, pal.accent); px(ctx, 10, -18, 6, 3, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -16, -18, 6, 3, pal.glow); px(ctx, 10, -18, 6, 3, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -16, -18, 6, 3, pal.glow); px(ctx, 10, -18, 6, 3, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -18, -18, 8, 3, pal.metal); px(ctx, 10, -18, 8, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -16, -18, 6, 3, pal.accent); px(ctx, 10, -18, 6, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -16, -18, 6, 3, '#7ae0ff'); px(ctx, 10, -18, 6, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -16, -18, 6, 3, '#f4efe4'); px(ctx, 10, -18, 6, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -16, -18, 6, 3, pal.metal); px(ctx, 10, -18, 6, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -16, -18, 6, 3, pal.glow); px(ctx, 10, -18, 6, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -16, -18, 6, 3, pal.metal); px(ctx, 10, -18, 6, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -16, -18, 6, 3, pal.metal); px(ctx, 10, -18, 6, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -16, -18, 6, 3, pal.glow); px(ctx, 10, -18, 6, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -18, -18, 8, 3, pal.glow); px(ctx, 10, -18, 8, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -16, -18, 6, 3, pal.glow); px(ctx, 10, -18, 6, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -16, -14, 6, 3, '#7af0ff'); px(ctx, 10, -14, 6, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -16, -18, 6, 3, pal.glow); px(ctx, 10, -18, 6, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -16, -18, 6, 3, pal.metal); px(ctx, 10, -18, 6, 3, pal.glow); }

  if (model === 'knight' && key !== 'default') { px(ctx, -16, -22, 6, 3, pal.metal); px(ctx, 10, -22, 6, 3, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -16, -22, 6, 3, pal.glow); px(ctx, 10, -22, 6, 3, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -16, -22, 6, 3, pal.glow); px(ctx, 10, -22, 6, 3, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -16, -22, 6, 3, pal.accent); px(ctx, 10, -22, 6, 3, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -16, -22, 6, 3, pal.glow); px(ctx, 10, -22, 6, 3, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -16, -22, 6, 3, pal.glow); px(ctx, 10, -22, 6, 3, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -18, -22, 8, 3, pal.metal); px(ctx, 10, -22, 8, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -16, -22, 6, 3, pal.accent); px(ctx, 10, -22, 6, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -16, -22, 6, 3, '#7ae0ff'); px(ctx, 10, -22, 6, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -16, -22, 6, 3, '#f4efe4'); px(ctx, 10, -22, 6, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -16, -22, 6, 3, pal.metal); px(ctx, 10, -22, 6, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -16, -22, 6, 3, pal.glow); px(ctx, 10, -22, 6, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -16, -22, 6, 3, pal.metal); px(ctx, 10, -22, 6, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -16, -22, 6, 3, pal.metal); px(ctx, 10, -22, 6, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -16, -22, 6, 3, pal.glow); px(ctx, 10, -22, 6, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -18, -22, 8, 3, pal.glow); px(ctx, 10, -22, 8, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -16, -22, 6, 3, pal.glow); px(ctx, 10, -22, 6, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -16, -16, 6, 3, '#7af0ff'); px(ctx, 10, -16, 6, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -16, -22, 6, 3, pal.glow); px(ctx, 10, -22, 6, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -16, -22, 6, 3, pal.metal); px(ctx, 10, -22, 6, 3, pal.glow); }

  if (model === 'knight' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.metal); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.accent); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -18, -8, 8, 3, pal.metal); px(ctx, 10, -8, 8, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.accent); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -16, -8, 6, 3, '#7ae0ff'); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -16, -8, 6, 3, '#f4efe4'); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.metal); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.metal); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.metal); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -18, -8, 8, 3, pal.glow); px(ctx, 10, -8, 8, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -16, -12, 6, 3, '#7af0ff'); px(ctx, 10, -12, 6, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.metal); px(ctx, 10, -8, 6, 3, pal.glow); }

  if (model === 'knight' && key !== 'default') { px(ctx, -12, -4, 6, 3, pal.metal); px(ctx, 8, -4, 6, 3, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -12, -4, 6, 3, pal.glow); px(ctx, 8, -4, 6, 3, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -12, -4, 6, 3, pal.glow); px(ctx, 8, -4, 6, 3, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -12, -4, 6, 3, pal.accent); px(ctx, 8, -4, 6, 3, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -12, -4, 6, 3, pal.glow); px(ctx, 8, -4, 6, 3, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -12, -4, 6, 3, pal.glow); px(ctx, 8, -4, 6, 3, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -14, -4, 8, 3, pal.metal); px(ctx, 8, -4, 8, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -12, -4, 6, 3, pal.accent); px(ctx, 8, -4, 6, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -12, -4, 6, 3, '#7ae0ff'); px(ctx, 8, -4, 6, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -12, -4, 6, 3, '#f4efe4'); px(ctx, 8, -4, 6, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -12, -4, 6, 3, pal.metal); px(ctx, 8, -4, 6, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -12, -4, 6, 3, pal.glow); px(ctx, 8, -4, 6, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -12, -4, 6, 3, pal.metal); px(ctx, 8, -4, 6, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -12, -4, 6, 3, pal.metal); px(ctx, 8, -4, 6, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -12, -4, 6, 3, pal.glow); px(ctx, 8, -4, 6, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -14, -4, 8, 3, pal.glow); px(ctx, 8, -4, 8, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -12, -4, 6, 3, pal.glow); px(ctx, 8, -4, 6, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -12, -8, 6, 3, '#7af0ff'); px(ctx, 8, -8, 6, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -12, -4, 6, 3, pal.glow); px(ctx, 8, -4, 6, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -12, -4, 6, 3, pal.metal); px(ctx, 8, -4, 6, 3, pal.glow); }

  if (model === 'knight' && key !== 'default') { px(ctx, -10, -2, 5, 2, pal.metal); px(ctx, 7, -2, 5, 2, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -10, -2, 5, 2, pal.glow); px(ctx, 7, -2, 5, 2, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -10, -2, 5, 2, pal.glow); px(ctx, 7, -2, 5, 2, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -10, -2, 5, 2, pal.accent); px(ctx, 7, -2, 5, 2, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -10, -2, 5, 2, pal.glow); px(ctx, 7, -2, 5, 2, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -10, -2, 5, 2, pal.glow); px(ctx, 7, -2, 5, 2, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -12, -2, 7, 2, pal.metal); px(ctx, 7, -2, 7, 2, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -10, -2, 5, 2, pal.accent); px(ctx, 7, -2, 5, 2, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -10, -2, 5, 2, '#7ae0ff'); px(ctx, 7, -2, 5, 2, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -10, -2, 5, 2, '#f4efe4'); px(ctx, 7, -2, 5, 2, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -10, -2, 5, 2, pal.metal); px(ctx, 7, -2, 5, 2, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -10, -2, 5, 2, pal.glow); px(ctx, 7, -2, 5, 2, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -10, -2, 5, 2, pal.metal); px(ctx, 7, -2, 5, 2, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -10, -2, 5, 2, pal.metal); px(ctx, 7, -2, 5, 2, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -10, -2, 5, 2, pal.glow); px(ctx, 7, -2, 5, 2, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -12, -2, 7, 2, pal.glow); px(ctx, 7, -2, 7, 2, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -10, -2, 5, 2, pal.glow); px(ctx, 7, -2, 5, 2, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -10, -6, 5, 2, '#7af0ff'); px(ctx, 7, -6, 5, 2, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -10, -2, 5, 2, pal.glow); px(ctx, 7, -2, 5, 2, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -10, -2, 5, 2, pal.metal); px(ctx, 7, -2, 5, 2, pal.glow); }

  if (model === 'knight' && key !== 'default') { px(ctx, -8, 0, 4, 2, pal.metal); px(ctx, 6, 0, 4, 2, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -8, 0, 4, 2, pal.glow); px(ctx, 6, 0, 4, 2, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -8, 0, 4, 2, pal.glow); px(ctx, 6, 0, 4, 2, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -8, 0, 4, 2, pal.accent); px(ctx, 6, 0, 4, 2, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -8, 0, 4, 2, pal.glow); px(ctx, 6, 0, 4, 2, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -8, 0, 4, 2, pal.glow); px(ctx, 6, 0, 4, 2, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -10, 0, 6, 2, pal.metal); px(ctx, 6, 0, 6, 2, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -8, 0, 4, 2, pal.accent); px(ctx, 6, 0, 4, 2, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -8, 0, 4, 2, '#7ae0ff'); px(ctx, 6, 0, 4, 2, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -8, 0, 4, 2, '#f4efe4'); px(ctx, 6, 0, 4, 2, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -8, 0, 4, 2, pal.metal); px(ctx, 6, 0, 4, 2, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -8, 0, 4, 2, pal.glow); px(ctx, 6, 0, 4, 2, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -8, 0, 4, 2, pal.metal); px(ctx, 6, 0, 4, 2, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -8, 0, 4, 2, pal.metal); px(ctx, 6, 0, 4, 2, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -8, 0, 4, 2, pal.glow); px(ctx, 6, 0, 4, 2, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -10, 0, 6, 2, pal.glow); px(ctx, 6, 0, 6, 2, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -8, 0, 4, 2, pal.glow); px(ctx, 6, 0, 4, 2, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -8, -4, 4, 2, '#7af0ff'); px(ctx, 6, -4, 4, 2, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -8, 0, 4, 2, pal.glow); px(ctx, 6, 0, 4, 2, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -8, 0, 4, 2, pal.metal); px(ctx, 6, 0, 4, 2, pal.glow); }

  if (model === 'knight' && key !== 'default') { px(ctx, -18, -6, 5, 2, pal.metal); px(ctx, 13, -6, 5, 2, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -18, -6, 5, 2, pal.glow); px(ctx, 13, -6, 5, 2, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -18, -6, 5, 2, pal.glow); px(ctx, 13, -6, 5, 2, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -16, -6, 5, 2, pal.accent); px(ctx, 11, -6, 5, 2, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -16, -6, 5, 2, pal.glow); px(ctx, 11, -6, 5, 2, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -16, -6, 5, 2, pal.glow); px(ctx, 11, -6, 5, 2, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -20, -6, 7, 2, pal.metal); px(ctx, 13, -6, 7, 2, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -16, -6, 5, 2, pal.accent); px(ctx, 11, -6, 5, 2, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -16, -6, 5, 2, '#7ae0ff'); px(ctx, 11, -6, 5, 2, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -16, -6, 5, 2, '#f4efe4'); px(ctx, 11, -6, 5, 2, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -16, -6, 5, 2, pal.metal); px(ctx, 11, -6, 5, 2, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -16, -6, 5, 2, pal.glow); px(ctx, 11, -6, 5, 2, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -16, -6, 5, 2, pal.metal); px(ctx, 11, -6, 5, 2, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -16, -6, 5, 2, pal.metal); px(ctx, 11, -6, 5, 2, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -16, -6, 5, 2, pal.glow); px(ctx, 11, -6, 5, 2, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -20, -6, 7, 2, pal.glow); px(ctx, 13, -6, 7, 2, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -16, -6, 5, 2, pal.glow); px(ctx, 11, -6, 5, 2, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -16, -8, 5, 2, '#7af0ff'); px(ctx, 11, -8, 5, 2, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -16, -6, 5, 2, pal.glow); px(ctx, 11, -6, 5, 2, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -16, -6, 5, 2, pal.metal); px(ctx, 11, -6, 5, 2, pal.glow); }

  if (model === 'knight' && key !== 'default') { px(ctx, -14, -24, 6, 3, pal.metal); px(ctx, 8, -24, 6, 3, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -14, -24, 6, 3, pal.glow); px(ctx, 8, -24, 6, 3, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -14, -24, 6, 3, pal.glow); px(ctx, 8, -24, 6, 3, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -14, -24, 6, 3, pal.accent); px(ctx, 8, -24, 6, 3, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -14, -24, 6, 3, pal.glow); px(ctx, 8, -24, 6, 3, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -14, -24, 6, 3, pal.glow); px(ctx, 8, -24, 6, 3, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -16, -24, 8, 3, pal.metal); px(ctx, 8, -24, 8, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -14, -24, 6, 3, pal.accent); px(ctx, 8, -24, 6, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -14, -24, 6, 3, '#7ae0ff'); px(ctx, 8, -24, 6, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -14, -24, 6, 3, '#f4efe4'); px(ctx, 8, -24, 6, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -14, -24, 6, 3, pal.metal); px(ctx, 8, -24, 6, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -14, -24, 6, 3, pal.glow); px(ctx, 8, -24, 6, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -14, -24, 6, 3, pal.metal); px(ctx, 8, -24, 6, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -14, -24, 6, 3, pal.metal); px(ctx, 8, -24, 6, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -14, -24, 6, 3, pal.glow); px(ctx, 8, -24, 6, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -16, -24, 8, 3, pal.glow); px(ctx, 8, -24, 8, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -14, -24, 6, 3, pal.glow); px(ctx, 8, -24, 6, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -14, -18, 6, 3, '#7af0ff'); px(ctx, 8, -18, 6, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -14, -24, 6, 3, pal.glow); px(ctx, 8, -24, 6, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -14, -24, 6, 3, pal.metal); px(ctx, 8, -24, 6, 3, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -16, -28, 7, 3, pal.metal); px(ctx, 9, -28, 7, 3, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -16, -28, 7, 3, pal.glow); px(ctx, 9, -28, 7, 3, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -16, -28, 7, 3, pal.glow); px(ctx, 9, -28, 7, 3, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -16, -28, 7, 3, pal.accent); px(ctx, 9, -28, 7, 3, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -16, -28, 7, 3, pal.glow); px(ctx, 9, -28, 7, 3, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -16, -28, 7, 3, pal.glow); px(ctx, 9, -28, 7, 3, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -18, -28, 9, 3, pal.metal); px(ctx, 9, -28, 9, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -16, -28, 7, 3, pal.accent); px(ctx, 9, -28, 7, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -16, -28, 7, 3, '#7ae0ff'); px(ctx, 9, -28, 7, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -16, -28, 7, 3, '#f4efe4'); px(ctx, 9, -28, 7, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -16, -28, 7, 3, pal.metal); px(ctx, 9, -28, 7, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -16, -28, 7, 3, pal.glow); px(ctx, 9, -28, 7, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -16, -28, 7, 3, pal.metal); px(ctx, 9, -28, 7, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -16, -28, 7, 3, pal.metal); px(ctx, 9, -28, 7, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -16, -28, 7, 3, pal.glow); px(ctx, 9, -28, 7, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -18, -28, 9, 3, pal.glow); px(ctx, 9, -28, 9, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -16, -28, 7, 3, pal.glow); px(ctx, 9, -28, 7, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -16, -22, 7, 3, '#7af0ff'); px(ctx, 9, -22, 7, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -16, -28, 7, 3, pal.glow); px(ctx, 9, -28, 7, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -16, -28, 7, 3, pal.metal); px(ctx, 9, -28, 7, 3, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -10, -32, 5, 3, pal.metal); px(ctx, 6, -32, 5, 3, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -10, -32, 5, 3, pal.glow); px(ctx, 6, -32, 5, 3, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -10, -32, 5, 3, pal.glow); px(ctx, 6, -32, 5, 3, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -10, -32, 5, 3, pal.accent); px(ctx, 6, -32, 5, 3, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -10, -32, 5, 3, pal.glow); px(ctx, 6, -32, 5, 3, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -10, -32, 5, 3, pal.glow); px(ctx, 6, -32, 5, 3, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -12, -32, 7, 3, pal.metal); px(ctx, 6, -32, 7, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -10, -32, 5, 3, pal.accent); px(ctx, 6, -32, 5, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -10, -32, 5, 3, '#7ae0ff'); px(ctx, 6, -32, 5, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -10, -32, 5, 3, '#f4efe4'); px(ctx, 6, -32, 5, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -10, -32, 5, 3, pal.metal); px(ctx, 6, -32, 5, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -10, -32, 5, 3, pal.glow); px(ctx, 6, -32, 5, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -10, -32, 5, 3, pal.metal); px(ctx, 6, -32, 5, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -10, -32, 5, 3, pal.metal); px(ctx, 6, -32, 5, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -10, -32, 5, 3, pal.glow); px(ctx, 6, -32, 5, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -12, -32, 7, 3, pal.glow); px(ctx, 6, -32, 7, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -10, -32, 5, 3, pal.glow); px(ctx, 6, -32, 5, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -10, -26, 5, 3, '#7af0ff'); px(ctx, 6, -26, 5, 3, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -10, -32, 5, 3, pal.glow); px(ctx, 6, -32, 5, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -10, -32, 5, 3, pal.metal); px(ctx, 6, -32, 5, 3, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -10, -34, 20, 3, pal.accent); px(ctx, -4, -33, 8, 2, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -10, -34, 20, 3, pal.glow); px(ctx, -4, -33, 8, 2, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -10, -34, 20, 3, pal.glow); px(ctx, -4, -33, 8, 2, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -10, -34, 20, 3, pal.accent); px(ctx, -4, -33, 8, 2, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -10, -34, 20, 3, pal.glow); px(ctx, -4, -33, 8, 2, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -10, -34, 20, 3, pal.glow); px(ctx, -4, -33, 8, 2, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -12, -34, 24, 3, pal.metal); px(ctx, -6, -33, 12, 2, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -10, -34, 20, 3, pal.accent); px(ctx, -4, -33, 8, 2, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -10, -34, 20, 3, '#7ae0ff'); px(ctx, -4, -33, 8, 2, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -10, -34, 20, 3, '#f4efe4'); px(ctx, -4, -33, 8, 2, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -10, -34, 20, 3, pal.metal); px(ctx, -4, -33, 8, 2, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -10, -34, 20, 3, pal.glow); px(ctx, -4, -33, 8, 2, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -10, -34, 20, 3, pal.metal); px(ctx, -4, -33, 8, 2, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -10, -34, 20, 3, pal.metal); px(ctx, -4, -33, 8, 2, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -10, -34, 20, 3, pal.glow); px(ctx, -4, -33, 8, 2, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -12, -34, 24, 3, pal.glow); px(ctx, -6, -33, 12, 2, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -10, -34, 20, 3, pal.glow); px(ctx, -4, -33, 8, 2, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -10, -30, 20, 3, '#7af0ff'); px(ctx, -4, -29, 8, 2, '#ffffff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -10, -34, 20, 3, pal.glow); px(ctx, -4, -33, 8, 2, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -10, -34, 20, 3, pal.metal); px(ctx, -4, -33, 8, 2, pal.glow); }

  if (model === 'knight' && key !== 'default') { px(ctx, -10, -44, 20, 4, pal.metal); px(ctx, -4, -42, 8, 2, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -10, -46, 20, 4, pal.metal); px(ctx, -4, -44, 8, 2, pal.glow); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -10, -44, 20, 4, pal.glow); px(ctx, -4, -42, 8, 2, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -10, -44, 20, 4, pal.metal); px(ctx, -4, -42, 8, 2, pal.accent); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -10, -42, 20, 4, pal.primary); px(ctx, -4, -40, 8, 2, pal.glow); }
  if (model === 'druid' && key !== 'default') { px(ctx, -10, -42, 20, 4, pal.primary); px(ctx, -4, -40, 8, 2, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -12, -44, 24, 4, pal.metal); px(ctx, -4, -42, 8, 2, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -10, -42, 20, 4, pal.primary); px(ctx, -4, -40, 8, 2, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -10, -42, 20, 4, pal.primary); px(ctx, -4, -40, 8, 2, '#7ae0ff'); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -10, -42, 20, 4, pal.secondary); px(ctx, -4, -40, 8, 2, '#c9f0a8'); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -10, -42, 20, 4, pal.metal); px(ctx, -4, -40, 8, 2, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -10, -42, 20, 4, pal.primary); px(ctx, -4, -40, 8, 2, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -10, -42, 20, 4, pal.primary); px(ctx, -4, -40, 8, 2, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -10, -42, 20, 4, pal.primary); px(ctx, -4, -40, 8, 2, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -10, -42, 20, 4, pal.primary); px(ctx, -4, -40, 8, 2, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -12, -44, 24, 4, pal.secondary); px(ctx, -4, -42, 8, 2, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -10, -42, 20, 4, pal.primary); px(ctx, -4, -40, 8, 2, pal.glow); }
  if (model === 'void' && key !== 'default') { px(ctx, -10, -38, 20, 4, pal.primary); px(ctx, -4, -36, 8, 2, '#7af0ff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -10, -42, 20, 4, pal.primary); px(ctx, -4, -40, 8, 2, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -10, -42, 20, 4, pal.primary); px(ctx, -4, -40, 8, 2, pal.glow); }

  if (model === 'knight' && key !== 'default') { px(ctx, -20, -48, 8, 6, pal.metal); px(ctx, 12, -48, 8, 6, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -20, -50, 8, 6, pal.metal); px(ctx, 12, -50, 8, 6, pal.glow); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -20, -48, 8, 6, pal.glow); px(ctx, 12, -48, 8, 6, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -20, -48, 8, 6, pal.metal); px(ctx, 12, -48, 8, 6, pal.accent); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -20, -46, 8, 6, pal.primary); px(ctx, 12, -46, 8, 6, pal.glow); }
  if (model === 'druid' && key !== 'default') { px(ctx, -20, -46, 8, 6, pal.primary); px(ctx, 12, -46, 8, 6, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -22, -48, 10, 6, pal.metal); px(ctx, 12, -48, 10, 6, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -20, -46, 8, 6, pal.primary); px(ctx, 12, -46, 8, 6, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -20, -46, 8, 6, pal.primary); px(ctx, 12, -46, 8, 6, '#7ae0ff'); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -20, -46, 8, 6, pal.secondary); px(ctx, 12, -46, 8, 6, '#c9f0a8'); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -20, -46, 8, 6, pal.metal); px(ctx, 12, -46, 8, 6, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -20, -46, 8, 6, pal.primary); px(ctx, 12, -46, 8, 6, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -20, -46, 8, 6, pal.primary); px(ctx, 12, -46, 8, 6, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -20, -46, 8, 6, pal.primary); px(ctx, 12, -46, 8, 6, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -20, -46, 8, 6, pal.primary); px(ctx, 12, -46, 8, 6, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -22, -48, 10, 6, pal.secondary); px(ctx, 12, -48, 10, 6, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -20, -46, 8, 6, pal.primary); px(ctx, 12, -46, 8, 6, pal.glow); }
  if (model === 'void' && key !== 'default') { px(ctx, -20, -42, 8, 6, pal.primary); px(ctx, 12, -42, 8, 6, '#7af0ff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -20, -46, 8, 6, pal.primary); px(ctx, 12, -46, 8, 6, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -20, -46, 8, 6, pal.primary); px(ctx, 12, -46, 8, 6, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -22, -32, 8, 6, pal.metal); px(ctx, 14, -32, 8, 6, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -22, -32, 8, 6, pal.metal); px(ctx, 14, -32, 8, 6, pal.glow); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -22, -32, 8, 6, pal.glow); px(ctx, 14, -32, 8, 6, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -22, -32, 8, 6, pal.metal); px(ctx, 14, -32, 8, 6, pal.accent); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -22, -32, 8, 6, pal.primary); px(ctx, 14, -32, 8, 6, pal.glow); }
  if (model === 'druid' && key !== 'default') { px(ctx, -22, -32, 8, 6, pal.primary); px(ctx, 14, -32, 8, 6, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -22, -32, 8, 6, pal.metal); px(ctx, 14, -32, 8, 6, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -22, -32, 8, 6, pal.primary); px(ctx, 14, -32, 8, 6, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -22, -32, 8, 6, pal.primary); px(ctx, 14, -32, 8, 6, '#7ae0ff'); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -22, -32, 8, 6, pal.secondary); px(ctx, 14, -32, 8, 6, '#c9f0a8'); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -22, -32, 8, 6, pal.metal); px(ctx, 14, -32, 8, 6, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -22, -32, 8, 6, pal.primary); px(ctx, 14, -32, 8, 6, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -22, -32, 8, 6, pal.primary); px(ctx, 14, -32, 8, 6, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -22, -32, 8, 6, pal.primary); px(ctx, 14, -32, 8, 6, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -22, -32, 8, 6, pal.primary); px(ctx, 14, -32, 8, 6, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -22, -32, 8, 6, pal.secondary); px(ctx, 14, -32, 8, 6, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -22, -32, 8, 6, pal.primary); px(ctx, 14, -32, 8, 6, pal.glow); }
  if (model === 'void' && key !== 'default') { px(ctx, -22, -28, 8, 6, pal.primary); px(ctx, 14, -28, 8, 6, '#7af0ff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -22, -32, 8, 6, pal.primary); px(ctx, 14, -32, 8, 6, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -22, -32, 8, 6, pal.primary); px(ctx, 14, -32, 8, 6, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -24, -38, 10, 6, pal.metal); px(ctx, 14, -38, 10, 6, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -24, -38, 10, 6, pal.metal); px(ctx, 14, -38, 10, 6, pal.glow); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -24, -38, 10, 6, pal.glow); px(ctx, 14, -38, 10, 6, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -24, -38, 10, 6, pal.metal); px(ctx, 14, -38, 10, 6, pal.accent); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -24, -38, 10, 6, pal.primary); px(ctx, 14, -38, 10, 6, pal.glow); }
  if (model === 'druid' && key !== 'default') { px(ctx, -24, -38, 10, 6, pal.primary); px(ctx, 14, -38, 10, 6, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -26, -38, 12, 6, pal.metal); px(ctx, 14, -38, 12, 6, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -24, -38, 10, 6, pal.primary); px(ctx, 14, -38, 10, 6, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -24, -38, 10, 6, pal.primary); px(ctx, 14, -38, 10, 6, '#7ae0ff'); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -24, -38, 10, 6, pal.secondary); px(ctx, 14, -38, 10, 6, '#c9f0a8'); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -24, -38, 10, 6, pal.metal); px(ctx, 14, -38, 10, 6, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -24, -38, 10, 6, pal.primary); px(ctx, 14, -38, 10, 6, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -24, -38, 10, 6, pal.primary); px(ctx, 14, -38, 10, 6, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -24, -38, 10, 6, pal.primary); px(ctx, 14, -38, 10, 6, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -24, -38, 10, 6, pal.primary); px(ctx, 14, -38, 10, 6, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -26, -38, 12, 6, pal.secondary); px(ctx, 14, -38, 12, 6, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -24, -38, 10, 6, pal.primary); px(ctx, 14, -38, 10, 6, pal.glow); }
  if (model === 'void' && key !== 'default') { px(ctx, -24, -38, 10, 6, pal.primary); px(ctx, 14, -38, 10, 6, '#7af0ff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -24, -38, 10, 6, pal.primary); px(ctx, 14, -38, 10, 6, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -24, -38, 10, 6, pal.primary); px(ctx, 14, -38, 10, 6, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -26, -44, 10, 6, pal.metal); px(ctx, 16, -44, 10, 6, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -26, -44, 10, 6, pal.metal); px(ctx, 16, -44, 10, 6, pal.glow); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -26, -44, 10, 6, pal.glow); px(ctx, 16, -44, 10, 6, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -26, -44, 10, 6, pal.metal); px(ctx, 16, -44, 10, 6, pal.accent); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -26, -44, 10, 6, pal.primary); px(ctx, 16, -44, 10, 6, pal.glow); }
  if (model === 'druid' && key !== 'default') { px(ctx, -26, -44, 10, 6, pal.primary); px(ctx, 16, -44, 10, 6, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -28, -44, 12, 6, pal.metal); px(ctx, 16, -44, 12, 6, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -26, -44, 10, 6, pal.primary); px(ctx, 16, -44, 10, 6, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -26, -44, 10, 6, pal.primary); px(ctx, 16, -44, 10, 6, '#7ae0ff'); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -26, -44, 10, 6, pal.secondary); px(ctx, 16, -44, 10, 6, '#c9f0a8'); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -26, -44, 10, 6, pal.metal); px(ctx, 16, -44, 10, 6, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -26, -44, 10, 6, pal.primary); px(ctx, 16, -44, 10, 6, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -26, -44, 10, 6, pal.primary); px(ctx, 16, -44, 10, 6, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -26, -44, 10, 6, pal.primary); px(ctx, 16, -44, 10, 6, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -26, -44, 10, 6, pal.primary); px(ctx, 16, -44, 10, 6, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -28, -44, 12, 6, pal.secondary); px(ctx, 16, -44, 12, 6, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -26, -44, 10, 6, pal.primary); px(ctx, 16, -44, 10, 6, pal.glow); }
  if (model === 'void' && key !== 'default') { px(ctx, -26, -44, 10, 6, pal.primary); px(ctx, 16, -44, 10, 6, '#7af0ff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -26, -44, 10, 6, pal.primary); px(ctx, 16, -44, 10, 6, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -26, -44, 10, 6, pal.primary); px(ctx, 16, -44, 10, 6, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.metal); px(ctx, -4, -45, 8, 2, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.metal); px(ctx, -4, -45, 8, 2, pal.glow); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.glow); px(ctx, -4, -45, 8, 2, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.metal); px(ctx, -4, -45, 8, 2, pal.accent); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.primary); px(ctx, -4, -45, 8, 2, pal.glow); }
  if (model === 'druid' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.primary); px(ctx, -4, -45, 8, 2, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.metal); px(ctx, -4, -45, 8, 2, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.primary); px(ctx, -4, -45, 8, 2, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.primary); px(ctx, -4, -45, 8, 2, '#7ae0ff'); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.secondary); px(ctx, -4, -45, 8, 2, '#c9f0a8'); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.metal); px(ctx, -4, -45, 8, 2, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.primary); px(ctx, -4, -45, 8, 2, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.primary); px(ctx, -4, -45, 8, 2, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.primary); px(ctx, -4, -45, 8, 2, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.primary); px(ctx, -4, -45, 8, 2, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.secondary); px(ctx, -4, -45, 8, 2, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.primary); px(ctx, -4, -45, 8, 2, pal.glow); }
  if (model === 'void' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.primary); px(ctx, -4, -45, 8, 2, '#7af0ff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -10, -46, 20, 3, pal.primary); px(ctx, -4, -45, 8, 2, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -16, -48, 6, 4, pal.primary); px(ctx, 10, -48, 6, 4, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -16, -52, 6, 4, pal.metal); px(ctx, 10, -52, 6, 4, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -16, -52, 6, 4, pal.metal); px(ctx, 10, -52, 6, 4, pal.glow); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -14, -46, 5, 4, pal.glow); px(ctx, 10, -46, 5, 4, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -14, -44, 5, 4, pal.metal); px(ctx, 10, -44, 5, 4, pal.accent); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -14, -44, 5, 4, pal.primary); px(ctx, 10, -44, 5, 4, pal.glow); }
  if (model === 'druid' && key !== 'default') { px(ctx, -14, -44, 5, 4, pal.primary); px(ctx, 10, -44, 5, 4, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -14, -46, 5, 4, pal.metal); px(ctx, 10, -46, 5, 4, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -14, -42, 5, 4, pal.primary); px(ctx, 10, -42, 5, 4, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -14, -46, 5, 4, pal.primary); px(ctx, 10, -46, 5, 4, '#7ae0ff'); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -14, -44, 5, 4, pal.secondary); px(ctx, 10, -44, 5, 4, '#c9f0a8'); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -14, -48, 5, 4, pal.metal); px(ctx, 10, -48, 5, 4, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -14, -42, 5, 4, pal.primary); px(ctx, 10, -42, 5, 4, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -14, -40, 5, 4, pal.primary); px(ctx, 10, -40, 5, 4, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -14, -48, 5, 4, pal.primary); px(ctx, 10, -48, 5, 4, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -14, -42, 5, 4, pal.primary); px(ctx, 10, -42, 5, 4, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -14, -46, 5, 4, pal.secondary); px(ctx, 10, -46, 5, 4, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -14, -42, 5, 4, pal.primary); px(ctx, 10, -42, 5, 4, pal.glow); }
  if (model === 'void' && key !== 'default') { px(ctx, -14, -42, 5, 4, pal.primary); px(ctx, 10, -42, 5, 4, '#7af0ff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -14, -42, 5, 4, pal.primary); px(ctx, 10, -42, 5, 4, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -14, -46, 5, 4, pal.primary); px(ctx, 10, -46, 5, 4, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -20, -54, 5, 4, pal.metal); px(ctx, 15, -54, 5, 4, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -20, -54, 5, 4, pal.metal); px(ctx, 15, -54, 5, 4, pal.glow); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -18, -52, 5, 4, pal.glow); px(ctx, 13, -52, 5, 4, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -16, -48, 5, 4, pal.metal); px(ctx, 12, -48, 5, 4, pal.accent); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -16, -48, 5, 4, pal.primary); px(ctx, 12, -48, 5, 4, pal.glow); }
  if (model === 'druid' && key !== 'default') { px(ctx, -16, -48, 5, 4, pal.primary); px(ctx, 12, -48, 5, 4, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -18, -50, 5, 4, pal.metal); px(ctx, 13, -50, 5, 4, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -16, -44, 5, 4, pal.primary); px(ctx, 12, -44, 5, 4, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -16, -50, 5, 4, pal.primary); px(ctx, 12, -50, 5, 4, '#7ae0ff'); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -16, -48, 5, 4, pal.secondary); px(ctx, 12, -48, 5, 4, '#c9f0a8'); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -16, -50, 5, 4, pal.metal); px(ctx, 12, -50, 5, 4, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -16, -46, 5, 4, pal.primary); px(ctx, 12, -46, 5, 4, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -16, -44, 5, 4, pal.primary); px(ctx, 12, -44, 5, 4, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -16, -50, 5, 4, pal.primary); px(ctx, 12, -50, 5, 4, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -16, -46, 5, 4, pal.primary); px(ctx, 12, -46, 5, 4, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -18, -50, 5, 4, pal.secondary); px(ctx, 13, -50, 5, 4, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -16, -46, 5, 4, pal.primary); px(ctx, 12, -46, 5, 4, pal.glow); }
  if (model === 'void' && key !== 'default') { px(ctx, -16, -46, 5, 4, pal.primary); px(ctx, 12, -46, 5, 4, '#7af0ff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -16, -46, 5, 4, pal.primary); px(ctx, 12, -46, 5, 4, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -16, -48, 5, 4, pal.primary); px(ctx, 12, -48, 5, 4, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -22, -60, 5, 4, pal.metal); px(ctx, 17, -60, 5, 4, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -22, -60, 5, 4, pal.metal); px(ctx, 17, -60, 5, 4, pal.glow); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -20, -58, 5, 4, pal.glow); px(ctx, 15, -58, 5, 4, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -18, -54, 5, 4, pal.metal); px(ctx, 14, -54, 5, 4, pal.accent); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -18, -54, 5, 4, pal.primary); px(ctx, 14, -54, 5, 4, pal.glow); }
  if (model === 'druid' && key !== 'default') { px(ctx, -18, -54, 5, 4, pal.primary); px(ctx, 14, -54, 5, 4, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -20, -56, 5, 4, pal.metal); px(ctx, 15, -56, 5, 4, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -18, -50, 5, 4, pal.primary); px(ctx, 14, -50, 5, 4, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -18, -56, 5, 4, pal.primary); px(ctx, 14, -56, 5, 4, '#7ae0ff'); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -18, -54, 5, 4, pal.secondary); px(ctx, 14, -54, 5, 4, '#c9f0a8'); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -18, -56, 5, 4, pal.metal); px(ctx, 14, -56, 5, 4, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -18, -52, 5, 4, pal.primary); px(ctx, 14, -52, 5, 4, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -18, -50, 5, 4, pal.primary); px(ctx, 14, -50, 5, 4, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -18, -56, 5, 4, pal.primary); px(ctx, 14, -56, 5, 4, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -18, -52, 5, 4, pal.primary); px(ctx, 14, -52, 5, 4, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -20, -56, 5, 4, pal.secondary); px(ctx, 15, -56, 5, 4, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -18, -52, 5, 4, pal.primary); px(ctx, 14, -52, 5, 4, pal.glow); }
  if (model === 'void' && key !== 'default') { px(ctx, -18, -52, 5, 4, pal.primary); px(ctx, 14, -52, 5, 4, '#7af0ff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -18, -52, 5, 4, pal.primary); px(ctx, 14, -52, 5, 4, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -18, -54, 5, 4, pal.primary); px(ctx, 14, -54, 5, 4, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -16, -66, 5, 3, pal.metal); px(ctx, 11, -66, 5, 3, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -16, -66, 5, 3, pal.metal); px(ctx, 11, -66, 5, 3, pal.glow); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -14, -64, 5, 3, pal.glow); px(ctx, 9, -64, 5, 3, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -14, -60, 5, 3, pal.metal); px(ctx, 9, -60, 5, 3, pal.accent); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -14, -60, 5, 3, pal.primary); px(ctx, 9, -60, 5, 3, pal.glow); }
  if (model === 'druid' && key !== 'default') { px(ctx, -16, -60, 5, 3, pal.primary); px(ctx, 11, -60, 5, 3, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -16, -62, 5, 3, pal.metal); px(ctx, 11, -62, 5, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -16, -56, 5, 3, pal.primary); px(ctx, 11, -56, 5, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -16, -62, 5, 3, pal.primary); px(ctx, 11, -62, 5, 3, '#7ae0ff'); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -16, -60, 5, 3, pal.secondary); px(ctx, 11, -60, 5, 3, '#c9f0a8'); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -16, -62, 5, 3, pal.metal); px(ctx, 11, -62, 5, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -16, -58, 5, 3, pal.primary); px(ctx, 11, -58, 5, 3, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -16, -56, 5, 3, pal.primary); px(ctx, 11, -56, 5, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -16, -62, 5, 3, pal.primary); px(ctx, 11, -62, 5, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -16, -58, 5, 3, pal.primary); px(ctx, 11, -58, 5, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -16, -62, 5, 3, pal.secondary); px(ctx, 11, -62, 5, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -16, -58, 5, 3, pal.primary); px(ctx, 11, -58, 5, 3, pal.glow); }
  if (model === 'void' && key !== 'default') { px(ctx, -16, -58, 5, 3, pal.primary); px(ctx, 11, -58, 5, 3, '#7af0ff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -16, -58, 5, 3, pal.primary); px(ctx, 11, -58, 5, 3, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -16, -60, 5, 3, pal.primary); px(ctx, 11, -60, 5, 3, pal.glow); }

  if (model === 'knight' && key !== 'default') { px(ctx, -26, -68, 5, 4, pal.metal); px(ctx, 21, -68, 5, 4, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -24, -68, 5, 4, pal.metal); px(ctx, 19, -68, 5, 4, pal.glow); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -24, -66, 5, 4, pal.glow); px(ctx, 19, -66, 5, 4, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -22, -62, 5, 4, pal.metal); px(ctx, 17, -62, 5, 4, pal.accent); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -22, -64, 5, 4, pal.primary); px(ctx, 17, -64, 5, 4, pal.glow); }
  if (model === 'druid' && key !== 'default') { px(ctx, -22, -62, 5, 4, pal.primary); px(ctx, 17, -62, 5, 4, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -22, -64, 5, 4, pal.metal); px(ctx, 17, -64, 5, 4, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -22, -62, 5, 4, pal.primary); px(ctx, 17, -62, 5, 4, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -22, -62, 5, 4, pal.primary); px(ctx, 17, -62, 5, 4, '#7ae0ff'); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -22, -62, 5, 4, pal.secondary); px(ctx, 17, -62, 5, 4, '#c9f0a8'); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -22, -62, 5, 4, pal.metal); px(ctx, 17, -62, 5, 4, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -22, -62, 5, 4, pal.primary); px(ctx, 17, -62, 5, 4, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -22, -62, 5, 4, pal.primary); px(ctx, 17, -62, 5, 4, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -22, -62, 5, 4, pal.primary); px(ctx, 17, -62, 5, 4, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -22, -62, 5, 4, pal.primary); px(ctx, 17, -62, 5, 4, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -22, -64, 5, 4, pal.secondary); px(ctx, 17, -64, 5, 4, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -22, -62, 5, 4, pal.primary); px(ctx, 17, -62, 5, 4, pal.glow); }
  if (model === 'void' && key !== 'default') { px(ctx, -22, -62, 5, 4, pal.primary); px(ctx, 17, -62, 5, 4, '#7af0ff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -22, -62, 5, 4, pal.primary); px(ctx, 17, -62, 5, 4, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -22, -62, 5, 4, pal.primary); px(ctx, 17, -62, 5, 4, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -4, -50, 8, 3, pal.accent); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -4, -50, 8, 3, pal.glow); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -3, -48, 6, 3, pal.glow); }
  if (model === 'archer' && key !== 'default') { px(ctx, -3, -46, 6, 3, pal.accent); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -3, -46, 6, 3, pal.glow); }
  if (model === 'druid' && key !== 'default') { px(ctx, -3, -46, 6, 3, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -3, -48, 6, 3, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -3, -44, 6, 3, pal.accent); }
  if (model === 'mage' && key !== 'default') { px(ctx, -3, -48, 6, 3, '#7ae0ff'); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -3, -46, 6, 3, '#c9f0a8'); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -3, -50, 6, 3, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -3, -44, 6, 3, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -3, -42, 6, 3, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -3, -50, 6, 3, pal.accent); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -3, -44, 6, 3, pal.glow); }
  if (model === 'magma' && key !== 'default') { px(ctx, -3, -48, 6, 3, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -3, -44, 6, 3, pal.glow); }
  if (model === 'void' && key !== 'default') { px(ctx, -3, -44, 6, 3, '#7af0ff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -3, -44, 6, 3, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -3, -48, 6, 3, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -4, -44, 8, 2, pal.accent); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -4, -44, 8, 2, pal.glow); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -3, -42, 6, 2, pal.glow); }
  if (model === 'archer' && key !== 'default') { px(ctx, -3, -40, 6, 2, pal.accent); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -3, -40, 6, 2, pal.glow); }
  if (model === 'druid' && key !== 'default') { px(ctx, -3, -40, 6, 2, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -3, -42, 6, 2, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -3, -38, 6, 2, pal.accent); }
  if (model === 'mage' && key !== 'default') { px(ctx, -3, -42, 6, 2, '#7ae0ff'); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -3, -40, 6, 2, '#c9f0a8'); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -3, -44, 6, 2, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -3, -38, 6, 2, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -3, -36, 6, 2, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -3, -44, 6, 2, pal.accent); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -3, -38, 6, 2, pal.glow); }
  if (model === 'magma' && key !== 'default') { px(ctx, -3, -42, 6, 2, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -3, -38, 6, 2, pal.glow); }
  if (model === 'void' && key !== 'default') { px(ctx, -3, -38, 6, 2, '#7af0ff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -3, -38, 6, 2, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -3, -42, 6, 2, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -4, -38, 8, 2, pal.accent); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -4, -38, 8, 2, pal.glow); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -3, -36, 6, 2, pal.glow); }
  if (model === 'archer' && key !== 'default') { px(ctx, -3, -34, 6, 2, pal.accent); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -3, -34, 6, 2, pal.glow); }
  if (model === 'druid' && key !== 'default') { px(ctx, -3, -34, 6, 2, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -3, -36, 6, 2, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -3, -32, 6, 2, pal.accent); }
  if (model === 'mage' && key !== 'default') { px(ctx, -3, -36, 6, 2, '#7ae0ff'); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -3, -34, 6, 2, '#c9f0a8'); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -3, -38, 6, 2, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -3, -32, 6, 2, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -3, -30, 6, 2, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -3, -38, 6, 2, pal.accent); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -3, -32, 6, 2, pal.glow); }
  if (model === 'magma' && key !== 'default') { px(ctx, -3, -36, 6, 2, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -3, -32, 6, 2, pal.glow); }
  if (model === 'void' && key !== 'default') { px(ctx, -3, -32, 6, 2, '#7af0ff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -3, -32, 6, 2, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -3, -36, 6, 2, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -4, -32, 8, 2, pal.accent); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -4, -32, 8, 2, pal.glow); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -3, -30, 6, 2, pal.glow); }
  if (model === 'archer' && key !== 'default') { px(ctx, -3, -28, 6, 2, pal.accent); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -3, -28, 6, 2, pal.glow); }
  if (model === 'druid' && key !== 'default') { px(ctx, -3, -28, 6, 2, pal.accent); }
  if (model === 'golem' && key !== 'default') { px(ctx, -3, -30, 6, 2, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -3, -26, 6, 2, pal.accent); }
  if (model === 'mage' && key !== 'default') { px(ctx, -3, -30, 6, 2, '#7ae0ff'); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -3, -28, 6, 2, '#c9f0a8'); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -3, -32, 6, 2, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -3, -26, 6, 2, pal.accent); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -3, -24, 6, 2, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -3, -32, 6, 2, pal.accent); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -3, -26, 6, 2, pal.glow); }
  if (model === 'magma' && key !== 'default') { px(ctx, -3, -30, 6, 2, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -3, -26, 6, 2, pal.glow); }
  if (model === 'void' && key !== 'default') { px(ctx, -3, -26, 6, 2, '#7af0ff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -3, -26, 6, 2, pal.accent); }
  if (model === 'king' && key !== 'default') { px(ctx, -3, -30, 6, 2, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -12, -26, 8, 2, pal.accent); px(ctx, 4, -26, 8, 2, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -12, -26, 8, 2, pal.glow); px(ctx, 4, -26, 8, 2, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -10, -24, 7, 2, pal.glow); px(ctx, 4, -24, 7, 2, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -10, -24, 7, 2, pal.accent); px(ctx, 4, -24, 7, 2, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -10, -24, 7, 2, pal.glow); px(ctx, 4, -24, 7, 2, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -10, -24, 7, 2, pal.accent); px(ctx, 4, -24, 7, 2, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -12, -26, 8, 2, pal.glow); px(ctx, 4, -26, 8, 2, pal.accent); }
  if (model === 'monk' && key !== 'default') { px(ctx, -10, -22, 7, 2, pal.accent); px(ctx, 4, -22, 7, 2, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -10, -26, 7, 2, '#7ae0ff'); px(ctx, 4, -26, 7, 2, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -10, -24, 7, 2, '#c9f0a8'); px(ctx, 4, -24, 7, 2, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -12, -26, 8, 2, pal.glow); px(ctx, 4, -26, 8, 2, pal.accent); }
  if (model === 'venom' && key !== 'default') { px(ctx, -10, -22, 7, 2, pal.accent); px(ctx, 4, -22, 7, 2, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -10, -20, 7, 2, pal.glow); px(ctx, 4, -20, 7, 2, pal.accent); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -10, -26, 7, 2, pal.accent); px(ctx, 4, -26, 7, 2, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -10, -22, 7, 2, pal.glow); px(ctx, 4, -22, 7, 2, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -12, -26, 8, 2, pal.accent); px(ctx, 4, -26, 8, 2, pal.glow); }
  if (model === 'bard' && key !== 'default') { px(ctx, -10, -22, 7, 2, pal.glow); px(ctx, 4, -22, 7, 2, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -10, -22, 7, 2, '#7af0ff'); px(ctx, 4, -22, 7, 2, pal.glow); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -10, -22, 7, 2, pal.accent); px(ctx, 4, -22, 7, 2, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -10, -26, 7, 2, pal.glow); px(ctx, 4, -26, 7, 2, pal.accent); }
  if (model === 'knight' && key !== 'default') { px(ctx, -4, -20, 8, 3, pal.metal); px(ctx, -2, -19, 4, 2, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -4, -20, 8, 3, pal.metal); px(ctx, -2, -19, 4, 2, pal.glow); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -3, -20, 6, 3, pal.glow); px(ctx, -1, -19, 3, 2, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -3, -18, 6, 3, pal.metal); px(ctx, -1, -17, 3, 2, pal.accent); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -3, -18, 6, 3, pal.primary); px(ctx, -1, -17, 3, 2, pal.glow); }
  if (model === 'druid' && key !== 'default') { px(ctx, -3, -18, 6, 3, pal.primary); px(ctx, -1, -17, 3, 2, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -4, -20, 8, 3, pal.metal); px(ctx, -2, -19, 4, 2, pal.glow); }
  if (model === 'monk' && key !== 'default') { px(ctx, -3, -16, 6, 3, pal.primary); px(ctx, -1, -15, 3, 2, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -3, -20, 6, 3, pal.primary); px(ctx, -1, -19, 3, 2, '#7ae0ff'); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -3, -18, 6, 3, pal.secondary); px(ctx, -1, -17, 3, 2, '#c9f0a8'); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -4, -20, 8, 3, pal.metal); px(ctx, -2, -19, 4, 2, pal.glow); }
  if (model === 'venom' && key !== 'default') { px(ctx, -3, -16, 6, 3, pal.primary); px(ctx, -1, -15, 3, 2, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -3, -14, 6, 3, pal.primary); px(ctx, -1, -13, 3, 2, pal.glow); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -3, -20, 6, 3, pal.primary); px(ctx, -1, -19, 3, 2, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -3, -16, 6, 3, pal.primary); px(ctx, -1, -15, 3, 2, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -4, -20, 8, 3, pal.secondary); px(ctx, -2, -19, 4, 2, pal.accent); }
  if (model === 'bard' && key !== 'default') { px(ctx, -3, -16, 6, 3, pal.primary); px(ctx, -1, -15, 3, 2, pal.glow); }
  if (model === 'void' && key !== 'default') { px(ctx, -3, -16, 6, 3, pal.primary); px(ctx, -1, -15, 3, 2, '#7af0ff'); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -3, -16, 6, 3, pal.primary); px(ctx, -1, -15, 3, 2, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -3, -20, 6, 3, pal.primary); px(ctx, -1, -19, 3, 2, pal.glow); }
  if (model === 'knight' && key !== 'default') { px(ctx, -12, -16, 8, 2, pal.accent); px(ctx, 4, -16, 8, 2, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -12, -16, 8, 2, pal.glow); px(ctx, 4, -16, 8, 2, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -10, -16, 7, 2, pal.glow); px(ctx, 4, -16, 7, 2, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -10, -14, 7, 2, pal.accent); px(ctx, 4, -14, 7, 2, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -10, -14, 7, 2, pal.glow); px(ctx, 4, -14, 7, 2, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -10, -14, 7, 2, pal.accent); px(ctx, 4, -14, 7, 2, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -12, -16, 8, 2, pal.glow); px(ctx, 4, -16, 8, 2, pal.accent); }
  if (model === 'monk' && key !== 'default') { px(ctx, -10, -12, 7, 2, pal.accent); px(ctx, 4, -12, 7, 2, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -10, -16, 7, 2, '#7ae0ff'); px(ctx, 4, -16, 7, 2, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -10, -14, 7, 2, '#c9f0a8'); px(ctx, 4, -14, 7, 2, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -12, -16, 8, 2, pal.glow); px(ctx, 4, -16, 8, 2, pal.accent); }
  if (model === 'venom' && key !== 'default') { px(ctx, -10, -12, 7, 2, pal.accent); px(ctx, 4, -12, 7, 2, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -10, -10, 7, 2, pal.glow); px(ctx, 4, -10, 7, 2, pal.accent); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -10, -16, 7, 2, pal.accent); px(ctx, 4, -16, 7, 2, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -10, -12, 7, 2, pal.glow); px(ctx, 4, -12, 7, 2, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -12, -16, 8, 2, pal.accent); px(ctx, 4, -16, 8, 2, pal.glow); }
  if (model === 'bard' && key !== 'default') { px(ctx, -10, -12, 7, 2, pal.glow); px(ctx, 4, -12, 7, 2, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -10, -12, 7, 2, '#7af0ff'); px(ctx, 4, -12, 7, 2, pal.glow); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -10, -12, 7, 2, pal.accent); px(ctx, 4, -12, 7, 2, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -10, -16, 7, 2, pal.glow); px(ctx, 4, -16, 7, 2, pal.accent); }
  if (model === 'knight' && key !== 'default') { px(ctx, -10, -12, 7, 2, pal.accent); px(ctx, 4, -12, 7, 2, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -10, -12, 7, 2, pal.glow); px(ctx, 4, -12, 7, 2, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -8, -12, 6, 2, pal.glow); px(ctx, 4, -12, 6, 2, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -8, -10, 6, 2, pal.accent); px(ctx, 4, -10, 6, 2, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -8, -10, 6, 2, pal.glow); px(ctx, 4, -10, 6, 2, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -8, -10, 6, 2, pal.accent); px(ctx, 4, -10, 6, 2, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -10, -12, 7, 2, pal.glow); px(ctx, 4, -12, 7, 2, pal.accent); }
  if (model === 'monk' && key !== 'default') { px(ctx, -8, -8, 6, 2, pal.accent); px(ctx, 4, -8, 6, 2, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -8, -12, 6, 2, '#7ae0ff'); px(ctx, 4, -12, 6, 2, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -8, -10, 6, 2, '#c9f0a8'); px(ctx, 4, -10, 6, 2, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -10, -12, 7, 2, pal.glow); px(ctx, 4, -12, 7, 2, pal.accent); }
  if (model === 'venom' && key !== 'default') { px(ctx, -8, -8, 6, 2, pal.accent); px(ctx, 4, -8, 6, 2, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -8, -6, 6, 2, pal.glow); px(ctx, 4, -6, 6, 2, pal.accent); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -8, -12, 6, 2, pal.accent); px(ctx, 4, -12, 6, 2, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -8, -8, 6, 2, pal.glow); px(ctx, 4, -8, 6, 2, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -10, -12, 7, 2, pal.accent); px(ctx, 4, -12, 7, 2, pal.glow); }
  if (model === 'bard' && key !== 'default') { px(ctx, -8, -8, 6, 2, pal.glow); px(ctx, 4, -8, 6, 2, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -8, -8, 6, 2, '#7af0ff'); px(ctx, 4, -8, 6, 2, pal.glow); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -8, -8, 6, 2, pal.accent); px(ctx, 4, -8, 6, 2, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -8, -12, 6, 2, pal.glow); px(ctx, 4, -12, 6, 2, pal.accent); }
  if (model === 'knight' && key !== 'default') { px(ctx, -8, -8, 6, 2, pal.accent); px(ctx, 4, -8, 6, 2, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -8, -8, 6, 2, pal.glow); px(ctx, 4, -8, 6, 2, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -8, -8, 6, 2, pal.glow); px(ctx, 4, -8, 6, 2, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -8, -6, 6, 2, pal.accent); px(ctx, 4, -6, 6, 2, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -6, -6, 5, 2, pal.glow); px(ctx, 4, -6, 5, 2, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -8, -6, 6, 2, pal.accent); px(ctx, 4, -6, 6, 2, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -8, -8, 6, 2, pal.glow); px(ctx, 4, -8, 6, 2, pal.accent); }
  if (model === 'monk' && key !== 'default') { px(ctx, -8, -4, 6, 2, pal.accent); px(ctx, 4, -4, 6, 2, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -8, -8, 6, 2, '#7ae0ff'); px(ctx, 4, -8, 6, 2, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -6, -6, 5, 2, '#c9f0a8'); px(ctx, 4, -6, 5, 2, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -8, -8, 6, 2, pal.glow); px(ctx, 4, -8, 6, 2, pal.accent); }
  if (model === 'venom' && key !== 'default') { px(ctx, -8, -4, 6, 2, pal.accent); px(ctx, 4, -4, 6, 2, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -8, -2, 6, 2, pal.glow); px(ctx, 4, -2, 6, 2, pal.accent); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -8, -8, 6, 2, pal.accent); px(ctx, 4, -8, 6, 2, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -8, -4, 6, 2, pal.glow); px(ctx, 4, -4, 6, 2, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -8, -8, 6, 2, pal.accent); px(ctx, 4, -8, 6, 2, pal.glow); }
  if (model === 'bard' && key !== 'default') { px(ctx, -8, -4, 6, 2, pal.glow); px(ctx, 4, -4, 6, 2, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -8, -4, 6, 2, '#7af0ff'); px(ctx, 4, -4, 6, 2, pal.glow); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -8, -4, 6, 2, pal.accent); px(ctx, 4, -4, 6, 2, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -8, -8, 6, 2, pal.glow); px(ctx, 4, -8, 6, 2, pal.accent); }
  if (model === 'knight' && key !== 'default') { px(ctx, -8, -4, 6, 2, pal.accent); px(ctx, 4, -4, 6, 2, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -8, -4, 6, 2, pal.glow); px(ctx, 4, -4, 6, 2, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -8, -4, 6, 2, pal.glow); px(ctx, 4, -4, 6, 2, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -8, -2, 6, 2, pal.accent); px(ctx, 4, -2, 6, 2, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -6, -2, 5, 2, pal.glow); px(ctx, 4, -2, 5, 2, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -8, -2, 6, 2, pal.accent); px(ctx, 4, -2, 6, 2, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -8, -4, 6, 2, pal.glow); px(ctx, 4, -4, 6, 2, pal.accent); }
  if (model === 'monk' && key !== 'default') { px(ctx, -8, 0, 6, 2, pal.accent); px(ctx, 4, 0, 6, 2, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -8, -4, 6, 2, '#7ae0ff'); px(ctx, 4, -4, 6, 2, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -6, -2, 5, 2, '#c9f0a8'); px(ctx, 4, -2, 5, 2, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -8, -4, 6, 2, pal.glow); px(ctx, 4, -4, 6, 2, pal.accent); }
  if (model === 'venom' && key !== 'default') { px(ctx, -8, 0, 6, 2, pal.accent); px(ctx, 4, 0, 6, 2, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -8, 1, 6, 1, pal.glow); px(ctx, 4, 1, 6, 1, pal.accent); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -8, -4, 6, 2, pal.accent); px(ctx, 4, -4, 6, 2, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -8, 0, 6, 2, pal.glow); px(ctx, 4, 0, 6, 2, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -8, -4, 6, 2, pal.accent); px(ctx, 4, -4, 6, 2, pal.glow); }
  if (model === 'bard' && key !== 'default') { px(ctx, -8, 0, 6, 2, pal.glow); px(ctx, 4, 0, 6, 2, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -8, 0, 6, 2, '#7af0ff'); px(ctx, 4, 0, 6, 2, pal.glow); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -8, 0, 6, 2, pal.accent); px(ctx, 4, 0, 6, 2, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -8, -4, 6, 2, pal.glow); px(ctx, 4, -4, 6, 2, pal.accent); }
  if (model === 'knight' && key !== 'default') { px(ctx, -8, 0, 6, 2, pal.accent); px(ctx, 4, 0, 6, 2, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -8, 0, 6, 2, pal.glow); px(ctx, 4, 0, 6, 2, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -8, 0, 6, 2, pal.glow); px(ctx, 4, 0, 6, 2, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -8, 1, 6, 2, pal.accent); px(ctx, 4, 1, 6, 2, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -6, 1, 5, 2, pal.glow); px(ctx, 4, 1, 5, 2, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -8, 1, 6, 2, pal.accent); px(ctx, 4, 1, 6, 2, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -8, 0, 6, 2, pal.glow); px(ctx, 4, 0, 6, 2, pal.accent); }
  if (model === 'monk' && key !== 'default') { px(ctx, -8, 3, 6, 1, pal.accent); px(ctx, 4, 3, 6, 1, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -8, 0, 6, 2, '#7ae0ff'); px(ctx, 4, 0, 6, 2, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -6, 1, 5, 2, '#c9f0a8'); px(ctx, 4, 1, 5, 2, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -8, 0, 6, 2, pal.glow); px(ctx, 4, 0, 6, 2, pal.accent); }
  if (model === 'venom' && key !== 'default') { px(ctx, -8, 3, 6, 1, pal.accent); px(ctx, 4, 3, 6, 1, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -8, 3, 6, 1, pal.glow); px(ctx, 4, 3, 6, 1, pal.accent); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -8, 0, 6, 2, pal.accent); px(ctx, 4, 0, 6, 2, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -8, 3, 6, 1, pal.glow); px(ctx, 4, 3, 6, 1, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -8, 0, 6, 2, pal.accent); px(ctx, 4, 0, 6, 2, pal.glow); }
  if (model === 'bard' && key !== 'default') { px(ctx, -8, 3, 6, 1, pal.glow); px(ctx, 4, 3, 6, 1, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -8, 3, 6, 1, '#7af0ff'); px(ctx, 4, 3, 6, 1, pal.glow); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -8, 3, 6, 1, pal.accent); px(ctx, 4, 3, 6, 1, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -8, 0, 6, 2, pal.glow); px(ctx, 4, 0, 6, 2, pal.accent); }
  if (model === 'knight' && key !== 'default') { px(ctx, -7, 2, 5, 2, pal.accent); px(ctx, 3, 2, 5, 2, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -7, 2, 5, 2, pal.glow); px(ctx, 3, 2, 5, 2, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -7, 2, 5, 2, pal.glow); px(ctx, 3, 2, 5, 2, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -7, 3, 5, 2, pal.accent); px(ctx, 3, 3, 5, 2, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -5, 3, 4, 2, pal.glow); px(ctx, 3, 3, 4, 2, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -7, 3, 5, 2, pal.accent); px(ctx, 3, 3, 5, 2, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -7, 2, 5, 2, pal.glow); px(ctx, 3, 2, 5, 2, pal.accent); }
  if (model === 'monk' && key !== 'default') { px(ctx, -7, 4, 5, 1, pal.accent); px(ctx, 3, 4, 5, 1, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -7, 2, 5, 2, '#7ae0ff'); px(ctx, 3, 2, 5, 2, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -5, 3, 4, 2, '#c9f0a8'); px(ctx, 3, 3, 4, 2, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -7, 2, 5, 2, pal.glow); px(ctx, 3, 2, 5, 2, pal.accent); }
  if (model === 'venom' && key !== 'default') { px(ctx, -7, 4, 5, 1, pal.accent); px(ctx, 3, 4, 5, 1, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -7, 4, 5, 1, pal.glow); px(ctx, 3, 4, 5, 1, pal.accent); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -7, 2, 5, 2, pal.accent); px(ctx, 3, 2, 5, 2, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -7, 4, 5, 1, pal.glow); px(ctx, 3, 4, 5, 1, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -7, 2, 5, 2, pal.accent); px(ctx, 3, 2, 5, 2, pal.glow); }
  if (model === 'bard' && key !== 'default') { px(ctx, -7, 4, 5, 1, pal.glow); px(ctx, 3, 4, 5, 1, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -7, 4, 5, 1, '#7af0ff'); px(ctx, 3, 4, 5, 1, pal.glow); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -7, 4, 5, 1, pal.accent); px(ctx, 3, 4, 5, 1, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -7, 2, 5, 2, pal.glow); px(ctx, 3, 2, 5, 2, pal.accent); }
  if (model === 'knight' && key !== 'default') { px(ctx, -6, 5, 5, 2, pal.accent); px(ctx, 3, 5, 5, 2, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -6, 5, 5, 2, pal.glow); px(ctx, 3, 5, 5, 2, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -6, 5, 5, 2, pal.glow); px(ctx, 3, 5, 5, 2, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -6, 5, 5, 2, pal.accent); px(ctx, 3, 5, 5, 2, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -5, 5, 4, 2, pal.glow); px(ctx, 3, 5, 4, 2, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -6, 5, 5, 2, pal.accent); px(ctx, 3, 5, 5, 2, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -6, 5, 5, 2, pal.glow); px(ctx, 3, 5, 5, 2, pal.accent); }
  if (model === 'monk' && key !== 'default') { px(ctx, -6, 6, 5, 1, pal.accent); px(ctx, 3, 6, 5, 1, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -6, 5, 5, 2, '#7ae0ff'); px(ctx, 3, 5, 5, 2, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -5, 5, 4, 2, '#c9f0a8'); px(ctx, 3, 5, 4, 2, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -6, 5, 5, 2, pal.glow); px(ctx, 3, 5, 5, 2, pal.accent); }
  if (model === 'venom' && key !== 'default') { px(ctx, -6, 6, 5, 1, pal.accent); px(ctx, 3, 6, 5, 1, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -6, 6, 5, 1, pal.glow); px(ctx, 3, 6, 5, 1, pal.accent); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -6, 5, 5, 2, pal.accent); px(ctx, 3, 5, 5, 2, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -6, 6, 5, 1, pal.glow); px(ctx, 3, 6, 5, 1, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -6, 5, 5, 2, pal.accent); px(ctx, 3, 5, 5, 2, pal.glow); }
  if (model === 'bard' && key !== 'default') { px(ctx, -6, 6, 5, 1, pal.glow); px(ctx, 3, 6, 5, 1, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -6, 6, 5, 1, '#7af0ff'); px(ctx, 3, 6, 5, 1, pal.glow); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -6, 6, 5, 1, pal.accent); px(ctx, 3, 6, 5, 1, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -6, 5, 5, 2, pal.glow); px(ctx, 3, 5, 5, 2, pal.accent); }
  if (model === 'knight' && key === 'night') {
    px(ctx, -14, -58, 28, 6, '#152033');
    px(ctx, -12, -57, 10, 4, '#d7e6f5');
    px(ctx, 2, -57, 10, 4, '#d7e6f5');
    px(ctx, -9, -56, 2, 2, '#ffffff');
    px(ctx, 6, -56, 2, 2, '#ffffff');
  }

  if (model === 'knight' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.accent); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'paladin' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'lancer' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'archer' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.accent); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'rogue' && key !== 'default') { px(ctx, -14, -8, 5, 3, pal.glow); px(ctx, 10, -8, 5, 3, pal.accent); }
  if (model === 'druid' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.accent); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'golem' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'monk' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.accent); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'mage' && key !== 'default') { px(ctx, -16, -8, 6, 3, '#7ae0ff'); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'reaper' && key !== 'default') { px(ctx, -14, -8, 5, 3, '#c9f0a8'); px(ctx, 10, -8, 5, 3, pal.glow); }
  if (model === 'crystal' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'venom' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.accent); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'cleric' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'tinker' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.accent); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'dancer' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'magma' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.accent); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'bard' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }
  if (model === 'void' && key !== 'default') { px(ctx, -16, -8, 6, 3, '#7af0ff'); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'alchemist' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.accent); px(ctx, 10, -8, 6, 3, pal.glow); }
  if (model === 'king' && key !== 'default') { px(ctx, -16, -8, 6, 3, pal.glow); px(ctx, 10, -8, 6, 3, pal.accent); }

  if (model === 'king' && key === 'exile') {
    px(ctx, -18, -78, 36, 14, '#2c2644');
    px(ctx, -16, -92, 8, 18, '#3a3458');
    px(ctx, 8, -92, 8, 18, '#3a3458');
    px(ctx, -6, -102, 12, 28, '#4a4468');
    px(ctx, -20, -86, 6, 12, '#3a3458');
    px(ctx, 14, -86, 6, 12, '#3a3458');
    px(ctx, -16, -80, 32, 3, '#5a5478');
    px(ctx, -5, -112, 10, 16, '#3a3458');
    px(ctx, -4, -126, 8, 16, '#4a4468');
    px(ctx, -5, -140, 10, 16, '#3a3458');
    px(ctx, -4, -150, 8, 12, '#5a5478');
    px(ctx, -2, -154, 4, 6, '#6a6488');
    px(ctx, -3, -146, 6, 8, '#4a4468');
    px(ctx, -11, -58, 22, 14, pal.skin);
    px(ctx, -8, -54, 4, 4, '#1a1420');
    px(ctx, 4, -54, 4, 4, '#1a1420');
    px(ctx, -7, -53, 1, 1, '#ffffff');
    px(ctx, 5, -53, 1, 1, '#ffffff');
    px(ctx, -5, -48, 10, 4, pal.skin);
    px(ctx, -2, -47, 4, 3, '#3a3458');
    px(ctx, -1, -46, 2, 2, '#5a5478');
    px(ctx, -5, -42, 10, 3, pal.skin);
    px(ctx, -3, -41, 6, 2, '#3a3458');
    px(ctx, -1, -40, 2, 1, '#5a5478');
    px(ctx, -5, -36, 10, 3, pal.skin);
    px(ctx, -3, -35, 6, 2, '#3a3458');
    px(ctx, -1, -34, 2, 1, '#5a5478');
    px(ctx, -5, -30, 10, 3, pal.skin);
    px(ctx, -3, -29, 6, 2, '#3a3458');
    px(ctx, -1, -28, 2, 1, '#5a5478');
    px(ctx, -10, -26, 7, 2, '#3a3458');
    px(ctx, 4, -26, 7, 2, '#5a5478');
    px(ctx, -10, -16, 7, 2, '#3a3458');
    px(ctx, 4, -16, 7, 2, '#5a5478');
    px(ctx, -8, -12, 6, 2, '#3a3458');
    px(ctx, 4, -12, 6, 2, '#5a5478');
    px(ctx, -8, -8, 6, 2, '#3a3458');
    px(ctx, 4, -8, 6, 2, '#5a5478');
    px(ctx, -8, -4, 6, 2, '#3a3458');
    px(ctx, 4, -4, 6, 2, '#5a5478');
    px(ctx, -11, -58, 22, 14, pal.skin);
    px(ctx, -8, -54, 4, 4, '#1a1420');
    px(ctx, 4, -54, 4, 4, '#1a1420');
    px(ctx, -7, -53, 1, 1, '#ffffff');
    px(ctx, 5, -53, 1, 1, '#ffffff');
  }
}

function drawUniqueSkinLook(ctx, skin, model) {
  if (!skin || !skin.id) return;
  const key = skinKey(skin);
  if (key === 'default') return;
  const pal = skin.pal;
  if (model === 'knight') {
    if (key === 'gilded') { px(ctx, -36, -48, 10, 8, pal.accent); px(ctx, -8, -44, 16, 3, pal.metal); }
    if (key === 'night') { px(ctx, -48, -58, 12, 24, pal.cape); px(ctx, -8, -74, 16, 3, '#8aa0b8'); }
    if (key === 'banner') { px(ctx, -52, -94, 12, 28, pal.glow); px(ctx, -46, -88, 18, 10, pal.accent); }
    if (key === 'triumph') { px(ctx, -10, -108, 20, 5, pal.accent); px(ctx, -4, -118, 8, 12, pal.glow); }
  } else if (model === 'paladin') {
    if (key === 'gilded') { px(ctx, -8, -46, 16, 3, pal.accent); px(ctx, 20, -86, 8, 8, pal.glow); }
    if (key === 'cinder') { px(ctx, -44, -70, 10, 18, pal.secondary); px(ctx, -8, -48, 16, 3, pal.glow); }
    if (key === 'dawn') { px(ctx, -18, -70, 36, 3, pal.glow); px(ctx, 22, -88, 10, 8, pal.accent); }
    if (key === 'mythic') { px(ctx, -36, -90, 8, 12, pal.accent); px(ctx, 24, -92, 12, 10, pal.glow); }
  } else if (model === 'lancer') {
    if (key === 'gilded') { px(ctx, -22, -96, 6, 12, pal.accent); px(ctx, 16, -96, 6, 12, pal.glow); }
    if (key === 'night') { px(ctx, -20, -72, 40, 6, pal.secondary); px(ctx, 20, -42, 10, 4, pal.glow); }
    if (key === 'aurora') { px(ctx, -24, -100, 6, 14, pal.glow); px(ctx, 18, -100, 6, 14, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -112, 16, 5, pal.accent); px(ctx, -4, -120, 8, 10, pal.glow); }
  } else if (model === 'archer') {
    if (key === 'gilded') { px(ctx, -20, -64, 8, 12, pal.accent); px(ctx, 16, -80, 4, 4, pal.glow); }
    if (key === 'night') { px(ctx, -22, -60, 10, 16, pal.secondary); px(ctx, -8, -68, 16, 3, pal.glow); }
    if (key === 'storm') { px(ctx, -18, -72, 8, 14, pal.glow); px(ctx, 16, -82, 4, 6, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -78, 16, 4, pal.accent); px(ctx, -4, -86, 8, 8, pal.glow); }
  } else if (model === 'rogue') {
    if (key === 'gilded') { px(ctx, -30, -20, 8, 3, pal.accent); px(ctx, 20, -20, 8, 3, pal.glow); }
    if (key === 'obsidian') { px(ctx, -20, -78, 40, 6, pal.secondary); px(ctx, 12, -40, 8, 4, pal.cape); }
    if (key === 'violet') { px(ctx, -16, -80, 32, 4, pal.glow); px(ctx, 14, -38, 8, 5, pal.accent); }
    if (key === 'mythic') { px(ctx, -8, -86, 16, 4, pal.accent); px(ctx, -3, -92, 6, 8, pal.glow); }
  } else {
    px(ctx, -18, -24, 8, 4, pal.accent);
    px(ctx, 10, -24, 8, 4, pal.glow);
    if (key === 'mythic' || skin.fx === 'crown') {
      px(ctx, -8, -90, 16, 4, pal.accent);
      px(ctx, -3, -98, 6, 8, pal.glow);
    }
  }
}

function redrawRosterSilhouette(ctx, pal, model, slash) {
  if (model === 'knight') {
    const night = pal.primary === '#1a2c48' || pal.primary === '#1e3048' || pal.primary === '#24344c';
    const mane = night ? '#6e86a4' : '#c48a28';
    px(ctx, -28, -92, 8, 14, pal.accent);
    px(ctx, -34, -108, 8, 16, pal.glow);
    px(ctx, -30, -122, 7, 12, night ? '#d7e6f5' : '#fff6d0');
    px(ctx, -24, -128, 6, 8, '#ffffff');
    px(ctx, 20, -92, 8, 14, pal.accent);
    px(ctx, 26, -108, 8, 16, pal.glow);
    px(ctx, 23, -122, 7, 12, night ? '#d7e6f5' : '#fff6d0');
    px(ctx, 18, -128, 6, 8, '#ffffff');
    px(ctx, -16, -70, 32, 16, pal.metal);
    px(ctx, -14, -58, 28, 8, '#101826');
    px(ctx, -12, -56, 10, 6, '#d7e6f5');
    px(ctx, 2, -56, 10, 6, '#d7e6f5');
    px(ctx, -10, -55, 6, 5, '#1a1420');
    px(ctx, 4, -55, 6, 5, '#1a1420');
    px(ctx, -8, -54, 3, 3, '#ffffff');
    px(ctx, 6, -54, 3, 3, '#ffffff');
    px(ctx, -22, -50, 10, 8, mane);
    px(ctx, 12, -50, 10, 8, mane);
    px(ctx, -46, -54, 22, 38, shade(pal.secondary, -20));
    px(ctx, -44, -52, 18, 34, pal.metal);
    px(ctx, -41, -46, 12, 20, pal.accent);
    px(ctx, -38, -42, 6, 10, pal.glow);
    if (slash) {
      px(ctx, 22, -42, 34, 8, shade(pal.metal, -28));
      px(ctx, 22, -44, 34, 4, pal.metal);
      px(ctx, 54, -52, 10, 20, pal.glow);
    } else {
      px(ctx, 36, -70, 7, 52, shade(pal.metal, -28));
      px(ctx, 37, -68, 5, 48, pal.metal);
      px(ctx, 39, -62, 2, 22, '#ffffff');
      px(ctx, 34, -20, 14, 5, pal.accent);
    }
  } else if (model === 'paladin') {
    px(ctx, -42, -78, 20, 26, '#2a1008');
    px(ctx, -40, -74, 16, 4, pal.glow);
    px(ctx, -38, -66, 12, 8, pal.accent);
    px(ctx, -36, -86, 8, 10, pal.secondary);
    px(ctx, 22, -56, 8, 48, '#3a1810');
    px(ctx, 24, -54, 5, 44, pal.secondary);
    px(ctx, 14, -82, 36, 26, '#2a1008');
    px(ctx, 16, -80, 32, 22, pal.metal);
    px(ctx, 22, -74, 20, 12, pal.glow);
    px(ctx, 28, -70, 8, 6, '#fff1c2');
    px(ctx, -16, -62, 32, 10, pal.metal);
    px(ctx, -13, -58, 10, 6, '#1a1420');
    px(ctx, 3, -58, 10, 6, '#1a1420');
    px(ctx, -11, -57, 3, 3, '#ffffff');
    px(ctx, 5, -57, 3, 3, '#ffffff');
  } else if (model === 'lancer') {
    const hood = '#2f6f90';
    const fur = '#4f8eae';
    px(ctx, -18, -70, 36, 16, hood);
    px(ctx, -22, -66, 8, 14, fur);
    px(ctx, 14, -66, 8, 14, fur);
    px(ctx, -20, -92, 6, 18, '#d7f6ff');
    px(ctx, -26, -104, 6, 14, '#ffffff');
    px(ctx, 14, -92, 6, 18, '#d7f6ff');
    px(ctx, 20, -104, 6, 14, '#ffffff');
    px(ctx, -4, -100, 8, 10, '#9ad8ee');
    px(ctx, 16, -40, 46, 6, shade(pal.metal, -24));
    px(ctx, 18, -39, 40, 4, pal.metal);
    px(ctx, 54, -42, 10, 8, pal.glow);
    px(ctx, 62, -40, 8, 4, '#ffffff');
    px(ctx, 68, -39, 6, 2, '#d7f6ff');
    px(ctx, -10, -58, 20, 14, pal.skin);
    px(ctx, -7, -54, 5, 5, '#1a1420');
    px(ctx, 2, -54, 5, 5, '#1a1420');
    px(ctx, -6, -53, 2, 2, '#ffffff');
    px(ctx, 3, -53, 2, 2, '#ffffff');
  } else if (model === 'archer') {
    for (let i = 0; i <= 22; i++) {
      const y = -78 + i * 4;
      const t = (i - 11) / 11;
      const x = 18 + Math.round((1 - t * t) * 16);
      px(ctx, x, y, 5, 5, '#1a1840');
    }
    for (let i = 0; i <= 22; i++) {
      const y = -77 + i * 4;
      const t = (i - 11) / 11;
      const x = 19 + Math.round((1 - t * t) * 16);
      px(ctx, x, y, 3, 4, i % 4 === 0 ? pal.glow : pal.metal);
    }
    px(ctx, 19, -76, 2, 82, '#ffffff');
    px(ctx, 18, -78, 4, 3, pal.accent);
    px(ctx, 18, 6, 4, 3, pal.accent);
    px(ctx, -18, -62, 8, 16, pal.accent);
    px(ctx, -16, -70, 6, 10, pal.glow);
    px(ctx, -10, -56, 20, 14, pal.skin);
    px(ctx, -7, -52, 5, 5, '#1a1420');
    px(ctx, 2, -52, 5, 5, '#1a1420');
    px(ctx, -6, -51, 2, 2, '#ffffff');
    px(ctx, 3, -51, 2, 2, '#ffffff');
  } else if (model === 'rogue') {
    px(ctx, -18, -76, 36, 16, pal.secondary);
    px(ctx, -14, -64, 28, 10, pal.primary);
    px(ctx, -10, -56, 20, 16, pal.skin);
    px(ctx, -8, -44, 16, 6, pal.skin);
    px(ctx, -9, -52, 4, 4, '#1a1420');
    px(ctx, 5, -52, 4, 4, '#1a1420');
    px(ctx, -8, -51, 1, 1, '#ffffff');
    px(ctx, 6, -51, 1, 1, '#ffffff');
    px(ctx, -4, -42, 8, 2, shade(pal.skin, -30));
    px(ctx, 10, -40, 10, 6, pal.cape);
    px(ctx, 16, -36, 8, 4, shade(pal.cape, 18));
    px(ctx, -28, -36, 6, 20, shade(pal.metal, -18));
    px(ctx, -27, -34, 4, 16, pal.metal);
    px(ctx, -26, -32, 2, 12, '#ffffff');
    px(ctx, -27, -40, 4, 5, pal.metal);
    px(ctx, -26, -46, 3, 6, '#ffffff');
    px(ctx, -26, -52, 2, 6, '#ffffff');
    px(ctx, -30, -18, 10, 4, pal.accent);
    px(ctx, 20, -36, 6, 20, shade(pal.metal, -18));
    px(ctx, 21, -34, 4, 16, pal.metal);
    px(ctx, 22, -32, 2, 12, '#ffffff');
    px(ctx, 21, -40, 4, 5, pal.metal);
    px(ctx, 22, -46, 3, 6, '#ffffff');
    px(ctx, 22, -52, 2, 6, '#ffffff');
    px(ctx, 18, -18, 10, 4, pal.accent);
  } else if (model === 'druid') {
    px(ctx, -22, -96, 6, 22, pal.accent);
    px(ctx, 16, -96, 6, 22, pal.accent);
    px(ctx, -4, -108, 8, 28, pal.glow);
    px(ctx, -9, -56, 18, 12, pal.skin);
    px(ctx, -6, -52, 4, 4, '#1a1420');
    px(ctx, 2, -52, 4, 4, '#1a1420');
    px(ctx, -5, -51, 1, 1, '#ffffff');
    px(ctx, 3, -51, 1, 1, '#ffffff');
  } else if (model === 'golem') {
    px(ctx, -28, -48, 16, 18, pal.metal);
    px(ctx, 12, -48, 16, 18, pal.metal);
    px(ctx, -12, -60, 24, 14, pal.metal);
    px(ctx, -9, -56, 7, 6, pal.glow);
    px(ctx, 2, -56, 7, 6, pal.glow);
    px(ctx, -7, -55, 4, 4, '#1a1420');
    px(ctx, 4, -55, 4, 4, '#1a1420');
    px(ctx, -6, -54, 2, 2, '#ffffff');
    px(ctx, 5, -54, 2, 2, '#ffffff');
  } else if (model === 'monk') {
    px(ctx, -16, -78, 32, 4, pal.glow);
    px(ctx, -10, -84, 20, 4, pal.accent);
    px(ctx, -5, -49, 3, 3, '#1a1420');
    px(ctx, 2, -49, 3, 3, '#1a1420');
    px(ctx, -4, -48, 1, 1, '#ffffff');
    px(ctx, 3, -48, 1, 1, '#ffffff');
  } else if (model === 'mage') {
    px(ctx, -8, -118, 16, 28, pal.primary);
    px(ctx, -4, -128, 8, 12, pal.glow);
    px(ctx, 18, -70, 6, 48, pal.metal);
    px(ctx, 16, -78, 10, 10, pal.glow);
    px(ctx, -10, -58, 20, 14, pal.skin);
    px(ctx, -7, -54, 5, 5, '#1a1420');
    px(ctx, 2, -54, 5, 5, '#1a1420');
    px(ctx, -6, -53, 2, 2, '#ffffff');
    px(ctx, 3, -53, 2, 2, '#ffffff');
  } else if (model === 'reaper') {
    px(ctx, 18, -78, 8, 56, pal.metal);
    px(ctx, 22, -86, 22, 8, pal.glow);
    px(ctx, -11, -58, 22, 18, '#f4efe4');
    px(ctx, -9, -54, 7, 7, '#1a1420');
    px(ctx, 2, -54, 7, 7, '#1a1420');
    px(ctx, -7, -52, 2, 2, pal.glow);
    px(ctx, 4, -52, 2, 2, pal.glow);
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
    px(ctx, -10, -58, 20, 12, pal.primary);
    px(ctx, -8, -55, 6, 5, '#ffefb0');
    px(ctx, 2, -55, 6, 5, '#ffefb0');
    px(ctx, -6, -54, 2, 3, '#1a1420');
    px(ctx, 4, -54, 2, 3, '#1a1420');
  } else if (model === 'bard') {
    px(ctx, 16, -48, 14, 18, pal.accent);
    px(ctx, 18, -44, 10, 10, pal.glow);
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
    px(ctx, -11, -58, 22, 14, pal.skin);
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
  if (ch.model === 'knight' && look === 'night') {
    px(ctx, -13, -44, 26, 24, '#1a2c48');
    px(ctx, -11, -42, 22, 6, '#2a4060');
    px(ctx, -8, -36, 16, 10, '#24344c');
    px(ctx, -10, -40, 20, 3, '#8aa0b8');
    px(ctx, -12, -22, 10, 8, '#2a4060');
    px(ctx, 2, -22, 10, 8, '#2a4060');
    px(ctx, -13, -14, 11, 10, '#1a2c48');
    px(ctx, 2, -14, 11, 10, '#1a2c48');
    px(ctx, -14, -8, 12, 5, '#0e1828');
    px(ctx, 2, -8, 12, 5, '#0e1828');
    px(ctx, -16, -68, 32, 12, '#2a4060');
    px(ctx, -28, -96, 6, 10, '#2a4060');
    px(ctx, 22, -96, 6, 10, '#2a4060');
    px(ctx, -32, -118, 6, 10, '#8aa0b8');
    px(ctx, 26, -118, 6, 10, '#8aa0b8');
    px(ctx, -14, -58, 28, 6, '#152033');
    px(ctx, -12, -57, 10, 4, '#d7e6f5');
    px(ctx, 2, -57, 10, 4, '#d7e6f5');
    px(ctx, -9, -56, 2, 2, '#152033');
    px(ctx, 6, -56, 2, 2, '#152033');
    px(ctx, -8, -50, 16, 5, '#2a4060');
    px(ctx, -4, -49, 8, 3, '#8aa0b8');
    px(ctx, -2, -48, 4, 2, '#d7e6f5');
    px(ctx, -8, -44, 16, 4, '#2a4060');
    px(ctx, -4, -43, 8, 2, '#8aa0b8');
    px(ctx, -2, -42, 4, 2, '#d7e6f5');
    px(ctx, -8, -38, 16, 4, '#2a4060');
    px(ctx, -4, -37, 8, 2, '#8aa0b8');
    px(ctx, -2, -36, 4, 2, '#d7e6f5');
    px(ctx, -8, -32, 16, 4, '#2a4060');
    px(ctx, -4, -31, 8, 2, '#8aa0b8');
    px(ctx, -2, -30, 4, 2, '#d7e6f5');
    px(ctx, -6, -22, 12, 6, '#2a4060');
    px(ctx, -4, -21, 8, 4, '#8aa0b8');
    px(ctx, -2, -20, 4, 2, '#d7e6f5');
    px(ctx, -16, -18, 12, 4, '#2a4060');
    px(ctx, 4, -18, 12, 4, '#2a4060');
    px(ctx, -14, -17, 8, 2, '#8aa0b8');
    px(ctx, 6, -17, 8, 2, '#d7e6f5');
    px(ctx, -14, -14, 10, 4, '#2a4060');
    px(ctx, 4, -14, 10, 4, '#2a4060');
    px(ctx, -12, -13, 6, 2, '#8aa0b8');
    px(ctx, 6, -13, 6, 2, '#d7e6f5');
    px(ctx, -12, -10, 8, 3, '#2a4060');
    px(ctx, 4, -10, 8, 3, '#2a4060');
    px(ctx, -10, -9, 5, 2, '#8aa0b8');
    px(ctx, 6, -9, 5, 2, '#d7e6f5');
    px(ctx, -10, -6, 7, 3, '#2a4060');
    px(ctx, 4, -6, 7, 3, '#2a4060');
    px(ctx, -8, -5, 4, 2, '#8aa0b8');
    px(ctx, 6, -5, 4, 2, '#d7e6f5');
    px(ctx, -8, -2, 6, 3, '#2a4060');
    px(ctx, 4, -2, 6, 3, '#2a4060');
    px(ctx, -6, 5, 5, 2, '#2a4060');
    px(ctx, 4, 5, 5, 2, '#2a4060');
    px(ctx, -18, -10, 10, 6, '#2a4060');
    px(ctx, 8, -10, 10, 6, '#2a4060');
    px(ctx, -16, -8, 6, 3, '#8aa0b8');
    px(ctx, 10, -8, 6, 3, '#d7e6f5');
    px(ctx, -6, -1, 3, 2, '#8aa0b8');
    px(ctx, 6, -1, 3, 2, '#d7e6f5');
  }
  if (ch.model === 'knight' && look === 'gilded') {
    px(ctx, -14, -58, 28, 7, '#3a2408');
    px(ctx, -11, -56, 8, 5, '#fff1b0');
    px(ctx, 3, -56, 8, 5, '#fff1b0');
    px(ctx, -9, -55, 4, 4, '#1a1420');
    px(ctx, 6, -55, 4, 4, '#1a1420');
    px(ctx, -8, -54, 2, 2, '#ffffff');
    px(ctx, 7, -54, 2, 2, '#ffffff');
    px(ctx, -8, -50, 16, 5, pal.metal);
    px(ctx, -4, -49, 8, 3, pal.accent);
    px(ctx, -2, -48, 4, 2, '#fff6d0');
    px(ctx, -8, -44, 16, 4, pal.metal);
    px(ctx, -4, -43, 8, 2, pal.accent);
    px(ctx, -2, -42, 4, 2, '#fff6d0');
    px(ctx, -8, -38, 16, 4, pal.metal);
    px(ctx, -4, -37, 8, 2, pal.accent);
    px(ctx, -2, -36, 4, 2, '#fff6d0');
    px(ctx, -8, -32, 16, 4, pal.metal);
    px(ctx, -4, -31, 8, 2, pal.accent);
    px(ctx, -2, -30, 4, 2, '#fff6d0');
    px(ctx, -6, -22, 12, 6, pal.metal);
    px(ctx, -4, -21, 8, 4, pal.accent);
    px(ctx, -2, -20, 4, 2, '#fff6d0');
    px(ctx, -16, -18, 12, 4, pal.metal);
    px(ctx, 4, -18, 12, 4, pal.metal);
    px(ctx, -14, -17, 8, 2, pal.accent);
    px(ctx, 6, -17, 8, 2, pal.glow);
    px(ctx, -14, -14, 10, 4, pal.metal);
    px(ctx, 4, -14, 10, 4, pal.metal);
    px(ctx, -12, -13, 6, 2, pal.accent);
    px(ctx, 6, -13, 6, 2, pal.glow);
    px(ctx, -12, -10, 8, 3, pal.metal);
    px(ctx, 4, -10, 8, 3, pal.metal);
    px(ctx, -10, -9, 5, 2, pal.accent);
    px(ctx, 6, -9, 5, 2, pal.glow);
    px(ctx, -10, -6, 7, 3, pal.metal);
    px(ctx, 4, -6, 7, 3, pal.metal);
    px(ctx, -8, -5, 4, 2, pal.accent);
    px(ctx, 6, -5, 4, 2, pal.glow);
    px(ctx, -8, -2, 6, 3, pal.metal);
    px(ctx, 4, -2, 6, 3, pal.metal);
    px(ctx, -6, -1, 3, 2, pal.accent);
    px(ctx, 6, -1, 3, 2, pal.glow);
    px(ctx, -6, 5, 5, 2, pal.metal);
    px(ctx, 4, 5, 5, 2, pal.metal);
  }
  if (ch.model === 'knight' && look === 'triumph') {
    px(ctx, -4, -120, 8, 28, pal.accent);
    px(ctx, -10, -108, 20, 4, pal.glow);
    px(ctx, -8, -116, 16, 4, pal.accent);
    px(ctx, -3, -124, 6, 8, pal.glow);
    px(ctx, -14, -58, 28, 7, '#101826');
    px(ctx, -11, -56, 8, 4, '#9ad0ff');
    px(ctx, 3, -56, 8, 4, '#9ad0ff');
    px(ctx, -9, -55, 3, 3, '#1a1420');
    px(ctx, 6, -55, 3, 3, '#1a1420');
    px(ctx, -8, -54, 1, 1, '#ffffff');
    px(ctx, 7, -54, 1, 1, '#ffffff');
    px(ctx, -8, -50, 16, 5, pal.metal);
    px(ctx, -4, -49, 8, 3, pal.accent);
    px(ctx, -2, -48, 4, 2, '#fff6d0');
    px(ctx, -8, -44, 16, 4, pal.metal);
    px(ctx, -4, -43, 8, 2, pal.accent);
    px(ctx, -2, -42, 4, 2, '#fff6d0');
    px(ctx, -8, -38, 16, 4, pal.metal);
    px(ctx, -4, -37, 8, 2, pal.accent);
    px(ctx, -2, -36, 4, 2, '#fff6d0');
    px(ctx, -8, -32, 16, 4, pal.metal);
    px(ctx, -4, -31, 8, 2, pal.accent);
    px(ctx, -2, -30, 4, 2, '#fff6d0');
    px(ctx, -6, -22, 12, 6, pal.metal);
    px(ctx, -4, -21, 8, 4, pal.accent);
    px(ctx, -2, -20, 4, 2, '#fff6d0');
    px(ctx, -16, -18, 12, 4, pal.metal);
    px(ctx, 4, -18, 12, 4, pal.metal);
    px(ctx, -14, -17, 8, 2, pal.accent);
    px(ctx, 6, -17, 8, 2, pal.glow);
    px(ctx, -14, -14, 10, 4, pal.metal);
    px(ctx, 4, -14, 10, 4, pal.metal);
    px(ctx, -12, -13, 6, 2, pal.accent);
    px(ctx, 6, -13, 6, 2, pal.glow);
    px(ctx, -12, -10, 8, 3, pal.metal);
    px(ctx, 4, -10, 8, 3, pal.metal);
    px(ctx, -10, -9, 5, 2, pal.accent);
    px(ctx, 6, -9, 5, 2, pal.glow);
    px(ctx, -10, -6, 7, 3, pal.metal);
    px(ctx, 4, -6, 7, 3, pal.metal);
    px(ctx, -8, -5, 4, 2, pal.accent);
    px(ctx, 6, -5, 4, 2, pal.glow);
    px(ctx, -8, -2, 6, 3, pal.metal);
    px(ctx, 4, -2, 6, 3, pal.metal);
    px(ctx, -6, -1, 3, 2, pal.accent);
    px(ctx, 6, -1, 3, 2, pal.glow);
    px(ctx, -6, 5, 5, 2, pal.metal);
    px(ctx, 4, 5, 5, 2, pal.metal);
  }
  if (ch.model === 'king' && look === 'exile') {
    px(ctx, -18, -78, 36, 14, '#2c2644');
    px(ctx, -16, -92, 8, 18, '#3a3458');
    px(ctx, 8, -92, 8, 18, '#3a3458');
    px(ctx, -6, -102, 12, 28, '#4a4468');
    px(ctx, -20, -86, 6, 12, '#3a3458');
    px(ctx, 14, -86, 6, 12, '#3a3458');
    px(ctx, -16, -80, 32, 3, '#5a5478');
    px(ctx, -5, -112, 10, 16, '#3a3458');
    px(ctx, -4, -126, 8, 16, '#4a4468');
    px(ctx, -5, -140, 10, 16, '#3a3458');
    px(ctx, -4, -150, 8, 12, '#5a5478');
    px(ctx, -2, -154, 4, 6, '#6a6488');
    px(ctx, -3, -146, 6, 8, '#4a4468');
    px(ctx, -11, -58, 22, 14, pal.skin);
    px(ctx, -9, -55, 5, 5, '#1a1420');
    px(ctx, 4, -55, 5, 5, '#1a1420');
    px(ctx, -8, -54, 2, 2, '#ffffff');
    px(ctx, 5, -54, 2, 2, '#ffffff');
    px(ctx, -5, -48, 10, 4, pal.skin);
    px(ctx, -2, -47, 4, 3, '#3a3458');
    px(ctx, -1, -46, 2, 2, '#5a5478');
    px(ctx, -5, -42, 10, 3, pal.skin);
    px(ctx, -3, -41, 6, 2, '#3a3458');
    px(ctx, -1, -40, 2, 1, '#5a5478');
    px(ctx, -5, -36, 10, 3, pal.skin);
    px(ctx, -3, -35, 6, 2, '#3a3458');
    px(ctx, -1, -34, 2, 1, '#5a5478');
    px(ctx, -5, -30, 10, 3, pal.skin);
    px(ctx, -3, -29, 6, 2, '#3a3458');
    px(ctx, -1, -28, 2, 1, '#5a5478');
  }
  if (ch.model === 'rogue' && look === 'obsidian') {
    px(ctx, -20, -74, 40, 22, shade(pal.secondary, -22));
    px(ctx, -16, -62, 32, 12, pal.primary);
    px(ctx, -18, -78, 36, 6, pal.secondary);
    px(ctx, -8, -88, 16, 12, pal.secondary);
    px(ctx, -4, -96, 8, 10, pal.primary);
    px(ctx, -10, -56, 20, 16, pal.skin);
    px(ctx, -8, -44, 16, 6, pal.skin);
    px(ctx, -9, -52, 4, 4, '#1a1420');
    px(ctx, 5, -52, 4, 4, '#1a1420');
    px(ctx, -8, -51, 1, 1, '#ffffff');
    px(ctx, 6, -51, 1, 1, '#ffffff');
    px(ctx, -4, -42, 8, 2, shade(pal.skin, -30));
    px(ctx, -5, -46, 10, 4, pal.skin);
    px(ctx, -2, -45, 4, 3, shade(pal.skin, -20));
    px(ctx, -1, -44, 2, 2, pal.glow);
    px(ctx, -5, -40, 10, 3, pal.skin);
    px(ctx, -3, -39, 6, 2, shade(pal.skin, -28));
    px(ctx, -1, -38, 2, 1, pal.glow);
    px(ctx, -5, -34, 10, 3, pal.skin);
    px(ctx, -3, -33, 6, 2, shade(pal.skin, -28));
    px(ctx, -1, -32, 2, 1, pal.glow);
    px(ctx, -5, -28, 10, 3, pal.skin);
    px(ctx, -3, -27, 6, 2, shade(pal.skin, -28));
    px(ctx, -1, -26, 2, 1, pal.glow);
  }
  if (ch.model === 'rogue' && look === 'mythic') {
    px(ctx, -20, -74, 40, 22, shade(pal.secondary, -22));
    px(ctx, -16, -62, 32, 12, pal.primary);
    px(ctx, -18, -78, 36, 6, pal.secondary);
    px(ctx, -8, -88, 16, 12, pal.secondary);
    px(ctx, -4, -96, 8, 10, pal.primary);
    px(ctx, -6, -102, 12, 8, pal.accent);
    px(ctx, -10, -98, 20, 4, pal.glow);
    px(ctx, -8, -108, 16, 6, pal.accent);
    px(ctx, -4, -114, 8, 6, pal.glow);
    px(ctx, -10, -56, 20, 16, pal.skin);
    px(ctx, -8, -44, 16, 6, pal.skin);
    px(ctx, -9, -52, 4, 4, '#1a1420');
    px(ctx, 5, -52, 4, 4, '#1a1420');
    px(ctx, -8, -51, 1, 1, '#ffffff');
    px(ctx, 6, -51, 1, 1, '#ffffff');
    px(ctx, -4, -42, 8, 2, shade(pal.skin, -30));
    px(ctx, -5, -46, 10, 4, pal.skin);
    px(ctx, -2, -45, 4, 3, shade(pal.skin, -20));
    px(ctx, -1, -44, 2, 2, pal.glow);
    px(ctx, -5, -40, 10, 3, pal.skin);
    px(ctx, -3, -39, 6, 2, shade(pal.skin, -28));
    px(ctx, -1, -38, 2, 1, pal.glow);
    px(ctx, -5, -34, 10, 3, pal.skin);
    px(ctx, -3, -33, 6, 2, shade(pal.skin, -28));
    px(ctx, -1, -32, 2, 1, pal.glow);
    px(ctx, -5, -28, 10, 3, pal.skin);
    px(ctx, -3, -27, 6, 2, shade(pal.skin, -28));
    px(ctx, -1, -26, 2, 1, pal.glow);
  }
  if (ch.model === 'rogue' && look !== 'default') {
    px(ctx, -28, -36, 6, 20, shade(pal.metal, -18));
    px(ctx, -27, -34, 4, 16, pal.metal);
    px(ctx, -26, -32, 2, 12, '#ffffff');
    px(ctx, -27, -40, 4, 5, pal.metal);
    px(ctx, -26, -46, 3, 6, '#ffffff');
    px(ctx, -26, -52, 2, 6, '#ffffff');
    px(ctx, -30, -18, 10, 4, pal.accent);
    px(ctx, 20, -36, 6, 20, shade(pal.metal, -18));
    px(ctx, 21, -34, 4, 16, pal.metal);
    px(ctx, 22, -32, 2, 12, '#ffffff');
    px(ctx, 21, -40, 4, 5, pal.metal);
    px(ctx, 22, -46, 3, 6, '#ffffff');
    px(ctx, 22, -52, 2, 6, '#ffffff');
    px(ctx, 18, -18, 10, 4, pal.accent);
    px(ctx, -10, -56, 20, 16, pal.skin);
    px(ctx, -8, -44, 16, 6, pal.skin);
    px(ctx, -9, -52, 4, 4, '#1a1420');
    px(ctx, 5, -52, 4, 4, '#1a1420');
    px(ctx, -8, -51, 1, 1, '#ffffff');
    px(ctx, 6, -51, 1, 1, '#ffffff');
    px(ctx, -4, -42, 8, 2, shade(pal.skin, -30));
    px(ctx, -5, -46, 10, 4, pal.skin);
    px(ctx, -2, -45, 4, 3, shade(pal.skin, -20));
    px(ctx, -1, -44, 2, 2, pal.glow);
    px(ctx, -5, -40, 10, 3, pal.skin);
    px(ctx, -3, -39, 6, 2, shade(pal.skin, -28));
    px(ctx, -1, -38, 2, 1, pal.glow);
    px(ctx, -5, -34, 10, 3, pal.skin);
    px(ctx, -3, -33, 6, 2, shade(pal.skin, -28));
    px(ctx, -1, -32, 2, 1, pal.glow);
    px(ctx, -5, -28, 10, 3, pal.skin);
    px(ctx, -3, -27, 6, 2, shade(pal.skin, -28));
    px(ctx, -1, -26, 2, 1, pal.glow);
  }
  if (ch.model === 'rogue') {
    px(ctx, -34, -80, 16, 30, pal.secondary);
    px(ctx, 18, -80, 16, 30, pal.secondary);
    px(ctx, -18, -76, 36, 16, pal.secondary);
    px(ctx, -14, -64, 28, 10, pal.primary);
    px(ctx, -10, -56, 20, 16, pal.skin);
    px(ctx, -8, -44, 16, 6, pal.skin);
    px(ctx, -9, -52, 4, 4, '#1a1420');
    px(ctx, 5, -52, 4, 4, '#1a1420');
    px(ctx, -8, -51, 1, 1, '#ffffff');
    px(ctx, 6, -51, 1, 1, '#ffffff');
    px(ctx, -4, -42, 8, 2, shade(pal.skin, -30));
    px(ctx, -28, -36, 6, 20, shade(pal.metal, -18));
    px(ctx, -27, -34, 4, 16, pal.metal);
    px(ctx, -26, -32, 2, 12, '#ffffff');
    px(ctx, -27, -40, 4, 5, pal.metal);
    px(ctx, -26, -46, 3, 6, '#ffffff');
    px(ctx, -26, -52, 2, 6, '#ffffff');
    px(ctx, -30, -18, 10, 4, pal.accent);
    px(ctx, 20, -36, 6, 20, shade(pal.metal, -18));
    px(ctx, 21, -34, 4, 16, pal.metal);
    px(ctx, 22, -32, 2, 12, '#ffffff');
    px(ctx, 21, -40, 4, 5, pal.metal);
    px(ctx, 22, -46, 3, 6, '#ffffff');
    px(ctx, 22, -52, 2, 6, '#ffffff');
    px(ctx, 18, -18, 10, 4, pal.accent);
  }
  if (ch.model === 'archer') {
    for (let i = 0; i <= 22; i++) {
      const y = -78 + i * 4;
      const t = (i - 11) / 11;
      const x = 18 + Math.round((1 - t * t) * 16);
      px(ctx, x, y, 5, 5, '#1a1840');
    }
    for (let i = 0; i <= 22; i++) {
      const y = -77 + i * 4;
      const t = (i - 11) / 11;
      const x = 19 + Math.round((1 - t * t) * 16);
      px(ctx, x, y, 3, 4, i % 4 === 0 ? pal.glow : pal.metal);
    }
    px(ctx, 19, -76, 2, 82, '#ffffff');
    px(ctx, 18, -78, 4, 3, pal.accent);
    px(ctx, 18, 6, 4, 3, pal.accent);
    px(ctx, -10, -56, 20, 14, pal.skin);
    px(ctx, -7, -52, 5, 5, '#1a1420');
    px(ctx, 2, -52, 5, 5, '#1a1420');
    px(ctx, -6, -51, 2, 2, '#ffffff');
    px(ctx, 3, -51, 2, 2, '#ffffff');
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
  const scale = tall ? (ch.model === 'rogue' ? 2.22 : ch.model === 'mage' ? 1.72 : high ? 1.90 : wide ? 2.04 : 2.16) : (ch.model === 'rogue' ? 1.04 : high ? 0.84 : wide ? 0.92 : 1.00);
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

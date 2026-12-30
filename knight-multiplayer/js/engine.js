'use strict';

const GRAV = 1750;
const VIEW_W = 1280;
const VIEW_H = 720;
const VIEW_DRAW_H = 980;
const VIEW_PAD_Y = VIEW_DRAW_H - VIEW_H;

function tileAt(map, tx, ty) {
  if (ty < 0 || ty >= MAP_H || tx < 0 || tx >= MAP_W) return 1;
  return map[ty][tx];
}
function solidAt(map, x, y) {
  const t = tileAt(map, Math.floor(x / TILE), Math.floor(y / TILE));
  return t === 1 || t === 2 || t === 3 || t === 5 || t === 6 || t === 7 || t === 8;
}
function isThinPlatformTile(t) {
  return t === 2 || t === 3 || t === 5 || t === 6 || t === 7;
}
function passThroughPlatform(map, x, y, feetY, dropT, vy) {
  const ty = Math.floor(y / TILE);
  const t = tileAt(map, Math.floor(x / TILE), ty);
  if (!isThinPlatformTile(t)) return false;
  if (feetY > (ty + 1) * TILE) return true;
  if ((vy || 0) < 0 && feetY > ty * TILE) return true;
  return (dropT || 0) > 0 && ty < MAP_H - 3;
}
function passUpThroughPlatform(map, x, y, feetY, dropT, vy) {
  if (passThroughPlatform(map, x, y, feetY, dropT, vy)) return true;
  const ty = Math.floor(y / TILE);
  const t = tileAt(map, Math.floor(x / TILE), ty);
  return isThinPlatformTile(t) && feetY > (ty + 1) * TILE;
}
function nearArenaWall(f) {
  return f.x <= TILE + 96 + 40 || f.x >= VIEW_W - TILE - 96 - 40;
}
function standingOnThinPlatform(map, f) {
  return [f.x, f.x - 8, f.x + 8].some((x) => {
    const ty = Math.floor((f.y + 1) / TILE);
    return isThinPlatformTile(tileKind(map, x, f.y + 1)) && ty < MAP_H - 3;
  });
}
function hangingOnLedge(f) {
  return !!(f && (f.ledgeGrab || (f.ledgeActT || 0) > 0));
}
function foeHasGuard(o) {
  return !!(o && ((o.shield || 0) > 0 || (o.armor || 0) > 0.2));
}
function nearbyGuardedFoe(state, f, dist) {
  return state.fighters.find((o) => o !== f && o.alive && foeHasGuard(o) && Math.abs(o.x - f.x) < dist);
}
function foeIsDashing(o) {
  return !!(o && (o.dashT || 0) > 0);
}
function nearbyDashingFoe(state, f, dist) {
  return state.fighters.find((o) => o !== f && o.alive && foeIsDashing(o) && Math.abs(o.x - f.x) < dist);
}
function foeIsAttacking(o) {
  return !!(o && (o.slashT || 0) > 0);
}
function nearbyAttackingFoe(state, f, dist) {
  return state.fighters.find((o) => o !== f && o.alive && foeIsAttacking(o) && Math.abs(o.x - f.x) < dist);
}
function foeIsCastingSkill(o) {
  return !!(o && (o.skillCastT || 0) > 0);
}
function nearbySkillFoe(state, f, dist) {
  return state.fighters.find((o) => o !== f && o.alive && foeIsCastingSkill(o) && Math.abs(o.x - f.x) < dist);
}
function foeIsCastingUlt(o) {
  return !!(o && (o.ultCastT || 0) > 0);
}
function nearbyUltFoe(state, f, dist) {
  return state.fighters.find((o) => o !== f && o.alive && foeIsCastingUlt(o) && Math.abs(o.x - f.x) < dist);
}
function foeJustLanded(o) {
  return !!(o && (o.landT || 0) > 0);
}
function nearbyLandedFoe(state, f, dist) {
  return state.fighters.find((o) => o !== f && o.alive && foeJustLanded(o) && Math.abs(o.x - f.x) < dist);
}
function canLandOn(map, x, y, f) {
  if (!solidAt(map, x, y)) return false;
  if ((f.dropT || 0) > 0) {
    const ty = Math.floor(y / TILE);
    if (isThinPlatformTile(tileKind(map, x, y)) && ty < MAP_H - 3) return false;
  }
  return true;
}
function tileKind(map, x, y) {
  return tileAt(map, Math.floor(x / TILE), Math.floor(y / TILE));
}
function findLedge(map, f, dir) {
  if (!dir) return null;
  const probeX = f.x + dir * (f.w / 2 + 5);
  const handY = f.y - Math.min(52, f.h * 0.62);
  for (let i = -10; i <= 14; i += 2) {
    const y = handY + i;
    const tx = Math.floor(probeX / TILE);
    const ty = Math.floor(y / TILE);
    const t = tileAt(map, tx, ty);
    if (!isThinPlatformTile(t) || ty >= MAP_H - 3) continue;
    const platTop = ty * TILE;
    if (f.y < platTop + 18 || f.y > platTop + f.h + 10) continue;
    const innerX = dir > 0 ? tx * TILE + 4 : (tx + 1) * TILE - 4;
    if (!isThinPlatformTile(tileKind(map, innerX, platTop + 2))) continue;
    const outerX = dir > 0 ? tx * TILE - 2 : (tx + 1) * TILE + 2;
    if (isThinPlatformTile(tileKind(map, outerX, platTop + 2))) continue;
    const hangX = dir > 0 ? tx * TILE - f.w / 2 - 1 : (tx + 1) * TILE + f.w / 2 + 1;
    const hangY = platTop + Math.round(f.h * 0.58);
    return { dir, platTop, hangX, hangY };
  }
  return null;
}

function settleSpawn(map, sp, h) {
  const f = { x: sp.x, y: sp.y, w: 24, h: h || 86, vx: 0, vy: 0 };
  f.x = Math.max(TILE + 112, Math.min(VIEW_W - TILE - 112, f.x));
  const onFloor = () => solidAt(map, f.x, f.y + 1) || solidAt(map, f.x - 8, f.y + 1) || solidAt(map, f.x + 8, f.y + 1);
  for (let i = 0; i < 140 && !onFloor(); i++) f.y += 2;
  if (onFloor()) f.y = Math.floor((f.y + 1) / TILE) * TILE;
  return { x: f.x, y: f.y };
}

function spawnPoints(arena) {
  if (arena && arena.id === 'temple') {
    return [
      { x: 4 * TILE + 16, y: 15 * TILE },
      { x: 35 * TILE + 16, y: 15 * TILE },
      { x: 13 * TILE + 16, y: 15 * TILE },
      { x: 26 * TILE + 16, y: 15 * TILE },
      { x: 19 * TILE + 16, y: 13 * TILE }
    ];
  }
  if (arena && arena.id === 'citadel') {
    return [
      { x: 6 * TILE + 16, y: (MAP_H - 3) * TILE },
      { x: 33 * TILE + 16, y: (MAP_H - 3) * TILE },
      { x: 15 * TILE + 16, y: (MAP_H - 3) * TILE },
      { x: 24 * TILE + 16, y: (MAP_H - 3) * TILE },
      { x: 19 * TILE + 16, y: 14 * TILE }
    ];
  }
  if (arena && arena.id === 'graveyard') {
    return [
      { x: 6 * TILE + 16, y: (MAP_H - 3) * TILE },
      { x: 33 * TILE + 16, y: (MAP_H - 3) * TILE },
      { x: 15 * TILE + 16, y: (MAP_H - 3) * TILE },
      { x: 24 * TILE + 16, y: (MAP_H - 3) * TILE },
      { x: 20 * TILE + 16, y: (MAP_H - 3) * TILE }
    ];
  }
  if (arena && arena.id === 'caldera') {
    return [
      { x: 5 * TILE + 16, y: (MAP_H - 3) * TILE },
      { x: 34 * TILE + 16, y: (MAP_H - 3) * TILE },
      { x: 14 * TILE + 16, y: (MAP_H - 3) * TILE },
      { x: 25 * TILE + 16, y: (MAP_H - 3) * TILE },
      { x: 19 * TILE + 16, y: (MAP_H - 3) * TILE }
    ];
  }
  if (arena && arena.id === 'foundry') {
    return [
      { x: 5 * TILE + 16, y: (MAP_H - 3) * TILE },
      { x: 34 * TILE + 16, y: (MAP_H - 3) * TILE },
      { x: 14 * TILE + 16, y: (MAP_H - 3) * TILE },
      { x: 25 * TILE + 16, y: (MAP_H - 3) * TILE },
      { x: 19 * TILE + 16, y: (MAP_H - 3) * TILE }
    ];
  }
  return [
    { x: 6 * TILE + 16, y: (MAP_H - 3) * TILE },
    { x: 33 * TILE + 16, y: (MAP_H - 3) * TILE },
    { x: 15 * TILE + 16, y: (MAP_H - 3) * TILE },
    { x: 24 * TILE + 16, y: (MAP_H - 3) * TILE },
    { x: 20 * TILE + 16, y: (MAP_H - 3) * TILE }
  ];
}

function makeFighter(opts) {
  const ch = charById(opts.charId);
  const sp = opts.spawn || spawnPoints()[0];
  const bulk = ch.model === 'golem' || ch.model === 'magma' ? 30 : ch.model === 'paladin' || ch.model === 'king' ? 26 : 24;
  return {
    id: opts.id,
    name: opts.name,
    charId: ch.id,
    skinId: opts.skinId || skinsFor(ch.id)[0].id,
    team: opts.team || 0,
    ai: !!opts.ai,
    local: !!opts.local,
    x: sp.x,
    y: sp.y,
    vx: 0,
    vy: 0,
    facing: opts.facing || 1,
    w: bulk,
    h: ch.model === 'lancer' || ch.model === 'knight' || ch.model === 'paladin' || ch.model === 'king' ? 86 : ch.model === 'golem' || ch.model === 'magma' ? 80 : 78,
    hp: ch.hp,
    maxHp: ch.hp,
    alive: true,
    onGround: false,
    jumps: 0,
    pose: 'idle',
    anim: 0,
    slashT: 0,
    skillCastT: 0,
    ultCastT: 0,
    landT: 0,
    dashT: 0,
    skillCd: 0,
    ultCd: 0,
    atkCd: 0,
    invuln: 0,
    stun: 0,
    slow: 0,
    freeze: 0,
    poison: 0,
    burn: 0,
    shield: 0,
    armor: 0,
    stealth: 0,
    buff: 0,
    reflect: 0,
    combo: 0,
    shots: 0,
    kills: 0,
    coyote: 0,
    prevVy: 0,
    frost: 0,
    chargeReady: 0,
    hornMark: 0,
    stormBuff: 0,
    chargeShot: 0,
    stillT: 0,
    iceWall: 0,
    iceTrail: 0,
    stormMark: 0,
    heat: 0,
    hammerReady: 0,
    bleed: 0,
    overheat: 0,
    ventCd: 0,
    stitchT: 0,
    stitchStill: 0,
    lionRoar: 0,
    coalReady: 0,
    iceSkate: 0,
    skateStill: 0,
    stoneWallCd: 0,
    qiDash: 0,
    wasAir: false,
    spinSlash: 0,
    echoSlash: 0,
    slamReady: 0,
    leapReady: 0,
    bannerLeap: 0,
    fastFalling: false,
    dropT: 0,
    dropLandReady: false,
    wallSliding: false,
    ledgeGrab: 0,
    ledgeCd: 0,
    ledgeActT: 0,
    ledgeX: 0,
    ledgeY: 0,
    ledgeTop: 0,
    dashJumpReady: false,
    dashJumpLandT: 0,
    dashJumpLandDropReady: false,
    dashJumpLandDropLandT: 0,
    dashJumpLandDropLandDropReady: false,
    dashJumpLandDropLandDropLandT: 0,
    dashJumpLandDropLandDropLandDropReady: false,
    dashJumpLandDropLandDropLandDropLandT: 0
  };
}

function maxJumps(f) {
  return charById(f.charId).passive.name === '三疊跳' ? 3 : 2;
}

let world = null;

function hurt(target, amount, src, knock) {
  if (!target.alive || target.invuln > 0) return;
  if (target.reflect > 0 && src && src !== target) {
    hurt(src, Math.ceil(amount * 0.45), target, 80);
    if (charById(target.charId).id === 'crystal-guard') target.hp = Math.min(target.maxHp, target.hp + 2);
  }
  let dmg = amount;
  if (target.armor > 0) dmg *= 0.6;
  if (target.shield > 0) {
    target.shield -= dmg;
    dmg *= 0.25;
    if (target.shield < 0) target.shield = 0;
  }
  if (src && charById(src.charId).id === 'solar-cleric' && target.hp < target.maxHp * 0.4) dmg *= 1.25;
  if (src && charById(src.charId).id === 'shadow-rogue') {
    const behind = (src.facing > 0 && src.x < target.x) || (src.facing < 0 && src.x > target.x);
    if (behind) {
      dmg *= 1.4;
      target.bleed = Math.max(target.bleed || 0, 2.2);
    }
  }
  if (src && charById(src.charId).id === 'storm-archer' && (target.stormMark || 0) > 0) {
    if (world) addZone(world, { x: target.x - 12, y: target.y - 120, w: 24, h: 120, life: 0.28, dmg: 5, owner: src, kind: 'bolt', color: '#ffe56a' });
    else dmg += 5;
    target.stormMark = 0;
  }
  if (src && charById(src.charId).id === 'frost-lancer' && (target.freeze || 0) > 0) {
    dmg += 5;
    target.freeze = 0;
    if (world) {
      addProj(world, { x: target.x, y: target.y - 24, vx: src.facing * 220, vy: -90, owner: src, dmg: 4, color: '#d7f6ff', life: 0.4, w: 7, h: 7, kind: 'ice' });
      addProj(world, { x: target.x, y: target.y - 18, vx: -src.facing * 160, vy: -40, owner: src, dmg: 3, color: '#ffffff', life: 0.35, w: 6, h: 6, kind: 'ice' });
      addZone(world, { x: target.x - 16, y: target.y - 36, w: 32, h: 28, life: 0.22, dmg: 3, owner: src, kind: 'ice', color: '#ffffff' });
    }
  }
  if (src && src.buff > 0) dmg *= 1.25;
  if (src && src.stealth > 0) dmg *= 1.35;
  target.hp -= Math.max(1, Math.round(dmg));
  target.invuln = 0.18;
  const dir = src ? Math.sign(target.x - src.x) || src.facing : 1;
  const resist = charById(target.charId).id === 'iron-golem' ? 0.45 : 1;
  target.vx += dir * (knock || 180) * resist;
  target.vy -= 80;
  if (src && charById(src.charId).id === 'frost-lancer') {
    target.slow = Math.max(target.slow, 0.8);
    target.frost = (target.frost || 0) + 1;
    if (target.frost >= 3) {
      target.freeze = Math.max(target.freeze, 0.42);
      target.frost = 0;
    }
  }
  if (src && charById(src.charId).id === 'venom-assassin') {
    target.poison = Math.max(target.poison, (target.poison || 0) > 0.4 ? 3.2 : 2.4);
    target.slow = Math.max(target.slow, 0.35);
  }
  if (charById(target.charId).id === 'crystal-guard' && src && src !== target) {
    src.hp -= 2;
    if (src.hp <= 0) {
      src.hp = 0;
      src.alive = false;
    }
  }
  if (target.hp <= 0) {
    target.hp = 0;
    target.alive = false;
    if (src) {
      src.kills += 1;
      if (charById(src.charId).id === 'bone-reaper') src.hp = Math.min(src.maxHp, src.hp + 18);
    }
  }
}

function addProj(state, p) {
  state.projectiles.push(Object.assign({
    x: 0, y: 0, vx: 0, vy: 0, w: 10, h: 6, life: 1.2, dmg: 8, owner: null,
    color: '#fff', grav: 0, bounce: 0, kind: 'shot'
  }, p));
}

function addZone(state, z) {
  state.zones.push(Object.assign({ x: 0, y: 0, w: 40, h: 20, life: 1, dmg: 0, owner: null, kind: 'zone', color: '#fff' }, z));
}

function melee(state, f, range, dmg, knock, onHit) {
  const hx = f.facing > 0 ? f.x : f.x - range;
  for (const o of state.fighters) {
    if (o === f || !o.alive) continue;
    if (o.x + o.w > hx && o.x < hx + range && Math.abs((o.y - o.h / 2) - (f.y - f.h / 2)) < 36) {
      hurt(o, dmg, f, knock);
      if (onHit) onHit(o);
    }
  }
}

function nearestEnemy(state, f) {
  let best = null, bd = 1e9;
  for (const o of state.fighters) {
    if (o === f || !o.alive) continue;
    const d = Math.hypot(o.x - f.x, o.y - f.y);
    if (d < bd) { bd = d; best = o; }
  }
  return best;
}

function useAttack(state, f) {
  if (!f.alive || f.atkCd > 0 || f.stun > 0 || f.freeze > 0) return;
  const id = f.charId;
  f.pose = 'slash';
  f.slashT = 0.22;
  f.atkCd = 0.38;
  if (id === 'storm-archer') {
    f.shots += 1;
    const gliding = !f.onGround && f.vy > 0;
    const charged = (f.chargeShot || 0) > 0.7 || gliding;
    f.chargeShot = 0;
    addProj(state, { x: f.x + f.facing * 16, y: f.y - 30, vx: f.facing * (charged ? 760 : f.stormBuff > 0 ? 680 : 560), vy: charged ? -6 : -18, owner: f, dmg: charged ? 13 : f.stormBuff > 0 ? 9 : 7, color: charged ? '#ffffff' : '#c9b6ff', life: charged ? 1.35 : 1.15, kind: 'arrow', w: charged ? 18 : 14, h: 4, bounce: 1, pierce: charged ? 2 : 0, charged: charged ? 1 : 0 });
    if (charged) {
      addZone(state, { x: f.facing > 0 ? f.x + 16 : f.x - 48, y: f.y - 40, w: 32, h: 12, life: 0.18, dmg: 0, owner: f, kind: 'bolt', color: '#ffffff' });
      addZone(state, { x: f.facing > 0 ? f.x + 70 : f.x - 110, y: f.y - 48, w: 40, h: 36, life: 0.7, dmg: 4, owner: f, kind: 'bolt', color: '#ffe56a' });
    }
    addZone(state, { x: f.x + f.facing * 10, y: f.y - 34, w: 18, h: 8, life: 0.12, dmg: 0, owner: f, kind: 'spark', color: '#ffe56a' });
    addZone(state, { x: f.facing > 0 ? f.x + 18 : f.x - 36, y: f.y - 38, w: 18, h: 10, life: 0.16, dmg: 0, owner: f, kind: 'bolt', color: '#ffe56a' });
    if (charged && !f.onGround) {
      addProj(state, { x: f.x, y: f.y - 18, vx: f.facing * 80, vy: 340, owner: f, dmg: 6, color: '#ffffff', life: 0.7, kind: 'arrow', w: 4, h: 12, pierce: 1, charged: 1 });
      addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffe56a' });
    }
    if (charged && (f.stormBuff || 0) > 0) {
      addProj(state, { x: f.x + f.facing * 18, y: f.y - 34, vx: f.facing * 620, vy: -28, owner: f, dmg: 5, color: '#ffe56a', life: 0.9, kind: 'arrow', w: 12, h: 4, pierce: 2, charged: 1 });
      addZone(state, { x: f.facing > 0 ? f.x + 20 : f.x - 52, y: f.y - 42, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
    }
    if (!charged && (f.stormBuff || 0) > 0) {
      addProj(state, { x: f.x + f.facing * 16, y: f.y - 26, vx: f.facing * 600, vy: 8, owner: f, dmg: 4, color: '#ffe56a', life: 0.8, kind: 'arrow', w: 10, h: 4, pierce: 1 });
      addZone(state, { x: f.facing > 0 ? f.x + 16 : f.x - 44, y: f.y - 36, w: 28, h: 12, life: 0.16, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
    }
    if (!charged && !f.onGround && (f.stormBuff || 0) > 0) {
      addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 4, color: '#ffffff', life: 0.6, kind: 'arrow', w: 4, h: 12, pierce: 1 });
      addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.18, dmg: 3, owner: f, kind: 'bolt', color: '#ffe56a' });
    }
    if (f.shots % 3 === 0) {
      const n = nearestEnemy(state, f);
      if (n) {
        addProj(state, { x: f.x, y: f.y - 30, vx: Math.sign(n.x - f.x) * 460, vy: -50, owner: f, dmg: 6, color: '#ffe56a', kind: 'chain', w: 12, h: 5, chain: 1 });
        addZone(state, { x: Math.min(f.x, n.x), y: Math.min(f.y, n.y) - 36, w: Math.abs(n.x - f.x) || 18, h: 8, life: 0.16, dmg: 0, owner: f, kind: 'slash', color: '#ffe56a' });
      }
    }
    if (!f.onGround) {
      addProj(state, { x: f.x + f.facing * 12, y: f.y - 34, vx: f.facing * 520, vy: -70, owner: f, dmg: 5, color: '#ffe56a', life: 0.8, kind: 'arrow', w: 12, h: 4, pierce: 1 });
      addProj(state, { x: f.x + f.facing * 12, y: f.y - 26, vx: f.facing * 500, vy: 40, owner: f, dmg: 5, color: '#c9b6ff', life: 0.8, kind: 'arrow', w: 12, h: 4, pierce: 1 });
      addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 60, vy: 280, owner: f, dmg: 4, color: '#ffffff', life: 0.55, kind: 'arrow', w: 4, h: 12, pierce: 1 });
      addZone(state, { x: f.x - 18, y: f.y - 10, w: 36, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffe56a' });
    }
  } else if (id === 'tide-mage') {
    const puddle = state.zones.some((z) => z.owner === f && z.kind === 'freeze' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    addProj(state, { x: f.x + f.facing * 14, y: f.y - 28, vx: f.facing * (puddle ? 440 : 380), owner: f, dmg: puddle ? 10 : 8, color: '#7ae0ff', w: puddle ? 16 : 12, h: puddle ? 16 : 12 });
    addProj(state, { x: f.x + f.facing * 10, y: f.y - 22, vx: f.facing * 220, vy: -40, owner: f, dmg: 3, color: '#b8f4ff', life: 0.4, w: 6, h: 6 });
    addZone(state, { x: f.facing > 0 ? f.x + 16 : f.x - 28, y: f.y - 34, w: 12, h: 10, life: 0.14, dmg: 0, owner: f, kind: 'spark', color: '#b8f4ff' });
    addZone(state, { x: f.facing > 0 ? f.x + 28 : f.x - 48, y: f.y - 18, w: 20, h: 12, life: 0.8, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
    if (puddle) addProj(state, { x: f.x + f.facing * 16, y: f.y - 24, vx: f.facing * 280, vy: -20, owner: f, dmg: 3, color: '#b8f4ff', life: 0.4, w: 7, h: 7 });
    if (!f.onGround) addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.6, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  } else if (id === 'solar-cleric') {
    addProj(state, { x: f.x + f.facing * 14, y: f.y - 30, vx: f.facing * 460, owner: f, dmg: 8, color: '#ffe98a' });
    addZone(state, { x: f.facing > 0 ? f.x + 18 : f.x - 30, y: f.y - 36, w: 12, h: 12, life: 0.14, dmg: 0, owner: f, kind: 'spark', color: '#fff6d0' });
    addZone(state, { x: f.x - 14, y: f.y - 12, w: 28, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
    if (f.hp < f.maxHp) f.hp = Math.min(f.maxHp, f.hp + 1);
    if ((f.buff || 0) > 0) addZone(state, { x: f.facing > 0 ? f.x + 20 : f.x - 40, y: f.y - 36, w: 20, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'beam', color: '#fff6d0' });
    if (!f.onGround) addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.7, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  } else if (id === 'phantom-bard') {
    addProj(state, { x: f.x + f.facing * 12, y: f.y - 28, vx: f.facing * 340, vy: -80, owner: f, dmg: 7, color: '#f0a0ff', bounce: 1, grav: 200 });
    addProj(state, { x: f.x + f.facing * 8, y: f.y - 22, vx: f.facing * 260, vy: -20, owner: f, dmg: 3, color: '#ffe08a', bounce: 1, grav: 180, life: 0.8 });
    addZone(state, { x: f.x - 28, y: f.y - 48, w: 56, h: 24, life: 0.22, dmg: 0, owner: f, kind: 'slash', color: '#f0a0ff' });
    const echo = nearestEnemy(state, f);
    if (echo) addProj(state, { x: f.x, y: f.y - 26, vx: Math.sign(echo.x - f.x) * 240, vy: -40, owner: f, dmg: 3, color: '#ffe08a', bounce: 1, grav: 160, life: 0.7 });
    if (echo && (echo.slow || 0) > 0.3) addProj(state, { x: f.x, y: f.y - 30, vx: Math.sign(echo.x - f.x) * 280, vy: -20, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 140, life: 0.7 });
    if (!f.onGround) addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 220, vy: -50, owner: f, dmg: 3, color: '#ffe08a', bounce: 1, grav: 160, life: 0.55 });
  } else if (id === 'void-walker') {
    addProj(state, { x: f.x + f.facing * 12, y: f.y - 30, vx: f.facing * 400, owner: f, dmg: 8, color: '#9a7aff' });
    addZone(state, { x: f.facing > 0 ? f.x + 14 : f.x - 26, y: f.y - 36, w: 12, h: 12, life: 0.16, dmg: 0, owner: f, kind: 'spark', color: '#7af0ff' });
    addZone(state, { x: f.x + f.facing * 28 - 16, y: f.y - 40, w: 32, h: 28, life: 0.35, dmg: 0, owner: f, kind: 'well', color: '#9a7aff' });
    addZone(state, { x: f.facing > 0 ? f.x + 36 : f.x - 56, y: f.y - 44, w: 20, h: 20, life: 0.28, dmg: 3, owner: f, kind: 'well', color: '#7af0ff' });
    if (!f.onGround) addZone(state, { x: f.x - 18, y: f.y - 36, w: 36, h: 28, life: 0.28, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
    if (!f.onGround) addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'well', color: '#7af0ff' });
  } else if (id === 'bloom-alchemist') {
    addProj(state, { x: f.x + f.facing * 10, y: f.y - 34, vx: f.facing * 280, vy: -220, owner: f, dmg: 9, color: '#9dffb0', grav: 700, kind: 'flask' });
    addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 20, y: f.y - 36, w: 12, h: 10, life: 0.12, dmg: 0, owner: f, kind: 'spark', color: '#ffb0d0' });
    addZone(state, { x: f.facing > 0 ? f.x + 18 : f.x - 30, y: f.y - 20, w: 14, h: 10, life: 0.2, dmg: 0, owner: f, kind: 'pollen', color: '#9dffb0' });
    addZone(state, { x: f.facing > 0 ? f.x + 28 : f.x - 42, y: f.y - 12, w: 16, h: 10, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#ffb0d0' });
    addProj(state, { x: f.x + f.facing * 6, y: f.y - 28, vx: f.facing * 180, vy: -160, owner: f, dmg: 4, color: '#ffb0d0', grav: 620, life: 0.7, kind: 'flask' });
    const brew = state.zones.some((z) => z.owner === f && z.kind === 'pollen' && Math.abs(f.x - (z.x + z.w / 2)) < 80);
    if (brew) addProj(state, { x: f.x + f.facing * 8, y: f.y - 32, vx: f.facing * 220, vy: -180, owner: f, dmg: 4, color: '#9dffb0', grav: 640, life: 0.7, kind: 'flask' });
    if (!f.onGround) addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 160, vy: -150, owner: f, dmg: 3, color: '#ffb0d0', grav: 600, life: 0.5, kind: 'flask' });
  } else if (id === 'frost-lancer') {
    const nearbyIce = state.zones.some((z) => z.owner === f && (z.kind === 'ice' || z.kind === 'pillar') && Math.abs((z.x + z.w / 2) - f.x) < 160);
    const shatter = (f.iceWall || 0) > 0 || nearbyIce;
    const trail = (f.iceTrail || 0) > 0;
    const reach = (shatter ? 108 : 96) + (trail ? 16 : 0);
    melee(state, f, reach, shatter ? 12 : 9, 180, (o) => {
      o.slow = Math.max(o.slow, 1.45);
      if (o.slow > 1.2) o.freeze = Math.max(o.freeze, 0.18);
      if (shatter) o.freeze = Math.max(o.freeze, 0.28);
      if (trail) o.freeze = Math.max(o.freeze, 0.22);
    });
    addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 96, y: f.y - 34, w: 88, h: 10, life: 0.24, dmg: 0, owner: f, kind: 'ice', color: '#d7f6ff' });
    addZone(state, { x: f.facing > 0 ? f.x + 76 : f.x - 96, y: f.y - 42, w: 20, h: 20, life: 0.22, dmg: 0, owner: f, kind: 'spark', color: '#ffffff' });
    addProj(state, { x: f.x + f.facing * 74, y: f.y - 32, vx: f.facing * 240, vy: -40, owner: f, dmg: 4, color: '#b9f0ff', life: 0.4, w: 7, h: 7, kind: 'ice' });
    addZone(state, { x: f.facing > 0 ? f.x + 88 : f.x - 108, y: f.y - 48, w: 16, h: 18, life: 0.18, dmg: 0, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.facing > 0 ? f.x + 54 : f.x - 86, y: f.y - 28, w: 32, h: 18, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#d7f6ff' });
    if (shatter) {
      f.iceWall = 0;
      for (const z of state.zones) {
        if (z.owner === f && (z.kind === 'ice' || z.kind === 'pillar') && Math.abs((z.x + z.w / 2) - f.x) < 160) z.life = 0;
      }
      addZone(state, { x: f.facing > 0 ? f.x + 40 : f.x - 120, y: f.y - 54, w: 80, h: 48, life: 0.28, dmg: 6, owner: f, kind: 'ice', color: '#ffffff' });
      addProj(state, { x: f.x + f.facing * 50, y: f.y - 28, vx: f.facing * 300, vy: -80, owner: f, dmg: 5, color: '#d7f6ff', life: 0.45, w: 8, h: 8, kind: 'ice' });
      addProj(state, { x: f.x + f.facing * 50, y: f.y - 22, vx: f.facing * 220, vy: 40, owner: f, dmg: 4, color: '#b9f0ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
    }
    if (trail) {
      addZone(state, { x: f.x + f.facing * reach - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
      addZone(state, { x: f.x - 8, y: f.y - 26, w: 12, h: 26, life: 1.0, dmg: 3, owner: f, kind: 'ice', color: '#d7f6ff' });
    }
    if ((f.iceWall || 0) > 0) {
      addZone(state, { x: f.facing > 0 ? f.x + reach - 8 : f.x - reach, y: f.y - 34, w: 14, h: 34, life: 1.3, dmg: 4, owner: f, kind: 'ice', color: '#d7f6ff' });
    }
    if (!f.onGround && trail) {
      addZone(state, { x: f.x + f.facing * 18 - 6, y: f.y - 28, w: 12, h: 28, life: 1.1, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
      addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
    }
    const frozenNear = state.fighters.some((o) => o !== f && o.alive && (o.freeze || 0) > 0 && Math.abs(o.x - f.x) < reach + 20);
    if (frozenNear) {
      addProj(state, { x: f.x + f.facing * 40, y: f.y - 30, vx: f.facing * 260, vy: -50, owner: f, dmg: 4, color: '#ffffff', life: 0.4, w: 7, h: 7, kind: 'ice' });
      addZone(state, { x: f.facing > 0 ? f.x + reach - 10 : f.x - reach, y: f.y - 28, w: 16, h: 28, life: 1.1, dmg: 3, owner: f, kind: 'ice', color: '#d7f6ff' });
    }
    if (!f.onGround) {
      f.vy = Math.max(f.vy, 300);
      melee(state, f, reach + 8, 11, 200, (o) => { o.freeze = Math.max(o.freeze, 0.42); o.slow = Math.max(o.slow, 1.2); });
      addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 8, w: 12, h: 40, life: 1.3, dmg: 4, owner: f, kind: 'ice', color: '#ffffff' });
      addProj(state, { x: f.x, y: f.y - 10, vx: f.facing * 80, vy: 220, owner: f, dmg: 4, color: '#d7f6ff', life: 0.45, w: 6, h: 10, kind: 'ice' });
    }
  } else if (id === 'ember-paladin') {
    f.heat = (f.heat || 0) + 1;
    const heavy = (f.hammerReady || 0) > 0;
    const burst = f.heat >= 3;
    if (burst) { f.heat = 0; f.overheat = 2.6; }
    if (heavy) f.hammerReady = 0;
    melee(state, f, heavy ? 62 : 54, 12 + (heavy ? 4 : 0) + (burst ? 6 : 0), 260, (o) => {
      const alreadyBurning = (o.burn || 0) > 0.3;
      o.slow = Math.max(o.slow, 1.3);
      o.burn = Math.max(o.burn, 1.6);
      if (heavy) f.hp = Math.min(f.maxHp, f.hp + 4);
      if (alreadyBurning) {
        o.burn = Math.max(o.burn, 2.1);
        addProj(state, { x: o.x, y: o.y - 18, vx: f.facing * 140, vy: -160, owner: f, dmg: 3, color: '#ffb347', grav: 480, bounce: 1, life: 0.5, w: 6, h: 6, kind: 'ember' });
        addProj(state, { x: o.x, y: o.y - 14, vx: -f.facing * 120, vy: -140, owner: f, dmg: 3, color: '#ff7a2a', grav: 480, bounce: 1, life: 0.5, w: 6, h: 6, kind: 'ember' });
        addZone(state, { x: o.x - 22, y: o.y - 12, w: 44, h: 12, life: 1.1, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
        addZone(state, { x: o.x - 8, y: o.y - 10, w: 16, h: 10, life: 2.4, dmg: 0, owner: f, kind: 'coal', color: '#ffb347' });
        f.coalReady = 2.4;
      }
      const onMagma = state.zones.some((z) => z.owner === f && z.kind === 'magma' && o.x > z.x && o.x < z.x + z.w && Math.abs(o.y - (z.y + z.h)) < 22);
      if (onMagma) {
        addZone(state, { x: o.x - 10, y: o.y - 48, w: 20, h: 48, life: 0.42, dmg: 5, owner: f, kind: 'pillar', color: '#ffb347' });
        o.burn = Math.max(o.burn, 1.8);
      }
    });
    addZone(state, { x: f.facing > 0 ? f.x + 6 : f.x - 52, y: f.y - 16, w: 46, h: 16, life: 1.05, dmg: 3, owner: f, kind: 'magma', color: '#ffb347' });
    addZone(state, { x: f.facing > 0 ? f.x + 18 : f.x - 36, y: f.y - 28, w: 18, h: 12, life: 0.2, dmg: 0, owner: f, kind: 'spark', color: '#fff1c2' });
    addZone(state, { x: f.facing > 0 ? f.x + 10 : f.x - 28, y: f.y - 10, w: 18, h: 8, life: 0.4, dmg: 0, owner: f, kind: 'spark', color: '#ff7a2a' });
    addZone(state, { x: f.facing > 0 ? f.x + 4 : f.x - 58, y: f.y - 12, w: 54, h: 12, life: 0.22, dmg: 4, owner: f, kind: 'slam', color: '#ff7a2a' });
    addProj(state, { x: f.x + f.facing * 22, y: f.y - 18, vx: f.facing * 180, vy: -160, owner: f, dmg: 4, color: '#ffb347', grav: 520, bounce: 1, life: 0.7, w: 8, h: 8, kind: 'ember', split: 1 });
    if (burst) {
      addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.28, dmg: 7, owner: f, kind: 'slam', color: '#fff1c2' });
      addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 140, vy: -200, owner: f, dmg: 4, color: '#ff7a2a', grav: 500, bounce: 1, life: 0.6, w: 7, h: 7, kind: 'ember' });
    }
    if ((f.overheat || 0) > 0) {
      melee(state, f, 70, 8, 280, (o) => { o.burn = Math.max(o.burn, 1.8); });
      addZone(state, { x: f.x - 48, y: f.y - 18, w: 96, h: 18, life: 0.32, dmg: 8, owner: f, kind: 'slam', color: '#fff1c2' });
      addZone(state, { x: f.x - 40, y: f.y - 12, w: 80, h: 12, life: 1.2, dmg: 4, owner: f, kind: 'magma', color: '#ff7a2a' });
      addZone(state, { x: f.facing > 0 ? f.x + 18 : f.x - 36, y: f.y - 52, w: 18, h: 52, life: 0.55, dmg: 5, owner: f, kind: 'pillar', color: '#ff7a2a' });
      addProj(state, { x: f.x - 10, y: f.y - 16, vx: -120, vy: -160, owner: f, dmg: 4, color: '#ffb347', grav: 480, bounce: 1, life: 0.55, w: 7, h: 7, kind: 'ember' });
      addProj(state, { x: f.x + 10, y: f.y - 16, vx: 120, vy: -180, owner: f, dmg: 4, color: '#ff7a2a', grav: 480, bounce: 1, life: 0.55, w: 7, h: 7, kind: 'ember' });
    }
    const onOwnMagma = state.zones.some((z) => z.owner === f && z.kind === 'magma' && f.x > z.x && f.x < z.x + z.w && Math.abs(f.y - (z.y + z.h)) < 22);
    if (onOwnMagma) {
      f.hp = Math.min(f.maxHp, f.hp + 3);
      addZone(state, { x: f.x - 18, y: f.y - 16, w: 36, h: 16, life: 0.22, dmg: 0, owner: f, kind: 'heal', color: '#fff1c2' });
      addZone(state, { x: f.x - 10, y: f.y - 40, w: 20, h: 40, life: 0.36, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    }
    if ((f.shield || 0) > 0) {
      addZone(state, { x: f.x - 22, y: f.y - 10, w: 44, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
      addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 140, vy: -120, owner: f, dmg: 3, color: '#ffb347', grav: 460, bounce: 1, life: 0.45, w: 6, h: 6, kind: 'ember' });
    }
    const coal = state.zones.find((z) => z.owner === f && z.kind === 'coal' && z.life > 0 && Math.abs((z.x + z.w / 2) - f.x) < 90);
    if (coal) {
      addProj(state, { x: coal.x + coal.w / 2, y: coal.y, vx: f.facing * 280, vy: -160, owner: f, dmg: 6, color: '#ff7a2a', grav: 420, bounce: 1, life: 0.7, w: 8, h: 8, kind: 'coal' });
      addZone(state, { x: coal.x - 8, y: coal.y - 16, w: 32, h: 20, life: 0.2, dmg: 4, owner: f, kind: 'spark', color: '#fff1c2' });
      const kickOnMagma = state.zones.some((z) => z.owner === f && z.kind === 'magma' && f.x > z.x && f.x < z.x + z.w && Math.abs(f.y - (z.y + z.h)) < 22);
      if (kickOnMagma) {
        addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 56, y: f.y - 10, w: 48, h: 10, life: 1.0, dmg: 3, owner: f, kind: 'magma', color: '#ffb347' });
        addZone(state, { x: f.x - 10, y: f.y - 40, w: 20, h: 40, life: 0.36, dmg: 4, owner: f, kind: 'pillar', color: '#ff7a2a' });
      }
      if ((f.overheat || 0) > 0) {
        addZone(state, { x: f.x - 12, y: f.y - 52, w: 24, h: 52, life: 0.46, dmg: 6, owner: f, kind: 'pillar', color: '#fff1c2' });
        addZone(state, { x: f.facing > 0 ? f.x + 10 : f.x - 50, y: f.y - 12, w: 40, h: 12, life: 1.0, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
      }
      if ((f.shield || 0) > 0) {
        addZone(state, { x: f.facing > 0 ? f.x + 6 : f.x - 54, y: f.y - 10, w: 48, h: 10, life: 1.1, dmg: 3, owner: f, kind: 'magma', color: '#ffb347' });
      }
      coal.life = 0;
      f.coalReady = 0;
    }
    if (!f.onGround && (f.shield || 0) > 0) {
      addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
      addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 80, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
    }
    if (!f.onGround) {
      f.vy = Math.max(f.vy, 420);
      melee(state, f, 64, 13, 300, (o) => { o.burn = Math.max(o.burn, 1.8); o.vy = -220; });
      addZone(state, { x: f.x - 40, y: f.y - 10, w: 80, h: 14, life: 1.4, dmg: 4, owner: f, kind: 'magma', color: '#ff7a2a' });
      addZone(state, { x: f.x - 18, y: f.y - 56, w: 36, h: 56, life: 0.4, dmg: 6, owner: f, kind: 'pillar', color: '#ffb347' });
      addProj(state, { x: f.x, y: f.y - 12, vx: f.facing * 60, vy: 180, owner: f, dmg: 4, color: '#ff7a2a', grav: 520, bounce: 1, life: 0.5, w: 8, h: 8, kind: 'ember' });
    }
  } else if (id === 'shadow-rogue') {
    if ((f.spinSlash || 0) > 0) {
      f.spinSlash = 0;
      melee(state, f, 48, 11, 140);
      const back = f.facing;
      f.facing = -f.facing;
      melee(state, f, 36, 8, 110);
      f.facing = back;
      addZone(state, { x: f.x - 36, y: f.y - 38, w: 72, h: 22, life: 0.2, dmg: 4, owner: f, kind: 'slash', color: '#ff8aa8' });
    } else {
      melee(state, f, 40, 7, 100, (o) => {
      if ((o.bleed || 0) > 0) {
        o.bleed = Math.max(o.bleed, 2.8);
        o.slow = Math.max(o.slow, 0.7);
        addZone(state, { x: o.x - 16, y: o.y - 40, w: 32, h: 36, life: 0.7, dmg: 3, owner: f, kind: 'afterimage', color: '#ff8aa8' });
        addZone(state, { x: o.x - 22, y: o.y - 28, w: 18, h: 24, life: 0.9, dmg: 2, owner: f, kind: 'afterimage', color: '#ff8aa8' });
      }
    });
    }
    f.combo = 0.11;
    f.comboDmg = 9;
    f.atkCd = 0.4;
    addZone(state, { x: f.facing > 0 ? f.x + 4 : f.x - 40, y: f.y - 34, w: 36, h: 12, life: 0.16, dmg: 0, owner: f, kind: 'slash', color: '#ebe4ff' });
    addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 36, y: f.y - 22, w: 28, h: 8, life: 0.14, dmg: 0, owner: f, kind: 'slash', color: '#c0b4ff' });
    addZone(state, { x: f.x - 18, y: f.y - 42, w: 32, h: 38, life: 0.18, dmg: 0, owner: f, kind: 'afterimage', color: '#8b93b4' });
    addZone(state, { x: f.facing > 0 ? f.x + 10 : f.x - 42, y: f.y - 30, w: 32, h: 8, life: 0.16, dmg: 3, owner: f, kind: 'slash', color: '#ff8aa8' });
    const echoes = state.zones.filter((z) => z.owner === f && z.kind === 'afterimage' && z.life > 0.2);
    if (echoes.length) {
      f.echoSlash = 0.16;
      echoes.slice(0, 2).forEach((z) => {
        addZone(state, { x: z.x, y: z.y, w: z.w, h: z.h, life: 0.18, dmg: 4, owner: f, kind: 'slash', color: '#ff8aa8' });
      });
    }
    if ((f.stealth || 0) > 0) {
      addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.0, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    }
    if (!f.onGround && (f.stealth || 0) > 0) {
      addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    }
    if (!f.onGround) {
      f.vy = Math.max(f.vy, 340);
      melee(state, f, 46, 12, 160, (o) => { o.bleed = Math.max(o.bleed || 0, 2.2); o.slow = Math.max(o.slow, 0.6); });
      addZone(state, { x: f.x - 18, y: f.y - 44, w: 36, h: 40, life: 1.2, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
      addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 36, y: f.y - 8, w: 28, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slash', color: '#ff8aa8' });
    }
    const atkOnStitch = state.zones.some((z) => z.owner === f && z.kind === 'stitch' && z.life > 0.2 && Math.abs(f.x - (z.x + z.w / 2)) < 28);
    if (atkOnStitch) {
      f.stealth = Math.max(f.stealth, 1.2);
      addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.2, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    }
  } else if (id === 'horned-knight') {
    const empowered = (f.buff > 0 ? 4 : 0) + (f.chargeReady > 0 ? 8 : 0);
    melee(state, f, 62, 11 + empowered, f.chargeReady > 0 ? 360 : 220, (o) => {
      if (f.chargeReady > 0) {
        o.vy = -420;
        o.hornMark = 2.4;
      }
      if ((o.hornMark || 0) > 0 && f.chargeReady <= 0) {
        o.hornMark = 0;
        o.vy = -340;
        o.stun = Math.max(o.stun, 0.16);
        const nearBanner = state.zones.some((z) => z.owner === f && z.kind === 'banner' && Math.abs((z.x + z.w / 2) - f.x) < 110);
        if (nearBanner) {
          o.vx += f.facing * 220;
          o.stun = Math.max(o.stun, 0.28);
        }
        addZone(state, { x: o.x - 16, y: o.y - 36, w: 32, h: 28, life: 0.2, dmg: 6, owner: f, kind: 'slam', color: '#f2c43a' });
        addZone(state, { x: o.x - 28, y: o.y - 18, w: 56, h: 18, life: 0.24, dmg: 4, owner: f, kind: 'slam', color: '#9ad0ff' });
        for (const z of state.zones) {
          if (z.owner === f && z.kind === 'hornspike' && Math.abs((z.x + z.w / 2) - o.x) < 96) {
            addZone(state, { x: z.x - 16, y: z.y - 10, w: 48, h: 40, life: 0.24, dmg: 7, owner: f, kind: 'slam', color: '#f2c43a' });
            z.life = 0;
          }
        }
      }
    });
    melee(state, f, 40, 4, 160);
    if (f.chargeReady > 0) {
      f.chargeReady = 0;
      addZone(state, { x: f.facing > 0 ? f.x + 18 : f.x - 50, y: f.y - 44, w: 32, h: 18, life: 0.18, dmg: 0, owner: f, kind: 'spark', color: '#f2c43a' });
      addZone(state, { x: f.facing > 0 ? f.x + 28 : f.x - 62, y: f.y - 58, w: 18, h: 22, life: 0.2, dmg: 5, owner: f, kind: 'slam', color: '#f2c43a' });
    }
    addZone(state, { x: f.facing > 0 ? f.x + 6 : f.x - 62, y: f.y - 40, w: 56, h: 16, life: 0.2, dmg: 0, owner: f, kind: 'slash', color: '#9ad0ff' });
    addZone(state, { x: f.facing > 0 ? f.x + 10 : f.x - 50, y: f.y - 28, w: 40, h: 10, life: 0.16, dmg: 0, owner: f, kind: 'slash', color: '#f2c43a' });
    addZone(state, { x: f.facing > 0 ? f.x + 30 : f.x - 46, y: f.y - 46, w: 18, h: 12, life: 0.14, dmg: 0, owner: f, kind: 'spark', color: '#f2c43a' });
    addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 36, y: f.y - 22, w: 28, h: 14, life: 0.12, dmg: 0, owner: f, kind: 'spark', color: '#d9e4f5' });
    addProj(state, { x: f.x + f.facing * 28, y: f.y - 36, vx: f.facing * 440, owner: f, dmg: 5, color: '#9ad0ff', life: 0.3, w: 16, h: 6, kind: 'wave' });
    addProj(state, { x: f.x + f.facing * 22, y: f.y - 26, vx: f.facing * 360, vy: 20, owner: f, dmg: 3, color: '#f2c43a', life: 0.24, w: 12, h: 5, kind: 'wave' });
    const nearBanner = state.zones.some((z) => z.owner === f && z.kind === 'banner' && Math.abs((z.x + z.w / 2) - f.x) < 110);
    if (nearBanner) {
      addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 70, y: f.y - 36, w: 62, h: 22, life: 0.22, dmg: 5, owner: f, kind: 'slam', color: '#f2c43a' });
      melee(state, f, 70, 4, 180, (o) => { o.hornMark = Math.max(o.hornMark || 0, 1.6); });
      addZone(state, { x: f.x + f.facing * 22 - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    }
    if ((f.dashT || 0) > 0) {
      for (const z of state.zones) {
        if (z.owner === f && z.kind === 'hornspike' && Math.abs((z.x + z.w / 2) - f.x) < 110) {
          addZone(state, { x: z.x - 16, y: z.y - 10, w: 48, h: 40, life: 0.22, dmg: 6, owner: f, kind: 'slam', color: '#f2c43a' });
          z.life = 0;
        }
      }
    }
    if (!f.onGround && nearBanner) {
      addZone(state, { x: f.x + f.facing * 18 - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
      addZone(state, { x: f.x - 32, y: f.y - 28, w: 64, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    }
    if ((f.lionRoar || 0) > 0) {
      f.lionRoar = 0;
      melee(state, f, 78, 8, 240, (o) => { o.stun = Math.max(o.stun, 0.22); o.hornMark = Math.max(o.hornMark || 0, 1.6); });
      addZone(state, { x: f.x - 52, y: f.y - 48, w: 104, h: 48, life: 0.24, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
      addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 70, y: f.y - 40, w: 62, h: 22, life: 0.2, dmg: 4, owner: f, kind: 'spark', color: '#f2c43a' });
    }
    if (!f.onGround) {
      f.vy = Math.max(f.vy, 360);
      melee(state, f, 58, 12, 260, (o) => { o.vy = -280; o.hornMark = Math.max(o.hornMark || 0, 2.0); });
      addZone(state, { x: f.x + f.facing * 10 - 10, y: f.y - 8, w: 20, h: 36, life: 2.2, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
      addZone(state, { x: f.x - 36, y: f.y - 20, w: 72, h: 24, life: 0.22, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
      for (const o of state.fighters) {
        if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 70) {
          o.stun = Math.max(o.stun, 0.14);
          o.vx += Math.sign(o.x - f.x || 1) * 140;
        }
      }
    }
  } else if (id === 'bone-reaper') {
    melee(state, f, 56, 11, 210, (o) => {
      o.slow = Math.max(o.slow, 0.55);
      if (o.hp < o.maxHp * 0.4) f.hp = Math.min(f.maxHp, f.hp + 4);
      if ((o.slow || 0) > 0.4) {
        o.vx += Math.sign(f.x - o.x) * 160;
        addZone(state, { x: o.x - 12, y: o.y - 36, w: 24, h: 20, life: 0.28, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
      }
    });
    const back = f.facing;
    f.facing = -f.facing;
    melee(state, f, 28, 4, 80);
    f.facing = back;
    addZone(state, { x: f.facing > 0 ? f.x + 4 : f.x - 56, y: f.y - 38, w: 52, h: 16, life: 0.18, dmg: 0, owner: f, kind: 'slash', color: '#d7b4ff' });
    addZone(state, { x: f.facing > 0 ? f.x + 28 : f.x - 42, y: f.y - 46, w: 12, h: 12, life: 0.16, dmg: 0, owner: f, kind: 'spark', color: '#c9f0a8' });
    addZone(state, { x: f.x - 20, y: f.y - 18, w: 40, h: 16, life: 0.7, dmg: 2, owner: f, kind: 'smoke', color: '#d7b4ff' });
    if (f.hp < f.maxHp * 0.4) addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 48, y: f.y - 34, w: 40, h: 20, life: 0.28, dmg: 4, owner: f, kind: 'smoke', color: '#c9f0a8' });
    if (!f.onGround) addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  } else if (id === 'iron-golem') {
    melee(state, f, 46, 13, 290, (o) => {
      if ((o.stun || 0) > 0) {
        o.vx += f.facing * 180;
        o.dashT = 0;
        addZone(state, { x: o.x - 16, y: o.y - 12, w: 32, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
      }
    });
    addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 44, y: f.y - 28, w: 36, h: 18, life: 0.16, dmg: 0, owner: f, kind: 'spark', color: '#c5ced8' });
    addProj(state, { x: f.x + f.facing * 20, y: f.y - 24, vx: f.facing * 180, vy: -80, owner: f, dmg: 3, color: '#c5ced8', grav: 500, bounce: 1, life: 0.55, w: 6, h: 6 });
    addZone(state, { x: f.facing > 0 ? f.x + 10 : f.x - 28, y: f.y - 12, w: 18, h: 10, life: 0.22, dmg: 3, owner: f, kind: 'slam', color: '#9ad0ff' });
    addZone(state, { x: f.facing > 0 ? f.x + 22 : f.x - 40, y: f.y - 10, w: 18, h: 10, life: 0.7, dmg: 2, owner: f, kind: 'slam', color: '#c5ced8' });
    addZone(state, { x: f.x - 22, y: f.y - 10, w: 44, h: 10, life: 0.18, dmg: 3, owner: f, kind: 'slam', color: '#9ad0ff' });
    if ((f.armor || 0) > 0.4) addZone(state, { x: f.x - 28, y: f.y - 16, w: 56, h: 16, life: 0.22, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
    if (!f.onGround) addZone(state, { x: f.x - 28, y: f.y - 14, w: 56, h: 14, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  } else if (id === 'magma-brute') {
    melee(state, f, 46, 13, 270, (o) => {
      const alreadyBurning = (o.burn || 0) > 0.3;
      o.burn = Math.max(o.burn, 1.2);
      if (alreadyBurning) {
        addZone(state, { x: o.x - 20, y: o.y - 24, w: 40, h: 24, life: 0.28, dmg: 5, owner: f, kind: 'erupt', color: '#ff7a2a' });
        addProj(state, { x: o.x, y: o.y - 16, vx: f.facing * 120, vy: -140, owner: f, dmg: 3, color: '#ffb347', grav: 480, bounce: 1, life: 0.45, w: 6, h: 6 });
        addZone(state, { x: o.x - 18, y: o.y - 10, w: 36, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
      }
    });
    addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 44, y: f.y - 28, w: 36, h: 18, life: 0.16, dmg: 0, owner: f, kind: 'spark', color: '#ff7a2a' });
    addZone(state, { x: f.facing > 0 ? f.x + 16 : f.x - 30, y: f.y - 12, w: 14, h: 8, life: 0.8, dmg: 2, owner: f, kind: 'magma', color: '#ffb347' });
    addZone(state, { x: f.x - 18, y: f.y - 22, w: 36, h: 18, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ff7a2a' });
    addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 28, y: f.y - 8, w: 20, h: 8, life: 1.1, dmg: 2, owner: f, kind: 'magma', color: '#ff7a2a' });
    if (f.hp < f.maxHp * 0.4) addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 18, life: 0.28, dmg: 4, owner: f, kind: 'erupt', color: '#ffb347' });
    const onMagma = state.zones.some((z) => z.owner === f && z.kind === 'magma' && f.x > z.x && f.x < z.x + z.w && Math.abs(f.y - (z.y + z.h)) < 22);
    if (onMagma) addZone(state, { x: f.x - 12, y: f.y - 52, w: 24, h: 52, life: 0.4, dmg: 5, owner: f, kind: 'pillar', color: '#ffb347' });
    if (!f.onGround) addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  } else if (id === 'venom-assassin') {
    melee(state, f, 38, 8, 130, (o) => {
      const alreadyPoisoned = (o.poison || 0) > 0.4;
      o.poison = Math.max(o.poison, (o.poison || 0) + 0.6);
      if (alreadyPoisoned) {
        addZone(state, { x: o.x - 18, y: o.y - 16, w: 36, h: 16, life: 1.0, dmg: 3, owner: f, kind: 'pollen', color: '#9dff6a' });
        addProj(state, { x: o.x, y: o.y - 26, vx: f.facing * 280, owner: f, dmg: 3, color: '#d4ff7a', kind: 'poison', life: 0.45 });
      }
    });
    addZone(state, { x: f.facing > 0 ? f.x + 4 : f.x - 38, y: f.y - 30, w: 34, h: 10, life: 0.16, dmg: 0, owner: f, kind: 'slash', color: '#9dff6a' });
    addZone(state, { x: f.facing > 0 ? f.x + 12 : f.x - 36, y: f.y - 16, w: 24, h: 12, life: 0.9, dmg: 2, owner: f, kind: 'pollen', color: '#d4ff7a' });
    addZone(state, { x: f.facing > 0 ? f.x + 4 : f.x - 22, y: f.y - 10, w: 18, h: 10, life: 1.1, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
    const inCloud = state.zones.some((z) => z.owner === f && (z.kind === 'pollen' || z.kind === 'smoke') && Math.abs(f.x - (z.x + z.w / 2)) < 80);
    if (inCloud) addProj(state, { x: f.x + f.facing * 10, y: f.y - 28, vx: f.facing * 360, owner: f, dmg: 3, color: '#d4ff7a', kind: 'poison', life: 0.5 });
    if (!f.onGround) addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  } else if (id === 'grove-druid') {
    melee(state, f, 48, 9, 200, (o) => {
      o.slow = Math.max(o.slow, 0.45);
      const seedling = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
      if (seedling) {
        o.slow = Math.max(o.slow, 0.9);
        addZone(state, { x: o.x - 16, y: o.y - 20, w: 32, h: 20, life: 0.4, dmg: 3, owner: f, kind: 'pollen', color: '#f0d36a' });
      }
      if ((o.slow || 0) > 0.5) addZone(state, { x: o.x - 10, y: o.y - 18, w: 20, h: 18, life: 0.7, dmg: 2, owner: f, kind: 'vine', color: '#3f9a4a' });
    });
    addZone(state, { x: f.facing > 0 ? f.x + 6 : f.x - 46, y: f.y - 30, w: 40, h: 10, life: 0.18, dmg: 0, owner: f, kind: 'vine', color: '#b6ff7a' });
    addZone(state, { x: f.facing > 0 ? f.x + 20 : f.x - 28, y: f.y - 40, w: 8, h: 8, life: 0.22, dmg: 0, owner: f, kind: 'spark', color: '#f0d36a' });
    addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 1.4, dmg: 0, owner: f, kind: 'heal', color: '#b6ff7a' });
    addZone(state, { x: f.facing > 0 ? f.x + 18 : f.x - 36, y: f.y - 18, w: 18, h: 18, life: 0.9, dmg: 2, owner: f, kind: 'vine', color: '#3f9a4a' });
    const seedling = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (seedling) {
      addZone(state, { x: f.x - 28, y: f.y - 24, w: 56, h: 24, life: 0.35, dmg: 3, owner: f, kind: 'pollen', color: '#b6ff7a' });
      f.hp = Math.min(f.maxHp, f.hp + 3);
      addZone(state, { x: f.facing > 0 ? f.x + 16 : f.x - 36, y: f.y - 28, w: 20, h: 28, life: 0.8, dmg: 2, owner: f, kind: 'vine', color: '#3f9a4a' });
    }
    if (!f.onGround) addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  } else if (id === 'sky-monk') {
    f.shots += 1;
    melee(state, f, 42, 9, 200, (o) => {
      if (!o.onGround) o.vy = Math.min(o.vy, -280);
    });
    addZone(state, { x: f.facing > 0 ? f.x + 6 : f.x - 40, y: f.y - 32, w: 34, h: 12, life: 0.14, dmg: 0, owner: f, kind: 'spark', color: '#ffd27a' });
    if (f.shots % 3 === 0) {
      addProj(state, { x: f.x + f.facing * 18, y: f.y - 30, vx: f.facing * 320, owner: f, dmg: 4, color: '#ffd27a', life: 0.28, w: 12, h: 6 });
      addZone(state, { x: f.facing > 0 ? f.x + 18 : f.x - 46, y: f.y - 38, w: 28, h: 16, life: 0.18, dmg: 3, owner: f, kind: 'spark', color: '#fff1c2' });
      addZone(state, { x: f.facing > 0 ? f.x + 28 : f.x - 56, y: f.y - 22, w: 28, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slam', color: '#ffd27a' });
      addZone(state, { x: f.facing > 0 ? f.x + 20 : f.x - 52, y: f.y - 14, w: 32, h: 12, life: 0.55, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
      f.slamReady = 0.8;
      if (!f.onGround) addProj(state, { x: f.x + f.facing * 16, y: f.y - 24, vx: f.facing * 280, vy: 40, owner: f, dmg: 4, color: '#fff1c2', life: 0.3, w: 10, h: 6 });
    }
    if (!f.onGround) addZone(state, { x: f.x - 20, y: f.y - 28, w: 40, h: 18, life: 0.18, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  } else if (id === 'crystal-guard') {
    melee(state, f, 44, 10, 230, (o) => {
      if ((f.reflect || 0) > 0) {
        addProj(state, { x: o.x, y: o.y - 24, vx: f.facing * 220, vy: -40, owner: f, dmg: 3, color: '#ffffff', life: 0.4, w: 6, h: 6, bounce: 1 });
      }
    });
    addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 42, y: f.y - 30, w: 34, h: 12, life: 0.16, dmg: 0, owner: f, kind: 'spark', color: '#9af0ff' });
    addZone(state, { x: f.facing > 0 ? f.x + 22 : f.x - 34, y: f.y - 40, w: 12, h: 12, life: 0.14, dmg: 0, owner: f, kind: 'spark', color: '#ffffff' });
    addProj(state, { x: f.x + f.facing * 18, y: f.y - 28, vx: f.facing * 260, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.4, w: 6, h: 6, bounce: 1 });
    addProj(state, { x: f.x + f.facing * 12, y: f.y - 34, vx: f.facing * 200, vy: 30, owner: f, dmg: 2, color: '#ffffff', life: 0.35, w: 5, h: 5, bounce: 1 });
    addZone(state, { x: f.facing > 0 ? f.x + 26 : f.x - 40, y: f.y - 28, w: 14, h: 28, life: 0.7, dmg: 2, owner: f, kind: 'pillar', color: '#9af0ff' });
    addZone(state, { x: f.facing > 0 ? f.x + 40 : f.x - 54, y: f.y - 32, w: 14, h: 32, life: 0.55, dmg: 2, owner: f, kind: 'pillar', color: '#ffffff' });
    if ((f.reflect || 0) > 0) addZone(state, { x: f.facing > 0 ? f.x + 52 : f.x - 66, y: f.y - 36, w: 14, h: 36, life: 0.8, dmg: 3, owner: f, kind: 'pillar', color: '#ffffff' });
    addProj(state, { x: f.x + f.facing * 20, y: f.y - 22, vx: f.facing * 180, vy: 20, owner: f, dmg: 2, color: '#e8ffff', life: 0.35, w: 5, h: 5, bounce: 1 });
    if (!f.onGround) addProj(state, { x: f.x, y: f.y - 22, vx: f.facing * 200, vy: -30, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
  } else if (id === 'gear-tinker') {
    melee(state, f, 42, 9, 180, (o) => {
      o.slow = Math.max(o.slow, 0.45);
      addZone(state, { x: o.x - 12, y: o.y - 10, w: 24, h: 10, life: 0.7, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
    });
    addZone(state, { x: f.facing > 0 ? f.x + 6 : f.x - 40, y: f.y - 28, w: 32, h: 12, life: 0.12, dmg: 0, owner: f, kind: 'spark', color: '#ffcc66' });
    addProj(state, { x: f.x + f.facing * 16, y: f.y - 26, vx: f.facing * 220, vy: -60, owner: f, dmg: 3, color: '#e8d2a8', grav: 420, bounce: 1, life: 0.6, w: 6, h: 6 });
    addZone(state, { x: f.x - 10, y: f.y - 8, w: 20, h: 8, life: 0.4, dmg: 0, owner: f, kind: 'spark', color: '#7ad0ff' });
    addProj(state, { x: f.x + f.facing * 10, y: f.y - 18, vx: f.facing * 140, vy: -40, owner: f, dmg: 2, color: '#ffcc66', grav: 360, bounce: 1, life: 0.5, w: 5, h: 5 });
    const nearTurret = state.turrets.some((t) => t.owner === f && Math.abs(t.x - f.x) < 90);
    if (nearTurret) addProj(state, { x: f.x + f.facing * 14, y: f.y - 24, vx: f.facing * 260, owner: f, dmg: 3, color: '#7ad0ff', life: 0.4, w: 6, h: 6 });
    const nearMine = state.mines.some((m) => m.owner === f && Math.abs(m.x - f.x) < 80);
    if (nearMine) addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.24, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
    if (!f.onGround) addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  } else if (id === 'wind-dancer') {
    melee(state, f, 44, 8, 220, (o) => {
      if (!o.onGround) {
        o.vy = Math.min(o.vy, -180);
        addProj(state, { x: o.x, y: o.y - 28, vx: -f.facing * 180, owner: f, dmg: 2, color: '#ffffff', life: 0.24, w: 8, h: 3 });
      }
    });
    addZone(state, { x: f.facing > 0 ? f.x + 4 : f.x - 44, y: f.y - 32, w: 40, h: 10, life: 0.14, dmg: 0, owner: f, kind: 'slash', color: '#b8fff4' });
    addProj(state, { x: f.x + f.facing * 18, y: f.y - 30, vx: f.facing * 300, owner: f, dmg: 3, color: '#b8fff4', life: 0.28, w: 10, h: 4 });
    addProj(state, { x: f.x - f.facing * 8, y: f.y - 26, vx: -f.facing * 180, owner: f, dmg: 2, color: '#ffffff', life: 0.22, w: 8, h: 3 });
    addZone(state, { x: f.facing > 0 ? f.x + 16 : f.x - 40, y: f.y - 20, w: 24, h: 12, life: 0.2, dmg: 2, owner: f, kind: 'slash', color: '#ffffff' });
    const nearTwister = state.tornadoes.some((tw) => tw.owner === f && Math.abs(tw.x - f.x) < 80);
    if (nearTwister) addZone(state, { x: f.facing > 0 ? f.x + 20 : f.x - 52, y: f.y - 28, w: 32, h: 16, life: 0.28, dmg: 4, owner: f, kind: 'slash', color: '#ffffff' });
    if (!f.onGround) addProj(state, { x: f.x + f.facing * 12, y: f.y - 22, vx: f.facing * 240, vy: 20, owner: f, dmg: 2, color: '#ffffff', life: 0.24, w: 8, h: 3 });
    if (!f.onGround) addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 14, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  } else if (id === 'crown-sovereign') {
    melee(state, f, 52, 11, 210, (o) => {
      if ((o.slow || 0) > 0.2) {
        o.vx += f.facing * 160;
        addZone(state, { x: o.x - 18, y: o.y - 20, w: 36, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
        o.stun = Math.max(o.stun, 0.12);
      }
    });
    addZone(state, { x: f.facing > 0 ? f.x + 6 : f.x - 52, y: f.y - 36, w: 46, h: 14, life: 0.16, dmg: 0, owner: f, kind: 'slash', color: '#ffe27a' });
    addZone(state, { x: f.facing > 0 ? f.x + 28 : f.x - 42, y: f.y - 44, w: 12, h: 10, life: 0.14, dmg: 0, owner: f, kind: 'spark', color: '#fff6d0' });
    addZone(state, { x: f.facing > 0 ? f.x + 18 : f.x - 50, y: f.y - 24, w: 32, h: 16, life: 0.18, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
    addZone(state, { x: f.x - 24, y: f.y - 12, w: 48, h: 12, life: 0.5, dmg: 2, owner: f, kind: 'slam', color: '#fff6d0' });
    if ((f.buff || 0) > 0) f.armor = Math.max(f.armor, 0.5);
    if (!f.onGround) addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
  } else melee(state, f, 40, 9, 180);
  if ((f.dashT || 0) > 0) applyDashAttack(state, f);
  if (f.dashJumpReady && !f.onGround) applyDashJumpAttack(state, f);
  if ((f.dashJumpLandT || 0) > 0 && f.onGround) {
    applyDashJumpLandAttack(state, f);
    f.dashJumpLandT = 0;
  }
  if ((f.dashJumpLandDropLandT || 0) > 0 && f.onGround) {
    applyDashJumpLandDropLandAttack(state, f);
    f.dashJumpLandDropLandT = 0;
  }
  if ((f.dashJumpLandDropLandDropLandT || 0) > 0 && f.onGround) {
    applyDashJumpLandDropLandDropLandAttack(state, f);
    f.dashJumpLandDropLandDropLandT = 0;
  }
  if ((f.dashJumpLandDropLandDropLandDropLandT || 0) > 0 && f.onGround) {
    applyDashJumpLandDropLandDropLandDropLandAttack(state, f);
    f.dashJumpLandDropLandDropLandDropLandT = 0;
  }
}

function useSkill(state, f) {
  if (!f.alive || f.skillCd > 0 || f.stun > 0 || f.freeze > 0) return;
  const id = f.charId;
  f.skillCd = charById(f.charId).skillCd || 4.2;
  f.skillCastT = 0.48;
  f.pose = 'skill';
  f.slashT = 0.28;
  if (id === 'bloom-alchemist') {
    f.buff = 3;
    if (Math.random() < 0.5) f.hp = Math.min(f.maxHp, f.hp + 8);
    else f.shield = 12;
    addZone(state, { x: f.x - 30, y: f.y - 16, w: 60, h: 18, life: 1.5, dmg: 3, owner: f, kind: 'pollen', color: '#ffb0d0' });
    addProj(state, { x: f.x + f.facing * 10, y: f.y - 30, vx: f.facing * 220, vy: -180, owner: f, dmg: 5, color: '#9dffb0', grav: 640, life: 0.8, kind: 'flask' });
    addProj(state, { x: f.x - f.facing * 8, y: f.y - 26, vx: -f.facing * 160, vy: -140, owner: f, dmg: 3, color: '#ffb0d0', grav: 600, life: 0.7, kind: 'flask' });
    addProj(state, { x: f.x + f.facing * 14, y: f.y - 32, vx: f.facing * 200, vy: -200, owner: f, dmg: 4, color: '#9dffb0', grav: 620, life: 0.75, kind: 'flask' });
    addZone(state, { x: f.x - 22, y: f.y - 14, w: 44, h: 14, life: 1.2, dmg: 2, owner: f, kind: 'pollen', color: '#ffb0d0' });
    const mist = state.zones.some((z) => z.owner === f && z.kind === 'pollen' && Math.abs(f.x - (z.x + z.w / 2)) < 80);
    if (mist) addProj(state, { x: f.x + f.facing * 8, y: f.y - 30, vx: f.facing * 180, vy: -160, owner: f, dmg: 4, color: '#9dffb0', grav: 600, life: 0.7, kind: 'flask' });
    if (mist) addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 16, life: 1.1, dmg: 3, owner: f, kind: 'pollen', color: '#9dffb0' });
    if (!f.onGround) {
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 160, vy: -140, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.55, kind: 'flask' });
      addProj(state, { x: f.x - 12, y: f.y - 34, vx: -80, vy: 40, owner: f, dmg: 4, color: '#ffb0d0', grav: 640, life: 0.7, kind: 'flask' });
      addProj(state, { x: f.x + 12, y: f.y - 34, vx: 80, vy: 40, owner: f, dmg: 4, color: '#9dffb0', grav: 640, life: 0.7, kind: 'flask' });
    }
    addProj(state, { x: f.x, y: f.y - 40, vx: f.facing * 120, vy: -260, owner: f, dmg: 5, color: '#ffb0d0', grav: 680, life: 0.85, kind: 'flask' });
    addZone(state, { x: f.x - 18, y: f.y - 16, w: 36, h: 16, life: 1.4, dmg: 2, owner: f, kind: 'pollen', color: '#9dffb0' });
    if ((f.buff || 0) > 0) addProj(state, { x: f.x + f.facing * 8, y: f.y - 34, vx: f.facing * 200, vy: -180, owner: f, dmg: 4, color: '#9dffb0', grav: 620, life: 0.7, kind: 'flask' });
    if ((f.shield || 0) > 0) addZone(state, { x: f.x - 22, y: f.y - 16, w: 44, h: 16, life: 1.2, dmg: 3, owner: f, kind: 'pollen', color: '#9dffb0' });
  }
  if (id === 'horned-knight') {
    if (!f.onGround) {
      f.vy = Math.max(f.vy, 520);
      f.armor = 1.35;
      melee(state, f, 70, 14, 360, (o) => { o.vy = -380; o.stun = Math.max(o.stun, 0.18); o.hornMark = 2.2; });
      addZone(state, { x: f.x - 36, y: f.y - 18, w: 72, h: 22, life: 0.28, dmg: 8, owner: f, kind: 'slam', color: '#f2c43a' });
      addZone(state, { x: f.x - 8, y: f.y - 34, w: 16, h: 34, life: 2.2, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
      addZone(state, { x: f.x - 22, y: f.y - 48, w: 44, h: 36, life: 0.22, dmg: 0, owner: f, kind: 'spark', color: '#9ad0ff' });
      return;
    }
    f.dashT = 0.38; f.vx = f.facing * 820; f.armor = 1.45; f.buff = Math.max(f.buff, 1.1); f.chargeReady = 1.4;
    melee(state, f, 82, 15, 440, (o) => { o.vy = -460; o.stun = Math.max(o.stun, 0.22); o.hornMark = 2.4; });
    addZone(state, { x: f.facing > 0 ? f.x - 10 : f.x - 118, y: f.y - 36, w: 128, h: 36, life: 0.38, dmg: 7, owner: f, kind: 'slam', color: '#9ad0ff' });
    addZone(state, { x: f.x - 16, y: f.y - 52, w: 32, h: 48, life: 0.32, dmg: 0, owner: f, kind: 'afterimage', color: '#3a78d4' });
    addZone(state, { x: f.facing > 0 ? f.x + 52 : f.x - 84, y: f.y - 20, w: 32, h: 20, life: 0.26, dmg: 0, owner: f, kind: 'spark', color: '#f2c43a' });
    addZone(state, { x: f.facing > 0 ? f.x + 18 : f.x - 78, y: f.y - 10, w: 60, h: 10, life: 0.5, dmg: 4, owner: f, kind: 'slam', color: '#f2c43a' });
    addZone(state, { x: f.x - 22, y: f.y - 8, w: 44, h: 8, life: 0.28, dmg: 3, owner: f, kind: 'slam', color: '#9ad0ff' });
    addZone(state, { x: f.facing > 0 ? f.x + 64 : f.x - 92, y: f.y - 62, w: 16, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'slam', color: '#f2c43a' });
    addZone(state, { x: f.facing > 0 ? f.x + 78 : f.x - 106, y: f.y - 50, w: 14, h: 20, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#fff6d0' });
    addZone(state, { x: f.facing > 0 ? f.x - 8 : f.x - 96, y: f.y - 14, w: 104, h: 12, life: 0.7, dmg: 3, owner: f, kind: 'slam', color: '#f2c43a' });
    addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 88, y: f.y - 8, w: 80, h: 8, life: 1.1, dmg: 3, owner: f, kind: 'slam', color: '#f2c43a' });
    for (let i = 1; i <= 3; i++) {
      addZone(state, { x: f.x + f.facing * i * 38 - 8, y: f.y - 30, w: 16, h: 30, life: 2.6, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    }
    const spikes = state.zones.filter((z) => z.owner === f && z.kind === 'hornspike' && z.life > 0);
    if (spikes.length >= 2) {
      const xs = spikes.map((z) => z.x + z.w / 2);
      const left = Math.min(...xs);
      const right = Math.max(...xs);
      addZone(state, { x: left, y: f.y - 46, w: Math.max(36, right - left), h: 46, life: 1.4, dmg: 5, owner: f, kind: 'hornspike', color: '#fff6d0' });
      for (const o of state.fighters) {
        if (o === f || !o.alive) continue;
        if (o.x > left && o.x < right && Math.abs(o.y - f.y) < 50) {
          o.stun = Math.max(o.stun, 0.42);
          o.hornMark = Math.max(o.hornMark || 0, 2.2);
          o.vx *= 0.2;
        }
      }
    }
  } else if (id === 'ember-paladin') {
    if (!f.onGround) {
      f.vy = Math.max(f.vy, 560);
      melee(state, f, 62, 13, 280, (o) => { o.burn = Math.max(o.burn, 1.8); o.vy = -240; });
      addZone(state, { x: f.x - 40, y: f.y - 12, w: 80, h: 14, life: 1.3, dmg: 4, owner: f, kind: 'magma', color: '#ff7a2a' });
      addZone(state, { x: f.x - 16, y: f.y - 52, w: 32, h: 52, life: 0.4, dmg: 6, owner: f, kind: 'pillar', color: '#ffb347' });
      addProj(state, { x: f.x, y: f.y - 12, vx: f.facing * 80, vy: 160, owner: f, dmg: 4, color: '#ff7a2a', grav: 500, bounce: 1, life: 0.45, w: 7, h: 7, kind: 'ember' });
      return;
    }
    f.shield = 32; f.armor = 2.9; f.reflect = Math.max(f.reflect, 1.4); f.hammerReady = 2.4;
    if ((f.overheat || 0) > 0) {
      f.overheat = 0;
      addZone(state, { x: f.x - 52, y: f.y - 22, w: 104, h: 22, life: 0.32, dmg: 9, owner: f, kind: 'slam', color: '#fff1c2' });
      addZone(state, { x: f.x - 40, y: f.y - 12, w: 80, h: 12, life: 1.4, dmg: 4, owner: f, kind: 'magma', color: '#ff7a2a' });
    }
    const shieldOnMagma = state.zones.some((z) => z.owner === f && z.kind === 'magma' && f.x > z.x && f.x < z.x + z.w && Math.abs(f.y - (z.y + z.h)) < 22);
    if (shieldOnMagma) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      f.armor = Math.max(f.armor, 1.2);
      addZone(state, { x: f.x - 12, y: f.y - 48, w: 24, h: 48, life: 0.5, dmg: 5, owner: f, kind: 'pillar', color: '#ff7a2a' });
    }
    melee(state, f, 50, 11, 300, (o) => { o.burn = Math.max(o.burn, 1.8); o.vx += f.facing * 220; });
    f.hp = Math.min(f.maxHp, f.hp + 8);
    addZone(state, { x: f.x - 58, y: f.y - 72, w: 116, h: 72, life: 3.0, dmg: 5, owner: f, kind: 'burnaura', color: '#ffb347' });
    addZone(state, { x: f.x - 22, y: f.y - 20, w: 44, h: 20, life: 1.2, dmg: 0, owner: f, kind: 'heal', color: '#fff1c2' });
    addZone(state, { x: f.x - 20, y: f.y - 74, w: 40, h: 22, life: 0.42, dmg: 0, owner: f, kind: 'spark', color: '#fff1c2' });
    addZone(state, { x: f.x - 28, y: f.y - 8, w: 56, h: 10, life: 1.6, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 46, y: f.y - 30, w: 38, h: 18, life: 0.22, dmg: 4, owner: f, kind: 'slam', color: '#ffb347' });
    addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 20, life: 0.28, dmg: 3, owner: f, kind: 'spark', color: '#fff1c2' });
  } else if (id === 'frost-lancer') {
    if (!f.onGround) {
      f.vy = Math.min(f.vy, -220);
      f.jumps = Math.min(f.jumps, 1);
      melee(state, f, 86, 12, 200, (o) => { o.freeze = Math.max(o.freeze, 0.4); o.slow = Math.max(o.slow, 1.2); });
      addZone(state, { x: f.x - 28, y: f.y + 2, w: 56, h: 10, life: 1.6, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
      addZone(state, { x: f.x + f.facing * 18 - 6, y: f.y - 8, w: 12, h: 42, life: 1.4, dmg: 4, owner: f, kind: 'ice', color: '#ffffff' });
      addProj(state, { x: f.x, y: f.y - 8, vx: f.facing * 60, vy: 240, owner: f, dmg: 5, color: '#d7f6ff', life: 0.45, w: 6, h: 12, kind: 'ice' });
      addZone(state, { x: f.x - 28, y: f.y - 10, w: 56, h: 12, life: 0.8, dmg: 3, owner: f, kind: 'freeze', color: '#b9f0ff' });
      return;
    }
    f.dashT = 0.36; f.vx = f.facing * 740;
    addZone(state, { x: f.facing > 0 ? f.x - 16 : f.x - 158, y: f.y - 22, w: 174, h: 22, life: 2.4, dmg: 4, owner: f, kind: 'freeze', color: '#b9f0ff' });
    addZone(state, { x: f.facing > 0 ? f.x + 20 : f.x - 70, y: f.y - 28, w: 50, h: 18, life: 1.1, dmg: 2, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addZone(state, { x: f.x - 12, y: f.y - 50, w: 24, h: 42, life: 0.26, dmg: 0, owner: f, kind: 'afterimage', color: '#7ec8e8' });
    addZone(state, { x: f.facing > 0 ? f.x + 36 : f.x - 52, y: f.y - 40, w: 12, h: 22, life: 0.7, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.facing > 0 ? f.x + 72 : f.x - 88, y: f.y - 36, w: 12, h: 18, life: 0.7, dmg: 3, owner: f, kind: 'ice', color: '#d7f6ff' });
    addZone(state, { x: f.facing > 0 ? f.x + 122 : f.x - 150, y: f.y - 86, w: 28, h: 86, life: 2.2, dmg: 6, owner: f, kind: 'pillar', color: '#d7f6ff' });
    addZone(state, { x: f.facing > 0 ? f.x + 118 : f.x - 154, y: f.y - 18, w: 36, h: 18, life: 2.2, dmg: 3, owner: f, kind: 'freeze', color: '#b9f0ff' });
    f.iceWall = 2.2;
    f.iceTrail = 2.4;
    for (const o of state.fighters) {
      if (o === f || !o.alive) continue;
      if (Math.abs(o.x - (f.x + f.facing * 132)) < 28 && Math.abs(o.y - f.y) < 70) o.freeze = Math.max(o.freeze, 0.5);
      if (Math.abs(o.x - (f.x + f.facing * 132)) < 48 && Math.abs(o.y - f.y) < 70) o.slow = Math.max(o.slow, 1.1);
    }
  } else if (id === 'storm-archer') {
    const trap = state.zones.find((z) => z.owner === f && z.kind === 'bolt' && z.life > 0.4 && z.w >= 40 && Math.abs((z.x + z.w / 2) - f.x) > 28);
    if (trap && f.onGround) {
      addZone(state, { x: f.x - 16, y: f.y - 36, w: 32, h: 28, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffe56a' });
      f.x = trap.x + trap.w / 2;
      f.y = Math.min(f.y, trap.y + trap.h + 8);
      f.invuln = Math.max(f.invuln, 0.22);
      addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 18, life: 0.24, dmg: 6, owner: f, kind: 'bolt', color: '#ffffff' });
      addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.32, dmg: 5, owner: f, kind: 'bolt', color: '#ffe56a' });
      for (const o of state.fighters) {
        if (o !== f && o.alive && Math.abs(o.x - f.x) < 70 && Math.abs(o.y - f.y) < 48) {
          o.stormMark = Math.max(o.stormMark || 0, 2.2);
          o.slow = Math.max(o.slow, 0.4);
        }
      }
      trap.life = 0;
      f.chargeShot = Math.max(f.chargeShot || 0, 1.0);
      return;
    }
    if (!f.onGround) {
      f.vy = Math.max(f.vy, 420);
      addZone(state, { x: f.x - 70, y: f.y - 20, w: 140, h: 28, life: 0.32, dmg: 8, owner: f, kind: 'bolt', color: '#ffe56a' });
      addProj(state, { x: f.x - 16, y: f.y - 20, vx: -40, vy: 360, owner: f, dmg: 6, color: '#ffe56a', life: 0.7, kind: 'arrow', pierce: 1 });
      addProj(state, { x: f.x, y: f.y - 16, vx: 0, vy: 400, owner: f, dmg: 7, color: '#ffffff', life: 0.7, kind: 'arrow', pierce: 2 });
      addProj(state, { x: f.x + 16, y: f.y - 20, vx: 40, vy: 360, owner: f, dmg: 6, color: '#c9b6ff', life: 0.7, kind: 'arrow', pierce: 1 });
      addZone(state, { x: f.x - 22, y: f.y - 8, w: 44, h: 12, life: 1.5, dmg: 4, owner: f, kind: 'bolt', color: '#ffe56a' });
      return;
    }
    f.vy = -860; f.jumps = 1;
    addZone(state, { x: f.x - 108, y: f.y - 108, w: 216, h: 132, life: 0.46, dmg: 12, owner: f, kind: 'bolt', color: '#c9b6ff' });
    for (const o of state.fighters) {
      if (o === f || !o.alive) continue;
      if (Math.hypot(o.x - f.x, o.y - f.y) < 120) {
        o.vx += Math.sign(f.x - o.x) * 180;
        o.slow = Math.max(o.slow, 0.45);
      }
    }
    addProj(state, { x: f.x, y: f.y - 40, vx: f.facing * 340, vy: 200, owner: f, dmg: 7, color: '#ffe56a', life: 0.8, kind: 'arrow', pierce: 2 });
    addProj(state, { x: f.x, y: f.y - 36, vx: f.facing * 270, vy: 260, owner: f, dmg: 5, color: '#c9b6ff', life: 0.74, kind: 'arrow', pierce: 1 });
    addProj(state, { x: f.x, y: f.y - 48, vx: f.facing * 220, vy: 300, owner: f, dmg: 4, color: '#ffffff', life: 0.6, kind: 'arrow', pierce: 1 });
    addZone(state, { x: f.x - 48, y: f.y - 18, w: 96, h: 18, life: 0.28, dmg: 5, owner: f, kind: 'bolt', color: '#ffe56a' });
    addZone(state, { x: f.x - 18, y: f.y - 150, w: 36, h: 90, life: 0.34, dmg: 6, owner: f, kind: 'bolt', color: '#ffffff' });
    addZone(state, { x: f.x - 28, y: f.y - 14, w: 56, h: 14, life: 1.8, dmg: 5, owner: f, kind: 'bolt', color: '#ffe56a' });
    const n = nearestEnemy(state, f);
    if (n) addZone(state, { x: Math.min(f.x, n.x), y: Math.min(f.y, n.y) - 40, w: Math.abs(n.x - f.x) || 20, h: 8, life: 0.2, dmg: 0, owner: f, kind: 'slash', color: '#ffe56a' });
  } else if (id === 'shadow-rogue') {
    const onStitch = state.zones.some((z) => z.owner === f && z.kind === 'stitch' && z.life > 0.2 && Math.abs(f.x - (z.x + z.w / 2)) < 28);
    addZone(state, { x: f.x - 14, y: f.y - 46, w: 28, h: 40, life: 2.4, dmg: 0, owner: f, kind: 'stitch', color: '#c0b4ff' });
    f.stitchT = 2.4;
    if (onStitch) {
      f.stealth = Math.max(f.stealth, 1.15);
      addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.2, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    }
    const n = nearestEnemy(state, f);
    const echoes = state.zones.filter((z) => z.owner === f && z.kind === 'afterimage' && z.life > 0.25);
    const foeNear = n && Math.abs(n.x - f.x) < 90;
    if (echoes.length && !foeNear) {
      const far = echoes.reduce((best, z) => (Math.abs((z.x + z.w / 2) - f.x) > Math.abs((best.x + best.w / 2) - f.x) ? z : best), echoes[0]);
      addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
      f.x = far.x + far.w / 2;
      f.y = Math.min(f.y, far.y + far.h);
      f.invuln = 0.28;
      f.stealth = Math.max(f.stealth, 0.7);
      melee(state, f, 42, 11, 140, (o) => { o.bleed = Math.max(o.bleed || 0, 2.0); });
      far.life = 0;
      return;
    }
    if (!f.onGround && n) {
      addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.2, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
      f.x = n.x - n.facing * 26;
      f.y = n.y - 8;
      f.facing = n.facing;
      f.vy = Math.max(f.vy, 280);
      f.invuln = 0.28;
      f.stealth = Math.max(f.stealth, 0.8);
      melee(state, f, 40, 14, 120, (o) => { o.bleed = Math.max(o.bleed || 0, 2.4); o.slow = Math.max(o.slow, 0.55); });
      addZone(state, { x: n.x - 16, y: n.y - 36, w: 32, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slash', color: '#ff8aa8' });
      return;
    }
    if (n) {
      const inSmoke = state.zones.some((z) => z.owner === f && z.kind === 'smoke' && Math.abs(f.x - (z.x + z.w / 2)) < 90);
      addZone(state, { x: f.x - 22, y: f.y - 48, w: 44, h: 48, life: 0.5, dmg: 0, owner: f, kind: 'smoke', color: '#8f7cff' });
      addZone(state, { x: f.x - 20, y: f.y - 44, w: 40, h: 44, life: 0.8, dmg: 6, owner: f, kind: 'afterimage', color: '#c0b4ff' });
      if (inSmoke) addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.4, dmg: 3, owner: f, kind: 'afterimage', color: '#8f7cff' });
      f.x = n.x - n.facing * 30;
      f.y = n.y;
      f.facing = n.facing;
      f.invuln = 0.32;
      f.stealth = Math.max(f.stealth, 0.7);
      melee(state, f, 38, 13, 90, (o) => { o.slow = Math.max(o.slow, 0.55); o.bleed = Math.max(o.bleed || 0, 2.4); });
      f.buff = Math.max(f.buff, 1.2);
      f.spinSlash = 1.8;
      if ((n.bleed || 0) > 0) {
        f.stealth = Math.max(f.stealth, 1.4);
        addZone(state, { x: n.x - 18, y: n.y - 42, w: 36, h: 38, life: 1.6, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
      }
      if ((f.stealth || 0) > 0.2) {
        addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.5, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
      }
      addZone(state, { x: f.x - 20, y: f.y - 42, w: 40, h: 34, life: 0.22, dmg: 0, owner: f, kind: 'slash', color: '#ebe4ff' });
      addZone(state, { x: n.x - 16, y: n.y - 36, w: 32, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slash', color: '#ff8aa8' });
      addZone(state, { x: n.x - 22, y: n.y - 50, w: 18, h: 40, life: 0.28, dmg: 3, owner: f, kind: 'afterimage', color: '#c0b4ff' });
      addZone(state, { x: n.x - 18, y: n.y - 28, w: 36, h: 10, life: 0.2, dmg: 4, owner: f, kind: 'slash', color: '#ff8aa8' });
      addZone(state, { x: n.x - 28, y: n.y - 46, w: 20, h: 36, life: 1.8, dmg: 4, owner: f, kind: 'afterimage', color: '#c0b4ff' });
      addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.6, dmg: 3, owner: f, kind: 'afterimage', color: '#8f7cff' });
    }
  } else if (id === 'grove-druid') {
    const n = nearestEnemy(state, f);
    if (n) {
      n.vx += Math.sign(f.x - n.x) * 460;
      n.stun = Math.max(n.stun, 0.38);
      hurt(n, 7, f, 40);
      addZone(state, { x: n.x - 18, y: n.y - 16, w: 36, h: 16, life: 0.7, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
      addZone(state, { x: Math.min(f.x, n.x), y: n.y - 10, w: Math.abs(n.x - f.x) || 16, h: 8, life: 0.4, dmg: 0, owner: f, kind: 'vine', color: '#3f9a4a' });
      addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 22, life: 2.6, dmg: 0, owner: f, kind: 'heal', color: '#b6ff7a' });
      addZone(state, { x: n.x - 10, y: n.y - 28, w: 20, h: 28, life: 0.5, dmg: 2, owner: f, kind: 'vine', color: '#3f9a4a' });
      addZone(state, { x: n.x - 22, y: n.y - 12, w: 44, h: 12, life: 1.2, dmg: 2, owner: f, kind: 'vine', color: '#b6ff7a' });
      addZone(state, { x: n.x - 14, y: n.y - 8, w: 28, h: 10, life: 1.6, dmg: 2, owner: f, kind: 'vine', color: '#3f9a4a' });
      n.slow = Math.max(n.slow, 0.9);
      if (!f.onGround) addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 18, life: 0.35, dmg: 3, owner: f, kind: 'pollen', color: '#b6ff7a' });
    }
    if (!f.onGround) {
      addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 22, life: 2.4, dmg: 0, owner: f, kind: 'heal', color: '#b6ff7a' });
      addZone(state, { x: f.x - 20, y: f.y - 8, w: 40, h: 16, life: 0.4, dmg: 3, owner: f, kind: 'pollen', color: '#f0d36a' });
    }
    addZone(state, { x: f.x - 10, y: f.y - 54, w: 20, h: 54, life: 3.2, dmg: 0, owner: f, kind: 'heal', color: '#3f9a4a' });
    addZone(state, { x: f.x - 22, y: f.y - 62, w: 44, h: 16, life: 3.2, dmg: 3, owner: f, kind: 'pollen', color: '#b6ff7a' });
    const onSeed = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (onSeed) {
      f.hp = Math.min(f.maxHp, f.hp + 8);
      addZone(state, { x: f.x + f.facing * 22 - 8, y: f.y - 40, w: 16, h: 40, life: 1.6, dmg: 3, owner: f, kind: 'vine', color: '#3f9a4a' });
      addZone(state, { x: f.x - f.facing * 28 - 8, y: f.y - 36, w: 16, h: 36, life: 1.4, dmg: 3, owner: f, kind: 'vine', color: '#b6ff7a' });
    }
    if ((f.dashT || 0) > 0) addZone(state, { x: f.x - 18, y: f.y - 16, w: 36, h: 16, life: 1.8, dmg: 0, owner: f, kind: 'heal', color: '#b6ff7a' });
  } else if (id === 'iron-golem') {
    addZone(state, { x: f.x - 88, y: f.y - 24, w: 176, h: 28, life: 0.32, dmg: 13, owner: f, kind: 'slam', color: '#c5ced8' });
    addProj(state, { x: f.x + f.facing * 18, y: f.y - 36, vx: f.facing * 340, vy: -180, owner: f, dmg: 10, color: '#c5ced8', grav: 700, life: 1.1, w: 14, h: 14, kind: 'rock' });
    addZone(state, { x: f.x - 50, y: f.y - 10, w: 100, h: 10, life: 0.4, dmg: 4, owner: f, kind: 'slam', color: '#9ad0ff' });
    addZone(state, { x: f.x - 70, y: f.y - 16, w: 140, h: 16, life: 0.28, dmg: 5, owner: f, kind: 'slam', color: '#c5ced8' });
    addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 160, vy: -120, owner: f, dmg: 4, color: '#c5ced8', grav: 620, bounce: 1, life: 0.7, w: 8, h: 8, kind: 'rock' });
    addProj(state, { x: f.x - f.facing * 10, y: f.y - 30, vx: -f.facing * 220, vy: -140, owner: f, dmg: 6, color: '#9ad0ff', grav: 640, life: 0.8, w: 10, h: 10, kind: 'rock' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 88 && Math.abs(o.y - f.y) < 28) { o.stun = Math.max(o.stun, 0.36); o.jumps = Math.max(o.jumps, 2); }
    addZone(state, { x: f.x - 70, y: f.y - 36, w: 16, h: 36, life: 1.4, dmg: 3, owner: f, kind: 'pillar', color: '#c5ced8' });
    addZone(state, { x: f.x + 54, y: f.y - 36, w: 16, h: 36, life: 1.4, dmg: 3, owner: f, kind: 'pillar', color: '#9ad0ff' });
    f.slamReady = 1.2;
    if (!f.onGround) {
      addZone(state, { x: f.x - 32, y: f.y - 14, w: 64, h: 14, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
      f.vy = Math.max(f.vy, 480);
      addZone(state, { x: f.x - 48, y: f.y - 12, w: 96, h: 16, life: 0.28, dmg: 7, owner: f, kind: 'slam', color: '#9ad0ff' });
      addProj(state, { x: f.x, y: f.y - 16, vx: 0, vy: 260, owner: f, dmg: 6, color: '#c5ced8', grav: 700, life: 0.6, w: 12, h: 12, kind: 'rock' });
    }
    addZone(state, { x: f.x - 86, y: f.y - 48, w: 18, h: 48, life: 2.4, dmg: 4, owner: f, kind: 'pillar', color: '#c5ced8' });
    addZone(state, { x: f.x + 68, y: f.y - 48, w: 18, h: 48, life: 2.4, dmg: 4, owner: f, kind: 'pillar', color: '#9ad0ff' });
    if ((f.armor || 0) > 0.4) {
      addZone(state, { x: f.x + f.facing * 36 - 10, y: f.y - 32, w: 20, h: 32, life: 1.6, dmg: 3, owner: f, kind: 'pillar', color: '#f0b429' });
    }
    const nearWall = state.zones.find((z) => z.owner === f && z.kind === 'pillar' && z.life > 0.3 && Math.abs((z.x + z.w / 2) - f.x) < 90);
    if (nearWall) {
      addZone(state, { x: nearWall.x - 12, y: nearWall.y - 8, w: 40, h: 40, life: 0.24, dmg: 6, owner: f, kind: 'slam', color: '#c5ced8' });
      addProj(state, { x: nearWall.x, y: nearWall.y, vx: f.facing * 220, vy: -80, owner: f, dmg: 4, color: '#9ad0ff', grav: 520, life: 0.5, w: 8, h: 8, kind: 'rock' });
      nearWall.life = 0;
    }
  } else if (id === 'sky-monk') {
    f.vy = -860; melee(state, f, 44, 12, 320);
    addZone(state, { x: f.x - 30, y: f.y - 74, w: 60, h: 54, life: 0.24, dmg: 0, owner: f, kind: 'spark', color: '#ffd27a' });
    addZone(state, { x: f.x - 16, y: f.y - 54, w: 32, h: 40, life: 0.28, dmg: 0, owner: f, kind: 'afterimage', color: '#ffd27a' });
    addZone(state, { x: f.x - 36, y: f.y - 12, w: 72, h: 12, life: 0.22, dmg: 4, owner: f, kind: 'slam', color: '#fff1c2' });
    addZone(state, { x: f.x - 20, y: f.y - 90, w: 40, h: 50, life: 0.2, dmg: 5, owner: f, kind: 'spark', color: '#ffd27a' });
    addZone(state, { x: f.x - 28, y: f.y - 110, w: 56, h: 24, life: 0.22, dmg: 4, owner: f, kind: 'spark', color: '#fff1c2' });
    addZone(state, { x: f.x - 40, y: f.y - 18, w: 80, h: 18, life: 0.3, dmg: 4, owner: f, kind: 'slam', color: '#ffd27a' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 46) { o.vy = -400; o.stun = Math.max(o.stun, 0.18); }
    if (!f.onGround) {
      addZone(state, { x: f.x - 24, y: f.y - 28, w: 48, h: 20, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
      melee(state, f, 50, 8, 220, (o) => { o.vy = 180; });
      addZone(state, { x: f.x - 20, y: f.y - 6, w: 40, h: 28, life: 0.22, dmg: 4, owner: f, kind: 'slam', color: '#fff1c2' });
    }
    addZone(state, { x: f.x - 40, y: f.y - 40, w: 80, h: 28, life: 0.28, dmg: 4, owner: f, kind: 'spark', color: '#ffd27a' });
    f.slamReady = Math.max(f.slamReady || 0, 1.1);
    if ((f.qiDash || 0) > 0) {
      addZone(state, { x: f.facing > 0 ? f.x + 12 : f.x - 68, y: f.y - 36, w: 56, h: 18, life: 0.24, dmg: 4, owner: f, kind: 'spark', color: '#fff1c2' });
    }
    if ((f.slamReady || 0) > 0.4) {
      addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 64, y: f.y - 40, w: 56, h: 20, life: 0.22, dmg: 4, owner: f, kind: 'spark', color: '#ffd27a' });
    }
  } else if (id === 'tide-mage') {
    for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 140) { o.vx += f.facing * 420; o.slow = Math.max(o.slow, 0.8); hurt(o, 8, f, 80); }
    addZone(state, { x: f.facing > 0 ? f.x : f.x - 140, y: f.y - 30, w: 140, h: 30, life: 0.32, dmg: 3, owner: f, kind: 'bolt', color: '#7ae0ff' });
    addZone(state, { x: f.facing > 0 ? f.x + 20 : f.x - 96, y: f.y - 10, w: 76, h: 12, life: 2.4, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
    addZone(state, { x: f.facing > 0 ? f.x + 90 : f.x - 120, y: f.y - 36, w: 30, h: 24, life: 0.22, dmg: 4, owner: f, kind: 'slam', color: '#b8f4ff' });
    addProj(state, { x: f.x + f.facing * 40, y: f.y - 28, vx: f.facing * 300, owner: f, dmg: 5, color: '#7ae0ff', life: 0.5, w: 12, h: 10 });
    addZone(state, { x: f.facing > 0 ? f.x + 40 : f.x - 110, y: f.y - 12, w: 70, h: 12, life: 1.6, dmg: 2, owner: f, kind: 'freeze', color: '#b8f4ff' });
    addZone(state, { x: f.x - 24, y: f.y - 10, w: 48, h: 10, life: 1.8, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 110 && Math.abs(o.y - f.y) < 24) o.vx += f.facing * 160;
    const onPuddle = state.zones.some((z) => z.owner === f && z.kind === 'freeze' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (onPuddle) addZone(state, { x: f.facing > 0 ? f.x : f.x - 170, y: f.y - 34, w: 170, h: 34, life: 0.28, dmg: 4, owner: f, kind: 'bolt', color: '#b8f4ff' });
    if (!f.onGround) {
      addZone(state, { x: f.x - 22, y: f.y - 12, w: 44, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
      addProj(state, { x: f.x - 20, y: f.y - 40, vx: -40, vy: 180, owner: f, dmg: 4, color: '#7ae0ff', life: 0.6, w: 10, h: 10 });
      addProj(state, { x: f.x + 20, y: f.y - 40, vx: 40, vy: 180, owner: f, dmg: 4, color: '#b8f4ff', life: 0.6, w: 10, h: 10 });
    }
    addZone(state, { x: f.x + f.facing * 48 - 12, y: f.y - 70, w: 24, h: 70, life: 0.55, dmg: 6, owner: f, kind: 'pillar', color: '#7ae0ff' });
    addProj(state, { x: f.x + f.facing * 48, y: f.y - 20, vx: 0, vy: -180, owner: f, dmg: 4, color: '#b8f4ff', life: 0.5, w: 8, h: 8 });
    if (onPuddle) addZone(state, { x: f.x - f.facing * 36 - 12, y: f.y - 62, w: 24, h: 62, life: 0.5, dmg: 5, owner: f, kind: 'pillar', color: '#b8f4ff' });
    if (onPuddle) addProj(state, { x: f.x + f.facing * 18, y: f.y - 30, vx: f.facing * 380, owner: f, dmg: 6, color: '#b8f4ff', w: 14, h: 14 });
    if ((f.bubble || 0) > 0) addZone(state, { x: f.x - 36, y: f.y - 12, w: 72, h: 12, life: 1.2, dmg: 3, owner: f, kind: 'freeze', color: '#7ae0ff' });
  } else if (id === 'bone-reaper') {
    const n = nearestEnemy(state, f);
    if (n && Math.abs(n.x - f.x) < 120) {
      const drain = n.hp < n.maxHp * 0.4 ? 15 : 11;
      hurt(n, drain, f, 40);
      n.vx += Math.sign(f.x - n.x) * 300;
      f.hp = Math.min(f.maxHp, f.hp + (drain > 11 ? 18 : 13));
      addZone(state, { x: Math.min(f.x, n.x), y: f.y - 36, w: Math.abs(n.x - f.x) || 20, h: 8, life: 0.28, dmg: 0, owner: f, kind: 'slash', color: '#d7b4ff' });
      addZone(state, { x: n.x - 12, y: n.y - 40, w: 24, h: 24, life: 0.2, dmg: 0, owner: f, kind: 'spark', color: '#c9f0a8' });
      addZone(state, { x: f.x - 16, y: f.y - 48, w: 32, h: 20, life: 0.24, dmg: 0, owner: f, kind: 'heal', color: '#c9f0a8' });
      n.slow = Math.max(n.slow, 0.6);
      addZone(state, { x: n.x - 16, y: n.y - 48, w: 32, h: 20, life: 0.4, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
      if (f.hp < f.maxHp * 0.4) addZone(state, { x: f.x - 28, y: f.y - 36, w: 56, h: 32, life: 0.35, dmg: 4, owner: f, kind: 'smoke', color: '#c9f0a8' });
      if (n.hp < n.maxHp * 0.4) addZone(state, { x: n.x - 20, y: n.y - 28, w: 40, h: 24, life: 0.8, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
    }
    if (!f.onGround) {
      addZone(state, { x: f.x - 22, y: f.y - 30, w: 44, h: 26, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
      f.vy = Math.max(f.vy, 320);
      melee(state, f, 60, 10, 180, (o) => { o.slow = Math.max(o.slow, 0.7); if (o.hp < o.maxHp * 0.45) f.hp = Math.min(f.maxHp, f.hp + 5); });
    }
    addProj(state, { x: f.x, y: f.y - 36, vx: f.facing * 220, vy: -40, owner: f, dmg: 5, color: '#c9f0a8', life: 0.8, w: 8, h: 8, kind: 'seed' });
    addZone(state, { x: f.x - 18, y: f.y - 28, w: 36, h: 20, life: 0.4, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
    const inSmoke = state.zones.some((z) => z.owner === f && z.kind === 'smoke' && Math.abs(f.x - (z.x + z.w / 2)) < 80);
    if (inSmoke) {
      f.hp = Math.min(f.maxHp, f.hp + 4);
      addZone(state, { x: f.x - 24, y: f.y - 32, w: 48, h: 24, life: 0.5, dmg: 3, owner: f, kind: 'smoke', color: '#e4c8ff' });
    }
    if ((f.spin || 0) > 0) {
      f.hp = Math.min(f.maxHp, f.hp + 4);
      addZone(state, { x: f.x - 28, y: f.y - 36, w: 56, h: 28, life: 0.3, dmg: 4, owner: f, kind: 'smoke', color: '#c9f0a8' });
    }
  } else if (id === 'crystal-guard') {
    f.reflect = 2.0;
    f.armor = Math.max(f.armor, 0.9);
    for (let i = 0; i < 5; i++) {
      const a = -0.7 + i * 0.35;
      addProj(state, { x: f.x, y: f.y - 28, vx: Math.cos(a) * f.facing * 280, vy: Math.sin(a) * 180, owner: f, dmg: 5, color: '#9af0ff', life: 0.55 });
    }
    addZone(state, { x: f.facing > 0 ? f.x + 18 : f.x - 40, y: f.y - 48, w: 22, h: 48, life: 0.7, dmg: 4, owner: f, kind: 'pillar', color: '#9af0ff' });
    addZone(state, { x: f.facing > 0 ? f.x + 42 : f.x - 64, y: f.y - 56, w: 22, h: 56, life: 1.8, dmg: 3, owner: f, kind: 'pillar', color: '#ffffff' });
    addZone(state, { x: f.facing > 0 ? f.x + 28 : f.x - 50, y: f.y - 40, w: 18, h: 40, life: 1.6, dmg: 2, owner: f, kind: 'pillar', color: '#9af0ff' });
    addZone(state, { x: f.x - 36, y: f.y - 56, w: 72, h: 56, life: 0.3, dmg: 0, owner: f, kind: 'spark', color: '#ffffff' });
    addProj(state, { x: f.x, y: f.y - 30, vx: f.facing * 240, vy: -80, owner: f, dmg: 4, color: '#ffffff', life: 0.5, bounce: 1, w: 7, h: 7 });
    if (!f.onGround) {
      addProj(state, { x: f.x, y: f.y - 22, vx: f.facing * 200, vy: -30, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
      for (let i = -2; i <= 2; i++) addProj(state, { x: f.x + i * 10, y: f.y - 36, vx: i * 40, vy: 200, owner: f, dmg: 3, color: '#ffffff', life: 0.5, w: 6, h: 6, bounce: 1 });
    }
    addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 260, vy: -20, owner: f, dmg: 4, color: '#ffffff', life: 0.7, w: 7, h: 7, bounce: 2 });
    addZone(state, { x: f.facing > 0 ? f.x + 54 : f.x - 76, y: f.y - 64, w: 22, h: 64, life: 2.2, dmg: 3, owner: f, kind: 'pillar', color: '#e8ffff' });
    if ((f.reflect || 0) > 1.2) {
      addProj(state, { x: f.x, y: f.y - 34, vx: -f.facing * 220, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.45, w: 6, h: 6, bounce: 1 });
    }
    if ((f.shield || 0) > 0) addZone(state, { x: f.facing > 0 ? f.x + 16 : f.x - 28, y: f.y - 32, w: 12, h: 32, life: 1.1, dmg: 3, owner: f, kind: 'ice', color: '#9af0ff' });
  } else if (id === 'venom-assassin') {
    addProj(state, { x: f.x + f.facing * 12, y: f.y - 30, vx: f.facing * 520, owner: f, dmg: 6, color: '#9dff6a', kind: 'poison' });
    addProj(state, { x: f.x + f.facing * 10, y: f.y - 24, vx: f.facing * 460, vy: 40, owner: f, dmg: 4, color: '#d4ff7a', kind: 'poison', life: 0.9 });
    addZone(state, { x: f.facing > 0 ? f.x + 16 : f.x - 74, y: f.y - 38, w: 58, h: 30, life: 1.8, dmg: 3, owner: f, kind: 'pollen', color: '#9dff6a' });
    addProj(state, { x: f.x + f.facing * 8, y: f.y - 36, vx: f.facing * 400, vy: -30, owner: f, dmg: 3, color: '#d4ff7a', kind: 'poison', life: 0.7 });
    for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 70 && Math.sign(o.x - f.x) === f.facing) o.poison = Math.max(o.poison, 1.6);
    addZone(state, { x: f.facing > 0 ? f.x + 40 : f.x - 90, y: f.y - 28, w: 50, h: 20, life: 1.2, dmg: 2, owner: f, kind: 'pollen', color: '#d4ff7a' });
    addZone(state, { x: f.facing > 0 ? f.x + 70 : f.x - 110, y: f.y - 22, w: 28, h: 16, life: 1.4, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
    const poisonedNear = state.fighters.some((o) => o !== f && o.alive && (o.poison || 0) > 0.4 && Math.abs(o.x - f.x) < 160);
    if (poisonedNear) addProj(state, { x: f.x + f.facing * 14, y: f.y - 28, vx: f.facing * 500, owner: f, dmg: 4, color: '#d4ff7a', kind: 'poison', life: 0.7 });
    if (!f.onGround) {
      addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
      addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: 160, owner: f, dmg: 4, color: '#9dff6a', kind: 'poison', life: 0.6 });
      addZone(state, { x: f.x - 22, y: f.y - 8, w: 44, h: 16, life: 1.1, dmg: 2, owner: f, kind: 'pollen', color: '#d4ff7a' });
    }
    addZone(state, { x: f.facing > 0 ? f.x + 24 : f.x - 88, y: f.y - 28, w: 64, h: 24, life: 2.2, dmg: 3, owner: f, kind: 'pollen', color: '#9dff6a' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - (f.x + f.facing * 56)) < 40) o.poison = Math.max(o.poison, 2.2);
    const inMist = state.zones.some((z) => z.owner === f && z.kind === 'pollen' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (inMist) addProj(state, { x: f.x + f.facing * 10, y: f.y - 32, vx: f.facing * 540, owner: f, dmg: 5, color: '#d4ff7a', kind: 'poison', life: 0.7 });
    if ((f.stealth || 0) > 0) addZone(state, { x: f.x - 28, y: f.y - 22, w: 56, h: 22, life: 1.4, dmg: 3, owner: f, kind: 'pollen', color: '#9dff6a' });
  } else if (id === 'solar-cleric') {
    addZone(state, { x: f.facing > 0 ? f.x : f.x - 184, y: f.y - 42, w: 184, h: 18, life: 0.55, dmg: 12, owner: f, kind: 'beam', color: '#ffe98a' });
    addZone(state, { x: f.facing > 0 ? f.x + 150 : f.x - 174, y: f.y - 90, w: 24, h: 90, life: 0.4, dmg: 6, owner: f, kind: 'pillar', color: '#fff6d0' });
    addZone(state, { x: f.x - 28, y: f.y - 70, w: 56, h: 24, life: 0.3, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
    addZone(state, { x: f.facing > 0 ? f.x + 80 : f.x - 140, y: f.y - 18, w: 60, h: 18, life: 1.4, dmg: 3, owner: f, kind: 'beam', color: '#fff6d0' });
    addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 16, life: 1.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
    f.hp = Math.min(f.maxHp, f.hp + 10);
    if (f.hp < f.maxHp * 0.45) f.hp = Math.min(f.maxHp, f.hp + 6);
    if (!f.onGround) {
      addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
      addZone(state, { x: f.x - 14, y: f.y - 8, w: 28, h: 70, life: 0.45, dmg: 6, owner: f, kind: 'pillar', color: '#fff6d0' });
      f.hp = Math.min(f.maxHp, f.hp + 4);
    }
    addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 18, life: 2.4, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
    addZone(state, { x: f.facing > 0 ? f.x + 70 : f.x - 98, y: f.y - 16, w: 28, h: 16, life: 1.6, dmg: 4, owner: f, kind: 'beam', color: '#fff6d0' });
    const onSpot = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 60);
    if (onSpot) addZone(state, { x: f.facing > 0 ? f.x : f.x - 220, y: f.y - 50, w: 220, h: 28, life: 0.4, dmg: 8, owner: f, kind: 'beam', color: '#fff6d0' });
    if (onSpot) {
      f.hp = Math.min(f.maxHp, f.hp + 4);
      addZone(state, { x: f.x - 18, y: f.y - 56, w: 36, h: 56, life: 0.4, dmg: 5, owner: f, kind: 'pillar', color: '#ffe98a' });
    }
    if ((f.buff || 0) > 0) f.hp = Math.min(f.maxHp, f.hp + 4);
  } else if (id === 'gear-tinker') {
    const extra = charById(f.charId).passive.name === '備件' ? 3 : 0;
    state.turrets.push({ x: f.x, y: f.y, owner: f, life: 9 + extra, cd: 0 });
    addProj(state, { x: f.x + f.facing * 12, y: f.y - 28, vx: f.facing * 300, owner: f, dmg: 5, color: '#ffcc66', life: 0.4, w: 8, h: 8 });
    addProj(state, { x: f.x + f.facing * 8, y: f.y - 22, vx: f.facing * 180, vy: -80, owner: f, dmg: 3, color: '#e8d2a8', grav: 400, life: 0.5, w: 6, h: 6 });
    addZone(state, { x: f.facing > 0 ? f.x + 10 : f.x - 36, y: f.y - 30, w: 26, h: 14, life: 0.2, dmg: 0, owner: f, kind: 'spark', color: '#ffcc66' });
    addProj(state, { x: f.x + f.facing * 18, y: f.y - 20, vx: f.facing * 200, vy: -40, owner: f, dmg: 3, color: '#e8d2a8', grav: 380, bounce: 1, life: 0.55, w: 6, h: 6 });
    addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 18, life: 0.24, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
    if (!f.onGround) {
      addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
      state.mines.push({ x: f.x, y: f.y, owner: f, life: 2.2, arm: 0.25 });
      addZone(state, { x: f.x - 14, y: f.y - 8, w: 28, h: 10, life: 0.3, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
    }
    const turret = state.turrets[state.turrets.length - 1];
    if (turret && turret.owner === f) turret.cd = 0;
    addProj(state, { x: f.x + f.facing * 16, y: f.y - 26, vx: f.facing * 340, owner: f, dmg: 5, color: '#7ad0ff', life: 0.5, w: 8, h: 8, bounce: 1 });
    for (const m of state.mines) {
      if (m.owner === f && Math.abs(m.x - f.x) < 90) {
        m.arm = 0;
        m.life = Math.min(m.life, 0.05);
      }
    }
    const ownTurret = state.turrets.some((t) => t.owner === f && t.life > 0.4);
    if (ownTurret) addProj(state, { x: f.x + f.facing * 12, y: f.y - 24, vx: f.facing * 260, vy: -30, owner: f, dmg: 4, color: '#ffcc66', life: 0.45, w: 8, h: 8, bounce: 1 });
    if (ownTurret) addZone(state, { x: f.x - 16, y: f.y - 18, w: 32, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#7ad0ff' });
  } else if (id === 'wind-dancer') {
    f.dashT = 0.22; f.vx = f.facing * 760; f.invuln = 0.22; melee(state, f, 52, 9, 150);
    addZone(state, { x: f.facing > 0 ? f.x - 8 : f.x - 74, y: f.y - 28, w: 82, h: 16, life: 0.75, dmg: 4, owner: f, kind: 'slash', color: '#b8fff4' });
    addZone(state, { x: f.facing > 0 ? f.x + 50 : f.x - 70, y: f.y - 40, w: 20, h: 28, life: 0.3, dmg: 3, owner: f, kind: 'slash', color: '#ffffff' });
    addZone(state, { x: f.x - 24, y: f.y - 56, w: 48, h: 20, life: 0.22, dmg: 0, owner: f, kind: 'slash', color: '#b8fff4' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 70) o.vy = Math.min(o.vy, -220);
    addZone(state, { x: f.facing > 0 ? f.x + 60 : f.x - 88, y: f.y - 36, w: 28, h: 28, life: 0.4, dmg: 3, owner: f, kind: 'slash', color: '#ffffff' });
    const nearTwister = state.tornadoes.some((tw) => tw.owner === f && Math.abs(tw.x - f.x) < 90);
    if (nearTwister) addZone(state, { x: f.facing > 0 ? f.x + 20 : f.x - 64, y: f.y - 40, w: 44, h: 24, life: 0.3, dmg: 5, owner: f, kind: 'slash', color: '#ffffff' });
    if (!f.onGround) {
      addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 14, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
      f.vy = Math.min(f.vy, -180);
      addZone(state, { x: f.x - 28, y: f.y - 24, w: 56, h: 18, life: 0.24, dmg: 4, owner: f, kind: 'slash', color: '#ffffff' });
    }
    addZone(state, { x: f.facing > 0 ? f.x + 20 : f.x - 92, y: f.y - 22, w: 72, h: 14, life: 1.1, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 80) o.vy = Math.min(o.vy, -160);
    const onWind = state.zones.some((z) => z.owner === f && z.kind === 'slash' && z.life > 0.4 && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (onWind) addZone(state, { x: f.facing > 0 ? f.x + 28 : f.x - 76, y: f.y - 34, w: 48, h: 16, life: 0.28, dmg: 4, owner: f, kind: 'slash', color: '#ffffff' });
    if (!f.onGround && f.vy > 40) addZone(state, { x: f.x - 24, y: f.y - 20, w: 48, h: 16, life: 0.24, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  } else if (id === 'magma-brute') {
    addZone(state, { x: f.x - 30, y: f.y - 86, w: 60, h: 86, life: 0.5, dmg: 14, owner: f, kind: 'erupt', color: '#ff7a2a' });
    addProj(state, { x: f.x + f.facing * 10, y: f.y - 30, vx: f.facing * 260, vy: -240, owner: f, dmg: 8, color: '#ff7a2a', grav: 640, life: 0.9, w: 10, h: 10 });
    addZone(state, { x: f.x - 16, y: f.y - 70, w: 32, h: 70, life: 0.7, dmg: 5, owner: f, kind: 'pillar', color: '#ffb347' });
    addZone(state, { x: f.x - 44, y: f.y - 14, w: 88, h: 14, life: 1.4, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x, y: f.y - 40, vx: -f.facing * 140, vy: -220, owner: f, dmg: 4, color: '#ffb347', grav: 560, life: 0.7, w: 8, h: 8 });
    addProj(state, { x: f.x - f.facing * 8, y: f.y - 26, vx: -f.facing * 180, vy: -200, owner: f, dmg: 5, color: '#ffb347', grav: 600, life: 0.7, w: 8, h: 8 });
    f.vy = Math.min(f.vy, -320);
    addZone(state, { x: f.x - 20, y: f.y - 8, w: 40, h: 10, life: 1.1, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    if (f.hp < f.maxHp * 0.4) {
      addZone(state, { x: f.x - 36, y: f.y - 12, w: 72, h: 12, life: 1.3, dmg: 4, owner: f, kind: 'magma', color: '#ff7a2a' });
      addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 160, vy: -180, owner: f, dmg: 4, color: '#ffb347', grav: 520, bounce: 1, life: 0.55, w: 7, h: 7 });
    }
    f.slamReady = 1.1;
    if (!f.onGround) {
      addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
      addZone(state, { x: f.x - 36, y: f.y - 12, w: 72, h: 14, life: 1.2, dmg: 4, owner: f, kind: 'magma', color: '#ff7a2a' });
      addProj(state, { x: f.x, y: f.y - 18, vx: f.facing * 80, vy: 200, owner: f, dmg: 5, color: '#ffb347', grav: 560, life: 0.55, w: 8, h: 8 });
    }
    addZone(state, { x: f.x - 48, y: f.y - 14, w: 96, h: 14, life: 1.8, dmg: 4, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 12, y: f.y - 90, w: 24, h: 90, life: 0.45, dmg: 6, owner: f, kind: 'pillar', color: '#ffb347' });
    const onMagma = state.zones.some((z) => z.owner === f && z.kind === 'magma' && f.x > z.x && f.x < z.x + z.w && Math.abs(f.y - (z.y + z.h)) < 22);
    if (onMagma) addZone(state, { x: f.x - 16, y: f.y - 70, w: 32, h: 70, life: 0.5, dmg: 6, owner: f, kind: 'pillar', color: '#ff7a2a' });
    if ((f.slamReady || 0) > 0.3) addZone(state, { x: f.x - 14, y: f.y - 56, w: 28, h: 56, life: 0.4, dmg: 5, owner: f, kind: 'pillar', color: '#ffb347' });
  } else if (id === 'phantom-bard') {
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 150) { o.slow = 1.8; o.dashT = 0; hurt(o, 4, f, 30); }
    addZone(state, { x: f.x - 70, y: f.y - 50, w: 140, h: 60, life: 0.28, dmg: 0, owner: f, kind: 'slash', color: '#f0a0ff' });
    addProj(state, { x: f.x + f.facing * 10, y: f.y - 30, vx: f.facing * 300, vy: -90, owner: f, dmg: 6, color: '#f0a0ff', bounce: 1, grav: 180 });
    addProj(state, { x: f.x + f.facing * 8, y: f.y - 24, vx: f.facing * 260, vy: 40, owner: f, dmg: 5, color: '#ffe08a', bounce: 1, grav: 180 });
    addZone(state, { x: f.x - 50, y: f.y - 40, w: 100, h: 24, life: 0.24, dmg: 0, owner: f, kind: 'slash', color: '#ffe08a' });
    addProj(state, { x: f.x, y: f.y - 34, vx: -f.facing * 220, vy: -60, owner: f, dmg: 4, color: '#ffe08a', bounce: 1, grav: 160, life: 0.7 });
    addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 18, life: 0.28, dmg: 3, owner: f, kind: 'slash', color: '#f0a0ff' });
    addProj(state, { x: f.x, y: f.y - 40, vx: f.facing * 180, vy: -120, owner: f, dmg: 3, color: '#ffe08a', bounce: 1, grav: 140, life: 0.8 });
    const slowedNear = state.fighters.some((o) => o !== f && o.alive && (o.slow || 0) > 0.4 && Math.hypot(o.x - f.x, o.y - f.y) < 160);
    if (slowedNear) addProj(state, { x: f.x, y: f.y - 32, vx: f.facing * 240, vy: -40, owner: f, dmg: 4, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.7 });
    if (!f.onGround) {
      addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
      addProj(state, { x: f.x, y: f.y - 30, vx: -f.facing * 160, vy: 80, owner: f, dmg: 3, color: '#ffe08a', bounce: 1, grav: 160, life: 0.55 });
      addProj(state, { x: f.x, y: f.y - 22, vx: f.facing * 120, vy: 140, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 180, life: 0.55 });
    }
    addProj(state, { x: f.x, y: f.y - 36, vx: f.facing * 200, vy: -140, owner: f, dmg: 4, color: '#ffe08a', bounce: 2, grav: 140, life: 0.9 });
    addZone(state, { x: f.x - 48, y: f.y - 36, w: 96, h: 20, life: 0.3, dmg: 3, owner: f, kind: 'slash', color: '#f0a0ff' });
    const notesNear = state.projectiles.some((p) => p.owner === f && p.life > 0.2 && Math.hypot(p.x - f.x, p.y - (f.y - 28)) < 120);
    if (notesNear) f.hp = Math.min(f.maxHp, f.hp + 4);
    if (Math.abs(f.vx) < 18) addProj(state, { x: f.x, y: f.y - 30, vx: f.facing * 160, vy: -80, owner: f, dmg: 3, color: '#ffe08a', bounce: 1, grav: 150, life: 0.7 });
  } else if (id === 'void-walker') {
    addZone(state, { x: f.x - 30, y: f.y - 52, w: 60, h: 58, life: 0.95, dmg: 4, owner: f, kind: 'well', color: '#9a7aff' });
    for (const p of state.projectiles) {
      if (p.owner !== f && Math.hypot(p.x - f.x, p.y - (f.y - 28)) < 48) p.life = 0;
    }
    f.x += f.facing * 160; f.invuln = 0.2;
    addZone(state, { x: f.x - 24, y: f.y - 40, w: 48, h: 40, life: 0.22, dmg: 5, owner: f, kind: 'slam', color: '#7af0ff' });
    addZone(state, { x: f.x - 18, y: f.y - 58, w: 36, h: 22, life: 0.28, dmg: 0, owner: f, kind: 'well', color: '#9a7aff' });
    addZone(state, { x: f.x - 28, y: f.y - 48, w: 56, h: 40, life: 0.5, dmg: 4, owner: f, kind: 'well', color: '#7af0ff' });
    addZone(state, { x: f.x - 18, y: f.y - 36, w: 36, h: 28, life: 0.7, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 70) o.vx += Math.sign(f.x - o.x) * 180;
    addZone(state, { x: f.x - f.facing * 80, y: f.y - 40, w: 28, h: 28, life: 0.55, dmg: 3, owner: f, kind: 'well', color: '#7af0ff' });
    f.stealth = Math.max(f.stealth, 0.35);
    if (!f.onGround) {
      addZone(state, { x: f.x - 16, y: f.y - 34, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#7af0ff' });
      addZone(state, { x: f.x - 22, y: f.y - 8, w: 44, h: 36, life: 0.4, dmg: 4, owner: f, kind: 'well', color: '#9a7aff' });
    }
    addZone(state, { x: f.x - f.facing * 160 - 18, y: f.y - 44, w: 36, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'well', color: '#7af0ff' });
    const throughRift = state.zones.some((z) => z.owner === f && z.kind === 'well' && Math.hypot(f.x - (z.x + z.w / 2), f.y - (z.y + z.h / 2)) < 80);
    if (throughRift) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 90) o.vx += Math.sign(f.x - o.x) * 260;
      addZone(state, { x: f.x - 20, y: f.y - 40, w: 40, h: 32, life: 0.6, dmg: 4, owner: f, kind: 'well', color: '#7af0ff' });
    }
    if ((f.stealth || 0) > 0) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 80) o.vx += Math.sign(f.x - o.x) * 180;
    }
  } else if (id === 'crown-sovereign') {
    for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 128 && Math.sign(o.x - f.x) === f.facing) { o.stun = 0.85; o.jumps = Math.max(o.jumps, 2); hurt(o, 7, f, 50); }
    addZone(state, { x: f.facing > 0 ? f.x : f.x - 128, y: f.y - 38, w: 128, h: 30, life: 0.9, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
    addZone(state, { x: f.facing > 0 ? f.x + 40 : f.x - 80, y: f.y - 70, w: 40, h: 28, life: 0.28, dmg: 0, owner: f, kind: 'spark', color: '#fff6d0' });
    addZone(state, { x: f.facing > 0 ? f.x + 20 : f.x - 100, y: f.y - 18, w: 80, h: 18, life: 0.7, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
    addZone(state, { x: f.x - 36, y: f.y - 16, w: 72, h: 16, life: 0.9, dmg: 2, owner: f, kind: 'slam', color: '#fff6d0' });
    f.armor = Math.max(f.armor, 1.2);
    f.buff = Math.max(f.buff, 0.8);
    const slowedFront = state.fighters.some((o) => o !== f && o.alive && (o.slow || 0) > 0.2 && Math.abs(o.x - f.x) < 128 && Math.sign(o.x - f.x) === f.facing);
    if (slowedFront) addZone(state, { x: f.facing > 0 ? f.x + 20 : f.x - 80, y: f.y - 28, w: 60, h: 20, life: 0.28, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    if (!f.onGround) {
      addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
      addZone(state, { x: f.x - 40, y: f.y - 28, w: 80, h: 22, life: 0.28, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 70) o.stun = Math.max(o.stun, 0.2);
    }
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.abs(o.x - f.x) < 140 && Math.sign(o.x - f.x) === f.facing) {
        o.vx += Math.sign(f.x - o.x) * 180;
        o.slow = Math.max(o.slow, 0.45);
      }
    }
    const royalBanner = state.zones.some((z) => z.owner === f && z.kind === 'banner' && Math.abs((z.x + z.w / 2) - f.x) < 120);
    if (royalBanner) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 128 && Math.sign(o.x - f.x) === f.facing) o.stun = Math.max(o.stun, 1.15);
      f.armor = Math.max(f.armor, 1.6);
      addZone(state, { x: f.x - 40, y: f.y - 20, w: 80, h: 18, life: 0.24, dmg: 4, owner: f, kind: 'slam', color: '#ffe27a' });
    }
    addZone(state, { x: f.facing > 0 ? f.x + 16 : f.x - 96, y: f.y - 48, w: 80, h: 36, life: 0.28, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    if ((f.armor || 0) > 1.0) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 120) o.vx += Math.sign(f.x - o.x) * 140;
    }
  }
  if (f.dashJumpReady && !f.onGround) applyDashJumpSkill(state, f);
  if ((f.dashJumpLandT || 0) > 0 && f.onGround) {
    applyDashJumpLandSkill(state, f);
    f.dashJumpLandT = 0;
  }
  if ((f.dashJumpLandDropLandT || 0) > 0 && f.onGround) {
    applyDashJumpLandDropLandSkill(state, f);
    f.dashJumpLandDropLandT = 0;
  }
  if ((f.dashJumpLandDropLandDropLandT || 0) > 0 && f.onGround) {
    applyDashJumpLandDropLandDropLandSkill(state, f);
    f.dashJumpLandDropLandDropLandT = 0;
  }
  if ((f.dashJumpLandDropLandDropLandDropLandT || 0) > 0 && f.onGround) {
    applyDashJumpLandDropLandDropLandDropLandSkill(state, f);
    f.dashJumpLandDropLandDropLandDropLandT = 0;
  }
}

function useUlt(state, f) {
  if (!f.alive || f.ultCd > 0 || f.stun > 0 || f.freeze > 0) return;
  const id = f.charId;
  f.ultCd = charById(f.charId).ultCd || 11;
  f.ultCastT = 0.48;
  f.pose = 'skill';
  if (id === 'horned-knight') {
    f.buff = 5.4;
    addZone(state, { x: f.x - 8, y: f.y - 82, w: 16, h: 82, life: 5.4, dmg: 0, owner: f, kind: 'banner', color: '#f2c43a' });
    addZone(state, { x: f.x - 136, y: f.y - 64, w: 272, h: 74, life: 0.5, dmg: 16, owner: f, kind: 'slam', color: '#9ad0ff' });
    addZone(state, { x: f.x - 70, y: f.y - 48, w: 140, h: 48, life: 0.28, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 90) {
        o.stun = Math.max(o.stun, 0.2);
        o.vx += Math.sign(o.x - f.x || 1) * 160;
      }
    }
    addZone(state, { x: f.x - 44, y: f.y - 74, w: 88, h: 26, life: 0.32, dmg: 0, owner: f, kind: 'spark', color: '#f2c43a' });
    addZone(state, { x: f.x - 78, y: f.y - 26, w: 156, h: 26, life: 0.38, dmg: 6, owner: f, kind: 'slam', color: '#f2c43a' });
    addZone(state, { x: f.x - 96, y: f.y - 16, w: 192, h: 16, life: 0.28, dmg: 4, owner: f, kind: 'slam', color: '#9ad0ff' });
    addZone(state, { x: f.x - 118, y: f.y - 22, w: 236, h: 22, life: 0.34, dmg: 5, owner: f, kind: 'slam', color: '#f2c43a' });
    for (const z of state.zones) {
      if (z.owner === f && z.kind === 'hornspike') {
        addZone(state, { x: z.x - 16, y: z.y - 10, w: 48, h: 40, life: 0.28, dmg: 8, owner: f, kind: 'slam', color: '#f2c43a' });
        z.life = 0;
      }
    }
  } else if (id === 'ember-paladin') {
    for (let i = -1; i <= 1; i++) addZone(state, { x: f.x + i * 82 - 22, y: f.y - 136, w: 44, h: 136, life: 1.4, dmg: 13, owner: f, kind: 'pillar', color: '#ff7a2a' });
    addZone(state, { x: f.x - 30, y: f.y - 156, w: 60, h: 156, life: 0.75, dmg: 16, owner: f, kind: 'pillar', color: '#fff1c2' });
    addZone(state, { x: f.x - 90, y: f.y - 18, w: 180, h: 18, life: 0.4, dmg: 7, owner: f, kind: 'slam', color: '#ffb347' });
    addZone(state, { x: f.x - 70, y: f.y - 12, w: 140, h: 12, life: 2.2, dmg: 4, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x - 20, y: f.y - 40, vx: -220, vy: -180, owner: f, dmg: 5, color: '#ffb347', grav: 480, bounce: 1, life: 0.8, w: 8, h: 8, kind: 'ember' });
    addProj(state, { x: f.x + 20, y: f.y - 40, vx: 220, vy: -180, owner: f, dmg: 5, color: '#ff7a2a', grav: 480, bounce: 1, life: 0.8, w: 8, h: 8, kind: 'ember' });
  } else if (id === 'frost-lancer') {
    addZone(state, { x: f.x - 28, y: f.y - 142, w: 56, h: 142, life: 1.15, dmg: 15, owner: f, kind: 'pillar', color: '#d7f6ff' });
    addZone(state, { x: f.x - 82, y: f.y - 74, w: 30, h: 74, life: 0.9, dmg: 8, owner: f, kind: 'pillar', color: '#b9f0ff' });
    addZone(state, { x: f.x + 52, y: f.y - 74, w: 30, h: 74, life: 0.9, dmg: 8, owner: f, kind: 'pillar', color: '#b9f0ff' });
    addZone(state, { x: f.x - 110, y: f.y - 90, w: 220, h: 24, life: 0.55, dmg: 5, owner: f, kind: 'freeze', color: '#ffffff' });
    for (let i = -2; i <= 2; i++) addProj(state, { x: f.x + i * 28, y: f.y - 120, vx: i * 20, vy: 180, owner: f, dmg: 4, color: '#d7f6ff', life: 0.7, w: 6, h: 8, kind: 'ice' });
    addZone(state, { x: f.x - 64, y: f.y - 18, w: 128, h: 18, life: 1.4, dmg: 3, owner: f, kind: 'freeze', color: '#b9f0ff' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 74) { o.vy = -580; o.freeze = Math.max(o.freeze, 0.62); }
  } else if (id === 'storm-archer') {
    f.stormBuff = 2.1;
    addZone(state, { x: f.x - 140, y: 16, w: 280, h: 42, life: 2.1, dmg: 0, owner: f, kind: 'cloud', color: '#ffe56a' });
    for (const o of state.fighters) if (o !== f && o.alive) {
      addZone(state, { x: o.x - 16, y: o.y - 176, w: 32, h: 176, life: 0.58, dmg: 14, owner: f, kind: 'bolt', color: '#ffe56a' });
      addZone(state, { x: o.x - 10, y: o.y - 120, w: 20, h: 120, life: 0.9, dmg: 6, owner: f, kind: 'bolt', color: '#c9b6ff' });
      addProj(state, { x: o.x, y: o.y - 160, vx: 0, vy: 420, owner: f, dmg: 4, color: '#ffe56a', life: 0.45, kind: 'arrow', w: 4, h: 12 });
    }
  } else if (id === 'shadow-rogue') {
    f.stealth = 4.0; f.buff = 4.0;
    addZone(state, { x: f.x - 112, y: f.y - 70, w: 224, h: 76, life: 4.0, dmg: 3, owner: f, kind: 'smoke', color: '#8f7cff' });
    addZone(state, { x: f.x - 26, y: f.y - 52, w: 52, h: 48, life: 0.42, dmg: 0, owner: f, kind: 'afterimage', color: '#c0b4ff' });
    addZone(state, { x: f.x - 22, y: f.y - 46, w: 44, h: 42, life: 1.8, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - 128, y: f.y - 18, w: 256, h: 18, life: 1.4, dmg: 3, owner: f, kind: 'smoke', color: '#8f7cff' });
    addZone(state, { x: f.x - 20, y: f.y - 46, w: 40, h: 40, life: 1.2, dmg: 3, owner: f, kind: 'afterimage', color: '#c0b4ff' });
    const ultOnStitch = state.zones.some((z) => z.owner === f && z.kind === 'stitch' && z.life > 0.2 && Math.abs(f.x - (z.x + z.w / 2)) < 28);
    if (ultOnStitch) {
      f.stealth = Math.max(f.stealth, 4.6);
      addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.4, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    }
  } else if (id === 'grove-druid') {
    f.hp = Math.min(f.maxHp, f.hp + 24);
    addZone(state, { x: f.x - 74, y: f.y - 52, w: 148, h: 62, life: 1.3, dmg: 6, owner: f, kind: 'pollen', color: '#b6ff7a' });
    addZone(state, { x: f.x - 96, y: f.y - 28, w: 192, h: 28, life: 0.7, dmg: 3, owner: f, kind: 'pollen', color: '#f0d36a' });
    addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 18, life: 2.2, dmg: 0, owner: f, kind: 'heal', color: '#b6ff7a' });
    addProj(state, { x: f.x, y: f.y - 40, vx: f.facing * 180, vy: -80, owner: f, dmg: 4, color: '#f0d36a', grav: 220, life: 0.8, w: 7, h: 7, kind: 'seed' });
    const bloomSeed = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 80);
    if (bloomSeed) {
      f.hp = Math.min(f.maxHp, f.hp + 8);
      addZone(state, { x: f.x - 40, y: f.y - 28, w: 80, h: 28, life: 0.5, dmg: 4, owner: f, kind: 'pollen', color: '#f0d36a' });
    }
    const slowedBloom = state.fighters.some((o) => o !== f && o.alive && (o.slow || 0) > 0.25 && Math.abs(o.x - f.x) < 120);
    if (slowedBloom) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 48, y: f.y - 24, w: 96, h: 24, life: 0.4, dmg: 3, owner: f, kind: 'pollen', color: '#b6ff7a' });
    }
    const burningBloom = state.fighters.some((o) => o !== f && o.alive && (o.burn || 0) > 0.3 && Math.abs(o.x - f.x) < 120);
    if (burningBloom) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 48, y: f.y - 24, w: 96, h: 24, life: 0.4, dmg: 3, owner: f, kind: 'pollen', color: '#f0d36a' });
    }
    const poisonedBloom = state.fighters.some((o) => o !== f && o.alive && (o.poison || 0) > 0.4 && Math.abs(o.x - f.x) < 120);
    if (poisonedBloom) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 48, y: f.y - 24, w: 96, h: 24, life: 0.4, dmg: 3, owner: f, kind: 'pollen', color: '#9dff6a' });
    }
    const airborneBloom = state.fighters.some((o) => o !== f && o.alive && !o.onGround && Math.abs(o.x - f.x) < 120);
    if (airborneBloom) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 48, y: f.y - 24, w: 96, h: 24, life: 0.4, dmg: 3, owner: f, kind: 'pollen', color: '#9ad0ff' });
    }
    if (nearArenaWall(f)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 48, y: f.y - 24, w: 96, h: 24, life: 0.4, dmg: 3, owner: f, kind: 'pollen', color: '#d9e4f5' });
    }
    if (standingOnThinPlatform(state.arena.map, f)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 48, y: f.y - 24, w: 96, h: 24, life: 0.4, dmg: 3, owner: f, kind: 'pollen', color: '#b6ff7a' });
    }
    if (hangingOnLedge(f)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 48, y: f.y - 24, w: 96, h: 24, life: 0.4, dmg: 3, owner: f, kind: 'pollen', color: '#9dff6a' });
    }
    if (nearbyGuardedFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 48, y: f.y - 24, w: 96, h: 24, life: 0.4, dmg: 3, owner: f, kind: 'pollen', color: '#d9e4f5' });
    }
    if (nearbyDashingFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 48, y: f.y - 24, w: 96, h: 24, life: 0.4, dmg: 3, owner: f, kind: 'pollen', color: '#b6ff7a' });
    }
    if (nearbyAttackingFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 48, y: f.y - 24, w: 96, h: 24, life: 0.4, dmg: 3, owner: f, kind: 'pollen', color: '#d9e4f5' });
    }
    if (nearbySkillFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 48, y: f.y - 24, w: 96, h: 24, life: 0.4, dmg: 3, owner: f, kind: 'pollen', color: '#b6ff7a' });
    }
    if (nearbyUltFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 48, y: f.y - 24, w: 96, h: 24, life: 0.4, dmg: 3, owner: f, kind: 'pollen', color: '#d9e4f5' });
    }
    if (nearbyLandedFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 48, y: f.y - 24, w: 96, h: 24, life: 0.4, dmg: 3, owner: f, kind: 'pollen', color: '#d9e4f5' });
    }
  } else if (id === 'iron-golem') {
    f.armor = 4.4;
    f.shield = Math.max(f.shield, 20);
    f.reflect = Math.max(f.reflect, 2.2);
    addZone(state, { x: f.x - 44, y: f.y - 78, w: 88, h: 78, life: 4.4, dmg: 0, owner: f, kind: 'heal', color: '#9ad0ff' });
    addZone(state, { x: f.x - 60, y: f.y - 24, w: 120, h: 24, life: 0.28, dmg: 6, owner: f, kind: 'slam', color: '#c5ced8' });
    addZone(state, { x: f.x - 48, y: f.y - 40, w: 16, h: 40, life: 1.6, dmg: 3, owner: f, kind: 'pillar', color: '#c5ced8' });
    addZone(state, { x: f.x + 32, y: f.y - 40, w: 16, h: 40, life: 1.6, dmg: 3, owner: f, kind: 'pillar', color: '#9ad0ff' });
    const frozenGolem = state.fighters.some((o) => o !== f && o.alive && (o.freeze || 0) > 0 && Math.abs(o.x - f.x) < 120);
    if (frozenGolem) addZone(state, { x: f.x - 56, y: f.y - 20, w: 112, h: 20, life: 0.26, dmg: 6, owner: f, kind: 'slam', color: '#c5ced8' });
    const burningGolem = state.fighters.some((o) => o !== f && o.alive && (o.burn || 0) > 0.3 && Math.abs(o.x - f.x) < 120);
    if (burningGolem) addZone(state, { x: f.x - 56, y: f.y - 20, w: 112, h: 20, life: 0.26, dmg: 6, owner: f, kind: 'slam', color: '#f0b429' });
    const poisonedGolem = state.fighters.some((o) => o !== f && o.alive && (o.poison || 0) > 0.4 && Math.abs(o.x - f.x) < 120);
    if (poisonedGolem) addZone(state, { x: f.x - 56, y: f.y - 20, w: 112, h: 20, life: 0.26, dmg: 6, owner: f, kind: 'slam', color: '#9dff6a' });
    const airborneGolem = state.fighters.some((o) => o !== f && o.alive && !o.onGround && Math.abs(o.x - f.x) < 120);
    if (airborneGolem) addZone(state, { x: f.x - 56, y: f.y - 20, w: 112, h: 20, life: 0.26, dmg: 6, owner: f, kind: 'slam', color: '#9ad0ff' });
    if (nearArenaWall(f)) addZone(state, { x: f.x - 56, y: f.y - 20, w: 112, h: 20, life: 0.26, dmg: 6, owner: f, kind: 'slam', color: '#d9e4f5' });
    if (standingOnThinPlatform(state.arena.map, f)) addZone(state, { x: f.x - 56, y: f.y - 20, w: 112, h: 20, life: 0.26, dmg: 6, owner: f, kind: 'slam', color: '#c5ced8' });
    if (hangingOnLedge(f)) addZone(state, { x: f.x - 56, y: f.y - 20, w: 112, h: 20, life: 0.26, dmg: 6, owner: f, kind: 'slam', color: '#9ad0ff' });
    if (nearbyGuardedFoe(state, f, 120)) addZone(state, { x: f.x - 56, y: f.y - 20, w: 112, h: 20, life: 0.26, dmg: 6, owner: f, kind: 'slam', color: '#d9e4f5' });
    if (nearbyDashingFoe(state, f, 120)) addZone(state, { x: f.x - 56, y: f.y - 20, w: 112, h: 20, life: 0.26, dmg: 6, owner: f, kind: 'slam', color: '#c5ced8' });
    if (nearbyAttackingFoe(state, f, 120)) addZone(state, { x: f.x - 56, y: f.y - 20, w: 112, h: 20, life: 0.26, dmg: 6, owner: f, kind: 'slam', color: '#9ad0ff' });
    if (nearbySkillFoe(state, f, 120)) addZone(state, { x: f.x - 56, y: f.y - 20, w: 112, h: 20, life: 0.26, dmg: 6, owner: f, kind: 'slam', color: '#f0b429' });
    if (nearbyUltFoe(state, f, 120)) addZone(state, { x: f.x - 56, y: f.y - 20, w: 112, h: 20, life: 0.26, dmg: 6, owner: f, kind: 'slam', color: '#9ad0ff' });
    if (nearbyLandedFoe(state, f, 120)) addZone(state, { x: f.x - 56, y: f.y - 20, w: 112, h: 20, life: 0.26, dmg: 6, owner: f, kind: 'slam', color: '#9ad0ff' });
  } else if (id === 'sky-monk') {
    f.spin = 1.3;
    addZone(state, { x: f.x - 54, y: f.y - 54, w: 108, h: 54, life: 1.3, dmg: 0, owner: f, kind: 'slash', color: '#ffd27a' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 54) o.vx += Math.sign(f.x - o.x) * 80;
    addZone(state, { x: f.x - 48, y: f.y - 16, w: 96, h: 16, life: 0.28, dmg: 5, owner: f, kind: 'slam', color: '#fff1c2' });
    addZone(state, { x: f.x - 70, y: f.y - 70, w: 140, h: 70, life: 0.4, dmg: 4, owner: f, kind: 'slash', color: '#ffd27a' });
    if (!f.onGround) {
      f.vy = Math.min(f.vy, -280);
      addZone(state, { x: f.x - 36, y: f.y - 80, w: 72, h: 36, life: 0.28, dmg: 4, owner: f, kind: 'spark', color: '#fff1c2' });
    }
    const stunnedMonk = state.fighters.some((o) => o !== f && o.alive && (o.stun || 0) > 0.12 && Math.abs(o.x - f.x) < 90);
    if (stunnedMonk) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 90) o.vx += Math.sign(f.x - o.x) * 120;
      addZone(state, { x: f.x - 40, y: f.y - 28, w: 80, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'spark', color: '#ffd27a' });
    }
    const burningMonk = state.fighters.some((o) => o !== f && o.alive && (o.burn || 0) > 0.3 && Math.abs(o.x - f.x) < 90);
    if (burningMonk) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 90) o.vx += Math.sign(f.x - o.x) * 120;
      addZone(state, { x: f.x - 40, y: f.y - 28, w: 80, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'spark', color: '#fff1c2' });
    }
    const poisonedMonk = state.fighters.some((o) => o !== f && o.alive && (o.poison || 0) > 0.4 && Math.abs(o.x - f.x) < 90);
    if (poisonedMonk) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 90) o.vx += Math.sign(f.x - o.x) * 120;
      addZone(state, { x: f.x - 40, y: f.y - 28, w: 80, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'spark', color: '#9dff6a' });
    }
    const airborneMonk = state.fighters.some((o) => o !== f && o.alive && !o.onGround && Math.abs(o.x - f.x) < 90);
    if (airborneMonk) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 90) o.vx += Math.sign(f.x - o.x) * 120;
      addZone(state, { x: f.x - 40, y: f.y - 28, w: 80, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'spark', color: '#9ad0ff' });
    }
    if (nearArenaWall(f)) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 90) o.vx += Math.sign(f.x - o.x) * 120;
      addZone(state, { x: f.x - 40, y: f.y - 28, w: 80, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'spark', color: '#d9e4f5' });
    }
    if (standingOnThinPlatform(state.arena.map, f)) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 90) o.vx += Math.sign(f.x - o.x) * 120;
      addZone(state, { x: f.x - 40, y: f.y - 28, w: 80, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'spark', color: '#ffd27a' });
    }
    if (hangingOnLedge(f)) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 90) o.vx += Math.sign(f.x - o.x) * 120;
      addZone(state, { x: f.x - 40, y: f.y - 28, w: 80, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'spark', color: '#fff1c2' });
    }
    if (nearbyGuardedFoe(state, f, 90)) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 90) o.vx += Math.sign(f.x - o.x) * 120;
      addZone(state, { x: f.x - 40, y: f.y - 28, w: 80, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'spark', color: '#d9e4f5' });
    }
    if (nearbyDashingFoe(state, f, 90)) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 90) o.vx += Math.sign(f.x - o.x) * 120;
      addZone(state, { x: f.x - 40, y: f.y - 28, w: 80, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'spark', color: '#ffd27a' });
    }
    if (nearbyAttackingFoe(state, f, 90)) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 90) o.vx += Math.sign(f.x - o.x) * 120;
      addZone(state, { x: f.x - 40, y: f.y - 28, w: 80, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'spark', color: '#fff1c2' });
    }
    if (nearbySkillFoe(state, f, 90)) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 90) o.vx += Math.sign(f.x - o.x) * 120;
      addZone(state, { x: f.x - 40, y: f.y - 28, w: 80, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'spark', color: '#ffd27a' });
    }
    if (nearbyUltFoe(state, f, 90)) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 90) o.vx += Math.sign(f.x - o.x) * 120;
      addZone(state, { x: f.x - 40, y: f.y - 28, w: 80, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'spark', color: '#fff1c2' });
    }
    if (nearbyLandedFoe(state, f, 90)) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 90) o.vx += Math.sign(f.x - o.x) * 120;
      addZone(state, { x: f.x - 40, y: f.y - 28, w: 80, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'spark', color: '#fff1c2' });
    }
  } else if (id === 'tide-mage') {
    f.shield = 30;
    f.bubble = 1;
    addZone(state, { x: f.x - 36, y: f.y - 60, w: 72, h: 60, life: 2.6, dmg: 0, owner: f, kind: 'well', color: '#7ae0ff' });
    addZone(state, { x: f.x - 40, y: f.y - 10, w: 80, h: 12, life: 2.2, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 70) o.vx += Math.sign(o.x - f.x) * 180;
    const bubblePuddle = state.zones.some((z) => z.owner === f && z.kind === 'freeze' && Math.abs(f.x - (z.x + z.w / 2)) < 80);
    if (bubblePuddle) addZone(state, { x: f.x - 56, y: f.y - 16, w: 112, h: 16, life: 1.6, dmg: 3, owner: f, kind: 'freeze', color: '#b8f4ff' });
    const slowedTide = state.fighters.some((o) => o !== f && o.alive && (o.slow || 0) > 0.25 && Math.abs(o.x - f.x) < 120);
    if (slowedTide) addZone(state, { x: f.x - 16, y: f.y - 72, w: 32, h: 72, life: 0.4, dmg: 5, owner: f, kind: 'pillar', color: '#7ae0ff' });
    const burningTide = state.fighters.some((o) => o !== f && o.alive && (o.burn || 0) > 0.3 && Math.abs(o.x - f.x) < 120);
    if (burningTide) addZone(state, { x: f.x - 16, y: f.y - 72, w: 32, h: 72, life: 0.4, dmg: 5, owner: f, kind: 'pillar', color: '#b8f4ff' });
    const poisonedTide = state.fighters.some((o) => o !== f && o.alive && (o.poison || 0) > 0.4 && Math.abs(o.x - f.x) < 120);
    if (poisonedTide) addZone(state, { x: f.x - 16, y: f.y - 72, w: 32, h: 72, life: 0.4, dmg: 5, owner: f, kind: 'pillar', color: '#9dff6a' });
    const airborneTide = state.fighters.some((o) => o !== f && o.alive && !o.onGround && Math.abs(o.x - f.x) < 120);
    if (airborneTide) addZone(state, { x: f.x - 16, y: f.y - 72, w: 32, h: 72, life: 0.4, dmg: 5, owner: f, kind: 'pillar', color: '#9ad0ff' });
    if (nearArenaWall(f)) addZone(state, { x: f.x - 16, y: f.y - 72, w: 32, h: 72, life: 0.4, dmg: 5, owner: f, kind: 'pillar', color: '#d9e4f5' });
    if (standingOnThinPlatform(state.arena.map, f)) addZone(state, { x: f.x - 16, y: f.y - 72, w: 32, h: 72, life: 0.4, dmg: 5, owner: f, kind: 'pillar', color: '#7ae0ff' });
    if (hangingOnLedge(f)) addZone(state, { x: f.x - 16, y: f.y - 72, w: 32, h: 72, life: 0.4, dmg: 5, owner: f, kind: 'pillar', color: '#b8f4ff' });
    if (nearbyGuardedFoe(state, f, 120)) addZone(state, { x: f.x - 16, y: f.y - 72, w: 32, h: 72, life: 0.4, dmg: 5, owner: f, kind: 'pillar', color: '#d9e4f5' });
    if (nearbyDashingFoe(state, f, 120)) addZone(state, { x: f.x - 16, y: f.y - 72, w: 32, h: 72, life: 0.4, dmg: 5, owner: f, kind: 'pillar', color: '#7ae0ff' });
    if (nearbyAttackingFoe(state, f, 120)) addZone(state, { x: f.x - 16, y: f.y - 72, w: 32, h: 72, life: 0.4, dmg: 5, owner: f, kind: 'pillar', color: '#b8f4ff' });
    if (nearbySkillFoe(state, f, 120)) addZone(state, { x: f.x - 16, y: f.y - 72, w: 32, h: 72, life: 0.4, dmg: 5, owner: f, kind: 'pillar', color: '#7ae0ff' });
    if (nearbyUltFoe(state, f, 120)) addZone(state, { x: f.x - 16, y: f.y - 72, w: 32, h: 72, life: 0.4, dmg: 5, owner: f, kind: 'pillar', color: '#b8f4ff' });
    if (nearbyLandedFoe(state, f, 120)) addZone(state, { x: f.x - 16, y: f.y - 72, w: 32, h: 72, life: 0.4, dmg: 5, owner: f, kind: 'pillar', color: '#b8f4ff' });
  } else if (id === 'bone-reaper') {
    f.spin = 1.0;
    addZone(state, { x: f.x - 56, y: f.y - 40, w: 112, h: 44, life: 1.0, dmg: 3, owner: f, kind: 'smoke', color: '#d7b4ff' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 70) o.slow = Math.max(o.slow, 0.8);
    for (const o of state.fighters) {
      if (o !== f && o.alive && o.hp < o.maxHp * 0.4 && Math.hypot(o.x - f.x, o.y - f.y) < 140) {
        o.vx += Math.sign(f.x - o.x) * 240;
      }
    }
    if (f.hp < f.maxHp * 0.45) {
      f.hp = Math.min(f.maxHp, f.hp + 8);
      addZone(state, { x: f.x - 32, y: f.y - 40, w: 64, h: 36, life: 0.4, dmg: 4, owner: f, kind: 'smoke', color: '#c9f0a8' });
    }
    const frozenReaper = state.fighters.some((o) => o !== f && o.alive && (o.freeze || 0) > 0 && Math.abs(o.x - f.x) < 120);
    if (frozenReaper) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.3, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
    }
    const burningReaper = state.fighters.some((o) => o !== f && o.alive && (o.burn || 0) > 0.3 && Math.abs(o.x - f.x) < 120);
    if (burningReaper) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.3, dmg: 3, owner: f, kind: 'smoke', color: '#e4c8ff' });
    }
    const poisonedReaper = state.fighters.some((o) => o !== f && o.alive && (o.poison || 0) > 0.4 && Math.abs(o.x - f.x) < 120);
    if (poisonedReaper) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.3, dmg: 3, owner: f, kind: 'smoke', color: '#9dff6a' });
    }
    const airborneReaper = state.fighters.some((o) => o !== f && o.alive && !o.onGround && Math.abs(o.x - f.x) < 120);
    if (airborneReaper) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.3, dmg: 3, owner: f, kind: 'smoke', color: '#9ad0ff' });
    }
    if (nearArenaWall(f)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.3, dmg: 3, owner: f, kind: 'smoke', color: '#d9e4f5' });
    }
    if (standingOnThinPlatform(state.arena.map, f)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.3, dmg: 3, owner: f, kind: 'smoke', color: '#e4c8ff' });
    }
    if (hangingOnLedge(f)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.3, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
    }
    if (nearbyGuardedFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.3, dmg: 3, owner: f, kind: 'smoke', color: '#d9e4f5' });
    }
    if (nearbyDashingFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.3, dmg: 3, owner: f, kind: 'smoke', color: '#e4c8ff' });
    }
    if (nearbyAttackingFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.3, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
    }
    if (nearbySkillFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.3, dmg: 3, owner: f, kind: 'smoke', color: '#e4c8ff' });
    }
    if (nearbyUltFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.3, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
    }
    if (nearbyLandedFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.3, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
    }
  } else if (id === 'crystal-guard') {
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI * 2 * i) / 10;
      addProj(state, { x: f.x, y: f.y - 28, vx: Math.cos(a) * 320, vy: Math.sin(a) * 320, owner: f, dmg: 7, color: '#9af0ff', life: 0.72, bounce: 1 });
    }
    addZone(state, { x: f.x - 40, y: f.y - 40, w: 80, h: 40, life: 0.28, dmg: 6, owner: f, kind: 'slam', color: '#ffffff' });
    addZone(state, { x: f.x - 18, y: f.y - 48, w: 16, h: 48, life: 1.4, dmg: 3, owner: f, kind: 'pillar', color: '#9af0ff' });
    addZone(state, { x: f.x + 4, y: f.y - 48, w: 16, h: 48, life: 1.4, dmg: 3, owner: f, kind: 'pillar', color: '#ffffff' });
    const slowedCrystal = state.fighters.some((o) => o !== f && o.alive && (o.slow || 0) > 0.25 && Math.abs(o.x - f.x) < 130);
    if (slowedCrystal) {
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 280, vy: -40, owner: f, dmg: 4, color: '#9af0ff', life: 0.5, bounce: 1 });
      addProj(state, { x: f.x, y: f.y - 24, vx: -f.facing * 220, vy: -20, owner: f, dmg: 3, color: '#ffffff', life: 0.45, bounce: 1 });
    }
    const burningCrystal = state.fighters.some((o) => o !== f && o.alive && (o.burn || 0) > 0.3 && Math.abs(o.x - f.x) < 130);
    if (burningCrystal) {
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 280, vy: -40, owner: f, dmg: 4, color: '#ffffff', life: 0.5, bounce: 1 });
      addProj(state, { x: f.x, y: f.y - 24, vx: -f.facing * 220, vy: -20, owner: f, dmg: 3, color: '#9af0ff', life: 0.45, bounce: 1 });
    }
    const poisonedCrystal = state.fighters.some((o) => o !== f && o.alive && (o.poison || 0) > 0.4 && Math.abs(o.x - f.x) < 130);
    if (poisonedCrystal) {
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 280, vy: -40, owner: f, dmg: 4, color: '#9dff6a', life: 0.5, bounce: 1 });
      addProj(state, { x: f.x, y: f.y - 24, vx: -f.facing * 220, vy: -20, owner: f, dmg: 3, color: '#ffffff', life: 0.45, bounce: 1 });
    }
    const airborneCrystal = state.fighters.some((o) => o !== f && o.alive && !o.onGround && Math.abs(o.x - f.x) < 130);
    if (airborneCrystal) {
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 280, vy: -40, owner: f, dmg: 4, color: '#9ad0ff', life: 0.5, bounce: 1 });
      addProj(state, { x: f.x, y: f.y - 24, vx: -f.facing * 220, vy: -20, owner: f, dmg: 3, color: '#ffffff', life: 0.45, bounce: 1 });
    }
    if (nearArenaWall(f)) {
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 280, vy: -40, owner: f, dmg: 4, color: '#d9e4f5', life: 0.5, bounce: 1 });
      addProj(state, { x: f.x, y: f.y - 24, vx: -f.facing * 220, vy: -20, owner: f, dmg: 3, color: '#ffffff', life: 0.45, bounce: 1 });
    }
    if (standingOnThinPlatform(state.arena.map, f)) {
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 280, vy: -40, owner: f, dmg: 4, color: '#9af0ff', life: 0.5, bounce: 1 });
      addProj(state, { x: f.x, y: f.y - 24, vx: -f.facing * 220, vy: -20, owner: f, dmg: 3, color: '#ffffff', life: 0.45, bounce: 1 });
    }
    if (hangingOnLedge(f)) {
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 280, vy: -40, owner: f, dmg: 4, color: '#ffffff', life: 0.5, bounce: 1 });
      addProj(state, { x: f.x, y: f.y - 24, vx: -f.facing * 220, vy: -20, owner: f, dmg: 3, color: '#9af0ff', life: 0.45, bounce: 1 });
    }
    if (nearbyGuardedFoe(state, f, 130)) {
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 280, vy: -40, owner: f, dmg: 4, color: '#d9e4f5', life: 0.5, bounce: 1 });
      addProj(state, { x: f.x, y: f.y - 24, vx: -f.facing * 220, vy: -20, owner: f, dmg: 3, color: '#ffffff', life: 0.45, bounce: 1 });
    }
    if (nearbyDashingFoe(state, f, 130)) {
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 280, vy: -40, owner: f, dmg: 4, color: '#9af0ff', life: 0.5, bounce: 1 });
      addProj(state, { x: f.x, y: f.y - 24, vx: -f.facing * 220, vy: -20, owner: f, dmg: 3, color: '#ffffff', life: 0.45, bounce: 1 });
    }
    if (nearbyAttackingFoe(state, f, 130)) {
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 280, vy: -40, owner: f, dmg: 4, color: '#ffffff', life: 0.5, bounce: 1 });
      addProj(state, { x: f.x, y: f.y - 24, vx: -f.facing * 220, vy: -20, owner: f, dmg: 3, color: '#9af0ff', life: 0.45, bounce: 1 });
    }
    if (nearbySkillFoe(state, f, 130)) {
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 280, vy: -40, owner: f, dmg: 4, color: '#9af0ff', life: 0.5, bounce: 1 });
      addProj(state, { x: f.x, y: f.y - 24, vx: -f.facing * 220, vy: -20, owner: f, dmg: 3, color: '#ffffff', life: 0.45, bounce: 1 });
    }
    if (nearbyUltFoe(state, f, 130)) {
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 280, vy: -40, owner: f, dmg: 4, color: '#ffffff', life: 0.5, bounce: 1 });
      addProj(state, { x: f.x, y: f.y - 24, vx: -f.facing * 220, vy: -20, owner: f, dmg: 3, color: '#9af0ff', life: 0.45, bounce: 1 });
    }
    if (nearbyLandedFoe(state, f, 130)) {
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 280, vy: -40, owner: f, dmg: 4, color: '#ffffff', life: 0.5, bounce: 1 });
      addProj(state, { x: f.x, y: f.y - 24, vx: -f.facing * 220, vy: -20, owner: f, dmg: 3, color: '#9af0ff', life: 0.45, bounce: 1 });
    }
  } else if (id === 'venom-assassin') {
    f.stealth = 2.8; f.buff = 2.2;
    addZone(state, { x: f.x - 76, y: f.y - 52, w: 152, h: 56, life: 2.8, dmg: 2, owner: f, kind: 'smoke', color: '#9dff6a' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 90) o.poison = Math.max(o.poison, 2.2);
    addZone(state, { x: f.x - 40, y: f.y - 18, w: 80, h: 18, life: 1.6, dmg: 3, owner: f, kind: 'pollen', color: '#d4ff7a' });
    const slowedVenom = state.fighters.some((o) => o !== f && o.alive && (o.slow || 0) > 0.25 && Math.abs(o.x - f.x) < 120);
    if (slowedVenom) addZone(state, { x: f.x - 48, y: f.y - 16, w: 96, h: 16, life: 1.4, dmg: 3, owner: f, kind: 'pollen', color: '#9dff6a' });
    const burningVenom = state.fighters.some((o) => o !== f && o.alive && (o.burn || 0) > 0.3 && Math.abs(o.x - f.x) < 120);
    if (burningVenom) addZone(state, { x: f.x - 48, y: f.y - 16, w: 96, h: 16, life: 1.4, dmg: 3, owner: f, kind: 'pollen', color: '#d4ff7a' });
    const poisonedVenom = state.fighters.some((o) => o !== f && o.alive && (o.poison || 0) > 0.4 && Math.abs(o.x - f.x) < 120);
    if (poisonedVenom) addZone(state, { x: f.x - 48, y: f.y - 16, w: 96, h: 16, life: 1.4, dmg: 3, owner: f, kind: 'pollen', color: '#9dff6a' });
    const airborneVenom = state.fighters.some((o) => o !== f && o.alive && !o.onGround && Math.abs(o.x - f.x) < 120);
    if (airborneVenom) addZone(state, { x: f.x - 48, y: f.y - 16, w: 96, h: 16, life: 1.4, dmg: 3, owner: f, kind: 'pollen', color: '#9ad0ff' });
    if (nearArenaWall(f)) addZone(state, { x: f.x - 48, y: f.y - 16, w: 96, h: 16, life: 1.4, dmg: 3, owner: f, kind: 'pollen', color: '#d9e4f5' });
    if (standingOnThinPlatform(state.arena.map, f)) addZone(state, { x: f.x - 48, y: f.y - 16, w: 96, h: 16, life: 1.4, dmg: 3, owner: f, kind: 'pollen', color: '#9dff6a' });
    if (hangingOnLedge(f)) addZone(state, { x: f.x - 48, y: f.y - 16, w: 96, h: 16, life: 1.4, dmg: 3, owner: f, kind: 'pollen', color: '#d4ff7a' });
    if (nearbyGuardedFoe(state, f, 120)) addZone(state, { x: f.x - 48, y: f.y - 16, w: 96, h: 16, life: 1.4, dmg: 3, owner: f, kind: 'pollen', color: '#d9e4f5' });
    if (nearbyDashingFoe(state, f, 120)) addZone(state, { x: f.x - 48, y: f.y - 16, w: 96, h: 16, life: 1.4, dmg: 3, owner: f, kind: 'pollen', color: '#9dff6a' });
    if (nearbyAttackingFoe(state, f, 120)) addZone(state, { x: f.x - 48, y: f.y - 16, w: 96, h: 16, life: 1.4, dmg: 3, owner: f, kind: 'pollen', color: '#d4ff7a' });
    if (nearbySkillFoe(state, f, 120)) addZone(state, { x: f.x - 48, y: f.y - 16, w: 96, h: 16, life: 1.4, dmg: 3, owner: f, kind: 'pollen', color: '#9dff6a' });
    if (nearbyUltFoe(state, f, 120)) addZone(state, { x: f.x - 48, y: f.y - 16, w: 96, h: 16, life: 1.4, dmg: 3, owner: f, kind: 'pollen', color: '#d4ff7a' });
    if (nearbyLandedFoe(state, f, 120)) addZone(state, { x: f.x - 48, y: f.y - 16, w: 96, h: 16, life: 1.4, dmg: 3, owner: f, kind: 'pollen', color: '#d4ff7a' });
  } else if (id === 'solar-cleric') {
    addZone(state, { x: f.x - 64, y: f.y - 22, w: 128, h: 26, life: 4.2, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
    addZone(state, { x: f.x - 80, y: f.y - 16, w: 160, h: 16, life: 1.2, dmg: 3, owner: f, kind: 'beam', color: '#fff6d0' });
    addZone(state, { x: f.x - 18, y: f.y - 120, w: 36, h: 120, life: 0.7, dmg: 8, owner: f, kind: 'pillar', color: '#fff6d0' });
    f.hp = Math.min(f.maxHp, f.hp + 12);
    f.buff = Math.max(f.buff, 2.2);
    addZone(state, { x: f.x - 36, y: f.y - 18, w: 72, h: 18, life: 2.4, dmg: 0, owner: f, kind: 'heal', color: '#fff6d0' });
    const slowedCleric = state.fighters.some((o) => o !== f && o.alive && (o.slow || 0) > 0.25 && Math.abs(o.x - f.x) < 120);
    if (slowedCleric) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 18, life: 0.4, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
    }
    const burningCleric = state.fighters.some((o) => o !== f && o.alive && (o.burn || 0) > 0.3 && Math.abs(o.x - f.x) < 120);
    if (burningCleric) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 18, life: 0.4, dmg: 0, owner: f, kind: 'heal', color: '#fff6d0' });
    }
    const poisonedCleric = state.fighters.some((o) => o !== f && o.alive && (o.poison || 0) > 0.4 && Math.abs(o.x - f.x) < 120);
    if (poisonedCleric) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 18, life: 0.4, dmg: 0, owner: f, kind: 'heal', color: '#9dff6a' });
    }
    const airborneCleric = state.fighters.some((o) => o !== f && o.alive && !o.onGround && Math.abs(o.x - f.x) < 120);
    if (airborneCleric) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 18, life: 0.4, dmg: 0, owner: f, kind: 'heal', color: '#9ad0ff' });
    }
    if (nearArenaWall(f)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 18, life: 0.4, dmg: 0, owner: f, kind: 'heal', color: '#d9e4f5' });
    }
    if (standingOnThinPlatform(state.arena.map, f)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 18, life: 0.4, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
    }
    if (hangingOnLedge(f)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 18, life: 0.4, dmg: 0, owner: f, kind: 'heal', color: '#fff6d0' });
    }
    if (nearbyGuardedFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 18, life: 0.4, dmg: 0, owner: f, kind: 'heal', color: '#d9e4f5' });
    }
    if (nearbyDashingFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 18, life: 0.4, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
    }
    if (nearbyAttackingFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 18, life: 0.4, dmg: 0, owner: f, kind: 'heal', color: '#fff6d0' });
    }
    if (nearbySkillFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 18, life: 0.4, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
    }
    if (nearbyUltFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 18, life: 0.4, dmg: 0, owner: f, kind: 'heal', color: '#fff6d0' });
    }
    if (nearbyLandedFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 18, life: 0.4, dmg: 0, owner: f, kind: 'heal', color: '#fff6d0' });
    }
  } else if (id === 'gear-tinker') {
    const arm = charById(f.charId).passive.name === '備件' ? 0.4 : 0.6;
    state.mines.push({ x: f.x + f.facing * 30, y: f.y, owner: f, life: 8, arm });
    addZone(state, { x: f.x + f.facing * 30 - 20, y: f.y - 16, w: 40, h: 16, life: 0.3, dmg: 0, owner: f, kind: 'spark', color: '#ffcc66' });
    const stunnedTinker = state.fighters.some((o) => o !== f && o.alive && (o.stun || 0) > 0.12 && Math.abs(o.x - f.x) < 120);
    if (stunnedTinker) addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 240, vy: -40, owner: f, dmg: 4, color: '#ffcc66', life: 0.5, bounce: 1 });
    const burningTinker = state.fighters.some((o) => o !== f && o.alive && (o.burn || 0) > 0.3 && Math.abs(o.x - f.x) < 120);
    if (burningTinker) addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 240, vy: -40, owner: f, dmg: 4, color: '#7ad0ff', life: 0.5, bounce: 1 });
    const poisonedTinker = state.fighters.some((o) => o !== f && o.alive && (o.poison || 0) > 0.4 && Math.abs(o.x - f.x) < 120);
    if (poisonedTinker) addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 240, vy: -40, owner: f, dmg: 4, color: '#9dff6a', life: 0.5, bounce: 1 });
    const airborneTinker = state.fighters.some((o) => o !== f && o.alive && !o.onGround && Math.abs(o.x - f.x) < 120);
    if (airborneTinker) addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 240, vy: -40, owner: f, dmg: 4, color: '#9ad0ff', life: 0.5, bounce: 1 });
    if (nearArenaWall(f)) addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 240, vy: -40, owner: f, dmg: 4, color: '#d9e4f5', life: 0.5, bounce: 1 });
    if (standingOnThinPlatform(state.arena.map, f)) addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 240, vy: -40, owner: f, dmg: 4, color: '#ffcc66', life: 0.5, bounce: 1 });
    if (hangingOnLedge(f)) addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 240, vy: -40, owner: f, dmg: 4, color: '#7ad0ff', life: 0.5, bounce: 1 });
    if (nearbyGuardedFoe(state, f, 120)) addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 240, vy: -40, owner: f, dmg: 4, color: '#d9e4f5', life: 0.5, bounce: 1 });
    if (nearbyDashingFoe(state, f, 120)) addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 240, vy: -40, owner: f, dmg: 4, color: '#ffcc66', life: 0.5, bounce: 1 });
    if (nearbyAttackingFoe(state, f, 120)) addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 240, vy: -40, owner: f, dmg: 4, color: '#7ad0ff', life: 0.5, bounce: 1 });
    if (nearbySkillFoe(state, f, 120)) addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 240, vy: -40, owner: f, dmg: 4, color: '#ffcc66', life: 0.5, bounce: 1 });
    if (nearbyUltFoe(state, f, 120)) addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 240, vy: -40, owner: f, dmg: 4, color: '#7ad0ff', life: 0.5, bounce: 1 });
    if (nearbyLandedFoe(state, f, 120)) addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 240, vy: -40, owner: f, dmg: 4, color: '#7ad0ff', life: 0.5, bounce: 1 });
  } else if (id === 'wind-dancer') {
    state.tornadoes.push({ x: f.x, y: f.y - 20, vx: f.facing * 150, owner: f, life: 2.6 });
    addZone(state, { x: f.facing > 0 ? f.x : f.x - 80, y: f.y - 18, w: 80, h: 12, life: 1.4, dmg: 2, owner: f, kind: 'slash', color: '#b8fff4' });
    const slowedDancer = state.fighters.some((o) => o !== f && o.alive && (o.slow || 0) > 0.25 && Math.abs(o.x - f.x) < 120);
    if (slowedDancer) addZone(state, { x: f.facing > 0 ? f.x : f.x - 72, y: f.y - 16, w: 72, h: 12, life: 1.2, dmg: 3, owner: f, kind: 'slash', color: '#ffffff' });
    const burningDancer = state.fighters.some((o) => o !== f && o.alive && (o.burn || 0) > 0.3 && Math.abs(o.x - f.x) < 120);
    if (burningDancer) addZone(state, { x: f.facing > 0 ? f.x : f.x - 72, y: f.y - 16, w: 72, h: 12, life: 1.2, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
    const poisonedDancer = state.fighters.some((o) => o !== f && o.alive && (o.poison || 0) > 0.4 && Math.abs(o.x - f.x) < 120);
    if (poisonedDancer) addZone(state, { x: f.facing > 0 ? f.x : f.x - 72, y: f.y - 16, w: 72, h: 12, life: 1.2, dmg: 3, owner: f, kind: 'slash', color: '#9dff6a' });
    const airborneDancer = state.fighters.some((o) => o !== f && o.alive && !o.onGround && Math.abs(o.x - f.x) < 120);
    if (airborneDancer) addZone(state, { x: f.facing > 0 ? f.x : f.x - 72, y: f.y - 16, w: 72, h: 12, life: 1.2, dmg: 3, owner: f, kind: 'slash', color: '#9ad0ff' });
    if (nearArenaWall(f)) addZone(state, { x: f.facing > 0 ? f.x : f.x - 72, y: f.y - 16, w: 72, h: 12, life: 1.2, dmg: 3, owner: f, kind: 'slash', color: '#d9e4f5' });
    if (standingOnThinPlatform(state.arena.map, f)) addZone(state, { x: f.facing > 0 ? f.x : f.x - 72, y: f.y - 16, w: 72, h: 12, life: 1.2, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
    if (hangingOnLedge(f)) addZone(state, { x: f.facing > 0 ? f.x : f.x - 72, y: f.y - 16, w: 72, h: 12, life: 1.2, dmg: 3, owner: f, kind: 'slash', color: '#ffffff' });
    if (nearbyGuardedFoe(state, f, 120)) addZone(state, { x: f.facing > 0 ? f.x : f.x - 72, y: f.y - 16, w: 72, h: 12, life: 1.2, dmg: 3, owner: f, kind: 'slash', color: '#d9e4f5' });
    if (nearbyDashingFoe(state, f, 120)) addZone(state, { x: f.facing > 0 ? f.x : f.x - 72, y: f.y - 16, w: 72, h: 12, life: 1.2, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
    if (nearbyAttackingFoe(state, f, 120)) addZone(state, { x: f.facing > 0 ? f.x : f.x - 72, y: f.y - 16, w: 72, h: 12, life: 1.2, dmg: 3, owner: f, kind: 'slash', color: '#ffffff' });
    if (nearbySkillFoe(state, f, 120)) addZone(state, { x: f.facing > 0 ? f.x : f.x - 72, y: f.y - 16, w: 72, h: 12, life: 1.2, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
    if (nearbyUltFoe(state, f, 120)) addZone(state, { x: f.facing > 0 ? f.x : f.x - 72, y: f.y - 16, w: 72, h: 12, life: 1.2, dmg: 3, owner: f, kind: 'slash', color: '#ffffff' });
    if (nearbyLandedFoe(state, f, 120)) addZone(state, { x: f.facing > 0 ? f.x : f.x - 72, y: f.y - 16, w: 72, h: 12, life: 1.2, dmg: 3, owner: f, kind: 'slash', color: '#ffffff' });
  } else if (id === 'magma-brute') {
    addZone(state, { x: f.x - 54, y: f.y - 12, w: 108, h: 16, life: 3.4, dmg: 5, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 70, y: f.y - 20, w: 140, h: 20, life: 0.35, dmg: 6, owner: f, kind: 'slam', color: '#ffb347' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 80) o.vx += Math.sign(o.x - f.x) * 220;
    const frozenMagma = state.fighters.some((o) => o !== f && o.alive && (o.freeze || 0) > 0 && Math.abs(o.x - f.x) < 120);
    if (frozenMagma) addZone(state, { x: f.x - 12, y: f.y - 56, w: 24, h: 56, life: 0.42, dmg: 5, owner: f, kind: 'pillar', color: '#ff7a2a' });
    const burningMagma = state.fighters.some((o) => o !== f && o.alive && (o.burn || 0) > 0.3 && Math.abs(o.x - f.x) < 120);
    if (burningMagma) addZone(state, { x: f.x - 12, y: f.y - 56, w: 24, h: 56, life: 0.42, dmg: 5, owner: f, kind: 'pillar', color: '#ffd27a' });
    const poisonedMagma = state.fighters.some((o) => o !== f && o.alive && (o.poison || 0) > 0.4 && Math.abs(o.x - f.x) < 120);
    if (poisonedMagma) addZone(state, { x: f.x - 12, y: f.y - 56, w: 24, h: 56, life: 0.42, dmg: 5, owner: f, kind: 'pillar', color: '#9dff6a' });
    const airborneMagma = state.fighters.some((o) => o !== f && o.alive && !o.onGround && Math.abs(o.x - f.x) < 120);
    if (airborneMagma) addZone(state, { x: f.x - 12, y: f.y - 56, w: 24, h: 56, life: 0.42, dmg: 5, owner: f, kind: 'pillar', color: '#9ad0ff' });
    if (nearArenaWall(f)) addZone(state, { x: f.x - 12, y: f.y - 56, w: 24, h: 56, life: 0.42, dmg: 5, owner: f, kind: 'pillar', color: '#d9e4f5' });
    if (standingOnThinPlatform(state.arena.map, f)) addZone(state, { x: f.x - 12, y: f.y - 56, w: 24, h: 56, life: 0.42, dmg: 5, owner: f, kind: 'pillar', color: '#ff7a2a' });
    if (hangingOnLedge(f)) addZone(state, { x: f.x - 12, y: f.y - 56, w: 24, h: 56, life: 0.42, dmg: 5, owner: f, kind: 'pillar', color: '#ffd27a' });
    if (nearbyGuardedFoe(state, f, 120)) addZone(state, { x: f.x - 12, y: f.y - 56, w: 24, h: 56, life: 0.42, dmg: 5, owner: f, kind: 'pillar', color: '#d9e4f5' });
    if (nearbyDashingFoe(state, f, 120)) addZone(state, { x: f.x - 12, y: f.y - 56, w: 24, h: 56, life: 0.42, dmg: 5, owner: f, kind: 'pillar', color: '#ff7a2a' });
    if (nearbyAttackingFoe(state, f, 120)) addZone(state, { x: f.x - 12, y: f.y - 56, w: 24, h: 56, life: 0.42, dmg: 5, owner: f, kind: 'pillar', color: '#ffd27a' });
    if (nearbySkillFoe(state, f, 120)) addZone(state, { x: f.x - 12, y: f.y - 56, w: 24, h: 56, life: 0.42, dmg: 5, owner: f, kind: 'pillar', color: '#ff7a2a' });
    if (nearbyUltFoe(state, f, 120)) addZone(state, { x: f.x - 12, y: f.y - 56, w: 24, h: 56, life: 0.42, dmg: 5, owner: f, kind: 'pillar', color: '#ffd27a' });
    if (nearbyLandedFoe(state, f, 120)) addZone(state, { x: f.x - 12, y: f.y - 56, w: 24, h: 56, life: 0.42, dmg: 5, owner: f, kind: 'pillar', color: '#ffd27a' });
  } else if (id === 'phantom-bard') {
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 156) { o.stun = 0.95; hurt(o, 8, f, 60); }
    addZone(state, { x: f.x - 90, y: f.y - 50, w: 180, h: 60, life: 0.4, dmg: 4, owner: f, kind: 'slash', color: '#ffe08a' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 156) { o.vx += Math.sign(o.x - f.x) * 180; o.slow = Math.max(o.slow, 0.7); }
    f.hp = Math.min(f.maxHp, f.hp + 8);
    const noteNear = state.projectiles.some((p) => p.owner === f && Math.hypot(p.x - f.x, p.y - (f.y - 24)) < 90);
    if (noteNear) f.hp = Math.min(f.maxHp, f.hp + 8);
    const frozenBard = state.fighters.some((o) => o !== f && o.alive && (o.freeze || 0) > 0 && Math.abs(o.x - f.x) < 140);
    if (frozenBard) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 200, vy: -60, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.55 });
    }
    const burningBard = state.fighters.some((o) => o !== f && o.alive && (o.burn || 0) > 0.3 && Math.abs(o.x - f.x) < 140);
    if (burningBard) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 200, vy: -60, owner: f, dmg: 3, color: '#ffe08a', bounce: 1, grav: 160, life: 0.55 });
    }
    const poisonedBard = state.fighters.some((o) => o !== f && o.alive && (o.poison || 0) > 0.4 && Math.abs(o.x - f.x) < 140);
    if (poisonedBard) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 200, vy: -60, owner: f, dmg: 3, color: '#9dff6a', bounce: 1, grav: 160, life: 0.55 });
    }
    const airborneBard = state.fighters.some((o) => o !== f && o.alive && !o.onGround && Math.abs(o.x - f.x) < 140);
    if (airborneBard) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 200, vy: -60, owner: f, dmg: 3, color: '#9ad0ff', bounce: 1, grav: 160, life: 0.55 });
    }
    if (nearArenaWall(f)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 200, vy: -60, owner: f, dmg: 3, color: '#d9e4f5', bounce: 1, grav: 160, life: 0.55 });
    }
    if (standingOnThinPlatform(state.arena.map, f)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 200, vy: -60, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.55 });
    }
    if (hangingOnLedge(f)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 200, vy: -60, owner: f, dmg: 3, color: '#ffe08a', bounce: 1, grav: 160, life: 0.55 });
    }
    if (nearbyGuardedFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 200, vy: -60, owner: f, dmg: 3, color: '#d9e4f5', bounce: 1, grav: 160, life: 0.55 });
    }
    if (nearbyDashingFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 200, vy: -60, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.55 });
    }
    if (nearbyAttackingFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 200, vy: -60, owner: f, dmg: 3, color: '#ffe08a', bounce: 1, grav: 160, life: 0.55 });
    }
    if (nearbySkillFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 200, vy: -60, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.55 });
    }
    if (nearbyUltFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 200, vy: -60, owner: f, dmg: 3, color: '#ffe08a', bounce: 1, grav: 160, life: 0.55 });
    }
    if (nearbyLandedFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 200, vy: -60, owner: f, dmg: 3, color: '#ffe08a', bounce: 1, grav: 160, life: 0.55 });
    }
  } else if (id === 'void-walker') {
    addZone(state, { x: f.x - 86, y: f.y - 86, w: 172, h: 108, life: 1.8, dmg: 5, owner: f, kind: 'well', color: '#9a7aff' });
    addZone(state, { x: f.x - 24, y: f.y - 70, w: 48, h: 48, life: 0.5, dmg: 6, owner: f, kind: 'slam', color: '#7af0ff' });
    addZone(state, { x: f.x - 40, y: f.y - 40, w: 80, h: 40, life: 0.35, dmg: 4, owner: f, kind: 'well', color: '#7af0ff' });
    const frozenVoid = state.fighters.some((o) => o !== f && o.alive && (o.freeze || 0) > 0 && Math.abs(o.x - f.x) < 140);
    if (frozenVoid) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 140) o.vx += Math.sign(f.x - o.x) * 160;
      addZone(state, { x: f.x - 48, y: f.y - 36, w: 96, h: 36, life: 0.28, dmg: 4, owner: f, kind: 'well', color: '#7af0ff' });
    }
    const burningVoid = state.fighters.some((o) => o !== f && o.alive && (o.burn || 0) > 0.3 && Math.abs(o.x - f.x) < 140);
    if (burningVoid) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 140) o.vx += Math.sign(f.x - o.x) * 160;
      addZone(state, { x: f.x - 48, y: f.y - 36, w: 96, h: 36, life: 0.28, dmg: 4, owner: f, kind: 'well', color: '#d4c4ff' });
    }
    const poisonedVoid = state.fighters.some((o) => o !== f && o.alive && (o.poison || 0) > 0.4 && Math.abs(o.x - f.x) < 140);
    if (poisonedVoid) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 140) o.vx += Math.sign(f.x - o.x) * 160;
      addZone(state, { x: f.x - 48, y: f.y - 36, w: 96, h: 36, life: 0.28, dmg: 4, owner: f, kind: 'well', color: '#9dff6a' });
    }
    const airborneVoid = state.fighters.some((o) => o !== f && o.alive && !o.onGround && Math.abs(o.x - f.x) < 140);
    if (airborneVoid) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 140) o.vx += Math.sign(f.x - o.x) * 160;
      addZone(state, { x: f.x - 48, y: f.y - 36, w: 96, h: 36, life: 0.28, dmg: 4, owner: f, kind: 'well', color: '#9ad0ff' });
    }
    if (nearArenaWall(f)) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 140) o.vx += Math.sign(f.x - o.x) * 160;
      addZone(state, { x: f.x - 48, y: f.y - 36, w: 96, h: 36, life: 0.28, dmg: 4, owner: f, kind: 'well', color: '#d9e4f5' });
    }
    if (standingOnThinPlatform(state.arena.map, f)) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 140) o.vx += Math.sign(f.x - o.x) * 160;
      addZone(state, { x: f.x - 48, y: f.y - 36, w: 96, h: 36, life: 0.28, dmg: 4, owner: f, kind: 'well', color: '#7af0ff' });
    }
    if (hangingOnLedge(f)) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 140) o.vx += Math.sign(f.x - o.x) * 160;
      addZone(state, { x: f.x - 48, y: f.y - 36, w: 96, h: 36, life: 0.28, dmg: 4, owner: f, kind: 'well', color: '#d4c4ff' });
    }
    if (nearbyGuardedFoe(state, f, 140)) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 140) o.vx += Math.sign(f.x - o.x) * 160;
      addZone(state, { x: f.x - 48, y: f.y - 36, w: 96, h: 36, life: 0.28, dmg: 4, owner: f, kind: 'well', color: '#d9e4f5' });
    }
    if (nearbyDashingFoe(state, f, 140)) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 140) o.vx += Math.sign(f.x - o.x) * 160;
      addZone(state, { x: f.x - 48, y: f.y - 36, w: 96, h: 36, life: 0.28, dmg: 4, owner: f, kind: 'well', color: '#7af0ff' });
    }
    if (nearbyAttackingFoe(state, f, 140)) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 140) o.vx += Math.sign(f.x - o.x) * 160;
      addZone(state, { x: f.x - 48, y: f.y - 36, w: 96, h: 36, life: 0.28, dmg: 4, owner: f, kind: 'well', color: '#d4c4ff' });
    }
    if (nearbySkillFoe(state, f, 140)) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 140) o.vx += Math.sign(f.x - o.x) * 160;
      addZone(state, { x: f.x - 48, y: f.y - 36, w: 96, h: 36, life: 0.28, dmg: 4, owner: f, kind: 'well', color: '#7af0ff' });
    }
    if (nearbyUltFoe(state, f, 140)) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 140) o.vx += Math.sign(f.x - o.x) * 160;
      addZone(state, { x: f.x - 48, y: f.y - 36, w: 96, h: 36, life: 0.28, dmg: 4, owner: f, kind: 'well', color: '#d4c4ff' });
    }
    if (nearbyLandedFoe(state, f, 140)) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.abs(o.x - f.x) < 140) o.vx += Math.sign(f.x - o.x) * 160;
      addZone(state, { x: f.x - 48, y: f.y - 36, w: 96, h: 36, life: 0.28, dmg: 4, owner: f, kind: 'well', color: '#d4c4ff' });
    }
  } else if (id === 'bloom-alchemist') {
    addZone(state, { x: f.x - 78, y: f.y - 56, w: 156, h: 66, life: 0.48, dmg: 15, owner: f, kind: 'slam', color: '#9dffb0' });
    addZone(state, { x: f.x - 54, y: f.y - 22, w: 108, h: 22, life: 1.6, dmg: 3, owner: f, kind: 'pollen', color: '#ffb0d0' });
    for (const o of state.fighters) if (o !== f && o.alive && o.poison > 0 && Math.hypot(o.x - f.x, o.y - f.y) < 90) o.poison = Math.max(o.poison, 2.8);
    f.hp = Math.min(f.maxHp, f.hp + 6);
    const onMist = state.zones.some((z) => z.owner === f && z.kind === 'pollen' && Math.abs(f.x - (z.x + z.w / 2)) < 80);
    if (onMist) f.hp = Math.min(f.maxHp, f.hp + 10);
    const frozenAlch = state.fighters.some((o) => o !== f && o.alive && (o.freeze || 0) > 0 && Math.abs(o.x - f.x) < 120);
    if (frozenAlch) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 40, y: f.y - 18, w: 80, h: 18, life: 1.2, dmg: 3, owner: f, kind: 'pollen', color: '#9dffb0' });
    }
    const burningAlch = state.fighters.some((o) => o !== f && o.alive && (o.burn || 0) > 0.3 && Math.abs(o.x - f.x) < 120);
    if (burningAlch) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 40, y: f.y - 18, w: 80, h: 18, life: 1.2, dmg: 3, owner: f, kind: 'pollen', color: '#ffb0d0' });
    }
    const poisonedAlch = state.fighters.some((o) => o !== f && o.alive && (o.poison || 0) > 0.4 && Math.abs(o.x - f.x) < 120);
    if (poisonedAlch) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 40, y: f.y - 18, w: 80, h: 18, life: 1.2, dmg: 3, owner: f, kind: 'pollen', color: '#9dff6a' });
    }
    const airborneAlch = state.fighters.some((o) => o !== f && o.alive && !o.onGround && Math.abs(o.x - f.x) < 120);
    if (airborneAlch) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 40, y: f.y - 18, w: 80, h: 18, life: 1.2, dmg: 3, owner: f, kind: 'pollen', color: '#9ad0ff' });
    }
    if (nearArenaWall(f)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 40, y: f.y - 18, w: 80, h: 18, life: 1.2, dmg: 3, owner: f, kind: 'pollen', color: '#d9e4f5' });
    }
    if (standingOnThinPlatform(state.arena.map, f)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 40, y: f.y - 18, w: 80, h: 18, life: 1.2, dmg: 3, owner: f, kind: 'pollen', color: '#ffb0d0' });
    }
    if (hangingOnLedge(f)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 40, y: f.y - 18, w: 80, h: 18, life: 1.2, dmg: 3, owner: f, kind: 'pollen', color: '#9dffb0' });
    }
    if (nearbyGuardedFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 40, y: f.y - 18, w: 80, h: 18, life: 1.2, dmg: 3, owner: f, kind: 'pollen', color: '#d9e4f5' });
    }
    if (nearbyDashingFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 40, y: f.y - 18, w: 80, h: 18, life: 1.2, dmg: 3, owner: f, kind: 'pollen', color: '#9dffb0' });
    }
    if (nearbyAttackingFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 40, y: f.y - 18, w: 80, h: 18, life: 1.2, dmg: 3, owner: f, kind: 'pollen', color: '#ffb0d0' });
    }
    if (nearbySkillFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 40, y: f.y - 18, w: 80, h: 18, life: 1.2, dmg: 3, owner: f, kind: 'pollen', color: '#9dffb0' });
    }
    if (nearbyUltFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 40, y: f.y - 18, w: 80, h: 18, life: 1.2, dmg: 3, owner: f, kind: 'pollen', color: '#ffb0d0' });
    }
    if (nearbyLandedFoe(state, f, 120)) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 40, y: f.y - 18, w: 80, h: 18, life: 1.2, dmg: 3, owner: f, kind: 'pollen', color: '#ffb0d0' });
    }
  } else if (id === 'crown-sovereign') {
    f.buff = 5.2; f.armor = 3.2;
    addZone(state, { x: f.x - 8, y: f.y - 82, w: 16, h: 82, life: 5.2, dmg: 0, owner: f, kind: 'banner', color: '#ffe27a' });
    addZone(state, { x: f.x - 104, y: f.y - 44, w: 208, h: 54, life: 0.4, dmg: 10, owner: f, kind: 'slam', color: '#ffe27a' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 110) o.slow = Math.max(o.slow, 1.1);
    addZone(state, { x: f.x - 36, y: f.y - 90, w: 72, h: 24, life: 0.4, dmg: 0, owner: f, kind: 'spark', color: '#fff6d0' });
    const slowedKing = state.fighters.some((o) => o !== f && o.alive && (o.slow || 0) > 0.25 && Math.abs(o.x - f.x) < 130);
    if (slowedKing) {
      f.armor = Math.max(f.armor, 1.2);
      addZone(state, { x: f.x - 32, y: f.y - 28, w: 64, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'slam', color: '#ffe27a' });
    }
    const burningKing = state.fighters.some((o) => o !== f && o.alive && (o.burn || 0) > 0.3 && Math.abs(o.x - f.x) < 130);
    if (burningKing) {
      f.armor = Math.max(f.armor, 1.2);
      addZone(state, { x: f.x - 32, y: f.y - 28, w: 64, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    }
    const poisonedKing = state.fighters.some((o) => o !== f && o.alive && (o.poison || 0) > 0.4 && Math.abs(o.x - f.x) < 130);
    if (poisonedKing) {
      f.armor = Math.max(f.armor, 1.2);
      addZone(state, { x: f.x - 32, y: f.y - 28, w: 64, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'slam', color: '#9dff6a' });
    }
    const airborneKing = state.fighters.some((o) => o !== f && o.alive && !o.onGround && Math.abs(o.x - f.x) < 130);
    if (airborneKing) {
      f.armor = Math.max(f.armor, 1.2);
      addZone(state, { x: f.x - 32, y: f.y - 28, w: 64, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'slam', color: '#9ad0ff' });
    }
    if (nearArenaWall(f)) {
      f.armor = Math.max(f.armor, 1.2);
      addZone(state, { x: f.x - 32, y: f.y - 28, w: 64, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'slam', color: '#d9e4f5' });
    }
    if (standingOnThinPlatform(state.arena.map, f)) {
      f.armor = Math.max(f.armor, 1.2);
      addZone(state, { x: f.x - 32, y: f.y - 28, w: 64, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'slam', color: '#ffe27a' });
    }
    if (hangingOnLedge(f)) {
      f.armor = Math.max(f.armor, 1.2);
      addZone(state, { x: f.x - 32, y: f.y - 28, w: 64, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    }
    if (nearbyGuardedFoe(state, f, 120)) {
      f.armor = Math.max(f.armor, 1.2);
      addZone(state, { x: f.x - 32, y: f.y - 28, w: 64, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'slam', color: '#d9e4f5' });
    }
    if (nearbyDashingFoe(state, f, 120)) {
      f.armor = Math.max(f.armor, 1.2);
      addZone(state, { x: f.x - 32, y: f.y - 28, w: 64, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'slam', color: '#ffe27a' });
    }
    if (nearbyAttackingFoe(state, f, 120)) {
      f.armor = Math.max(f.armor, 1.2);
      addZone(state, { x: f.x - 32, y: f.y - 28, w: 64, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    }
    if (nearbySkillFoe(state, f, 120)) {
      f.armor = Math.max(f.armor, 1.2);
      addZone(state, { x: f.x - 32, y: f.y - 28, w: 64, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'slam', color: '#ffe27a' });
    }
    if (nearbyUltFoe(state, f, 120)) {
      f.armor = Math.max(f.armor, 1.2);
      addZone(state, { x: f.x - 32, y: f.y - 28, w: 64, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    }
    if (nearbyLandedFoe(state, f, 120)) {
      f.armor = Math.max(f.armor, 1.2);
      addZone(state, { x: f.x - 32, y: f.y - 28, w: 64, h: 28, life: 0.24, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    }
  }
  if (f.dashJumpReady && !f.onGround) applyDashJumpUlt(state, f);
  if ((f.dashJumpLandT || 0) > 0 && f.onGround) {
    applyDashJumpLandUlt(state, f);
    f.dashJumpLandT = 0;
  }
  if ((f.dashJumpLandDropLandT || 0) > 0 && f.onGround) {
    applyDashJumpLandDropLandUlt(state, f);
    f.dashJumpLandDropLandT = 0;
  }
  if ((f.dashJumpLandDropLandDropLandT || 0) > 0 && f.onGround) {
    applyDashJumpLandDropLandDropLandUlt(state, f);
    f.dashJumpLandDropLandDropLandT = 0;
  }
  if ((f.dashJumpLandDropLandDropLandDropLandT || 0) > 0 && f.onGround) {
    applyDashJumpLandDropLandDropLandDropLandUlt(state, f);
    f.dashJumpLandDropLandDropLandDropLandT = 0;
  }
}

function bodyHitsSolid(map, f) {
  const hit = (x, y) => solidAt(map, x, y) && !passThroughPlatform(map, x, y, f.y, f.dropT, f.vy);
  return hit(f.x - f.w / 2, f.y - 8)
    || hit(f.x + f.w / 2, f.y - 8)
    || hit(f.x - f.w / 2, f.y - f.h + 8)
    || hit(f.x + f.w / 2, f.y - f.h + 8)
    || hit(f.x, f.y - f.h / 2);
}

function ejectFromSolids(map, f) {
  for (let i = 0; i < 24; i++) {
    if (!bodyHitsSolid(map, f)) break;
    const leftHit = (solidAt(map, f.x - f.w / 2, f.y - 8) && !passThroughPlatform(map, f.x - f.w / 2, f.y - 8, f.y, f.dropT, f.vy))
      || (solidAt(map, f.x - f.w / 2, f.y - f.h + 8) && !passThroughPlatform(map, f.x - f.w / 2, f.y - f.h + 8, f.y, f.dropT, f.vy));
    const rightHit = (solidAt(map, f.x + f.w / 2, f.y - 8) && !passThroughPlatform(map, f.x + f.w / 2, f.y - 8, f.y, f.dropT, f.vy))
      || (solidAt(map, f.x + f.w / 2, f.y - f.h + 8) && !passThroughPlatform(map, f.x + f.w / 2, f.y - f.h + 8, f.y, f.dropT, f.vy));
    if (leftHit && !rightHit) f.x += 4;
    else if (rightHit && !leftHit) f.x -= 4;
    else f.x += f.x < VIEW_W / 2 ? 4 : -4;
  }
  if ((canLandOn(map, f.x - 8, f.y, f) || canLandOn(map, f.x + 8, f.y, f)) && f.vy >= 0) {
    f.y = Math.floor(f.y / TILE) * TILE - 0.01;
    f.vy = 0;
    f.onGround = true;
  }
  f.x = Math.max(TILE + 78, Math.min(VIEW_W - TILE - 78, f.x));
}

function collideMove(map, f, dt, slip) {
  f.x += f.vx * dt;
  const dir = Math.sign(f.vx);
  if (dir) {
    const edge = dir > 0 ? f.x + f.w / 2 : f.x - f.w / 2;
    if ((solidAt(map, edge, f.y - 8) && !passThroughPlatform(map, edge, f.y - 8, f.y, f.dropT, f.vy))
      || (solidAt(map, edge, f.y - f.h + 8) && !passThroughPlatform(map, edge, f.y - f.h + 8, f.y, f.dropT, f.vy))) {
      f.x = dir > 0 ? Math.floor(edge / TILE) * TILE - f.w / 2 - 0.01 : (Math.floor(edge / TILE) + 1) * TILE + f.w / 2 + 0.01;
      f.vx = 0;
      f.wall = dir;
    } else f.wall = 0;
  }
  f.y += f.vy * dt;
  f.onGround = false;
  if (f.vy >= 0) {
    if (canLandOn(map, f.x - 8, f.y, f) || canLandOn(map, f.x + 8, f.y, f)) {
      f.y = Math.floor(f.y / TILE) * TILE - 0.01;
      f.vy = 0;
      f.onGround = true;
      f.jumps = 0;
      f.coyote = 0.08;
    }
  } else if (solidAt(map, f.x, f.y - f.h) && !passUpThroughPlatform(map, f.x, f.y - f.h, f.y, f.dropT, f.vy)) {
    f.y = (Math.floor((f.y - f.h) / TILE) + 1) * TILE + f.h;
    f.vy = 0;
  }
  const kind = tileKind(map, f.x, f.y + 1);
  if (f.onGround && kind === 5) f.vx += 80;
  if (f.onGround && kind === 6) f.vx -= 80;
  if (f.onGround && kind === 7) f.vy = -780;
  if (f.onGround && slip < 1) f.vx *= 0.92;
}

function controlFighter(state, f, input, dt) {
  if (!f.alive) return;
  const ch = charById(f.charId);
  if (f.stun > 0 || f.freeze > 0) {
    f.vx *= 0.8;
    f.ledgeGrab = 0;
    return;
  }
  if (f.ledgeGrab) {
    f.vx = 0;
    f.vy = 0;
    f.x = f.ledgeX;
    f.y = f.ledgeY;
    f.facing = f.ledgeGrab;
    f.onGround = false;
    f.wallSliding = false;
    if (input.down) {
      f.ledgeActT = 0.32;
      f.ledgeGrab = 0;
      f.ledgeCd = 0.28;
      f.vy = 90;
      applyLedgeDrop(state, f);
    } else if (input.jump && ((f.ledgeGrab > 0 && input.ax < 0) || (f.ledgeGrab < 0 && input.ax > 0))) {
      const away = input.ax > 0 ? 1 : -1;
      f.ledgeActT = 0.32;
      f.ledgeGrab = 0;
      f.ledgeCd = 0.22;
      f.facing = away;
      f.vx = away * 280;
      f.vy = -420;
      f.jumps = 1;
      f.onGround = false;
      applyLedgeJumpAway(state, f);
    } else if (input.jump) {
      f.x = f.ledgeX + f.ledgeGrab * (f.w + 16);
      f.y = f.ledgeTop;
      f.onGround = true;
      f.jumps = 0;
      f.vy = 0;
      f.vx = 0;
      f.ledgeActT = 0.32;
      f.ledgeGrab = 0;
      f.ledgeCd = 0.18;
      applyLedgeClimb(state, f);
    } else if (input.atk) {
      f.x = f.ledgeX + f.ledgeGrab * (f.w + 16);
      f.y = f.ledgeTop;
      f.onGround = true;
      f.jumps = 0;
      f.vy = 0;
      f.vx = 0;
      f.ledgeActT = 0.32;
      f.ledgeGrab = 0;
      f.ledgeCd = 0.18;
      applyLedgeAttack(state, f);
      useAttack(state, f);
    } else if (input.dash && f.dashT <= 0) {
      f.x = f.ledgeX + f.ledgeGrab * (f.w + 16);
      f.y = f.ledgeTop;
      f.onGround = true;
      f.jumps = 0;
      f.vy = 0;
      f.ledgeActT = 0.32;
      f.ledgeGrab = 0;
      f.ledgeCd = 0.18;
      f.dashT = 0.12;
      f.vx = f.facing * 280;
      applyLedgeDash(state, f);
    } else if (input.skill && f.skillCd <= 0) {
      f.x = f.ledgeX + f.ledgeGrab * (f.w + 16);
      f.y = f.ledgeTop;
      f.onGround = true;
      f.jumps = 0;
      f.vy = 0;
      f.vx = 0;
      f.ledgeActT = 0.32;
      f.ledgeGrab = 0;
      f.ledgeCd = 0.18;
      applyLedgeSkill(state, f);
      useSkill(state, f);
    } else if (input.ult && f.ultCd <= 0) {
      f.x = f.ledgeX + f.ledgeGrab * (f.w + 16);
      f.y = f.ledgeTop;
      f.onGround = true;
      f.jumps = 0;
      f.vy = 0;
      f.vx = 0;
      f.ledgeActT = 0.32;
      f.ledgeGrab = 0;
      f.ledgeCd = 0.18;
      applyLedgeUlt(state, f);
      useUlt(state, f);
    }
    return;
  }
  const slowMul = f.slow > 0 ? 0.55 : 1;
  const iceMul = ch.id === 'frost-lancer' && (f.iceTrail || 0) > 0 ? 1.18 : 1;
  const speed = ch.speed * slowMul * iceMul * (f.buff > 0 ? 1.2 : 1);
  if (f.dashT <= 0) {
    f.vx = input.ax * speed;
    if (input.ax) f.facing = input.ax > 0 ? 1 : -1;
  }
  if (ch.id === 'tide-mage' && !f.onGround) f.vx = input.ax * speed * 1.15;
  if (ch.id === 'crown-sovereign') {
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 90) o.slow = Math.max(o.slow, 0.15);
  }
  if (input.jump) {
    const coyoteJump = !f.onGround && (f.coyote || 0) > 0;
    const landJump = (f.dashJumpLandT || 0) > 0 && f.onGround;
    const landDropLandJump = (f.dashJumpLandDropLandT || 0) > 0 && f.onGround;
    const landDropLandDropLandJump = (f.dashJumpLandDropLandDropLandT || 0) > 0 && f.onGround;
    const landDropLandDropLandDropLandJump = (f.dashJumpLandDropLandDropLandDropLandT || 0) > 0 && f.onGround;
    if (f.onGround || f.coyote > 0) {
      f.vy = -ch.jump;
      f.onGround = false;
      f.jumps = 1;
      if (ch.id === 'horned-knight' && (f.chargeReady || 0) > 0) {
        f.chargeReady = 0;
        f.leapReady = 1.4;
        f.vy = -ch.jump * 1.18;
        melee(state, f, 54, 10, 280, (o) => { o.vy = -460; o.hornMark = Math.max(o.hornMark || 0, 1.8); });
        addZone(state, { x: f.x - 28, y: f.y - 48, w: 56, h: 40, life: 0.22, dmg: 5, owner: f, kind: 'slam', color: '#f2c43a' });
      }
      if (ch.id === 'horned-knight') {
        const nearBanner = state.zones.some((z) => z.owner === f && z.kind === 'banner' && Math.abs((z.x + z.w / 2) - f.x) < 110);
        if (nearBanner) {
          f.bannerLeap = 1.2;
          addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.2, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
          addZone(state, { x: f.x - 40, y: f.y - 36, w: 80, h: 36, life: 0.22, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
          for (const o of state.fighters) {
            if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 70) {
              o.stun = Math.max(o.stun, 0.14);
              o.vx += Math.sign(o.x - f.x || 1) * 140;
            }
          }
        }
        const nearSpike = state.zones.some((z) => z.owner === f && z.kind === 'hornspike' && Math.abs((z.x + z.w / 2) - f.x) < 90);
        if (nearSpike) {
          addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
          addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
        }
      }
      if (ch.id === 'ember-paladin' && (f.overheat || 0) > 0) {
        f.overheat = 0;
        f.vy = -ch.jump * 1.22;
        addProj(state, { x: f.x - 8, y: f.y - 8, vx: -80, vy: 180, owner: f, dmg: 4, color: '#ff7a2a', grav: 420, bounce: 1, life: 0.55, w: 7, h: 7, kind: 'ember' });
        addProj(state, { x: f.x + 8, y: f.y - 8, vx: 80, vy: 200, owner: f, dmg: 4, color: '#ffb347', grav: 420, bounce: 1, life: 0.55, w: 7, h: 7, kind: 'ember' });
        addZone(state, { x: f.x - 18, y: f.y - 72, w: 36, h: 72, life: 0.5, dmg: 8, owner: f, kind: 'pillar', color: '#ff7a2a' });
        addZone(state, { x: f.x - 36, y: f.y - 12, w: 72, h: 12, life: 1.2, dmg: 4, owner: f, kind: 'magma', color: '#ffb347' });
        for (const o of state.fighters) {
          if (o !== f && o.alive && Math.abs(o.x - f.x) < 56 && Math.abs(o.y - f.y) < 40) {
            o.burn = Math.max(o.burn, 1.6);
            o.vy = -260;
          }
        }
      }
      if (ch.id === 'ember-paladin') {
        const onMagma = state.zones.some((z) => z.owner === f && z.kind === 'magma' && f.x > z.x && f.x < z.x + z.w && Math.abs(f.y - (z.y + z.h)) < 22);
        if (onMagma) {
          addZone(state, { x: f.x - 10, y: f.y - 44, w: 20, h: 44, life: 0.42, dmg: 5, owner: f, kind: 'pillar', color: '#ff7a2a' });
          f.hp = Math.min(f.maxHp, f.hp + 2);
        }
        if ((f.shield || 0) > 0) {
          addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
        }
      }
      if (ch.id === 'frost-lancer' && (f.iceTrail || 0) > 0) {
        addProj(state, { x: f.x, y: f.y - 10, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
        addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 8, life: 0.5, dmg: 2, owner: f, kind: 'freeze', color: '#b9f0ff' });
      }
      if (ch.id === 'frost-lancer' && (f.iceWall || 0) > 0) {
        addZone(state, { x: f.x + f.facing * 18 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
        addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -60, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
      }
      if (ch.id === 'frost-lancer' && (f.iceSkate || 0) > 0) {
        const onRing = state.zones.some((z) => z.owner === f && z.kind === 'icering' && z.life > 0 && Math.abs((z.x + z.w / 2) - f.x) < 70);
        addZone(state, { x: f.x - 28, y: f.y - 10, w: 56, h: 10, life: 1.1, dmg: 4, owner: f, kind: 'icering', color: '#ffffff' });
        addProj(state, { x: f.x - 10, y: f.y - 12, vx: -160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
        addProj(state, { x: f.x + 10, y: f.y - 12, vx: 160, vy: -40, owner: f, dmg: 3, color: '#ffffff', life: 0.4, w: 6, h: 6, kind: 'ice' });
        if ((f.iceTrail || 0) > 0) {
          addZone(state, { x: f.x + f.facing * 36 - 22, y: f.y - 10, w: 44, h: 10, life: 1.2, dmg: 4, owner: f, kind: 'icering', color: '#d7f6ff' });
        }
        if (onRing) {
          addZone(state, { x: f.x + f.facing * 18 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
          addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -50, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
        }
      }
      if (ch.id === 'storm-archer' && (f.chargeShot || 0) > 0.7) {
        f.chargeShot = 0;
        addProj(state, { x: f.x - 10, y: f.y - 20, vx: -40, vy: 280, owner: f, dmg: 6, color: '#ffe56a', life: 0.7, kind: 'arrow', w: 4, h: 12, pierce: 1 });
        addProj(state, { x: f.x, y: f.y - 18, vx: 0, vy: 320, owner: f, dmg: 7, color: '#ffffff', life: 0.7, kind: 'arrow', w: 4, h: 12, pierce: 1, charged: 1 });
        addProj(state, { x: f.x + 10, y: f.y - 20, vx: 40, vy: 280, owner: f, dmg: 6, color: '#c9b6ff', life: 0.7, kind: 'arrow', w: 4, h: 12, pierce: 1 });
        addZone(state, { x: f.x - 24, y: f.y - 8, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'bolt', color: '#ffe56a' });
      }
      if (ch.id === 'storm-archer' && (f.stormBuff || 0) > 0) {
        addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
        addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
      }
      if (ch.id === 'shadow-rogue' && (f.stealth || 0) > 0) {
        addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
      }
      if (ch.id === 'shadow-rogue') {
        const jumpOnStitch = state.zones.some((z) => z.owner === f && z.kind === 'stitch' && z.life > 0.2 && Math.abs(f.x - (z.x + z.w / 2)) < 28);
        if (jumpOnStitch) {
          f.stealth = Math.max(f.stealth, 1.05);
          addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.2, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
        }
      }
      if (ch.id === 'grove-druid') {
        const seedling = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
        if (seedling) addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.45, dmg: 4, owner: f, kind: 'pollen', color: '#b6ff7a' });
      }
      if (ch.id === 'tide-mage') {
        const puddle = state.zones.some((z) => z.owner === f && z.kind === 'freeze' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
        if (puddle) addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 18, life: 0.28, dmg: 3, owner: f, kind: 'bolt', color: '#7ae0ff' });
      }
      if (ch.id === 'magma-brute' && f.hp < f.maxHp * 0.4) {
        addZone(state, { x: f.x - 22, y: f.y - 10, w: 44, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
        addProj(state, { x: f.x, y: f.y - 12, vx: f.facing * 80, vy: -120, owner: f, dmg: 3, color: '#ffb347', grav: 480, bounce: 1, life: 0.4, w: 6, h: 6 });
      }
      if (ch.id === 'iron-golem' && (f.armor || 0) > 0.3) {
        addZone(state, { x: f.x - 28, y: f.y - 14, w: 56, h: 14, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
        addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 140, vy: -80, owner: f, dmg: 3, color: '#c5ced8', grav: 500, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'rock' });
      }
      if (ch.id === 'sky-monk' && (f.slamReady || 0) > 0) {
        addZone(state, { x: f.x - 24, y: f.y - 28, w: 48, h: 22, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
      }
      if (ch.id === 'tide-mage' && (f.bubble || 0) > 0) {
        addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 18, life: 0.28, dmg: 3, owner: f, kind: 'bolt', color: '#7ae0ff' });
      }
      if (ch.id === 'bone-reaper' && f.hp < f.maxHp * 0.4) {
        addZone(state, { x: f.x - 24, y: f.y - 32, w: 48, h: 28, life: 0.28, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
      }
      if (ch.id === 'crystal-guard' && (f.reflect || 0) > 0) {
        addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 220, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.4, w: 6, h: 6, bounce: 1 });
        addProj(state, { x: f.x, y: f.y - 20, vx: -f.facing * 160, vy: 20, owner: f, dmg: 2, color: '#ffffff', life: 0.35, w: 5, h: 5, bounce: 1 });
      }
      if (ch.id === 'venom-assassin') {
        const cloud = state.zones.some((z) => z.owner === f && (z.kind === 'pollen' || z.kind === 'smoke') && Math.abs(f.x - (z.x + z.w / 2)) < 80);
        if (cloud) addProj(state, { x: f.x + f.facing * 10, y: f.y - 28, vx: f.facing * 340, owner: f, dmg: 3, color: '#d4ff7a', kind: 'poison', life: 0.45 });
      }
      if (ch.id === 'solar-cleric') {
        addZone(state, { x: f.x - 16, y: f.y - 14, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
      }
      if (ch.id === 'gear-tinker') {
        const nearTurret = state.turrets.some((t) => t.owner === f && Math.abs(t.x - f.x) < 90);
        if (nearTurret) addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.22, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
      }
      if (ch.id === 'wind-dancer') {
        const nearTwister = state.tornadoes.some((tw) => tw.owner === f && Math.abs(tw.x - f.x) < 90);
        if (nearTwister) addZone(state, { x: f.x - 24, y: f.y - 28, w: 48, h: 20, life: 0.24, dmg: 3, owner: f, kind: 'slash', color: '#ffffff' });
      }
      if (ch.id === 'magma-brute') {
        const onMagma = state.zones.some((z) => z.owner === f && z.kind === 'magma' && f.x > z.x && f.x < z.x + z.w && Math.abs(f.y - (z.y + z.h)) < 22);
        if (onMagma) addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
      }
      if (ch.id === 'phantom-bard') {
        addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 200, vy: -80, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.55 });
      }
      if (ch.id === 'void-walker') {
        addZone(state, { x: f.x - 16, y: f.y - 36, w: 32, h: 28, life: 0.32, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
      }
      if (ch.id === 'bloom-alchemist') {
        const mist = state.zones.some((z) => z.owner === f && z.kind === 'pollen' && Math.abs(f.x - (z.x + z.w / 2)) < 80);
        if (mist) addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 160, vy: -140, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.55, kind: 'flask' });
      }
      if (ch.id === 'crown-sovereign') {
        const nearBanner = state.zones.some((z) => z.owner === f && z.kind === 'banner' && Math.abs((z.x + z.w / 2) - f.x) < 110);
        if (nearBanner) addZone(state, { x: f.x - 28, y: f.y - 20, w: 56, h: 18, life: 0.22, dmg: 4, owner: f, kind: 'slam', color: '#ffe27a' });
      }
      if (ch.id === 'grove-druid') {
        addZone(state, { x: f.x - 18, y: f.y - 16, w: 36, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
      }
      if (ch.id === 'iron-golem' && (f.armor || 0) > 0.8) {
        addZone(state, { x: f.x - 32, y: f.y - 16, w: 64, h: 16, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
      }
      if (ch.id === 'sky-monk' && !f.onGround) {
        addZone(state, { x: f.x - 20, y: f.y - 28, w: 40, h: 20, life: 0.18, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
      }
      if (ch.id === 'tide-mage' && (f.bubble || 0) > 0) {
        addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 16, life: 0.24, dmg: 3, owner: f, kind: 'bolt', color: '#7ae0ff' });
      }
      if (ch.id === 'bone-reaper') {
        const lowNear = state.fighters.some((o) => o !== f && o.alive && o.hp < o.maxHp * 0.4 && Math.abs(o.x - f.x) < 80);
        if (lowNear) addZone(state, { x: f.x - 22, y: f.y - 30, w: 44, h: 26, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
      }
      if (ch.id === 'crystal-guard' && (f.shield || 0) > 0) {
        addProj(state, { x: f.x, y: f.y - 22, vx: f.facing * 200, vy: -30, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
      }
      if (ch.id === 'venom-assassin') {
        const poisoned = state.fighters.some((o) => o !== f && o.alive && (o.poison || 0) > 0 && Math.abs(o.x - f.x) < 90);
        if (poisoned) addProj(state, { x: f.x + f.facing * 10, y: f.y - 26, vx: f.facing * 300, owner: f, dmg: 3, color: '#d4ff7a', kind: 'poison', life: 0.4 });
      }
      if (ch.id === 'solar-cleric' && (f.buff || 0) > 0) {
        addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 14, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
      }
      if (ch.id === 'gear-tinker') {
        const nearMine = state.mines.some((m) => m.owner === f && Math.abs(m.x - f.x) < 80);
        if (nearMine) addZone(state, { x: f.x - 18, y: f.y - 12, w: 36, h: 12, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
      }
      if (ch.id === 'wind-dancer' && !f.onGround) {
        addZone(state, { x: f.facing > 0 ? f.x - 6 : f.x - 36, y: f.y - 26, w: 42, h: 12, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#ffffff' });
      }
      if (ch.id === 'magma-brute') {
        const onMagma = state.zones.some((z) => z.owner === f && z.kind === 'magma' && f.x > z.x && f.x < z.x + z.w && Math.abs(f.y - (z.y + z.h)) < 22);
        if (onMagma) addProj(state, { x: f.x, y: f.y - 12, vx: f.facing * 90, vy: -110, owner: f, dmg: 3, color: '#ffb347', grav: 480, bounce: 1, life: 0.4, w: 6, h: 6 });
      }
      if (ch.id === 'phantom-bard') {
        const slowed = state.fighters.some((o) => o !== f && o.alive && (o.slow || 0) > 0.2 && Math.abs(o.x - f.x) < 100);
        if (slowed) addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 220, vy: -60, owner: f, dmg: 3, color: '#ffe08a', bounce: 1, grav: 160, life: 0.55 });
      }
      if (ch.id === 'void-walker' && !f.onGround) {
        addZone(state, { x: f.x - 16, y: f.y - 34, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#7af0ff' });
      }
      if (ch.id === 'bloom-alchemist' && (f.buff || 0) > 0) {
        addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 160, vy: -140, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.55, kind: 'flask' });
      }
      if (coyoteJump) {
        if (ch.id === 'horned-knight') {
          addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
          addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
          for (const o of state.fighters) {
            if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
              o.stun = Math.max(o.stun, 0.12);
              o.vx += Math.sign(o.x - f.x || 1) * 120;
            }
          }
        }
        if (ch.id === 'ember-paladin' && (f.shield || 0) > 0) {
          addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
          addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
        }
        if (ch.id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
          addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
          addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
        }
        if (ch.id === 'storm-archer' && (f.stormBuff || 0) > 0) {
          addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
          addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
        }
        if (ch.id === 'shadow-rogue' && (f.stealth || 0) > 0) {
          addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
        }
        if (ch.id === 'grove-druid') {
          addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
        }
        if (ch.id === 'iron-golem') {
          addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
        }
        if (ch.id === 'sky-monk') {
          addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
        }
        if (ch.id === 'tide-mage') {
          addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
        }
        if (ch.id === 'bone-reaper') {
          addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
        }
        if (ch.id === 'crystal-guard') {
          addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
        }
        if (ch.id === 'venom-assassin') {
          addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
        }
        if (ch.id === 'solar-cleric') {
          addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
        }
        if (ch.id === 'gear-tinker') {
          addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
        }
        if (ch.id === 'wind-dancer') {
          addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
        }
        if (ch.id === 'magma-brute') {
          addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
        }
        if (ch.id === 'phantom-bard') {
          addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
        }
        if (ch.id === 'void-walker') {
          addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
        }
        if (ch.id === 'bloom-alchemist') {
          addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
        }
        if (ch.id === 'crown-sovereign') {
          addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
        }
      }
      if ((f.dashT || 0) > 0) {
        applyDashJump(state, f);
        f.dashJumpReady = true;
      }
      if (landJump) {
        applyDashJumpLandJump(state, f);
        f.dashJumpLandT = 0;
      }
      if (landDropLandJump) {
        applyDashJumpLandDropLandJump(state, f);
        f.dashJumpLandDropLandT = 0;
      }
      if (landDropLandDropLandJump) {
        applyDashJumpLandDropLandDropLandJump(state, f);
        f.dashJumpLandDropLandDropLandT = 0;
      }
      if (landDropLandDropLandDropLandJump) {
        applyDashJumpLandDropLandDropLandDropLandJump(state, f);
        f.dashJumpLandDropLandDropLandDropLandT = 0;
      }
    } else if (f.wall && f.jumps < maxJumps(f)) {
      f.vy = -ch.jump * 0.92;
      f.vx = -f.wall * speed * 1.2;
      f.facing = -f.wall;
      f.jumps += 1;
      if (ch.id === 'horned-knight') {
        addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
        addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
        for (const o of state.fighters) {
          if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
            o.stun = Math.max(o.stun, 0.12);
            o.vx += Math.sign(o.x - f.x || 1) * 120;
          }
        }
      }
      if (ch.id === 'ember-paladin' && (f.shield || 0) > 0) {
        addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
        addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
      }
      if (ch.id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
        addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
        addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
      }
      if (ch.id === 'storm-archer' && (f.stormBuff || 0) > 0) {
        addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
        addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
      }
      if (ch.id === 'shadow-rogue' && (f.stealth || 0) > 0) {
        addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
      }
      if (ch.id === 'grove-druid') {
        addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
      }
      if (ch.id === 'iron-golem') {
        addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
      }
      if (ch.id === 'sky-monk') {
        addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
      }
      if (ch.id === 'tide-mage') {
        addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
      }
      if (ch.id === 'bone-reaper') {
        addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
      }
      if (ch.id === 'crystal-guard') {
        addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
      }
      if (ch.id === 'venom-assassin') {
        addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
      }
      if (ch.id === 'solar-cleric') {
        addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
      }
      if (ch.id === 'gear-tinker') {
        addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
      }
      if (ch.id === 'wind-dancer') {
        addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
      }
      if (ch.id === 'magma-brute') {
        addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
      }
      if (ch.id === 'phantom-bard') {
        addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
      }
      if (ch.id === 'void-walker') {
        addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
      }
      if (ch.id === 'bloom-alchemist') {
        addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
      }
      if (ch.id === 'crown-sovereign') {
        addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
      }
      if (f.wallSliding) applyWallSlideJump(state, f);
      f.wallSliding = false;
    } else if (f.jumps < maxJumps(f)) {
      f.vy = -ch.jump * 0.9;
      f.jumps += 1;
      if (ch.id === 'sky-monk' && f.jumps >= 3) {
        addZone(state, { x: f.x - 28, y: f.y - 36, w: 56, h: 28, life: 0.22, dmg: 4, owner: f, kind: 'spark', color: '#ffd27a' });
      }
      if (ch.id === 'horned-knight') {
        addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
        addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
        for (const o of state.fighters) {
          if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
            o.stun = Math.max(o.stun, 0.12);
            o.vx += Math.sign(o.x - f.x || 1) * 120;
          }
        }
      }
      if (ch.id === 'ember-paladin' && (f.shield || 0) > 0) {
        addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
        addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
      }
      if (ch.id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
        addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
        addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
      }
      if (ch.id === 'storm-archer' && (f.stormBuff || 0) > 0) {
        addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
        addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
      }
      if (ch.id === 'shadow-rogue' && (f.stealth || 0) > 0) {
        addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
      }
      if (ch.id === 'grove-druid') {
        addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
      }
      if (ch.id === 'iron-golem') {
        addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
      }
      if (ch.id === 'sky-monk') {
        addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
      }
      if (ch.id === 'tide-mage') {
        addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
      }
      if (ch.id === 'bone-reaper') {
        addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
      }
      if (ch.id === 'crystal-guard') {
        addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
      }
      if (ch.id === 'venom-assassin') {
        addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
      }
      if (ch.id === 'solar-cleric') {
        addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
      }
      if (ch.id === 'gear-tinker') {
        addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
      }
      if (ch.id === 'wind-dancer') {
        addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
      }
      if (ch.id === 'magma-brute') {
        addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
      }
      if (ch.id === 'phantom-bard') {
        addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
      }
      if (ch.id === 'void-walker') {
        addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
      }
      if (ch.id === 'bloom-alchemist') {
        addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
      }
      if (ch.id === 'crown-sovereign') {
        addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
      }
    }
  }
  if (ch.id === 'wind-dancer' && input.jumpHold && f.vy > 0 && !input.down) f.vy *= 0.86;
  if (ch.id === 'storm-archer' && input.jumpHold && !f.onGround && f.vy > 0 && !input.down) {
    f.vy *= 0.84;
    if (Math.random() < 0.28) addZone(state, { x: f.x - 6, y: f.y - 8, w: 12, h: 8, life: 0.22, dmg: 2, owner: f, kind: 'bolt', color: '#ffe56a' });
  }
  if (ch.id === 'void-walker' && f.vy > 0 && !input.down) f.vy *= 0.92;
  if (input.down && f.onGround && (f.dropT || 0) <= 0 && standingOnThinPlatform(state.arena.map, f)) {
    f.dropT = 0.28;
    f.dropLandReady = true;
    f.onGround = false;
    f.y += 8;
    f.vy = Math.max(f.vy, 220);
    applyDropThrough(state, f);
    if ((f.dashJumpLandT || 0) > 0) {
      applyDashJumpLandDrop(state, f);
      f.dashJumpLandT = 0;
      f.dashJumpLandDropReady = true;
    }
    if ((f.dashJumpLandDropLandT || 0) > 0) {
      applyDashJumpLandDropLandDrop(state, f);
      f.dashJumpLandDropLandT = 0;
      f.dashJumpLandDropLandDropReady = true;
    }
    if ((f.dashJumpLandDropLandDropLandT || 0) > 0) {
      applyDashJumpLandDropLandDropLandDrop(state, f);
      f.dashJumpLandDropLandDropLandT = 0;
      f.dashJumpLandDropLandDropLandDropReady = true;
    }
  }
  if (input.down && !f.onGround && f.dashT <= 0 && f.vy > 40) {
    f.vy = Math.max(f.vy, 540);
    if (!f.fastFalling) {
      f.fastFalling = true;
      applyFastFall(state, f);
    }
  } else if (f.onGround || f.vy <= 0) {
    f.fastFalling = false;
  }
  const holdTowardWall = !!f.wall && ((f.wall > 0 && input.ax > 0) || (f.wall < 0 && input.ax < 0));
  if (!f.onGround && holdTowardWall && f.vy > 20 && f.dashT <= 0 && !input.down) {
    f.vy = Math.min(f.vy, 160);
    if (!f.wallSliding) {
      f.wallSliding = true;
      applyWallSlide(state, f);
    }
  } else {
    f.wallSliding = false;
  }
  const holdTowardLedge = input.ax > 0 ? 1 : input.ax < 0 ? -1 : 0;
  if (!f.onGround && !f.ledgeGrab && (f.ledgeCd || 0) <= 0 && holdTowardLedge && f.vy > 24 && f.dashT <= 0 && !input.down) {
    const ledge = findLedge(state.arena.map, f, holdTowardLedge);
    if (ledge) {
      f.ledgeGrab = ledge.dir;
      f.ledgeX = ledge.hangX;
      f.ledgeY = ledge.hangY;
      f.ledgeTop = ledge.platTop;
      f.x = ledge.hangX;
      f.y = ledge.hangY;
      f.vx = 0;
      f.vy = 0;
      f.wallSliding = false;
      applyLedgeGrab(state, f);
    }
  }
  if (input.dash && f.dashT <= 0) {
    f.dashT = 0.16;
    f.vx = f.facing * 560;
    f.vy = 0;
    if (ch.id === 'horned-knight') {
      f.armor = 0.6;
      melee(state, f, 42, 6, 260);
      addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 40, y: f.y - 36, w: 32, h: 24, life: 0.16, dmg: 0, owner: f, kind: 'spark', color: '#d9e4f5' });
      let detonated = 0;
      for (const z of state.zones) {
        if (z.owner === f && z.kind === 'hornspike' && Math.abs((z.x + z.w / 2) - f.x) < 110) {
          addZone(state, { x: z.x - 18, y: z.y - 12, w: 52, h: 42, life: 0.26, dmg: 8, owner: f, kind: 'slam', color: '#f2c43a' });
          z.life = 0;
          detonated += 1;
        }
      }
      if (detonated) {
        addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 88, y: f.y - 28, w: 80, h: 24, life: 0.22, dmg: 6, owner: f, kind: 'slam', color: '#9ad0ff' });
        for (const o of state.fighters) {
          if (o !== f && o.alive && Math.abs(o.x - f.x) < 120) o.slow = Math.max(o.slow, 0.7);
        }
      }
      const dashBanner = state.zones.some((z) => z.owner === f && z.kind === 'banner' && Math.abs((z.x + z.w / 2) - f.x) < 110);
      if (dashBanner) {
        melee(state, f, 50, 6, 240);
        addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 48, y: f.y - 32, w: 40, h: 22, life: 0.18, dmg: 4, owner: f, kind: 'slam', color: '#f2c43a' });
      }
      for (const o of state.fighters) {
        if (o !== f && o.alive && (o.hornMark || 0) > 0 && Math.abs(o.x - f.x) < 70) {
          o.hornMark = 0;
          o.vy = -280;
          addZone(state, { x: o.x - 16, y: o.y - 36, w: 32, h: 28, life: 0.2, dmg: 6, owner: f, kind: 'slam', color: '#f2c43a' });
        }
      }
    }
    if (ch.id === 'storm-archer' && (f.chargeShot || 0) > 0.7) {
      f.chargeShot = 0;
      addProj(state, { x: f.x + f.facing * 16, y: f.y - 30, vx: f.facing * 720, vy: -8, owner: f, dmg: 10, color: '#ffffff', life: 0.9, kind: 'arrow', w: 16, h: 4, pierce: 2, charged: 1 });
      addZone(state, { x: f.facing > 0 ? f.x + 16 : f.x - 48, y: f.y - 38, w: 32, h: 14, life: 0.18, dmg: 3, owner: f, kind: 'bolt', color: '#ffe56a' });
    }
    if (ch.id === 'storm-archer' && (f.stormBuff || 0) > 0) {
      addProj(state, { x: f.x + f.facing * 14, y: f.y - 28, vx: f.facing * 640, vy: -10, owner: f, dmg: 6, color: '#ffe56a', life: 0.8, kind: 'arrow', w: 12, h: 4, pierce: 1 });
      addZone(state, { x: f.facing > 0 ? f.x + 12 : f.x - 40, y: f.y - 36, w: 28, h: 12, life: 0.16, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
    }
    if (ch.id === 'shadow-rogue' && (f.stealth || 0) > 0) {
      addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.2, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    }
    if (ch.id === 'shadow-rogue') {
      const bleedNear = state.fighters.some((o) => o !== f && o.alive && (o.bleed || 0) > 0 && Math.abs(o.x - f.x) < 90);
      if (bleedNear) addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.0, dmg: 3, owner: f, kind: 'afterimage', color: '#ff8aa8' });
      const dashOnStitch = state.zones.some((z) => z.owner === f && z.kind === 'stitch' && z.life > 0.2 && Math.abs(f.x - (z.x + z.w / 2)) < 28);
      if (dashOnStitch) {
        f.stealth = Math.max(f.stealth, 1.05);
        addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.2, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
      }
      const airborneNear = state.fighters.some((o) => o !== f && o.alive && !o.onGround && Math.abs(o.x - f.x) < 110);
      if (dashOnStitch && airborneNear) {
        f.stealth = Math.max(f.stealth, 1.2);
        addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.3, dmg: 4, owner: f, kind: 'afterimage', color: '#9ad0ff' });
      }
      if (dashOnStitch && nearArenaWall(f)) {
        f.stealth = Math.max(f.stealth, 1.2);
        addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.3, dmg: 4, owner: f, kind: 'afterimage', color: '#d9e4f5' });
      }
      if (dashOnStitch && standingOnThinPlatform(state.arena.map, f)) {
        f.stealth = Math.max(f.stealth, 1.2);
        addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.3, dmg: 4, owner: f, kind: 'afterimage', color: '#c0b4ff' });
      }
      if (dashOnStitch && hangingOnLedge(f)) {
        f.stealth = Math.max(f.stealth, 1.2);
        addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.3, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
      }
      if (dashOnStitch && nearbyGuardedFoe(state, f, 110)) {
        f.stealth = Math.max(f.stealth, 1.2);
        addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.3, dmg: 4, owner: f, kind: 'afterimage', color: '#d9e4f5' });
      }
      if (dashOnStitch && nearbyDashingFoe(state, f, 110)) {
        f.stealth = Math.max(f.stealth, 1.2);
        addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.3, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
      }
      if (dashOnStitch && nearbyAttackingFoe(state, f, 110)) {
        f.stealth = Math.max(f.stealth, 1.2);
        addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.3, dmg: 4, owner: f, kind: 'afterimage', color: '#c0b4ff' });
      }
      if (dashOnStitch && nearbySkillFoe(state, f, 110)) {
        f.stealth = Math.max(f.stealth, 1.2);
        addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.3, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
      }
      if (dashOnStitch && nearbyUltFoe(state, f, 110)) {
        f.stealth = Math.max(f.stealth, 1.2);
        addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.3, dmg: 4, owner: f, kind: 'afterimage', color: '#c0b4ff' });
      }
      if (dashOnStitch && nearbyLandedFoe(state, f, 110)) {
        f.stealth = Math.max(f.stealth, 1.2);
        addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.3, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
      }
      const stitches = state.zones.filter((z) => z.owner === f && z.kind === 'stitch' && z.life > 0.2);
      if (stitches.length) {
        const far = stitches.reduce((best, z) => (Math.abs((z.x + z.w / 2) - f.x) > Math.abs((best.x + best.w / 2) - f.x) ? z : best), stitches[0]);
        if (Math.abs((far.x + far.w / 2) - f.x) > 36) {
          addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 0.8, dmg: 3, owner: f, kind: 'afterimage', color: '#c0b4ff' });
          f.x = far.x + far.w / 2;
          f.invuln = Math.max(f.invuln, 0.18);
          f.stealth = Math.max(f.stealth, 0.9);
          addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
          const bleedNear = state.fighters.some((o) => o !== f && o.alive && (o.bleed || 0) > 0 && Math.abs(o.x - f.x) < 110);
          if (bleedNear) {
            addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.2, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
            f.echoSlash = Math.max(f.echoSlash || 0, 0.22);
            melee(state, f, 42, 8, 140, (o) => { o.bleed = Math.max(o.bleed || 0, 2.0); });
          }
          if ((f.stealth || 0) > 0) {
            f.stealth = Math.max(f.stealth, 1.15);
            addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.2, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
          }
          far.life = 0;
        }
      }
    }
    if (ch.id === 'ember-paladin' && (f.overheat || 0) > 0) {
      f.dashT = 0.22;
      f.vx = f.facing * 640;
      addZone(state, { x: f.facing > 0 ? f.x - 8 : f.x - 72, y: f.y - 12, w: 80, h: 12, life: 1.1, dmg: 4, owner: f, kind: 'magma', color: '#ff7a2a' });
      addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 88, y: f.y - 36, w: 80, h: 24, life: 0.22, dmg: 4, owner: f, kind: 'spark', color: '#fff1c2' });
      for (const o of state.fighters) {
        if (o !== f && o.alive && Math.sign(o.x - f.x || f.facing) === f.facing && Math.abs(o.x - f.x) < 110 && Math.abs(o.y - f.y) < 40) {
          o.vx += f.facing * 280;
          o.burn = Math.max(o.burn, 1.2);
        }
      }
      addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -80, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.45, w: 6, h: 6, kind: 'ember' });
      for (const z of state.zones) {
        if (z.owner === f && z.kind === 'magma' && Math.abs((z.x + z.w / 2) - f.x) < 90) {
          addZone(state, { x: z.x + z.w / 2 - 8, y: z.y - 36, w: 16, h: 36, life: 0.4, dmg: 4, owner: f, kind: 'pillar', color: '#ff7a2a' });
        }
      }
    }
    if (ch.id === 'frost-lancer' && (f.iceWall || 0) > 0) {
      addZone(state, { x: f.x - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
      addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 140, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
    }
    if (ch.id === 'ember-paladin') {
      const dashMagma = state.zones.some((z) => z.owner === f && z.kind === 'magma' && f.x > z.x && f.x < z.x + z.w && Math.abs(f.y - (z.y + z.h)) < 22);
      if (dashMagma) {
        addZone(state, { x: f.x - 10, y: f.y - 44, w: 20, h: 44, life: 0.42, dmg: 5, owner: f, kind: 'pillar', color: '#ff7a2a' });
      }
    }
    if (ch.id === 'frost-lancer' && (f.iceSkate || 0) > 0) {
      f.iceSkate = 0;
      f.dashT = 0.28;
      f.vx = f.facing * 860;
      addZone(state, { x: f.facing > 0 ? f.x - 12 : f.x - 108, y: f.y - 10, w: 120, h: 10, life: 1.3, dmg: 3, owner: f, kind: 'freeze', color: '#ffffff' });
      addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 240, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
      const ring = state.zones.find((z) => z.owner === f && z.kind === 'icering' && z.life > 0 && Math.abs((z.x + z.w / 2) - f.x) < 90);
      if (ring) {
        addZone(state, { x: ring.x - 16, y: ring.y - 18, w: ring.w + 32, h: 28, life: 0.28, dmg: 6, owner: f, kind: 'freeze', color: '#ffffff' });
        for (const o of state.fighters) {
          if (o !== f && o.alive && Math.abs(o.x - (ring.x + ring.w / 2)) < 70 && Math.abs(o.y - f.y) < 40) {
            o.freeze = Math.max(o.freeze, 0.5);
          }
        }
        ring.life = 0;
      }
      if ((f.iceWall || 0) > 0) {
        addZone(state, { x: f.x + f.facing * 42 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
        addProj(state, { x: f.x + f.facing * 28, y: f.y - 16, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
      }
      if ((f.iceTrail || 0) > 0) {
        addZone(state, { x: f.x + f.facing * 56 - 6, y: f.y - 28, w: 12, h: 28, life: 1.3, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
      }
      for (const o of state.fighters) {
        if (o !== f && o.alive && (o.freeze || 0) > 0 && Math.abs(o.x - f.x) < 78) {
          o.freeze = 0;
          addZone(state, { x: o.x - 8, y: o.y - 30, w: 16, h: 30, life: 1.2, dmg: 4, owner: f, kind: 'ice', color: '#ffffff' });
          addProj(state, { x: o.x, y: o.y - 20, vx: f.facing * 180, vy: -60, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
        }
      }
      const skateWall = state.zones.find((z) => z.owner === f && z.kind === 'pillar' && z.life > 0.2 && Math.abs((z.x + z.w / 2) - f.x) < 90);
      if (skateWall) {
        addZone(state, { x: skateWall.x - 18, y: skateWall.y - 8, w: skateWall.w + 36, h: skateWall.h + 12, life: 0.28, dmg: 6, owner: f, kind: 'freeze', color: '#ffffff' });
        addProj(state, { x: skateWall.x + skateWall.w / 2, y: skateWall.y + 12, vx: f.facing * 180, vy: -50, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
        addProj(state, { x: skateWall.x + skateWall.w / 2, y: skateWall.y + 20, vx: -f.facing * 140, vy: -40, owner: f, dmg: 3, color: '#ffffff', life: 0.4, w: 6, h: 6, kind: 'ice' });
        for (const o of state.fighters) {
          if (o !== f && o.alive && Math.abs(o.x - (skateWall.x + skateWall.w / 2)) < 70 && Math.abs(o.y - f.y) < 48) {
            o.freeze = Math.max(o.freeze, 0.48);
          }
        }
        skateWall.life = 0;
        f.iceWall = 0;
      }
      for (const o of state.fighters) {
        if (o !== f && o.alive && (o.slow || 0) > 0.25 && Math.abs(o.x - f.x) < 86) {
          addZone(state, { x: o.x - 8, y: o.y - 30, w: 16, h: 30, life: 1.2, dmg: 4, owner: f, kind: 'ice', color: '#ffffff' });
          o.freeze = Math.max(o.freeze, 0.28);
        }
      }
      for (const o of state.fighters) {
        if (o !== f && o.alive && (o.burn || 0) > 0.3 && Math.abs(o.x - f.x) < 86) {
          addZone(state, { x: o.x - 8, y: o.y - 30, w: 16, h: 30, life: 1.2, dmg: 4, owner: f, kind: 'ice', color: '#d7f6ff' });
          o.freeze = Math.max(o.freeze, 0.28);
          o.burn = Math.max(0, (o.burn || 0) - 0.6);
        }
      }
      for (const o of state.fighters) {
        if (o !== f && o.alive && (o.poison || 0) > 0.4 && Math.abs(o.x - f.x) < 86) {
          addZone(state, { x: o.x - 8, y: o.y - 30, w: 16, h: 30, life: 1.2, dmg: 4, owner: f, kind: 'ice', color: '#9dff6a' });
          o.freeze = Math.max(o.freeze, 0.28);
        }
      }
      for (const o of state.fighters) {
        if (o !== f && o.alive && !o.onGround && Math.abs(o.x - f.x) < 86) {
          addZone(state, { x: o.x - 8, y: o.y - 30, w: 16, h: 30, life: 1.2, dmg: 4, owner: f, kind: 'ice', color: '#9ad0ff' });
          o.freeze = Math.max(o.freeze, 0.28);
        }
      }
      if (nearArenaWall(f)) {
        addZone(state, { x: f.x + f.facing * 18 - 6, y: f.y - 28, w: 12, h: 28, life: 1.3, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
        for (const o of state.fighters) {
          if (o !== f && o.alive && Math.abs(o.x - f.x) < 78) o.freeze = Math.max(o.freeze, 0.28);
        }
      }
      if (standingOnThinPlatform(state.arena.map, f)) {
        addZone(state, { x: f.x + f.facing * 18 - 6, y: f.y - 28, w: 12, h: 28, life: 1.3, dmg: 3, owner: f, kind: 'ice', color: '#d7f6ff' });
        for (const o of state.fighters) {
          if (o !== f && o.alive && Math.abs(o.x - f.x) < 78) o.freeze = Math.max(o.freeze, 0.28);
        }
      }
      if (hangingOnLedge(f)) {
        addZone(state, { x: f.x + f.facing * 18 - 6, y: f.y - 28, w: 12, h: 28, life: 1.3, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
        for (const o of state.fighters) {
          if (o !== f && o.alive && Math.abs(o.x - f.x) < 78) o.freeze = Math.max(o.freeze, 0.28);
        }
      }
      const guardedSkate = nearbyGuardedFoe(state, f, 86);
      if (guardedSkate) {
        guardedSkate.shield = Math.max(0, (guardedSkate.shield || 0) - 8);
        addZone(state, { x: guardedSkate.x - 8, y: guardedSkate.y - 30, w: 16, h: 30, life: 1.2, dmg: 4, owner: f, kind: 'ice', color: '#d9e4f5' });
        guardedSkate.freeze = Math.max(guardedSkate.freeze, 0.28);
      }
      const dashingSkate = nearbyDashingFoe(state, f, 86);
      if (dashingSkate) {
        dashingSkate.dashT = 0;
        addZone(state, { x: dashingSkate.x - 8, y: dashingSkate.y - 30, w: 16, h: 30, life: 1.2, dmg: 4, owner: f, kind: 'ice', color: '#9ad8ee' });
        dashingSkate.freeze = Math.max(dashingSkate.freeze, 0.28);
      }
      const attackingSkate = nearbyAttackingFoe(state, f, 86);
      if (attackingSkate) {
        attackingSkate.slashT = 0;
        addZone(state, { x: attackingSkate.x - 8, y: attackingSkate.y - 30, w: 16, h: 30, life: 1.2, dmg: 4, owner: f, kind: 'ice', color: '#ffffff' });
        attackingSkate.freeze = Math.max(attackingSkate.freeze, 0.28);
      }
      const skillSkate = nearbySkillFoe(state, f, 86);
      if (skillSkate) {
        skillSkate.skillCastT = 0;
        addZone(state, { x: skillSkate.x - 8, y: skillSkate.y - 30, w: 16, h: 30, life: 1.2, dmg: 4, owner: f, kind: 'ice', color: '#9ad8ee' });
        skillSkate.freeze = Math.max(skillSkate.freeze, 0.28);
      }
      const ultSkate = nearbyUltFoe(state, f, 86);
      if (ultSkate) {
        ultSkate.ultCastT = 0;
        addZone(state, { x: ultSkate.x - 8, y: ultSkate.y - 30, w: 16, h: 30, life: 1.2, dmg: 4, owner: f, kind: 'ice', color: '#ffffff' });
        ultSkate.freeze = Math.max(ultSkate.freeze, 0.28);
      }
      const landedSkate = nearbyLandedFoe(state, f, 86);
      if (landedSkate) {
        landedSkate.landT = 0;
        addZone(state, { x: landedSkate.x - 8, y: landedSkate.y - 30, w: 16, h: 30, life: 1.2, dmg: 4, owner: f, kind: 'ice', color: '#d7f6ff' });
        landedSkate.freeze = Math.max(landedSkate.freeze, 0.28);
      }
    }
    if (ch.id === 'frost-lancer' && (f.iceTrail || 0) > 0) {
      f.dashT = 0.24;
      f.vx = f.facing * 760;
      addZone(state, { x: f.facing > 0 ? f.x - 10 : f.x - 90, y: f.y - 10, w: 100, h: 10, life: 1.2, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
      addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 220, vy: -50, owner: f, dmg: 3, color: '#ffffff', life: 0.4, w: 6, h: 6, kind: 'ice' });
      addProj(state, { x: f.x, y: f.y - 10, vx: f.facing * 160, vy: 20, owner: f, dmg: 2, color: '#b9f0ff', life: 0.35, w: 5, h: 5, kind: 'ice' });
      addZone(state, { x: f.x + f.facing * 48 - 6, y: f.y - 28, w: 12, h: 28, life: 1.1, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
      for (const o of state.fighters) {
        if (o !== f && o.alive && (o.freeze || 0) > 0 && Math.abs(o.x - f.x) < 70) {
          o.freeze = 0;
          addZone(state, { x: o.x - 8, y: o.y - 30, w: 16, h: 30, life: 1.2, dmg: 4, owner: f, kind: 'ice', color: '#ffffff' });
          addProj(state, { x: o.x, y: o.y - 20, vx: f.facing * 180, vy: -60, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
        }
      }
    }
    if (ch.id === 'magma-brute' && f.hp < f.maxHp * 0.4) {
      addZone(state, { x: f.x - 18, y: f.y - 10, w: 36, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    }
    if (ch.id === 'grove-druid') {
      const seedling = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 80);
      if (seedling) {
        f.hp = Math.min(f.maxHp, f.hp + 4);
        addZone(state, { x: f.x - 28, y: f.y - 22, w: 56, h: 22, life: 0.4, dmg: 3, owner: f, kind: 'pollen', color: '#b6ff7a' });
      }
    }
    if (ch.id === 'iron-golem' && f.armor > 0) {
      addZone(state, { x: f.x - 36, y: f.y - 16, w: 72, h: 16, life: 0.22, dmg: 6, owner: f, kind: 'slam', color: '#c5ced8' });
    }
    if (ch.id === 'sky-monk' && f.jumps >= 3) {
      f.dashT = 0.2;
      f.vx = f.facing * 680;
      addZone(state, { x: f.facing > 0 ? f.x : f.x - 48, y: f.y - 36, w: 48, h: 20, life: 0.2, dmg: 4, owner: f, kind: 'spark', color: '#ffd27a' });
      addZone(state, { x: f.facing > 0 ? f.x + 16 : f.x - 64, y: f.y - 32, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'spark', color: '#fff1c2' });
    }
    if (ch.id === 'tide-mage') {
      const puddle = state.zones.some((z) => z.owner === f && z.kind === 'freeze' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
      if (puddle) {
        f.dashT = 0.22;
        f.vx = f.facing * 700;
        addZone(state, { x: f.facing > 0 ? f.x - 8 : f.x - 64, y: f.y - 10, w: 72, h: 10, life: 0.8, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
      }
    }
    if (ch.id === 'bone-reaper' && f.hp < f.maxHp * 0.4) {
      f.dashT = 0.2;
      f.vx = f.facing * 680;
      addZone(state, { x: f.x - 20, y: f.y - 36, w: 40, h: 28, life: 0.28, dmg: 4, owner: f, kind: 'smoke', color: '#c9f0a8' });
    }
    if (ch.id === 'crystal-guard' && f.reflect > 0) {
      addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 260, vy: -40, owner: f, dmg: 4, color: '#9af0ff', life: 0.4, w: 6, h: 6, bounce: 1 });
      addProj(state, { x: f.x, y: f.y - 22, vx: -f.facing * 180, vy: 20, owner: f, dmg: 3, color: '#ffffff', life: 0.35, w: 5, h: 5, bounce: 1 });
    }
    if (ch.id === 'venom-assassin') {
      const cloud = state.zones.some((z) => z.owner === f && (z.kind === 'pollen' || z.kind === 'smoke') && Math.abs(f.x - (z.x + z.w / 2)) < 80);
      if (cloud) {
        addZone(state, { x: f.x - 24, y: f.y - 28, w: 48, h: 24, life: 0.8, dmg: 3, owner: f, kind: 'pollen', color: '#9dff6a' });
      }
    }
    if (ch.id === 'solar-cleric') {
      addZone(state, { x: f.x - 16, y: f.y - 14, w: 32, h: 12, life: 0.7, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
    }
    if (ch.id === 'gear-tinker') {
      addProj(state, { x: f.x, y: f.y - 18, vx: -f.facing * 80, vy: -60, owner: f, dmg: 3, color: '#e8d2a8', grav: 400, bounce: 1, life: 0.45, w: 6, h: 6 });
      addZone(state, { x: f.x - 12, y: f.y - 10, w: 24, h: 10, life: 0.2, dmg: 2, owner: f, kind: 'spark', color: '#ffcc66' });
    }
    if (ch.id === 'wind-dancer') {
      addZone(state, { x: f.facing > 0 ? f.x - 8 : f.x - 40, y: f.y - 28, w: 48, h: 12, life: 0.28, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
    }
    if (ch.id === 'phantom-bard') {
      addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 220, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.6 });
    }
    if (ch.id === 'void-walker') {
      addZone(state, { x: f.x - 18, y: f.y - 40, w: 36, h: 32, life: 0.28, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
      f.x += f.facing * 48;
    }
    if (ch.id === 'bloom-alchemist') {
      addProj(state, { x: f.x, y: f.y - 28, vx: -f.facing * 120, vy: -140, owner: f, dmg: 4, color: '#9dffb0', grav: 620, life: 0.6, kind: 'flask' });
    }
    if (ch.id === 'crown-sovereign') {
      for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 70) o.slow = Math.max(o.slow, 0.4);
      addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
    }
    if (ch.id === 'grove-druid') {
      const seedling = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 80);
      if (seedling) {
        f.hp = Math.min(f.maxHp, f.hp + 3);
        addZone(state, { x: f.facing > 0 ? f.x + 12 : f.x - 32, y: f.y - 22, w: 20, h: 22, life: 0.8, dmg: 2, owner: f, kind: 'vine', color: '#3f9a4a' });
      }
    }
    if (ch.id === 'iron-golem' && f.armor > 0) {
      addZone(state, { x: f.facing > 0 ? f.x + 28 : f.x - 40, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'pillar', color: '#c5ced8' });
    }
    if (ch.id === 'tide-mage') {
      const puddleWall = state.zones.some((z) => z.owner === f && z.kind === 'freeze' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
      if (puddleWall) addZone(state, { x: f.facing > 0 ? f.x + 36 : f.x - 48, y: f.y - 36, w: 12, h: 36, life: 1.1, dmg: 3, owner: f, kind: 'pillar', color: '#7ae0ff' });
    }
    if (ch.id === 'bone-reaper') {
      for (const o of state.fighters) {
        if (o !== f && o.alive && o.hp < o.maxHp * 0.4 && Math.abs(o.x - f.x) < 110) {
          o.vx += Math.sign(f.x - o.x) * 180;
        }
      }
    }
    if (ch.id === 'crystal-guard' && f.reflect > 0) {
      addZone(state, { x: f.facing > 0 ? f.x + 22 : f.x - 34, y: f.y - 28, w: 12, h: 28, life: 1.0, dmg: 3, owner: f, kind: 'ice', color: '#9af0ff' });
    }
    if (ch.id === 'venom-assassin') {
      const cloud = state.zones.some((z) => z.owner === f && (z.kind === 'pollen' || z.kind === 'smoke') && Math.abs(f.x - (z.x + z.w / 2)) < 80);
      if (cloud) f.stealth = Math.max(f.stealth, 0.55);
    }
    if (ch.id === 'solar-cleric') {
      const sunspot = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
      if (sunspot) addZone(state, { x: f.x - 10, y: f.y - 48, w: 20, h: 48, life: 0.4, dmg: 5, owner: f, kind: 'beam', color: '#ffe98a' });
    }
    if (ch.id === 'wind-dancer') {
      const trail = state.zones.some((z) => z.owner === f && z.kind === 'slash' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
      if (trail) addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 52, y: f.y - 28, w: 44, h: 12, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#ffffff' });
    }
    if (ch.id === 'magma-brute') {
      const onMagma = state.zones.some((z) => z.owner === f && z.kind === 'magma' && f.x > z.x && f.x < z.x + z.w && Math.abs(f.y - (z.y + z.h)) < 22);
      if (onMagma) addZone(state, { x: f.x - 10, y: f.y - 40, w: 20, h: 40, life: 0.36, dmg: 4, owner: f, kind: 'pillar', color: '#ff7a2a' });
    }
    if (ch.id === 'phantom-bard') {
      const notes = state.projectiles.some((p) => p.owner === f && Math.abs(p.x - f.x) < 90);
      if (notes) f.hp = Math.min(f.maxHp, f.hp + 3);
    }
    if (ch.id === 'void-walker') {
      const rift = state.zones.some((z) => z.owner === f && z.kind === 'well' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
      if (rift) {
        for (const o of state.fighters) {
          if (o !== f && o.alive && Math.abs(o.x - f.x) < 80) o.vx += Math.sign(f.x - o.x) * 140;
        }
      }
    }
    if (ch.id === 'crown-sovereign') {
      const nearBanner = state.zones.some((z) => z.owner === f && z.kind === 'banner' && Math.abs((z.x + z.w / 2) - f.x) < 110);
      if (nearBanner) {
        for (const o of state.fighters) {
          if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 80) o.stun = Math.max(o.stun, 0.16);
        }
      }
    }
    if (ch.id === 'tide-mage' && (f.bubble || 0) > 0) {
      addZone(state, { x: f.x - 22, y: f.y - 16, w: 44, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'bolt', color: '#7ae0ff' });
    }
    if (ch.id === 'solar-cleric' && (f.buff || 0) > 0) {
      addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 12, life: 0.7, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
    }
    if (ch.id === 'gear-tinker') {
      const nearTurret = state.turrets.some((t) => t.owner === f && Math.abs(t.x - f.x) < 90);
      if (nearTurret) {
        addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
        addProj(state, { x: f.x + f.facing * 12, y: f.y - 24, vx: f.facing * 260, vy: -20, owner: f, dmg: 3, color: '#ffcc66', life: 0.4, w: 6, h: 6, bounce: 1 });
      }
    }
    if (ch.id === 'magma-brute') {
      const onMagma = state.zones.some((z) => z.owner === f && z.kind === 'magma' && f.x > z.x && f.x < z.x + z.w && Math.abs(f.y - (z.y + z.h)) < 22);
      if (onMagma) addZone(state, { x: f.x - 18, y: f.y - 10, w: 36, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    }
    if (ch.id === 'crown-sovereign') {
      const nearBanner = state.zones.some((z) => z.owner === f && z.kind === 'banner' && Math.abs((z.x + z.w / 2) - f.x) < 110);
      if (nearBanner) addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 16, life: 0.22, dmg: 4, owner: f, kind: 'slam', color: '#ffe27a' });
    }
    if (ch.id === 'bloom-alchemist') {
      const mist = state.zones.some((z) => z.owner === f && z.kind === 'pollen' && Math.abs(f.x - (z.x + z.w / 2)) < 80);
      if (mist) {
        addProj(state, { x: f.x, y: f.y - 28, vx: -f.facing * 120, vy: -140, owner: f, dmg: 3, color: '#ffb0d0', grav: 600, life: 0.55, kind: 'flask' });
        addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dffb0' });
      }
    }
    if (ch.id === 'venom-assassin') {
      const poisoned = state.fighters.some((o) => o !== f && o.alive && (o.poison || 0) > 0 && Math.abs(o.x - f.x) < 90);
      if (poisoned) addZone(state, { x: f.x - 20, y: f.y - 24, w: 40, h: 20, life: 0.7, dmg: 3, owner: f, kind: 'pollen', color: '#9dff6a' });
    }
    if (!f.onGround) {
      if (ch.id === 'horned-knight') {
        addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
        addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
        for (const o of state.fighters) {
          if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
            o.stun = Math.max(o.stun, 0.12);
            o.vx += Math.sign(o.x - f.x || 1) * 120;
          }
        }
      }
      if (ch.id === 'ember-paladin' && (f.shield || 0) > 0) {
        addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
        addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
      }
      if (ch.id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
        addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
        addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
      }
      if (ch.id === 'storm-archer' && (f.stormBuff || 0) > 0) {
        addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
        addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
      }
      if (ch.id === 'shadow-rogue' && (f.stealth || 0) > 0) {
        addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
      }
      if (ch.id === 'grove-druid') {
        addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
      }
      if (ch.id === 'iron-golem') {
        addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
      }
      if (ch.id === 'sky-monk') {
        addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
      }
      if (ch.id === 'tide-mage') {
        addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
      }
      if (ch.id === 'bone-reaper') {
        addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
      }
      if (ch.id === 'crystal-guard') {
        addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
      }
      if (ch.id === 'venom-assassin') {
        addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
      }
      if (ch.id === 'solar-cleric') {
        addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
      }
      if (ch.id === 'gear-tinker') {
        addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
      }
      if (ch.id === 'wind-dancer') {
        addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
      }
      if (ch.id === 'magma-brute') {
        addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
      }
      if (ch.id === 'phantom-bard') {
        addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
      }
      if (ch.id === 'void-walker') {
        addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
      }
      if (ch.id === 'bloom-alchemist') {
        addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
      }
      if (ch.id === 'crown-sovereign') {
        addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
      }
    }
    if ((f.dashJumpLandT || 0) > 0 && f.onGround) {
      applyDashJumpLandDash(state, f);
      f.dashJumpLandT = 0;
    }
    if ((f.dashJumpLandDropLandT || 0) > 0 && f.onGround) {
      applyDashJumpLandDropLandDash(state, f);
      f.dashJumpLandDropLandT = 0;
    }
    if ((f.dashJumpLandDropLandDropLandT || 0) > 0 && f.onGround) {
      applyDashJumpLandDropLandDropLandDash(state, f);
      f.dashJumpLandDropLandDropLandT = 0;
    }
    if ((f.dashJumpLandDropLandDropLandDropLandT || 0) > 0 && f.onGround) {
      applyDashJumpLandDropLandDropLandDropLandDash(state, f);
      f.dashJumpLandDropLandDropLandDropLandT = 0;
    }
  }
  if (input.atk) useAttack(state, f);
  if (input.skill) useSkill(state, f);
  if (input.ult) useUlt(state, f);
}


function applyJumpApex(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
        o.stun = Math.max(o.stun, 0.12);
        o.vx += Math.sign(o.x - f.x || 1) * 120;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
  if (id === 'void-walker') addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyFastFall(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
        o.stun = Math.max(o.stun, 0.12);
        o.vx += Math.sign(o.x - f.x || 1) * 120;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
  if (id === 'void-walker') addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDropThrough(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
        o.stun = Math.max(o.stun, 0.12);
        o.vx += Math.sign(o.x - f.x || 1) * 120;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
  if (id === 'void-walker') addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDropThroughLand(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
        o.stun = Math.max(o.stun, 0.12);
        o.vx += Math.sign(o.x - f.x || 1) * 120;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
  if (id === 'void-walker') addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyWallSlide(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
        o.stun = Math.max(o.stun, 0.12);
        o.vx += Math.sign(o.x - f.x || 1) * 120;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
  if (id === 'void-walker') addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyLedgeGrab(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
        o.stun = Math.max(o.stun, 0.12);
        o.vx += Math.sign(o.x - f.x || 1) * 120;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
  if (id === 'void-walker') addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyLedgeClimb(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
        o.stun = Math.max(o.stun, 0.12);
        o.vx += Math.sign(o.x - f.x || 1) * 120;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
  if (id === 'void-walker') addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyLedgeAttack(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
        o.stun = Math.max(o.stun, 0.12);
        o.vx += Math.sign(o.x - f.x || 1) * 120;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
  if (id === 'void-walker') addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyLedgeDash(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
        o.stun = Math.max(o.stun, 0.12);
        o.vx += Math.sign(o.x - f.x || 1) * 120;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
  if (id === 'void-walker') addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}


function applyLedgeSkill(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
        o.stun = Math.max(o.stun, 0.12);
        o.vx += Math.sign(o.x - f.x || 1) * 120;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
  if (id === 'void-walker') addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyLedgeDrop(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
        o.stun = Math.max(o.stun, 0.12);
        o.vx += Math.sign(o.x - f.x || 1) * 120;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
  if (id === 'void-walker') addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyLedgeJumpAway(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
        o.stun = Math.max(o.stun, 0.12);
        o.vx += Math.sign(o.x - f.x || 1) * 120;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
  if (id === 'void-walker') addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyLedgeUlt(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
        o.stun = Math.max(o.stun, 0.12);
        o.vx += Math.sign(o.x - f.x || 1) * 120;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
  if (id === 'void-walker') addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyWallSlideJump(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
        o.stun = Math.max(o.stun, 0.12);
        o.vx += Math.sign(o.x - f.x || 1) * 120;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
  if (id === 'void-walker') addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashJump(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
        o.stun = Math.max(o.stun, 0.12);
        o.vx += Math.sign(o.x - f.x || 1) * 120;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
  if (id === 'void-walker') addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashJumpLand(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.2, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x - 40, y: f.y - 32, w: 80, h: 32, life: 0.22, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 70) {
        o.stun = Math.max(o.stun, 0.14);
        o.vx += Math.sign(o.x - f.x || 1) * 140;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 22, y: f.y - 10, w: 44, h: 10, life: 1.0, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 90, vy: 70, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.42, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.3, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 170, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.42, w: 6, h: 6, kind: 'ice' });
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 320, owner: f, dmg: 5, color: '#ffe56a', life: 0.68, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 18, y: f.y - 8, w: 36, h: 14, life: 0.22, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.2, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 22, y: f.y - 16, w: 44, h: 16, life: 0.42, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 30, y: f.y - 12, w: 60, h: 12, life: 0.22, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 22, y: f.y - 12, w: 44, h: 12, life: 0.75, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 24, y: f.y - 28, w: 48, h: 24, life: 0.26, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 190, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.38, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 20, y: f.y - 14, w: 40, h: 14, life: 0.85, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 18, y: f.y - 12, w: 36, h: 12, life: 0.85, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 18, y: f.y - 10, w: 36, h: 10, life: 0.22, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 26, y: f.y - 18, w: 52, h: 16, life: 0.24, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 22, y: f.y - 10, w: 44, h: 10, life: 0.85, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 190, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.52 });
  if (id === 'void-walker') addZone(state, { x: f.x - 18, y: f.y - 32, w: 36, h: 26, life: 0.28, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 150, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.52, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 26, y: f.y - 16, w: 52, h: 14, life: 0.22, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashAttack(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    melee(state, f, 58, 8, 240, (o) => { o.hornMark = Math.max(o.hornMark || 0, 1.6); });
    addZone(state, { x: f.x + f.facing * 18 - 8, y: f.y - 32, w: 16, h: 32, life: 2.1, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.facing > 0 ? f.x + 10 : f.x - 62, y: f.y - 36, w: 52, h: 24, life: 0.2, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    addProj(state, { x: f.x + f.facing * 16, y: f.y - 36, vx: f.facing * 380, vy: -30, owner: f, dmg: 7, color: '#d9e4f5', life: 0.7, w: 14, h: 16, kind: 'shield', bounce: 1 });
    addProj(state, { x: f.x + f.facing * 10, y: f.y - 32, vx: -f.facing * 220, vy: -10, owner: f, dmg: 5, color: '#f2c43a', life: 0.45, w: 12, h: 14, kind: 'shield' });
  }
  if (id === 'ember-paladin') {
    addZone(state, { x: f.x - 28, y: f.y - 10, w: 56, h: 10, life: 1.0, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 48, w: 20, h: 48, life: 0.4, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 120, vy: 50, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.42, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer') {
    melee(state, f, 78, 7, 180, (o) => { o.slow = Math.max(o.slow, 0.7); });
    addZone(state, { x: f.facing > 0 ? f.x + 18 : f.x - 78, y: f.y - 34, w: 60, h: 10, life: 0.18, dmg: 4, owner: f, kind: 'slash', color: '#d7f6ff' });
    addProj(state, { x: f.x + f.facing * 20, y: f.y - 18, vx: f.facing * 220, vy: -30, owner: f, dmg: 3, color: '#ffffff', life: 0.4, w: 6, h: 6, kind: 'ice' });
  }
  if (id === 'storm-archer') {
    addProj(state, { x: f.x + f.facing * 16, y: f.y - 30, vx: f.facing * 740, vy: -8, owner: f, dmg: 10, color: '#ffffff', life: 1.0, kind: 'arrow', w: 16, h: 4, pierce: 2, charged: 1 });
    addZone(state, { x: f.facing > 0 ? f.x + 16 : f.x - 48, y: f.y - 38, w: 32, h: 14, life: 0.18, dmg: 3, owner: f, kind: 'bolt', color: '#ffe56a' });
  }
  if (id === 'shadow-rogue') {
    melee(state, f, 46, 7, 160, (o) => { o.bleed = Math.max(o.bleed || 0, 1.6); });
    addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.15, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 26, y: f.y - 18, w: 52, h: 18, life: 0.42, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') {
    melee(state, f, 50, 6, 260);
    addZone(state, { x: f.x - 34, y: f.y - 14, w: 68, h: 14, life: 0.22, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  }
  if (id === 'sky-monk') addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 64, y: f.y - 28, w: 56, h: 16, life: 0.22, dmg: 4, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addProj(state, { x: f.x + f.facing * 16, y: f.y - 26, vx: f.facing * 460, owner: f, dmg: 8, color: '#7ae0ff', w: 14, h: 14 });
  if (id === 'bone-reaper') addZone(state, { x: f.facing > 0 ? f.x + 6 : f.x - 58, y: f.y - 36, w: 52, h: 24, life: 0.24, dmg: 4, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 240, vy: -30, owner: f, dmg: 4, color: '#9af0ff', life: 0.42, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 22, y: f.y - 14, w: 44, h: 14, life: 0.9, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 18, life: 0.24, dmg: 3, owner: f, kind: 'beam', color: '#ffe98a' });
  if (id === 'gear-tinker') addProj(state, { x: f.x + f.facing * 12, y: f.y - 24, vx: f.facing * 280, vy: -40, owner: f, dmg: 4, color: '#ffcc66', life: 0.45, w: 8, h: 8, bounce: 1 });
  if (id === 'wind-dancer') addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 60, y: f.y - 28, w: 52, h: 14, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 24, y: f.y - 10, w: 48, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 280, vy: -60, owner: f, dmg: 4, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.55 });
  if (id === 'void-walker') addZone(state, { x: f.x - 18, y: f.y - 32, w: 36, h: 26, life: 0.28, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 180, vy: -140, owner: f, dmg: 4, color: '#9dffb0', grav: 600, life: 0.55, kind: 'flask' });
  if (id === 'crown-sovereign') {
    melee(state, f, 54, 6, 220);
    addZone(state, { x: f.x - 28, y: f.y - 16, w: 56, h: 14, life: 0.22, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
  }
}

function applyDashJumpAttack(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.3, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x - 42, y: f.y - 34, w: 84, h: 34, life: 0.24, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 74) {
        o.stun = Math.max(o.stun, 0.14);
        o.vx += Math.sign(o.x - f.x || 1) * 150;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 24, y: f.y - 10, w: 48, h: 10, life: 1.05, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 100, vy: 70, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.44, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 18 - 6, y: f.y - 28, w: 12, h: 28, life: 1.35, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.44, w: 6, h: 6, kind: 'ice' });
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 330, owner: f, dmg: 5, color: '#ffe56a', life: 0.7, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 20, y: f.y - 8, w: 40, h: 14, life: 0.24, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.25, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 16, life: 0.44, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 32, y: f.y - 12, w: 64, h: 12, life: 0.24, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 26, y: f.y - 18, w: 52, h: 16, life: 0.24, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 24, y: f.y - 12, w: 48, h: 12, life: 0.8, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 26, y: f.y - 28, w: 52, h: 24, life: 0.28, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 200, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.4, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 22, y: f.y - 14, w: 44, h: 14, life: 0.9, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.9, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.24, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 16, life: 0.26, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 24, y: f.y - 10, w: 48, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 200, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.54 });
  if (id === 'void-walker') addZone(state, { x: f.x - 20, y: f.y - 32, w: 40, h: 26, life: 0.3, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 160, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.54, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 28, y: f.y - 16, w: 56, h: 14, life: 0.24, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashJumpSkill(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.4, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x - 44, y: f.y - 36, w: 88, h: 36, life: 0.26, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 78) {
        o.stun = Math.max(o.stun, 0.16);
        o.vx += Math.sign(o.x - f.x || 1) * 160;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 26, y: f.y - 10, w: 52, h: 10, life: 1.1, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 110, vy: 70, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.46, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 20 - 6, y: f.y - 28, w: 12, h: 28, life: 1.4, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 190, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.46, w: 6, h: 6, kind: 'ice' });
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 340, owner: f, dmg: 5, color: '#ffe56a', life: 0.72, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 22, y: f.y - 8, w: 44, h: 14, life: 0.26, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 20, y: f.y - 44, w: 40, h: 40, life: 1.3, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 26, y: f.y - 16, w: 52, h: 16, life: 0.46, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 34, y: f.y - 12, w: 68, h: 12, life: 0.26, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 16, life: 0.26, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 26, y: f.y - 12, w: 52, h: 12, life: 0.85, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 28, y: f.y - 28, w: 56, h: 24, life: 0.3, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 210, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.42, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 24, y: f.y - 14, w: 48, h: 14, life: 0.95, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 22, y: f.y - 12, w: 44, h: 12, life: 0.95, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 22, y: f.y - 10, w: 44, h: 10, life: 0.26, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 30, y: f.y - 18, w: 60, h: 16, life: 0.28, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 26, y: f.y - 10, w: 52, h: 10, life: 0.95, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 210, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.56 });
  if (id === 'void-walker') addZone(state, { x: f.x - 22, y: f.y - 32, w: 44, h: 26, life: 0.32, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 170, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.56, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 30, y: f.y - 16, w: 60, h: 14, life: 0.26, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashJumpUlt(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 32, w: 20, h: 32, life: 2.5, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 22 - 8, y: f.y - 28, w: 16, h: 28, life: 2.2, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 48, y: f.y - 38, w: 96, h: 38, life: 0.28, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 84) {
        o.stun = Math.max(o.stun, 0.18);
        o.vx += Math.sign(o.x - f.x || 1) * 170;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 28, y: f.y - 10, w: 56, h: 10, life: 1.15, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 44, w: 20, h: 44, life: 0.42, dmg: 5, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 120, vy: 70, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.48, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 22 - 6, y: f.y - 30, w: 12, h: 30, life: 1.45, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 28, y: f.y - 16, w: 56, h: 16, life: 0.4, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 200, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.48, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 70) o.slow = Math.max(o.slow, 0.45);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 350, owner: f, dmg: 5, color: '#ffe56a', life: 0.74, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 60, vy: 330, owner: f, dmg: 4, color: '#ffffff', life: 0.7, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 24, y: f.y - 8, w: 48, h: 14, life: 0.28, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 22, y: f.y - 46, w: 44, h: 42, life: 1.35, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 18 - 16, y: f.y - 40, w: 32, h: 36, life: 1.15, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 28, y: f.y - 16, w: 56, h: 16, life: 0.48, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 36, y: f.y - 12, w: 72, h: 12, life: 0.28, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 30, y: f.y - 18, w: 60, h: 16, life: 0.28, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.9, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 30, y: f.y - 28, w: 60, h: 24, life: 0.32, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 220, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.44, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 26, y: f.y - 14, w: 52, h: 14, life: 1.0, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 24, y: f.y - 12, w: 48, h: 12, life: 1.0, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 24, y: f.y - 10, w: 48, h: 10, life: 0.28, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 32, y: f.y - 18, w: 64, h: 16, life: 0.3, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 28, y: f.y - 10, w: 56, h: 10, life: 1.0, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 220, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.58 });
  if (id === 'void-walker') addZone(state, { x: f.x - 24, y: f.y - 32, w: 48, h: 26, life: 0.34, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 180, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.58, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 32, y: f.y - 16, w: 64, h: 14, life: 0.28, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashJumpLandAttack(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 2.6, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 24 - 8, y: f.y - 30, w: 16, h: 30, life: 2.3, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 50, y: f.y - 40, w: 100, h: 40, life: 0.3, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 88) {
        o.stun = Math.max(o.stun, 0.2);
        o.vx += Math.sign(o.x - f.x || 1) * 180;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 30, y: f.y - 10, w: 60, h: 10, life: 1.2, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 46, w: 20, h: 46, life: 0.44, dmg: 5, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 130, vy: 70, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.5, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 24 - 6, y: f.y - 32, w: 12, h: 32, life: 1.5, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 30, y: f.y - 16, w: 60, h: 16, life: 0.42, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 210, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.5, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 74) o.slow = Math.max(o.slow, 0.5);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 360, owner: f, dmg: 5, color: '#ffe56a', life: 0.76, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 70, vy: 340, owner: f, dmg: 4, color: '#ffffff', life: 0.72, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 26, y: f.y - 8, w: 52, h: 14, life: 0.3, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 24, y: f.y - 48, w: 48, h: 44, life: 1.4, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 20 - 16, y: f.y - 42, w: 32, h: 38, life: 1.2, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 30, y: f.y - 16, w: 60, h: 16, life: 0.5, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 38, y: f.y - 12, w: 76, h: 12, life: 0.3, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 32, y: f.y - 18, w: 64, h: 16, life: 0.3, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 30, y: f.y - 12, w: 60, h: 12, life: 0.95, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 32, y: f.y - 28, w: 64, h: 24, life: 0.34, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 230, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.46, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 28, y: f.y - 14, w: 56, h: 14, life: 1.05, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 26, y: f.y - 12, w: 52, h: 12, life: 1.05, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 26, y: f.y - 10, w: 52, h: 10, life: 0.3, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 34, y: f.y - 18, w: 68, h: 16, life: 0.32, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 30, y: f.y - 10, w: 60, h: 10, life: 1.05, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 230, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.6 });
  if (id === 'void-walker') addZone(state, { x: f.x - 26, y: f.y - 32, w: 52, h: 26, life: 0.36, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 190, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.6, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 34, y: f.y - 16, w: 68, h: 14, life: 0.3, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}


function applyDashJumpLandSkill(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 2.7, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 26 - 8, y: f.y - 30, w: 16, h: 30, life: 2.4, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 52, y: f.y - 42, w: 104, h: 42, life: 0.32, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 92) {
        o.stun = Math.max(o.stun, 0.22);
        o.vx += Math.sign(o.x - f.x || 1) * 190;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 32, y: f.y - 10, w: 64, h: 10, life: 1.25, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 48, w: 20, h: 48, life: 0.46, dmg: 5, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 140, vy: 70, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.52, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 26 - 6, y: f.y - 32, w: 12, h: 32, life: 1.55, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 32, y: f.y - 16, w: 64, h: 16, life: 0.44, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 220, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.52, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 78) o.slow = Math.max(o.slow, 0.52);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 370, owner: f, dmg: 5, color: '#ffe56a', life: 0.78, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 70, vy: 350, owner: f, dmg: 4, color: '#ffffff', life: 0.74, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 28, y: f.y - 8, w: 56, h: 14, life: 0.32, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 26, y: f.y - 50, w: 52, h: 46, life: 1.45, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 22 - 16, y: f.y - 44, w: 32, h: 40, life: 1.25, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 32, y: f.y - 16, w: 64, h: 16, life: 0.52, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 40, y: f.y - 12, w: 80, h: 12, life: 0.32, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 34, y: f.y - 18, w: 68, h: 16, life: 0.32, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 32, y: f.y - 12, w: 64, h: 12, life: 1.0, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 34, y: f.y - 28, w: 68, h: 24, life: 0.36, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 240, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.48, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 30, y: f.y - 14, w: 60, h: 14, life: 1.1, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 1.1, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 28, y: f.y - 10, w: 56, h: 10, life: 0.32, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 36, y: f.y - 18, w: 72, h: 16, life: 0.34, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 32, y: f.y - 10, w: 64, h: 10, life: 1.1, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 240, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.62 });
  if (id === 'void-walker') addZone(state, { x: f.x - 28, y: f.y - 32, w: 56, h: 26, life: 0.38, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 200, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.62, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 36, y: f.y - 16, w: 72, h: 14, life: 0.32, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashJumpLandUlt(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 12, y: f.y - 36, w: 24, h: 36, life: 2.8, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 28 - 8, y: f.y - 32, w: 16, h: 32, life: 2.5, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 54, y: f.y - 44, w: 108, h: 44, life: 0.34, dmg: 6, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 96) {
        o.stun = Math.max(o.stun, 0.24);
        o.vx += Math.sign(o.x - f.x || 1) * 200;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 34, y: f.y - 10, w: 68, h: 10, life: 1.3, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 12, y: f.y - 50, w: 24, h: 50, life: 0.48, dmg: 5, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 150, vy: 70, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.54, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 28 - 6, y: f.y - 34, w: 12, h: 34, life: 1.6, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 34, y: f.y - 16, w: 68, h: 16, life: 0.46, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 230, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.54, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 82) o.slow = Math.max(o.slow, 0.55);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 380, owner: f, dmg: 5, color: '#ffe56a', life: 0.8, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 70, vy: 360, owner: f, dmg: 4, color: '#ffffff', life: 0.76, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 30, y: f.y - 8, w: 60, h: 14, life: 0.34, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 28, y: f.y - 52, w: 56, h: 48, life: 1.5, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 24 - 16, y: f.y - 46, w: 32, h: 42, life: 1.3, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 34, y: f.y - 16, w: 68, h: 16, life: 0.54, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 42, y: f.y - 12, w: 84, h: 12, life: 0.34, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 36, y: f.y - 18, w: 72, h: 16, life: 0.34, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 34, y: f.y - 12, w: 68, h: 12, life: 1.05, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 24, life: 0.38, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 250, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.5, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 32, y: f.y - 14, w: 64, h: 14, life: 1.15, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 30, y: f.y - 12, w: 60, h: 12, life: 1.15, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 30, y: f.y - 10, w: 60, h: 10, life: 0.34, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 38, y: f.y - 18, w: 76, h: 16, life: 0.36, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 34, y: f.y - 10, w: 68, h: 10, life: 1.15, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 250, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.64 });
  if (id === 'void-walker') addZone(state, { x: f.x - 30, y: f.y - 32, w: 60, h: 26, life: 0.4, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 210, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.64, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 38, y: f.y - 16, w: 76, h: 14, life: 0.34, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}


function applyDashJumpLandDash(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 2.6, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 36 - 8, y: f.y - 30, w: 16, h: 30, life: 2.3, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 48, y: f.y - 40, w: 96, h: 40, life: 0.3, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 90) {
        o.stun = Math.max(o.stun, 0.2);
        o.vx += Math.sign(o.x - f.x || 1) * 180;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 30, y: f.y - 10, w: 60, h: 10, life: 1.2, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 46, w: 20, h: 46, life: 0.42, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 140, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.5, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 24 - 6, y: f.y - 32, w: 12, h: 32, life: 1.5, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 30, y: f.y - 16, w: 60, h: 16, life: 0.42, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 220, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.5, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 78) o.slow = Math.max(o.slow, 0.5);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 6, y: f.y - 16, vx: f.facing * 20, vy: 360, owner: f, dmg: 5, color: '#ffe56a', life: 0.76, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 6, y: f.y - 16, vx: f.facing * 60, vy: 340, owner: f, dmg: 4, color: '#ffffff', life: 0.72, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 26, y: f.y - 8, w: 52, h: 14, life: 0.3, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 24, y: f.y - 48, w: 48, h: 44, life: 1.4, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 22 - 14, y: f.y - 42, w: 28, h: 38, life: 1.2, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 30, y: f.y - 16, w: 60, h: 16, life: 0.5, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 38, y: f.y - 12, w: 76, h: 12, life: 0.3, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 32, y: f.y - 18, w: 64, h: 16, life: 0.3, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 30, y: f.y - 12, w: 60, h: 12, life: 1.0, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 32, y: f.y - 28, w: 64, h: 24, life: 0.34, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 240, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.46, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 28, y: f.y - 14, w: 56, h: 14, life: 1.1, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 26, y: f.y - 12, w: 52, h: 12, life: 1.1, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 26, y: f.y - 10, w: 52, h: 10, life: 0.3, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 34, y: f.y - 18, w: 68, h: 16, life: 0.32, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 30, y: f.y - 10, w: 60, h: 10, life: 1.1, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 240, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.6 });
  if (id === 'void-walker') addZone(state, { x: f.x - 26, y: f.y - 32, w: 52, h: 26, life: 0.36, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 200, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.6, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 34, y: f.y - 16, w: 68, h: 14, life: 0.3, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashJumpLandJump(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 2.6, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 28 - 8, y: f.y - 30, w: 16, h: 30, life: 2.3, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 50, y: f.y - 42, w: 100, h: 42, life: 0.3, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 90) {
        o.stun = Math.max(o.stun, 0.2);
        o.vx += Math.sign(o.x - f.x || 1) * 180;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 30, y: f.y - 10, w: 60, h: 10, life: 1.2, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 46, w: 20, h: 46, life: 0.42, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 140, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.5, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 24 - 6, y: f.y - 32, w: 12, h: 32, life: 1.5, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 30, y: f.y - 16, w: 60, h: 16, life: 0.42, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 220, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.5, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 78) o.slow = Math.max(o.slow, 0.5);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 6, y: f.y - 16, vx: f.facing * 20, vy: 360, owner: f, dmg: 5, color: '#ffe56a', life: 0.76, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 6, y: f.y - 16, vx: f.facing * 60, vy: 340, owner: f, dmg: 4, color: '#ffffff', life: 0.72, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 26, y: f.y - 8, w: 52, h: 14, life: 0.3, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 24, y: f.y - 48, w: 48, h: 44, life: 1.4, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 22 - 14, y: f.y - 42, w: 28, h: 38, life: 1.2, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 30, y: f.y - 16, w: 60, h: 16, life: 0.5, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 38, y: f.y - 12, w: 76, h: 12, life: 0.3, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 32, y: f.y - 18, w: 64, h: 16, life: 0.3, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 30, y: f.y - 12, w: 60, h: 12, life: 1.0, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 32, y: f.y - 28, w: 64, h: 24, life: 0.34, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 240, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.46, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 28, y: f.y - 14, w: 56, h: 14, life: 1.1, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 26, y: f.y - 12, w: 52, h: 12, life: 1.1, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 26, y: f.y - 10, w: 52, h: 10, life: 0.3, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 34, y: f.y - 18, w: 68, h: 16, life: 0.32, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 30, y: f.y - 10, w: 60, h: 10, life: 1.1, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 240, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.6 });
  if (id === 'void-walker') addZone(state, { x: f.x - 26, y: f.y - 32, w: 52, h: 26, life: 0.36, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 200, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.6, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 34, y: f.y - 16, w: 68, h: 14, life: 0.3, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashJumpLandDrop(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 2.6, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 28 - 8, y: f.y - 30, w: 16, h: 30, life: 2.3, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 50, y: f.y - 42, w: 100, h: 42, life: 0.3, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 90) {
        o.stun = Math.max(o.stun, 0.2);
        o.vx += Math.sign(o.x - f.x || 1) * 180;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 30, y: f.y - 10, w: 60, h: 10, life: 1.2, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 46, w: 20, h: 46, life: 0.42, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 140, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.5, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 24 - 6, y: f.y - 32, w: 12, h: 32, life: 1.5, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 30, y: f.y - 16, w: 60, h: 16, life: 0.42, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 220, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.5, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 78) o.slow = Math.max(o.slow, 0.5);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 6, y: f.y - 16, vx: f.facing * 20, vy: 360, owner: f, dmg: 5, color: '#ffe56a', life: 0.76, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 6, y: f.y - 16, vx: f.facing * 60, vy: 340, owner: f, dmg: 4, color: '#ffffff', life: 0.72, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 26, y: f.y - 8, w: 52, h: 14, life: 0.3, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 24, y: f.y - 48, w: 48, h: 44, life: 1.4, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 22 - 14, y: f.y - 42, w: 28, h: 38, life: 1.2, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 30, y: f.y - 16, w: 60, h: 16, life: 0.5, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 38, y: f.y - 12, w: 76, h: 12, life: 0.3, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 32, y: f.y - 18, w: 64, h: 16, life: 0.3, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 30, y: f.y - 12, w: 60, h: 12, life: 1.0, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 32, y: f.y - 28, w: 64, h: 24, life: 0.34, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 240, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.46, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 28, y: f.y - 14, w: 56, h: 14, life: 1.1, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 26, y: f.y - 12, w: 52, h: 12, life: 1.1, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 26, y: f.y - 10, w: 52, h: 10, life: 0.3, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 34, y: f.y - 18, w: 68, h: 16, life: 0.32, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 30, y: f.y - 10, w: 60, h: 10, life: 1.1, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 240, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.6 });
  if (id === 'void-walker') addZone(state, { x: f.x - 26, y: f.y - 32, w: 52, h: 26, life: 0.36, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 200, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.6, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 34, y: f.y - 16, w: 68, h: 14, life: 0.3, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashJumpLandDropLand(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 2.6, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 32 - 8, y: f.y - 30, w: 16, h: 30, life: 2.3, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 52, y: f.y - 42, w: 104, h: 42, life: 0.3, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 92) {
        o.stun = Math.max(o.stun, 0.2);
        o.vx += Math.sign(o.x - f.x || 1) * 180;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 32, y: f.y - 10, w: 64, h: 10, life: 1.2, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 46, w: 20, h: 46, life: 0.42, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 140, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.5, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 24 - 6, y: f.y - 32, w: 12, h: 32, life: 1.5, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 32, y: f.y - 16, w: 64, h: 16, life: 0.42, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 220, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.5, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 80) o.slow = Math.max(o.slow, 0.5);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 6, y: f.y - 16, vx: f.facing * 20, vy: 360, owner: f, dmg: 5, color: '#ffe56a', life: 0.76, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 6, y: f.y - 16, vx: f.facing * 60, vy: 340, owner: f, dmg: 4, color: '#ffffff', life: 0.72, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 28, y: f.y - 8, w: 56, h: 14, life: 0.3, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 24, y: f.y - 48, w: 48, h: 44, life: 1.4, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 22 - 14, y: f.y - 42, w: 28, h: 38, life: 1.2, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 32, y: f.y - 16, w: 64, h: 16, life: 0.5, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 40, y: f.y - 12, w: 80, h: 12, life: 0.3, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 34, y: f.y - 18, w: 68, h: 16, life: 0.3, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 32, y: f.y - 12, w: 64, h: 12, life: 1.0, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 34, y: f.y - 28, w: 68, h: 24, life: 0.34, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 240, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.46, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 30, y: f.y - 14, w: 60, h: 14, life: 1.1, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 1.1, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 28, y: f.y - 10, w: 56, h: 10, life: 0.3, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 36, y: f.y - 18, w: 72, h: 16, life: 0.32, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 32, y: f.y - 10, w: 64, h: 10, life: 1.1, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 240, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.6 });
  if (id === 'void-walker') addZone(state, { x: f.x - 28, y: f.y - 32, w: 56, h: 26, life: 0.36, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 200, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.6, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 36, y: f.y - 16, w: 72, h: 14, life: 0.3, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}


function applyDashJumpLandDropLandAttack(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 2.6, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 34 - 8, y: f.y - 30, w: 16, h: 30, life: 2.3, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 54, y: f.y - 42, w: 108, h: 42, life: 0.3, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 94) {
        o.stun = Math.max(o.stun, 0.2);
        o.vx += Math.sign(o.x - f.x || 1) * 180;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 34, y: f.y - 10, w: 68, h: 10, life: 1.2, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 46, w: 20, h: 46, life: 0.42, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 150, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.5, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 26 - 6, y: f.y - 32, w: 12, h: 32, life: 1.5, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 34, y: f.y - 16, w: 68, h: 16, life: 0.42, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 230, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.5, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 82) o.slow = Math.max(o.slow, 0.5);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 6, y: f.y - 16, vx: f.facing * 20, vy: 370, owner: f, dmg: 5, color: '#ffe56a', life: 0.76, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 6, y: f.y - 16, vx: f.facing * 70, vy: 350, owner: f, dmg: 4, color: '#ffffff', life: 0.72, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 30, y: f.y - 8, w: 60, h: 14, life: 0.3, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 26, y: f.y - 50, w: 52, h: 46, life: 1.4, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 24 - 14, y: f.y - 44, w: 30, h: 40, life: 1.2, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 34, y: f.y - 16, w: 68, h: 16, life: 0.5, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 42, y: f.y - 12, w: 84, h: 12, life: 0.3, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 36, y: f.y - 18, w: 72, h: 16, life: 0.3, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 34, y: f.y - 12, w: 68, h: 12, life: 1.0, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 24, life: 0.34, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 250, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.46, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 32, y: f.y - 14, w: 64, h: 14, life: 1.1, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 30, y: f.y - 12, w: 60, h: 12, life: 1.1, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 30, y: f.y - 10, w: 60, h: 10, life: 0.3, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 38, y: f.y - 18, w: 76, h: 16, life: 0.32, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 34, y: f.y - 10, w: 68, h: 10, life: 1.1, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 250, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.6 });
  if (id === 'void-walker') addZone(state, { x: f.x - 30, y: f.y - 32, w: 60, h: 26, life: 0.36, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 210, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.6, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 38, y: f.y - 16, w: 76, h: 14, life: 0.3, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashJumpLandDropLandSkill(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 2.7, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 36 - 8, y: f.y - 30, w: 16, h: 30, life: 2.4, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 56, y: f.y - 42, w: 112, h: 42, life: 0.32, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 96) {
        o.stun = Math.max(o.stun, 0.22);
        o.vx += Math.sign(o.x - f.x || 1) * 190;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 36, y: f.y - 10, w: 72, h: 10, life: 1.25, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 48, w: 20, h: 48, life: 0.46, dmg: 5, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 160, vy: 70, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.52, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 28 - 6, y: f.y - 32, w: 12, h: 32, life: 1.55, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 36, y: f.y - 16, w: 72, h: 16, life: 0.44, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 240, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.52, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 84) o.slow = Math.max(o.slow, 0.52);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 380, owner: f, dmg: 5, color: '#ffe56a', life: 0.78, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 80, vy: 360, owner: f, dmg: 4, color: '#ffffff', life: 0.74, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 32, y: f.y - 8, w: 64, h: 14, life: 0.32, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 28, y: f.y - 52, w: 56, h: 48, life: 1.45, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 26 - 14, y: f.y - 46, w: 32, h: 42, life: 1.25, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 36, y: f.y - 16, w: 72, h: 16, life: 0.52, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 44, y: f.y - 12, w: 88, h: 12, life: 0.32, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 38, y: f.y - 18, w: 76, h: 16, life: 0.32, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 36, y: f.y - 12, w: 72, h: 12, life: 1.0, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 38, y: f.y - 28, w: 76, h: 24, life: 0.36, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 260, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.48, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 34, y: f.y - 14, w: 68, h: 14, life: 1.1, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 32, y: f.y - 12, w: 64, h: 12, life: 1.1, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 32, y: f.y - 10, w: 64, h: 10, life: 0.32, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 40, y: f.y - 18, w: 80, h: 16, life: 0.34, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 36, y: f.y - 10, w: 72, h: 10, life: 1.1, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 260, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.62 });
  if (id === 'void-walker') addZone(state, { x: f.x - 32, y: f.y - 32, w: 64, h: 26, life: 0.38, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 220, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.62, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 40, y: f.y - 16, w: 80, h: 14, life: 0.32, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashJumpLandDropLandUlt(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 2.8, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 38 - 8, y: f.y - 30, w: 16, h: 30, life: 2.5, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 58, y: f.y - 42, w: 116, h: 42, life: 0.34, dmg: 6, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 98) {
        o.stun = Math.max(o.stun, 0.24);
        o.vx += Math.sign(o.x - f.x || 1) * 200;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 38, y: f.y - 10, w: 76, h: 10, life: 1.3, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 50, w: 20, h: 50, life: 0.48, dmg: 5, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 170, vy: 70, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.54, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 30 - 6, y: f.y - 32, w: 12, h: 32, life: 1.6, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 38, y: f.y - 16, w: 76, h: 16, life: 0.46, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 250, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.54, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 86) o.slow = Math.max(o.slow, 0.54);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 390, owner: f, dmg: 5, color: '#ffe56a', life: 0.8, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 90, vy: 370, owner: f, dmg: 4, color: '#ffffff', life: 0.76, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 34, y: f.y - 8, w: 68, h: 14, life: 0.34, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 30, y: f.y - 54, w: 60, h: 50, life: 1.5, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 28 - 14, y: f.y - 48, w: 34, h: 44, life: 1.3, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 38, y: f.y - 16, w: 76, h: 16, life: 0.54, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 46, y: f.y - 12, w: 92, h: 12, life: 0.34, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 40, y: f.y - 18, w: 80, h: 16, life: 0.34, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 38, y: f.y - 12, w: 76, h: 12, life: 1.0, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 40, y: f.y - 28, w: 80, h: 24, life: 0.38, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 270, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.5, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 36, y: f.y - 14, w: 72, h: 14, life: 1.1, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 34, y: f.y - 12, w: 68, h: 12, life: 1.1, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 34, y: f.y - 10, w: 68, h: 10, life: 0.34, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 42, y: f.y - 18, w: 84, h: 16, life: 0.36, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 38, y: f.y - 10, w: 76, h: 10, life: 1.1, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 270, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.64 });
  if (id === 'void-walker') addZone(state, { x: f.x - 34, y: f.y - 32, w: 68, h: 26, life: 0.4, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 230, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.64, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 42, y: f.y - 16, w: 84, h: 14, life: 0.34, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}



function applyDashJumpLandDropLandJump(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 3.0, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 36 - 8, y: f.y - 30, w: 16, h: 30, life: 2.7, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 56, y: f.y - 42, w: 112, h: 42, life: 0.34, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 96) {
        o.stun = Math.max(o.stun, 0.22);
        o.vx += Math.sign(o.x - f.x || 1) * 190;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 36, y: f.y - 10, w: 72, h: 10, life: 1.3, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 50, w: 20, h: 50, life: 0.46, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 160, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.52, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 28 - 6, y: f.y - 32, w: 12, h: 32, life: 1.55, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 36, y: f.y - 16, w: 72, h: 16, life: 0.46, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 240, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.52, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 84) o.slow = Math.max(o.slow, 0.52);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 380, owner: f, dmg: 5, color: '#ffe56a', life: 0.8, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 80, vy: 360, owner: f, dmg: 4, color: '#ffffff', life: 0.76, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 32, y: f.y - 8, w: 64, h: 14, life: 0.34, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 28, y: f.y - 52, w: 56, h: 48, life: 1.48, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 26 - 14, y: f.y - 46, w: 32, h: 42, life: 1.28, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 36, y: f.y - 16, w: 72, h: 16, life: 0.52, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 44, y: f.y - 12, w: 88, h: 12, life: 0.34, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 38, y: f.y - 18, w: 76, h: 16, life: 0.34, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 36, y: f.y - 12, w: 72, h: 12, life: 1.0, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 38, y: f.y - 28, w: 76, h: 24, life: 0.36, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 260, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.5, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 34, y: f.y - 14, w: 68, h: 14, life: 1.1, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 32, y: f.y - 12, w: 64, h: 12, life: 1.1, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 32, y: f.y - 10, w: 64, h: 10, life: 0.34, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 40, y: f.y - 18, w: 80, h: 16, life: 0.36, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 36, y: f.y - 10, w: 72, h: 10, life: 1.1, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 260, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.62 });
  if (id === 'void-walker') addZone(state, { x: f.x - 32, y: f.y - 32, w: 64, h: 26, life: 0.4, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 220, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.62, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 40, y: f.y - 16, w: 80, h: 14, life: 0.34, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashJumpLandDropLandDrop(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 3.1, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 38 - 8, y: f.y - 30, w: 16, h: 30, life: 2.8, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 58, y: f.y - 42, w: 116, h: 42, life: 0.36, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 98) {
        o.stun = Math.max(o.stun, 0.22);
        o.vx += Math.sign(o.x - f.x || 1) * 196;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 38, y: f.y - 10, w: 76, h: 10, life: 1.35, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 52, w: 20, h: 52, life: 0.48, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 168, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.54, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 30 - 6, y: f.y - 32, w: 12, h: 32, life: 1.6, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 38, y: f.y - 16, w: 76, h: 16, life: 0.48, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 250, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.54, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 86) o.slow = Math.max(o.slow, 0.54);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 390, owner: f, dmg: 5, color: '#ffe56a', life: 0.82, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 84, vy: 370, owner: f, dmg: 4, color: '#ffffff', life: 0.78, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 34, y: f.y - 8, w: 68, h: 14, life: 0.36, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 30, y: f.y - 54, w: 60, h: 50, life: 1.52, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 28 - 14, y: f.y - 48, w: 34, h: 44, life: 1.32, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 38, y: f.y - 16, w: 76, h: 16, life: 0.54, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 46, y: f.y - 12, w: 92, h: 12, life: 0.36, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 40, y: f.y - 18, w: 80, h: 16, life: 0.36, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 38, y: f.y - 12, w: 76, h: 12, life: 1.05, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 40, y: f.y - 28, w: 80, h: 24, life: 0.38, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 270, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.52, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 36, y: f.y - 14, w: 72, h: 14, life: 1.15, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 34, y: f.y - 12, w: 68, h: 12, life: 1.15, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 34, y: f.y - 10, w: 68, h: 10, life: 0.36, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 42, y: f.y - 18, w: 84, h: 16, life: 0.38, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 38, y: f.y - 10, w: 76, h: 10, life: 1.15, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 270, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.64 });
  if (id === 'void-walker') addZone(state, { x: f.x - 34, y: f.y - 32, w: 68, h: 26, life: 0.42, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 230, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.64, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 42, y: f.y - 16, w: 84, h: 14, life: 0.36, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashJumpLandDropLandDropLand(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 3.2, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 40 - 8, y: f.y - 30, w: 16, h: 30, life: 2.9, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 60, y: f.y - 42, w: 120, h: 42, life: 0.38, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 100) {
        o.stun = Math.max(o.stun, 0.22);
        o.vx += Math.sign(o.x - f.x || 1) * 200;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 40, y: f.y - 10, w: 80, h: 10, life: 1.4, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 54, w: 20, h: 54, life: 0.5, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 176, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.56, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 32 - 6, y: f.y - 32, w: 12, h: 32, life: 1.65, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 40, y: f.y - 16, w: 80, h: 16, life: 0.5, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 260, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.56, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 88) o.slow = Math.max(o.slow, 0.56);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 400, owner: f, dmg: 5, color: '#ffe56a', life: 0.84, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 88, vy: 380, owner: f, dmg: 4, color: '#ffffff', life: 0.8, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 36, y: f.y - 8, w: 72, h: 14, life: 0.38, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 32, y: f.y - 56, w: 64, h: 52, life: 1.56, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 30 - 14, y: f.y - 50, w: 36, h: 46, life: 1.36, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 40, y: f.y - 16, w: 80, h: 16, life: 0.56, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 48, y: f.y - 12, w: 96, h: 12, life: 0.38, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 42, y: f.y - 18, w: 84, h: 16, life: 0.38, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 40, y: f.y - 12, w: 80, h: 12, life: 1.1, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 42, y: f.y - 28, w: 84, h: 24, life: 0.4, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 280, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.54, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 38, y: f.y - 14, w: 76, h: 14, life: 1.2, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 36, y: f.y - 12, w: 72, h: 12, life: 1.2, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 36, y: f.y - 10, w: 72, h: 10, life: 0.38, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 44, y: f.y - 18, w: 88, h: 16, life: 0.4, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 40, y: f.y - 10, w: 80, h: 10, life: 1.2, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 280, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.66 });
  if (id === 'void-walker') addZone(state, { x: f.x - 36, y: f.y - 32, w: 72, h: 26, life: 0.44, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 240, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.66, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 44, y: f.y - 16, w: 88, h: 14, life: 0.38, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}


function applyDashJumpLandDropLandDropLandAttack(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 3.3, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 42 - 8, y: f.y - 30, w: 16, h: 30, life: 3.0, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 62, y: f.y - 42, w: 124, h: 42, life: 0.4, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 102) {
        o.stun = Math.max(o.stun, 0.22);
        o.vx += Math.sign(o.x - f.x || 1) * 204;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 42, y: f.y - 10, w: 84, h: 10, life: 1.45, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 56, w: 20, h: 56, life: 0.52, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 184, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.58, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 34 - 6, y: f.y - 32, w: 12, h: 32, life: 1.7, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 42, y: f.y - 16, w: 84, h: 16, life: 0.52, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 270, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.58, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 90) o.slow = Math.max(o.slow, 0.58);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 410, owner: f, dmg: 5, color: '#ffe56a', life: 0.86, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 92, vy: 390, owner: f, dmg: 4, color: '#ffffff', life: 0.82, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 38, y: f.y - 8, w: 76, h: 14, life: 0.4, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 34, y: f.y - 58, w: 68, h: 54, life: 1.6, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 32 - 14, y: f.y - 52, w: 38, h: 48, life: 1.4, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 42, y: f.y - 16, w: 84, h: 16, life: 0.58, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 50, y: f.y - 12, w: 100, h: 12, life: 0.4, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 44, y: f.y - 18, w: 88, h: 16, life: 0.4, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 42, y: f.y - 12, w: 84, h: 12, life: 1.15, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 44, y: f.y - 28, w: 88, h: 24, life: 0.42, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 290, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.56, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 40, y: f.y - 14, w: 80, h: 14, life: 1.25, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 38, y: f.y - 12, w: 76, h: 12, life: 1.25, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 38, y: f.y - 10, w: 76, h: 10, life: 0.4, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 46, y: f.y - 18, w: 92, h: 16, life: 0.42, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 42, y: f.y - 10, w: 84, h: 10, life: 1.25, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 290, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.68 });
  if (id === 'void-walker') addZone(state, { x: f.x - 38, y: f.y - 32, w: 76, h: 26, life: 0.46, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 250, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.68, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 46, y: f.y - 16, w: 92, h: 14, life: 0.4, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashJumpLandDropLandDropLandSkill(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 3.4, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 44 - 8, y: f.y - 30, w: 16, h: 30, life: 3.1, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 64, y: f.y - 42, w: 128, h: 42, life: 0.42, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 104) {
        o.stun = Math.max(o.stun, 0.22);
        o.vx += Math.sign(o.x - f.x || 1) * 208;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 44, y: f.y - 10, w: 88, h: 10, life: 1.5, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 58, w: 20, h: 58, life: 0.54, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 188, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.6, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 36 - 6, y: f.y - 32, w: 12, h: 32, life: 1.75, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 44, y: f.y - 16, w: 88, h: 16, life: 0.54, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 280, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.6, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 92) o.slow = Math.max(o.slow, 0.6);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 420, owner: f, dmg: 5, color: '#ffe56a', life: 0.88, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 96, vy: 400, owner: f, dmg: 4, color: '#ffffff', life: 0.84, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 40, y: f.y - 8, w: 80, h: 14, life: 0.42, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 36, y: f.y - 60, w: 72, h: 56, life: 1.64, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 34 - 14, y: f.y - 54, w: 40, h: 50, life: 1.44, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 44, y: f.y - 16, w: 88, h: 16, life: 0.6, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 52, y: f.y - 12, w: 104, h: 12, life: 0.42, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 46, y: f.y - 18, w: 92, h: 16, life: 0.42, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 44, y: f.y - 12, w: 88, h: 12, life: 1.2, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 46, y: f.y - 28, w: 92, h: 24, life: 0.44, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 300, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.58, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 42, y: f.y - 14, w: 84, h: 14, life: 1.3, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 40, y: f.y - 12, w: 80, h: 12, life: 1.3, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 40, y: f.y - 10, w: 80, h: 10, life: 0.42, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 48, y: f.y - 18, w: 96, h: 16, life: 0.44, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 44, y: f.y - 10, w: 88, h: 10, life: 1.3, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 300, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.7 });
  if (id === 'void-walker') addZone(state, { x: f.x - 40, y: f.y - 32, w: 80, h: 26, life: 0.48, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 260, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.7, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 48, y: f.y - 16, w: 96, h: 14, life: 0.42, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}


function applyDashJumpLandDropLandDropLandUlt(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 3.5, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 46 - 8, y: f.y - 30, w: 16, h: 30, life: 3.2, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 66, y: f.y - 42, w: 132, h: 42, life: 0.44, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 106) {
        o.stun = Math.max(o.stun, 0.22);
        o.vx += Math.sign(o.x - f.x || 1) * 212;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 46, y: f.y - 10, w: 92, h: 10, life: 1.55, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 60, w: 20, h: 60, life: 0.56, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 192, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.62, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 38 - 6, y: f.y - 32, w: 12, h: 32, life: 1.8, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 46, y: f.y - 16, w: 92, h: 16, life: 0.56, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 290, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.62, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 94) o.slow = Math.max(o.slow, 0.62);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 430, owner: f, dmg: 5, color: '#ffe56a', life: 0.9, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 100, vy: 410, owner: f, dmg: 4, color: '#ffffff', life: 0.86, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 42, y: f.y - 8, w: 84, h: 14, life: 0.44, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 38, y: f.y - 62, w: 76, h: 58, life: 1.68, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 36 - 14, y: f.y - 56, w: 42, h: 52, life: 1.48, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 46, y: f.y - 16, w: 92, h: 16, life: 0.62, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 54, y: f.y - 12, w: 108, h: 12, life: 0.44, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 48, y: f.y - 18, w: 96, h: 16, life: 0.44, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 46, y: f.y - 12, w: 92, h: 12, life: 1.25, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 48, y: f.y - 28, w: 96, h: 24, life: 0.46, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 310, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.6, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 44, y: f.y - 14, w: 88, h: 14, life: 1.35, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 42, y: f.y - 12, w: 84, h: 12, life: 1.35, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 42, y: f.y - 10, w: 84, h: 10, life: 0.44, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 50, y: f.y - 18, w: 100, h: 16, life: 0.46, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 46, y: f.y - 10, w: 92, h: 10, life: 1.35, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 310, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.72 });
  if (id === 'void-walker') addZone(state, { x: f.x - 42, y: f.y - 32, w: 84, h: 26, life: 0.5, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 270, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.72, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 50, y: f.y - 16, w: 100, h: 14, life: 0.44, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashJumpLandDropLandDash(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 2.9, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 40 - 8, y: f.y - 30, w: 16, h: 30, life: 2.6, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 60, y: f.y - 42, w: 120, h: 42, life: 0.36, dmg: 6, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 100) {
        o.stun = Math.max(o.stun, 0.24);
        o.vx += Math.sign(o.x - f.x || 1) * 210;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 40, y: f.y - 10, w: 80, h: 10, life: 1.35, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 52, w: 20, h: 52, life: 0.5, dmg: 5, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 180, vy: 70, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.56, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 32 - 6, y: f.y - 32, w: 12, h: 32, life: 1.65, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 40, y: f.y - 16, w: 80, h: 16, life: 0.48, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 260, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.56, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 88) o.slow = Math.max(o.slow, 0.56);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 400, owner: f, dmg: 5, color: '#ffe56a', life: 0.82, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 100, vy: 380, owner: f, dmg: 4, color: '#ffffff', life: 0.78, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 36, y: f.y - 8, w: 72, h: 14, life: 0.36, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 32, y: f.y - 56, w: 64, h: 52, life: 1.55, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 30 - 14, y: f.y - 50, w: 36, h: 46, life: 1.35, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 40, y: f.y - 16, w: 80, h: 16, life: 0.56, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 48, y: f.y - 12, w: 96, h: 12, life: 0.36, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 42, y: f.y - 18, w: 84, h: 16, life: 0.36, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 40, y: f.y - 12, w: 80, h: 12, life: 1.0, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 42, y: f.y - 28, w: 84, h: 24, life: 0.4, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 280, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.52, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 38, y: f.y - 14, w: 76, h: 14, life: 1.1, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 36, y: f.y - 12, w: 72, h: 12, life: 1.1, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 36, y: f.y - 10, w: 72, h: 10, life: 0.36, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 44, y: f.y - 18, w: 88, h: 16, life: 0.38, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 40, y: f.y - 10, w: 80, h: 10, life: 1.1, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 280, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.66 });
  if (id === 'void-walker') addZone(state, { x: f.x - 36, y: f.y - 32, w: 72, h: 26, life: 0.42, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 240, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.66, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 44, y: f.y - 16, w: 88, h: 14, life: 0.36, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}


function applyDashJumpLandDropLandDropLandDash(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 3.6, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 48 - 8, y: f.y - 30, w: 16, h: 30, life: 3.3, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 68, y: f.y - 42, w: 136, h: 42, life: 0.46, dmg: 6, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 108) {
        o.stun = Math.max(o.stun, 0.24);
        o.vx += Math.sign(o.x - f.x || 1) * 216;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 48, y: f.y - 10, w: 96, h: 10, life: 1.6, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 62, w: 20, h: 62, life: 0.58, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 196, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.64, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 40 - 6, y: f.y - 32, w: 12, h: 32, life: 1.85, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 48, y: f.y - 16, w: 96, h: 16, life: 0.58, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 300, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.64, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 96) o.slow = Math.max(o.slow, 0.64);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 440, owner: f, dmg: 5, color: '#ffe56a', life: 0.92, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 104, vy: 420, owner: f, dmg: 4, color: '#ffffff', life: 0.88, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 44, y: f.y - 8, w: 88, h: 14, life: 0.46, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 40, y: f.y - 64, w: 80, h: 60, life: 1.72, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 38 - 14, y: f.y - 58, w: 44, h: 54, life: 1.52, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 48, y: f.y - 16, w: 96, h: 16, life: 0.64, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 56, y: f.y - 12, w: 112, h: 12, life: 0.46, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 50, y: f.y - 18, w: 100, h: 16, life: 0.46, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 48, y: f.y - 12, w: 96, h: 12, life: 1.3, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 50, y: f.y - 28, w: 100, h: 24, life: 0.48, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 320, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.62, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 46, y: f.y - 14, w: 92, h: 14, life: 1.4, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 44, y: f.y - 12, w: 88, h: 12, life: 1.4, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 44, y: f.y - 10, w: 88, h: 10, life: 0.46, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 52, y: f.y - 18, w: 104, h: 16, life: 0.48, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 48, y: f.y - 10, w: 96, h: 10, life: 1.4, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 320, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.74 });
  if (id === 'void-walker') addZone(state, { x: f.x - 44, y: f.y - 32, w: 88, h: 26, life: 0.52, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 280, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.74, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 52, y: f.y - 16, w: 104, h: 14, life: 0.46, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashJumpLandDropLandDropLandJump(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 3.7, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 50 - 8, y: f.y - 30, w: 16, h: 30, life: 3.4, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 70, y: f.y - 42, w: 140, h: 42, life: 0.48, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 110) {
        o.stun = Math.max(o.stun, 0.22);
        o.vx += Math.sign(o.x - f.x || 1) * 220;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 50, y: f.y - 10, w: 100, h: 10, life: 1.65, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 64, w: 20, h: 64, life: 0.6, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 200, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.66, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 42 - 6, y: f.y - 32, w: 12, h: 32, life: 1.9, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 50, y: f.y - 16, w: 100, h: 16, life: 0.6, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 310, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.66, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 98) o.slow = Math.max(o.slow, 0.66);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 450, owner: f, dmg: 5, color: '#ffe56a', life: 0.94, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 108, vy: 430, owner: f, dmg: 4, color: '#ffffff', life: 0.9, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 46, y: f.y - 8, w: 92, h: 14, life: 0.48, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 42, y: f.y - 66, w: 84, h: 62, life: 1.76, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 40 - 14, y: f.y - 60, w: 46, h: 56, life: 1.56, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 50, y: f.y - 16, w: 100, h: 16, life: 0.66, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 58, y: f.y - 12, w: 116, h: 12, life: 0.48, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 52, y: f.y - 18, w: 104, h: 16, life: 0.48, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 50, y: f.y - 12, w: 100, h: 12, life: 1.35, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 52, y: f.y - 28, w: 104, h: 24, life: 0.5, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 330, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.64, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 48, y: f.y - 14, w: 96, h: 14, life: 1.45, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 46, y: f.y - 12, w: 92, h: 12, life: 1.45, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 46, y: f.y - 10, w: 92, h: 10, life: 0.48, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 54, y: f.y - 18, w: 108, h: 16, life: 0.5, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 50, y: f.y - 10, w: 100, h: 10, life: 1.45, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 330, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.76 });
  if (id === 'void-walker') addZone(state, { x: f.x - 46, y: f.y - 32, w: 92, h: 26, life: 0.54, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 290, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.76, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 54, y: f.y - 16, w: 108, h: 14, life: 0.48, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashJumpLandDropLandDropLandDrop(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 3.8, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 52 - 8, y: f.y - 30, w: 16, h: 30, life: 3.5, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 72, y: f.y - 42, w: 144, h: 42, life: 0.5, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 112) {
        o.stun = Math.max(o.stun, 0.22);
        o.vx += Math.sign(o.x - f.x || 1) * 224;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 52, y: f.y - 10, w: 104, h: 10, life: 1.7, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 66, w: 20, h: 66, life: 0.62, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 206, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.68, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 44 - 6, y: f.y - 32, w: 12, h: 32, life: 1.95, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 52, y: f.y - 16, w: 104, h: 16, life: 0.62, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 318, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.68, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 100) o.slow = Math.max(o.slow, 0.68);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 456, owner: f, dmg: 5, color: '#ffe56a', life: 0.96, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 112, vy: 436, owner: f, dmg: 4, color: '#ffffff', life: 0.92, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 48, y: f.y - 8, w: 96, h: 14, life: 0.5, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 44, y: f.y - 68, w: 88, h: 64, life: 1.8, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 42 - 14, y: f.y - 62, w: 48, h: 58, life: 1.6, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 52, y: f.y - 16, w: 104, h: 16, life: 0.68, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 60, y: f.y - 12, w: 120, h: 12, life: 0.5, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 54, y: f.y - 18, w: 108, h: 16, life: 0.5, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 52, y: f.y - 12, w: 104, h: 12, life: 1.4, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 54, y: f.y - 28, w: 108, h: 24, life: 0.52, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 338, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.66, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 50, y: f.y - 14, w: 100, h: 14, life: 1.5, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 48, y: f.y - 12, w: 96, h: 12, life: 1.5, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 48, y: f.y - 10, w: 96, h: 10, life: 0.5, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 56, y: f.y - 18, w: 112, h: 16, life: 0.52, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 52, y: f.y - 10, w: 104, h: 10, life: 1.5, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 338, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.78 });
  if (id === 'void-walker') addZone(state, { x: f.x - 48, y: f.y - 32, w: 96, h: 26, life: 0.56, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 298, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.78, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 56, y: f.y - 16, w: 112, h: 14, life: 0.5, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashJumpLandDropLandDropLandDropLand(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 3.9, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 54 - 8, y: f.y - 30, w: 16, h: 30, life: 3.6, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 74, y: f.y - 42, w: 148, h: 42, life: 0.52, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 114) {
        o.stun = Math.max(o.stun, 0.22);
        o.vx += Math.sign(o.x - f.x || 1) * 228;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 54, y: f.y - 10, w: 108, h: 10, life: 1.75, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 68, w: 20, h: 68, life: 0.64, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 210, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.7, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 46 - 6, y: f.y - 32, w: 12, h: 32, life: 2.0, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 54, y: f.y - 16, w: 108, h: 16, life: 0.64, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 326, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.7, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 102) o.slow = Math.max(o.slow, 0.7);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 464, owner: f, dmg: 5, color: '#ffe56a', life: 0.98, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 116, vy: 444, owner: f, dmg: 4, color: '#ffffff', life: 0.94, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 50, y: f.y - 8, w: 100, h: 14, life: 0.52, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 46, y: f.y - 70, w: 92, h: 66, life: 1.84, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 44 - 14, y: f.y - 64, w: 50, h: 60, life: 1.64, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 54, y: f.y - 16, w: 108, h: 16, life: 0.7, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 62, y: f.y - 12, w: 124, h: 12, life: 0.52, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 56, y: f.y - 18, w: 112, h: 16, life: 0.52, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 54, y: f.y - 12, w: 108, h: 12, life: 1.45, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 56, y: f.y - 28, w: 112, h: 24, life: 0.54, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 346, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.68, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 52, y: f.y - 14, w: 104, h: 14, life: 1.55, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 50, y: f.y - 12, w: 100, h: 12, life: 1.55, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 50, y: f.y - 10, w: 100, h: 10, life: 0.52, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 58, y: f.y - 18, w: 116, h: 16, life: 0.54, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 54, y: f.y - 10, w: 108, h: 10, life: 1.55, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 346, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.8 });
  if (id === 'void-walker') addZone(state, { x: f.x - 50, y: f.y - 32, w: 100, h: 26, life: 0.58, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 306, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.8, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 58, y: f.y - 16, w: 116, h: 14, life: 0.52, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashJumpLandDropLandDropLandDropLandAttack(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 4.0, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 54 - 8, y: f.y - 30, w: 16, h: 30, life: 3.7, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 74, y: f.y - 42, w: 148, h: 42, life: 0.52, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 116) {
        o.stun = Math.max(o.stun, 0.22);
        o.vx += Math.sign(o.x - f.x || 1) * 232;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 54, y: f.y - 10, w: 112, h: 10, life: 1.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 68, w: 20, h: 70, life: 0.66, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 214, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.7, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 46 - 6, y: f.y - 32, w: 12, h: 32, life: 2.05, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 54, y: f.y - 16, w: 112, h: 16, life: 0.66, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 334, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.7, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 104) o.slow = Math.max(o.slow, 0.72);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 472, owner: f, dmg: 5, color: '#ffe56a', life: 0.98, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 116, vy: 452, owner: f, dmg: 4, color: '#ffffff', life: 0.94, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 50, y: f.y - 8, w: 104, h: 14, life: 0.54, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 46, y: f.y - 70, w: 96, h: 68, life: 1.88, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 44 - 14, y: f.y - 64, w: 52, h: 62, life: 1.68, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 54, y: f.y - 16, w: 112, h: 16, life: 0.72, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 62, y: f.y - 12, w: 128, h: 12, life: 0.54, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 56, y: f.y - 18, w: 120, h: 16, life: 0.56, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 54, y: f.y - 12, w: 112, h: 12, life: 1.5, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 56, y: f.y - 28, w: 116, h: 24, life: 0.56, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 354, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.68, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 52, y: f.y - 14, w: 108, h: 14, life: 1.6, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 50, y: f.y - 12, w: 104, h: 12, life: 1.6, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 50, y: f.y - 10, w: 104, h: 10, life: 0.54, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 58, y: f.y - 18, w: 120, h: 16, life: 0.56, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 54, y: f.y - 10, w: 112, h: 10, life: 1.6, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 354, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.8 });
  if (id === 'void-walker') addZone(state, { x: f.x - 50, y: f.y - 32, w: 104, h: 26, life: 0.6, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 314, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.8, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 58, y: f.y - 16, w: 120, h: 14, life: 0.54, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}


function applyDashJumpLandDropLandDropLandDropLandSkill(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 4.1, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 56 - 8, y: f.y - 30, w: 16, h: 30, life: 3.8, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 76, y: f.y - 42, w: 152, h: 42, life: 0.54, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 118) {
        o.stun = Math.max(o.stun, 0.22);
        o.vx += Math.sign(o.x - f.x || 1) * 236;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 56, y: f.y - 10, w: 116, h: 10, life: 1.85, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 70, w: 20, h: 72, life: 0.68, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 218, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.72, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 48 - 6, y: f.y - 32, w: 12, h: 32, life: 2.1, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 56, y: f.y - 16, w: 116, h: 16, life: 0.68, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 342, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.72, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 106) o.slow = Math.max(o.slow, 0.74);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 480, owner: f, dmg: 5, color: '#ffe56a', life: 1.0, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 120, vy: 460, owner: f, dmg: 4, color: '#ffffff', life: 0.96, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 52, y: f.y - 8, w: 108, h: 14, life: 0.56, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 48, y: f.y - 72, w: 100, h: 70, life: 1.92, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 46 - 14, y: f.y - 66, w: 54, h: 64, life: 1.72, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 56, y: f.y - 16, w: 116, h: 16, life: 0.74, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 64, y: f.y - 12, w: 132, h: 12, life: 0.56, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 58, y: f.y - 18, w: 124, h: 16, life: 0.58, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 56, y: f.y - 12, w: 116, h: 12, life: 1.55, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 58, y: f.y - 28, w: 120, h: 24, life: 0.58, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 362, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.7, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 54, y: f.y - 14, w: 112, h: 14, life: 1.65, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 52, y: f.y - 12, w: 108, h: 12, life: 1.65, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 52, y: f.y - 10, w: 108, h: 10, life: 0.56, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 60, y: f.y - 18, w: 124, h: 16, life: 0.58, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 56, y: f.y - 10, w: 116, h: 10, life: 1.65, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 362, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.82 });
  if (id === 'void-walker') addZone(state, { x: f.x - 52, y: f.y - 32, w: 108, h: 26, life: 0.62, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 322, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.82, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 60, y: f.y - 16, w: 124, h: 14, life: 0.56, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyDashJumpLandDropLandDropLandDropLandUlt(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 4.2, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 58 - 8, y: f.y - 30, w: 16, h: 30, life: 3.9, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 78, y: f.y - 42, w: 156, h: 42, life: 0.56, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 120) {
        o.stun = Math.max(o.stun, 0.24);
        o.vx += Math.sign(o.x - f.x || 1) * 240;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 58, y: f.y - 10, w: 120, h: 10, life: 1.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 72, w: 20, h: 74, life: 0.7, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 222, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.74, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 50 - 6, y: f.y - 32, w: 12, h: 32, life: 2.15, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 58, y: f.y - 16, w: 120, h: 16, life: 0.7, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 350, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.74, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 108) o.slow = Math.max(o.slow, 0.76);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 488, owner: f, dmg: 5, color: '#ffe56a', life: 1.02, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 124, vy: 468, owner: f, dmg: 4, color: '#ffffff', life: 0.98, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 54, y: f.y - 8, w: 112, h: 14, life: 0.58, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 50, y: f.y - 74, w: 104, h: 72, life: 1.96, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 48 - 14, y: f.y - 68, w: 56, h: 66, life: 1.76, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 58, y: f.y - 16, w: 120, h: 16, life: 0.76, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 66, y: f.y - 12, w: 136, h: 12, life: 0.58, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 60, y: f.y - 18, w: 128, h: 16, life: 0.6, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 58, y: f.y - 12, w: 120, h: 12, life: 1.6, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 60, y: f.y - 28, w: 124, h: 24, life: 0.6, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 370, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.72, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 56, y: f.y - 14, w: 116, h: 14, life: 1.7, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 54, y: f.y - 12, w: 112, h: 12, life: 1.7, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 54, y: f.y - 10, w: 112, h: 10, life: 0.58, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 62, y: f.y - 18, w: 128, h: 16, life: 0.6, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 58, y: f.y - 10, w: 120, h: 10, life: 1.7, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 370, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.84 });
  if (id === 'void-walker') addZone(state, { x: f.x - 54, y: f.y - 32, w: 112, h: 26, life: 0.64, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 330, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.84, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 62, y: f.y - 16, w: 128, h: 14, life: 0.58, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}


function applyDashJumpLandDropLandDropLandDropLandDash(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 4.3, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 60 - 8, y: f.y - 30, w: 16, h: 30, life: 4.0, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 80, y: f.y - 42, w: 160, h: 42, life: 0.58, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 122) {
        o.stun = Math.max(o.stun, 0.24);
        o.vx += Math.sign(o.x - f.x || 1) * 244;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 60, y: f.y - 10, w: 124, h: 10, life: 1.95, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 74, w: 20, h: 76, life: 0.72, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 226, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.76, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 52 - 6, y: f.y - 32, w: 12, h: 32, life: 2.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 60, y: f.y - 16, w: 124, h: 16, life: 0.72, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 358, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.76, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 110) o.slow = Math.max(o.slow, 0.78);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 496, owner: f, dmg: 5, color: '#ffe56a', life: 1.04, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 128, vy: 476, owner: f, dmg: 4, color: '#ffffff', life: 1.0, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 56, y: f.y - 8, w: 116, h: 14, life: 0.6, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 52, y: f.y - 76, w: 108, h: 74, life: 2.0, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 50 - 14, y: f.y - 70, w: 58, h: 68, life: 1.8, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 60, y: f.y - 16, w: 124, h: 16, life: 0.78, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 68, y: f.y - 12, w: 140, h: 12, life: 0.6, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 62, y: f.y - 18, w: 132, h: 16, life: 0.62, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 60, y: f.y - 12, w: 124, h: 12, life: 1.65, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 62, y: f.y - 28, w: 128, h: 24, life: 0.62, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 378, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.74, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 58, y: f.y - 14, w: 120, h: 14, life: 1.75, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 56, y: f.y - 12, w: 116, h: 12, life: 1.75, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 56, y: f.y - 10, w: 116, h: 10, life: 0.6, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 64, y: f.y - 18, w: 132, h: 16, life: 0.62, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 60, y: f.y - 10, w: 124, h: 10, life: 1.75, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 378, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.86 });
  if (id === 'void-walker') addZone(state, { x: f.x - 56, y: f.y - 32, w: 116, h: 26, life: 0.66, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 338, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.86, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 64, y: f.y - 16, w: 132, h: 14, life: 0.6, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}


function applyDashJumpLandDropLandDropLandDropLandJump(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 10, y: f.y - 34, w: 20, h: 34, life: 4.4, dmg: 5, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x + f.facing * 60 - 8, y: f.y - 30, w: 16, h: 30, life: 4.1, dmg: 4, owner: f, kind: 'hornspike', color: '#fff6d0' });
    addZone(state, { x: f.x - 80, y: f.y - 42, w: 160, h: 42, life: 0.6, dmg: 5, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 124) {
        o.stun = Math.max(o.stun, 0.24);
        o.vx += Math.sign(o.x - f.x || 1) * 248;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 60, y: f.y - 10, w: 128, h: 10, life: 2.0, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addZone(state, { x: f.x - 10, y: f.y - 74, w: 20, h: 78, life: 0.74, dmg: 4, owner: f, kind: 'pillar', color: '#ffb347' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 230, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.78, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 54 - 6, y: f.y - 32, w: 12, h: 32, life: 2.25, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addZone(state, { x: f.x - 60, y: f.y - 16, w: 128, h: 16, life: 0.74, dmg: 3, owner: f, kind: 'freeze', color: '#d7f6ff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 366, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.78, w: 6, h: 6, kind: 'ice' });
    for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 112) o.slow = Math.max(o.slow, 0.8);
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x - 8, y: f.y - 16, vx: f.facing * 20, vy: 504, owner: f, dmg: 5, color: '#ffe56a', life: 1.06, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addProj(state, { x: f.x + 8, y: f.y - 16, vx: f.facing * 132, vy: 484, owner: f, dmg: 4, color: '#ffffff', life: 1.02, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 56, y: f.y - 8, w: 120, h: 14, life: 0.62, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 52, y: f.y - 76, w: 112, h: 76, life: 2.04, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    addZone(state, { x: f.x - f.facing * 52 - 14, y: f.y - 70, w: 60, h: 70, life: 1.84, dmg: 3, owner: f, kind: 'afterimage', color: '#d46ae0' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 60, y: f.y - 16, w: 128, h: 16, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 68, y: f.y - 12, w: 144, h: 12, life: 0.62, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 62, y: f.y - 18, w: 136, h: 16, life: 0.64, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 60, y: f.y - 12, w: 128, h: 12, life: 1.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 62, y: f.y - 28, w: 132, h: 24, life: 0.64, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 386, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.76, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 58, y: f.y - 14, w: 124, h: 14, life: 1.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 56, y: f.y - 12, w: 120, h: 12, life: 1.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 56, y: f.y - 10, w: 120, h: 10, life: 0.62, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 64, y: f.y - 18, w: 136, h: 16, life: 0.64, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 60, y: f.y - 10, w: 128, h: 10, life: 1.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 386, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.88 });
  if (id === 'void-walker') addZone(state, { x: f.x - 56, y: f.y - 32, w: 120, h: 26, life: 0.68, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 346, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.88, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 64, y: f.y - 16, w: 136, h: 14, life: 0.62, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function applyFastFallLand(state, f) {
  const id = charById(f.charId).id;
  if (id === 'horned-knight') {
    addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
    addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
        o.stun = Math.max(o.stun, 0.12);
        o.vx += Math.sign(o.x - f.x || 1) * 120;
      }
    }
  }
  if (id === 'ember-paladin' && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
  }
  if (id === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
    addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
  }
  if (id === 'storm-archer' && (f.stormBuff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
    addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
  }
  if (id === 'shadow-rogue' && (f.stealth || 0) > 0) {
    addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
  }
  if (id === 'grove-druid') addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
  if (id === 'iron-golem') addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  if (id === 'sky-monk') addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  if (id === 'tide-mage') addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  if (id === 'bone-reaper') addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
  if (id === 'crystal-guard') addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
  if (id === 'venom-assassin') addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  if (id === 'solar-cleric') addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
  if (id === 'gear-tinker') addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
  if (id === 'wind-dancer') addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
  if (id === 'magma-brute') addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
  if (id === 'phantom-bard') addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
  if (id === 'void-walker') addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
  if (id === 'bloom-alchemist') addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
  if (id === 'crown-sovereign') addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
}

function aiInput(state, f) {
  let t = nearestEnemy(state, f);
  const crowded = state.fighters.filter((o) => o !== f && o.alive && t && Math.abs(o.x - t.x) < 160).length;
  if (crowded >= 2) {
    let best = null, bd = 1e9;
    for (const o of state.fighters) {
      if (o === f || !o.alive) continue;
      const allies = state.fighters.filter((a) => a !== f && a !== o && a.alive && Math.abs(a.x - o.x) < 160).length;
      const d = Math.hypot(o.x - f.x, o.y - f.y) + allies * 80;
      if (d < bd) { bd = d; best = o; }
    }
    if (best) t = best;
  }
  const input = { ax: 0, jump: false, jumpHold: false, down: false, dash: false, atk: false, skill: false, ult: false };
  if (f.ledgeGrab) {
    const roll = Math.random();
    if (roll < 0.14) input.atk = true;
    else if (roll < 0.28) input.dash = true;
    else if (roll < 0.40 && f.skillCd <= 0) input.skill = true;
    else if (roll < 0.50 && f.ultCd <= 0) input.ult = true;
    else if (roll < 0.60) input.down = true;
    else if (roll < 0.72) {
      input.jump = true;
      input.ax = -f.ledgeGrab;
    } else input.jump = true;
    return input;
  }
  if (!t) return input;
  const dx = t.x - f.x;
  const ranged = ['storm-archer', 'tide-mage', 'solar-cleric', 'phantom-bard', 'void-walker', 'bloom-alchemist', 'frost-lancer'].includes(f.charId);
  const prefer = ranged ? 190 : 72;
  if (Math.abs(dx) > prefer + 18) input.ax = Math.sign(dx);
  else if (Math.abs(dx) < prefer - 24) input.ax = -Math.sign(dx || 1);
  const stacked = state.fighters.some((o) => o !== f && o.alive && Math.abs(o.x - f.x) < 56 && Math.abs(o.y - f.y) < 110);
  const targetOccupied = state.fighters.some((o) => o !== f && o.alive && Math.abs(o.x - t.x) < 90 && Math.abs(o.y - t.y) < 40);
  if (stacked) {
    input.ax = f.x < VIEW_W / 2 ? 1 : -1;
    if (f.onGround) input.down = true;
  }
  if (!stacked && !targetOccupied && (t.y < f.y - 30 || (!f.onGround && f.wall))) input.jump = Math.random() < 0.08;
  if (!f.onGround && f.vy > 50 && t.y > f.y + 18 && Math.random() < 0.1) input.down = true;
  if (!f.onGround && f.wall && f.vy > 30 && Math.random() < 0.14) input.ax = f.wall;
  if (f.onGround && t.y > f.y + 28 && Math.random() < 0.04) input.down = true;
  if (state.time > 2.6 && Math.abs(dx) < (ranged ? 220 : 96) && Math.abs(t.y - f.y) < 48) input.atk = Math.random() < 0.08;
  if (state.time > 3.4 && Math.abs(dx) < 180 && f.skillCd <= 0 && Math.random() < 0.016) input.skill = true;
  if (state.time > 6.2 && f.ultCd <= 0 && Math.random() < 0.005) input.ult = true;
  if (state.time > 1.8 && Math.abs(dx) > 200 && Math.random() < 0.016) input.dash = true;
  if (f.dashT > 0 && f.onGround && Math.random() < 0.22) input.jump = true;
  if ((f.dashJumpLandT || 0) > 0 && f.onGround && Math.random() < 0.38) input.dash = true;
  if ((f.dashJumpLandT || 0) > 0 && f.onGround && Math.random() < 0.28) input.jump = true;
  if ((f.dashJumpLandT || 0) > 0 && f.onGround && Math.random() < 0.16) input.down = true;
  if ((f.dashJumpLandDropLandT || 0) > 0 && f.onGround && Math.random() < 0.42) input.atk = true;
  if ((f.dashJumpLandDropLandT || 0) > 0 && f.onGround && f.skillCd <= 0 && Math.random() < 0.34) input.skill = true;
  if ((f.dashJumpLandDropLandT || 0) > 0 && f.onGround && f.ultCd <= 0 && Math.random() < 0.22) input.ult = true;
  if ((f.dashJumpLandDropLandT || 0) > 0 && f.onGround && Math.random() < 0.18) input.dash = true;
  if ((f.dashJumpLandDropLandT || 0) > 0 && f.onGround && Math.random() < 0.16) input.jump = true;
  if ((f.dashJumpLandDropLandT || 0) > 0 && f.onGround && Math.random() < 0.14) input.down = true;
  if ((f.dashJumpLandDropLandDropLandT || 0) > 0 && f.onGround && Math.random() < 0.4) input.atk = true;
  if ((f.dashJumpLandDropLandDropLandT || 0) > 0 && f.onGround && f.skillCd <= 0 && Math.random() < 0.34) input.skill = true;
  if ((f.dashJumpLandDropLandDropLandT || 0) > 0 && f.onGround && f.ultCd <= 0 && Math.random() < 0.22) input.ult = true;
  if ((f.dashJumpLandDropLandDropLandT || 0) > 0 && f.onGround && Math.random() < 0.18) input.dash = true;
  if ((f.dashJumpLandDropLandDropLandT || 0) > 0 && f.onGround && Math.random() < 0.16) input.jump = true;
  if ((f.dashJumpLandDropLandDropLandT || 0) > 0 && f.onGround && Math.random() < 0.14) input.down = true;
  if ((f.dashJumpLandDropLandDropLandDropLandT || 0) > 0 && f.onGround && Math.random() < 0.42) input.atk = true;
  if ((f.dashJumpLandDropLandDropLandDropLandT || 0) > 0 && f.onGround && f.skillCd <= 0 && Math.random() < 0.34) input.skill = true;
  if ((f.dashJumpLandDropLandDropLandDropLandT || 0) > 0 && f.onGround && f.ultCd <= 0 && Math.random() < 0.22) input.ult = true;
  if ((f.dashJumpLandDropLandDropLandDropLandT || 0) > 0 && f.onGround && Math.random() < 0.18) input.dash = true;
  if ((f.dashJumpLandDropLandDropLandDropLandT || 0) > 0 && f.onGround && Math.random() < 0.16) input.jump = true;
  return input;
}

function applyLaterRosterHooks(state, f, input, dt) {
  if (!f.alive) return;
  const id = charById(f.charId).id;
  if (id === 'grove-druid' && f.onGround && input.jump) {
    const seedling = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (seedling) addZone(state, { x: f.x + f.facing * 18 - 8, y: f.y - 36, w: 16, h: 36, life: 1.4, dmg: 3, owner: f, kind: 'vine', color: '#3f9a4a' });
  }
  if (id === 'iron-golem' && f.onGround && (f.armor || 0) > 0.4 && Math.abs(f.vx) < 20) {
    f.armor = Math.max(f.armor, 0.55);
    if ((f.stoneWallCd || 0) <= 0) {
      f.stoneWallCd = 1.6;
      addZone(state, { x: f.x + f.facing * 22 - 8, y: f.y - 36, w: 16, h: 36, life: 1.4, dmg: 3, owner: f, kind: 'pillar', color: '#c5ced8' });
    }
  }
  if (id === 'sky-monk' && f.wasAir && f.onGround && f.jumps >= 2) {
    addZone(state, { x: f.x - 28, y: f.y - 22, w: 56, h: 18, life: 0.2, dmg: 4, owner: f, kind: 'spark', color: '#ffd27a' });
    f.qiDash = 0.45;
  }
  if (id === 'sky-monk' && input.dash && (f.qiDash || 0) > 0) {
    f.qiDash = 0;
    addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 56, y: f.y - 28, w: 48, h: 18, life: 0.22, dmg: 4, owner: f, kind: 'spark', color: '#ffd27a' });
  }
  if (id === 'tide-mage' && f.onGround && input.jump) {
    const puddle = state.zones.some((z) => z.owner === f && z.kind === 'freeze' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (puddle) addZone(state, { x: f.x - 10, y: f.y - 48, w: 20, h: 48, life: 0.4, dmg: 5, owner: f, kind: 'pillar', color: '#7ae0ff' });
  }
  if (id === 'bone-reaper') {
    for (const o of state.fighters) {
      if (o !== f && o.alive && o.hp < o.maxHp * 0.35 && Math.hypot(o.x - f.x, o.y - f.y) < 70) {
        f.hp = Math.min(f.maxHp, f.hp + 1.4 * dt);
      }
    }
  }
  if (id === 'crystal-guard' && (f.reflect || 0) > 0 && Math.random() < 0.12) {
    addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
  }
  if (id === 'venom-assassin') {
    for (const o of state.fighters) {
      if (o !== f && o.alive && (o.poison || 0) > 2.2) {
        o.poison = 1.2;
        addZone(state, { x: o.x - 22, y: o.y - 18, w: 44, h: 18, life: 0.7, dmg: 4, owner: f, kind: 'pollen', color: '#9dff6a' });
      }
    }
    const inMist = state.zones.some((z) => z.owner === f && (z.kind === 'pollen' || z.kind === 'smoke') && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (inMist && f.dashT > 0) {
      for (const o of state.fighters) {
        if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 80) o.poison = Math.max(o.poison, 2.4);
      }
    }
  }
  if (id === 'solar-cleric' && f.onGround) {
    const spot = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 60);
    if (spot) f.hp = Math.min(f.maxHp, f.hp + 2.4 * dt);
  }
  if (id === 'gear-tinker' && input.dash) {
    const turret = state.zones.some((z) => z.owner === f && (z.kind === 'spark' || z.kind === 'zone') && z.life > 0.4);
    if (turret) addProj(state, { x: f.x + f.facing * 12, y: f.y - 22, vx: f.facing * 240, vy: -30, owner: f, dmg: 3, color: '#ffcc66', life: 0.4, w: 7, h: 7, bounce: 1 });
  }
  if (id === 'wind-dancer' && f.wasAir && f.onGround) {
    addZone(state, { x: f.x - 22, y: f.y - 10, w: 44, h: 10, life: 0.35, dmg: 2, owner: f, kind: 'slash', color: '#b8fff4' });
  }
  if (id === 'wind-dancer' && input.dash && !f.onGround) {
    addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 48, y: f.y - 24, w: 40, h: 14, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#ffffff' });
  }
  if (id === 'magma-brute' && f.hp < f.maxHp * 0.4 && f.dashT > 0) {
    addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 8, life: 0.5, dmg: 2, owner: f, kind: 'magma', color: '#ff7a2a' });
  }
  if (id === 'phantom-bard' && input.atk) {
    addZone(state, { x: f.x - 10, y: f.y - 40, w: 8, h: 8, life: 0.18, dmg: 0, owner: f, kind: 'spark', color: '#f0a0ff' });
  }
  if (id === 'void-walker' && f.wasAir && f.onGround) {
    addZone(state, { x: f.x - 16, y: f.y - 28, w: 32, h: 22, life: 0.24, dmg: 3, owner: f, kind: 'well', color: '#7af0ff' });
  }
  if (id === 'bloom-alchemist' && f.onGround && input.jump) {
    const mist = state.zones.some((z) => z.owner === f && z.kind === 'pollen' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (mist) addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -150, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
  }
  if (id === 'crown-sovereign') {
    for (const o of state.fighters) {
      if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 80) o.slow = Math.max(o.slow, 0.18);
    }
  }
  if (id === 'iron-golem' && input.dash && (f.armor || 0) > 0.4) {
    addZone(state, { x: f.x + f.facing * 24 - 8, y: f.y - 34, w: 16, h: 34, life: 1.3, dmg: 3, owner: f, kind: 'pillar', color: '#c5ced8' });
  }
  if (id === 'crystal-guard' && input.dash && (f.reflect || 0) > 0) {
    addZone(state, { x: f.x + f.facing * 22 - 8, y: f.y - 32, w: 16, h: 32, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#9af0ff' });
  }
  if (id === 'phantom-bard' && input.dash) {
    const noteNear = state.projectiles.some((p) => p.owner === f && Math.abs(p.x - f.x) < 90);
    if (noteNear) f.hp = Math.min(f.maxHp, f.hp + 3);
  }
  if (id === 'grove-druid' && input.dash) {
    const seedling = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (seedling) {
      f.hp = Math.min(f.maxHp, f.hp + 4);
      addZone(state, { x: f.x + f.facing * 18 - 8, y: f.y - 36, w: 16, h: 36, life: 1.4, dmg: 3, owner: f, kind: 'vine', color: '#3f9a4a' });
    }
  }
  if (id === 'grove-druid' && input.dash) {
    addZone(state, { x: f.x - 8, y: f.y - 18, w: 16, h: 18, life: 1.6, dmg: 0, owner: f, kind: 'heal', color: '#3f9a4a' });
  }
  if (id === 'iron-golem' && input.jump && f.onGround) {
    addZone(state, { x: f.x - 30, y: f.y - 10, w: 60, h: 10, life: 0.18, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  }
  if (id === 'sky-monk' && f.onGround && Math.abs(f.vx) < 16) {
    f.monkStill = (f.monkStill || 0) + dt;
    if (f.monkStill > 0.5) {
      f.monkStill = 0;
      addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 52, y: f.y - 30, w: 44, h: 16, life: 0.2, dmg: 4, owner: f, kind: 'spark', color: '#ffd27a' });
    }
  } else if (id === 'sky-monk') f.monkStill = 0;
  if (id === 'tide-mage' && input.dash) {
    addZone(state, { x: f.x - 18, y: f.y - 10, w: 36, h: 10, life: 1.1, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
  }
  if (id === 'bone-reaper' && input.dash) {
    const low = nearestEnemy(state, f);
    if (low && low.hp < low.maxHp * 0.4 && Math.abs(low.x - f.x) < 120) {
      low.vx += Math.sign(f.x - low.x) * 220;
      addZone(state, { x: low.x - 14, y: low.y - 28, w: 28, h: 22, life: 0.22, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
    }
  }
  if (id === 'crystal-guard' && input.jump && (f.reflect || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 220, vy: -50, owner: f, dmg: 4, color: '#9af0ff', life: 0.4, w: 6, h: 6, bounce: 1 });
  }
  if (id === 'venom-assassin' && f.onGround) {
    const mist = state.zones.some((z) => z.owner === f && (z.kind === 'pollen' || z.kind === 'smoke') && Math.abs(f.x - (z.x + z.w / 2)) < 60);
    if (mist) f.stealth = Math.max(f.stealth, 0.25);
  }
  if (id === 'solar-cleric' && input.jump && f.onGround) {
    const spot = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 60);
    if (spot) addZone(state, { x: f.x - 10, y: f.y - 70, w: 20, h: 70, life: 0.28, dmg: 5, owner: f, kind: 'beam', color: '#ffe98a' });
  }
  if (id === 'gear-tinker' && input.jump && f.onGround) {
    addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 140, vy: -80, owner: f, dmg: 3, color: '#ffcc66', life: 0.4, w: 7, h: 7, bounce: 1 });
  }
  if (id === 'wind-dancer' && input.jumpHold && !f.onGround) {
    addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 8, life: 0.18, dmg: 2, owner: f, kind: 'slash', color: '#b8fff4' });
  }
  if (id === 'magma-brute' && input.jump && f.onGround) {
    const onMagma = state.zones.some((z) => z.owner === f && z.kind === 'magma' && f.x > z.x && f.x < z.x + z.w && Math.abs(f.y - (z.y + z.h)) < 22);
    if (onMagma) {
      f.vy = Math.min(f.vy, -620);
      addZone(state, { x: f.x - 16, y: f.y - 36, w: 32, h: 36, life: 0.28, dmg: 4, owner: f, kind: 'pillar', color: '#ff7a2a' });
    }
  }
  if (id === 'phantom-bard' && f.onGround && Math.abs(f.vx) < 16) {
    f.bardStill = (f.bardStill || 0) + dt;
    if (f.bardStill > 0.55) {
      f.bardStill = 0;
      for (const o of state.fighters) {
        if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 90) o.slow = Math.max(o.slow, 0.55);
      }
      addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 20, life: 0.24, dmg: 3, owner: f, kind: 'slash', color: '#f0a0ff' });
    }
  } else if (id === 'phantom-bard') f.bardStill = 0;
  if (id === 'void-walker' && input.jump) {
    const well = state.zones.find((z) => z.owner === f && z.kind === 'well' && z.life > 0.2 && Math.abs(f.x - (z.x + z.w / 2)) < 36);
    if (well) {
      f.x += f.facing * 36;
      f.invuln = Math.max(f.invuln, 0.16);
      addZone(state, { x: f.x - 16, y: f.y - 30, w: 32, h: 24, life: 0.22, dmg: 3, owner: f, kind: 'well', color: '#7af0ff' });
    }
  }
  if (id === 'bloom-alchemist' && input.dash && (f.buff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 180, vy: -140, owner: f, dmg: 4, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
  }
  if (id === 'crown-sovereign' && input.jump && f.onGround) {
    const banner = state.zones.some((z) => z.owner === f && z.kind === 'banner' && Math.abs((z.x + z.w / 2) - f.x) < 110);
    if (banner) {
      addZone(state, { x: f.x - 28, y: f.y - 16, w: 56, h: 14, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#ffe27a' });
      for (const o of state.fighters) {
        if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 70) o.stun = Math.max(o.stun, 0.14);
      }
    }
  }
  if (id === 'grove-druid' && input.atk) {
    const seedling = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (seedling) addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.28, dmg: 3, owner: f, kind: 'pollen', color: '#f0d36a' });
  }
  if (id === 'iron-golem' && input.atk) {
    const wall = state.zones.some((z) => z.owner === f && z.kind === 'pillar' && Math.abs((z.x + z.w / 2) - f.x) < 70);
    if (wall) addZone(state, { x: f.x - 28, y: f.y - 16, w: 56, h: 14, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
  }
  if (id === 'sky-monk' && input.atk && (f.qiDash || 0) > 0) {
    addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 56, y: f.y - 28, w: 48, h: 16, life: 0.18, dmg: 3, owner: f, kind: 'spark', color: '#fff1c2' });
  }
  if (id === 'tide-mage' && input.atk) {
    const puddle = state.zones.some((z) => z.owner === f && z.kind === 'freeze' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (puddle) addProj(state, { x: f.x + f.facing * 12, y: f.y - 28, vx: f.facing * 280, vy: -20, owner: f, dmg: 4, color: '#7ae0ff', life: 0.45, w: 8, h: 8 });
  }
  if (id === 'bone-reaper' && input.atk) {
    const low = nearestEnemy(state, f);
    if (low && low.hp < low.maxHp * 0.4 && Math.abs(low.x - f.x) < 90) {
      f.hp = Math.min(f.maxHp, f.hp + 2);
      addZone(state, { x: low.x - 12, y: low.y - 28, w: 24, h: 20, life: 0.22, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
    }
  }
  if (id === 'crystal-guard' && input.atk && (f.reflect || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 200, vy: -30, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
  }
  if (id === 'venom-assassin' && input.atk) {
    const mist = state.zones.some((z) => z.owner === f && (z.kind === 'pollen' || z.kind === 'smoke') && Math.abs(f.x - (z.x + z.w / 2)) < 60);
    if (mist) addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 14, life: 0.7, dmg: 3, owner: f, kind: 'pollen', color: '#9dff6a' });
  }
  if (id === 'solar-cleric' && input.atk) {
    const spot = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 60);
    if (spot) addZone(state, { x: f.facing > 0 ? f.x + 10 : f.x - 50, y: f.y - 32, w: 40, h: 16, life: 0.2, dmg: 4, owner: f, kind: 'beam', color: '#ffe98a' });
  }
  if (id === 'gear-tinker' && input.atk) {
    const turret = state.zones.some((z) => z.owner === f && (z.kind === 'spark' || z.kind === 'zone') && z.life > 0.4);
    if (turret) addProj(state, { x: f.x + f.facing * 12, y: f.y - 22, vx: f.facing * 260, vy: -20, owner: f, dmg: 3, color: '#ffcc66', life: 0.4, w: 7, h: 7, bounce: 1 });
  }
  if (id === 'wind-dancer' && input.atk) {
    const trail = state.zones.some((z) => z.owner === f && z.kind === 'slash' && z.life > 0.2 && Math.abs(f.x - (z.x + z.w / 2)) < 50);
    if (trail) addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 48, y: f.y - 24, w: 40, h: 12, life: 0.18, dmg: 3, owner: f, kind: 'slash', color: '#ffffff' });
  }
  if (id === 'magma-brute' && input.atk) {
    const onMagma = state.zones.some((z) => z.owner === f && z.kind === 'magma' && f.x > z.x && f.x < z.x + z.w && Math.abs(f.y - (z.y + z.h)) < 22);
    if (onMagma) addZone(state, { x: f.x - 12, y: f.y - 36, w: 24, h: 36, life: 0.28, dmg: 4, owner: f, kind: 'pillar', color: '#ff7a2a' });
  }
  if (id === 'phantom-bard' && input.skill) {
    const noteNear = state.projectiles.some((p) => p.owner === f && Math.abs(p.x - f.x) < 90);
    if (noteNear) f.hp = Math.min(f.maxHp, f.hp + 3);
  }
  if (id === 'void-walker' && input.skill) {
    const well = state.zones.some((z) => z.owner === f && z.kind === 'well' && Math.abs(f.x - (z.x + z.w / 2)) < 50);
    if (well) {
      for (const o of state.fighters) {
        if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 80) o.vx += Math.sign(f.x - o.x) * 120;
      }
    }
  }
  if (id === 'bloom-alchemist' && input.skill && (f.shield || 0) > 0) {
    addZone(state, { x: f.x - 22, y: f.y - 16, w: 44, h: 16, life: 1.0, dmg: 3, owner: f, kind: 'pollen', color: '#9dffb0' });
  }
  if (id === 'crown-sovereign' && input.skill) {
    const banner = state.zones.some((z) => z.owner === f && z.kind === 'banner' && Math.abs((z.x + z.w / 2) - f.x) < 110);
    if (banner) f.armor = Math.max(f.armor || 0, 0.8);
  }
  if (id === 'grove-druid' && input.jump && f.onGround) {
    const seedling = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (seedling) f.hp = Math.min(f.maxHp, f.hp + 3);
  }
  if (id === 'iron-golem' && f.wasAir && f.onGround) {
    const wall = state.zones.some((z) => z.owner === f && z.kind === 'pillar' && Math.abs((z.x + z.w / 2) - f.x) < 80);
    if (wall) f.armor = Math.max(f.armor, 0.7);
  }
  if (id === 'sky-monk' && input.jump && f.jumps >= 2) {
    addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 48, y: f.y - 28, w: 40, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
  }
  if (id === 'tide-mage' && input.atk) {
    const puddle = state.zones.some((z) => z.owner === f && z.kind === 'freeze' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (puddle) addProj(state, { x: f.x + f.facing * 12, y: f.y - 28, vx: f.facing * 280, owner: f, dmg: 5, color: '#7ae0ff', life: 0.45, w: 10, h: 10 });
  }
  if (id === 'bone-reaper' && input.ult) {
    const low = nearestEnemy(state, f);
    if (low && low.hp < low.maxHp * 0.4) low.vx += Math.sign(f.x - low.x) * 180;
  }
  if (id === 'crystal-guard' && (f.reflect || 0) > 0 && (f.armor || 0) > 0.4 && Math.abs(f.vx) < 18 && f.onGround) {
    if ((f.crystalSpikeCd || 0) <= 0) {
      f.crystalSpikeCd = 1.4;
      addZone(state, { x: f.x + f.facing * 20 - 6, y: f.y - 28, w: 12, h: 28, life: 1.0, dmg: 3, owner: f, kind: 'ice', color: '#9af0ff' });
    }
  }
  if ((f.crystalSpikeCd || 0) > 0) f.crystalSpikeCd = Math.max(0, f.crystalSpikeCd - dt);
  if (id === 'venom-assassin' && (f.stealth || 0) > 0 && input.atk) {
    addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
  }
  if (id === 'solar-cleric' && input.atk) {
    const sanctum = state.zones.some((z) => z.owner === f && z.kind === 'heal' && z.w >= 50 && Math.abs(f.x - (z.x + z.w / 2)) < 80);
    if (sanctum) addProj(state, { x: f.x + f.facing * 12, y: f.y - 30, vx: f.facing * 320, owner: f, dmg: 4, color: '#ffe98a', life: 0.4, w: 14, h: 8 });
  }
  if (id === 'gear-tinker' && input.jump) {
    const turret = state.zones.some((z) => z.owner === f && (z.kind === 'spark' || z.kind === 'zone') && z.life > 0.4);
    if (turret) addProj(state, { x: f.x, y: f.y - 18, vx: f.facing * 120, vy: -90, owner: f, dmg: 3, color: '#ffcc66', life: 0.4, w: 7, h: 7, bounce: 1 });
  }
  if (id === 'wind-dancer' && f.wasAir && f.onGround) {
    addZone(state, { x: f.x - 20, y: f.y - 8, w: 40, h: 8, life: 0.4, dmg: 2, owner: f, kind: 'slash', color: '#b8fff4' });
  }
  if (id === 'magma-brute' && input.jump && f.hp < f.maxHp * 0.4) {
    addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 8, life: 0.7, dmg: 2, owner: f, kind: 'magma', color: '#ff7a2a' });
  }
  if (id === 'phantom-bard' && input.jump && f.onGround && Math.abs(f.vx) < 18) {
    addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 220, vy: -60, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.55 });
  }
  if (id === 'void-walker' && f.wasAir && f.onGround) {
    const well = state.zones.some((z) => z.owner === f && z.kind === 'well' && Math.abs(f.x - (z.x + z.w / 2)) < 40);
    if (well) f.x += f.facing * 18;
  }
  if (id === 'bloom-alchemist' && input.jump && (f.buff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -150, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
  }
  if (id === 'crown-sovereign' && input.dash) {
    const banner = state.zones.some((z) => z.owner === f && z.kind === 'banner' && Math.abs((z.x + z.w / 2) - f.x) < 110);
    if (banner) f.armor = Math.max(f.armor, 0.6);
  }
  if (id === 'grove-druid' && input.atk) {
    const seedling = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (seedling) {
      f.hp = Math.min(f.maxHp, f.hp + 3);
      addZone(state, { x: f.x - 18, y: f.y - 16, w: 36, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
    }
  }
  if (id === 'iron-golem' && input.atk) {
    const wall = state.zones.find((z) => z.owner === f && z.kind === 'pillar' && z.life > 0.2 && Math.abs((z.x + z.w / 2) - f.x) < 70);
    if (wall) {
      wall.life = 0;
      addProj(state, { x: wall.x + wall.w / 2, y: wall.y + 8, vx: f.facing * 220, vy: -80, owner: f, dmg: 5, color: '#c5ced8', grav: 420, bounce: 1, life: 0.5, w: 8, h: 8, kind: 'rock' });
      addZone(state, { x: wall.x - 10, y: wall.y, w: wall.w + 20, h: 18, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
    }
  }
  if (id === 'sky-monk' && input.atk && (f.qiDash || 0) > 0) {
    addZone(state, { x: f.facing > 0 ? f.x + 18 : f.x - 50, y: f.y - 32, w: 32, h: 18, life: 0.7, dmg: 4, owner: f, kind: 'spark', color: '#ffd27a' });
  }
  if (id === 'tide-mage' && input.dash) {
    const puddle = state.zones.some((z) => z.owner === f && z.kind === 'freeze' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (puddle) addZone(state, { x: f.x + f.facing * 22 - 8, y: f.y - 42, w: 16, h: 42, life: 1.1, dmg: 3, owner: f, kind: 'pillar', color: '#7ae0ff' });
  }
  if (id === 'bone-reaper' && input.atk) {
    const low = nearestEnemy(state, f);
    if (low && low.hp < low.maxHp * 0.4 && Math.abs(low.x - f.x) < 80) {
      addZone(state, { x: low.x - 12, y: low.y - 48, w: 24, h: 20, life: 0.8, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
    }
  }
  if (id === 'crystal-guard' && f.onGround && Math.abs(f.vx) < 16 && (f.reflect || 0) > 0) {
    f.crystalStill = (f.crystalStill || 0) + dt;
    if (f.crystalStill > 0.45) {
      f.crystalStill = 0;
      addZone(state, { x: f.x + f.facing * 20 - 8, y: f.y - 34, w: 16, h: 34, life: 1.3, dmg: 3, owner: f, kind: 'pillar', color: '#9af0ff' });
    }
  } else if (id === 'crystal-guard') f.crystalStill = 0;
  if (id === 'venom-assassin' && input.atk) {
    const mist = state.zones.some((z) => z.owner === f && (z.kind === 'pollen' || z.kind === 'smoke') && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (mist) addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 16, life: 0.9, dmg: 3, owner: f, kind: 'pollen', color: '#9dff6a' });
  }
  if (id === 'solar-cleric' && input.atk) {
    const spot = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 60);
    if (spot) addZone(state, { x: f.facing > 0 ? f.x + 12 : f.x - 52, y: f.y - 36, w: 40, h: 16, life: 0.22, dmg: 4, owner: f, kind: 'beam', color: '#fff6d0' });
  }
  if (id === 'gear-tinker' && input.atk) {
    const turret = state.turrets.find((t) => t.owner === f && Math.abs(t.x - f.x) < 90);
    if (turret) {
      turret.cd = 0;
      addZone(state, { x: turret.x - 12, y: turret.y - 28, w: 24, h: 16, life: 0.18, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
    }
  }
  if (id === 'wind-dancer' && input.jump && f.vy < 0) {
    const trail = state.zones.some((z) => z.owner === f && z.kind === 'slash' && Math.abs(f.x - (z.x + z.w / 2)) < 50);
    if (trail) f.vy = Math.min(f.vy, -720);
  }
  if (id === 'magma-brute' && input.dash) {
    const onMagma = state.zones.some((z) => z.owner === f && z.kind === 'magma' && f.x > z.x && f.x < z.x + z.w && Math.abs(f.y - (z.y + z.h)) < 22);
    if (onMagma) addZone(state, { x: f.x - 28, y: f.y - 10, w: 56, h: 10, life: 1.1, dmg: 4, owner: f, kind: 'magma', color: '#ff7a2a' });
  }
  if (id === 'phantom-bard' && input.skill) {
    const noteNear = state.projectiles.some((p) => p.owner === f && Math.hypot(p.x - f.x, p.y - (f.y - 24)) < 90);
    if (noteNear) f.hp = Math.min(f.maxHp, f.hp + 4);
  }
  if (id === 'void-walker' && input.atk) {
    const well = state.zones.some((z) => z.owner === f && z.kind === 'well' && Math.abs(f.x - (z.x + z.w / 2)) < 50);
    if (well) {
      for (const o of state.fighters) {
        if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 80) o.vx += Math.sign(f.x - o.x) * 160;
      }
    }
  }
  if (id === 'bloom-alchemist' && input.atk) {
    const mist = state.zones.some((z) => z.owner === f && z.kind === 'pollen' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (mist) addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 200, vy: -160, owner: f, dmg: 4, color: '#9dffb0', grav: 620, life: 0.6, kind: 'flask' });
  }
  if (id === 'crown-sovereign' && input.dash) {
    const banner = state.zones.some((z) => z.owner === f && z.kind === 'banner' && Math.abs((z.x + z.w / 2) - f.x) < 110);
    if (banner) {
      melee(state, f, 56, 5, 280);
      addZone(state, { x: f.x - 30, y: f.y - 18, w: 60, h: 16, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#ffe27a' });
    }
  }
  if (id === 'grove-druid' && input.skill) {
    const seedling = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 80);
    if (seedling) {
      f.hp = Math.min(f.maxHp, f.hp + 5);
      addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 18, life: 0.5, dmg: 3, owner: f, kind: 'pollen', color: '#b6ff7a' });
    }
  }
  if (id === 'iron-golem' && input.skill && (f.armor || 0) > 0) {
    addZone(state, { x: f.facing > 0 ? f.x + 18 : f.x - 42, y: f.y - 36, w: 24, h: 36, life: 1.2, dmg: 4, owner: f, kind: 'pillar', color: '#c5ced8' });
  }
  if (id === 'sky-monk' && input.skill && (f.qiDash || 0) > 0) {
    addZone(state, { x: f.facing > 0 ? f.x + 16 : f.x - 56, y: f.y - 34, w: 40, h: 18, life: 0.24, dmg: 4, owner: f, kind: 'spark', color: '#ffd27a' });
  }
  if (id === 'tide-mage' && input.skill) {
    const puddle = state.zones.some((z) => z.owner === f && z.kind === 'freeze' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (puddle) addZone(state, { x: f.x + f.facing * 28 - 10, y: f.y - 48, w: 20, h: 48, life: 1.1, dmg: 4, owner: f, kind: 'pillar', color: '#7ae0ff' });
  }
  if (id === 'bone-reaper' && input.skill) {
    const mist = state.zones.some((z) => z.owner === f && z.kind === 'smoke' && Math.abs(f.x - (z.x + z.w / 2)) < 80);
    if (mist) {
      f.hp = Math.min(f.maxHp, f.hp + 4);
      addZone(state, { x: f.x - 24, y: f.y - 28, w: 48, h: 24, life: 0.4, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
    }
  }
  if (id === 'crystal-guard' && input.skill && (f.reflect || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 24, vx: -f.facing * 220, vy: -40, owner: f, dmg: 4, color: '#9af0ff', life: 0.4, w: 6, h: 6, bounce: 1 });
  }
  if (id === 'venom-assassin' && input.skill) {
    const mist = state.zones.some((z) => z.owner === f && (z.kind === 'pollen' || z.kind === 'smoke') && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (mist) addProj(state, { x: f.x + f.facing * 12, y: f.y - 30, vx: f.facing * 280, vy: -20, owner: f, dmg: 4, color: '#9dff6a', life: 0.5, w: 8, h: 4, kind: 'poison' });
  }
  if (id === 'solar-cleric' && input.skill) {
    const spot = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 60);
    if (spot) addZone(state, { x: f.facing > 0 ? f.x + 10 : f.x - 70, y: f.y - 40, w: 60, h: 18, life: 0.28, dmg: 5, owner: f, kind: 'beam', color: '#fff6d0' });
  }
  if (id === 'gear-tinker' && input.skill) {
    const turret = state.turrets.find((t) => t.owner === f);
    if (turret) addProj(state, { x: f.x, y: f.y - 22, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#ffcc66', grav: 200, bounce: 1, life: 0.45, w: 6, h: 6 });
  }
  if (id === 'wind-dancer' && input.skill) {
    const trail = state.zones.some((z) => z.owner === f && z.kind === 'slash' && Math.abs(f.x - (z.x + z.w / 2)) < 50);
    if (trail) addZone(state, { x: f.facing > 0 ? f.x + 12 : f.x - 44, y: f.y - 28, w: 32, h: 12, life: 0.22, dmg: 4, owner: f, kind: 'slash', color: '#b8fff4' });
  }
  if (id === 'magma-brute' && input.skill) {
    const onMagma = state.zones.some((z) => z.owner === f && z.kind === 'magma' && f.x > z.x && f.x < z.x + z.w && Math.abs(f.y - (z.y + z.h)) < 22);
    if (onMagma) addZone(state, { x: f.x - 12, y: f.y - 44, w: 24, h: 44, life: 0.42, dmg: 5, owner: f, kind: 'pillar', color: '#ff7a2a' });
  }
  if (id === 'phantom-bard' && input.skill) {
    const noteNear = state.projectiles.some((p) => p.owner === f && Math.hypot(p.x - f.x, p.y - (f.y - 24)) < 90);
    if (noteNear) f.hp = Math.min(f.maxHp, f.hp + 3);
  }
  if (id === 'void-walker' && input.skill) {
    const well = state.zones.some((z) => z.owner === f && z.kind === 'well' && Math.abs(f.x - (z.x + z.w / 2)) < 60);
    if (well) {
      for (const o of state.fighters) {
        if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 90) o.vx += Math.sign(f.x - o.x) * 180;
      }
    }
  }
  if (id === 'bloom-alchemist' && input.skill && (f.buff || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 28, vx: f.facing * 160, vy: -150, owner: f, dmg: 4, color: '#9dffb0', grav: 600, life: 0.55, kind: 'flask' });
  }
  if (id === 'crown-sovereign' && input.skill) {
    const banner = state.zones.some((z) => z.owner === f && z.kind === 'banner' && Math.abs((z.x + z.w / 2) - f.x) < 110);
    if (banner) f.armor = Math.max(f.armor, 0.8);
  }
  if (id === 'grove-druid' && input.ult) {
    const seedling = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 80);
    if (seedling) {
      f.hp = Math.min(f.maxHp, f.hp + 6);
      addZone(state, { x: f.x - 28, y: f.y - 22, w: 56, h: 22, life: 0.5, dmg: 3, owner: f, kind: 'pollen', color: '#f0d36a' });
    }
  }
  if (id === 'iron-golem' && input.ult && (f.armor || 0) > 0) {
    addZone(state, { x: f.x - 36, y: f.y - 18, w: 72, h: 16, life: 0.24, dmg: 5, owner: f, kind: 'slam', color: '#c5ced8' });
  }
  if (id === 'sky-monk' && input.ult && (f.qiDash || 0) > 0) {
    addZone(state, { x: f.x - 40, y: f.y - 36, w: 80, h: 28, life: 0.26, dmg: 5, owner: f, kind: 'spark', color: '#fff1c2' });
  }
  if (id === 'tide-mage' && input.ult) {
    const puddle = state.zones.some((z) => z.owner === f && z.kind === 'freeze' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (puddle) addZone(state, { x: f.x - 12, y: f.y - 56, w: 24, h: 56, life: 0.5, dmg: 5, owner: f, kind: 'pillar', color: '#b8f4ff' });
  }
  if (id === 'bone-reaper' && input.ult) {
    const mist = state.zones.some((z) => z.owner === f && z.kind === 'smoke' && Math.abs(f.x - (z.x + z.w / 2)) < 80);
    if (mist) f.hp = Math.min(f.maxHp, f.hp + 5);
  }
  if (id === 'crystal-guard' && input.ult && (f.reflect || 0) > 0) {
    addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 240, vy: -50, owner: f, dmg: 4, color: '#ffffff', life: 0.45, w: 7, h: 7, bounce: 1 });
  }
  if (id === 'venom-assassin' && input.ult) {
    const mist = state.zones.some((z) => z.owner === f && (z.kind === 'pollen' || z.kind === 'smoke') && Math.abs(f.x - (z.x + z.w / 2)) < 70);
    if (mist) addZone(state, { x: f.x - 28, y: f.y - 20, w: 56, h: 20, life: 1.1, dmg: 3, owner: f, kind: 'pollen', color: '#d4ff7a' });
  }
  if (id === 'solar-cleric' && input.ult) {
    const spot = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 60);
    if (spot) f.hp = Math.min(f.maxHp, f.hp + 6);
  }
  if (id === 'gear-tinker' && input.ult) {
    const turret = state.turrets.find((t) => t.owner === f);
    if (turret) addProj(state, { x: turret.x, y: turret.y - 8, vx: f.facing * 220, vy: -30, owner: f, dmg: 4, color: '#ffcc66', bounce: 1, life: 0.5, w: 7, h: 7 });
  }
  if (id === 'wind-dancer' && input.ult) {
    const trail = state.zones.some((z) => z.owner === f && z.kind === 'slash' && Math.abs(f.x - (z.x + z.w / 2)) < 50);
    if (trail) addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 18, life: 0.24, dmg: 4, owner: f, kind: 'slash', color: '#ffffff' });
  }
  if (id === 'magma-brute' && input.ult) {
    const onMagma = state.zones.some((z) => z.owner === f && z.kind === 'magma' && f.x > z.x && f.x < z.x + z.w && Math.abs(f.y - (z.y + z.h)) < 22);
    if (onMagma) addZone(state, { x: f.x - 16, y: f.y - 48, w: 32, h: 48, life: 0.46, dmg: 6, owner: f, kind: 'pillar', color: '#ffb347' });
  }
  if (id === 'phantom-bard' && input.ult) {
    const noteNear = state.projectiles.some((p) => p.owner === f && Math.hypot(p.x - f.x, p.y - (f.y - 24)) < 90);
    if (noteNear) f.hp = Math.min(f.maxHp, f.hp + 4);
  }
  if (id === 'void-walker' && input.ult) {
    const well = state.zones.some((z) => z.owner === f && z.kind === 'well' && Math.abs(f.x - (z.x + z.w / 2)) < 60);
    if (well) {
      for (const o of state.fighters) {
        if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 90) o.vx += Math.sign(f.x - o.x) * 200;
      }
    }
  }
  if (id === 'bloom-alchemist' && input.ult && (f.buff || 0) > 0) {
    addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 18, life: 1.0, dmg: 3, owner: f, kind: 'pollen', color: '#9dffb0' });
  }
  if (id === 'crown-sovereign' && input.ult) {
    const banner = state.zones.some((z) => z.owner === f && z.kind === 'banner' && Math.abs((z.x + z.w / 2) - f.x) < 110);
    if (banner) f.armor = Math.max(f.armor, 1.0);
  }
}

function updateWorld(state, dt) {
  world = state;
  const map = state.arena.map;
  const slip = state.arena.theme.slip;
  for (const f of state.fighters) {
    f.skillCd = Math.max(0, f.skillCd - dt);
    f.ultCd = Math.max(0, f.ultCd - dt);
    f.atkCd = Math.max(0, f.atkCd - dt);
    f.invuln = Math.max(0, f.invuln - dt);
    f.stun = Math.max(0, f.stun - dt);
    f.slow = Math.max(0, f.slow - dt);
    f.freeze = Math.max(0, f.freeze - dt);
    const dashEnded = (f.prevDashT || 0) > 0 && Math.max(0, f.dashT - dt) <= 0;
    f.dashT = Math.max(0, f.dashT - dt);
    f.prevDashT = f.dashT;
    if (dashEnded && f.alive) {
      const dashId = charById(f.charId).id;
      if (dashId === 'horned-knight') {
        addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
        addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
        for (const o of state.fighters) {
          if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 64) {
            o.stun = Math.max(o.stun, 0.12);
            o.vx += Math.sign(o.x - f.x || 1) * 120;
          }
        }
        melee(state, f, 54, 7, 280, (o) => { o.stun = Math.max(o.stun, 0.16); o.hornMark = Math.max(o.hornMark || 0, 1.4); });
        addZone(state, { x: f.facing > 0 ? f.x + 8 : f.x - 52, y: f.y - 40, w: 44, h: 28, life: 0.18, dmg: 5, owner: f, kind: 'slam', color: '#d9e4f5' });
        f.lionRoar = 1.6;
      }
      if (dashId === 'ember-paladin' && (f.shield || 0) > 0) {
        addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
        addProj(state, { x: f.x, y: f.y - 14, vx: f.facing * 80, vy: 60, owner: f, dmg: 3, color: '#ffb347', grav: 420, bounce: 1, life: 0.4, w: 6, h: 6, kind: 'ember' });
      }
      if (dashId === 'frost-lancer' && ((f.iceWall || 0) > 0 || (f.iceTrail || 0) > 0)) {
        addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
        addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 160, vy: -40, owner: f, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
      }
      if (dashId === 'storm-archer' && (f.stormBuff || 0) > 0) {
        addProj(state, { x: f.x, y: f.y - 16, vx: f.facing * 40, vy: 300, owner: f, dmg: 5, color: '#ffe56a', life: 0.65, kind: 'arrow', w: 4, h: 12, pierce: 1 });
        addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'bolt', color: '#ffffff' });
      }
      if (dashId === 'shadow-rogue' && (f.stealth || 0) > 0) {
        addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
      }
      if (dashId === 'shadow-rogue') {
        const stitches = state.zones.filter((z) => z.owner === f && z.kind === 'stitch' && z.life > 0.2);
        if (stitches.length) {
          const far = stitches.reduce((best, z) => (Math.abs((z.x + z.w / 2) - f.x) > Math.abs((best.x + best.w / 2) - f.x) ? z : best), stitches[0]);
          if (Math.abs((far.x + far.w / 2) - f.x) > 36) {
            addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 0.8, dmg: 3, owner: f, kind: 'afterimage', color: '#c0b4ff' });
            f.x = far.x + far.w / 2;
            f.invuln = Math.max(f.invuln, 0.18);
            const wasStealth = (f.stealth || 0) > 0;
            f.stealth = Math.max(f.stealth, 0.9);
            addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
            if (wasStealth) {
              f.stealth = Math.max(f.stealth, 1.15);
              addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.2, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
            }
            far.life = 0;
          }
        }
      }
      if (dashId === 'grove-druid') {
        addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
      }
      if (dashId === 'iron-golem') {
        addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
      }
      if (dashId === 'sky-monk') {
        addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
      }
      if (dashId === 'tide-mage') {
        addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
      }
      if (dashId === 'bone-reaper') {
        addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
      }
      if (dashId === 'crystal-guard') {
        addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
      }
      if (dashId === 'venom-assassin') {
        addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
      }
      if (dashId === 'solar-cleric') {
        addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
      }
      if (dashId === 'gear-tinker') {
        addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
      }
      if (dashId === 'wind-dancer') {
        addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.22, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
      }
      if (dashId === 'magma-brute') {
        addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
      }
      if (dashId === 'phantom-bard') {
        addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
      }
      if (dashId === 'void-walker') {
        addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
      }
      if (dashId === 'bloom-alchemist') {
        addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
      }
      if (dashId === 'crown-sovereign') {
        addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
      }
    }
    f.slashT = Math.max(0, f.slashT - dt);
    f.skillCastT = Math.max(0, (f.skillCastT || 0) - dt);
    f.ultCastT = Math.max(0, (f.ultCastT || 0) - dt);
    f.landT = Math.max(0, (f.landT || 0) - dt);
    f.chargeReady = Math.max(0, (f.chargeReady || 0) - dt);
    f.hornMark = Math.max(0, (f.hornMark || 0) - dt);
    f.stormBuff = Math.max(0, (f.stormBuff || 0) - dt);
    f.chargeShot = Math.max(0, f.chargeShot || 0);
    f.stillT = Math.max(0, f.stillT || 0);
    f.iceWall = Math.max(0, (f.iceWall || 0) - dt);
    f.iceTrail = Math.max(0, (f.iceTrail || 0) - dt);
    f.stormMark = Math.max(0, (f.stormMark || 0) - dt);
    f.hammerReady = Math.max(0, (f.hammerReady || 0) - dt);
    f.heat = Math.max(0, f.heat || 0);
    f.overheat = Math.max(0, (f.overheat || 0) - dt);
    f.ventCd = Math.max(0, (f.ventCd || 0) - dt);
    f.stitchT = Math.max(0, (f.stitchT || 0) - dt);
    f.stitchStill = Math.max(0, f.stitchStill || 0);
    f.lionRoar = Math.max(0, (f.lionRoar || 0) - dt);
    f.coalReady = Math.max(0, (f.coalReady || 0) - dt);
    f.iceSkate = Math.max(0, (f.iceSkate || 0) - dt);
    f.stoneWallCd = Math.max(0, (f.stoneWallCd || 0) - dt);
    f.qiDash = Math.max(0, (f.qiDash || 0) - dt);
    f.spinSlash = Math.max(0, (f.spinSlash || 0) - dt);
    f.slamReady = Math.max(0, (f.slamReady || 0) - dt);
    f.leapReady = Math.max(0, (f.leapReady || 0) - dt);
    f.bannerLeap = Math.max(0, (f.bannerLeap || 0) - dt);
    if ((f.bleed || 0) > 0) { f.bleed -= dt; f.hp -= 5 * dt; f.slow = Math.max(f.slow, 0.25); }
    f.armor = Math.max(0, f.armor - dt);
    f.stealth = Math.max(0, f.stealth - dt);
    f.buff = Math.max(0, f.buff - dt);
    f.reflect = Math.max(0, f.reflect - dt);
    f.coyote = Math.max(0, f.coyote - dt);
    f.dropT = Math.max(0, (f.dropT || 0) - dt);
    f.ledgeCd = Math.max(0, (f.ledgeCd || 0) - dt);
    f.ledgeActT = Math.max(0, (f.ledgeActT || 0) - dt);
    f.dashJumpLandT = Math.max(0, (f.dashJumpLandT || 0) - dt);
    f.dashJumpLandDropLandT = Math.max(0, (f.dashJumpLandDropLandT || 0) - dt);
    f.dashJumpLandDropLandDropLandT = Math.max(0, (f.dashJumpLandDropLandDropLandT || 0) - dt);
    f.dashJumpLandDropLandDropLandDropLandT = Math.max(0, (f.dashJumpLandDropLandDropLandDropLandT || 0) - dt);
    const shieldBefore = f.shield;
    f.shield = Math.max(0, f.shield - dt * 2);
    if (f.bubble && shieldBefore > 0 && f.shield <= 0) {
      f.bubble = 0;
      addZone(state, { x: f.x - 50, y: f.y - 50, w: 100, h: 60, life: 0.25, dmg: 12, owner: f, kind: 'slam', color: '#7ae0ff' });
    }
    if (f.poison > 0) { f.poison -= dt; f.hp -= 4 * dt; }
    if (f.burn > 0) { f.burn -= dt; f.hp -= 6 * dt; }
    if (charById(f.charId).id === 'grove-druid' && f.alive) f.hp = Math.min(f.maxHp, f.hp + 2.2 * dt);
    if (charById(f.charId).id === 'solar-cleric' && f.alive && f.buff > 0) f.hp = Math.min(f.maxHp, f.hp + 3 * dt);
    if (charById(f.charId).id === 'magma-brute' && f.hp < f.maxHp * 0.4) {
      for (const o of state.fighters) if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 50) o.burn = Math.max(o.burn, 0.3);
    }
    if (f.combo > 0) {
      f.combo -= dt;
      if (f.combo <= 0) melee(state, f, 36, f.comboDmg || 6, 110);
    }
    if ((f.echoSlash || 0) > 0) {
      f.echoSlash -= dt;
      if (f.echoSlash <= 0) melee(state, f, 42, 5, 90);
    }
    if (f.spin > 0) {
      f.spin -= dt;
      melee(state, f, 48, 5, 80);
    }
    if (charById(f.charId).id === 'ember-paladin' && f.alive && Math.abs(f.vx) > 40 && Math.random() < 0.35) {
      addZone(state, { x: f.x - 4, y: f.y - 6, w: 8, h: 6, life: 0.28, dmg: 0, owner: f, kind: 'spark', color: '#ffb347' });
      for (const o of state.fighters) {
        if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 36) o.burn = Math.max(o.burn, 0.2);
      }
    }
    if (charById(f.charId).id === 'horned-knight' && f.alive && f.onGround && f.dashT > 0 && Math.random() < 0.2) {
      addZone(state, { x: f.x - 16, y: f.y - 8, w: 32, h: 8, life: 0.16, dmg: 2, owner: f, kind: 'slam', color: '#9ad0ff' });
    }
    if (charById(f.charId).id === 'horned-knight' && f.alive) {
      const nearSpike = state.zones.some((z) => z.owner === f && (z.kind === 'hornspike' || z.kind === 'banner') && Math.abs((z.x + z.w / 2) - f.x) < 90);
      if (nearSpike) f.armor = Math.max(f.armor, 0.35);
    }
    if (charById(f.charId).id === 'ember-paladin' && f.alive) {
      const onMagma = state.zones.some((z) => z.owner === f && z.kind === 'magma' && f.x > z.x && f.x < z.x + z.w && Math.abs(f.y - (z.y + z.h)) < 20);
      if (onMagma) {
        f.armor = Math.max(f.armor, 0.4);
        f.hp = Math.min(f.maxHp, f.hp + 1.6 * dt);
      }
    }
    if (charById(f.charId).id === 'magma-brute' && f.alive) {
      const onMagma = state.zones.some((z) => z.owner === f && z.kind === 'magma' && f.x > z.x && f.x < z.x + z.w && Math.abs(f.y - (z.y + z.h)) < 20);
      if (onMagma) f.armor = Math.max(f.armor, 0.35);
    }
    if (charById(f.charId).id === 'storm-archer' && f.alive) {
      if (Math.abs(f.vx) < 18 && f.onGround) {
        f.stillT = (f.stillT || 0) + dt;
        if (f.stillT > 0.45) f.chargeShot = Math.min(1.2, (f.chargeShot || 0) + dt);
      } else {
        f.stillT = 0;
        f.chargeShot = Math.max(0, (f.chargeShot || 0) - dt * 1.6);
      }
    }
    if (charById(f.charId).id === 'frost-lancer' && f.alive) {
      const onTrail = (f.iceTrail || 0) > 0 || state.zones.some((z) => z.owner === f && (z.kind === 'freeze' || z.kind === 'icering') && Math.abs(f.x - (z.x + z.w / 2)) < 70);
      if (Math.abs(f.vx) < 18 && f.onGround && onTrail) {
        f.skateStill = (f.skateStill || 0) + dt;
        if (f.skateStill > 0.4) {
          f.skateStill = 0;
          f.iceSkate = 2.2;
          addZone(state, { x: f.x - 16, y: f.y - 6, w: 32, h: 6, life: 0.4, dmg: 0, owner: f, kind: 'spark', color: '#d7f6ff' });
        }
      } else f.skateStill = 0;
    }
    if (charById(f.charId).id === 'ember-paladin' && f.alive) {
      if (Math.abs(f.vx) < 18 && f.onGround && (f.heat || 0) >= 2 && (f.ventCd || 0) <= 0) {
        f.palStill = (f.palStill || 0) + dt;
        if (f.palStill > 0.5) {
          f.palStill = 0;
          f.ventCd = 1.4;
          f.heat = Math.max(0, (f.heat || 0) - 1);
          addZone(state, { x: f.facing > 0 ? f.x + 10 : f.x - 70, y: f.y - 36, w: 60, h: 22, life: 0.28, dmg: 6, owner: f, kind: 'pillar', color: '#ff7a2a' });
          addProj(state, { x: f.x + f.facing * 16, y: f.y - 28, vx: f.facing * 220, vy: -20, owner: f, dmg: 4, color: '#ffb347', life: 0.4, w: 8, h: 8, kind: 'ember' });
          for (const o of state.fighters) {
            if (o !== f && o.alive && Math.abs(o.x - f.x) < 78 && Math.abs(o.y - f.y) < 36 && Math.sign(o.x - f.x || f.facing) === f.facing) {
              o.burn = Math.max(o.burn, 1.2);
            }
          }
        }
      } else f.palStill = 0;
    }
    if (charById(f.charId).id === 'shadow-rogue' && f.alive) {
      const onStitch = state.zones.some((z) => z.owner === f && z.kind === 'stitch' && z.life > 0.2 && Math.abs(f.x - (z.x + z.w / 2)) < 28);
      if (onStitch && Math.abs(f.vx) < 18 && f.onGround) {
        f.stitchStill = (f.stitchStill || 0) + dt;
        if (f.stitchStill > 0.38) {
          f.stitchStill = 0;
          f.stealth = Math.max(f.stealth, 1.1);
          addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 0.8, dmg: 3, owner: f, kind: 'afterimage', color: '#c0b4ff' });
          const bleedNear = state.fighters.some((o) => o !== f && o.alive && (o.bleed || 0) > 0 && Math.abs(o.x - f.x) < 110);
          if (bleedNear) {
            addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.2, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
            f.echoSlash = Math.max(f.echoSlash || 0, 0.22);
          }
          if ((f.stealth || 0) > 0.2) {
            addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.2, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
            f.echoSlash = Math.max(f.echoSlash || 0, 0.22);
            melee(state, f, 42, 8, 140, (o) => { o.bleed = Math.max(o.bleed || 0, 2.0); });
          }
        }
      } else f.stitchStill = 0;
    }
    if (charById(f.charId).id === 'shadow-rogue' && f.alive && f.stealth > 0 && Math.abs(f.vx) > 40 && Math.random() < 0.18) {
      addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 0.28, dmg: 3, owner: f, kind: 'afterimage', color: '#c0b4ff' });
      const inVeil = state.zones.some((z) => z.owner === f && z.kind === 'smoke' && Math.abs(f.x - (z.x + z.w / 2)) < 110);
      if (inVeil) addZone(state, { x: f.x - 14, y: f.y - 38, w: 28, h: 32, life: 0.7, dmg: 3, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    }
    if (f.hp <= 0) f.alive = false;
    if (!f.alive) continue;
    if (f.remote) {
      f.anim += dt;
      continue;
    }
    const input = f.ai ? aiInput(state, f) : (state.inputs[f.id] || { ax: 0 });
    controlFighter(state, f, input, dt);
    applyLaterRosterHooks(state, f, input, dt);
    const gravMul = charById(f.charId).id === 'void-walker' ? 0.72 : 1;
    if (f.ledgeGrab) {
      f.vy = 0;
      f.vx = 0;
      f.x = f.ledgeX;
      f.y = f.ledgeY;
    } else {
      if (f.dashT <= 0) f.vy += GRAV * gravMul * dt;
      if (f.wallSliding && !f.onGround && f.vy > 160) f.vy = 160;
      if (state.arena.theme.hazard === 'wind' && f.x > 17 * TILE && f.x < 23 * TILE) f.vy -= 900 * dt;
    }
    const airborne = !f.onGround;
    if (!f.ledgeGrab) {
      collideMove(map, f, dt, slip);
      ejectFromSolids(map, f);
    }
    if (f.alive && !f.onGround && (f.prevVy || 0) < -20 && f.vy >= 0) applyJumpApex(state, f);
    f.prevVy = f.vy;
    if (f.alive && f.wasAir && f.onGround) f.landT = 0.48;
    if (charById(f.charId).id === 'horned-knight' && f.alive && f.wasAir && f.onGround && (f.chargeReady > 0 || f.dashT > 0)) {
      addZone(state, { x: f.x - 28, y: f.y - 10, w: 56, h: 10, life: 0.18, dmg: 4, owner: f, kind: 'slam', color: '#9ad0ff' });
    }
    if (charById(f.charId).id === 'horned-knight' && f.alive && f.wasAir && f.onGround && (f.bannerLeap || 0) > 0) {
      addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.2, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
      addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
      f.bannerLeap = 0;
    }
    if (charById(f.charId).id === 'horned-knight' && f.alive && f.wasAir && f.onGround && (f.leapReady || 0) > 0) {
      addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.4, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
      addZone(state, { x: f.x - 24, y: f.y - 12, w: 48, h: 12, life: 0.2, dmg: 5, owner: f, kind: 'slam', color: '#f2c43a' });
      addZone(state, { x: f.x - 46, y: f.y - 36, w: 92, h: 36, life: 0.24, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
      for (const o of state.fighters) {
        if (o !== f && o.alive && Math.hypot(o.x - f.x, o.y - f.y) < 70) {
          o.stun = Math.max(o.stun, 0.18);
          o.vx += Math.sign(o.x - f.x || 1) * 180;
          o.hornMark = Math.max(o.hornMark || 0, 1.6);
        }
      }
      f.leapReady = 0;
    }
    if (charById(f.charId).id === 'iron-golem' && f.alive && f.wasAir && f.onGround && (f.slamReady || 0) > 0) {
      addZone(state, { x: f.x - 36, y: f.y - 12, w: 72, h: 12, life: 0.2, dmg: 5, owner: f, kind: 'slam', color: '#c5ced8' });
      addProj(state, { x: f.x, y: f.y - 18, vx: f.facing * 140, vy: -80, owner: f, dmg: 3, color: '#c5ced8', grav: 500, bounce: 1, life: 0.45, w: 6, h: 6, kind: 'rock' });
      f.slamReady = 0;
    }
    if (charById(f.charId).id === 'sky-monk' && f.alive && f.wasAir && f.onGround && (f.slamReady || 0) > 0) {
      addZone(state, { x: f.x - 32, y: f.y - 16, w: 64, h: 16, life: 0.22, dmg: 4, owner: f, kind: 'spark', color: '#ffd27a' });
      f.slamReady = 0;
    }
    if (charById(f.charId).id === 'magma-brute' && f.alive && f.wasAir && f.onGround && (f.slamReady || 0) > 0) {
      addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
      f.slamReady = 0;
    }
    if (charById(f.charId).id === 'wind-dancer' && f.alive && f.wasAir && f.onGround) {
      addZone(state, { x: f.x - 28, y: f.y - 16, w: 56, h: 14, life: 0.28, dmg: 3, owner: f, kind: 'slash', color: '#b8fff4' });
    }
    if (charById(f.charId).id === 'horned-knight' && f.alive && f.wasAir && f.onGround) {
      const nearSpike = state.zones.some((z) => z.owner === f && z.kind === 'hornspike' && Math.abs((z.x + z.w / 2) - f.x) < 90);
      if (nearSpike) {
        addZone(state, { x: f.x - 8, y: f.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: f, kind: 'hornspike', color: '#f2c43a' });
        addZone(state, { x: f.x - 36, y: f.y - 28, w: 72, h: 28, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#fff6d0' });
      }
    }
    if (charById(f.charId).id === 'ember-paladin' && f.alive && f.wasAir && f.onGround) {
      const onMagma = state.zones.some((z) => z.owner === f && z.kind === 'magma' && f.x > z.x && f.x < z.x + z.w && Math.abs(f.y - (z.y + z.h)) < 22);
      if (onMagma) addZone(state, { x: f.x - 10, y: f.y - 44, w: 20, h: 44, life: 0.42, dmg: 5, owner: f, kind: 'pillar', color: '#ff7a2a' });
      if ((f.shield || 0) > 0) addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.9, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    }
    if (charById(f.charId).id === 'frost-lancer' && f.alive && f.wasAir && f.onGround && (f.iceWall || 0) > 0) {
      addZone(state, { x: f.x + f.facing * 16 - 6, y: f.y - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: f, kind: 'ice', color: '#ffffff' });
    }
    if (charById(f.charId).id === 'frost-lancer' && f.alive && f.wasAir && f.onGround && (f.iceTrail || 0) > 0) {
      addZone(state, { x: f.x + f.facing * 14 - 6, y: f.y - 28, w: 12, h: 28, life: 1.1, dmg: 3, owner: f, kind: 'ice', color: '#d7f6ff' });
    }
    if (charById(f.charId).id === 'shadow-rogue' && f.alive && f.wasAir && f.onGround) {
      const landOnStitch = state.zones.some((z) => z.owner === f && z.kind === 'stitch' && z.life > 0.2 && Math.abs(f.x - (z.x + z.w / 2)) < 28);
      if (landOnStitch) {
        f.stealth = Math.max(f.stealth, 1.05);
        addZone(state, { x: f.x - 18, y: f.y - 42, w: 36, h: 38, life: 1.2, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
      }
    }
    if (charById(f.charId).id === 'storm-archer' && f.alive && f.wasAir && f.onGround && (f.chargeShot || 0) > 0.7) {
      addZone(state, { x: f.x - 22, y: f.y - 12, w: 44, h: 12, life: 1.4, dmg: 4, owner: f, kind: 'bolt', color: '#ffe56a' });
    }
    if (charById(f.charId).id === 'storm-archer' && f.alive && f.wasAir && f.onGround && (f.stormBuff || 0) > 0) {
      addZone(state, { x: f.x - 22, y: f.y - 12, w: 44, h: 12, life: 1.3, dmg: 4, owner: f, kind: 'bolt', color: '#ffffff' });
    }
    if (charById(f.charId).id === 'shadow-rogue' && f.alive && f.wasAir && f.onGround && (f.stealth || 0) > 0) {
      addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.1, dmg: 4, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    }
    if (charById(f.charId).id === 'shadow-rogue' && f.alive && f.wasAir && f.onGround) {
      const bleedNear = state.fighters.some((o) => o !== f && o.alive && (o.bleed || 0) > 0 && Math.abs(o.x - f.x) < 90);
      if (bleedNear) addZone(state, { x: f.x - 16, y: f.y - 40, w: 32, h: 36, life: 1.0, dmg: 3, owner: f, kind: 'afterimage', color: '#ff8aa8' });
    }
    if (charById(f.charId).id === 'grove-druid' && f.alive && f.wasAir && f.onGround) {
      addZone(state, { x: f.x - 20, y: f.y - 16, w: 40, h: 16, life: 0.4, dmg: 2, owner: f, kind: 'pollen', color: '#b6ff7a' });
    }
    if (charById(f.charId).id === 'iron-golem' && f.alive && f.wasAir && f.onGround) {
      addZone(state, { x: f.x - 28, y: f.y - 12, w: 56, h: 12, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
    }
    if (charById(f.charId).id === 'sky-monk' && f.alive && f.wasAir && f.onGround) {
      addZone(state, { x: f.x - 22, y: f.y - 18, w: 44, h: 16, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
    }
    if (charById(f.charId).id === 'tide-mage' && f.alive && f.wasAir && f.onGround) {
      addZone(state, { x: f.x - 20, y: f.y - 12, w: 40, h: 12, life: 0.7, dmg: 2, owner: f, kind: 'freeze', color: '#7ae0ff' });
    }
    if (charById(f.charId).id === 'bone-reaper' && f.alive && f.wasAir && f.onGround) {
      addZone(state, { x: f.x - 22, y: f.y - 28, w: 44, h: 24, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
    }
    if (charById(f.charId).id === 'crystal-guard' && f.alive && f.wasAir && f.onGround) {
      addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
    }
    if (charById(f.charId).id === 'venom-assassin' && f.alive && f.wasAir && f.onGround) {
      addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
    }
    if (charById(f.charId).id === 'solar-cleric' && f.alive && f.wasAir && f.onGround) {
      addZone(state, { x: f.x - 16, y: f.y - 12, w: 32, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
    }
    if (charById(f.charId).id === 'gear-tinker' && f.alive && f.wasAir && f.onGround) {
      addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
    }
    if (charById(f.charId).id === 'magma-brute' && f.alive && f.wasAir && f.onGround) {
      addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    }
    if (charById(f.charId).id === 'phantom-bard' && f.alive && f.wasAir && f.onGround) {
      addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#f0a0ff', bounce: 1, grav: 160, life: 0.5 });
    }
    if (charById(f.charId).id === 'void-walker' && f.alive && f.wasAir && f.onGround) {
      addZone(state, { x: f.x - 16, y: f.y - 32, w: 32, h: 26, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#9a7aff' });
    }
    if (charById(f.charId).id === 'bloom-alchemist' && f.alive && f.wasAir && f.onGround) {
      addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#9dffb0', grav: 600, life: 0.5, kind: 'flask' });
    }
    if (charById(f.charId).id === 'crown-sovereign' && f.alive && f.wasAir && f.onGround) {
      addZone(state, { x: f.x - 24, y: f.y - 16, w: 48, h: 14, life: 0.2, dmg: 3, owner: f, kind: 'slam', color: '#ffe27a' });
    }
    if (charById(f.charId).id === 'grove-druid' && f.alive && f.wasAir && f.onGround) {
      const seedling = state.zones.some((z) => z.owner === f && z.kind === 'heal' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
      if (seedling) addZone(state, { x: f.x - 28, y: f.y - 20, w: 56, h: 20, life: 0.4, dmg: 3, owner: f, kind: 'pollen', color: '#b6ff7a' });
    }
    if (charById(f.charId).id === 'iron-golem' && f.alive && f.wasAir && f.onGround && (f.armor || 0) > 0.3) {
      addZone(state, { x: f.x - 32, y: f.y - 14, w: 64, h: 14, life: 0.2, dmg: 4, owner: f, kind: 'slam', color: '#c5ced8' });
    }
    if (charById(f.charId).id === 'sky-monk' && f.alive && f.wasAir && f.onGround && f.jumps >= 3) {
      addZone(state, { x: f.x - 24, y: f.y - 20, w: 48, h: 18, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffd27a' });
    }
    if (charById(f.charId).id === 'tide-mage' && f.alive && f.wasAir && f.onGround) {
      const puddle = state.zones.some((z) => z.owner === f && z.kind === 'freeze' && Math.abs(f.x - (z.x + z.w / 2)) < 70);
      if (puddle) addZone(state, { x: f.x - 24, y: f.y - 14, w: 48, h: 14, life: 0.24, dmg: 3, owner: f, kind: 'bolt', color: '#7ae0ff' });
    }
    if (charById(f.charId).id === 'bone-reaper' && f.alive && f.wasAir && f.onGround && f.hp < f.maxHp * 0.4) {
      addZone(state, { x: f.x - 24, y: f.y - 30, w: 48, h: 26, life: 0.24, dmg: 3, owner: f, kind: 'smoke', color: '#c9f0a8' });
    }
    if (charById(f.charId).id === 'crystal-guard' && f.alive && f.wasAir && f.onGround && (f.shield || 0) > 0) {
      addProj(state, { x: f.x, y: f.y - 20, vx: f.facing * 180, vy: -40, owner: f, dmg: 3, color: '#9af0ff', life: 0.35, w: 6, h: 6, bounce: 1 });
    }
    if (charById(f.charId).id === 'venom-assassin' && f.alive && f.wasAir && f.onGround) {
      const poisoned = state.fighters.some((o) => o !== f && o.alive && (o.poison || 0) > 0 && Math.abs(o.x - f.x) < 90);
      if (poisoned) addZone(state, { x: f.x - 18, y: f.y - 14, w: 36, h: 14, life: 0.8, dmg: 2, owner: f, kind: 'pollen', color: '#9dff6a' });
    }
    if (charById(f.charId).id === 'solar-cleric' && f.alive && f.wasAir && f.onGround && (f.buff || 0) > 0) {
      addZone(state, { x: f.x - 18, y: f.y - 12, w: 36, h: 12, life: 0.8, dmg: 0, owner: f, kind: 'heal', color: '#ffe98a' });
    }
    if (charById(f.charId).id === 'gear-tinker' && f.alive && f.wasAir && f.onGround) {
      const nearTurret = state.turrets.some((t) => t.owner === f && Math.abs(t.x - f.x) < 90);
      if (nearTurret) addZone(state, { x: f.x - 16, y: f.y - 10, w: 32, h: 10, life: 0.2, dmg: 3, owner: f, kind: 'spark', color: '#ffcc66' });
    }
    if (charById(f.charId).id === 'wind-dancer' && f.alive && f.wasAir && f.onGround) {
      const nearTwister = state.tornadoes.some((tw) => tw.owner === f && Math.abs(tw.x - f.x) < 90);
      if (nearTwister) addZone(state, { x: f.x - 24, y: f.y - 18, w: 48, h: 16, life: 0.24, dmg: 3, owner: f, kind: 'slash', color: '#ffffff' });
    }
    if (charById(f.charId).id === 'magma-brute' && f.alive && f.wasAir && f.onGround && f.hp < f.maxHp * 0.4) {
      addZone(state, { x: f.x - 20, y: f.y - 10, w: 40, h: 10, life: 0.8, dmg: 3, owner: f, kind: 'magma', color: '#ff7a2a' });
    }
    if (charById(f.charId).id === 'phantom-bard' && f.alive && f.wasAir && f.onGround) {
      const slowed = state.fighters.some((o) => o !== f && o.alive && (o.slow || 0) > 0.2 && Math.abs(o.x - f.x) < 100);
      if (slowed) addProj(state, { x: f.x, y: f.y - 24, vx: f.facing * 180, vy: -70, owner: f, dmg: 3, color: '#ffe08a', bounce: 1, grav: 160, life: 0.5 });
    }
    if (charById(f.charId).id === 'void-walker' && f.alive && f.wasAir && f.onGround) {
      addZone(state, { x: f.x - 18, y: f.y - 34, w: 36, h: 28, life: 0.26, dmg: 3, owner: f, kind: 'well', color: '#7af0ff' });
    }
    if (charById(f.charId).id === 'bloom-alchemist' && f.alive && f.wasAir && f.onGround) {
      const mist = state.zones.some((z) => z.owner === f && z.kind === 'pollen' && Math.abs(f.x - (z.x + z.w / 2)) < 80);
      if (mist) addProj(state, { x: f.x, y: f.y - 26, vx: f.facing * 140, vy: -130, owner: f, dmg: 3, color: '#ffb0d0', grav: 600, life: 0.5, kind: 'flask' });
    }
    if (charById(f.charId).id === 'crown-sovereign' && f.alive && f.wasAir && f.onGround) {
      const nearBanner = state.zones.some((z) => z.owner === f && z.kind === 'banner' && Math.abs((z.x + z.w / 2) - f.x) < 110);
      if (nearBanner) addZone(state, { x: f.x - 28, y: f.y - 18, w: 56, h: 16, life: 0.22, dmg: 4, owner: f, kind: 'slam', color: '#ffe27a' });
    }
    if (f.alive && f.wasAir && f.onGround && f.fastFalling) applyFastFallLand(state, f);
    if (f.alive && f.wasAir && f.onGround && f.dropLandReady) applyDropThroughLand(state, f);
    if (f.alive && f.wasAir && f.onGround && f.dashJumpLandDropReady) {
      applyDashJumpLandDropLand(state, f);
      f.dashJumpLandDropLandT = 0.32;
    }
    if (f.alive && f.wasAir && f.onGround && f.dashJumpLandDropLandDropReady) {
      applyDashJumpLandDropLandDropLand(state, f);
      f.dashJumpLandDropLandDropLandT = 0.32;
    }
    if (f.alive && f.wasAir && f.onGround && f.dashJumpLandDropLandDropLandDropReady) {
      applyDashJumpLandDropLandDropLandDropLand(state, f);
      f.dashJumpLandDropLandDropLandDropLandT = 0.32;
    }
    if (f.alive && f.wasAir && f.onGround && f.dashJumpReady) {
      applyDashJumpLand(state, f);
      f.dashJumpLandT = 0.32;
    }
    if (f.onGround) {
      f.fastFalling = false;
      f.dropLandReady = false;
      f.wallSliding = false;
      f.ledgeGrab = 0;
      f.dashJumpReady = false;
      f.dashJumpLandDropReady = false;
      f.dashJumpLandDropLandDropReady = false;
      f.dashJumpLandDropLandDropLandDropReady = false;
    }
    f.wasAir = airborne;
    const edgePad = 112;
    const minX = TILE + edgePad;
    const maxX = VIEW_W - TILE - edgePad;
    if (f.x < minX) { f.x = minX; f.wall = -1; }
    if (f.x > maxX) { f.x = maxX; f.wall = 1; }
    if (f.x <= minX + 0.5) f.wall = -1;
    if (f.x >= maxX - 0.5) f.wall = 1;
    if (state.arena.theme.hazard === 'lava' && tileKind(map, f.x, f.y + 1) === 8) {
      f.burn = Math.max(f.burn, 0.25);
    }
    if (f.y > VIEW_H + 40) {
      f.hp -= 20;
      const pts = spawnPoints(state.arena);
      const sp = settleSpawn(state.arena.map, pts[Math.abs(Math.floor(f.x / TILE)) % pts.length], f.h);
      f.x = sp.x; f.y = sp.y; f.vy = 0;
      f.invuln = Math.max(f.invuln, 0.8);
      if (f.hp <= 0) f.alive = false;
    }
    f.anim += dt;
    const moving = Math.abs(f.vx) > 20;
    if (f.slashT > 0) f.pose = f.pose === 'skill' ? 'skill' : 'slash';
    else if (f.dashT > 0) f.pose = 'dash';
    else if (!f.onGround) f.pose = 'jump';
    else f.pose = moving ? 'run' : 'idle';
    if (state.inputs[f.id]) {
      state.inputs[f.id].jump = false;
      state.inputs[f.id].dash = false;
      state.inputs[f.id].atk = false;
      state.inputs[f.id].skill = false;
      state.inputs[f.id].ult = false;
    }
  }

  for (let i = 0; i < state.fighters.length; i++) {
    const a = state.fighters[i];
    if (!a.alive) continue;
    for (let j = i + 1; j < state.fighters.length; j++) {
      const b = state.fighters[j];
      if (!b.alive) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const minX = 118;
      if (Math.abs(dx) < minX && Math.abs(dy) < 52) {
        const gap = minX - Math.abs(dx);
        const dir = dx === 0 ? (i % 2 === 0 ? 1 : -1) : Math.sign(dx);
        const step = Math.min(10, gap);
        if (a.local && !b.local) b.x += dir * step;
        else if (b.local && !a.local) a.x -= dir * step;
        else {
          a.x -= dir * Math.min(8, gap * 0.5);
          b.x += dir * Math.min(8, gap * 0.5);
        }
        ejectFromSolids(map, a);
        ejectFromSolids(map, b);
      } else if (Math.abs(dx) < 64 && Math.abs(dy) < 120) {
        const dir = dx === 0 ? (i % 2 === 0 ? 1 : -1) : Math.sign(dx);
        a.x -= dir * 10;
        b.x += dir * 10;
        ejectFromSolids(map, a);
        ejectFromSolids(map, b);
      }
    }
  }
  for (const f of state.fighters) {
    if (!f.alive) continue;
    f.x = Math.max(TILE + 96, Math.min(VIEW_W - TILE - 96, f.x));
  }

  for (const p of state.projectiles) {
    p.life -= dt;
    p.vy += (p.grav || 0) * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.kind === 'shield' && p.owner && p.owner.alive && !p.spikeHit) {
      const spike = state.zones.find((z) => z.owner === p.owner && z.kind === 'hornspike' && z.life > 0 && p.x > z.x - 8 && p.x < z.x + z.w + 8 && p.y > z.y - 8 && p.y < z.y + z.h + 8);
      if (spike) {
        p.spikeHit = 1;
        addZone(state, { x: spike.x - 16, y: spike.y - 10, w: 48, h: 40, life: 0.24, dmg: 7, owner: p.owner, kind: 'slam', color: '#f2c43a' });
        spike.life = 0;
        p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
        addZone(state, { x: p.owner.x - 44, y: p.owner.y - 40, w: 88, h: 36, life: 0.2, dmg: 5, owner: p.owner, kind: 'slam', color: '#fff6d0' });
      }
    }
    if (p.kind === 'shield' && p.owner && p.owner.alive) {
      if (!p.returning && p.life < 0.38) {
        p.returning = 1;
        p.vx = Math.sign((p.owner.x - p.x) || -p.owner.facing) * 460;
        p.vy = 0;
        p.bounce = 0;
      }
      if (p.returning) {
        p.vx = Math.sign((p.owner.x - p.x) || 1) * 460;
        p.y += ((p.owner.y - 34) - p.y) * 0.18;
        if (Math.abs(p.x - p.owner.x) < 22 && Math.abs(p.y - (p.owner.y - 34)) < 28) {
          p.life = 0;
          p.owner.armor = Math.max(p.owner.armor || 0, 0.9);
          p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
          const cage = state.zones.filter((z) => z.owner === p.owner && z.kind === 'hornspike' && z.life > 0);
          addZone(state, { x: p.owner.x - 8, y: p.owner.y - 30, w: 16, h: 30, life: 2.1, dmg: 4, owner: p.owner, kind: 'hornspike', color: '#f2c43a' });
          addZone(state, { x: p.owner.x - 28, y: p.owner.y - 28, w: 56, h: 24, life: 0.18, dmg: 4, owner: p.owner, kind: 'slam', color: '#d9e4f5' });
          if (cage.length >= 2) {
            for (const z of cage) {
              addZone(state, { x: z.x - 16, y: z.y - 10, w: 48, h: 40, life: 0.26, dmg: 7, owner: p.owner, kind: 'slam', color: '#f2c43a' });
              z.life = 0;
            }
            addZone(state, { x: p.owner.x - 56, y: p.owner.y - 48, w: 112, h: 48, life: 0.24, dmg: 6, owner: p.owner, kind: 'slam', color: '#fff6d0' });
            for (const o of state.fighters) {
              if (o !== p.owner && o.alive && Math.hypot(o.x - p.owner.x, o.y - p.owner.y) < 90) {
                o.stun = Math.max(o.stun, 0.2);
                o.hornMark = Math.max(o.hornMark || 0, 1.8);
              }
            }
          }
          const banner = state.zones.find((z) => z.owner === p.owner && z.kind === 'banner' && z.life > 0 && Math.abs((z.x + z.w / 2) - p.owner.x) < 120);
          if (banner) {
            banner.life = Math.max(banner.life, 2.6);
            p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
            p.owner.buff = Math.max(p.owner.buff || 0, 1.2);
            addZone(state, { x: p.owner.x - 48, y: p.owner.y - 46, w: 96, h: 42, life: 0.22, dmg: 5, owner: p.owner, kind: 'slam', color: '#fff6d0' });
          }
          const nearSpike = state.zones.find((z) => z.owner === p.owner && z.kind === 'hornspike' && z.life > 0 && Math.abs((z.x + z.w / 2) - p.owner.x) < 96);
          if (nearSpike) {
            addZone(state, { x: nearSpike.x - 16, y: nearSpike.y - 10, w: 48, h: 40, life: 0.24, dmg: 7, owner: p.owner, kind: 'slam', color: '#f2c43a' });
            nearSpike.life = 0;
            p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
            addZone(state, { x: p.owner.x - 44, y: p.owner.y - 40, w: 88, h: 36, life: 0.2, dmg: 5, owner: p.owner, kind: 'slam', color: '#fff6d0' });
          }
          const markedFoe = state.fighters.find((o) => o !== p.owner && o.alive && (o.hornMark || 0) > 0 && Math.abs(o.x - p.owner.x) < 110);
          if (markedFoe) {
            markedFoe.hornMark = 0;
            markedFoe.vy = -320;
            markedFoe.stun = Math.max(markedFoe.stun, 0.22);
            p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
            addZone(state, { x: markedFoe.x - 18, y: markedFoe.y - 36, w: 36, h: 30, life: 0.22, dmg: 7, owner: p.owner, kind: 'slam', color: '#f2c43a' });
            addZone(state, { x: p.owner.x - 48, y: p.owner.y - 42, w: 96, h: 38, life: 0.2, dmg: 5, owner: p.owner, kind: 'slam', color: '#fff6d0' });
          }
          const bannerSpike = state.zones.find((z) => z.owner === p.owner && z.kind === 'hornspike' && z.life > 0);
          const nearBannerCatch = state.zones.some((z) => z.owner === p.owner && z.kind === 'banner' && z.life > 0 && Math.abs((z.x + z.w / 2) - p.owner.x) < 120);
          if (bannerSpike && nearBannerCatch) {
            addZone(state, { x: bannerSpike.x - 16, y: bannerSpike.y - 10, w: 48, h: 40, life: 0.26, dmg: 7, owner: p.owner, kind: 'slam', color: '#f2c43a' });
            bannerSpike.life = 0;
            p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
            addZone(state, { x: p.owner.x - 52, y: p.owner.y - 44, w: 104, h: 40, life: 0.22, dmg: 5, owner: p.owner, kind: 'slam', color: '#fff6d0' });
          }
          const slowedFoe = state.fighters.find((o) => o !== p.owner && o.alive && (o.slow || 0) > 0.3 && Math.abs(o.x - p.owner.x) < 110);
          if (slowedFoe) {
            addZone(state, { x: slowedFoe.x - 8, y: slowedFoe.y - 30, w: 16, h: 30, life: 2.0, dmg: 4, owner: p.owner, kind: 'hornspike', color: '#f2c43a' });
            p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
            addZone(state, { x: p.owner.x - 48, y: p.owner.y - 42, w: 96, h: 38, life: 0.2, dmg: 5, owner: p.owner, kind: 'slam', color: '#fff6d0' });
          }
          const frozenFoe = state.fighters.find((o) => o !== p.owner && o.alive && (o.freeze || 0) > 0 && Math.abs(o.x - p.owner.x) < 110);
          if (frozenFoe) {
            addZone(state, { x: frozenFoe.x - 8, y: frozenFoe.y - 30, w: 16, h: 30, life: 2.1, dmg: 4, owner: p.owner, kind: 'hornspike', color: '#fff6d0' });
            p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
            addZone(state, { x: p.owner.x - 48, y: p.owner.y - 42, w: 96, h: 38, life: 0.2, dmg: 5, owner: p.owner, kind: 'slam', color: '#fff6d0' });
          }
          const burningFoe = state.fighters.find((o) => o !== p.owner && o.alive && (o.burn || 0) > 0.3 && Math.abs(o.x - p.owner.x) < 110);
          if (burningFoe) {
            addZone(state, { x: burningFoe.x - 8, y: burningFoe.y - 30, w: 16, h: 30, life: 2.1, dmg: 4, owner: p.owner, kind: 'hornspike', color: '#f2c43a' });
            p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
            addZone(state, { x: p.owner.x - 48, y: p.owner.y - 42, w: 96, h: 38, life: 0.2, dmg: 5, owner: p.owner, kind: 'slam', color: '#fff6d0' });
          }
          const poisonedFoe = state.fighters.find((o) => o !== p.owner && o.alive && (o.poison || 0) > 0.4 && Math.abs(o.x - p.owner.x) < 110);
          if (poisonedFoe) {
            addZone(state, { x: poisonedFoe.x - 8, y: poisonedFoe.y - 30, w: 16, h: 30, life: 2.1, dmg: 4, owner: p.owner, kind: 'hornspike', color: '#9dff6a' });
            p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
            addZone(state, { x: p.owner.x - 48, y: p.owner.y - 42, w: 96, h: 38, life: 0.2, dmg: 5, owner: p.owner, kind: 'slam', color: '#fff6d0' });
          }
          const airborneFoe = state.fighters.find((o) => o !== p.owner && o.alive && !o.onGround && Math.abs(o.x - p.owner.x) < 110);
          if (airborneFoe) {
            addZone(state, { x: airborneFoe.x - 8, y: airborneFoe.y - 30, w: 16, h: 30, life: 2.1, dmg: 4, owner: p.owner, kind: 'hornspike', color: '#9ad0ff' });
            p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
            addZone(state, { x: p.owner.x - 48, y: p.owner.y - 42, w: 96, h: 38, life: 0.2, dmg: 5, owner: p.owner, kind: 'slam', color: '#fff6d0' });
          }
          if (nearArenaWall(p.owner)) {
            addZone(state, { x: p.owner.x - 8, y: p.owner.y - 30, w: 16, h: 30, life: 2.1, dmg: 4, owner: p.owner, kind: 'hornspike', color: '#d9e4f5' });
            p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
            addZone(state, { x: p.owner.x - 48, y: p.owner.y - 42, w: 96, h: 38, life: 0.2, dmg: 5, owner: p.owner, kind: 'slam', color: '#fff6d0' });
          }
          if (standingOnThinPlatform(state.arena.map, p.owner)) {
            addZone(state, { x: p.owner.x - 8, y: p.owner.y - 30, w: 16, h: 30, life: 2.1, dmg: 4, owner: p.owner, kind: 'hornspike', color: '#f2c43a' });
            p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
            addZone(state, { x: p.owner.x - 48, y: p.owner.y - 42, w: 96, h: 38, life: 0.2, dmg: 5, owner: p.owner, kind: 'slam', color: '#fff6d0' });
          }
          if (hangingOnLedge(p.owner)) {
            addZone(state, { x: p.owner.x - 8, y: p.owner.y - 30, w: 16, h: 30, life: 2.1, dmg: 4, owner: p.owner, kind: 'hornspike', color: '#fff6d0' });
            p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
            addZone(state, { x: p.owner.x - 48, y: p.owner.y - 42, w: 96, h: 38, life: 0.2, dmg: 5, owner: p.owner, kind: 'slam', color: '#f2c43a' });
          }
          const guardedCatch = nearbyGuardedFoe(state, p.owner, 110);
          if (guardedCatch) {
            guardedCatch.shield = Math.max(0, (guardedCatch.shield || 0) - 8);
            addZone(state, { x: guardedCatch.x - 8, y: guardedCatch.y - 30, w: 16, h: 30, life: 2.1, dmg: 4, owner: p.owner, kind: 'hornspike', color: '#d9e4f5' });
            p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
            addZone(state, { x: p.owner.x - 48, y: p.owner.y - 42, w: 96, h: 38, life: 0.2, dmg: 5, owner: p.owner, kind: 'slam', color: '#fff6d0' });
          }
          const dashingCatch = nearbyDashingFoe(state, p.owner, 110);
          if (dashingCatch) {
            dashingCatch.dashT = 0;
            addZone(state, { x: dashingCatch.x - 8, y: dashingCatch.y - 30, w: 16, h: 30, life: 2.1, dmg: 4, owner: p.owner, kind: 'hornspike', color: '#f2c43a' });
            p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
            addZone(state, { x: p.owner.x - 48, y: p.owner.y - 42, w: 96, h: 38, life: 0.2, dmg: 5, owner: p.owner, kind: 'slam', color: '#fff6d0' });
          }
          const attackingCatch = nearbyAttackingFoe(state, p.owner, 110);
          if (attackingCatch) {
            attackingCatch.slashT = 0;
            addZone(state, { x: attackingCatch.x - 8, y: attackingCatch.y - 30, w: 16, h: 30, life: 2.1, dmg: 4, owner: p.owner, kind: 'hornspike', color: '#fff6d0' });
            p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
            addZone(state, { x: p.owner.x - 48, y: p.owner.y - 42, w: 96, h: 38, life: 0.2, dmg: 5, owner: p.owner, kind: 'slam', color: '#f2c43a' });
          }
          const skillCatch = nearbySkillFoe(state, p.owner, 110);
          if (skillCatch) {
            skillCatch.skillCastT = 0;
            addZone(state, { x: skillCatch.x - 8, y: skillCatch.y - 30, w: 16, h: 30, life: 2.1, dmg: 4, owner: p.owner, kind: 'hornspike', color: '#9ad0ff' });
            p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
            addZone(state, { x: p.owner.x - 48, y: p.owner.y - 42, w: 96, h: 38, life: 0.2, dmg: 5, owner: p.owner, kind: 'slam', color: '#fff6d0' });
          }
          const ultCatch = nearbyUltFoe(state, p.owner, 110);
          if (ultCatch) {
            ultCatch.ultCastT = 0;
            addZone(state, { x: ultCatch.x - 8, y: ultCatch.y - 30, w: 16, h: 30, life: 2.1, dmg: 4, owner: p.owner, kind: 'hornspike', color: '#f2c43a' });
            p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
            addZone(state, { x: p.owner.x - 48, y: p.owner.y - 42, w: 96, h: 38, life: 0.2, dmg: 5, owner: p.owner, kind: 'slam', color: '#9ad0ff' });
          }
          const landedCatch = nearbyLandedFoe(state, p.owner, 110);
          if (landedCatch) {
            landedCatch.landT = 0;
            addZone(state, { x: landedCatch.x - 8, y: landedCatch.y - 30, w: 16, h: 30, life: 2.1, dmg: 4, owner: p.owner, kind: 'hornspike', color: '#fff6d0' });
            p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
            addZone(state, { x: p.owner.x - 48, y: p.owner.y - 42, w: 96, h: 38, life: 0.2, dmg: 5, owner: p.owner, kind: 'slam', color: '#f2c43a' });
          }
        }
      }
    }
    if (p.charged && p.owner && charById(p.owner.charId).id === 'storm-archer' && !p.trapBoost) {
      const trap = state.zones.find((z) => z.owner === p.owner && z.kind === 'bolt' && z.dmg > 0 && p.x > z.x && p.x < z.x + z.w && p.y > z.y && p.y < z.y + z.h);
      if (trap) {
        p.trapBoost = 1;
        p.pierce = (p.pierce || 0) + 1;
        p.dmg += 3;
        addZone(state, { x: p.x - 10, y: p.y - 16, w: 20, h: 20, life: 0.16, dmg: 0, owner: p.owner, kind: 'spark', color: '#ffffff' });
      }
    }
    const iceWall = state.zones.find((z) => z.kind === 'pillar' && z.owner && charById(z.owner.charId).id === 'frost-lancer' && p.owner !== z.owner && p.x > z.x && p.x < z.x + z.w && p.y > z.y && p.y < z.y + z.h);
    if (iceWall) {
      p.vx *= -1;
      p.owner = iceWall.owner;
      p.x += Math.sign(p.vx || 1) * 10;
      addZone(state, { x: p.x - 8, y: p.y - 8, w: 16, h: 16, life: 0.16, dmg: 0, owner: iceWall.owner, kind: 'spark', color: '#d7f6ff' });
    } else if (solidAt(map, p.x, p.y)) {
      if (p.kind === 'coal' && p.owner) {
        addZone(state, { x: p.x - 22, y: p.y - 8, w: 44, h: 12, life: 1.1, dmg: 3, owner: p.owner, kind: 'magma', color: '#ff7a2a' });
        const onOwnMagma = state.zones.some((z) => z.owner === p.owner && z.kind === 'magma' && p.x > z.x && p.x < z.x + z.w && Math.abs(p.y - (z.y + z.h)) < 28);
        if (onOwnMagma) {
          addZone(state, { x: p.x - 10, y: p.y - 48, w: 20, h: 48, life: 0.46, dmg: 6, owner: p.owner, kind: 'pillar', color: '#ffb347' });
        }
        addZone(state, { x: p.x - 10, y: p.y - 52, w: 20, h: 52, life: 0.48, dmg: 6, owner: p.owner, kind: 'pillar', color: '#fff1c2' });
      }
      if (p.bounce > 0) {
        p.vx *= -1;
        p.bounce -= 1;
        if (p.kind === 'arrow' && p.owner && charById(p.owner.charId).id === 'storm-archer' && !p.splitOnce) {
          p.splitOnce = 1;
          addProj(state, { x: p.x, y: p.y - 6, vx: p.vx * 0.82, vy: -90, owner: p.owner, dmg: 4, color: '#ffe56a', life: 0.55, kind: 'arrow', w: 10, h: 3, bounce: 0 });
          addProj(state, { x: p.x, y: p.y + 4, vx: p.vx * 0.82, vy: 70, owner: p.owner, dmg: 4, color: '#c9b6ff', life: 0.55, kind: 'arrow', w: 10, h: 3, bounce: 0 });
        }
        if (p.charged && p.owner && charById(p.owner.charId).id === 'storm-archer') {
          addZone(state, { x: p.x - 26, y: p.y - 12, w: 52, h: 12, life: 1.4, dmg: 4, owner: p.owner, kind: 'bolt', color: '#d9e4f5' });
        }
      } else p.life = 0;
    }
    if (p.life <= 0) continue;
    for (const o of state.fighters) {
      if (!o.alive || o === p.owner) continue;
      if (Math.abs(o.x - p.x) < 18 && Math.abs(o.y - 24 - p.y) < 28) {
        if (o.reflect > 0) {
          p.vx *= -1;
          p.owner = o;
          if (charById(o.charId).id === 'crystal-guard') {
            o.hp = Math.min(o.maxHp, o.hp + 2);
            addProj(state, { x: o.x, y: o.y - 24, vx: o.facing * 220, vy: -40, owner: o, dmg: 3, color: '#9af0ff', life: 0.4, w: 6, h: 6, bounce: 1 });
          }
        }
        else {
          hurt(o, p.dmg, p.owner, 140);
          if (p.kind === 'shield' && p.owner && charById(p.owner.charId).id === 'horned-knight' && (o.hornMark || 0) > 0) {
            o.hornMark = 0;
            o.vy = -300;
            o.stun = Math.max(o.stun, 0.2);
            p.owner.lionRoar = Math.max(p.owner.lionRoar || 0, 1.4);
            addZone(state, { x: o.x - 18, y: o.y - 36, w: 36, h: 30, life: 0.22, dmg: 7, owner: p.owner, kind: 'slam', color: '#f2c43a' });
            addZone(state, { x: p.owner.x - 48, y: p.owner.y - 42, w: 96, h: 38, life: 0.2, dmg: 5, owner: p.owner, kind: 'slam', color: '#fff6d0' });
          }
          if (p.kind === 'poison' || p.kind === 'flask') o.poison = Math.max(o.poison, 2);
          if (p.owner && charById(p.owner.charId).id === 'tide-mage' && (o.slow || 0) > 0.2) {
            addZone(state, { x: o.x - 20, y: o.y - 16, w: 40, h: 16, life: 0.7, dmg: 3, owner: p.owner, kind: 'freeze', color: '#7ae0ff' });
          }
          if (p.owner && charById(p.owner.charId).id === 'tide-mage') {
            addZone(state, { x: o.x - 16, y: o.y - 18, w: 32, h: 16, life: 0.22, dmg: 2, owner: p.owner, kind: 'bolt', color: '#b8f4ff' });
          }
          if (p.owner && charById(p.owner.charId).id === 'solar-cleric' && p.owner.hp < p.owner.maxHp * 0.5) {
            p.owner.hp = Math.min(p.owner.maxHp, p.owner.hp + 3);
          }
          if (p.owner && charById(p.owner.charId).id === 'solar-cleric') {
            addZone(state, { x: o.x - 16, y: o.y - 14, w: 32, h: 12, life: 0.8, dmg: 0, owner: p.owner, kind: 'heal', color: '#ffe98a' });
          }
          if (p.owner && charById(p.owner.charId).id === 'phantom-bard' && (o.slow || 0) > 0.2) {
            addProj(state, { x: o.x, y: o.y - 28, vx: -p.vx * 0.5, vy: -80, owner: p.owner, dmg: 3, color: '#ffe08a', bounce: 1, grav: 160, life: 0.6 });
            o.dashT = 0;
            o.stun = Math.max(o.stun, 0.12);
          }
          if (p.owner && charById(p.owner.charId).id === 'void-walker') {
            o.vx += Math.sign(p.owner.x - o.x) * 80;
            addZone(state, { x: o.x - p.owner.facing * 18 - 10, y: o.y - 36, w: 20, h: 20, life: 0.28, dmg: 3, owner: p.owner, kind: 'well', color: '#7af0ff' });
          }
          if (p.kind === 'flask' && p.owner && charById(p.owner.charId).id === 'bloom-alchemist' && (o.poison || 0) > 0.4) {
            addZone(state, { x: o.x - 22, y: o.y - 28, w: 44, h: 28, life: 0.7, dmg: 4, owner: p.owner, kind: 'pollen', color: '#9dffb0' });
            addProj(state, { x: o.x, y: o.y - 24, vx: p.owner.facing * 140, vy: -120, owner: p.owner, dmg: 3, color: '#ffb0d0', grav: 560, life: 0.5, kind: 'flask' });
          }
          if (p.kind === 'ember') o.burn = Math.max(o.burn, 1.1);
          if (p.kind === 'coal') {
            const alreadyBurning = (o.burn || 0) > 0.3;
            o.burn = Math.max(o.burn, 1.6);
            addZone(state, { x: o.x - 22, y: o.y - 12, w: 44, h: 12, life: 1.2, dmg: 4, owner: p.owner, kind: 'magma', color: '#ff7a2a' });
            const coalOnMagma = state.zones.some((z) => z.owner === p.owner && z.kind === 'magma' && o.x > z.x && o.x < z.x + z.w && Math.abs(o.y - (z.y + z.h)) < 24);
            if (coalOnMagma) {
              addZone(state, { x: o.x - 10, y: o.y - 48, w: 20, h: 48, life: 0.46, dmg: 6, owner: p.owner, kind: 'pillar', color: '#ff7a2a' });
            }
            if (alreadyBurning) {
              addZone(state, { x: o.x - 10, y: o.y - 52, w: 20, h: 52, life: 0.48, dmg: 6, owner: p.owner, kind: 'pillar', color: '#fff1c2' });
              o.burn = Math.max(o.burn, 2.0);
            }
            if ((o.slow || 0) > 0.3) {
              addZone(state, { x: o.x - 28, y: o.y - 12, w: 56, h: 12, life: 1.3, dmg: 4, owner: p.owner, kind: 'magma', color: '#ffb347' });
            }
            if ((o.stun || 0) > 0.12) {
              addZone(state, { x: o.x - 10, y: o.y - 52, w: 20, h: 52, life: 0.48, dmg: 6, owner: p.owner, kind: 'pillar', color: '#fff1c2' });
              o.burn = Math.max(o.burn, 2.0);
            }
            if ((o.freeze || 0) > 0) {
              addZone(state, { x: o.x - 10, y: o.y - 52, w: 20, h: 52, life: 0.5, dmg: 6, owner: p.owner, kind: 'pillar', color: '#ffb347' });
              o.burn = Math.max(o.burn, 1.8);
              o.freeze = 0;
            }
            if ((o.bleed || 0) > 0.3) {
              addZone(state, { x: o.x - 10, y: o.y - 52, w: 20, h: 52, life: 0.5, dmg: 6, owner: p.owner, kind: 'pillar', color: '#fff1c2' });
              o.burn = Math.max(o.burn, 1.8);
            }
            if ((o.poison || 0) > 0.4) {
              addZone(state, { x: o.x - 10, y: o.y - 52, w: 20, h: 52, life: 0.5, dmg: 6, owner: p.owner, kind: 'pillar', color: '#9dff6a' });
              o.burn = Math.max(o.burn, 1.8);
            }
            if (!o.onGround) {
              addZone(state, { x: o.x - 10, y: o.y - 52, w: 20, h: 52, life: 0.5, dmg: 6, owner: p.owner, kind: 'pillar', color: '#9ad0ff' });
              o.burn = Math.max(o.burn, 1.8);
            }
            if (standingOnThinPlatform(state.arena.map, p.owner) || standingOnThinPlatform(state.arena.map, o)) {
              addZone(state, { x: o.x - 10, y: o.y - 52, w: 20, h: 52, life: 0.5, dmg: 6, owner: p.owner, kind: 'pillar', color: '#ffb347' });
              o.burn = Math.max(o.burn, 1.8);
            }
            if (hangingOnLedge(p.owner) || hangingOnLedge(o)) {
              addZone(state, { x: o.x - 10, y: o.y - 52, w: 20, h: 52, life: 0.5, dmg: 6, owner: p.owner, kind: 'pillar', color: '#fff1c2' });
              o.burn = Math.max(o.burn, 1.8);
            }
            if (foeHasGuard(o)) {
              o.shield = Math.max(0, (o.shield || 0) - 10);
              addZone(state, { x: o.x - 10, y: o.y - 52, w: 20, h: 52, life: 0.5, dmg: 6, owner: p.owner, kind: 'pillar', color: '#d9e4f5' });
              o.burn = Math.max(o.burn, 1.8);
            }
            if (foeIsDashing(o)) {
              o.dashT = 0;
              addZone(state, { x: o.x - 10, y: o.y - 52, w: 20, h: 52, life: 0.5, dmg: 6, owner: p.owner, kind: 'pillar', color: '#ffb347' });
              o.burn = Math.max(o.burn, 1.8);
            }
            if (foeIsAttacking(o)) {
              o.slashT = 0;
              addZone(state, { x: o.x - 10, y: o.y - 52, w: 20, h: 52, life: 0.5, dmg: 6, owner: p.owner, kind: 'pillar', color: '#fff1c2' });
              o.burn = Math.max(o.burn, 1.8);
            }
            if (foeIsCastingSkill(o)) {
              o.skillCastT = 0;
              addZone(state, { x: o.x - 10, y: o.y - 52, w: 20, h: 52, life: 0.5, dmg: 6, owner: p.owner, kind: 'pillar', color: '#ffb347' });
              o.burn = Math.max(o.burn, 1.8);
            }
            if (foeIsCastingUlt(o)) {
              o.ultCastT = 0;
              addZone(state, { x: o.x - 10, y: o.y - 52, w: 20, h: 52, life: 0.5, dmg: 6, owner: p.owner, kind: 'pillar', color: '#fff1c2' });
              o.burn = Math.max(o.burn, 1.8);
            }
            if (foeJustLanded(o)) {
              o.landT = 0;
              addZone(state, { x: o.x - 10, y: o.y - 52, w: 20, h: 52, life: 0.5, dmg: 6, owner: p.owner, kind: 'pillar', color: '#ffb347' });
              o.burn = Math.max(o.burn, 1.8);
            }
          }
          if (p.owner && charById(p.owner.charId).id === 'gear-tinker') {
            addZone(state, { x: o.x - 10, y: o.y - 24, w: 20, h: 16, life: 0.16, dmg: 2, owner: p.owner, kind: 'spark', color: '#ffcc66' });
          }
          if (p.kind === 'arrow' && p.charged && p.owner && charById(p.owner.charId).id === 'storm-archer') {
            if ((o.stormMark || 0) > 0) {
              const chained = nearestEnemy(state, o);
              if (chained && chained !== p.owner) {
                addProj(state, { x: o.x, y: o.y - 30, vx: Math.sign(chained.x - o.x) * 420, vy: -40, owner: p.owner, dmg: 5, color: '#ffe56a', kind: 'chain', w: 12, h: 5, chain: 1 });
                addZone(state, { x: Math.min(o.x, chained.x), y: Math.min(o.y, chained.y) - 36, w: Math.abs(chained.x - o.x) || 18, h: 8, life: 0.16, dmg: 0, owner: p.owner, kind: 'slash', color: '#ffe56a' });
              }
            }
            o.stormMark = Math.max(o.stormMark || 0, 2.4);
          }
          if (p.kind === 'arrow' && p.owner && charById(p.owner.charId).id === 'storm-archer' && (o.stormMark || 0) > 0) {
            addZone(state, { x: o.x - 22, y: o.y - 12, w: 44, h: 12, life: 1.1, dmg: 4, owner: p.owner, kind: 'bolt', color: '#ffe56a' });
          }
          if (p.charged && p.owner && charById(p.owner.charId).id === 'storm-archer') {
            const marked = (o.stormMark || 0) > 0;
            o.stun = Math.max(o.stun, 0.38);
            o.slow = Math.max(o.slow, 0.9);
            o.stormMark = Math.max(o.stormMark || 0, 2.4);
            addZone(state, { x: o.x - 8, y: o.y - 90, w: 16, h: 90, life: 0.32, dmg: 5, owner: p.owner, kind: 'bolt', color: '#ffffff' });
            addZone(state, { x: Math.min(o.x, p.owner.x), y: o.y - 36, w: Math.abs(o.x - p.owner.x) || 18, h: 6, life: 0.22, dmg: 0, owner: p.owner, kind: 'slash', color: '#ffe56a' });
            if (marked) {
              addZone(state, { x: o.x - 22, y: o.y - 12, w: 44, h: 12, life: 1.5, dmg: 4, owner: p.owner, kind: 'bolt', color: '#ffe56a' });
            }
            const inTrap = state.zones.some((z) => z.owner === p.owner && z.kind === 'bolt' && z.life > 0.2 && o.x > z.x && o.x < z.x + z.w && Math.abs(o.y - (z.y + z.h)) < 28);
            if (inTrap) {
              addZone(state, { x: o.x - 28, y: o.y - 16, w: 56, h: 16, life: 1.3, dmg: 5, owner: p.owner, kind: 'bolt', color: '#ffffff' });
              o.stun = Math.max(o.stun, 0.48);
              o.stormMark = Math.max(o.stormMark || 0, 2.6);
              const chained = nearestEnemy(state, o);
              if (chained && chained !== p.owner) {
                addProj(state, { x: o.x, y: o.y - 30, vx: Math.sign(chained.x - o.x) * 420, vy: -40, owner: p.owner, dmg: 5, color: '#ffe56a', kind: 'chain', w: 12, h: 5, chain: 1 });
                addZone(state, { x: Math.min(o.x, chained.x), y: Math.min(o.y, chained.y) - 36, w: Math.abs(chained.x - o.x) || 18, h: 8, life: 0.16, dmg: 0, owner: p.owner, kind: 'slash', color: '#ffe56a' });
              }
            }
            if (p.trapBoost) {
              addZone(state, { x: o.x - 22, y: o.y - 12, w: 44, h: 12, life: 1.4, dmg: 4, owner: p.owner, kind: 'bolt', color: '#ffe56a' });
              o.stormMark = Math.max(o.stormMark || 0, 2.4);
            }
            if ((o.slow || 0) > 0.3) {
              addZone(state, { x: o.x - 24, y: o.y - 12, w: 48, h: 12, life: 1.3, dmg: 4, owner: p.owner, kind: 'bolt', color: '#ffffff' });
            }
            if (inTrap && (o.slow || 0) > 0.3) {
              for (const z of state.zones) {
                if (z.owner === p.owner && z.kind === 'bolt' && z.life > 0.2 && o.x > z.x && o.x < z.x + z.w && Math.abs(o.y - (z.y + z.h)) < 28) {
                  addZone(state, { x: z.x - 8, y: z.y - 18, w: z.w + 16, h: 28, life: 0.24, dmg: 6, owner: p.owner, kind: 'bolt', color: '#ffffff' });
                  z.life = 0;
                }
              }
              o.stun = Math.max(o.stun, 0.52);
            }
            if ((o.stun || 0) > 0.12) {
              addZone(state, { x: o.x - 32, y: o.y - 16, w: 64, h: 16, life: 1.6, dmg: 5, owner: p.owner, kind: 'bolt', color: '#ffffff' });
              o.stormMark = Math.max(o.stormMark || 0, 2.6);
            }
            if ((o.freeze || 0) > 0) {
              addZone(state, { x: o.x - 26, y: o.y - 12, w: 52, h: 12, life: 1.4, dmg: 4, owner: p.owner, kind: 'bolt', color: '#ffe56a' });
              o.stormMark = Math.max(o.stormMark || 0, 2.4);
            }
            if ((o.burn || 0) > 0.3) {
              addZone(state, { x: o.x - 26, y: o.y - 12, w: 52, h: 12, life: 1.4, dmg: 4, owner: p.owner, kind: 'bolt', color: '#ffffff' });
              o.stormMark = Math.max(o.stormMark || 0, 2.4);
            }
            if ((o.poison || 0) > 0.4) {
              addZone(state, { x: o.x - 26, y: o.y - 12, w: 52, h: 12, life: 1.4, dmg: 4, owner: p.owner, kind: 'bolt', color: '#9dff6a' });
              o.stormMark = Math.max(o.stormMark || 0, 2.4);
            }
            if (!o.onGround) {
              addZone(state, { x: o.x - 26, y: o.y - 12, w: 52, h: 12, life: 1.4, dmg: 4, owner: p.owner, kind: 'bolt', color: '#9ad0ff' });
              o.stormMark = Math.max(o.stormMark || 0, 2.4);
            }
            if (standingOnThinPlatform(state.arena.map, o) || standingOnThinPlatform(state.arena.map, p.owner)) {
              addZone(state, { x: o.x - 26, y: o.y - 12, w: 52, h: 12, life: 1.4, dmg: 4, owner: p.owner, kind: 'bolt', color: '#ffe56a' });
              o.stormMark = Math.max(o.stormMark || 0, 2.4);
            }
            if (hangingOnLedge(o) || hangingOnLedge(p.owner)) {
              addZone(state, { x: o.x - 26, y: o.y - 12, w: 52, h: 12, life: 1.4, dmg: 4, owner: p.owner, kind: 'bolt', color: '#ffffff' });
              o.stormMark = Math.max(o.stormMark || 0, 2.4);
            }
            if (foeHasGuard(o)) {
              o.shield = Math.max(0, (o.shield || 0) - 8);
              addZone(state, { x: o.x - 26, y: o.y - 12, w: 52, h: 12, life: 1.4, dmg: 4, owner: p.owner, kind: 'bolt', color: '#d9e4f5' });
              o.stormMark = Math.max(o.stormMark || 0, 2.4);
            }
            if (foeIsDashing(o)) {
              o.dashT = 0;
              addZone(state, { x: o.x - 26, y: o.y - 12, w: 52, h: 12, life: 1.4, dmg: 4, owner: p.owner, kind: 'bolt', color: '#ffe56a' });
              o.stormMark = Math.max(o.stormMark || 0, 2.4);
            }
            if (foeIsAttacking(o)) {
              o.slashT = 0;
              addZone(state, { x: o.x - 26, y: o.y - 12, w: 52, h: 12, life: 1.4, dmg: 4, owner: p.owner, kind: 'bolt', color: '#ffffff' });
              o.stormMark = Math.max(o.stormMark || 0, 2.4);
            }
            if (foeIsCastingSkill(o)) {
              o.skillCastT = 0;
              addZone(state, { x: o.x - 26, y: o.y - 12, w: 52, h: 12, life: 1.4, dmg: 4, owner: p.owner, kind: 'bolt', color: '#ffe56a' });
              o.stormMark = Math.max(o.stormMark || 0, 2.4);
            }
            if (foeIsCastingUlt(o)) {
              o.ultCastT = 0;
              addZone(state, { x: o.x - 26, y: o.y - 12, w: 52, h: 12, life: 1.4, dmg: 4, owner: p.owner, kind: 'bolt', color: '#ffffff' });
              o.stormMark = Math.max(o.stormMark || 0, 2.4);
            }
            if (foeJustLanded(o)) {
              o.landT = 0;
              addZone(state, { x: o.x - 26, y: o.y - 12, w: 52, h: 12, life: 1.4, dmg: 4, owner: p.owner, kind: 'bolt', color: '#ffe56a' });
              o.stormMark = Math.max(o.stormMark || 0, 2.4);
            }
          }
          if (p.kind === 'arrow' && p.splitOnce && p.owner && charById(p.owner.charId).id === 'storm-archer') {
            o.stormMark = Math.max(o.stormMark || 0, 1.8);
          }
          if ((p.kind === 'chain' || p.chain) && p.owner && charById(p.owner.charId).id === 'storm-archer') {
            o.stormMark = Math.max(o.stormMark || 0, 1.6);
          }
          if (p.split > 0) {
            p.split = 0;
            addProj(state, { x: p.x, y: p.y, vx: -p.vx * 0.6, vy: -140, owner: p.owner, dmg: 3, color: '#ff7a2a', grav: 480, bounce: 1, life: 0.45, w: 6, h: 6, kind: 'ember' });
            addProj(state, { x: p.x, y: p.y, vx: p.vx * 0.4, vy: -180, owner: p.owner, dmg: 3, color: '#ffb347', grav: 480, bounce: 1, life: 0.45, w: 6, h: 6, kind: 'ember' });
          }
          if (p.pierce > 0) p.pierce -= 1;
          else p.life = 0;
        }
      }
    }
  }
  state.projectiles = state.projectiles.filter((p) => p.life > 0);

  for (const z of state.zones) {
    z.life -= dt;
    if (z.kind === 'heal' && z.owner && z.owner.alive && Math.abs(z.owner.x - (z.x + z.w / 2)) < 70) {
      z.owner.hp = Math.min(z.owner.maxHp, z.owner.hp + 10 * dt);
      if (charById(z.owner.charId).id === 'solar-cleric') z.owner.armor = Math.max(z.owner.armor, 0.35);
    }
    if (z.kind === 'banner' && z.owner && z.owner.alive) {
      z.tick = (z.tick || 0) - dt;
      if (z.tick <= 0) {
        z.tick = 0.55;
        for (const o of state.fighters) {
          if (!o.alive || o === z.owner) continue;
          if (Math.hypot(o.x - (z.x + z.w / 2), o.y - (z.y + z.h)) < 70) {
            hurt(o, o.hornMark > 0 ? 8 : 4, z.owner, o.hornMark > 0 ? 140 : 60);
            if (o.hornMark > 0) o.hornMark = 0;
            else {
              o.hornMark = 1.8;
              o.stun = Math.max(o.stun, 0.12);
            }
          }
        }
        const hasSpike = state.zones.some((s) => s.owner === z.owner && s.kind === 'hornspike' && s.life > 0 && Math.abs((s.x + s.w / 2) - (z.x + z.w / 2)) < 80);
        if (!hasSpike) addZone(state, { x: z.x - 4, y: z.y + z.h - 30, w: 16, h: 30, life: 2.2, dmg: 4, owner: z.owner, kind: 'hornspike', color: '#f2c43a' });
      }
    }
    if (z.kind === 'well') {
      for (const o of state.fighters) {
        if (!o.alive || o === z.owner) continue;
        o.vx += Math.sign(z.x + z.w / 2 - o.x) * 260 * dt;
      }
    }
    if (z.dmg) {
      z.tick = (z.tick || 0) - dt;
      if (z.tick <= 0) {
        z.tick = 0.25;
        for (const o of state.fighters) {
          if (!o.alive || o === z.owner) continue;
          if (o.x > z.x && o.x < z.x + z.w && o.y > z.y && o.y - o.h < z.y + z.h) {
            hurt(o, z.dmg, z.owner, 80);
            if (z.kind === 'freeze' || z.kind === 'icering') o.freeze = 0.45;
            if (z.kind === 'burnaura' || z.kind === 'magma' || z.kind === 'pillar') o.burn = 0.6;
            if (z.kind === 'bolt' && z.owner && charById(z.owner.charId).id === 'storm-archer') {
              o.stormMark = Math.max(o.stormMark || 0, 2.2);
              o.slow = Math.max(o.slow, 0.35);
            }
            if (z.kind === 'afterimage' && z.owner && charById(z.owner.charId).id === 'shadow-rogue') {
              o.bleed = Math.max(o.bleed || 0, (o.bleed || 0) > 0.4 ? 2.6 : 1.6);
            }
          }
        }
      }
    }
  }
  state.zones = state.zones.filter((z) => {
    if (z.life > 0) return true;
    if (z.kind === 'pillar' && z.owner && z.owner.alive && charById(z.owner.charId).id === 'frost-lancer' && z.h >= 70) {
      addZone(state, { x: z.x - 18, y: z.y + z.h - 28, w: z.w + 36, h: 28, life: 0.28, dmg: 5, owner: z.owner, kind: 'ice', color: '#ffffff' });
      addProj(state, { x: z.x + z.w / 2, y: z.y + 12, vx: 140, vy: -80, owner: z.owner, dmg: 3, color: '#d7f6ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
      addProj(state, { x: z.x + z.w / 2, y: z.y + 12, vx: -140, vy: -60, owner: z.owner, dmg: 3, color: '#b9f0ff', life: 0.4, w: 6, h: 6, kind: 'ice' });
      for (const o of state.fighters) {
        if (o !== z.owner && o.alive && Math.abs(o.x - (z.x + z.w / 2)) < 56 && Math.abs(o.y - (z.y + z.h)) < 70) {
          o.freeze = Math.max(o.freeze, 0.35);
          if ((o.freeze || 0) > 0.2) o.slow = Math.max(o.slow, 1.1);
        }
      }
      addZone(state, { x: z.x + z.w / 2 - 6, y: z.y + z.h - 28, w: 12, h: 28, life: 1.2, dmg: 3, owner: z.owner, kind: 'ice', color: '#d7f6ff' });
    }
    return false;
  });

  for (const t of state.turrets) {
    t.life -= dt;
    t.cd -= dt;
    const n = nearestEnemy(state, t.owner);
    if (n && t.cd <= 0) {
      t.cd = 0.55;
      addProj(state, { x: t.x, y: t.y - 24, vx: Math.sign(n.x - t.x) * 380, owner: t.owner, dmg: 5, color: '#ffcc66' });
    }
  }
  state.turrets = state.turrets.filter((t) => t.life > 0);

  for (const m of state.mines) {
    m.life -= dt;
    m.arm -= dt;
    if (m.arm <= 0) {
      for (const o of state.fighters) {
        if (!o.alive || o === m.owner) continue;
        if (Math.hypot(o.x - m.x, o.y - m.y) < 36) {
          addZone(state, { x: m.x - 40, y: m.y - 40, w: 80, h: 50, life: 0.2, dmg: 14, owner: m.owner, kind: 'slam', color: '#ffcc66' });
          o.stun = Math.max(o.stun, 0.35);
          o.slow = Math.max(o.slow, 0.8);
          addZone(state, { x: m.x - 28, y: m.y - 18, w: 56, h: 18, life: 0.7, dmg: 3, owner: m.owner, kind: 'spark', color: '#7ad0ff' });
          m.life = 0;
        }
      }
    }
  }
  state.mines = state.mines.filter((m) => m.life > 0);

  for (const t of state.tornadoes) {
    t.life -= dt;
    t.x += t.vx * dt;
    for (const o of state.fighters) {
      if (!o.alive || o === t.owner) continue;
      if (Math.abs(o.x - t.x) < 28 && Math.abs(o.y - t.y) < 50) {
        o.vy = -200;
        hurt(o, 3, t.owner, 40);
      }
    }
  }
  state.tornadoes = state.tornadoes.filter((t) => t.life > 0);

  const living = state.fighters.filter((f) => f.alive);
  if (state.phase === 'playing' && living.length <= 1) {
    state.phase = 'results';
    state.winner = living[0] || null;
  }
}

function drawArenaBackdrop(ctx, arena, time) {
  if (arena.id === 'graveyard') {
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(560, 390, 160, 18);
    ctx.fillRect(620, 330, 40, 60);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(632, 342, 16, 16);
    ctx.fillStyle = 'rgba(200,210,255,0.12)';
    ctx.fillRect(0, 360, VIEW_W, 260);
    ctx.fillStyle = '#dfe6ff';
    ctx.beginPath();
    ctx.arc(1080, 90, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c2440';
    ctx.beginPath();
    ctx.arc(1098, 78, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a3344';
    for (let i = 0; i < 8; i++) {
      const x = 60 + i * 155;
      ctx.fillRect(x, 548, 18, 52);
      ctx.fillRect(x - 6, 540, 30, 10);
      ctx.fillRect(x + 4, 528, 10, 14);
    }
    ctx.fillStyle = 'rgba(180,190,230,0.16)';
    ctx.fillRect(0, 300 + Math.sin(time) * 8, VIEW_W, 40);
    ctx.fillStyle = 'rgba(220,230,255,0.35)';
    ctx.fillRect(240, 470 + Math.sin(time * 2) * 6, 18, 28);
    ctx.fillRect(980, 450 + Math.cos(time * 2) * 6, 16, 26);
    ctx.fillStyle = 'rgba(200,210,255,0.5)';
    ctx.fillRect(246, 476 + Math.sin(time * 2) * 6, 6, 6);
    ctx.fillRect(985, 456 + Math.cos(time * 2) * 6, 6, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(180, 500, 22, 58);
    ctx.fillRect(1070, 492, 22, 66);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(186, 508, 10, 8);
    ctx.fillRect(1076, 500, 10, 8);
    ctx.fillStyle = 'rgba(180,190,230,0.22)';
    ctx.fillRect(0, 420 + Math.sin(time * 1.4) * 10, VIEW_W, 28);
    ctx.fillStyle = '#3a3344';
    ctx.fillRect(600, 470, 14, 80);
    ctx.fillRect(590, 462, 34, 10);
    ctx.fillStyle = 'rgba(201,212,255,0.28)';
    ctx.fillRect(560, 250, 160, 10);
    ctx.fillStyle = '#3a3344';
    ctx.fillRect(340, 510, 16, 48);
    ctx.fillRect(920, 504, 16, 54);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(344, 516, 8, 6);
    ctx.fillRect(924, 510, 8, 6);
    ctx.fillStyle = 'rgba(180,190,230,0.2)';
    ctx.fillRect(80, 360 + Math.sin(time * 1.2) * 8, VIEW_W - 160, 18);
    ctx.fillStyle = '#3a3344';
    ctx.fillRect(500, 500, 20, 56);
    ctx.fillRect(760, 494, 20, 62);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(506, 508, 8, 6);
    ctx.fillRect(766, 502, 8, 6);
    ctx.fillStyle = 'rgba(201,212,255,0.28)';
    ctx.fillRect(560, 80, 160, 8);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(120, 430, 28, 70);
    ctx.fillRect(1120, 424, 28, 76);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(128, 438, 12, 8);
    ctx.fillRect(1128, 432, 12, 8);
    ctx.fillStyle = 'rgba(180,190,230,0.18)';
    ctx.fillRect(200, 200 + Math.sin(time * 1.3) * 8, 180, 14);
    ctx.fillRect(860, 220 + Math.cos(time * 1.5) * 8, 170, 12);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(40, 470, 36, 80);
    ctx.fillRect(1200, 464, 36, 86);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(50, 482, 16, 10);
    ctx.fillRect(1210, 476, 16, 10);
    ctx.fillStyle = 'rgba(201,212,255,0.35)';
    ctx.fillRect(620, 160 + Math.sin(time * 1.8) * 6, 40, 8);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(250, 430, 18, 90);
    ctx.fillRect(1000, 424, 18, 96);
    ctx.fillStyle = 'rgba(201,212,255,0.4)';
    ctx.fillRect(256, 442, 6, 6);
    ctx.fillRect(1006, 436, 6, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(420, 500, 18, 70);
    ctx.fillRect(840, 492, 18, 78);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(424, 508, 10, 8);
    ctx.fillRect(844, 500, 10, 8);
    ctx.fillStyle = 'rgba(201,212,255,0.3)';
    ctx.fillRect(580, 120 + Math.sin(time * 1.6) * 6, 50, 8);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(300, 448, 16, 72);
    ctx.fillRect(960, 440, 16, 80);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(304, 456, 8, 6);
    ctx.fillRect(964, 448, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(70, 410, 20, 86);
    ctx.fillRect(1190, 402, 20, 94);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(76, 420, 8, 6);
    ctx.fillRect(1196, 412, 8, 6);
    ctx.fillStyle = 'rgba(201,212,255,0.28)';
    ctx.fillRect(600, 40 + Math.sin(time * 1.5) * 5, 60, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(200, 458, 16, 72);
    ctx.fillRect(1064, 450, 16, 80);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(204, 470, 8, 6);
    ctx.fillRect(1068, 462, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(360, 462, 16, 68);
    ctx.fillRect(904, 454, 16, 76);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(364, 474, 8, 6);
    ctx.fillRect(908, 466, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(430, 468, 14, 62);
    ctx.fillRect(836, 460, 14, 70);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(434, 480, 6, 6);
    ctx.fillRect(840, 472, 6, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(160, 470, 14, 64);
    ctx.fillRect(1106, 462, 14, 72);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(164, 482, 6, 6);
    ctx.fillRect(1110, 474, 6, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(90, 478, 14, 56);
    ctx.fillRect(1176, 470, 14, 64);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(94, 490, 6, 6);
    ctx.fillRect(1180, 482, 6, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(50, 482, 14, 52);
    ctx.fillRect(1216, 474, 14, 60);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(54, 494, 6, 6);
    ctx.fillRect(1220, 486, 6, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(280, 478, 14, 56);
    ctx.fillRect(986, 470, 14, 64);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(284, 490, 6, 6);
    ctx.fillRect(990, 482, 6, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(160, 468, 14, 52);
    ctx.fillRect(1104, 460, 14, 60);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(164, 480, 6, 6);
    ctx.fillRect(1108, 472, 6, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(210, 474, 14, 48);
    ctx.fillRect(1056, 466, 14, 56);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(214, 486, 6, 6);
    ctx.fillRect(1060, 478, 6, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(230, 480, 12, 44);
    ctx.fillRect(1038, 472, 12, 52);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(233, 492, 6, 6);
    ctx.fillRect(1041, 484, 6, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(250, 486, 12, 40);
    ctx.fillRect(1018, 478, 12, 48);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(253, 498, 6, 6);
    ctx.fillRect(1021, 490, 6, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(270, 492, 12, 36);
    ctx.fillRect(998, 484, 12, 44);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(273, 504, 6, 6);
    ctx.fillRect(1001, 496, 6, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(290, 498, 12, 32);
    ctx.fillRect(978, 490, 12, 40);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(293, 510, 6, 6);
    ctx.fillRect(981, 502, 6, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(310, 504, 12, 28);
    ctx.fillRect(958, 496, 12, 36);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(313, 516, 6, 6);
    ctx.fillRect(961, 508, 6, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(470, 500, 12, 36);
    ctx.fillRect(798, 492, 12, 44);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(473, 512, 6, 6);
    ctx.fillRect(801, 504, 6, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(530, 508, 10, 28);
    ctx.fillRect(740, 500, 10, 36);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(532, 518, 6, 6);
    ctx.fillRect(742, 510, 6, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(90, 486, 14, 50);
    ctx.fillRect(1176, 478, 14, 58);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(94, 496, 6, 6);
    ctx.fillRect(1180, 488, 6, 6);
    ctx.fillStyle = 'rgba(201,212,255,0.26)';
    ctx.fillRect(610, 96 + Math.sin(time * 1.4) * 5, 54, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(430, 512, 10, 24);
    ctx.fillRect(840, 504, 10, 32);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(432, 522, 6, 6);
    ctx.fillRect(842, 514, 6, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(160, 500, 10, 28);
    ctx.fillRect(1110, 492, 10, 36);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(162, 512, 6, 6);
    ctx.fillRect(1112, 504, 6, 6);
    ctx.fillStyle = 'rgba(201,212,255,0.24)';
    ctx.fillRect(560, 112 + Math.sin(time * 1.5) * 5, 52, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(250, 506, 10, 26);
    ctx.fillRect(1020, 498, 10, 34);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(252, 516, 6, 6);
    ctx.fillRect(1022, 508, 6, 6);
    ctx.fillStyle = 'rgba(201,212,255,0.22)';
    ctx.fillRect(500, 128 + Math.sin(time * 1.6) * 5, 48, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(320, 508, 10, 22);
    ctx.fillRect(950, 500, 10, 30);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(322, 518, 6, 6);
    ctx.fillRect(952, 510, 6, 6);
    ctx.fillStyle = 'rgba(201,212,255,0.2)';
    ctx.fillRect(540, 144 + Math.sin(time * 1.7) * 5, 46, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(390, 516, 10, 20);
    ctx.fillRect(880, 508, 10, 28);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(392, 526, 6, 6);
    ctx.fillRect(882, 518, 6, 6);
    ctx.fillStyle = 'rgba(201,212,255,0.18)';
    ctx.fillRect(580, 160 + Math.sin(time * 1.8) * 5, 42, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(450, 520, 10, 18);
    ctx.fillRect(820, 512, 10, 26);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(452, 530, 6, 6);
    ctx.fillRect(822, 522, 6, 6);
    ctx.fillStyle = 'rgba(201,212,255,0.16)';
    ctx.fillRect(600, 176 + Math.sin(time * 1.9) * 5, 38, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(510, 524, 10, 16);
    ctx.fillRect(760, 516, 10, 24);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(512, 534, 6, 6);
    ctx.fillRect(762, 526, 6, 6);
    ctx.fillStyle = 'rgba(201,212,255,0.14)';
    ctx.fillRect(640, 192 + Math.sin(time * 2.0) * 5, 34, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(90, 508, 12, 22);
    ctx.fillRect(1178, 500, 12, 30);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(93, 518, 6, 6);
    ctx.fillRect(1181, 510, 6, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(140, 512, 12, 28);
    ctx.fillRect(1128, 504, 12, 36);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(143, 522, 6, 6);
    ctx.fillRect(1131, 514, 6, 6);
    ctx.fillStyle = 'rgba(201,212,255,0.16)';
    ctx.fillRect(620, 208 + Math.sin(time * 2.1) * 5, 36, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(188, 516, 10, 22);
    ctx.fillRect(1082, 508, 10, 30);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(190, 526, 6, 6);
    ctx.fillRect(1084, 518, 6, 6);
    ctx.fillStyle = 'rgba(201,212,255,0.12)';
    ctx.fillRect(600, 220 + Math.sin(time * 2.2) * 5, 40, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(228, 520, 8, 18);
    ctx.fillRect(1044, 512, 8, 26);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(230, 528, 4, 4);
    ctx.fillRect(1046, 520, 4, 4);
    ctx.fillStyle = 'rgba(201,212,255,0.1)';
    ctx.fillRect(580, 232 + Math.sin(time * 2.3) * 5, 44, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(320, 524, 8, 16);
    ctx.fillRect(952, 516, 8, 22);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(322, 532, 4, 4);
    ctx.fillRect(954, 524, 4, 4);
    ctx.fillStyle = 'rgba(201,212,255,0.08)';
    ctx.fillRect(560, 244 + Math.sin(time * 2.4) * 5, 46, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(360, 528, 8, 14);
    ctx.fillRect(912, 520, 8, 18);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(362, 536, 4, 4);
    ctx.fillRect(914, 528, 4, 4);
    ctx.fillStyle = 'rgba(201,212,255,0.07)';
    ctx.fillRect(540, 256 + Math.sin(time * 2.5) * 5, 48, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(620, 500, 12, 36);
    ctx.fillRect(648, 492, 12, 44);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(623, 512, 6, 6);
    ctx.fillRect(651, 504, 6, 6);
    ctx.fillStyle = 'rgba(201,212,255,0.22)';
    ctx.fillRect(600, 268 + Math.sin(time * 2.6) * 5, 40, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(700, 508, 12, 28);
    ctx.fillRect(568, 500, 12, 36);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(703, 518, 6, 6);
    ctx.fillRect(571, 510, 6, 6);
    ctx.fillStyle = 'rgba(201,212,255,0.2)';
    ctx.fillRect(620, 280 + Math.sin(time * 2.7) * 5, 36, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(732, 516, 12, 24);
    ctx.fillRect(536, 508, 12, 32);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(735, 526, 6, 6);
    ctx.fillRect(539, 518, 6, 6);
    ctx.fillStyle = 'rgba(201,212,255,0.18)';
    ctx.fillRect(644, 292 + Math.sin(time * 2.8) * 5, 32, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(748, 520, 10, 20);
    ctx.fillRect(520, 512, 10, 28);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(751, 528, 4, 4);
    ctx.fillRect(523, 520, 4, 4);
    ctx.fillStyle = 'rgba(201,212,255,0.16)';
    ctx.fillRect(668, 304 + Math.sin(time * 2.9) * 5, 28, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(764, 524, 10, 18);
    ctx.fillRect(504, 516, 10, 26);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(767, 532, 4, 4);
    ctx.fillRect(507, 524, 4, 4);
    ctx.fillStyle = 'rgba(201,212,255,0.14)';
    ctx.fillRect(692, 316 + Math.sin(time * 3.0) * 5, 24, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(780, 528, 10, 16);
    ctx.fillRect(488, 520, 10, 24);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(783, 536, 4, 4);
    ctx.fillRect(491, 528, 4, 4);
    ctx.fillStyle = 'rgba(201,212,255,0.12)';
    ctx.fillRect(716, 328 + Math.sin(time * 3.1) * 5, 20, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(220, 548, 12, 18);
    ctx.fillRect(1048, 540, 12, 22);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(223, 554, 6, 4);
    ctx.fillRect(1051, 546, 6, 4);
    ctx.fillStyle = 'rgba(201,212,255,0.16)';
    ctx.fillRect(640, 188 + Math.sin(time * 1.6) * 6, 36, 8);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(300, 210, 10, 46);
    ctx.fillRect(970, 204, 10, 52);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(302, 218, 6, 6);
    ctx.fillRect(972, 212, 6, 6);
    ctx.fillStyle = 'rgba(201,212,255,0.22)';
    ctx.fillRect(560, 96 + Math.sin(time * 1.4) * 5, 48, 6);
  }
  if (arena.id === 'temple') {
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(600, 28, 80, 10);
    ctx.fillRect(628, 18, 24, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(548, 60, 184, 540);
    ctx.fillStyle = 'rgba(255,244,200,0.45)';
    ctx.fillRect(536, 52, 208, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(120, 90, 90, 18);
    ctx.fillRect(980, 130, 110, 16);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(300, 180, 70, 14);
    ctx.fillRect(860, 210, 80, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(80, 620, 220, 28);
    ctx.fillRect(980, 630, 240, 24);
    ctx.fillRect(420, 650, 180, 18);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(200, 430, 22, 70);
    ctx.fillRect(1050, 420, 22, 80);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(194, 418, 34, 14);
    ctx.fillRect(1044, 408, 34, 14);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(620, 180 + Math.sin(time * 2) * 8, 40, 10);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(600, 40, 80, 8);
    ctx.fillRect(624, 28, 32, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(40, 640, 160, 16);
    ctx.fillRect(1080, 636, 160, 18);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(600, 40, 80, 8);
    ctx.fillRect(624, 28, 32, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(40, 640, 160, 16);
    ctx.fillRect(1080, 636, 160, 18);
    ctx.fillRect(640, 220 + Math.cos(time * 2) * 8, 28, 8);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(628, 300, 24, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(360, 500, 18, 60);
    ctx.fillRect(900, 492, 18, 68);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(354, 490, 30, 12);
    ctx.fillRect(894, 482, 30, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(180, 250, 70, 12);
    ctx.fillRect(1020, 270, 76, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(80, 360, 16, 90);
    ctx.fillRect(1184, 350, 16, 100);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(74, 348, 28, 14);
    ctx.fillRect(1178, 338, 28, 14);
    ctx.fillStyle = 'rgba(255,244,200,0.45)';
    ctx.fillRect(560, 140 + Math.sin(time * 2.2) * 6, 160, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(470, 380, 14, 70);
    ctx.fillRect(796, 372, 14, 78);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(464, 368, 26, 12);
    ctx.fillRect(790, 360, 26, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(300, 120 + Math.sin(time * 1.7) * 8, 60, 10);
    ctx.fillRect(900, 150 + Math.cos(time * 1.9) * 8, 70, 10);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(560, 200, 18, 8);
    ctx.fillRect(700, 188, 18, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(240, 180 + Math.sin(time * 1.4) * 6, 50, 8);
    ctx.fillRect(980, 200 + Math.cos(time * 1.6) * 6, 54, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(140, 470, 16, 70);
    ctx.fillRect(1124, 462, 16, 78);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(134, 458, 28, 12);
    ctx.fillRect(1118, 450, 28, 12);
    ctx.fillStyle = 'rgba(255,244,200,0.4)';
    ctx.fillRect(600, 240 + Math.sin(time * 2) * 6, 80, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(280, 430, 16, 70);
    ctx.fillRect(980, 422, 16, 78);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(274, 418, 28, 12);
    ctx.fillRect(974, 410, 28, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(560, 160 + Math.sin(time * 1.8) * 6, 50, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(80, 430, 16, 70);
    ctx.fillRect(1184, 422, 16, 78);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(74, 418, 28, 12);
    ctx.fillRect(1178, 410, 28, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(620, 70 + Math.sin(time * 1.7) * 6, 50, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(220, 390, 14, 60);
    ctx.fillRect(1046, 382, 14, 68);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(214, 378, 26, 12);
    ctx.fillRect(1040, 370, 26, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(360, 400, 14, 54);
    ctx.fillRect(906, 392, 14, 62);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(354, 388, 26, 12);
    ctx.fillRect(900, 380, 26, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(40, 400, 14, 64);
    ctx.fillRect(1226, 392, 14, 72);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(34, 388, 26, 12);
    ctx.fillRect(1220, 380, 26, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.26)';
    ctx.fillRect(600, 40 + Math.sin(time * 1.6) * 5, 54, 7);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(180, 418, 14, 64);
    ctx.fillRect(1086, 410, 14, 72);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(174, 406, 26, 12);
    ctx.fillRect(1080, 398, 26, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(250, 430, 14, 60);
    ctx.fillRect(1016, 422, 14, 68);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(244, 418, 26, 12);
    ctx.fillRect(1010, 410, 26, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(340, 434, 14, 56);
    ctx.fillRect(926, 426, 14, 64);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(334, 422, 26, 12);
    ctx.fillRect(920, 414, 26, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(430, 438, 14, 52);
    ctx.fillRect(836, 430, 14, 60);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(424, 426, 26, 12);
    ctx.fillRect(830, 418, 26, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(250, 442, 14, 48);
    ctx.fillRect(1016, 434, 14, 56);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(244, 430, 26, 12);
    ctx.fillRect(1010, 422, 26, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(500, 446, 14, 44);
    ctx.fillRect(766, 438, 14, 52);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(494, 434, 26, 12);
    ctx.fillRect(760, 426, 26, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(180, 448, 14, 42);
    ctx.fillRect(1086, 440, 14, 50);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(174, 436, 26, 12);
    ctx.fillRect(1080, 428, 26, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(90, 452, 14, 38);
    ctx.fillRect(1176, 444, 14, 46);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(84, 440, 26, 12);
    ctx.fillRect(1170, 432, 26, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(140, 456, 14, 34);
    ctx.fillRect(1126, 448, 14, 42);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(134, 444, 26, 12);
    ctx.fillRect(1120, 436, 26, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(300, 418, 14, 58);
    ctx.fillRect(966, 410, 14, 66);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(294, 406, 26, 12);
    ctx.fillRect(960, 398, 26, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(180, 428, 14, 48);
    ctx.fillRect(1086, 420, 14, 56);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(174, 416, 26, 12);
    ctx.fillRect(1080, 408, 26, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(240, 432, 14, 44);
    ctx.fillRect(1026, 424, 14, 52);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(234, 420, 26, 12);
    ctx.fillRect(1020, 412, 26, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(270, 436, 12, 40);
    ctx.fillRect(998, 428, 12, 48);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(264, 424, 24, 12);
    ctx.fillRect(992, 416, 24, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(290, 440, 12, 36);
    ctx.fillRect(978, 432, 12, 44);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(284, 428, 24, 12);
    ctx.fillRect(972, 420, 24, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(310, 444, 12, 32);
    ctx.fillRect(958, 436, 12, 40);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(304, 432, 24, 12);
    ctx.fillRect(952, 424, 24, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(330, 448, 12, 28);
    ctx.fillRect(938, 440, 12, 36);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(324, 436, 24, 12);
    ctx.fillRect(932, 428, 24, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(360, 452, 12, 24);
    ctx.fillRect(908, 444, 12, 32);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(354, 440, 24, 12);
    ctx.fillRect(902, 432, 24, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(470, 456, 12, 22);
    ctx.fillRect(798, 448, 12, 30);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(464, 444, 24, 12);
    ctx.fillRect(792, 436, 24, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(530, 464, 10, 18);
    ctx.fillRect(740, 456, 10, 26);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(524, 452, 22, 12);
    ctx.fillRect(734, 444, 22, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(80, 470, 12, 28);
    ctx.fillRect(1188, 462, 12, 36);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(74, 458, 24, 12);
    ctx.fillRect(1182, 450, 24, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(600, 88 + Math.sin(time * 1.3) * 5, 70, 10);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(430, 468, 10, 16);
    ctx.fillRect(840, 460, 10, 24);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(424, 456, 22, 12);
    ctx.fillRect(834, 448, 22, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(160, 472, 10, 20);
    ctx.fillRect(1110, 464, 10, 28);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(154, 460, 22, 12);
    ctx.fillRect(1104, 452, 22, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(560, 104 + Math.sin(time * 1.5) * 5, 58, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(250, 474, 10, 18);
    ctx.fillRect(1020, 466, 10, 26);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(244, 462, 22, 12);
    ctx.fillRect(1014, 454, 22, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(500, 120 + Math.sin(time * 1.6) * 5, 54, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(320, 476, 10, 16);
    ctx.fillRect(950, 468, 10, 24);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(314, 464, 22, 12);
    ctx.fillRect(944, 456, 22, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(540, 136 + Math.sin(time * 1.7) * 5, 50, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(390, 480, 10, 14);
    ctx.fillRect(880, 472, 10, 22);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(384, 468, 22, 12);
    ctx.fillRect(874, 460, 22, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(580, 152 + Math.sin(time * 1.8) * 5, 46, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(450, 484, 10, 12);
    ctx.fillRect(820, 476, 10, 20);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(444, 472, 22, 12);
    ctx.fillRect(814, 464, 22, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(600, 168 + Math.sin(time * 1.9) * 5, 42, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(510, 488, 10, 10);
    ctx.fillRect(760, 480, 10, 18);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(504, 476, 22, 12);
    ctx.fillRect(754, 468, 22, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(640, 184 + Math.sin(time * 2.0) * 5, 38, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(90, 500, 12, 24);
    ctx.fillRect(1178, 492, 12, 32);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(86, 488, 20, 12);
    ctx.fillRect(1174, 480, 20, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(150, 492, 10, 16);
    ctx.fillRect(1120, 484, 10, 24);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(146, 480, 18, 12);
    ctx.fillRect(1116, 472, 18, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(620, 200 + Math.sin(time * 2.1) * 5, 34, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(196, 496, 10, 14);
    ctx.fillRect(1074, 488, 10, 22);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(192, 484, 18, 12);
    ctx.fillRect(1070, 476, 18, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(600, 212 + Math.sin(time * 2.2) * 5, 38, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(236, 500, 8, 12);
    ctx.fillRect(1036, 492, 8, 18);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(232, 488, 16, 10);
    ctx.fillRect(1032, 480, 16, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(580, 224 + Math.sin(time * 2.3) * 5, 42, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(320, 504, 8, 12);
    ctx.fillRect(952, 496, 8, 18);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(316, 492, 16, 10);
    ctx.fillRect(948, 484, 16, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(560, 236 + Math.sin(time * 2.4) * 5, 44, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(360, 508, 8, 12);
    ctx.fillRect(912, 500, 8, 16);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(356, 496, 16, 10);
    ctx.fillRect(908, 488, 16, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(540, 248 + Math.sin(time * 2.5) * 5, 46, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(600, 512, 10, 20);
    ctx.fillRect(670, 504, 10, 28);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(596, 500, 18, 10);
    ctx.fillRect(666, 492, 18, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(620, 260 + Math.sin(time * 2.6) * 5, 36, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(700, 516, 10, 18);
    ctx.fillRect(568, 508, 10, 26);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(696, 504, 18, 10);
    ctx.fillRect(564, 496, 18, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(640, 272 + Math.sin(time * 2.7) * 5, 32, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(732, 524, 10, 16);
    ctx.fillRect(536, 516, 10, 24);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(728, 512, 18, 10);
    ctx.fillRect(532, 504, 18, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(664, 284 + Math.sin(time * 2.8) * 5, 28, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(748, 528, 10, 14);
    ctx.fillRect(520, 520, 10, 20);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(744, 516, 18, 8);
    ctx.fillRect(516, 508, 18, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(688, 296 + Math.sin(time * 2.9) * 5, 24, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(764, 532, 10, 12);
    ctx.fillRect(504, 524, 10, 18);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(760, 520, 18, 8);
    ctx.fillRect(500, 512, 18, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(712, 308 + Math.sin(time * 3.0) * 5, 20, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(780, 536, 10, 10);
    ctx.fillRect(488, 528, 10, 16);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(776, 524, 18, 8);
    ctx.fillRect(484, 516, 18, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(736, 320 + Math.sin(time * 3.1) * 5, 16, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(250, 548, 12, 16);
    ctx.fillRect(1018, 540, 12, 20);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(246, 536, 20, 8);
    ctx.fillRect(1014, 528, 20, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(650, 196 + Math.sin(time * 1.7) * 6, 32, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(310, 214, 10, 42);
    ctx.fillRect(960, 208, 10, 48);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(306, 206, 18, 8);
    ctx.fillRect(956, 200, 18, 8);
    ctx.fillStyle = 'rgba(255,244,200,0.7)';
    ctx.fillRect(312, 210, 6, 6);
    ctx.fillRect(962, 204, 6, 6);
  }
  if (arena.id === 'caldera') {
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(80, 360, 36, 120);
    ctx.fillRect(1164, 340, 36, 140);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(88, 348 + Math.sin(time * 4) * 4, 20, 16);
    ctx.fillRect(1172, 328 + Math.cos(time * 4) * 4, 20, 16);
    ctx.fillStyle = 'rgba(255,90,30,0.2)';
    ctx.fillRect(0, 480, VIEW_W, 240);
    ctx.fillStyle = '#5a2014';
    ctx.beginPath();
    ctx.moveTo(960, 430);
    ctx.lineTo(1120, 160);
    ctx.lineTo(1280, 430);
    ctx.fill();
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(1104, 168, 32, 18);
    ctx.fillStyle = '#3a1810';
    ctx.beginPath();
    ctx.moveTo(40, 460);
    ctx.lineTo(160, 250);
    ctx.lineTo(280, 460);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,180,80,0.25)';
    for (let i = 0; i < 10; i++) ctx.fillRect((i * 130 + time * 30) % VIEW_W, 520 + Math.sin(time * 3 + i) * 8, 10, 6);
    ctx.fillStyle = 'rgba(255,90,30,0.55)';
    ctx.fillRect(1112, 186, 16, 240);
    ctx.fillStyle = '#ffd27a';
    ctx.fillRect(1116, 186 + ((time * 80) % 40), 8, 18);
    ctx.fillStyle = 'rgba(255,122,42,0.35)';
    ctx.fillRect(168, 268, 10, 180);
    ctx.fillStyle = '#3a1810';
    ctx.fillRect(520, 500, 28, 70);
    ctx.fillRect(730, 488, 24, 82);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(526, 508 + Math.sin(time * 5) * 4, 16, 10);
    ctx.fillRect(734, 498 + Math.cos(time * 4) * 4, 14, 10);
    ctx.fillStyle = 'rgba(255,210,122,0.4)';
    for (let i = 0; i < 8; i++) ctx.fillRect(80 + i * 150, 120 + Math.sin(time * 2 + i) * 10, 6, 6);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(430, 540 + Math.sin(time * 6) * 4, 18, 10);
    ctx.fillRect(820, 536 + Math.cos(time * 5) * 4, 16, 10);
    ctx.fillStyle = '#3a1810';
    ctx.fillRect(360, 470, 18, 90);
    ctx.fillRect(900, 462, 18, 98);
    ctx.fillStyle = '#ffd27a';
    ctx.fillRect(364, 478 + Math.sin(time * 7) * 3, 10, 8);
    ctx.fillRect(904, 470 + Math.cos(time * 6) * 3, 10, 8);
    ctx.fillStyle = 'rgba(255,90,30,0.28)';
    ctx.fillRect(0, 600, VIEW_W, 20);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(520, 80, 240, 18);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(540, 86, 40, 6);
    ctx.fillRect(700, 86, 40, 6);
    ctx.fillStyle = 'rgba(255,180,80,0.35)';
    ctx.fillRect(180, 200 + Math.sin(time * 2) * 8, 70, 10);
    ctx.fillRect(1020, 220 + Math.cos(time * 2) * 8, 80, 10);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(80, 80, 90, 16);
    ctx.fillRect(1080, 96, 110, 14);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(96, 86, 18, 6);
    ctx.fillRect(1120, 100, 22, 6);
    ctx.fillStyle = 'rgba(255,122,42,0.28)';
    ctx.fillRect(240, 300 + Math.sin(time * 1.6) * 10, 80, 12);
    ctx.fillRect(900, 280 + Math.cos(time * 1.8) * 10, 90, 12);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(300, 430, 22, 80);
    ctx.fillRect(960, 422, 22, 88);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(306, 442 + Math.sin(time * 5) * 3, 10, 8);
    ctx.fillRect(966, 434 + Math.cos(time * 5) * 3, 10, 8);
    ctx.fillStyle = 'rgba(255,210,122,0.4)';
    ctx.fillRect(600, 140 + Math.sin(time * 2.4) * 8, 80, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(180, 390, 16, 70);
    ctx.fillRect(1080, 382, 16, 78);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(184, 400 + Math.sin(time * 4) * 3, 8, 8);
    ctx.fillRect(1084, 392 + Math.cos(time * 4) * 3, 8, 8);
    ctx.fillStyle = '#3a1810';
    ctx.fillRect(620, 450, 20, 70);
    ctx.fillRect(700, 442, 18, 78);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(626, 462 + Math.sin(time * 5) * 3, 8, 8);
    ctx.fillRect(705, 454 + Math.cos(time * 5) * 3, 8, 8);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(420, 120 + Math.sin(time * 3) * 6, 18, 10);
    ctx.fillRect(840, 150 + Math.cos(time * 3) * 6, 16, 10);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(80, 500, 28, 70);
    ctx.fillRect(1170, 492, 28, 78);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(88, 516, 12, 8);
    ctx.fillRect(1178, 508, 12, 8);
    ctx.fillStyle = '#3a1810';
    ctx.fillRect(240, 470, 22, 70);
    ctx.fillRect(1020, 462, 22, 78);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(246, 482 + Math.sin(time * 4) * 3, 10, 8);
    ctx.fillRect(1026, 474 + Math.cos(time * 4) * 3, 10, 8);
    ctx.fillStyle = 'rgba(255,122,42,0.35)';
    ctx.fillRect(560, 180 + Math.sin(time * 2.2) * 8, 60, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(460, 430, 18, 80);
    ctx.fillRect(800, 422, 18, 88);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(464, 442 + Math.sin(time * 5) * 3, 10, 8);
    ctx.fillRect(804, 434 + Math.cos(time * 5) * 3, 10, 8);
    ctx.fillStyle = 'rgba(255,210,122,0.45)';
    ctx.fillRect(620, 100 + Math.sin(time * 2.6) * 6, 40, 8);
    ctx.fillStyle = '#3a1810';
    ctx.fillRect(540, 470, 18, 70);
    ctx.fillRect(760, 462, 18, 78);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(544, 482 + Math.sin(time * 4) * 3, 10, 8);
    ctx.fillRect(764, 474 + Math.cos(time * 4) * 3, 10, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(320, 448, 20, 82);
    ctx.fillRect(940, 440, 20, 90);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(326, 460 + Math.sin(time * 4.6) * 3, 8, 8);
    ctx.fillRect(946, 452 + Math.cos(time * 4.6) * 3, 8, 8);
    ctx.fillStyle = 'rgba(255,180,80,0.28)';
    ctx.fillRect(500, 140 + Math.sin(time * 2.4) * 6, 70, 8);
    ctx.fillRect(720, 170 + Math.cos(time * 2.4) * 6, 60, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(80, 500, 18, 70);
    ctx.fillRect(1180, 492, 18, 78);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(84, 512 + Math.sin(time * 4.2) * 3, 10, 8);
    ctx.fillRect(1184, 504 + Math.cos(time * 4.2) * 3, 10, 8);
    ctx.fillStyle = 'rgba(255,122,42,0.28)';
    ctx.fillRect(560, 90 + Math.sin(time * 2) * 6, 80, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(140, 450, 16, 70);
    ctx.fillRect(1124, 442, 16, 78);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(144, 462 + Math.sin(time * 4.4) * 3, 8, 8);
    ctx.fillRect(1128, 454 + Math.cos(time * 4.4) * 3, 8, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(280, 460, 16, 64);
    ctx.fillRect(984, 452, 16, 72);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(284, 472 + Math.sin(time * 4.6) * 3, 8, 8);
    ctx.fillRect(988, 464 + Math.cos(time * 4.6) * 3, 8, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(40, 470, 16, 70);
    ctx.fillRect(1224, 462, 16, 78);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(44, 482 + Math.sin(time * 4.3) * 3, 8, 8);
    ctx.fillRect(1228, 474 + Math.cos(time * 4.3) * 3, 8, 8);
    ctx.fillStyle = 'rgba(255,122,42,0.26)';
    ctx.fillRect(580, 60 + Math.sin(time * 2.2) * 5, 70, 7);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(200, 478, 14, 62);
    ctx.fillRect(1066, 470, 14, 70);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(204, 490 + Math.sin(time * 4.1) * 3, 6, 6);
    ctx.fillRect(1070, 482 + Math.cos(time * 4.1) * 3, 6, 6);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(360, 478, 14, 62);
    ctx.fillRect(906, 470, 14, 70);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(364, 490 + Math.sin(time * 4.2) * 3, 6, 6);
    ctx.fillRect(910, 482 + Math.cos(time * 4.2) * 3, 6, 6);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(470, 482, 14, 58);
    ctx.fillRect(796, 474, 14, 66);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(474, 494 + Math.sin(time * 4.3) * 3, 6, 6);
    ctx.fillRect(800, 486 + Math.cos(time * 4.3) * 3, 6, 6);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(540, 486, 14, 54);
    ctx.fillRect(726, 478, 14, 62);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(544, 498 + Math.sin(time * 4.4) * 3, 6, 6);
    ctx.fillRect(730, 490 + Math.cos(time * 4.4) * 3, 6, 6);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(400, 490, 14, 50);
    ctx.fillRect(866, 482, 14, 58);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(404, 502 + Math.sin(time * 4.5) * 3, 6, 6);
    ctx.fillRect(870, 494 + Math.cos(time * 4.5) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(330, 494, 14, 46);
    ctx.fillRect(936, 486, 14, 54);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(334, 506 + Math.sin(time * 4.6) * 3, 6, 6);
    ctx.fillRect(940, 498 + Math.cos(time * 4.6) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(250, 498, 14, 42);
    ctx.fillRect(1016, 490, 14, 50);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(254, 510 + Math.sin(time * 4.7) * 3, 6, 6);
    ctx.fillRect(1020, 502 + Math.cos(time * 4.7) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(170, 502, 14, 38);
    ctx.fillRect(1096, 494, 14, 46);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(174, 514 + Math.sin(time * 4.8) * 3, 6, 6);
    ctx.fillRect(1100, 506 + Math.cos(time * 4.8) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(90, 506, 14, 34);
    ctx.fillRect(1176, 498, 14, 42);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(94, 518 + Math.sin(time * 4.9) * 3, 6, 6);
    ctx.fillRect(1180, 510 + Math.cos(time * 4.9) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(250, 500, 14, 40);
    ctx.fillRect(1016, 492, 14, 48);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(254, 512 + Math.sin(time * 4.7) * 3, 6, 6);
    ctx.fillRect(1020, 504 + Math.cos(time * 4.7) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(160, 492, 14, 48);
    ctx.fillRect(1106, 484, 14, 56);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(164, 504 + Math.sin(time * 4.5) * 3, 6, 6);
    ctx.fillRect(1110, 496 + Math.cos(time * 4.5) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(210, 496, 14, 44);
    ctx.fillRect(1056, 488, 14, 52);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(214, 508 + Math.sin(time * 4.4) * 3, 6, 6);
    ctx.fillRect(1060, 500 + Math.cos(time * 4.4) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(230, 500, 12, 40);
    ctx.fillRect(1038, 492, 12, 48);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(233, 512 + Math.sin(time * 4.3) * 3, 6, 6);
    ctx.fillRect(1041, 504 + Math.cos(time * 4.3) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(250, 504, 12, 36);
    ctx.fillRect(1018, 496, 12, 44);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(253, 516 + Math.sin(time * 4.2) * 3, 6, 6);
    ctx.fillRect(1021, 508 + Math.cos(time * 4.2) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(270, 508, 12, 32);
    ctx.fillRect(998, 500, 12, 40);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(273, 520 + Math.sin(time * 4.1) * 3, 6, 6);
    ctx.fillRect(1001, 512 + Math.cos(time * 4.1) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(290, 512, 12, 28);
    ctx.fillRect(978, 504, 12, 36);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(293, 524 + Math.sin(time * 4) * 3, 6, 6);
    ctx.fillRect(981, 516 + Math.cos(time * 4) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(310, 518, 12, 22);
    ctx.fillRect(958, 510, 12, 30);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(313, 530 + Math.sin(time * 4.2) * 3, 6, 6);
    ctx.fillRect(961, 522 + Math.cos(time * 4.2) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(470, 516, 12, 24);
    ctx.fillRect(798, 508, 12, 32);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(473, 528 + Math.sin(time * 4.3) * 3, 6, 6);
    ctx.fillRect(801, 520 + Math.cos(time * 4.3) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(530, 522, 10, 20);
    ctx.fillRect(740, 514, 10, 28);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(532, 534 + Math.sin(time * 4.4) * 3, 6, 6);
    ctx.fillRect(742, 526 + Math.cos(time * 4.4) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(80, 508, 12, 32);
    ctx.fillRect(1188, 500, 12, 40);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(83, 520 + Math.sin(time * 4.5) * 3, 6, 6);
    ctx.fillRect(1191, 512 + Math.cos(time * 4.5) * 3, 6, 6);
    ctx.fillStyle = 'rgba(255,122,42,0.22)';
    ctx.fillRect(600, 140 + Math.sin(time * 2.1) * 6, 70, 10);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(430, 520, 10, 18);
    ctx.fillRect(840, 512, 10, 26);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(432, 530 + Math.sin(time * 4.6) * 3, 6, 6);
    ctx.fillRect(842, 522 + Math.cos(time * 4.6) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(160, 512, 10, 22);
    ctx.fillRect(1110, 504, 10, 30);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(162, 524 + Math.sin(time * 4.8) * 3, 6, 6);
    ctx.fillRect(1112, 516 + Math.cos(time * 4.8) * 3, 6, 6);
    ctx.fillStyle = 'rgba(255,122,42,0.18)';
    ctx.fillRect(560, 118 + Math.sin(time * 2.2) * 5, 64, 8);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(250, 516, 10, 20);
    ctx.fillRect(1020, 508, 10, 28);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(252, 528 + Math.sin(time * 4.9) * 3, 6, 6);
    ctx.fillRect(1022, 520 + Math.cos(time * 4.9) * 3, 6, 6);
    ctx.fillStyle = 'rgba(255,122,42,0.16)';
    ctx.fillRect(500, 132 + Math.sin(time * 2.3) * 5, 58, 8);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(320, 518, 10, 18);
    ctx.fillRect(950, 510, 10, 26);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(322, 530 + Math.sin(time * 5.0) * 3, 6, 6);
    ctx.fillRect(952, 522 + Math.cos(time * 5.0) * 3, 6, 6);
    ctx.fillStyle = 'rgba(255,122,42,0.14)';
    ctx.fillRect(540, 148 + Math.sin(time * 2.4) * 5, 54, 8);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(390, 522, 10, 16);
    ctx.fillRect(880, 514, 10, 24);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(392, 534 + Math.sin(time * 5.1) * 3, 6, 6);
    ctx.fillRect(882, 526 + Math.cos(time * 5.1) * 3, 6, 6);
    ctx.fillStyle = 'rgba(255,122,42,0.12)';
    ctx.fillRect(580, 164 + Math.sin(time * 2.5) * 5, 50, 8);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(450, 526, 10, 14);
    ctx.fillRect(820, 518, 10, 22);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(452, 538 + Math.sin(time * 5.2) * 3, 6, 6);
    ctx.fillRect(822, 530 + Math.cos(time * 5.2) * 3, 6, 6);
    ctx.fillStyle = 'rgba(255,122,42,0.1)';
    ctx.fillRect(600, 180 + Math.sin(time * 2.6) * 5, 46, 8);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(510, 530, 10, 12);
    ctx.fillRect(760, 522, 10, 20);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(512, 542 + Math.sin(time * 5.3) * 3, 6, 6);
    ctx.fillRect(762, 534 + Math.cos(time * 5.3) * 3, 6, 6);
    ctx.fillStyle = 'rgba(255,122,42,0.08)';
    ctx.fillRect(640, 196 + Math.sin(time * 2.7) * 5, 42, 8);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(90, 500, 12, 28);
    ctx.fillRect(1178, 492, 12, 36);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(93, 512 + Math.sin(time * 5.4) * 3, 6, 6);
    ctx.fillRect(1181, 504 + Math.cos(time * 5.4) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(150, 508, 10, 20);
    ctx.fillRect(1120, 500, 10, 28);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(152, 520 + Math.sin(time * 5.5) * 3, 6, 6);
    ctx.fillRect(1122, 512 + Math.cos(time * 5.5) * 3, 6, 6);
    ctx.fillStyle = 'rgba(255,122,42,0.08)';
    ctx.fillRect(620, 212 + Math.sin(time * 2.8) * 5, 38, 8);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(196, 512, 10, 18);
    ctx.fillRect(1074, 504, 10, 26);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(198, 524 + Math.sin(time * 5.6) * 3, 6, 6);
    ctx.fillRect(1076, 516 + Math.cos(time * 5.6) * 3, 6, 6);
    ctx.fillStyle = 'rgba(255,122,42,0.07)';
    ctx.fillRect(600, 224 + Math.sin(time * 2.9) * 5, 40, 8);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(236, 516, 8, 16);
    ctx.fillRect(1036, 508, 8, 22);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(238, 526 + Math.sin(time * 5.7) * 3, 4, 4);
    ctx.fillRect(1038, 518 + Math.cos(time * 5.7) * 3, 4, 4);
    ctx.fillStyle = 'rgba(255,122,42,0.06)';
    ctx.fillRect(580, 236 + Math.sin(time * 3.0) * 5, 44, 8);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(320, 520, 8, 14);
    ctx.fillRect(952, 512, 8, 20);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(322, 528 + Math.sin(time * 5.8) * 3, 4, 4);
    ctx.fillRect(954, 520 + Math.cos(time * 5.8) * 3, 4, 4);
    ctx.fillStyle = 'rgba(255,122,42,0.05)';
    ctx.fillRect(560, 248 + Math.sin(time * 3.1) * 5, 46, 8);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(360, 524, 8, 12);
    ctx.fillRect(912, 516, 8, 18);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(362, 532 + Math.sin(time * 5.9) * 3, 4, 4);
    ctx.fillRect(914, 524 + Math.cos(time * 5.9) * 3, 4, 4);
    ctx.fillStyle = 'rgba(255,122,42,0.04)';
    ctx.fillRect(540, 260 + Math.sin(time * 3.2) * 5, 48, 8);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(600, 528, 10, 16);
    ctx.fillRect(670, 520, 10, 22);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(603, 536 + Math.sin(time * 6.0) * 3, 4, 4);
    ctx.fillRect(673, 528 + Math.cos(time * 6.0) * 3, 4, 4);
    ctx.fillStyle = 'rgba(255,122,42,0.08)';
    ctx.fillRect(620, 272 + Math.sin(time * 3.3) * 5, 36, 8);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(700, 532, 10, 14);
    ctx.fillRect(568, 524, 10, 22);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(703, 540 + Math.sin(time * 6.1) * 3, 4, 4);
    ctx.fillRect(571, 532 + Math.cos(time * 6.1) * 3, 4, 4);
    ctx.fillStyle = 'rgba(255,122,42,0.07)';
    ctx.fillRect(640, 284 + Math.sin(time * 3.4) * 5, 32, 8);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(732, 540, 10, 12);
    ctx.fillRect(536, 532, 10, 20);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(735, 548 + Math.sin(time * 6.2) * 3, 4, 4);
    ctx.fillRect(539, 540 + Math.cos(time * 6.2) * 3, 4, 4);
    ctx.fillStyle = 'rgba(255,122,42,0.06)';
    ctx.fillRect(664, 296 + Math.sin(time * 3.5) * 5, 28, 8);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(748, 544, 10, 10);
    ctx.fillRect(520, 536, 10, 18);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(751, 550 + Math.sin(time * 6.3) * 3, 4, 4);
    ctx.fillRect(523, 544 + Math.cos(time * 6.3) * 3, 4, 4);
    ctx.fillStyle = 'rgba(255,122,42,0.05)';
    ctx.fillRect(688, 308 + Math.sin(time * 3.6) * 5, 24, 8);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(764, 548, 10, 8);
    ctx.fillRect(504, 540, 10, 16);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(767, 554 + Math.sin(time * 6.4) * 3, 4, 4);
    ctx.fillRect(507, 548 + Math.cos(time * 6.4) * 3, 4, 4);
    ctx.fillStyle = 'rgba(255,122,42,0.04)';
    ctx.fillRect(712, 320 + Math.sin(time * 3.7) * 5, 20, 8);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(780, 552, 10, 8);
    ctx.fillRect(488, 544, 10, 14);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(783, 558 + Math.sin(time * 6.5) * 3, 4, 4);
    ctx.fillRect(491, 552 + Math.cos(time * 6.5) * 3, 4, 4);
    ctx.fillStyle = 'rgba(255,122,42,0.03)';
    ctx.fillRect(736, 332 + Math.sin(time * 3.8) * 5, 16, 8);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(230, 556, 12, 14);
    ctx.fillRect(1038, 548, 12, 18);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(233, 562 + Math.sin(time * 6.6) * 3, 6, 4);
    ctx.fillRect(1041, 554 + Math.cos(time * 6.6) * 3, 6, 4);
    ctx.fillStyle = 'rgba(255,122,42,0.08)';
    ctx.fillRect(648, 208 + Math.sin(time * 2.1) * 6, 30, 8);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(300, 220, 12, 48);
    ctx.fillRect(968, 214, 12, 54);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(303, 214 + Math.sin(time * 4.2) * 3, 6, 8);
    ctx.fillRect(971, 208 + Math.cos(time * 4.2) * 3, 6, 8);
  }
  if (arena.id === 'citadel') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(600, 70, 18, 48);
    ctx.fillRect(662, 70, 18, 48);
    ctx.fillRect(588, 62, 104, 12);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(624, 40, 32, 24);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let i = 0; i < 28; i++) ctx.fillRect((i * 67 + time * 22) % VIEW_W, (i * 37) % 380, 3, 3);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(60, 230, 42, 210);
    ctx.fillRect(1168, 210, 46, 230);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(60, 222, 42, 12);
    ctx.fillRect(1168, 202, 46, 12);
    ctx.fillStyle = '#b9d8ee';
    ctx.fillRect(74, 180, 14, 42);
    ctx.fillRect(1184, 164, 14, 38);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 18; i++) ctx.fillRect((i * 73 + time * 28) % VIEW_W, 40 + ((i * 29 + time * 36) % 280), 3, 3);
    ctx.fillStyle = '#e8f7ff';
    ctx.fillRect(300, 250, 18, 90);
    ctx.fillRect(960, 240, 18, 100);
    ctx.fillStyle = '#b9f0ff';
    ctx.fillRect(296, 242, 26, 10);
    ctx.fillRect(956, 232, 26, 10);
    ctx.fillStyle = 'rgba(215,246,255,0.45)';
    ctx.fillRect(560, 300, 160, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(80, 500, 36, 48);
    ctx.fillRect(1164, 492, 36, 56);
    ctx.fillStyle = 'rgba(185,240,255,0.5)';
    ctx.fillRect(600, 180, 80, 8);
    ctx.fillRect(620, 196, 40, 6);
    ctx.fillStyle = '#d7f4ff';
    ctx.fillRect(420, 430, 16, 70);
    ctx.fillRect(844, 422, 16, 78);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(416, 422, 24, 10);
    ctx.fillRect(840, 414, 24, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(200, 140, 50, 8);
    ctx.fillRect(1020, 150, 54, 8);
    ctx.fillStyle = '#e8f7ff';
    ctx.fillRect(560, 120, 16, 70);
    ctx.fillRect(700, 110, 16, 80);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(556, 112, 24, 10);
    ctx.fillRect(696, 102, 24, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(180, 300, 28, 120);
    ctx.fillRect(1070, 290, 28, 130);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(176, 292, 36, 10);
    ctx.fillRect(1066, 282, 36, 10);
    ctx.fillStyle = 'rgba(185,240,255,0.4)';
    ctx.fillRect(500, 80, 280, 8);
    ctx.fillRect(540, 96, 200, 6);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(40, 360, 24, 140);
    ctx.fillRect(1216, 350, 24, 150);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(36, 352, 32, 10);
    ctx.fillRect(1212, 342, 32, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(620, 220 + Math.sin(time * 1.5) * 6, 40, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(480, 360, 14, 80);
    ctx.fillRect(786, 352, 14, 88);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(476, 352, 22, 10);
    ctx.fillRect(782, 344, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(340, 400, 16, 80);
    ctx.fillRect(920, 392, 16, 88);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(336, 392, 24, 10);
    ctx.fillRect(916, 384, 24, 10);
    ctx.fillStyle = 'rgba(185,240,255,0.4)';
    ctx.fillRect(560, 60, 160, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(476, 352, 22, 10);
    ctx.fillRect(782, 344, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(240, 400, 18, 90);
    ctx.fillRect(1020, 392, 18, 98);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(236, 392, 26, 10);
    ctx.fillRect(1016, 384, 26, 10);
    ctx.fillStyle = 'rgba(185,240,255,0.45)';
    ctx.fillRect(600, 160 + Math.sin(time * 1.8) * 6, 80, 6);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(400, 420, 16, 80);
    ctx.fillRect(860, 412, 16, 88);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(396, 412, 24, 10);
    ctx.fillRect(856, 404, 24, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(620, 120 + Math.sin(time * 1.5) * 5, 40, 6);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(340, 430, 16, 80);
    ctx.fillRect(920, 422, 16, 88);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(336, 422, 24, 10);
    ctx.fillRect(916, 414, 24, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(140, 430, 16, 80);
    ctx.fillRect(1124, 422, 16, 88);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(136, 422, 24, 10);
    ctx.fillRect(1120, 414, 24, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(580, 80 + Math.sin(time * 1.4) * 5, 50, 6);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(260, 390, 14, 70);
    ctx.fillRect(1006, 382, 14, 78);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(256, 382, 22, 10);
    ctx.fillRect(1002, 374, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(380, 400, 14, 64);
    ctx.fillRect(886, 392, 14, 72);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(376, 392, 22, 10);
    ctx.fillRect(882, 384, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(40, 410, 14, 74);
    ctx.fillRect(1226, 402, 14, 82);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(36, 402, 22, 10);
    ctx.fillRect(1222, 394, 22, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.32)';
    ctx.fillRect(600, 50 + Math.sin(time * 1.3) * 5, 48, 6);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(200, 418, 14, 68);
    ctx.fillRect(1066, 410, 14, 76);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(196, 410, 22, 10);
    ctx.fillRect(1062, 402, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(300, 418, 14, 68);
    ctx.fillRect(966, 410, 14, 76);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(296, 410, 22, 10);
    ctx.fillRect(962, 402, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(400, 422, 14, 64);
    ctx.fillRect(866, 414, 14, 72);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(396, 414, 22, 10);
    ctx.fillRect(862, 406, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(500, 426, 14, 60);
    ctx.fillRect(766, 418, 14, 68);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(496, 418, 22, 10);
    ctx.fillRect(762, 410, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(300, 430, 14, 56);
    ctx.fillRect(966, 422, 14, 64);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(296, 422, 22, 10);
    ctx.fillRect(962, 414, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(430, 434, 14, 52);
    ctx.fillRect(836, 426, 14, 60);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(426, 426, 22, 10);
    ctx.fillRect(832, 418, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(200, 436, 14, 50);
    ctx.fillRect(1066, 428, 14, 58);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(196, 428, 22, 10);
    ctx.fillRect(1062, 420, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(90, 440, 14, 46);
    ctx.fillRect(1176, 432, 14, 54);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(86, 432, 22, 10);
    ctx.fillRect(1172, 424, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(140, 444, 14, 42);
    ctx.fillRect(1126, 436, 14, 50);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(136, 436, 22, 10);
    ctx.fillRect(1122, 428, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(220, 448, 14, 40);
    ctx.fillRect(1046, 440, 14, 48);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(216, 440, 22, 10);
    ctx.fillRect(1042, 432, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(160, 456, 14, 36);
    ctx.fillRect(1106, 448, 14, 44);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(156, 448, 22, 10);
    ctx.fillRect(1102, 440, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(250, 452, 14, 38);
    ctx.fillRect(1016, 444, 14, 46);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(246, 444, 22, 10);
    ctx.fillRect(1012, 436, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(280, 456, 12, 34);
    ctx.fillRect(988, 448, 12, 42);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(276, 448, 20, 10);
    ctx.fillRect(984, 440, 20, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(300, 460, 12, 30);
    ctx.fillRect(968, 452, 12, 38);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(296, 452, 20, 10);
    ctx.fillRect(964, 444, 20, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(320, 464, 12, 26);
    ctx.fillRect(948, 456, 12, 34);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(316, 456, 20, 10);
    ctx.fillRect(944, 448, 20, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(340, 468, 12, 22);
    ctx.fillRect(928, 460, 12, 30);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(336, 460, 20, 10);
    ctx.fillRect(924, 452, 20, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(370, 472, 12, 18);
    ctx.fillRect(898, 464, 12, 26);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(366, 464, 20, 10);
    ctx.fillRect(894, 456, 20, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(470, 476, 12, 16);
    ctx.fillRect(798, 468, 12, 24);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(466, 468, 20, 10);
    ctx.fillRect(794, 460, 20, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(530, 484, 10, 14);
    ctx.fillRect(740, 476, 10, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(526, 476, 18, 10);
    ctx.fillRect(736, 468, 18, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(80, 468, 12, 22);
    ctx.fillRect(1188, 460, 12, 30);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(76, 460, 20, 10);
    ctx.fillRect(1184, 452, 20, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(610, 70 + Math.sin(time * 1.2) * 4, 56, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(430, 488, 10, 12);
    ctx.fillRect(840, 480, 10, 20);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(426, 480, 18, 10);
    ctx.fillRect(836, 472, 18, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(160, 492, 10, 16);
    ctx.fillRect(1110, 484, 10, 24);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(156, 484, 18, 10);
    ctx.fillRect(1106, 476, 18, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.24)';
    ctx.fillRect(560, 92 + Math.sin(time * 1.3) * 4, 52, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(250, 494, 10, 14);
    ctx.fillRect(1020, 486, 10, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(246, 486, 18, 10);
    ctx.fillRect(1016, 478, 18, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(500, 108 + Math.sin(time * 1.4) * 4, 48, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(320, 496, 10, 12);
    ctx.fillRect(950, 488, 10, 20);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(316, 488, 18, 10);
    ctx.fillRect(946, 480, 18, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.fillRect(540, 124 + Math.sin(time * 1.5) * 4, 46, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(390, 500, 10, 12);
    ctx.fillRect(880, 492, 10, 20);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(386, 492, 18, 10);
    ctx.fillRect(876, 484, 18, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(580, 140 + Math.sin(time * 1.6) * 4, 42, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(450, 504, 10, 12);
    ctx.fillRect(820, 496, 10, 20);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(446, 496, 18, 10);
    ctx.fillRect(816, 488, 18, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(600, 156 + Math.sin(time * 1.7) * 4, 38, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(510, 508, 10, 12);
    ctx.fillRect(760, 500, 10, 20);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(506, 500, 18, 10);
    ctx.fillRect(756, 492, 18, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(640, 172 + Math.sin(time * 1.8) * 4, 34, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(90, 500, 12, 24);
    ctx.fillRect(1178, 492, 12, 32);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(86, 492, 20, 10);
    ctx.fillRect(1174, 484, 20, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(150, 500, 10, 16);
    ctx.fillRect(1120, 492, 10, 24);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(146, 492, 18, 10);
    ctx.fillRect(1116, 484, 18, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(620, 188 + Math.sin(time * 1.9) * 4, 32, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(196, 504, 10, 14);
    ctx.fillRect(1074, 496, 10, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(192, 496, 18, 10);
    ctx.fillRect(1070, 488, 18, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(600, 200 + Math.sin(time * 2.0) * 4, 36, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(236, 508, 8, 12);
    ctx.fillRect(1036, 500, 8, 18);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(232, 500, 16, 8);
    ctx.fillRect(1032, 492, 16, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(580, 212 + Math.sin(time * 2.1) * 4, 40, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(320, 512, 8, 12);
    ctx.fillRect(952, 504, 8, 18);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(316, 504, 16, 8);
    ctx.fillRect(948, 496, 16, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(560, 224 + Math.sin(time * 2.2) * 4, 42, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(360, 516, 8, 12);
    ctx.fillRect(912, 508, 8, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(356, 508, 16, 8);
    ctx.fillRect(908, 500, 16, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(540, 236 + Math.sin(time * 2.3) * 4, 44, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(600, 520, 10, 16);
    ctx.fillRect(670, 512, 10, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(596, 512, 18, 8);
    ctx.fillRect(666, 504, 18, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(620, 248 + Math.sin(time * 2.4) * 4, 36, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(700, 524, 10, 14);
    ctx.fillRect(568, 516, 10, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(696, 516, 18, 8);
    ctx.fillRect(564, 508, 18, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.fillRect(640, 260 + Math.sin(time * 2.5) * 4, 32, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(732, 532, 10, 12);
    ctx.fillRect(536, 524, 10, 20);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(728, 524, 18, 8);
    ctx.fillRect(532, 516, 18, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(664, 272 + Math.sin(time * 2.6) * 4, 28, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(748, 536, 10, 10);
    ctx.fillRect(520, 528, 10, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(744, 528, 18, 8);
    ctx.fillRect(516, 520, 18, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(688, 284 + Math.sin(time * 2.7) * 4, 24, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(764, 540, 10, 8);
    ctx.fillRect(504, 532, 10, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(760, 532, 18, 8);
    ctx.fillRect(500, 524, 18, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(712, 296 + Math.sin(time * 2.8) * 4, 20, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(780, 544, 10, 8);
    ctx.fillRect(488, 536, 10, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(776, 536, 18, 8);
    ctx.fillRect(484, 528, 18, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(736, 308 + Math.sin(time * 2.9) * 4, 16, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(240, 548, 12, 16);
    ctx.fillRect(1028, 540, 12, 20);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(236, 536, 20, 8);
    ctx.fillRect(1024, 528, 20, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(652, 184 + Math.sin(time * 1.5) * 5, 28, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(308, 208, 8, 50);
    ctx.fillRect(964, 202, 8, 56);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(304, 200, 16, 8);
    ctx.fillRect(960, 194, 16, 8);
  }
  if (arena.id === 'foundry') {
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(560, 48, 160, 28);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(572, 56, 40, 12);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(668, 56, 40, 12);
    ctx.fillStyle = 'rgba(90,208,255,0.14)';
    ctx.fillRect(0, 0, VIEW_W, 100);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(40, 24, 110, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1120, 36, 110, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(200, 40, 20, 130);
    ctx.fillRect(1040, 50, 20, 150);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(196, 36, 28, 8);
    ctx.fillRect(1036, 46, 28, 8);
    ctx.fillStyle = 'rgba(255,122,208,0.18)';
    ctx.fillRect(0, 640, VIEW_W, 8);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(320, 70, 80, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(860, 88, 90, 4);
    ctx.fillStyle = 'rgba(90,208,255,0.35)';
    ctx.fillRect(318, 74, 84, 18);
    ctx.fillStyle = '#1c2038';
    ctx.fillRect(560, 80, 160, 18);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(572, 86, 40, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(668, 86, 40, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(90, 470, 36, 90);
    ctx.fillRect(1154, 460, 36, 100);
    ctx.fillStyle = 'rgba(90,208,255,0.45)';
    ctx.fillRect(96, 478, 24, 8);
    ctx.fillRect(1160, 468, 24, 8);
    ctx.fillStyle = 'rgba(255,122,208,0.28)';
    ctx.fillRect(400, 140 + Math.sin(time * 3) * 6, 70, 6);
    ctx.fillRect(800, 160 + Math.cos(time * 3) * 6, 70, 6);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(200, 200, 8, 40);
    ctx.fillRect(1070, 210, 8, 40);
    ctx.fillStyle = '#1c2038';
    ctx.fillRect(430, 500, 28, 70);
    ctx.fillRect(822, 492, 28, 78);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(436, 508, 16, 6);
    ctx.fillRect(828, 500, 16, 6);
    ctx.fillStyle = 'rgba(90,208,255,0.4)';
    ctx.fillRect(300, 120 + Math.sin(time * 4) * 5, 40, 4);
    ctx.fillRect(940, 130 + Math.cos(time * 4) * 5, 40, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(620, 48, 40, 4);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(618, 54, 44, 10);
    ctx.fillStyle = '#1c2038';
    ctx.fillRect(40, 430, 22, 80);
    ctx.fillRect(1218, 424, 22, 86);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(140, 60, 70, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(980, 72, 80, 4);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(300, 430, 24, 90);
    ctx.fillRect(956, 422, 24, 98);
    ctx.fillStyle = 'rgba(90,208,255,0.5)';
    ctx.fillRect(304, 438, 16, 6);
    ctx.fillRect(960, 430, 16, 6);
    ctx.fillStyle = '#1c2038';
    ctx.fillRect(470, 400, 18, 70);
    ctx.fillRect(792, 392, 18, 78);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(474, 408, 10, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(796, 400, 10, 6);
    ctx.fillStyle = 'rgba(90,208,255,0.35)';
    ctx.fillRect(560, 180 + Math.sin(time * 2.6) * 6, 160, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(160, 360, 18, 80);
    ctx.fillRect(1100, 352, 18, 88);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(164, 368, 10, 6);
    ctx.fillRect(1104, 360, 10, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(620, 430, 16, 70);
    ctx.fillRect(700, 422, 16, 78);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(624, 438, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(704, 430, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(250, 450, 20, 80);
    ctx.fillRect(1010, 442, 20, 88);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(254, 458, 12, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1014, 450, 12, 6);
    ctx.fillStyle = 'rgba(90,208,255,0.35)';
    ctx.fillRect(560, 100 + Math.sin(time * 3.2) * 5, 70, 5);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(430, 440, 18, 80);
    ctx.fillRect(830, 432, 18, 88);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(434, 448, 10, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(834, 440, 10, 6);
    ctx.fillStyle = 'rgba(255,122,208,0.35)';
    ctx.fillRect(600, 70 + Math.sin(time * 2.8) * 4, 80, 5);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(160, 450, 16, 80);
    ctx.fillRect(1104, 442, 16, 88);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(164, 462, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1108, 454, 8, 6);
    ctx.fillStyle = 'rgba(90,208,255,0.32)';
    ctx.fillRect(540, 50 + Math.sin(time * 3) * 4, 70, 5);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(300, 458, 16, 72);
    ctx.fillRect(964, 450, 16, 80);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(304, 470, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(968, 462, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(40, 448, 16, 82);
    ctx.fillRect(1224, 440, 16, 90);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(44, 460, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1228, 452, 8, 6);
    ctx.fillStyle = 'rgba(90,208,255,0.3)';
    ctx.fillRect(560, 36 + Math.sin(time * 2.6) * 4, 64, 5);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(200, 456, 16, 74);
    ctx.fillRect(1064, 448, 16, 82);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(204, 468, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1068, 460, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(360, 456, 16, 74);
    ctx.fillRect(904, 448, 16, 82);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(364, 468, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(908, 460, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(470, 460, 16, 70);
    ctx.fillRect(794, 452, 16, 78);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(474, 472, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(798, 464, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(540, 464, 14, 66);
    ctx.fillRect(726, 456, 14, 74);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(544, 476, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(730, 468, 6, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(400, 468, 14, 62);
    ctx.fillRect(866, 460, 14, 70);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(404, 480, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(870, 472, 6, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(330, 472, 14, 58);
    ctx.fillRect(936, 464, 14, 66);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(334, 484, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(940, 476, 6, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(250, 476, 14, 54);
    ctx.fillRect(1016, 468, 14, 62);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(254, 488, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1020, 480, 6, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(170, 480, 14, 50);
    ctx.fillRect(1096, 472, 14, 58);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(174, 492, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1100, 484, 6, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(90, 484, 14, 46);
    ctx.fillRect(1176, 476, 14, 54);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(94, 496, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1180, 488, 6, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(250, 488, 14, 42);
    ctx.fillRect(1016, 480, 14, 50);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(254, 500, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1020, 492, 6, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(160, 496, 14, 38);
    ctx.fillRect(1106, 488, 14, 46);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(164, 508, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1110, 500, 6, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(210, 492, 14, 42);
    ctx.fillRect(1056, 484, 14, 50);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(214, 504, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1060, 496, 6, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(230, 496, 12, 38);
    ctx.fillRect(1038, 488, 12, 46);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(233, 508, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1041, 500, 6, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(250, 500, 12, 34);
    ctx.fillRect(1018, 492, 12, 42);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(253, 512, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1021, 504, 6, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(270, 504, 12, 30);
    ctx.fillRect(998, 496, 12, 38);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(273, 516, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1001, 508, 6, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(290, 508, 12, 26);
    ctx.fillRect(978, 500, 12, 34);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(293, 520, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(981, 512, 6, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(310, 514, 12, 22);
    ctx.fillRect(958, 506, 12, 30);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(313, 526, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(961, 518, 6, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(470, 512, 12, 24);
    ctx.fillRect(798, 504, 12, 32);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(473, 524, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(801, 516, 6, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(530, 520, 10, 20);
    ctx.fillRect(740, 512, 10, 28);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(532, 530, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(742, 522, 6, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(390, 516, 12, 22);
    ctx.fillRect(878, 508, 12, 30);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(393, 528, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(881, 520, 6, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(80, 500, 12, 36);
    ctx.fillRect(1188, 492, 12, 44);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(83, 512, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1191, 504, 6, 6);
    ctx.fillStyle = 'rgba(90,208,255,0.22)';
    ctx.fillRect(600, 48 + Math.sin(time * 1.7) * 4, 70, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(430, 524, 10, 16);
    ctx.fillRect(840, 516, 10, 24);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(432, 532, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(842, 524, 6, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(160, 508, 10, 24);
    ctx.fillRect(1110, 500, 10, 32);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(162, 520, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1112, 512, 6, 6);
    ctx.fillStyle = 'rgba(90,208,255,0.2)';
    ctx.fillRect(560, 62 + Math.sin(time * 1.8) * 4, 58, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(250, 512, 10, 22);
    ctx.fillRect(1020, 504, 10, 30);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(252, 524, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1022, 516, 6, 6);
    ctx.fillStyle = 'rgba(90,208,255,0.18)';
    ctx.fillRect(500, 76 + Math.sin(time * 1.9) * 4, 54, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(320, 514, 10, 20);
    ctx.fillRect(950, 506, 10, 28);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(322, 526, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(952, 518, 6, 6);
    ctx.fillStyle = 'rgba(90,208,255,0.16)';
    ctx.fillRect(540, 90 + Math.sin(time * 2.0) * 4, 50, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(390, 518, 10, 18);
    ctx.fillRect(880, 510, 10, 26);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(392, 530, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(882, 522, 6, 6);
    ctx.fillStyle = 'rgba(90,208,255,0.14)';
    ctx.fillRect(580, 104 + Math.sin(time * 2.1) * 4, 46, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(450, 522, 10, 16);
    ctx.fillRect(820, 514, 10, 24);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(452, 534, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(822, 526, 6, 6);
    ctx.fillStyle = 'rgba(90,208,255,0.12)';
    ctx.fillRect(600, 118 + Math.sin(time * 2.2) * 4, 42, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(510, 526, 10, 14);
    ctx.fillRect(760, 518, 10, 22);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(512, 538, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(762, 530, 6, 6);
    ctx.fillStyle = 'rgba(90,208,255,0.1)';
    ctx.fillRect(640, 132 + Math.sin(time * 2.3) * 4, 38, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(90, 508, 12, 22);
    ctx.fillRect(1178, 500, 12, 30);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(93, 518, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1181, 510, 6, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(150, 512, 10, 18);
    ctx.fillRect(1120, 504, 10, 26);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(152, 522, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1122, 514, 6, 6);
    ctx.fillStyle = 'rgba(90,208,255,0.1)';
    ctx.fillRect(620, 146 + Math.sin(time * 2.4) * 4, 34, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(196, 516, 10, 16);
    ctx.fillRect(1074, 508, 10, 24);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(198, 526, 6, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1076, 518, 6, 6);
    ctx.fillStyle = 'rgba(90,208,255,0.08)';
    ctx.fillRect(600, 158 + Math.sin(time * 2.5) * 4, 38, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(236, 520, 8, 14);
    ctx.fillRect(1036, 512, 8, 20);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(238, 528, 4, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1038, 520, 4, 4);
    ctx.fillStyle = 'rgba(90,208,255,0.07)';
    ctx.fillRect(580, 170 + Math.sin(time * 2.6) * 4, 42, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(320, 524, 8, 12);
    ctx.fillRect(952, 516, 8, 18);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(322, 530, 4, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(954, 522, 4, 4);
    ctx.fillStyle = 'rgba(90,208,255,0.06)';
    ctx.fillRect(560, 182 + Math.sin(time * 2.7) * 4, 44, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(360, 528, 8, 12);
    ctx.fillRect(912, 520, 8, 16);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(362, 534, 4, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(914, 526, 4, 4);
    ctx.fillStyle = 'rgba(90,208,255,0.05)';
    ctx.fillRect(540, 194 + Math.sin(time * 2.8) * 4, 46, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(600, 532, 10, 16);
    ctx.fillRect(670, 524, 10, 22);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(603, 538, 4, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(673, 530, 4, 4);
    ctx.fillStyle = 'rgba(90,208,255,0.1)';
    ctx.fillRect(620, 206 + Math.sin(time * 2.9) * 4, 36, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(700, 536, 10, 14);
    ctx.fillRect(568, 528, 10, 22);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(703, 542, 4, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(571, 534, 4, 4);
    ctx.fillStyle = 'rgba(90,208,255,0.09)';
    ctx.fillRect(640, 218 + Math.sin(time * 3.0) * 4, 32, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(732, 544, 10, 12);
    ctx.fillRect(536, 536, 10, 20);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(735, 550, 4, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(539, 542, 4, 4);
    ctx.fillStyle = 'rgba(90,208,255,0.08)';
    ctx.fillRect(664, 230 + Math.sin(time * 3.1) * 4, 28, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(748, 548, 10, 10);
    ctx.fillRect(520, 540, 10, 16);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(751, 554, 4, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(523, 546, 4, 4);
    ctx.fillStyle = 'rgba(90,208,255,0.07)';
    ctx.fillRect(688, 242 + Math.sin(time * 3.2) * 4, 24, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(764, 552, 10, 8);
    ctx.fillRect(504, 544, 10, 14);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(767, 558, 4, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(507, 550, 4, 4);
    ctx.fillStyle = 'rgba(90,208,255,0.06)';
    ctx.fillRect(712, 254 + Math.sin(time * 3.3) * 4, 20, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(780, 556, 10, 8);
    ctx.fillRect(488, 548, 10, 12);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(783, 562, 4, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(491, 554, 4, 4);
    ctx.fillStyle = 'rgba(90,208,255,0.05)';
    ctx.fillRect(736, 266 + Math.sin(time * 3.4) * 4, 16, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(236, 560, 12, 14);
    ctx.fillRect(1032, 552, 12, 18);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(239, 566, 6, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1035, 558, 6, 4);
    ctx.fillStyle = 'rgba(90,208,255,0.1)';
    ctx.fillRect(656, 176 + Math.sin(time * 1.8) * 5, 28, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(304, 196, 14, 40);
    ctx.fillRect(962, 190, 14, 46);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(308, 202, 6, 8);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(966, 196, 6, 8);
  }
  if (arena.id === 'verdant') {
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(180, 70, 70, 18);
    ctx.fillRect(860, 110, 90, 16);
    ctx.fillStyle = '#2f7a38';
    ctx.fillRect(90, 548, 16, 60);
    ctx.fillRect(70, 528, 56, 28);
    ctx.fillRect(1180, 548, 16, 60);
    ctx.fillRect(1160, 526, 56, 30);
    ctx.fillStyle = '#f0d36a';
    ctx.fillRect(620, 548, 8, 60);
    ctx.fillStyle = '#d4451c';
    ctx.fillRect(628, 548, 28, 16);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(420, 140, 80, 14);
    ctx.fillStyle = '#2a6a30';
    ctx.fillRect(300, 558, 12, 50);
    ctx.fillRect(286, 540, 40, 22);
    ctx.fillStyle = '#d0f8a0';
    ctx.fillRect(96, 536, 8, 8);
    ctx.fillRect(1186, 534, 8, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(640, 90, 60, 12);
  }
  if (arena.id === 'caldera') {
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(560, 360, 18, 70);
    ctx.fillRect(700, 352, 18, 78);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(564, 372 + Math.sin(time * 5) * 3, 10, 8);
    ctx.fillRect(704, 364 + Math.cos(time * 5) * 3, 10, 8);
    ctx.fillStyle = '#3a1810';
    ctx.fillRect(180, 500, 22, 70);
    ctx.fillRect(1060, 492, 22, 78);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(186, 512 + Math.sin(time * 4) * 3, 10, 8);
    ctx.fillRect(1066, 504 + Math.cos(time * 4) * 3, 10, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(430, 470, 16, 70);
    ctx.fillRect(830, 462, 16, 78);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(434, 482 + Math.sin(time * 4.4) * 3, 8, 8);
    ctx.fillRect(834, 474 + Math.cos(time * 4.4) * 3, 8, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(90, 470, 16, 70);
    ctx.fillRect(1174, 462, 16, 78);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(94, 482 + Math.sin(time * 4.8) * 3, 8, 8);
    ctx.fillRect(1178, 474 + Math.cos(time * 4.8) * 3, 8, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(250, 478, 14, 62);
    ctx.fillRect(1016, 470, 14, 70);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(254, 490 + Math.sin(time * 4.5) * 3, 6, 6);
    ctx.fillRect(1020, 482 + Math.cos(time * 4.5) * 3, 6, 6);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(360, 482, 14, 58);
    ctx.fillRect(906, 474, 14, 66);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(364, 494 + Math.sin(time * 4.6) * 3, 6, 6);
    ctx.fillRect(910, 486 + Math.cos(time * 4.6) * 3, 6, 6);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(140, 486, 14, 54);
    ctx.fillRect(1126, 478, 14, 62);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(144, 498 + Math.sin(time * 4.7) * 3, 6, 6);
    ctx.fillRect(1130, 490 + Math.cos(time * 4.7) * 3, 6, 6);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(200, 490, 12, 50);
    ctx.fillRect(1068, 482, 12, 58);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(203, 500 + Math.sin(time * 4.9) * 3, 6, 6);
    ctx.fillRect(1071, 492 + Math.cos(time * 4.9) * 3, 6, 6);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(320, 494, 12, 46);
    ctx.fillRect(948, 486, 12, 54);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(323, 504 + Math.sin(time * 5.1) * 3, 6, 6);
    ctx.fillRect(951, 496 + Math.cos(time * 5.1) * 3, 6, 6);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(430, 498, 12, 42);
    ctx.fillRect(838, 490, 12, 50);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(433, 508 + Math.sin(time * 5.2) * 3, 6, 6);
    ctx.fillRect(841, 500 + Math.cos(time * 5.2) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(310, 516, 12, 24);
    ctx.fillRect(958, 508, 12, 32);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(313, 528 + Math.sin(time * 3.9) * 3, 6, 6);
    ctx.fillRect(961, 520 + Math.cos(time * 3.9) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(250, 500, 12, 40);
    ctx.fillRect(1018, 492, 12, 48);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(253, 512 + Math.sin(time * 4.1) * 3, 6, 6);
    ctx.fillRect(1021, 504 + Math.cos(time * 4.1) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(390, 508, 12, 32);
    ctx.fillRect(878, 500, 12, 40);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(393, 520 + Math.sin(time * 4.4) * 3, 6, 6);
    ctx.fillRect(881, 512 + Math.cos(time * 4.4) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(160, 514, 10, 26);
    ctx.fillRect(1110, 506, 10, 34);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(162, 526 + Math.sin(time * 4.5) * 3, 6, 6);
    ctx.fillRect(1112, 518 + Math.cos(time * 4.5) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(220, 518, 10, 22);
    ctx.fillRect(1050, 510, 10, 30);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(222, 530 + Math.sin(time * 4.6) * 3, 6, 6);
    ctx.fillRect(1052, 522 + Math.cos(time * 4.6) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(280, 522, 10, 18);
    ctx.fillRect(990, 514, 10, 26);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(282, 534 + Math.sin(time * 4.7) * 3, 6, 6);
    ctx.fillRect(992, 526 + Math.cos(time * 4.7) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(140, 530, 10, 18);
    ctx.fillRect(1130, 522, 10, 26);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(142, 540 + Math.sin(time * 4.8) * 3, 6, 6);
    ctx.fillRect(1132, 532 + Math.cos(time * 4.8) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(200, 534, 10, 16);
    ctx.fillRect(1070, 526, 10, 22);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(202, 544 + Math.sin(time * 4.9) * 3, 6, 6);
    ctx.fillRect(1072, 536 + Math.cos(time * 4.9) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(320, 538, 10, 14);
    ctx.fillRect(950, 530, 10, 20);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(322, 546 + Math.sin(time * 5.0) * 3, 6, 6);
    ctx.fillRect(952, 538 + Math.cos(time * 5.0) * 3, 6, 6);
    ctx.fillStyle = '#1a0a06';
    ctx.fillRect(380, 542, 10, 12);
    ctx.fillRect(890, 534, 10, 18);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(382, 548 + Math.sin(time * 5.1) * 3, 6, 6);
    ctx.fillRect(892, 540 + Math.cos(time * 5.1) * 3, 6, 6);
    ctx.fillStyle = '#3a1810';
    ctx.fillRect(430, 528, 14, 28);
    ctx.fillRect(840, 520, 14, 36);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(434, 522 + Math.sin(time * 5.4) * 3, 6, 8);
    ctx.fillRect(844, 514 + Math.cos(time * 5.4) * 3, 6, 8);
  }
  if (arena.id === 'citadel') {
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(620, 280, 16, 70);
    ctx.fillRect(644, 272, 16, 78);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(616, 272, 24, 10);
    ctx.fillRect(640, 264, 24, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(220, 300, 14, 80);
    ctx.fillRect(1046, 292, 14, 88);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(216, 292, 22, 10);
    ctx.fillRect(1042, 284, 22, 10);
    ctx.fillStyle = 'rgba(185,240,255,0.45)';
    ctx.fillRect(500, 140, 60, 6);
    ctx.fillRect(720, 160, 50, 6);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(80, 430, 18, 90);
    ctx.fillRect(1180, 422, 18, 98);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(74, 420, 30, 12);
    ctx.fillRect(1174, 412, 30, 12);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(430, 400, 14, 70);
    ctx.fillRect(836, 392, 14, 78);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(426, 392, 22, 10);
    ctx.fillRect(832, 384, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(300, 360, 14, 70);
    ctx.fillRect(966, 352, 14, 78);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(296, 352, 22, 10);
    ctx.fillRect(962, 344, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(180, 400, 14, 70);
    ctx.fillRect(1086, 392, 14, 78);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(176, 392, 22, 10);
    ctx.fillRect(1082, 384, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(280, 404, 14, 66);
    ctx.fillRect(986, 396, 14, 74);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(276, 396, 22, 10);
    ctx.fillRect(982, 388, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(140, 408, 14, 62);
    ctx.fillRect(1126, 400, 14, 70);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(136, 400, 22, 10);
    ctx.fillRect(1122, 392, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(200, 412, 12, 58);
    ctx.fillRect(1068, 404, 12, 66);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(196, 404, 20, 10);
    ctx.fillRect(1064, 396, 20, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(320, 416, 12, 54);
    ctx.fillRect(948, 408, 12, 62);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(316, 408, 20, 10);
    ctx.fillRect(944, 400, 20, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(430, 420, 12, 50);
    ctx.fillRect(838, 412, 12, 58);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(426, 412, 20, 10);
    ctx.fillRect(834, 404, 20, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(360, 472, 12, 18);
    ctx.fillRect(908, 464, 12, 26);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(356, 464, 20, 10);
    ctx.fillRect(904, 456, 20, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(250, 448, 12, 28);
    ctx.fillRect(1018, 440, 12, 36);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(246, 440, 20, 10);
    ctx.fillRect(1014, 432, 20, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(390, 456, 12, 24);
    ctx.fillRect(878, 448, 12, 32);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(386, 448, 20, 10);
    ctx.fillRect(874, 440, 20, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(160, 460, 10, 22);
    ctx.fillRect(1110, 452, 10, 30);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(156, 452, 18, 10);
    ctx.fillRect(1106, 444, 18, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(220, 464, 10, 20);
    ctx.fillRect(1050, 456, 10, 28);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(216, 456, 18, 10);
    ctx.fillRect(1046, 448, 18, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(280, 468, 10, 18);
    ctx.fillRect(990, 460, 10, 26);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(276, 460, 18, 10);
    ctx.fillRect(986, 452, 18, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(160, 472, 10, 16);
    ctx.fillRect(1110, 464, 10, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(156, 464, 18, 10);
    ctx.fillRect(1106, 456, 18, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(360, 476, 10, 14);
    ctx.fillRect(910, 468, 10, 20);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(356, 468, 18, 10);
    ctx.fillRect(906, 460, 18, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(400, 480, 10, 12);
    ctx.fillRect(870, 472, 10, 18);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(396, 472, 18, 10);
    ctx.fillRect(866, 464, 18, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(430, 484, 10, 14);
    ctx.fillRect(840, 476, 10, 20);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(426, 476, 18, 10);
    ctx.fillRect(836, 468, 18, 10);
  }
  if (arena.id === 'temple') {
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(600, 340, 14, 64);
    ctx.fillRect(666, 332, 14, 72);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(594, 328, 26, 12);
    ctx.fillRect(660, 320, 26, 12);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(240, 300, 18, 70);
    ctx.fillRect(1020, 292, 18, 78);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(234, 292, 30, 10);
    ctx.fillRect(1014, 284, 30, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(80, 560, 70, 10);
    ctx.fillRect(1120, 552, 70, 10);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(430, 250, 22, 8);
    ctx.fillRect(820, 240, 22, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(438, 258 + Math.sin(time * 2) * 4, 8, 18);
    ctx.fillRect(828, 248 + Math.cos(time * 2) * 4, 8, 18);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(160, 280, 18, 8);
    ctx.fillRect(1100, 272, 18, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(168, 288 + Math.sin(time * 2.2) * 4, 6, 16);
    ctx.fillRect(1108, 280 + Math.cos(time * 2.2) * 4, 6, 16);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(360, 430, 14, 70);
    ctx.fillRect(906, 422, 14, 78);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(354, 418, 26, 12);
    ctx.fillRect(900, 410, 26, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(500, 360, 14, 70);
    ctx.fillRect(766, 352, 14, 78);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(494, 348, 26, 12);
    ctx.fillRect(760, 340, 26, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(200, 140 + Math.sin(time * 1.6) * 6, 60, 10);
    ctx.fillRect(1020, 160 + Math.cos(time * 1.8) * 6, 64, 10);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(90, 400, 14, 70);
    ctx.fillRect(1176, 392, 14, 78);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(84, 388, 26, 12);
    ctx.fillRect(1170, 380, 26, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(250, 410, 14, 64);
    ctx.fillRect(1016, 402, 14, 72);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(244, 398, 26, 12);
    ctx.fillRect(1010, 390, 26, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(340, 414, 14, 60);
    ctx.fillRect(926, 406, 14, 68);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(334, 402, 26, 12);
    ctx.fillRect(920, 394, 26, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(140, 418, 14, 56);
    ctx.fillRect(1126, 410, 14, 64);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(134, 406, 26, 12);
    ctx.fillRect(1120, 398, 26, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(200, 422, 12, 52);
    ctx.fillRect(1068, 414, 12, 60);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(194, 410, 24, 12);
    ctx.fillRect(1062, 402, 24, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(320, 426, 12, 48);
    ctx.fillRect(948, 418, 12, 56);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(314, 414, 24, 12);
    ctx.fillRect(942, 406, 24, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(430, 430, 12, 44);
    ctx.fillRect(838, 422, 12, 52);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(424, 418, 24, 12);
    ctx.fillRect(832, 410, 24, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(350, 452, 12, 22);
    ctx.fillRect(918, 444, 12, 30);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(344, 440, 24, 12);
    ctx.fillRect(912, 432, 24, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(250, 430, 12, 36);
    ctx.fillRect(1018, 422, 12, 44);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(244, 418, 24, 12);
    ctx.fillRect(1012, 410, 24, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(390, 438, 12, 28);
    ctx.fillRect(878, 430, 12, 36);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(384, 426, 24, 12);
    ctx.fillRect(872, 418, 24, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(160, 442, 10, 26);
    ctx.fillRect(1110, 434, 10, 34);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(154, 430, 22, 12);
    ctx.fillRect(1104, 422, 22, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(220, 446, 10, 24);
    ctx.fillRect(1050, 438, 10, 32);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(214, 434, 22, 12);
    ctx.fillRect(1044, 426, 22, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(280, 450, 10, 20);
    ctx.fillRect(990, 442, 10, 28);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(274, 438, 22, 12);
    ctx.fillRect(984, 430, 22, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(110, 456, 10, 18);
    ctx.fillRect(1160, 448, 10, 26);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(104, 444, 22, 12);
    ctx.fillRect(1154, 436, 22, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(160, 460, 10, 16);
    ctx.fillRect(1110, 452, 10, 22);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(154, 448, 22, 12);
    ctx.fillRect(1104, 440, 22, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(360, 464, 10, 14);
    ctx.fillRect(910, 456, 10, 20);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(354, 452, 22, 12);
    ctx.fillRect(904, 444, 22, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(400, 468, 10, 12);
    ctx.fillRect(870, 460, 10, 18);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(394, 456, 22, 12);
    ctx.fillRect(864, 448, 22, 12);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(430, 472, 10, 14);
    ctx.fillRect(840, 464, 10, 20);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(424, 460, 22, 12);
    ctx.fillRect(834, 452, 22, 12);
  }
  if (arena.id === 'foundry') {
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(600, 300, 16, 70);
    ctx.fillRect(664, 292, 16, 78);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(604, 308, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(668, 300, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(240, 340, 18, 80);
    ctx.fillRect(1020, 332, 18, 88);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(244, 352, 10, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1024, 344, 10, 6);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(80, 180, 70, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1120, 200, 70, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(90, 470, 20, 80);
    ctx.fillRect(1160, 462, 20, 88);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(500, 90, 50, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(730, 100, 50, 4);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(360, 400, 16, 70);
    ctx.fillRect(904, 392, 16, 78);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(364, 412, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(908, 404, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(480, 360, 16, 80);
    ctx.fillRect(784, 352, 16, 88);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(484, 372, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(788, 364, 8, 6);
    ctx.fillStyle = 'rgba(90,208,255,0.32)';
    ctx.fillRect(300, 80 + Math.sin(time * 3) * 4, 60, 5);
    ctx.fillStyle = 'rgba(255,122,208,0.32)';
    ctx.fillRect(920, 90 + Math.cos(time * 3) * 4, 60, 5);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(140, 380, 16, 70);
    ctx.fillRect(1124, 372, 16, 78);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(144, 392, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1128, 384, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(280, 400, 16, 70);
    ctx.fillRect(984, 392, 16, 78);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(284, 412, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(988, 404, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(430, 410, 16, 70);
    ctx.fillRect(834, 402, 16, 78);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(434, 422, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(838, 414, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(520, 414, 16, 66);
    ctx.fillRect(744, 406, 16, 74);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(524, 426, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(748, 418, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(140, 418, 16, 62);
    ctx.fillRect(1124, 410, 16, 70);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(144, 430, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1128, 422, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(200, 422, 14, 58);
    ctx.fillRect(1066, 414, 14, 66);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(203, 434, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1069, 426, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(320, 426, 14, 54);
    ctx.fillRect(946, 418, 14, 62);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(323, 438, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(949, 430, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(430, 430, 14, 50);
    ctx.fillRect(836, 422, 14, 58);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(433, 442, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(839, 434, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(350, 438, 14, 42);
    ctx.fillRect(916, 430, 14, 50);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(353, 450, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(919, 442, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(250, 420, 14, 48);
    ctx.fillRect(1016, 412, 14, 56);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(253, 432, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1019, 424, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(160, 428, 12, 44);
    ctx.fillRect(1108, 420, 12, 52);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(163, 440, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1111, 432, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(220, 432, 12, 40);
    ctx.fillRect(1050, 424, 12, 48);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(223, 444, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1053, 436, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(280, 436, 12, 36);
    ctx.fillRect(990, 428, 12, 44);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(283, 448, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(993, 440, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(110, 444, 12, 28);
    ctx.fillRect(1158, 436, 12, 36);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(113, 454, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1161, 446, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(160, 448, 12, 24);
    ctx.fillRect(1110, 440, 12, 32);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(163, 458, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1113, 450, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(360, 452, 12, 20);
    ctx.fillRect(910, 444, 12, 28);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(363, 462, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(913, 454, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(400, 456, 12, 18);
    ctx.fillRect(870, 448, 12, 26);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(403, 466, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(873, 458, 8, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(430, 460, 12, 20);
    ctx.fillRect(840, 452, 12, 28);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(433, 470, 8, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(843, 462, 8, 6);
  }
  if (arena.id === 'graveyard') {
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(600, 360, 16, 70);
    ctx.fillRect(664, 352, 16, 78);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(604, 368, 8, 6);
    ctx.fillRect(668, 360, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(180, 500, 22, 70);
    ctx.fillRect(1080, 492, 22, 78);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(186, 512, 10, 8);
    ctx.fillRect(1086, 504, 10, 8);
    ctx.fillStyle = 'rgba(201,212,255,0.28)';
    ctx.fillRect(400, 180 + Math.sin(time * 1.4) * 8, 90, 8);
    ctx.fillRect(780, 210 + Math.cos(time * 1.4) * 8, 80, 8);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(320, 470, 18, 80);
    ctx.fillRect(940, 462, 18, 88);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(324, 482, 8, 6);
    ctx.fillRect(944, 474, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(470, 450, 18, 80);
    ctx.fillRect(790, 442, 18, 88);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(474, 462, 8, 6);
    ctx.fillRect(794, 454, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(250, 450, 16, 70);
    ctx.fillRect(1014, 442, 16, 78);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(254, 458, 8, 6);
    ctx.fillRect(1018, 450, 8, 6);
    ctx.fillStyle = 'rgba(201,212,255,0.32)';
    ctx.fillRect(560, 140 + Math.sin(time * 1.7) * 6, 60, 8);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(540, 480, 18, 70);
    ctx.fillRect(740, 472, 18, 78);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(544, 492, 8, 6);
    ctx.fillRect(744, 484, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(400, 460, 16, 80);
    ctx.fillRect(860, 452, 16, 88);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(404, 472, 8, 6);
    ctx.fillRect(864, 464, 8, 6);
    ctx.fillStyle = 'rgba(201,212,255,0.28)';
    ctx.fillRect(620, 100 + Math.sin(time * 1.5) * 6, 50, 8);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(80, 490, 18, 70);
    ctx.fillRect(1180, 482, 18, 78);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(84, 502, 8, 6);
    ctx.fillRect(1184, 494, 8, 6);
    ctx.fillStyle = 'rgba(201,212,255,0.3)';
    ctx.fillRect(560, 70 + Math.sin(time * 1.6) * 6, 60, 8);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(90, 470, 16, 70);
    ctx.fillRect(1174, 462, 16, 78);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(94, 482, 8, 6);
    ctx.fillRect(1178, 474, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(320, 470, 16, 70);
    ctx.fillRect(944, 462, 16, 78);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(324, 482, 8, 6);
    ctx.fillRect(948, 474, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(430, 470, 16, 70);
    ctx.fillRect(834, 462, 16, 78);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(434, 482, 8, 6);
    ctx.fillRect(838, 474, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(520, 474, 16, 66);
    ctx.fillRect(744, 466, 16, 74);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(524, 486, 8, 6);
    ctx.fillRect(748, 478, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(250, 478, 16, 62);
    ctx.fillRect(1014, 470, 16, 70);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(254, 490, 8, 6);
    ctx.fillRect(1018, 482, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(390, 482, 16, 58);
    ctx.fillRect(874, 474, 16, 66);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(394, 494, 8, 6);
    ctx.fillRect(878, 486, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(140, 486, 16, 54);
    ctx.fillRect(1124, 478, 16, 62);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(144, 498, 8, 6);
    ctx.fillRect(1128, 490, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(200, 490, 14, 50);
    ctx.fillRect(1066, 482, 14, 58);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(203, 500, 8, 6);
    ctx.fillRect(1069, 492, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(320, 494, 14, 46);
    ctx.fillRect(946, 486, 14, 54);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(323, 504, 8, 6);
    ctx.fillRect(949, 496, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(430, 498, 14, 42);
    ctx.fillRect(836, 490, 14, 50);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(433, 508, 8, 6);
    ctx.fillRect(839, 500, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(360, 502, 14, 38);
    ctx.fillRect(906, 494, 14, 46);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(363, 512, 8, 6);
    ctx.fillRect(909, 504, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(250, 506, 14, 34);
    ctx.fillRect(1016, 498, 14, 42);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(253, 516, 8, 6);
    ctx.fillRect(1019, 508, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(390, 510, 14, 30);
    ctx.fillRect(876, 502, 14, 38);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(393, 520, 8, 6);
    ctx.fillRect(879, 512, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(160, 514, 12, 28);
    ctx.fillRect(1108, 506, 12, 36);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(163, 524, 8, 6);
    ctx.fillRect(1111, 516, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(220, 518, 12, 26);
    ctx.fillRect(1050, 510, 12, 34);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(223, 528, 8, 6);
    ctx.fillRect(1053, 520, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(280, 522, 12, 22);
    ctx.fillRect(990, 514, 12, 30);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(283, 532, 8, 6);
    ctx.fillRect(993, 524, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(110, 528, 12, 20);
    ctx.fillRect(1158, 520, 12, 28);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(113, 538, 8, 6);
    ctx.fillRect(1161, 530, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(160, 532, 12, 18);
    ctx.fillRect(1110, 524, 12, 24);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(163, 542, 8, 6);
    ctx.fillRect(1113, 534, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(360, 536, 12, 16);
    ctx.fillRect(910, 528, 12, 22);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(363, 546, 8, 6);
    ctx.fillRect(913, 538, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(400, 540, 12, 14);
    ctx.fillRect(870, 532, 12, 20);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(403, 548, 8, 6);
    ctx.fillRect(873, 540, 8, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(430, 544, 12, 16);
    ctx.fillRect(840, 536, 12, 22);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(433, 552, 8, 6);
    ctx.fillRect(843, 544, 8, 6);
  }
  if (arena.id === 'caldera') {
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(320, 500, 18, 64);
    ctx.fillRect(940, 492, 18, 72);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(324, 508 + Math.sin(time * 4.2) * 3, 10, 8);
    ctx.fillRect(944, 500 + Math.cos(time * 4.2) * 3, 10, 8);
    ctx.fillStyle = 'rgba(255,180,80,0.28)';
    ctx.fillRect(500, 120 + Math.sin(time) * 6, 40, 8);
  }
  if (arena.id === 'citadel') {
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(300, 470, 22, 54);
    ctx.fillRect(958, 462, 22, 62);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(300, 462, 22, 10);
    ctx.fillRect(958, 454, 22, 10);
    ctx.fillStyle = 'rgba(180,220,255,0.35)';
    ctx.fillRect(610, 80, 60, 10);
  }
  if (arena.id === 'temple') {
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(280, 500, 16, 48);
    ctx.fillRect(984, 492, 16, 56);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(276, 492, 24, 10);
    ctx.fillRect(980, 484, 24, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(540, 70 + Math.sin(time * 1.4) * 5, 70, 10);
  }
  if (arena.id === 'foundry') {
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(310, 486, 14, 58);
    ctx.fillRect(956, 478, 14, 66);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(306, 480, 22, 8);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(952, 472, 22, 8);
    ctx.fillStyle = 'rgba(90,208,255,0.22)';
    ctx.fillRect(620, 48, 48, 6);
  }
  if (arena.id === 'graveyard') {
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(300, 508, 16, 42);
    ctx.fillRect(964, 500, 16, 50);
    ctx.fillRect(294, 500, 28, 10);
    ctx.fillRect(958, 492, 28, 10);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(306, 516, 6, 6);
    ctx.fillRect(970, 508, 6, 6);
  }
  if (arena.id === 'caldera') {
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(88, 210 + Math.sin(time * 2) * 4, 10, 70);
    ctx.fillRect(1180, 198 + Math.cos(time * 2) * 4, 10, 82);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(90, 206 + Math.sin(time * 2) * 4, 6, 18);
    ctx.fillRect(1182, 194 + Math.cos(time * 2) * 4, 6, 18);
    ctx.fillStyle = 'rgba(255,122,42,0.18)';
    ctx.fillRect(70, 300, 40, 220);
    ctx.fillRect(1164, 292, 40, 228);
  }
  if (arena.id === 'citadel') {
    ctx.fillStyle = '#d7f4ff';
    ctx.fillRect(70, 168, 18, 54);
    ctx.fillRect(1192, 160, 18, 62);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(74, 160, 10, 10);
    ctx.fillRect(1196, 152, 10, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(560, 54 + Math.sin(time * 1.3) * 4, 160, 8);
  }
  if (arena.id === 'temple') {
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(160, 120 + Math.sin(time * 1.6) * 6, 10, 16);
    ctx.fillRect(1108, 132 + Math.cos(time * 1.5) * 6, 10, 16);
    ctx.fillStyle = '#ffe08a';
    ctx.fillRect(162, 124 + Math.sin(time * 1.6) * 6, 6, 6);
    ctx.fillRect(1110, 136 + Math.cos(time * 1.5) * 6, 6, 6);
    ctx.fillStyle = 'rgba(255,244,200,0.22)';
    ctx.fillRect(520, 40, 240, 8);
  }
  if (arena.id === 'foundry') {
    ctx.fillStyle = '#3a3f66';
    ctx.fillRect(40, 250, 70, 8);
    ctx.fillRect(40, 250, 8, 90);
    ctx.fillRect(1170, 238, 70, 8);
    ctx.fillRect(1232, 238, 8, 102);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(96, 246, 10, 16);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1174, 234, 10, 16);
  }
  if (arena.id === 'graveyard') {
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(48, 300, 10, 180);
    ctx.fillRect(1220, 292, 10, 188);
    ctx.fillStyle = '#2a3a34';
    ctx.fillRect(28, 286, 50, 18);
    ctx.fillRect(1200, 278, 50, 18);
    ctx.fillStyle = 'rgba(201,212,255,0.28)';
    ctx.fillRect(36, 292, 8, 8);
    ctx.fillRect(1232, 284, 8, 8);
  }
}

function shadeTile(hex, amt) {
  const n = hex.replace('#', '');
  const r = Math.max(0, Math.min(255, parseInt(n.slice(0, 2), 16) + amt));
  const g = Math.max(0, Math.min(255, parseInt(n.slice(2, 4), 16) + amt));
  const b = Math.max(0, Math.min(255, parseInt(n.slice(4, 6), 16) + amt));
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
}

function drawArenaLandmarks(ctx, arena, time) {
  if (arena.id === 'caldera') {
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(430, 300, 22, 160);
    ctx.fillRect(820, 288, 22, 172);
    ctx.fillRect(620, 250, 18, 90);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(434, 292 + Math.sin(time * 3) * 3, 14, 12);
    ctx.fillRect(824, 280 + Math.cos(time * 3) * 3, 14, 12);
    ctx.fillRect(624, 242 + Math.sin(time * 2.4) * 3, 10, 10);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(200, 210, 28, 8);
    ctx.fillRect(1040, 198, 28, 8);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(610, 268 + Math.sin(time * 4) * 4, 18, 22);
    ctx.fillStyle = '#fff1c2';
    ctx.fillRect(616, 262 + Math.sin(time * 4) * 4, 6, 8);
    ctx.fillStyle = '#3a1810';
    ctx.fillRect(120, 340, 36, 18);
    ctx.fillRect(1120, 332, 36, 18);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(128, 334 + Math.sin(time * 2.2) * 2, 20, 8);
    ctx.fillRect(1128, 326 + Math.cos(time * 2.2) * 2, 20, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(540, 318, 28, 70);
    ctx.fillRect(710, 310, 28, 78);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(548, 312 + Math.sin(time * 2.6) * 2, 12, 8);
    ctx.fillRect(718, 304 + Math.cos(time * 2.6) * 2, 12, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(360, 336, 20, 52);
    ctx.fillRect(900, 328, 20, 60);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(364, 330 + Math.sin(time * 2.8) * 2, 12, 8);
    ctx.fillRect(904, 322 + Math.cos(time * 2.8) * 2, 12, 8);
    ctx.fillStyle = '#3a1810';
    ctx.fillRect(80, 360, 28, 40);
    ctx.fillRect(1170, 352, 28, 48);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(88, 354 + Math.sin(time * 2.1) * 2, 12, 8);
    ctx.fillRect(1178, 346 + Math.cos(time * 2.1) * 2, 12, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(470, 250, 16, 70);
    ctx.fillRect(790, 242, 16, 78);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(474, 244 + Math.sin(time * 2.5) * 2, 8, 8);
    ctx.fillRect(794, 236 + Math.cos(time * 2.5) * 2, 8, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(300, 220, 18, 56);
    ctx.fillRect(960, 214, 18, 62);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(304, 214 + Math.sin(time * 2.3) * 2, 10, 8);
    ctx.fillRect(964, 208 + Math.cos(time * 2.3) * 2, 10, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(250, 300, 16, 48);
    ctx.fillRect(1010, 292, 16, 56);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(254, 294 + Math.sin(time * 2.4) * 2, 8, 8);
    ctx.fillRect(1014, 286 + Math.cos(time * 2.4) * 2, 8, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(160, 268, 18, 54);
    ctx.fillRect(1100, 260, 18, 62);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(164, 262 + Math.sin(time * 2.7) * 2, 10, 8);
    ctx.fillRect(1104, 254 + Math.cos(time * 2.7) * 2, 10, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(90, 248, 16, 50);
    ctx.fillRect(1174, 240, 16, 58);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(94, 242 + Math.sin(time * 2.9) * 2, 8, 8);
    ctx.fillRect(1178, 234 + Math.cos(time * 2.9) * 2, 8, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(48, 220, 14, 44);
    ctx.fillRect(1216, 212, 14, 52);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(51, 214 + Math.sin(time * 2.2) * 2, 8, 8);
    ctx.fillRect(1219, 206 + Math.cos(time * 2.2) * 2, 8, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(18, 196, 12, 40);
    ctx.fillRect(1248, 188, 12, 48);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(20, 190 + Math.sin(time * 2.4) * 2, 8, 8);
    ctx.fillRect(1250, 182 + Math.cos(time * 2.4) * 2, 8, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(4, 168, 10, 34);
    ctx.fillRect(1266, 160, 10, 42);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(6, 162 + Math.sin(time * 2.1) * 2, 6, 7);
    ctx.fillRect(1268, 154 + Math.cos(time * 2.1) * 2, 6, 7);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(0, 148, 8, 28);
    ctx.fillRect(1272, 140, 8, 36);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(1, 142 + Math.sin(time * 2.0) * 2, 6, 6);
    ctx.fillRect(1273, 134 + Math.cos(time * 2.0) * 2, 6, 6);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(8, 118, 10, 26);
    ctx.fillRect(1262, 110, 10, 34);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(10, 112 + Math.sin(time * 2.2) * 2, 6, 6);
    ctx.fillRect(1264, 104 + Math.cos(time * 2.2) * 2, 6, 6);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(500, 360, 18, 70);
    ctx.fillRect(760, 352, 18, 78);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(504, 352 + Math.sin(time * 2.6) * 2, 10, 10);
    ctx.fillRect(764, 344 + Math.cos(time * 2.6) * 2, 10, 10);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(620, 300 + Math.sin(time * 3.1) * 3, 16, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(430, 390, 18, 54);
    ctx.fillRect(830, 382, 18, 62);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(434, 384 + Math.sin(time * 2.4) * 2, 10, 8);
    ctx.fillRect(834, 376 + Math.cos(time * 2.4) * 2, 10, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(560, 410, 22, 36);
    ctx.fillRect(698, 404, 22, 42);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(566, 404 + Math.sin(time * 2.8) * 2, 10, 8);
    ctx.fillRect(704, 398 + Math.cos(time * 2.8) * 2, 10, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(500, 430, 18, 36);
    ctx.fillRect(760, 422, 18, 44);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(504, 424 + Math.sin(time * 2.5) * 2, 10, 8);
    ctx.fillRect(764, 416 + Math.cos(time * 2.5) * 2, 10, 8);
    ctx.fillStyle = '#3a1810';
    ctx.fillRect(610, 438, 60, 12);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(470, 470, 20, 28);
    ctx.fillRect(790, 462, 20, 36);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(474, 464 + Math.sin(time * 2.3) * 2, 12, 8);
    ctx.fillRect(794, 456 + Math.cos(time * 2.3) * 2, 12, 8);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(620, 456 + Math.sin(time * 2.7) * 2, 16, 8);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(560, 390, 18, 42);
    ctx.fillRect(700, 382, 18, 50);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(564, 384 + Math.sin(time * 2.4) * 2, 10, 8);
    ctx.fillRect(704, 376 + Math.cos(time * 2.4) * 2, 10, 8);
    ctx.fillStyle = '#3a1810';
    ctx.fillRect(610, 400, 60, 10);
  } else if (arena.id === 'citadel') {
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(470, 250, 16, 120);
    ctx.fillRect(790, 242, 16, 128);
    ctx.fillRect(620, 220, 14, 96);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(466, 242, 24, 10);
    ctx.fillRect(786, 234, 24, 10);
    ctx.fillRect(616, 212, 22, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(180, 180, 36, 8);
    ctx.fillRect(1060, 168, 36, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(560, 250, 160, 10);
    ctx.fillRect(560, 250, 12, 48);
    ctx.fillRect(708, 250, 12, 48);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(628, 236, 24, 14);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(140, 300, 18, 70);
    ctx.fillRect(1120, 292, 18, 78);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(136, 292, 26, 10);
    ctx.fillRect(1116, 284, 26, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(300, 268, 14, 86);
    ctx.fillRect(960, 260, 14, 94);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(296, 260, 22, 10);
    ctx.fillRect(956, 252, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(220, 286, 16, 64);
    ctx.fillRect(1044, 278, 16, 72);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(216, 278, 24, 10);
    ctx.fillRect(1040, 270, 24, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(80, 318, 16, 52);
    ctx.fillRect(1184, 310, 16, 60);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(76, 310, 24, 10);
    ctx.fillRect(1180, 302, 24, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(400, 228, 14, 54);
    ctx.fillRect(860, 220, 14, 62);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(396, 220, 22, 10);
    ctx.fillRect(856, 212, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(500, 196, 16, 48);
    ctx.fillRect(760, 188, 16, 56);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(496, 188, 24, 10);
    ctx.fillRect(756, 180, 24, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(340, 210, 14, 42);
    ctx.fillRect(920, 202, 14, 50);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(336, 202, 22, 10);
    ctx.fillRect(916, 194, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(160, 236, 14, 46);
    ctx.fillRect(1104, 228, 14, 54);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(156, 228, 22, 10);
    ctx.fillRect(1100, 220, 22, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(90, 248, 12, 42);
    ctx.fillRect(1176, 240, 12, 50);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(86, 240, 20, 10);
    ctx.fillRect(1172, 232, 20, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(48, 216, 12, 40);
    ctx.fillRect(1218, 208, 12, 48);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(44, 208, 20, 10);
    ctx.fillRect(1214, 200, 20, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(18, 192, 10, 36);
    ctx.fillRect(1250, 184, 10, 44);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(14, 184, 18, 10);
    ctx.fillRect(1246, 176, 18, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(4, 164, 8, 30);
    ctx.fillRect(1268, 156, 8, 38);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(2, 156, 12, 8);
    ctx.fillRect(1266, 148, 12, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(0, 140, 8, 26);
    ctx.fillRect(1272, 132, 8, 34);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 132, 10, 8);
    ctx.fillRect(1270, 124, 10, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(10, 112, 8, 24);
    ctx.fillRect(1262, 104, 8, 32);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(8, 104, 12, 8);
    ctx.fillRect(1260, 96, 12, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(500, 280, 16, 78);
    ctx.fillRect(764, 272, 16, 86);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(496, 272, 24, 10);
    ctx.fillRect(760, 264, 24, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(600, 200, 80, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(430, 360, 16, 70);
    ctx.fillRect(834, 352, 16, 78);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(426, 352, 24, 10);
    ctx.fillRect(830, 344, 24, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(560, 390, 16, 48);
    ctx.fillRect(704, 382, 16, 56);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(556, 382, 24, 10);
    ctx.fillRect(700, 374, 24, 10);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(500, 420, 18, 42);
    ctx.fillRect(760, 412, 18, 50);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(496, 412, 26, 10);
    ctx.fillRect(756, 404, 26, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(620, 360, 40, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(470, 470, 18, 34);
    ctx.fillRect(792, 462, 18, 42);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(466, 462, 26, 10);
    ctx.fillRect(788, 454, 26, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(610, 468, 60, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(560, 400, 16, 38);
    ctx.fillRect(704, 392, 16, 46);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(556, 392, 24, 10);
    ctx.fillRect(700, 384, 24, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(610, 408, 60, 8);
  } else if (arena.id === 'temple') {
    ctx.fillStyle = 'rgba(255,244,200,0.7)';
    ctx.fillRect(180, 150 + Math.sin(time * 1.4) * 6, 16, 22);
    ctx.fillRect(1080, 170 + Math.cos(time * 1.6) * 6, 16, 22);
    ctx.fillRect(620, 120 + Math.sin(time * 1.2) * 5, 18, 24);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(184, 146 + Math.sin(time * 1.4) * 6, 8, 6);
    ctx.fillRect(1084, 166 + Math.cos(time * 1.6) * 6, 8, 6);
    ctx.fillRect(625, 116 + Math.sin(time * 1.2) * 5, 8, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(80, 240, 70, 10);
    ctx.fillRect(1120, 228, 70, 10);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(600, 168, 80, 18);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(628, 150, 24, 18);
    ctx.fillRect(636, 140, 8, 12);
    ctx.fillStyle = 'rgba(255,244,200,0.75)';
    ctx.fillRect(320, 200 + Math.sin(time * 1.5) * 5, 14, 18);
    ctx.fillRect(940, 188 + Math.cos(time * 1.7) * 5, 14, 18);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(324, 196 + Math.sin(time * 1.5) * 5, 6, 6);
    ctx.fillRect(944, 184 + Math.cos(time * 1.7) * 5, 6, 6);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(250, 250, 22, 48);
    ctx.fillRect(1000, 242, 22, 56);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(256, 242, 10, 10);
    ctx.fillRect(1006, 234, 10, 10);
    ctx.fillStyle = 'rgba(255,244,200,0.75)';
    ctx.fillRect(430, 176 + Math.sin(time * 1.3) * 5, 14, 18);
    ctx.fillRect(830, 168 + Math.cos(time * 1.5) * 5, 14, 18);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(434, 172 + Math.sin(time * 1.3) * 5, 6, 6);
    ctx.fillRect(834, 164 + Math.cos(time * 1.5) * 5, 6, 6);
    ctx.fillStyle = 'rgba(255,244,200,0.7)';
    ctx.fillRect(90, 188 + Math.sin(time * 1.1) * 5, 14, 18);
    ctx.fillRect(1170, 180 + Math.cos(time * 1.3) * 5, 14, 18);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(94, 184 + Math.sin(time * 1.1) * 5, 6, 6);
    ctx.fillRect(1174, 176 + Math.cos(time * 1.3) * 5, 6, 6);
    ctx.fillStyle = 'rgba(255,244,200,0.75)';
    ctx.fillRect(500, 140 + Math.sin(time * 1.4) * 5, 14, 18);
    ctx.fillRect(760, 132 + Math.cos(time * 1.6) * 5, 14, 18);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(504, 136 + Math.sin(time * 1.4) * 5, 6, 6);
    ctx.fillRect(764, 128 + Math.cos(time * 1.6) * 5, 6, 6);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(140, 268, 18, 42);
    ctx.fillRect(1120, 260, 18, 50);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(144, 260, 10, 10);
    ctx.fillRect(1124, 252, 10, 10);
    ctx.fillStyle = 'rgba(255,244,200,0.75)';
    ctx.fillRect(380, 158 + Math.sin(time * 1.2) * 5, 12, 16);
    ctx.fillRect(880, 150 + Math.cos(time * 1.4) * 5, 12, 16);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(384, 154 + Math.sin(time * 1.2) * 5, 4, 5);
    ctx.fillRect(884, 146 + Math.cos(time * 1.4) * 5, 4, 5);
    ctx.fillStyle = 'rgba(255,244,200,0.75)';
    ctx.fillRect(48, 168 + Math.sin(time * 1.3) * 5, 12, 16);
    ctx.fillRect(1218, 160 + Math.cos(time * 1.5) * 5, 12, 16);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(51, 164 + Math.sin(time * 1.3) * 5, 6, 6);
    ctx.fillRect(1221, 156 + Math.cos(time * 1.5) * 5, 6, 6);
    ctx.fillStyle = 'rgba(255,244,200,0.75)';
    ctx.fillRect(210, 168 + Math.sin(time * 1.5) * 5, 12, 16);
    ctx.fillRect(1050, 160 + Math.cos(time * 1.7) * 5, 12, 16);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(214, 164 + Math.sin(time * 1.5) * 5, 4, 5);
    ctx.fillRect(1054, 156 + Math.cos(time * 1.7) * 5, 4, 5);
    ctx.fillStyle = 'rgba(255,244,200,0.75)';
    ctx.fillRect(70, 178 + Math.sin(time * 1.6) * 5, 12, 16);
    ctx.fillRect(1190, 170 + Math.cos(time * 1.8) * 5, 12, 16);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(74, 174 + Math.sin(time * 1.6) * 5, 4, 5);
    ctx.fillRect(1194, 166 + Math.cos(time * 1.8) * 5, 4, 5);
    ctx.fillStyle = 'rgba(255,244,200,0.7)';
    ctx.fillRect(28, 148 + Math.sin(time * 1.5) * 5, 14, 20);
    ctx.fillRect(1236, 140 + Math.cos(time * 1.7) * 5, 14, 20);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(32, 144 + Math.sin(time * 1.5) * 5, 6, 5);
    ctx.fillRect(1240, 136 + Math.cos(time * 1.7) * 5, 6, 5);
    ctx.fillStyle = 'rgba(255,244,200,0.72)';
    ctx.fillRect(8, 128 + Math.sin(time * 1.4) * 4, 12, 16);
    ctx.fillRect(1258, 120 + Math.cos(time * 1.6) * 4, 12, 16);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(12, 124 + Math.sin(time * 1.4) * 4, 4, 5);
    ctx.fillRect(1262, 116 + Math.cos(time * 1.6) * 4, 4, 5);
    ctx.fillStyle = 'rgba(255,244,200,0.7)';
    ctx.fillRect(0, 108 + Math.sin(time * 1.3) * 4, 10, 14);
    ctx.fillRect(1270, 100 + Math.cos(time * 1.5) * 4, 10, 14);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(3, 104 + Math.sin(time * 1.3) * 4, 4, 5);
    ctx.fillRect(1273, 96 + Math.cos(time * 1.5) * 4, 4, 5);
    ctx.fillStyle = 'rgba(255,244,200,0.72)';
    ctx.fillRect(14, 88 + Math.sin(time * 1.2) * 4, 10, 14);
    ctx.fillRect(1254, 80 + Math.cos(time * 1.4) * 4, 10, 14);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(17, 84 + Math.sin(time * 1.2) * 4, 4, 5);
    ctx.fillRect(1257, 76 + Math.cos(time * 1.4) * 4, 4, 5);
    ctx.fillStyle = 'rgba(255,244,200,0.75)';
    ctx.fillRect(500, 190 + Math.sin(time * 1.4) * 5, 14, 18);
    ctx.fillRect(760, 182 + Math.cos(time * 1.6) * 5, 14, 18);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(504, 186 + Math.sin(time * 1.4) * 5, 6, 6);
    ctx.fillRect(764, 178 + Math.cos(time * 1.6) * 5, 6, 6);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(610, 230, 40, 12);
    ctx.fillStyle = 'rgba(255,244,200,0.75)';
    ctx.fillRect(430, 250 + Math.sin(time * 1.3) * 4, 14, 18);
    ctx.fillRect(834, 242 + Math.cos(time * 1.5) * 4, 14, 18);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(434, 246 + Math.sin(time * 1.3) * 4, 6, 6);
    ctx.fillRect(838, 238 + Math.cos(time * 1.5) * 4, 6, 6);
    ctx.fillStyle = 'rgba(255,244,200,0.75)';
    ctx.fillRect(560, 270 + Math.sin(time * 1.2) * 4, 14, 18);
    ctx.fillRect(704, 262 + Math.cos(time * 1.4) * 4, 14, 18);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(564, 266 + Math.sin(time * 1.2) * 4, 6, 6);
    ctx.fillRect(708, 258 + Math.cos(time * 1.4) * 4, 6, 6);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(500, 300, 18, 36);
    ctx.fillRect(760, 292, 18, 44);
    ctx.fillStyle = 'rgba(255,244,200,0.75)';
    ctx.fillRect(504, 286 + Math.sin(time * 1.3) * 4, 10, 12);
    ctx.fillRect(764, 278 + Math.cos(time * 1.5) * 4, 10, 12);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(507, 282 + Math.sin(time * 1.3) * 4, 4, 4);
    ctx.fillRect(767, 274 + Math.cos(time * 1.5) * 4, 4, 4);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(470, 470, 18, 28);
    ctx.fillRect(792, 462, 18, 36);
    ctx.fillStyle = 'rgba(255,244,200,0.75)';
    ctx.fillRect(474, 456 + Math.sin(time * 1.4) * 3, 10, 12);
    ctx.fillRect(796, 448 + Math.cos(time * 1.6) * 3, 10, 12);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(477, 452 + Math.sin(time * 1.4) * 3, 4, 4);
    ctx.fillRect(799, 444 + Math.cos(time * 1.6) * 3, 4, 4);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(560, 400, 16, 34);
    ctx.fillRect(704, 392, 16, 42);
    ctx.fillStyle = 'rgba(255,244,200,0.75)';
    ctx.fillRect(564, 386 + Math.sin(time * 1.4) * 3, 10, 12);
    ctx.fillRect(708, 378 + Math.cos(time * 1.6) * 3, 10, 12);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(567, 382 + Math.sin(time * 1.4) * 3, 4, 4);
    ctx.fillRect(711, 374 + Math.cos(time * 1.6) * 3, 4, 4);
  } else if (arena.id === 'foundry') {
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(300, 90, 18, 70);
    ctx.fillRect(960, 100, 18, 70);
    ctx.fillRect(620, 70, 16, 64);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(292, 84, 34, 8);
    ctx.fillRect(612, 64, 32, 8);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(952, 94, 34, 8);
    ctx.fillStyle = '#3a4470';
    ctx.fillRect(140, 150, 48, 8);
    ctx.fillRect(1088, 142, 48, 8);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(560, 88, 90, 8);
    ctx.fillRect(640, 88, 8, 36);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(632, 120, 24, 8);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(220, 180, 14, 54);
    ctx.fillRect(1040, 172, 14, 62);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(214, 174, 26, 8);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(1034, 166, 26, 8);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(430, 160, 12, 58);
    ctx.fillRect(840, 152, 12, 66);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(424, 154, 24, 8);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(834, 146, 24, 8);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(360, 128, 12, 50);
    ctx.fillRect(910, 120, 12, 58);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(354, 122, 24, 8);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(904, 114, 24, 8);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(80, 168, 12, 48);
    ctx.fillRect(1188, 160, 12, 56);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(74, 162, 24, 8);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1182, 154, 24, 8);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(500, 108, 12, 46);
    ctx.fillRect(760, 100, 12, 54);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(494, 102, 24, 8);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(754, 94, 24, 8);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(180, 118, 12, 42);
    ctx.fillRect(1088, 110, 12, 50);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(174, 112, 24, 8);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1082, 104, 24, 8);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(260, 96, 12, 40);
    ctx.fillRect(1008, 88, 12, 48);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(254, 90, 24, 8);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1002, 82, 24, 8);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(40, 140, 12, 44);
    ctx.fillRect(1228, 132, 12, 52);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(34, 134, 24, 8);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1222, 126, 24, 8);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(18, 156, 10, 38);
    ctx.fillRect(1252, 148, 10, 46);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(12, 150, 22, 8);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1246, 142, 22, 8);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(48, 132, 12, 42);
    ctx.fillRect(1218, 124, 12, 50);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(42, 126, 24, 8);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1212, 118, 24, 8);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(8, 112, 10, 36);
    ctx.fillRect(1262, 104, 10, 44);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(4, 106, 18, 8);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1258, 98, 18, 8);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(2, 92, 8, 30);
    ctx.fillRect(1270, 84, 8, 38);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(0, 86, 12, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1268, 78, 12, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(0, 72, 8, 24);
    ctx.fillRect(1272, 64, 8, 32);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(0, 66, 10, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1270, 58, 10, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(12, 52, 8, 22);
    ctx.fillRect(1260, 44, 8, 30);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(10, 46, 12, 6);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(1258, 38, 12, 6);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(500, 150, 14, 62);
    ctx.fillRect(766, 142, 14, 70);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(494, 144, 26, 8);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(760, 136, 26, 8);
    ctx.fillStyle = '#3a4470';
    ctx.fillRect(600, 110, 80, 8);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(430, 200, 14, 62);
    ctx.fillRect(836, 192, 14, 70);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(424, 194, 26, 8);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(830, 186, 26, 8);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(560, 230, 14, 52);
    ctx.fillRect(706, 222, 14, 60);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(554, 224, 26, 8);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(700, 216, 26, 8);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(500, 250, 14, 48);
    ctx.fillRect(766, 242, 14, 56);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(494, 244, 26, 8);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(760, 236, 26, 8);
    ctx.fillStyle = '#3a4470';
    ctx.fillRect(610, 268, 60, 8);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(470, 470, 16, 28);
    ctx.fillRect(794, 462, 16, 36);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(464, 464, 28, 8);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(788, 456, 28, 8);
    ctx.fillStyle = '#3a4470';
    ctx.fillRect(610, 478, 60, 8);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(560, 400, 16, 34);
    ctx.fillRect(704, 392, 16, 42);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(554, 394, 28, 8);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(698, 386, 28, 8);
    ctx.fillStyle = '#3a4470';
    ctx.fillRect(610, 408, 60, 8);
  } else if (arena.id === 'graveyard') {
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(300, 430, 28, 70);
    ctx.fillRect(950, 424, 28, 76);
    ctx.fillRect(620, 418, 24, 64);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(292, 400, 12, 40);
    ctx.fillRect(972, 392, 12, 42);
    ctx.fillRect(626, 392, 12, 36);
    ctx.fillStyle = '#2a3a34';
    ctx.fillRect(278, 392, 40, 12);
    ctx.fillRect(958, 384, 40, 12);
    ctx.fillRect(612, 384, 40, 12);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(160, 120, 6, 6);
    ctx.fillRect(1100, 108, 6, 6);
    ctx.fillStyle = '#3a3344';
    ctx.fillRect(590, 500, 100, 28);
    ctx.fillRect(610, 484, 60, 16);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(632, 490, 16, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(180, 448, 22, 52);
    ctx.fillRect(1070, 440, 22, 60);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(186, 424, 10, 28);
    ctx.fillRect(1076, 416, 10, 28);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(188, 430, 6, 6);
    ctx.fillRect(1078, 422, 6, 6);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(430, 456, 20, 44);
    ctx.fillRect(820, 448, 20, 52);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(436, 436, 8, 22);
    ctx.fillRect(826, 428, 8, 22);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(438, 442, 4, 4);
    ctx.fillRect(828, 434, 4, 4);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(250, 462, 18, 38);
    ctx.fillRect(1010, 454, 18, 46);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(256, 444, 8, 20);
    ctx.fillRect(1016, 436, 8, 20);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(258, 450, 4, 4);
    ctx.fillRect(1018, 442, 4, 4);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(80, 470, 18, 30);
    ctx.fillRect(1182, 462, 18, 38);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(86, 454, 6, 18);
    ctx.fillRect(1188, 446, 6, 18);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(87, 460, 4, 4);
    ctx.fillRect(1189, 452, 4, 4);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(500, 468, 18, 32);
    ctx.fillRect(760, 460, 18, 40);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(506, 452, 6, 18);
    ctx.fillRect(766, 444, 6, 18);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(507, 458, 4, 4);
    ctx.fillRect(767, 450, 4, 4);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(360, 474, 16, 26);
    ctx.fillRect(900, 466, 16, 34);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(365, 460, 6, 16);
    ctx.fillRect(905, 452, 6, 16);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(366, 466, 4, 4);
    ctx.fillRect(906, 458, 4, 4);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(140, 478, 16, 24);
    ctx.fillRect(1124, 470, 16, 32);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(145, 464, 6, 16);
    ctx.fillRect(1129, 456, 6, 16);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(146, 470, 4, 4);
    ctx.fillRect(1130, 462, 4, 4);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(40, 482, 14, 22);
    ctx.fillRect(1224, 474, 14, 30);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(44, 468, 6, 16);
    ctx.fillRect(1228, 460, 6, 16);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(45, 474, 4, 4);
    ctx.fillRect(1229, 466, 4, 4);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(18, 490, 12, 18);
    ctx.fillRect(1250, 482, 12, 26);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(21, 478, 6, 14);
    ctx.fillRect(1253, 470, 6, 14);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(22, 484, 4, 4);
    ctx.fillRect(1254, 476, 4, 4);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(48, 468, 14, 28);
    ctx.fillRect(1216, 460, 14, 36);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(52, 454, 6, 16);
    ctx.fillRect(1220, 446, 6, 16);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(53, 460, 4, 4);
    ctx.fillRect(1221, 452, 4, 4);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(8, 468, 12, 28);
    ctx.fillRect(1260, 460, 12, 36);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(11, 454, 6, 16);
    ctx.fillRect(1263, 446, 6, 16);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(12, 460, 4, 4);
    ctx.fillRect(1264, 452, 4, 4);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(2, 472, 10, 24);
    ctx.fillRect(1268, 464, 10, 32);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(5, 458, 4, 14);
    ctx.fillRect(1271, 450, 4, 14);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(6, 464, 3, 3);
    ctx.fillRect(1272, 456, 3, 3);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(0, 476, 8, 20);
    ctx.fillRect(1272, 468, 8, 28);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(2, 462, 4, 14);
    ctx.fillRect(1274, 454, 4, 14);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(3, 468, 3, 3);
    ctx.fillRect(1275, 460, 3, 3);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(14, 448, 10, 22);
    ctx.fillRect(1256, 440, 10, 30);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(17, 434, 4, 14);
    ctx.fillRect(1259, 426, 4, 14);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(18, 440, 3, 3);
    ctx.fillRect(1260, 432, 3, 3);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(500, 450, 20, 50);
    ctx.fillRect(760, 442, 20, 58);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(506, 430, 8, 22);
    ctx.fillRect(766, 422, 8, 22);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(508, 436, 4, 4);
    ctx.fillRect(768, 428, 4, 4);
    ctx.fillStyle = '#3a3344';
    ctx.fillRect(600, 488, 80, 16);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(430, 470, 18, 40);
    ctx.fillRect(832, 462, 18, 48);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(436, 454, 6, 18);
    ctx.fillRect(838, 446, 6, 18);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(437, 460, 4, 4);
    ctx.fillRect(839, 452, 4, 4);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(560, 486, 18, 36);
    ctx.fillRect(702, 478, 18, 44);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(566, 470, 6, 18);
    ctx.fillRect(708, 462, 6, 18);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(567, 476, 4, 4);
    ctx.fillRect(709, 468, 4, 4);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(500, 500, 18, 32);
    ctx.fillRect(760, 492, 18, 40);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(506, 484, 6, 18);
    ctx.fillRect(766, 476, 6, 18);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(507, 490, 4, 4);
    ctx.fillRect(767, 482, 4, 4);
    ctx.fillStyle = '#3a3344';
    ctx.fillRect(610, 508, 60, 12);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(470, 500, 18, 32);
    ctx.fillRect(792, 492, 18, 40);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(476, 484, 6, 18);
    ctx.fillRect(798, 476, 6, 18);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(477, 490, 4, 4);
    ctx.fillRect(799, 482, 4, 4);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(560, 430, 18, 36);
    ctx.fillRect(702, 422, 18, 44);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(566, 414, 6, 18);
    ctx.fillRect(708, 406, 6, 18);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(567, 420, 4, 4);
    ctx.fillRect(709, 412, 4, 4);
    ctx.fillStyle = '#3a3344';
    ctx.fillRect(610, 438, 60, 10);
  }
  if (arena.id === 'caldera') {
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(380, 268, 16, 52);
    ctx.fillRect(884, 260, 16, 60);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(384, 262 + Math.sin(time * 2.6) * 2, 8, 8);
    ctx.fillRect(888, 254 + Math.cos(time * 2.6) * 2, 8, 8);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(620, 248 + Math.sin(time * 3.2) * 3, 18, 8);
  }
  if (arena.id === 'citadel') {
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(360, 250, 18, 56);
    ctx.fillRect(902, 242, 18, 64);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(356, 242, 26, 10);
    ctx.fillRect(898, 234, 26, 10);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(600, 220, 80, 8);
  }
  if (arena.id === 'temple') {
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(340, 258, 14, 46);
    ctx.fillRect(926, 250, 14, 54);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(336, 250, 22, 10);
    ctx.fillRect(922, 242, 22, 10);
    ctx.fillStyle = '#ffe08a';
    ctx.fillRect(628, 236 + Math.sin(time * 1.7) * 4, 8, 12);
  }
  if (arena.id === 'foundry') {
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(350, 252, 14, 50);
    ctx.fillRect(916, 244, 14, 58);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(346, 246, 22, 8);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(912, 238, 22, 8);
    ctx.fillStyle = 'rgba(90,208,255,0.22)';
    ctx.fillRect(600, 228, 80, 6);
  }
  if (arena.id === 'graveyard') {
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(360, 268, 16, 42);
    ctx.fillRect(904, 260, 16, 50);
    ctx.fillRect(354, 260, 28, 10);
    ctx.fillRect(898, 252, 28, 10);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(366, 276, 6, 6);
    ctx.fillRect(910, 268, 6, 6);
  }
}

function drawArena(ctx, arena, time) {
  const th = arena.theme;
  drawArenaBackdrop(ctx, arena, time);
  drawArenaLandmarks(ctx, arena, time);
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const t = arena.map[y][x];
      if (!t) continue;
      const px0 = x * TILE, py0 = y * TILE;
      if (t === 4) {
        ctx.fillStyle = '#1a2038';
        ctx.fillRect(px0, py0, TILE, TILE);
        continue;
      }
      if (t === 8) {
        ctx.fillStyle = '#ff5a1a';
        ctx.fillRect(px0, py0, TILE, TILE);
        ctx.fillStyle = '#ffd27a';
        ctx.fillRect(px0 + 6, py0 + 8 + Math.sin(time * 4 + x) * 3, 8, 4);
        continue;
      }
      ctx.fillStyle = t === 2 || t === 3 ? th.top : th.fill;
      if (t === 5 || t === 6) ctx.fillStyle = '#2a3358';
      if (t === 7) ctx.fillStyle = arena.id === 'caldera' ? '#8a3a18' : '#3a6a48';
      ctx.fillRect(px0, py0, TILE, TILE);
      ctx.fillStyle = shadeTile(th.fill, -18);
      ctx.fillRect(px0, py0 + TILE - 4, TILE, 4);
      ctx.fillStyle = th.accent;
      if (t === 2 || t === 3) ctx.fillRect(px0, py0, TILE, 6);
      if (t === 1) {
        ctx.fillStyle = shadeTile(th.fill, 16);
        ctx.fillRect(px0 + 4, py0 + 8, 8, 6);
      }
      if (t === 5) { ctx.fillStyle = '#5ad0ff'; ctx.fillRect(px0 + 8, py0 + 14, 16, 4); }
      if (t === 6) { ctx.fillStyle = '#ff7ad0'; ctx.fillRect(px0 + 8, py0 + 14, 16, 4); }
      if (t === 7) {
        ctx.fillStyle = arena.id === 'caldera' ? '#ffb347' : '#ffe08a';
        ctx.fillRect(px0, py0, TILE, 6);
        ctx.fillStyle = '#fff6d0';
        ctx.fillRect(px0 + 10, py0 + 10, 12, 8);
        ctx.fillStyle = '#ff7a2a';
        ctx.fillRect(px0 + 13, py0 + 18, 6, 6);
      }
    }
  }
  ctx.fillStyle = th.fill;
  ctx.fillRect(0, MAP_H * TILE, VIEW_W, VIEW_H - MAP_H * TILE);
}

function drawZone(ctx, z, time) {
  ctx.save();
  if (z.kind === 'banner') {
    ctx.fillStyle = '#6a4a12';
    ctx.fillRect(z.x + 3, z.y, 4, z.h);
    ctx.fillStyle = z.color;
    ctx.fillRect(z.x + 7, z.y + 4, 22, 14);
    ctx.fillStyle = '#fff6d0';
    ctx.fillRect(z.x + 10, z.y + 8, 8, 6);
  } else if (z.kind === 'pillar') {
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = z.color;
    ctx.fillRect(z.x + 8, z.y, z.w - 16, z.h);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(z.x + z.w / 2 - 3, z.y, 6, z.h);
  } else if (z.kind === 'bolt') {
    ctx.globalAlpha = 0.8;
    ctx.strokeStyle = z.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(z.x + z.w / 2, z.y);
    ctx.lineTo(z.x + z.w / 2 - 8, z.y + z.h * 0.35);
    ctx.lineTo(z.x + z.w / 2 + 6, z.y + z.h * 0.55);
    ctx.lineTo(z.x + z.w / 2 - 4, z.y + z.h);
    ctx.stroke();
  } else if (z.kind === 'cloud') {
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = '#3a3480';
    ctx.beginPath();
    ctx.ellipse(z.x + z.w / 2, z.y + z.h / 2, z.w / 2, z.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = z.color;
    ctx.fillRect(z.x + 30, z.y + 10, 18, 4);
  } else if (z.kind === 'smoke') {
    ctx.globalAlpha = 0.38;
    ctx.fillStyle = z.color;
    ctx.beginPath();
    ctx.ellipse(z.x + z.w / 2, z.y + z.h / 2, z.w / 2, z.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (z.kind === 'coal') {
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = '#3a1810';
    ctx.fillRect(z.x, z.y + 4, z.w, z.h - 4);
    ctx.fillStyle = z.color;
    ctx.fillRect(z.x + 3, z.y, z.w - 6, 6);
    ctx.fillStyle = '#fff1c2';
    ctx.fillRect(z.x + 6, z.y + 2, 4, 3);
  } else if (z.kind === 'stitch') {
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = z.color;
    ctx.fillRect(z.x + 10, z.y, 4, z.h);
    ctx.fillRect(z.x + 4, z.y + 8, 16, 3);
    ctx.fillRect(z.x + 4, z.y + z.h - 12, 16, 3);
  } else if (z.kind === 'hornspike') {
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = z.color;
    ctx.fillRect(z.x + 5, z.y + 8, 6, z.h - 8);
    ctx.fillStyle = '#fff6d0';
    ctx.fillRect(z.x + 6, z.y, 4, 10);
    ctx.fillStyle = '#9ad0ff';
    ctx.fillRect(z.x + 2, z.y + 12, 12, 4);
  } else if (z.kind === 'slash' || z.kind === 'ice') {
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = z.color;
    ctx.fillRect(z.x, z.y, z.w, z.h);
  } else if (z.kind === 'icering') {
    ctx.globalAlpha = 0.7;
    ctx.strokeStyle = z.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(z.x + z.w / 2, z.y + z.h / 2, z.w / 2, Math.max(6, z.h / 2), 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#d7f6ff';
    ctx.fillRect(z.x + 6, z.y + 2, 8, 4);
    ctx.fillRect(z.x + z.w - 14, z.y + 2, 8, 4);
  } else if (z.kind === 'freeze') {
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = z.color;
    ctx.fillRect(z.x, z.y, z.w, z.h);
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 5; i++) ctx.fillRect(z.x + 8 + i * 22, z.y + 4 + Math.sin(time * 8 + i) * 3, 6, 6);
  } else if (z.kind === 'burnaura' || z.kind === 'heal' || z.kind === 'well') {
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = z.color;
    ctx.beginPath();
    ctx.ellipse(z.x + z.w / 2, z.y + z.h / 2, z.w / 2, z.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.7;
    ctx.strokeStyle = z.color;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (z.kind === 'spark' || z.kind === 'afterimage') {
    ctx.globalAlpha = z.kind === 'afterimage' ? 0.35 : 0.8;
    ctx.fillStyle = z.color;
    ctx.fillRect(z.x, z.y, z.w, z.h);
  } else {
    ctx.globalAlpha = 0.62;
    ctx.fillStyle = z.color;
    ctx.fillRect(z.x, z.y, z.w, z.h);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(z.x, z.y, z.w, z.h);
  }
  ctx.restore();
}

function drawWorld(ctx, state, time) {
  const th = state.arena.theme;
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_DRAW_H);
  sky.addColorStop(0, th.sky[0]);
  sky.addColorStop(0.55, th.sky[1]);
  sky.addColorStop(1, th.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_DRAW_H);
  ctx.save();
  ctx.translate(0, VIEW_PAD_Y);
  drawArena(ctx, state.arena, time);
  for (const z of state.zones) drawZone(ctx, z, time);
  for (const t of state.turrets) {
    ctx.fillStyle = '#c47a32';
    ctx.fillRect(t.x - 8, t.y - 28, 16, 20);
    ctx.fillStyle = '#ffcc66';
    ctx.fillRect(t.x + 4, t.y - 24, 10, 4);
  }
  for (const m of state.mines) {
    ctx.fillStyle = '#ffcc66';
    ctx.fillRect(m.x - 6, m.y - 8, 12, 8);
  }
  for (const t of state.tornadoes) {
    ctx.strokeStyle = '#b8fff4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(t.x, t.y, 16, 28, time, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const p of state.projectiles) {
    ctx.fillStyle = p.color;
    if (p.kind === 'arrow' || p.kind === 'chain') {
      ctx.fillRect(p.x, p.y, p.w, 3);
      ctx.fillRect(p.x + (p.vx >= 0 ? p.w - 3 : 0), p.y - 2, 3, 7);
    } else if (p.kind === 'shield') {
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = '#f2c43a';
      ctx.fillRect(p.x + 3, p.y + 4, p.w - 6, 6);
    } else {
      ctx.fillRect(p.x, p.y, p.w, p.h);
    }
  }
  state.fighters.forEach((f) => {
    if (!f.alive) return;
    drawFighterModel(ctx, f, time);
  });
  state.fighters.forEach((f, idx) => {
    if (!f.alive) return;
    const visualTop = 140;
    const labelY = Math.max(24 - VIEW_PAD_Y, f.y - visualTop - (idx % 4) * 8);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(f.x - 24, labelY + 6, 48, 6);
    ctx.fillStyle = f.hp / f.maxHp > 0.35 ? '#3dd68c' : '#ff6b6b';
    ctx.fillRect(f.x - 24, labelY + 6, 48 * Math.max(0, f.hp / f.maxHp), 6);
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(8,12,20,0.9)';
    ctx.strokeText(f.name, f.x, labelY);
    ctx.fillStyle = '#fff';
    ctx.fillText(f.name, f.x, labelY);
    if ((f.hornMark || 0) > 0) {
      ctx.fillStyle = '#f2c43a';
      ctx.fillRect(f.x - 6, labelY + 14, 12, 4);
    }
    if ((f.stormMark || 0) > 0) {
      ctx.fillStyle = '#ffe56a';
      ctx.fillRect(f.x - 4, labelY + 14, 8, 4);
    }
    if ((f.bleed || 0) > 0) {
      ctx.fillStyle = '#ff8aa8';
      ctx.fillRect(f.x + 8, labelY + 14, 8, 4);
    }
  });
  ctx.restore();
  if (state.phase === 'countdown') {
    ctx.fillStyle = 'rgba(8,12,20,0.18)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_DRAW_H);
    ctx.fillStyle = '#fff6d0';
    ctx.font = 'bold 64px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(Math.max(1, Math.ceil(state.countdown))), VIEW_W / 2, VIEW_DRAW_H / 2);
  }
}

function createMatch(opts) {
  const arena = arenaById(opts.arenaId);
  const sp = spawnPoints(arena);
  const fighters = opts.players.map((p, i) => makeFighter({
    id: p.id,
    name: p.name,
    charId: p.charId,
    skinId: p.skinId,
    ai: p.ai,
    local: p.local,
    spawn: sp[i % sp.length],
    facing: i % 2 === 0 ? 1 : -1
  }));
  fighters.forEach((f) => {
    const settled = settleSpawn(arena.map, { x: f.x, y: f.y }, f.h);
    f.x = settled.x;
    f.y = settled.y;
    f.onGround = true;
  });
  return {
    arena,
    fighters,
    projectiles: [],
    zones: [],
    turrets: [],
    mines: [],
    tornadoes: [],
    inputs: {},
    phase: 'countdown',
    countdown: 3,
    winner: null,
    time: 0
  };
}

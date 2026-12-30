'use strict';

const save = loadSave();
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const preview = document.getElementById('char-preview');

let tab = 'play';
let mode = 'bots';
let skinBrowseId = null;
let skinPreviewId = null;
let match = null;
let running = false;
let last = performance.now();
let bannerT = 0;
let keys = new Set();
let just = new Set();

function $(id) { return document.getElementById(id); }

function persist() {
  writeSave(save);
  $('coin-label').textContent = '金幣 ' + save.coins;
}

function currentSkin(charId) {
  return save.skins[charId] || charId + '-default';
}

function setTab(next) {
  tab = next;
  document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === next));
  document.querySelectorAll('.view').forEach((v) => v.classList.add('hidden'));
  $('view-' + next).classList.remove('hidden');
  if (next === 'chars') renderChars();
  if (next === 'arenas') renderArenas();
  if (next === 'skins') {
    skinBrowseId = save.charId;
    skinPreviewId = currentSkin(save.charId);
    renderSkins();
  }
  updateLoadout();
}

function updateLoadout() {
  const ch = charById(save.charId);
  const ar = arenaById(save.arenaId);
  const sk = skinById(save.charId, currentSkin(save.charId));
  $('loadout-line').textContent = '目前出戰：' + ch.name + ' · ' + sk.name + ' · ' + ar.name;
}

function renderChars() {
  const grid = $('char-grid');
  grid.innerHTML = '';
  CHARACTERS.forEach((ch) => {
    const btn = document.createElement('button');
    btn.className = 'card' + (ch.id === save.charId ? ' selected' : '');
    btn.innerHTML = '<canvas width="168" height="180"></canvas><h3></h3><p></p>';
    btn.querySelector('h3').textContent = ch.name;
    btn.querySelector('p').textContent = ch.title;
    btn.addEventListener('click', () => {
      const y = window.scrollY;
      save.charId = ch.id;
      persist();
      renderChars();
      window.scrollTo(0, y);
    });
    grid.appendChild(btn);
    drawPreview(btn.querySelector('canvas'), ch.id, currentSkin(ch.id), performance.now() / 1000);
  });
  const ch = charById(save.charId);
  $('char-name').textContent = ch.name;
  $('char-title').textContent = ch.title + ' · HP ' + ch.hp;
  $('char-abilities').innerHTML = '';
  [['被動', ch.passive], ['普攻 J', ch.basic], ['技能 K', ch.skill], ['絕招 L', ch.ult]].forEach(([k, a]) => {
    const d = document.createElement('div');
    d.className = 'ability';
    d.innerHTML = '<strong></strong><div></div><span></span>';
    d.querySelector('strong').textContent = k + ' · ' + a.name;
    d.querySelector('span').textContent = a.desc;
    $('char-abilities').appendChild(d);
  });
}

function drawArenaThumb(canvas, arena) {
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0, arena.theme.sky[0]);
  g.addColorStop(1, arena.theme.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const sx = canvas.width / MAP_W;
  const sy = canvas.height / MAP_H;
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      const t = arena.map[y][x];
      if (!t) continue;
      ctx.fillStyle = t === 8 ? '#ff5a1a' : t === 7 ? (arena.id === 'caldera' ? '#8a3a18' : '#3a6a48') : t === 5 || t === 6 ? '#5ad0ff' : t === 4 ? '#1a2038' : (t === 2 || t === 3 ? arena.theme.top : arena.theme.fill);
      ctx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy));
      if (t === 2 || t === 3) {
        ctx.fillStyle = arena.theme.accent;
        ctx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.max(1, sy * 0.28));
      }
      if (t === 1) {
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.fillRect(x * sx + 1, y * sy + 2, Math.max(1, sx * 0.3), Math.max(1, sy * 0.25));
      }
    }
  }
  if (arena.id === 'citadel') {
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillRect(8, 10, 18, 8);
    ctx.fillRect(canvas.width - 28, 14, 18, 8);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(70, 48, 6, 28);
    ctx.fillRect(canvas.width - 78, 44, 6, 32);
    ctx.fillRect(canvas.width / 2 - 3, 36, 6, 30);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(canvas.width / 2 - 16, 28, 32, 4);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(22, 62, 8, 28);
    ctx.fillRect(canvas.width - 32, 58, 8, 32);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(48, 54, 6, 24);
    ctx.fillRect(canvas.width - 56, 50, 6, 28);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(46, 50, 10, 5);
    ctx.fillRect(canvas.width - 58, 46, 10, 5);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(18, 58, 6, 22);
    ctx.fillRect(canvas.width - 26, 54, 6, 26);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(16, 54, 10, 5);
    ctx.fillRect(canvas.width - 28, 50, 10, 5);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(8, 62, 6, 18);
    ctx.fillRect(canvas.width - 16, 58, 6, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(6, 58, 10, 5);
    ctx.fillRect(canvas.width - 18, 54, 10, 5);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(2, 66, 5, 14);
    ctx.fillRect(canvas.width - 8, 62, 5, 18);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(1, 62, 7, 4);
    ctx.fillRect(canvas.width - 9, 58, 7, 4);
    ctx.fillStyle = '#d7eef8';
    ctx.fillRect(canvas.width / 2 - 22, 58, 8, 24);
    ctx.fillRect(canvas.width / 2 + 14, 54, 8, 28);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(canvas.width / 2 - 24, 54, 12, 5);
    ctx.fillRect(canvas.width / 2 + 12, 50, 12, 5);
  } else if (arena.id === 'temple') {
    ctx.fillStyle = 'rgba(255,244,200,0.8)';
    ctx.fillRect(canvas.width / 2 - 10, 8, 20, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(12, canvas.height - 18, 28, 8);
    ctx.fillRect(canvas.width - 42, canvas.height - 16, 28, 8);
    ctx.fillStyle = 'rgba(255,244,200,0.8)';
    ctx.fillRect(canvas.width / 2 - 6, 22, 12, 8);
    ctx.fillStyle = '#e8d8a0';
    ctx.fillRect(canvas.width / 2 - 12, 32, 24, 6);
    ctx.fillStyle = 'rgba(255,244,200,0.8)';
    ctx.fillRect(48, 36, 10, 14);
    ctx.fillRect(canvas.width - 60, 32, 10, 14);
    ctx.fillStyle = 'rgba(255,244,200,0.8)';
    ctx.fillRect(28, 42, 8, 12);
    ctx.fillRect(canvas.width - 38, 38, 8, 12);
    ctx.fillStyle = 'rgba(255,244,200,0.8)';
    ctx.fillRect(12, 48, 8, 12);
    ctx.fillRect(canvas.width - 22, 44, 8, 12);
    ctx.fillStyle = 'rgba(255,244,200,0.8)';
    ctx.fillRect(4, 36, 8, 12);
    ctx.fillRect(canvas.width - 14, 32, 8, 12);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(6, 34, 4, 4);
    ctx.fillRect(canvas.width - 12, 30, 4, 4);
    ctx.fillStyle = 'rgba(255,244,200,0.8)';
    ctx.fillRect(2, 28, 6, 10);
    ctx.fillRect(canvas.width - 8, 24, 6, 10);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(3, 26, 3, 3);
    ctx.fillRect(canvas.width - 7, 22, 3, 3);
    ctx.fillStyle = 'rgba(255,244,200,0.8)';
    ctx.fillRect(canvas.width / 2 - 28, 40, 8, 12);
    ctx.fillRect(canvas.width / 2 + 20, 36, 8, 12);
    ctx.fillStyle = '#fff4c8';
    ctx.fillRect(canvas.width / 2 - 26, 38, 4, 4);
    ctx.fillRect(canvas.width / 2 + 22, 34, 4, 4);
  } else if (arena.id === 'foundry') {
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(10, 8, 28, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(canvas.width - 40, 12, 28, 4);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(48, 28, 6, 22);
    ctx.fillRect(canvas.width - 56, 32, 6, 22);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(canvas.width / 2 - 10, 16, 20, 4);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(canvas.width / 2 - 16, 24, 32, 3);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(28, 40, 16, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(canvas.width - 46, 36, 16, 4);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(16, 48, 6, 18);
    ctx.fillRect(canvas.width - 24, 44, 6, 22);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(12, 44, 14, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(canvas.width - 28, 40, 14, 4);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(8, 52, 6, 16);
    ctx.fillRect(canvas.width - 16, 48, 6, 20);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(4, 48, 14, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(canvas.width - 20, 44, 14, 4);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(4, 36, 6, 16);
    ctx.fillRect(canvas.width - 12, 32, 6, 20);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(2, 32, 12, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(canvas.width - 14, 28, 12, 4);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(2, 24, 5, 14);
    ctx.fillRect(canvas.width - 8, 20, 5, 18);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(1, 20, 7, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(canvas.width - 9, 16, 7, 4);
    ctx.fillStyle = '#2a3358';
    ctx.fillRect(canvas.width / 2 - 24, 48, 6, 18);
    ctx.fillRect(canvas.width / 2 + 18, 44, 6, 22);
    ctx.fillStyle = '#5ad0ff';
    ctx.fillRect(canvas.width / 2 - 26, 44, 10, 4);
    ctx.fillStyle = '#ff7ad0';
    ctx.fillRect(canvas.width / 2 + 16, 40, 10, 4);
  } else if (arena.id === 'graveyard') {
    ctx.fillStyle = '#dfe6ff';
    ctx.beginPath();
    ctx.arc(canvas.width - 22, 18, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c2440';
    ctx.beginPath();
    ctx.arc(canvas.width - 18, 16, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(54, 68, 8, 22);
    ctx.fillRect(canvas.width - 64, 64, 8, 26);
    ctx.fillRect(canvas.width / 2 - 4, 60, 8, 24);
    ctx.fillStyle = '#3a3344';
    ctx.fillRect(canvas.width / 2 - 14, 78, 28, 8);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(28, 72, 10, 22);
    ctx.fillRect(canvas.width - 40, 68, 10, 26);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(16, 76, 8, 18);
    ctx.fillRect(canvas.width - 26, 72, 8, 22);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(8, 80, 8, 16);
    ctx.fillRect(canvas.width - 16, 76, 8, 20);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(2, 84, 8, 14);
    ctx.fillRect(canvas.width - 10, 80, 8, 18);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(4, 88, 3, 3);
    ctx.fillRect(canvas.width - 8, 84, 3, 3);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(1, 88, 6, 12);
    ctx.fillRect(canvas.width - 7, 84, 6, 16);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(2, 92, 2, 2);
    ctx.fillRect(canvas.width - 6, 88, 2, 2);
    ctx.fillStyle = '#2a2430';
    ctx.fillRect(canvas.width / 2 - 22, 64, 8, 20);
    ctx.fillRect(canvas.width / 2 + 14, 60, 8, 24);
    ctx.fillStyle = '#c9d4ff';
    ctx.fillRect(canvas.width / 2 - 20, 68, 3, 3);
    ctx.fillRect(canvas.width / 2 + 16, 64, 3, 3);
  } else if (arena.id === 'caldera') {
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(canvas.width - 30, 16, 10, 18);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(24, 20, 8, 6);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(70, 70, 8, 22);
    ctx.fillRect(canvas.width - 78, 66, 8, 26);
    ctx.fillRect(96, 62, 6, 28);
    ctx.fillRect(canvas.width - 108, 58, 6, 32);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(canvas.width / 2 - 8, 18, 16, 6);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(canvas.width / 2 - 6, 28, 12, 10);
    ctx.fillStyle = '#3a1810';
    ctx.fillRect(18, 78, 16, 10);
    ctx.fillRect(canvas.width - 36, 74, 16, 10);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(40, 72, 8, 20);
    ctx.fillRect(canvas.width - 50, 68, 8, 24);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(42, 70, 4, 4);
    ctx.fillRect(canvas.width - 48, 66, 4, 4);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(12, 76, 8, 18);
    ctx.fillRect(canvas.width - 22, 72, 8, 22);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(14, 74, 4, 4);
    ctx.fillRect(canvas.width - 20, 70, 4, 4);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(4, 78, 8, 16);
    ctx.fillRect(canvas.width - 12, 74, 8, 20);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(6, 76, 4, 4);
    ctx.fillRect(canvas.width - 10, 72, 4, 4);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(2, 80, 6, 12);
    ctx.fillRect(canvas.width - 8, 76, 6, 16);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(3, 78, 3, 3);
    ctx.fillRect(canvas.width - 7, 74, 3, 3);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(1, 82, 6, 10);
    ctx.fillRect(canvas.width - 7, 78, 6, 14);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(2, 80, 3, 3);
    ctx.fillRect(canvas.width - 6, 76, 3, 3);
    ctx.fillStyle = '#2a1008';
    ctx.fillRect(canvas.width / 2 - 18, 70, 8, 22);
    ctx.fillRect(canvas.width / 2 + 10, 66, 8, 26);
    ctx.fillStyle = '#ff7a2a';
    ctx.fillRect(canvas.width / 2 - 16, 68, 4, 4);
    ctx.fillRect(canvas.width / 2 + 12, 64, 4, 4);
  } else if (arena.id === 'verdant') {
    ctx.fillStyle = '#2f7a38';
    ctx.fillRect(10, canvas.height - 28, 8, 18);
    ctx.fillRect(canvas.width - 20, canvas.height - 30, 8, 20);
  }
}

function renderArenas() {
  const grid = $('arena-grid');
  grid.innerHTML = '';
  ARENAS.forEach((ar) => {
    const btn = document.createElement('button');
    btn.className = 'card' + (ar.id === save.arenaId ? ' selected' : '');
    btn.innerHTML = '<canvas class="arena-thumb" width="200" height="110"></canvas><h3></h3><p></p>';
    drawArenaThumb(btn.querySelector('canvas'), ar);
    btn.querySelector('h3').textContent = ar.name;
    btn.querySelector('p').textContent = ar.desc;
    btn.addEventListener('click', () => {
      save.arenaId = ar.id;
      persist();
      renderArenas();
    });
    grid.appendChild(btn);
  });
  $('arena-desc').textContent = arenaById(save.arenaId).desc;
}

function renderSkins() {
  const sel = $('skin-char');
  if (!sel.options.length) {
    CHARACTERS.forEach((ch) => {
      const o = document.createElement('option');
      o.value = ch.id;
      o.textContent = ch.name;
      sel.appendChild(o);
    });
    sel.addEventListener('change', () => {
      skinBrowseId = sel.value;
      save.charId = sel.value;
      skinPreviewId = currentSkin(sel.value);
      persist();
      if ($('shop-status')) {
        $('shop-status').textContent = '';
        delete $('shop-status').dataset.keep;
      }
      renderSkins();
    });
  }
  if (!skinBrowseId) skinBrowseId = save.charId;
  sel.value = skinBrowseId;
  if ($('shop-status') && !$('shop-status').dataset.keep) $('shop-status').textContent = '';
  if ($('shop-status') && $('shop-status').dataset.keep) delete $('shop-status').dataset.keep;
  const charId = skinBrowseId;
  const previewChar = charById(charId);
  const equippedSkin = skinById(charId, currentSkin(charId));
  $('skin-char-name').textContent = previewChar.name;
  $('skin-char-title').textContent = previewChar.title + ' · 五套造型';
  if (!skinPreviewId) skinPreviewId = currentSkin(charId);
  const previewSkin = skinById(charId, skinPreviewId);
  $('skin-equipped-line').textContent = '目前裝備：' + equippedSkin.name + (previewSkin.id !== equippedSkin.id ? ' · 預覽：' + previewSkin.name : '');
  const grid = $('skin-grid');
  grid.innerHTML = '';
  skinsFor(charId).forEach((sk) => {
    const owned = save.owned.includes(sk.id);
    const equipped = currentSkin(charId) === sk.id;
    const btn = document.createElement('button');
    btn.className = 'card' + (equipped ? ' selected' : '');
    btn.innerHTML = '<canvas width="168" height="180"></canvas><h3></h3><p class="skin-price"></p><p class="owned"></p>';
    btn.querySelector('h3').textContent = sk.name;
    btn.querySelector('.skin-price').textContent = owned ? '已擁有' : (sk.price ? sk.price + ' 金幣' : '免費');
    btn.querySelector('.owned').textContent = equipped ? '已裝備' : owned ? '點擊裝備' : (save.coins < sk.price ? '金幣不足' : '購買並裝備');
    if (!owned && save.coins < sk.price) btn.classList.add('locked');
    btn.addEventListener('mouseenter', () => {
      skinPreviewId = sk.id;
      const skinPreview = $('skin-preview');
      if (skinPreview) drawPreview(skinPreview, charId, sk.id, performance.now() / 1000);
      $('skin-equipped-line').textContent = '目前裝備：' + equippedSkin.name + (sk.id !== equippedSkin.id ? ' · 預覽：' + sk.name : '');
    });
    btn.addEventListener('mouseleave', () => {
      skinPreviewId = currentSkin(charId);
      const skinPreview = $('skin-preview');
      if (skinPreview) drawPreview(skinPreview, charId, skinPreviewId, performance.now() / 1000);
      $('skin-equipped-line').textContent = '目前裝備：' + equippedSkin.name;
    });
    btn.addEventListener('click', () => {
      if (!owned) {
        if (save.coins < sk.price) {
          btn.querySelector('.owned').textContent = '金幣不足';
          const msg = '金幣不足，無法購買「' + sk.name + '」。目前金幣 ' + save.coins + '，需要 ' + sk.price + '。';
          skinPreviewId = currentSkin(charId);
          const skinPreview = $('skin-preview');
          if (skinPreview) drawPreview(skinPreview, charId, skinPreviewId, performance.now() / 1000);
          $('skin-equipped-line').textContent = '目前裝備：' + equippedSkin.name;
          if ($('shop-status')) {
            $('shop-status').dataset.keep = '1';
            $('shop-status').textContent = msg;
          }
          return;
        }
        save.coins -= sk.price;
        save.owned.push(sk.id);
      }
      save.skins[charId] = sk.id;
      save.charId = charId;
      skinBrowseId = charId;
      skinPreviewId = sk.id;
      persist();
      if ($('shop-status')) {
        $('shop-status').dataset.keep = '1';
        $('shop-status').textContent = '已裝備「' + sk.name + '」。';
      }
      renderSkins();
    });
    grid.appendChild(btn);
    drawPreview(btn.querySelector('canvas'), charId, sk.id, performance.now() / 1000);
  });
}

function showBanner(text) {
  const b = $('banner');
  b.textContent = text;
  b.classList.remove('hidden');
  bannerT = 3.4;
}

function renderRoster() {
  const box = $('roster');
  box.innerHTML = '';
  if (!match) return;
  match.fighters.forEach((f) => {
    const row = document.createElement('div');
    row.className = 'roster-row' + (f.alive ? '' : ' dead');
    row.innerHTML = '<i></i><div><div></div><div class="hp"><i></i></div><div class="cd"></div></div><div></div>';
    const chName = charById(f.charId).name;
    row.children[1].children[0].textContent = f.name === chName ? chName : (f.name + ' · ' + chName);
    row.children[1].children[1].children[0].style.width = Math.max(0, f.hp / f.maxHp * 100) + '%';
    const skillReady = f.skillCd <= 0;
    const ultReady = f.ultCd <= 0;
    row.children[1].children[2].innerHTML = '<b class="' + (skillReady ? 'ready' : '') + '">K ' + (skillReady ? '就緒' : f.skillCd.toFixed(1)) + '</b><b class="' + (ultReady ? 'ready' : '') + '">L ' + (ultReady ? '就緒' : f.ultCd.toFixed(1)) + '</b>';
    row.children[2].textContent = Math.max(0, Math.round(f.hp)) + '/' + f.maxHp;
    box.appendChild(row);
  });
  const alive = match.fighters.filter((f) => f.alive).length;
  $('match-line').textContent = arenaById(save.arenaId).name + ' · 存活 ' + alive;
}

function startLocal() {
  const name = ($('name-input').value || save.name || 'Knight').slice(0, 16);
  save.name = name;
  persist();
  const players = [{
    id: 'p1', name, charId: save.charId, skinId: currentSkin(save.charId), local: true
  }];
  if (mode === 'local2p') {
    const other = CHARACTERS[(CHARACTERS.findIndex((c) => c.id === save.charId) + 3) % CHARACTERS.length];
    players.push({ id: 'p2', name: 'Player 2', charId: other.id, skinId: other.id + '-default', local: true });
  } else {
    const used = new Set([save.charId]);
    for (let i = 0; i < 3; i++) {
      let idx = (i * 5 + 2) % CHARACTERS.length;
      while (used.has(CHARACTERS[idx].id)) idx = (idx + 1) % CHARACTERS.length;
      const ch = CHARACTERS[idx];
      used.add(ch.id);
      players.push({ id: 'ai' + i, name: ch.name, charId: ch.id, skinId: ch.id + '-default', ai: true });
    }
  }
  match = createMatch({ arenaId: save.arenaId, players });
  match.inputs.p1 = emptyInput();
  if (mode === 'local2p') match.inputs.p2 = emptyInput();
  $('menu').classList.add('hidden');
  $('game-wrap').classList.remove('hidden');
  document.body.classList.add('in-match');
  running = true;
  showBanner('準備');
}

function emptyInput() {
  return { ax: 0, jump: false, jumpHold: false, down: false, dash: false, atk: false, skill: false, ult: false };
}

function readInputs() {
  if (!match) return;
  const localId = match.you || 'p1';
  const p1 = match.inputs[localId] || emptyInput();
  if (mode !== 'local2p') {
    p1.ax = ((keys.has('d') || keys.has('arrowright')) ? 1 : 0) - ((keys.has('a') || keys.has('arrowleft')) ? 1 : 0);
  } else {
    p1.ax = (keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0);
  }
  p1.jumpHold = keys.has('w') || keys.has(' ');
  p1.down = keys.has('s') || (mode !== 'local2p' && keys.has('arrowdown'));
  if (just.has('w') || just.has(' ') || (just.has('arrowup') && mode !== 'local2p')) p1.jump = true;
  if (just.has('shift')) p1.dash = true;
  if (just.has('j')) p1.atk = true;
  if (just.has('k')) p1.skill = true;
  if (just.has('l')) p1.ult = true;
  match.inputs[localId] = p1;
  if (mode === 'local2p') {
    const p2 = match.inputs.p2 || emptyInput();
    p2.ax = (keys.has('arrowright') ? 1 : 0) - (keys.has('arrowleft') ? 1 : 0);
    p2.jumpHold = keys.has('arrowup');
    p2.down = keys.has('arrowdown');
    if (just.has('arrowup') || just.has('enter')) p2.jump = true;
    if (just.has('shift_r')) p2.dash = true;
    if (just.has('1')) p2.atk = true;
    if (just.has('2')) p2.skill = true;
    if (just.has('3')) p2.ult = true;
    match.inputs.p2 = p2;
  }
}

function loop(now) {
  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  if (tab === 'chars' && !running) {
    drawPreview(preview, save.charId, currentSkin(save.charId), t);
    document.querySelectorAll('#char-grid canvas').forEach((cv, i) => {
      const ch = CHARACTERS[i];
      if (ch) drawPreview(cv, ch.id, currentSkin(ch.id), t);
    });
  }
  if (tab === 'skins' && !running && skinBrowseId) {
    const skinPreview = $('skin-preview');
    if (skinPreview) drawPreview(skinPreview, skinBrowseId, skinPreviewId || currentSkin(skinBrowseId), t);
    document.querySelectorAll('#skin-grid canvas').forEach((cv, i) => {
      const sk = skinsFor(skinBrowseId)[i];
      if (sk) drawPreview(cv, skinBrowseId, sk.id, t);
    });
  }
  if (running && match) {
    readInputs();
    just.clear();
    if (match.phase === 'countdown') {
      match.countdown -= dt;
      match.fighters.forEach((f) => { f.vx = 0; f.vy = 0; });
      if (match.countdown <= 0) {
        match.phase = 'playing';
        match.time = 0;
        match.fighters.forEach((f) => { f.invuln = 2.0; });
        showBanner('開戰！');
      }
    } else if (match.phase === 'playing') {
      match.time += dt;
      updateWorld(match, dt);
    } else if (match.phase === 'results' && match.winner && !match.rewarded) {
      match.rewarded = true;
      const win = match.winner.local;
      save.coins += win ? 60 : 20;
      persist();
      showBanner((match.winner.name || '無人') + ' 獲勝！');
    }
    drawWorld(ctx, match, t);
    renderRoster();
    if (bannerT > 0) {
      bannerT -= dt;
      if (bannerT <= 0) $('banner').classList.add('hidden');
    }
  }
  requestAnimationFrame(loop);
}

document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => setTab(b.dataset.tab)));
document.querySelectorAll('#mode-row .ghost').forEach((b) => {
  b.addEventListener('click', () => {
    mode = b.dataset.mode;
    document.querySelectorAll('#mode-row .ghost').forEach((x) => x.classList.toggle('active', x === b));
    const online = mode === 'online';
    $('create-lobby').classList.toggle('hidden', !online);
    $('refresh-lobby').classList.toggle('hidden', !online);
    $('lobby-box').classList.toggle('hidden', !online);
    $('start-btn').classList.toggle('hidden', online);
    if (online) refreshLobbies();
  });
});
$('start-btn').addEventListener('click', startLocal);
$('leave-btn').addEventListener('click', () => {
  running = false;
  match = null;
  $('game-wrap').classList.add('hidden');
  $('menu').classList.remove('hidden');
  document.body.classList.remove('in-match');
});
$('name-input').value = save.name || 'Knight';

window.addEventListener('keydown', (e) => {
  const k = e.key === 'Shift' ? (e.location === 2 ? 'shift_r' : 'shift') : e.key.toLowerCase();
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 's'].includes(e.key.toLowerCase()) || e.key === ' ') e.preventDefault();
  if (!keys.has(k)) just.add(k);
  keys.add(k);
});
window.addEventListener('keyup', (e) => {
  const k = e.key === 'Shift' ? (e.location === 2 ? 'shift_r' : 'shift') : e.key.toLowerCase();
  keys.delete(k);
});
canvas.addEventListener('mousedown', () => { just.add('j'); });

document.querySelectorAll('#touch-pad [data-hold]').forEach((btn) => {
  const key = btn.dataset.hold;
  const down = (e) => { e.preventDefault(); keys.add(key); };
  const up = (e) => { e.preventDefault(); keys.delete(key); };
  btn.addEventListener('pointerdown', down);
  btn.addEventListener('pointerup', up);
  btn.addEventListener('pointerleave', up);
  btn.addEventListener('pointercancel', up);
});
document.querySelectorAll('#touch-pad [data-tap]').forEach((btn) => {
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    just.add(btn.dataset.tap);
    if (btn.dataset.tap === 'w') keys.add('w');
  });
  btn.addEventListener('pointerup', () => { if (btn.dataset.tap === 'w') keys.delete('w'); });
});

let ws = null;
function serverUrl() {
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  return proto + '//' + (location.host || '127.0.0.1:8787') + '/ws';
}
async function refreshLobbies() {
  try {
    const r = await fetch('/lobbies', { cache: 'no-store' });
    const data = await r.json();
    const box = $('lobby-list');
    box.innerHTML = '';
    (data.lobbies || []).forEach((lb) => {
      const row = document.createElement('div');
      row.className = 'row';
      row.style.marginTop = '8px';
      const span = document.createElement('span');
      span.textContent = lb.id + ' · ' + lb.hostName + ' · ' + lb.players + '/4';
      const btn = document.createElement('button');
      btn.className = 'btn';
      btn.textContent = '加入';
      btn.addEventListener('click', () => connectOnline('join', lb.id));
      row.appendChild(span);
      row.appendChild(btn);
      box.appendChild(row);
    });
    $('lobby-status').textContent = (data.lobbies || []).length ? '選擇大廳加入。' : '目前沒有大廳，可以建立一個。';
  } catch {
    $('lobby-status').textContent = '找不到對戰伺服器。請在 knight-multiplayer 執行 node server.js，或改用對戰電腦。';
  }
}
function connectOnline(kind, lobbyId) {
  const name = ($('name-input').value || 'Knight').slice(0, 16);
  ws = new WebSocket(serverUrl());
  ws.onopen = () => {
    ws.send(JSON.stringify({
      type: kind, name, lobbyId,
      charId: save.charId, skinId: currentSkin(save.charId), arenaId: save.arenaId
    }));
  };
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.type === 'start') {
      const players = msg.players.map((p) => Object.assign({}, p, { local: p.id === msg.you, ai: false, remote: p.id !== msg.you }));
      match = createMatch({ arenaId: msg.arenaId || save.arenaId, players });
      match.fighters.forEach((f) => { f.remote = f.id !== msg.you; });
      match.inputs[msg.you] = emptyInput();
      match.you = msg.you;
      $('menu').classList.add('hidden');
      $('game-wrap').classList.remove('hidden');
      document.body.classList.add('in-match');
      running = true;
      showBanner('線上對戰開始');
    }
    if (msg.type === 'state' && match) {
      msg.fighters.forEach((s) => {
        const f = match.fighters.find((x) => x.id === s.id);
        if (!f || f.id === match.you) return;
        Object.assign(f, s);
      });
    }
    if (msg.type === 'error') $('lobby-status').textContent = msg.message;
  };
  ws.onerror = () => { $('lobby-status').textContent = '連線失敗。'; };
}
$('create-lobby').addEventListener('click', () => connectOnline('create'));
$('refresh-lobby').addEventListener('click', refreshLobbies);

persist();
updateLoadout();
requestAnimationFrame(loop);

const _read = readInputs;
readInputs = function () {
  _read();
  if (ws && ws.readyState === 1 && match && match.you) {
    const f = match.fighters.find((x) => x.id === match.you);
    if (f) ws.send(JSON.stringify({ type: 'input', input: match.inputs[match.you], snap: { x: f.x, y: f.y, facing: f.facing, pose: f.pose, hp: f.hp, alive: f.alive } }));
  }
};

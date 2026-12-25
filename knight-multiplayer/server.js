'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 8787);
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml'
};

const lobbies = new Map();

function send(ws, obj) {
  if (ws.readyState === 1) ws.send(JSON.stringify(obj));
}

function lobbyList() {
  return [...lobbies.values()].map((lb) => ({
    id: lb.id,
    hostName: lb.hostName,
    players: lb.players.length,
    joinable: lb.players.length < 4 && lb.phase === 'lobby'
  }));
}

function makeId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let id = '';
  for (let i = 0; i < 4; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return lobbies.has(id) ? makeId() : id;
}

const server = http.createServer((req, res) => {
  if (req.url === '/lobbies') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify({ lobbies: lobbyList() }));
    return;
  }
  let urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';
  const file = path.normalize(path.join(ROOT, urlPath));
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
});

const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', (ws) => {
  ws.lobbyId = null;
  ws.playerId = null;

  ws.on('message', (raw) => {
    let msg;
    try { msg = JSON.parse(String(raw)); } catch { return; }

    if (msg.type === 'create' || msg.type === 'join') {
      let lb;
      if (msg.type === 'create') {
        lb = {
          id: makeId(),
          hostName: String(msg.name || 'Knight').slice(0, 16),
          arenaId: msg.arenaId || 'verdant',
          phase: 'lobby',
          players: []
        };
        lobbies.set(lb.id, lb);
      } else {
        lb = lobbies.get(msg.lobbyId);
        if (!lb || lb.phase !== 'lobby' || lb.players.length >= 4) {
          send(ws, { type: 'error', message: '無法加入這個大廳。' });
          return;
        }
      }
      const player = {
        id: 'p' + (lb.players.length + 1),
        name: String(msg.name || 'Knight').slice(0, 16),
        charId: msg.charId || 'horned-knight',
        skinId: msg.skinId || 'horned-knight-default',
        ws
      };
      lb.players.push(player);
      ws.lobbyId = lb.id;
      ws.playerId = player.id;
      send(ws, { type: 'welcome', lobbyId: lb.id, you: player.id });
      if (lb.players.length >= 2) {
        lb.phase = 'playing';
        const players = lb.players.map((p) => ({
          id: p.id, name: p.name, charId: p.charId, skinId: p.skinId, local: false
        }));
        for (const p of lb.players) {
          send(p.ws, { type: 'start', arenaId: lb.arenaId, players, you: p.id });
        }
      }
      return;
    }

    if (msg.type === 'input' && ws.lobbyId) {
      const lb = lobbies.get(ws.lobbyId);
      if (!lb) return;
      const fighters = lb.players.map((p) => Object.assign({ id: p.id }, p.snap || {}));
      const me = lb.players.find((p) => p.id === ws.playerId);
      if (me && msg.snap) me.snap = msg.snap;
      for (const p of lb.players) {
        if (p.ws !== ws) send(p.ws, { type: 'state', fighters: lb.players.map((x) => Object.assign({ id: x.id }, x.snap || {})) });
      }
    }
  });

  ws.on('close', () => {
    if (!ws.lobbyId) return;
    const lb = lobbies.get(ws.lobbyId);
    if (!lb) return;
    lb.players = lb.players.filter((p) => p.ws !== ws);
    if (!lb.players.length) lobbies.delete(lb.id);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('Pixel Knight Arena on http://127.0.0.1:' + PORT);
});

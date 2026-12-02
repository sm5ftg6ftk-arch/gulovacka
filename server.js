// Gulovačka – malý server, ktorý len posiela správy medzi hráčmi.
// Každá hra je "miestnosť" (hra-1, hra-2, …), všetci sú navyše v "lobby".
// Server pamätá, čo o sebe každý hráč hlási (meno, tím, poloha, životy…),
// a 20× za sekundu to rozošle ostatným v tej istej miestnosti.
const express = require('express');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const { Server } = require('socket.io');

const PORT = process.env.PORT || 3000;
const ROOM_RE = /^[a-z0-9][a-z0-9_.-]{0,47}$/;
const TOPIC_RE = /^[a-z][a-z0-9_.-]{0,47}$/;
const MAX_PER_GAME = 10;      // 5 vs 5
const MAX_ROOMS_PER_PLAYER = 4;
const MAX_BYTES = 4096;       // veľkosť jednej správy / stavu hráča

const app = express();
app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', (_req, res) => res.send('ok'));

const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 16e3, pingInterval: 20000, pingTimeout: 20000 });

const rooms = new Map(); // názov -> { members: Map(peer -> presence), dirty }
function room(name) {
  let r = rooms.get(name);
  if (!r) { r = { members: new Map(), dirty: false }; rooms.set(name, r); }
  return r;
}
function bytes(v) {
  if (v === undefined) return 0;
  try { return Buffer.byteLength(JSON.stringify(v)); } catch { return Infinity; }
}

io.on('connection', (socket) => {
  const peer = crypto.randomBytes(8).toString('hex');
  const mine = new Set();
  let tokens = 80, last = Date.now();
  const allowed = () => {             // ~40 správ za sekundu, nárazovo 80
    const now = Date.now();
    tokens = Math.min(80, tokens + (now - last) * 0.04); last = now;
    if (tokens < 1) return false;
    tokens -= 1; return true;
  };
  const enter = (name) => {
    socket.join(name); mine.add(name);
    const r = room(name); r.members.set(peer, {}); r.dirty = true;
  };
  const exit = (name) => {
    socket.leave(name); mine.delete(name);
    const r = rooms.get(name);
    if (r) { r.members.delete(peer); r.dirty = true; }
  };

  enter('lobby');
  socket.emit('hello', { peer });

  socket.on('join', (name, ack) => {
    const cb = typeof ack === 'function' ? ack : () => {};
    if (typeof name !== 'string' || !ROOM_RE.test(name) || name === 'lobby') return cb({ ok: false, code: 'invalid_argument' });
    if (mine.has(name)) return cb({ ok: true });
    if (mine.size > MAX_ROOMS_PER_PLAYER) return cb({ ok: false, code: 'limit_reached' });
    if (room(name).members.size >= MAX_PER_GAME) return cb({ ok: false, code: 'limit_reached' });
    enter(name); cb({ ok: true });
  });

  socket.on('leave', (name) => { if (name !== 'lobby' && mine.has(name)) exit(name); });

  socket.on('presence', (d) => {
    if (!allowed() || !d || !mine.has(d.room)) return;
    const p = d.p;
    if (typeof p !== 'object' || p === null || Array.isArray(p) || bytes(p) > MAX_BYTES) return;
    const r = rooms.get(d.room); r.members.set(peer, p); r.dirty = true;
  });

  socket.on('emit', (d) => {
    if (!allowed() || !d || !mine.has(d.room)) return;
    if (typeof d.topic !== 'string' || !TOPIC_RE.test(d.topic) || bytes(d.data) > MAX_BYTES) return;
    io.to(d.room).emit('msg', { room: d.room, topic: d.topic, data: d.data, peer });
  });

  socket.on('disconnect', () => { for (const name of [...mine]) exit(name); });
});

// rozoslanie stavu hráčov 20× za sekundu (len miestnostiam, kde sa niečo zmenilo)
setInterval(() => {
  for (const [name, r] of rooms) {
    if (!r.dirty) continue;
    r.dirty = false;
    io.to(name).emit('peers', { room: name, list: [...r.members].map(([peer, presence]) => ({ peer, presence })) });
    if (!r.members.size && name !== 'lobby') rooms.delete(name);
  }
}, 50);

server.listen(PORT, () => console.log('Gulovačka beží na porte ' + PORT));

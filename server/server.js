const WebSocket = require("ws");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT) || 3000;
const MAX_ADMINS = 6;
const FILE = path.join(__dirname, "data", "accounts.json");

const data = JSON.parse(fs.readFileSync(FILE, "utf8"));
const players = new Map();
const wss = new WebSocket.Server({ port: PORT });

function saveAccounts() {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2), { mode: 0o600 });
}

function send(ws, obj) {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(obj));
  }
}

function broadcast(obj, except) {
  for (const p of players.values()) {
    if (p.ws !== except) send(p.ws, obj);
  }
}

function findUser(username) {
  return data.users.find(u => u.username === username);
}

function verify(password, user) {
  const hash = crypto.scryptSync(password, user.salt, 64);
  return crypto.timingSafeEqual(hash, Buffer.from(user.hash, "hex"));
}

wss.on("connection", ws => {
  const id = crypto.randomUUID();
  const player = { id, ws, username: null, role: "player", x: 0, y: 0, z: 0 };
  players.set(id, player);

  send(ws, { type: "connected", message: "به امپراتوری ایران خوش آمدی" });

  ws.on("message", raw => {
    try {
      const msg = JSON.parse(raw.toString());

      if (msg.type === "register") {
        const username = String(msg.username || "");
        const password = String(msg.password || "");

        if (!/^[a-zA-Z0-9_]{3,20}$/.test(username) || password.length < 12) {
          return send(ws, { type: "error", message: "نام یا رمز معتبر نیست" });
        }
        if (findUser(username)) {
          return send(ws, { type: "error", message: "این نام قبلاً ثبت شده" });
        }

        const salt = crypto.randomBytes(16).toString("hex");
        const hash = crypto.scryptSync(password, salt, 64).toString("hex");
        data.users.push({ id: crypto.randomUUID(), username, salt, hash, role: "player" });
        saveAccounts();
        send(ws, { type: "registered", message: "ثبت نام انجام شد؛ اکنون وارد شو" });
        return;
      }

      if (msg.type === "login") {
        if (player.username) return;
        const username = String(msg.username || "");
        const password = String(msg.password || "");
        const user = findUser(username);

        if (!user || !verify(password, user)) {
          return send(ws, { type: "error", message: "نام کاربری یا رمز اشتباه است" });
        }

        if ([...players.values()].some(p => p.username === username)) {
          return send(ws, { type: "error", message: "این حساب اکنون وارد بازی است" });
        }

        player.username = user.username;
        player.role = user.role;
        send(ws, {
          type: "loginSuccess",
          id,
          username: player.username,
          role: player.role,
          players: [...players.values()]
            .filter(p => p.username && p.id !== id)
            .map(p => ({ id: p.id, username: p.username, role: p.role, x: p.x, y: p.y, z: p.z }))
        });

        broadcast({
          type: "playerJoined",
          player: { id, username: player.username, role: player.role, x: 0, y: 0, z: 0 }
        }, ws);
        return;
      }

      if (!player.username) {
        return send(ws, { type: "error", message: "ابتدا وارد حساب شو" });
      }

      if (msg.type === "move") {
        player.x = Number(msg.x) || 0;
        player.y = Number(msg.y) || 0;
        player.z = Number(msg.z) || 0;
        broadcast({
          type: "playerMoved",
          player: { id, username: player.username, x: player.x, y: player.y, z: player.z }
        }, ws);
      }

      if (msg.type === "chat") {
        const message = String(msg.text || "").slice(0, 300);
        if (message.trim()) {
          broadcast({ type: "chat", username: player.username, text: message });
        }
      }

      if (msg.type === "makeAdmin") {
        const targetName = String(msg.username || "");
        if (player.role !== "owner") {
          return send(ws, { type: "error", message: "فقط مالک اجازه تعیین مدیر دارد" });
        }

        const target = findUser(targetName);
        if (!target || target.role === "owner") {
          return send(ws, { type: "error", message: "حساب موردنظر پیدا نشد" });
        }

        const adminCount = data.users.filter(u => u.role === "owner" || u.role === "admin").length;
        if (target.role !== "admin" && adminCount >= MAX_ADMINS) {
          return send(ws, { type: "error", message: "ظرفیت ۶ مدیر و مالک تکمیل است" });
        }

        target.role = "admin";
        saveAccounts();
        send(ws, { type: "adminUpdated", username: target.username });
        return;
      }
    } catch {
      send(ws, { type: "error", message: "پیام نامعتبر است" });
    }
  });

  ws.on("close", () => {
    players.delete(id);
    if (player.username) broadcast({ type: "playerLeft", id });
  });
});

console.log("Empire of Iran authenticated server started on port " + PORT);

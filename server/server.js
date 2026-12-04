const WebSocket = require("ws");
const http = require("http");
const AddressAPI = require("./address-system/api");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const EmpireAddressSystem = require("./address-system");

const PORT = Number(process.env.PORT) || 3000;
const MAX_ADMINS = 6;
const FILE = path.join(__dirname, "data", "accounts.json");

fs.mkdirSync(path.dirname(FILE), { recursive: true });
if (!fs.existsSync(FILE)) {
  fs.writeFileSync(FILE, JSON.stringify({ users: [] }, null, 2), { mode: 0o600 });
}
const data = JSON.parse(fs.readFileSync(FILE, "utf8"));
const players = new Map();
const loginAttempts = new Map();
const httpServer = http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/api/servers") {
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*"
    });
    return res.end(JSON.stringify({
      success: true,
      servers: AddressAPI.getServers()
    }));
  }

  res.writeHead(404, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify({ success: false, message: "Not Found" }));
});

const wss = new WebSocket.Server({ server: httpServer, maxPayload: 64 * 1024 });

httpServer.listen(PORT);
wss.on("listening", () => {
  const registeredServer = EmpireAddressSystem.registerServer(
    "Empire of Iran Main Server",
    process.env.PUBLIC_HOST || "127.0.0.1",
    PORT
  );
  console.log("Empire Server Address:", registeredServer.address);
});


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
  try {
    if (
      typeof user.salt !== "string" ||
      typeof user.hash !== "string" ||
      !/^[a-f0-9]{32}$/i.test(user.salt) ||
      !/^[a-f0-9]{128}$/i.test(user.hash)
    ) return false;

    const hash = crypto.scryptSync(password, user.salt, 64);
    const savedHash = Buffer.from(user.hash, "hex");
    return crypto.timingSafeEqual(hash, savedHash);
  } catch {
    return false;
  }
}

wss.on("connection", ws => {
  const id = crypto.randomUUID();
  const player = { id, ws, username: null, role: "player", x: 0, y: 0, z: 0 };
  const remoteAddress = ws._socket?.remoteAddress || "unknown";
  players.set(id, player);

  send(ws, { type: "connected", message: "به امپراتوری ایران خوش آمدی" });

  let messageWindow = Date.now();
  let messageCount = 0;

  ws.on("message", raw => {
    const now = Date.now();
    if (now - messageWindow >= 1000) {
      messageWindow = now;
      messageCount = 0;
    }
    messageCount++;
    if (messageCount > 30) {
      ws.close(1008, "Rate limit exceeded");
      return;
    }

    try {
      const msg = JSON.parse(raw.toString());

      if (
        msg.type !== "register" &&
        msg.type !== "login" &&
        !player.username
      ) {
        return send(ws, {
          type: "error",
          message: "ابتدا وارد حساب شو"
        });
      }

      if (msg.type === "register") {
        const username = String(msg.username || "");
        const password = String(msg.password || "");

        if (!/^[a-zA-Z0-9_]{3,20}$/.test(username) || password.length < 7) {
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

        const now = Date.now();
        let attempt = loginAttempts.get(remoteAddress);

        if (attempt && attempt.blockedUntil > now) {
          return send(ws, { type: "error", message: "تلاش‌های ورود زیاد است؛ یک دقیقه دیگر تلاش کن" });
        }
        if (attempt && attempt.blockedUntil && attempt.blockedUntil <= now) {
          loginAttempts.delete(remoteAddress);
          attempt = undefined;
        }
        if (attempt && now - attempt.firstAttempt > 10 * 60 * 1000) {
          loginAttempts.delete(remoteAddress);
        }
        const username = String(msg.username || "");
        const password = String(msg.password || "");
        const user = findUser(username);

        if (!user || !verify(password, user)) {
          const failedAt = Date.now();
          let record = loginAttempts.get(remoteAddress);

          if (!record || failedAt - record.firstAttempt > 10 * 60 * 1000) {
            record = { count: 0, firstAttempt: failedAt, blockedUntil: 0 };
          }

          record.count++;
          if (record.count >= 5) {
            record.blockedUntil = failedAt + 60 * 1000;
          }

          loginAttempts.set(remoteAddress, record);
          return send(ws, {
            type: "error",
            message: record.blockedUntil
              ? "۵ تلاش ناموفق؛ یک دقیقه دیگر تلاش کن"
              : "نام کاربری یا رمز اشتباه است"
          });
        }

        loginAttempts.delete(remoteAddress);

        if ([...players.values()].some(p => p.username === username)) {
          return send(ws, { type: "error", message: "این حساب اکنون وارد بازی است" });
        }

        player.username = user.username;
        player.role = user.role;

        if (!Number.isSafeInteger(user.cash) || user.cash < 0) user.cash = 10000;
        if (!Number.isSafeInteger(user.bank) || user.bank < 0) user.bank = 0;
        saveAccounts();

        send(ws, {
          type: "loginSuccess",
          id,
          username: player.username,
          role: player.role,
          cash: user.cash,
          bank: user.bank,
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

      const account = findUser(player.username);
      if (!account) {
        player.username = null;
        player.role = "player";
        return send(ws, { type: "error", message: "حساب پیدا نشد؛ دوباره وارد شو" });
      }
      if (!Number.isSafeInteger(account.cash) || account.cash < 0) account.cash = 10000;
      if (!Number.isSafeInteger(account.bank) || account.bank < 0) account.bank = 0;

      if (msg.type === "bankInfo") {
        saveAccounts();
        return send(ws, { type: "bankUpdated", cash: account.cash, bank: account.bank });
      }

      if (["bankDeposit", "bankWithdraw", "bankTransfer"].includes(msg.type)) {
        const transactionId = String(msg.transactionId || "");
        if (!/^[a-zA-Z0-9_-]{8,100}$/.test(transactionId)) {
          return send(ws, { type: "error", message: "شناسه تراکنش معتبر نیست" });
        }
        if (!Array.isArray(account.bankTransactions)) account.bankTransactions = [];
        if (account.bankTransactions.includes(transactionId)) {
          return send(ws, {
            type: "bankUpdated",
            cash: account.cash,
            bank: account.bank,
            duplicate: true
          });
        }
        const amount = Number(msg.amount);
        if (!Number.isSafeInteger(amount) || amount <= 0 || amount > 1000000000) {
          return send(ws, { type: "error", message: "مبلغ نامعتبر است" });
        }

        if (msg.type === "bankDeposit") {
          if (account.cash < amount) return send(ws, { type: "error", message: "پول نقد کافی نیست" });
          if (!Number.isSafeInteger(account.bank + amount)) return send(ws, { type: "error", message: "سقف موجودی بانک پر شده است" });
          account.cash -= amount;
          account.bank += amount;
        } else if (msg.type === "bankWithdraw") {
          if (account.bank < amount) return send(ws, { type: "error", message: "موجودی بانک کافی نیست" });
          if (!Number.isSafeInteger(account.cash + amount)) return send(ws, { type: "error", message: "سقف پول نقد پر شده است" });
          account.bank -= amount;
          account.cash += amount;
        } else {
          const target = findUser(String(msg.username || ""));
          if (!target || target.username === account.username) {
            return send(ws, { type: "error", message: "حساب مقصد معتبر نیست" });
          }
          if (account.bank < amount) return send(ws, { type: "error", message: "موجودی بانک کافی نیست" });
          if (!Number.isSafeInteger(target.bank) || target.bank < 0) target.bank = 0;
          if (!Number.isSafeInteger(target.bank + amount)) return send(ws, { type: "error", message: "موجودی حساب مقصد بیش از حد مجاز است" });
          account.bank -= amount;
          target.bank += amount;
        }

        account.bankTransactions.push(transactionId);
        if (account.bankTransactions.length > 100) {
          account.bankTransactions.splice(0, account.bankTransactions.length - 100);
        }
        saveAccounts();
        return send(ws, {
          type: "bankUpdated",
          cash: account.cash,
          bank: account.bank
        });
      }


      if (msg.type === "houseList" || msg.type === "buyHouse" || msg.type === "houseLock") {
        const account = findUser(player.username);
        if (!account) return send(ws, { type: "error", message: "حساب پیدا نشد" });

        if (!Number.isSafeInteger(account.cash) || account.cash < 0) account.cash = 10000;
        if (!Number.isSafeInteger(account.bank) || account.bank < 0) account.bank = 0;
        if (!data.houses || typeof data.houses !== "object" || Array.isArray(data.houses)) {
          data.houses = {};
        }

        const catalog = [
          { id: 1, name: "خانه نقلی", price: 5000, category: "ordinary", garage: false },
          { id: 2, name: "خانه معمولی", price: 15000, category: "ordinary", garage: false },
          { id: 3, name: "خانه لوکس", price: 100000, category: "luxury", garage: true },
          { id: 4, name: "ویلای لوکس", price: 250000, category: "luxury", garage: true }
        ];

        if (msg.type === "houseList") {
          return send(ws, {
            type: "houseList",
            houses: catalog.map(h => ({ ...h, owner: data.houses[h.id]?.owner || null, locked: data.houses[h.id]?.locked ?? true })),
            cash: account.cash,
            username: account.username
          });
        }

        if (msg.type === "houseLock") {
          const houseId = Number(msg.houseId);
          const owned = data.houses[houseId];
          if (!owned || owned.owner !== account.username) {
            return send(ws, { type: "error", message: "فقط صاحب خانه می‌تواند قفل را تغییر دهد" });
          }
          owned.locked = Boolean(msg.locked);
          saveAccounts();
          return send(ws, {
            type: "houseLockUpdated",
            houseId,
            locked: owned.locked
          });
        }

        const house = catalog.find(h => h.id === Number(msg.houseId));
        if (!house) return send(ws, { type: "error", message: "خانه معتبر نیست" });
        if (data.houses[house.id]?.owner) {
          return send(ws, { type: "error", message: "این خانه قبلاً خریداری شده است" });
        }
        if (account.cash < house.price) {
          return send(ws, { type: "error", message: "پول نقد کافی نیست" });
        }

        account.cash -= house.price;
        data.houses[house.id] = { owner: account.username, locked: true };
        saveAccounts();

        return send(ws, {
          type: "housePurchased",
          houseId: house.id,
          houseName: house.name,
          cash: account.cash
        });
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

      if (msg.type === "voiceSignal") {
        const targetId = String(msg.targetId || "");
        const signal = msg.signal;

        if (!player.username) {
          return send(ws, { type: "error", message: "ابتدا وارد حساب شو" });
        }

        if (!targetId || targetId === id || !signal || typeof signal !== "object") {
          return send(ws, { type: "error", message: "درخواست صوتی نامعتبر است" });
        }

        const target = players.get(targetId);
        if (!target || !target.username) {
          return send(ws, { type: "error", message: "بازیکن مقصد آنلاین نیست" });
        }

        const signalText = JSON.stringify(signal);
        if (signalText.length > 20000) {
          return send(ws, { type: "error", message: "پیام صوتی بیش از حد بزرگ است" });
        }

        send(target.ws, {
          type: "voiceSignal",
          fromId: id,
          signal
        });
        return;
      }

      if (msg.type === "chat") {
        const message = String(msg.text || "").slice(0, 300);
        if (message.trim()) {
          broadcast({ type: "chat", username: player.username, text: message });
        }
      }

      if (msg.type === "makeLeader") {
        if (player.role !== "admin" && player.role !== "owner") {
          return send(ws, { type: "error", message: "فقط ادمین اجازه تعیین لیدر دارد" });
        }

        const targetName = String(msg.username || "");
        const target = findUser(targetName);

        if (!target || target.role !== "player") {
          return send(ws, { type: "error", message: "فقط بازیکن عادی را می‌توان لیدر کرد" });
        }

        target.role = "leader";
        saveAccounts();

        for (const online of players.values()) {
          if (online.username === target.username) {
            online.role = "leader";
            send(online.ws, { type: "roleUpdated", role: "leader" });
          }
        }

        send(ws, { type: "leaderUpdated", username: target.username });
        return;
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

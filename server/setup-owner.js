const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const readline = require("readline");

const file = path.join(__dirname, "data", "accounts.json");

function hidden(prompt) {
  return new Promise(resolve => {
    const input = process.stdin;
    process.stdout.write(prompt);
    let value = "";
    input.setRawMode(true);
    input.resume();
    input.setEncoding("utf8");

    function onData(key) {
      if (key === "\u0003") process.exit(130);
      if (key === "\r" || key === "\n") {
        input.removeListener("data", onData);
        input.setRawMode(false);
        input.pause();
        process.stdout.write("\n");
        resolve(value);
      } else if (key === "\u007f" || key === "\b") {
        value = value.slice(0, -1);
      } else {
        value += key;
      }
    }
    input.on("data", onData);
  });
}

(async () => {
  const data = fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, "utf8"))
    : { users: [] };

  if (data.users.some(u => u.username === "EmpireOwner")) {
    console.log("حساب مالک از قبل وجود دارد.");
    return;
  }


  const password = crypto.randomBytes(18).toString("base64url");
  console.log("رمز مالک را در خروجی بعدی نمایش می‌دهم؛ آن را در جای امن نگه دار.");

  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");

  data.users.push({
    id: crypto.randomUUID(),
    username: "EmpireOwner",
    salt,
    hash,
    role: "owner"
  });

  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2), { mode: 0o600 });
  console.log("حساب مالک اصلی ساخته شد.");
  console.log("رمز مالک:", password);
})();

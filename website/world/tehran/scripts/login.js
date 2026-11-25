import { EmpireMultiplayer } from "./multiplayer.js";

const mp = new EmpireMultiplayer();
window.empireMP = mp;

const box = document.createElement("div");
box.innerHTML = `
<div id="empire-login" style="position:fixed;inset:0;z-index:99999;background:#101827ee;display:flex;align-items:center;justify-content:center;direction:rtl;font-family:Arial">
 <div style="background:#202e42;color:white;padding:24px;border-radius:16px;width:85%;max-width:360px">
  <h2 style="text-align:center">امپراتوری ایران</h2>
  <p style="text-align:center">ورود یا ساخت حساب بازیکن</p>
  <input id="emp-user" placeholder="نام کاربری" autocomplete="username" style="box-sizing:border-box;width:100%;padding:12px;margin:7px 0">
  <input id="emp-pass" type="password" placeholder="رمز عبور" autocomplete="current-password" style="box-sizing:border-box;width:100%;padding:12px;margin:7px 0">
  <button id="emp-login-btn" style="width:100%;padding:12px;margin-top:10px">ورود به بازی</button>
  <button id="emp-register-btn" style="width:100%;padding:12px;margin-top:8px">ثبت‌نام</button>
  <p id="emp-status" style="text-align:center">در حال اتصال به سرور...</p>
 </div>
</div>`;
document.body.appendChild(box);

const status = document.getElementById("emp-status");
const username = document.getElementById("emp-user");
const password = document.getElementById("emp-pass");

mp.onMessage = data => {
  const remote = window.empireRemotePlayers;
  if (remote) {
    if (data.type === "loginSuccess") {
      for (const p of data.players || []) remote.add(p);
    } else if (data.type === "playerJoined" && data.player) {
      remote.add(data.player);
    } else if (data.type === "playerMoved" && data.player) {
      if (!remote.players.has(data.player.id)) remote.add(data.player);
      else remote.update(data.player);
    } else if (data.type === "playerLeft") {
      remote.remove(data.id);
    }
  }
  if (data.type === "registered") {
    status.textContent = data.message || "ثبت‌نام موفق بود؛ وارد شو.";
  } else if (data.type === "error") {
    status.textContent = data.message || "خطا در ورود";
  } else if (data.type === "loginSuccess") {
    document.getElementById("emp-login").remove();
    const info = document.createElement("div");
    info.textContent = "خوش آمدی " + data.username + " | آنلاین";
    info.style.cssText = "position:fixed;top:10px;right:10px;z-index:9999;background:#183b2a;color:white;padding:10px;border-radius:8px";
    document.body.appendChild(info);
    console.log("Empire account logged in:", data.username);
  }
};

document.getElementById("emp-login-btn").onclick = () => {
  if (!mp.connected) {
    status.textContent = "اتصال به سرور برقرار نیست.";
    return;
  }
  mp.login(username.value.trim(), password.value);
  status.textContent = "در حال بررسی حساب...";
};

document.getElementById("emp-register-btn").onclick = () => {
  if (!mp.connected) {
    status.textContent = "اتصال به سرور برقرار نیست.";
    return;
  }
  mp.register(username.value.trim(), password.value);
  status.textContent = "در حال ثبت‌نام...";
};

mp.connect()
  .then(() => status.textContent = "به سرور وصل شدی؛ وارد شو.")
  .catch(() => status.textContent = "سرور در دسترس نیست؛ اتصال را بررسی کن.");

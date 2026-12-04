import { EmpireMultiplayer } from "./multiplayer.js";
import { EmpireVoiceChat } from "./voice/voice-chat.js";

const mp = new EmpireMultiplayer();
const voice = new EmpireVoiceChat(mp);
window.empireVoice = voice;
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
      if (window.empireVoice) window.empireVoice.removePlayer(data.id);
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

    const voicePanel = document.createElement("section");
    voicePanel.id = "empire-voice-panel";
    voicePanel.style.cssText = "position:fixed;bottom:15px;left:10px;z-index:10001;background:#17251e;color:white;padding:12px;border-radius:12px;direction:rtl;font-family:Arial;width:190px";
    voicePanel.innerHTML = `
      <b>🎙 ویس‌چت امپراتوری</b>
      <button id="voice-mic" style="display:block;width:100%;padding:9px;margin-top:8px">روشن‌کردن میکروفون</button>
      <button id="voice-self-mute" style="display:block;width:100%;padding:9px;margin-top:6px">بی‌صداکردن میکروفون</button>
      <button id="voice-output-mute" style="display:block;width:100%;padding:9px;margin-top:6px">قطع صدای دیگران</button>
      <label for="voice-volume" style="display:block;margin-top:10px;font-size:12px">بلندی صدای دیگران</label>
      <input id="voice-volume" type="range" min="0" max="100" value="100" style="width:100%">

      <p id="voice-status" style="font-size:12px">ویس‌چت آماده است.</p>
    `;
    document.body.appendChild(voicePanel);

    const voiceStatus = voicePanel.querySelector("#voice-status");
    let voiceOutputMuted = false;
    let voiceSelfMuted = false;

    voice.onStatus = message => {
      voiceStatus.textContent = message;
    };

    voicePanel.querySelector("#voice-mic").onclick = async event => {
      if (voice.enabled) {
        await voice.disableMicrophone();
        event.target.textContent = "روشن‌کردن میکروفون";
      } else {
        const success = await voice.enableMicrophone();
        if (success) event.target.textContent = "خاموش‌کردن میکروفون";
      }
    };

    voicePanel.querySelector("#voice-self-mute").onclick = event => {
      voiceSelfMuted = !voiceSelfMuted;
      voice.setMicrophoneMuted(voiceSelfMuted);
      event.target.textContent = voiceSelfMuted ? "فعال‌کردن میکروفون" : "بی‌صداکردن میکروفون";
    };

    voicePanel.querySelector("#voice-volume").oninput = event => {
      voice.setVolume(Number(event.target.value) / 100);
    };

    voicePanel.querySelector("#voice-output-mute").onclick = event => {
      voiceOutputMuted = !voiceOutputMuted;
      voice.setMuted(voiceOutputMuted);
      event.target.textContent = voiceOutputMuted ? "وصل‌کردن صدای دیگران" : "قطع صدای دیگران";
    };

    console.log("Empire account logged in:", data.username);
  }
};


// رابط خرید خانه‌های امپراتوری ایران
let housePanel = null;

const previousHouseMessage = mp.onMessage;
mp.onMessage = data => {
  if (previousHouseMessage) previousHouseMessage(data);

  if (data.type === "loginSuccess") {
    mp.houseList();
  }

  if (data.type === "houseList") {
    window.empireHouseData = data.houses || [];
    window.empireHouseUsername = data.username || "";
    if (!housePanel) {
      housePanel = document.createElement("section");
      housePanel.style.cssText =
        "position:fixed;top:75px;right:10px;z-index:10000;width:260px;max-height:70vh;overflow:auto;background:#17251e;color:white;padding:14px;border-radius:12px;font-family:sans-serif";
      document.body.appendChild(housePanel);
    }

    housePanel.replaceChildren();

    const title = document.createElement("h3");
    title.textContent = "🏠 خرید خانه";
    housePanel.appendChild(title);

    const balance = document.createElement("p");
    balance.textContent = "پول نقد: " + data.cash;
    housePanel.appendChild(balance);

    for (const house of data.houses || []) {
      const item = document.createElement("div");
      item.style.cssText = "padding:9px;margin:7px 0;background:#294436;border-radius:8px";

      const info = document.createElement("p");
      info.textContent = house.name + " | قیمت: " + house.price +
        " | مالک: " + (house.owner || "بدون مالک") +
        (house.owner ? " | در: " + (house.locked ? "قفل" : "باز") : "");
      item.appendChild(info);

      if (!house.owner) {
        const buy = document.createElement("button");
        buy.textContent = "خرید خانه";
        buy.onclick = () => mp.buyHouse(house.id);
        item.appendChild(buy);
      } else if (house.owner === data.username) {
        const lock = document.createElement("button");
        lock.textContent = house.locked ? "بازکردن در" : "قفل‌کردن در";
        lock.onclick = () => mp.setHouseLock(house.id, !house.locked);
        item.appendChild(lock);
      }

      housePanel.appendChild(item);
    }
  }

  if (data.type === "housePurchased" || data.type === "houseLockUpdated") {
    mp.houseList();
  }
};


// پنل بانک امپراتوری ایران
let bankPanel = null;
let bankCash = 0;
let bankBalance = 0;

function updateBankDisplay() {
  if (!bankPanel) return;
  bankPanel.querySelector("#bank-cash").textContent = bankCash.toLocaleString("fa-IR");
  bankPanel.querySelector("#bank-balance").textContent = bankBalance.toLocaleString("fa-IR");
}

function showBankPanel(data) {
  if (!bankPanel) {
    bankPanel = document.createElement("section");
    bankPanel.style.cssText =
      "position:fixed;top:75px;left:10px;z-index:10001;width:250px;max-height:70vh;overflow:auto;box-sizing:border-box;background:#142b40;color:white;padding:14px;border-radius:12px;font-family:Arial;direction:rtl;box-shadow:0 4px 16px #0008";

    bankPanel.innerHTML = `
      <h3 style="margin:0 0 12px">🏦 بانک امپراتوری</h3>
      <p>💵 پول نقد: <b id="bank-cash">0</b></p>
      <p>🏦 موجودی بانک: <b id="bank-balance">0</b></p>
      <hr>
      <input id="bank-amount" type="number" min="1" step="1" placeholder="مبلغ" style="box-sizing:border-box;width:100%;padding:10px;margin:5px 0">
      <button id="bank-deposit" style="width:100%;padding:9px;margin:4px 0">واریز پول</button>
      <button id="bank-withdraw" style="width:100%;padding:9px;margin:4px 0">برداشت پول</button>
      <hr>
      <input id="bank-target" type="text" maxlength="20" placeholder="نام کاربری مقصد" style="box-sizing:border-box;width:100%;padding:10px;margin:5px 0">
      <button id="bank-transfer" style="width:100%;padding:9px;margin:4px 0">انتقال پول</button>
      <p id="bank-status" style="font-size:13px"></p>
    `;

    document.body.appendChild(bankPanel);

    const amountInput = bankPanel.querySelector("#bank-amount");
    const targetInput = bankPanel.querySelector("#bank-target");
    const notice = bankPanel.querySelector("#bank-status");

    function getAmount() {
      const amount = Number(amountInput.value);
      if (!Number.isSafeInteger(amount) || amount <= 0) {
        notice.textContent = "مبلغ معتبر وارد کن.";
        return null;
      }
      return amount;
    }

    bankPanel.querySelector("#bank-deposit").onclick = () => {
      const amount = getAmount();
      if (amount === null) return;
      if (amount > bankCash) {
        notice.textContent = "پول نقد کافی نیست.";
        return;
      }
      notice.textContent = "درخواست واریز ارسال شد...";
      if (!mp.deposit(amount)) notice.textContent = "اتصال برقرار نیست.";
    };

    bankPanel.querySelector("#bank-withdraw").onclick = () => {
      const amount = getAmount();
      if (amount === null) return;
      if (amount > bankBalance) {
        notice.textContent = "موجودی بانک کافی نیست.";
        return;
      }
      notice.textContent = "درخواست برداشت ارسال شد...";
      if (!mp.withdraw(amount)) notice.textContent = "اتصال برقرار نیست.";
    };

    bankPanel.querySelector("#bank-transfer").onclick = () => {
      const amount = getAmount();
      if (amount === null) return;
      const target = targetInput.value.trim();
      if (!target) {
        notice.textContent = "نام کاربری مقصد را وارد کن.";
        return;
      }
      if (target === mp.username) {
        notice.textContent = "نمی‌توانی به خودت پول انتقال بدهی.";
        return;
      }
      if (amount > bankBalance) {
        notice.textContent = "موجودی بانک کافی نیست.";
        return;
      }
      notice.textContent = "درخواست انتقال ارسال شد...";
      if (!mp.transfer(target, amount)) notice.textContent = "اتصال برقرار نیست.";
    };
  }

  bankCash = Number.isSafeInteger(data.cash) ? data.cash : bankCash;
  bankBalance = Number.isSafeInteger(data.bank) ? data.bank : bankBalance;
  updateBankDisplay();
}

const previousBankMessage = mp.onMessage;
mp.onMessage = data => {
  if (previousBankMessage) previousBankMessage(data);

  if (data.type === "loginSuccess" || data.type === "bankUpdated") {
    showBankPanel(data);
  }

  if (data.type === "bankUpdated" && bankPanel) {
    bankPanel.querySelector("#bank-status").textContent = "موجودی با موفقیت به‌روز شد.";
  }

  if (data.type === "error" && bankPanel) {
    bankPanel.querySelector("#bank-status").textContent = data.message || "عملیات ناموفق بود.";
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

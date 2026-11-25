async function loadDownloads() {
  const container = document.getElementById("downloadFiles");
  if (!container) return;

  try {
    const response = await fetch("./data/downloads/files.json");
    if (!response.ok) throw new Error("خطا در دریافت اطلاعات");

    const data = await response.json();

    const items = [
      data.game,
      data.launcher
    ];

    container.innerHTML = items.map(item => `
      <div class="item">
        <h3>${item.name}</h3>
        <p>نسخه: ${item.version}</p>
        <strong>${item.status}</strong>
        <p>دانلود پس از انتشار فعال می‌شود.</p>
      </div>
    `).join("");
  } catch (error) {
    container.textContent = "اطلاعات دانلود فعلاً در دسترس نیست.";
  }
}

loadDownloads();

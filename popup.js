function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

function formatClock(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function computeCost(debtSeconds, unit) {
  const mins = debtSeconds / 60;
  if (unit === "gym") return `${(mins / 30).toFixed(1)} gym sessions`;
  if (unit === "reading") return `${Math.floor((mins / 10) * 5)} pages lost`;
  return `${(mins / 20).toFixed(1)} DSA probs`;
}

async function render() {
  const data = await chrome.storage.local.get([
    "debtSeconds",
    "blocked",
    "domainSeconds",
    "unit",
    "dailyLimitMin"
  ]);

  const dailyLimitMin = data.dailyLimitMin || 45;
  const limitSec = dailyLimitMin * 60;
  const debtSeconds = data.debtSeconds ?? 0;
  const blocked = data.blocked || [];
  const domainSeconds = data.domainSeconds || {};
  const unit = data.unit || "coding";

  const remainingSec = Math.max(0, limitSec - debtSeconds);
  const integrity = Math.max(0, Math.min(100, Math.round((remainingSec / limitSec) * 100)));

  document.getElementById("integrity-val").textContent = `${integrity}%`;
  document.getElementById("countdown-val").textContent = formatClock(remainingSec);
  document.getElementById("debt-val").textContent = formatTime(debtSeconds);
  document.getElementById("cost-val").textContent = computeCost(debtSeconds, unit);
  document.getElementById("unit-select").value = unit;
  document.getElementById("limit-select").value = String(dailyLimitMin);

  const bar = document.getElementById("integrity-bar");
  const badge = document.getElementById("status-badge");
  bar.style.width = `${integrity}%`;

  if (integrity <= 20) {
    bar.style.background = "#ff2e4c";
    badge.className = "badge crit";
    badge.textContent = "CRITICAL";
  } else if (integrity <= 50) {
    bar.style.background = "#ffaa00";
    badge.className = "badge warn";
    badge.textContent = "WARNING";
  } else {
    bar.style.background = "#00ff88";
    badge.className = "badge safe";
    badge.textContent = "SAFE";
  }

  const breakdown = document.getElementById("domain-breakdown");
  breakdown.innerHTML = "";
  const entries = Object.entries(domainSeconds).sort((a, b) => b[1] - a[1]);

  if (entries.length === 0) {
    const empty = document.createElement("div");
    empty.className = "breakdown-empty";
    empty.textContent = "No site drain logged yet.";
    breakdown.appendChild(empty);
  } else {
    entries.forEach(([domain, secs]) => {
      const row = document.createElement("div");
      row.className = "row";
      const name = document.createElement("span");
      name.textContent = domain;
      const time = document.createElement("span");
      time.textContent = formatTime(secs);
      row.appendChild(name);
      row.appendChild(time);
      breakdown.appendChild(row);
    });
  }

  const list = document.getElementById("domain-list");
  list.innerHTML = "";
  blocked.forEach((domain) => {
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = domain;

    const btn = document.createElement("button");
    btn.textContent = "×";
    btn.onclick = async () => {
      const updated = blocked.filter((d) => d !== domain);
      await chrome.storage.local.set({ blocked: updated });
      render();
    };

    tag.appendChild(btn);
    list.appendChild(tag);
  });
}

document.getElementById("unit-select").addEventListener("change", async (e) => {
  await chrome.storage.local.set({ unit: e.target.value });
  render();
});

document.getElementById("limit-select").addEventListener("change", async (e) => {
  const dailyLimitMin = Number(e.target.value);
  const data = await chrome.storage.local.get(["debtSeconds"]);
  const debtSeconds = data.debtSeconds ?? 0;
  const integrity = Math.max(0, 100 - (debtSeconds / (dailyLimitMin * 60)) * 100);
  await chrome.storage.local.set({ dailyLimitMin, integrity });
  render();
});

document.getElementById("add-btn").addEventListener("click", async () => {
  const input = document.getElementById("domain-input");
  const val = input.value.trim().toLowerCase();
  if (!val) return;
  const data = await chrome.storage.local.get(["blocked"]);
  const blocked = data.blocked || [];
  if (!blocked.includes(val)) {
    blocked.push(val);
    await chrome.storage.local.set({ blocked });
  }
  input.value = "";
  render();
});

document.getElementById("test-lock-btn").addEventListener("click", async () => {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  const data = await chrome.storage.local.get(["debtSeconds"]);
  if (tab && tab.id) {
    chrome.tabs.sendMessage(tab.id, {
      type: "DOOMSDAY_LOCK",
      cooldownUntil: Date.now() + 5 * 60 * 1000,
      debtSeconds: data.debtSeconds ?? 0
    }).catch(() => {});
  }
});

document.getElementById("reset-btn").addEventListener("click", async () => {
  await chrome.storage.local.set({
    integrity: 100,
    debtSeconds: 0,
    domainSeconds: {},
    cooldownUntil: 0
  });
  render();
});

render();
setInterval(render, 2000);

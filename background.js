const DEFAULT_BLOCKED = [
  "instagram.com",
  "youtube.com/shorts",
  "x.com",
  "twitter.com",
  "reddit.com"
];

const TICK_SEC = 10;

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

async function getState() {
  const data = await chrome.storage.local.get([
    "date",
    "integrity",
    "debtSeconds",
    "blocked",
    "domainSeconds",
    "unit",
    "dailyLimitMin",
    "cooldownUntil"
  ]);

  if (data.date !== todayKey()) {
    const fresh = {
      date: todayKey(),
      integrity: 100,
      debtSeconds: 0,
      blocked: data.blocked || DEFAULT_BLOCKED,
      domainSeconds: {},
      unit: data.unit || "coding",
      dailyLimitMin: data.dailyLimitMin || 45,
      cooldownUntil: 0
    };
    await chrome.storage.local.set(fresh);
    return fresh;
  }

  return {
    date: data.date,
    integrity: data.integrity ?? 100,
    debtSeconds: data.debtSeconds ?? 0,
    blocked: data.blocked || DEFAULT_BLOCKED,
    domainSeconds: data.domainSeconds || {},
    unit: data.unit || "coding",
    dailyLimitMin: data.dailyLimitMin || 45,
    cooldownUntil: data.cooldownUntil || 0
  };
}

function matchBlocked(url, blockedList) {
  if (!url || (!url.startsWith("http://") && !url.startsWith("https://"))) {
    return null;
  }
  const lower = url.toLowerCase();
  for (const pattern of blockedList) {
    if (lower.includes(pattern.toLowerCase())) return pattern;
  }
  return null;
}

async function tick() {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab || !tab.url) return;

  const state = await getState();
  const limitSec = state.dailyLimitMin * 60;
  const matched = matchBlocked(tab.url, state.blocked);
  const now = Date.now();

  if (matched) {
    state.debtSeconds += TICK_SEC;
    state.domainSeconds[matched] = (state.domainSeconds[matched] || 0) + TICK_SEC;
    state.integrity = Math.max(0, 100 - (state.debtSeconds / limitSec) * 100);

    if (state.integrity <= 0 && state.cooldownUntil < now) {
      state.cooldownUntil = now + 5 * 60 * 1000;
    }

    await chrome.storage.local.set(state);

    if (state.integrity <= 0 || state.cooldownUntil > now) {
      chrome.tabs.sendMessage(tab.id, {
        type: "DOOMSDAY_LOCK",
        cooldownUntil: state.cooldownUntil,
        debtSeconds: state.debtSeconds
      }).catch(() => {});
    }
  } else {
    if (state.integrity < 100 && state.cooldownUntil < now) {
      state.integrity = Math.min(100, state.integrity + 0.35);
      await chrome.storage.local.set({ integrity: state.integrity });
    }
  }
}

chrome.runtime.onInstalled.addListener(() => {
  getState();
  chrome.alarms.create("doomsdayTick", { periodInMinutes: 1 / 6 });
});

chrome.runtime.onStartup.addListener(() => {
  chrome.alarms.create("doomsdayTick", { periodInMinutes: 1 / 6 });
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "doomsdayTick") tick();
});

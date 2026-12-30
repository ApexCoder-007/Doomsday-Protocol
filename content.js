chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "DOOMSDAY_LOCK") {
    showOverlay(msg.cooldownUntil, msg.debtSeconds);
  }
});

function showOverlay(cooldownUntil, debtSeconds) {
  if (document.getElementById("doomsday-lock-overlay")) return;
  chrome.alarms.create("doomsdayTick", { periodInMinutes: 1 / 6 });


  const mins = Math.floor(debtSeconds / 60);
  const overlay = document.createElement("div");
  overlay.id = "doomsday-lock-overlay";
  overlay.style.cssText = [
    "position:fixed",
    "inset:0",
    "z-index:2147483647",
    "background:#0a0c0b",
    "color:#00ff88",
    "font-family:'Courier New',monospace",
    "display:flex",
    "flex-direction:column",
    "align-items:center",
    "justify-content:center",
    "text-align:center",
    "padding:24px"
  ].join(";");

  overlay.innerHTML = `
    <div style="border:1px solid #ff2e4c;padding:32px 40px;max-width:440px;background:#111412;">
      <div style="color:#ff2e4c;letter-spacing:4px;font-size:12px;margin-bottom:10px;">PROTOCOL TRIGGERED</div>
      <h1 style="margin:0 0 12px;font-size:28px;color:#fff;letter-spacing:2px;">DOOMSDAY LOCKDOWN</h1>
      <p style="color:#b0bab3;font-size:14px;line-height:1.5;margin:0 0 20px;">
        Integrity depleted. Today's Time Debt: <strong style="color:#ff2e4c;">${mins}m</strong>.
      </p>
      <div id="doomsday-timer" style="font-size:36px;color:#ffaa00;font-weight:bold;margin-bottom:24px;">05:00</div>
      <button id="doomsday-dismiss" style="background:#ff2e4c;color:#fff;border:none;padding:10px 20px;font-family:inherit;font-size:13px;letter-spacing:2px;cursor:pointer;">
        EMERGENCY OVERRIDE
      </button>
    </div>
  `;

  document.body.appendChild(overlay);

  const timerEl = document.getElementById("doomsday-timer");
  const interval = setInterval(() => {
    const left = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));
    const m = String(Math.floor(left / 60)).padStart(2, "0");
    const s = String(left % 60).padStart(2, "0");
    timerEl.textContent = `${m}:${s}`;
    if (left <= 0) {
      clearInterval(interval);
      overlay.remove();
    }
  }, 500);

  document.getElementById("doomsday-dismiss").addEventListener("click", () => {
    clearInterval(interval);
    overlay.remove();
  });
}

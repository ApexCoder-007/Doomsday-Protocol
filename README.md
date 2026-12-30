<div align="center">

<img src="assets/DOOM.webp" width="100%" alt="Doomsday Protocol Banner" />

# DOOMSDAY PROTOCOL

**Stop doomscrolling like your time actually matters.**  
A local-only Manifest V3 Chrome / Brave / Edge extension that turns wasted attention into a live **Integrity HUD**, a **Time Debt Receipt**, and a **Doomsday Lockdown Overlay**.

<p>
  <a href="https://github.com/ApexCoder-007/Doomsday-Protocol">
    <img src="https://img.shields.io/badge/Source-GitHub-00ff88?style=for-the-badge&logo=github&logoColor=0a0c0b&labelColor=0a0c0b" />
  </a>
  <img src="https://img.shields.io/badge/Manifest-V3-00ff88?style=for-the-badge&labelColor=0a0c0b" />
  <img src="https://img.shields.io/badge/Stack-Vanilla%20JS-00ff88?style=for-the-badge&labelColor=0a0c0b" />
  <img src="https://img.shields.io/badge/Cloud-Zero%20%7C%20100%25%20Local-ff2e4c?style=for-the-badge&labelColor=0a0c0b" />
  <img src="https://img.shields.io/badge/License-MIT-ffaa00?style=for-the-badge&labelColor=0a0c0b" />
</p>

</div>

---

## Why This Exists
Most site blockers are boring checklists you ignore in 2 days. **Doomsday Protocol** gamifies your self-control with a cyberpunk-minimal HUD that makes every minute on `instagram.com`, `x.com`, `reddit.com`, or `youtube.com/shorts` visibly hurt.

---

## Core Arsenal

| Module | What It Does |
| :--- | :--- |
| **Integrity Bar (HP)** | Starts at `100%` every day. Drains on distraction tabs, slowly regenerates on productive ones. Shifts **Emerald → Amber → Crimson** as you slip. |
| **Time Debt Receipt** | Logs exact seconds wasted **per domain** and converts your debt into real-world losses: `DSA problems`, `Gym sessions`, or `Pages unread`. |
| **Doomsday Lockdown** | Hit `0%` Integrity and the active distraction tab gets sealed behind a full-screen lockdown overlay with a 5-minute cooldown timer. |
| **Configurable Budget** | Tune your daily limit (`15m` to `120m`) right inside the HUD—Integrity and countdown stay synced to a single source of truth. |
| **Demo Controls** | Includes **Test Lockdown** and **Reset Today** buttons for instant previews and testing. |

---

## How It Works

```text
Active Tab  ──►  background.js (chrome.alarms)  ──►  Matches blocked list?
                        │                                   │
                        ▼                           Yes ◄───┴───► No
               chrome.storage.local           Drain HP + Add       Slowly heal
               (debtSeconds, per-site)         Time Debt           Integrity
                        │
                        ▼
                 popup.html HUD  ◄──►  Integrity == 0%?  ──►  content.js Lockdown Overlay

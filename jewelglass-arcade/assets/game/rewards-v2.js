"use strict";
// Non-wheel virtual reward systems for Jewelglass Arcade (strictly once-a-day daily rewards):
// 1. Daily Gold Chest (pick 1 of 3 chests once per day, with reward reveal pop-up)
// 2. Daily Check-In Vault (7-day calendar streak, once per day, with reward reveal pop-up)
// 3. Daily Gem Scratch Card (3x3 hold-to-scratch foil card, once per day, with Lobby pop-up & reward reveal pop-up)
// 4. Milestone Vault (permanent lifetime point achievements)
(function (root) {
  const DAILY_REWARDS = [300, 450, 600, 800, 1000, 1250, 2000];
  const GOLD_CHEST_REWARDS = [100, 200, 300, 500];
  const DAILY_SCRATCH_LIMIT = 3;
  const DAILY_FREE_SPINS = 5;
  const SCRATCH_TIERS = [
    { value: 100, sym: 0, label: "100" },
    { value: 200, sym: 3, label: "200" },
    { value: 300, sym: 6, label: "300" },
    { value: 400, sym: 4, label: "400" },
    { value: 500, sym: 5, label: "500" },
  ];
  const MILESTONES = [
    { id: "m500", target: 500, reward: 750, title: "Crystal Apprentice" },
    { id: "m2500", target: 2500, reward: 1500, title: "Prism Collector" },
    { id: "m10000", target: 10000, reward: 3000, title: "Grand Conservator" },
  ];
  let rewardsConfig = {
    experiment: "all", // "all" | "chest_only" | "scratch_only"
    rewarded_ad_enabled: false,
    rewarded_ad_credits: 500,
  };

  function setConfig(cfg) {
    if (!cfg || typeof cfg !== "object") return;
    if (cfg.experiment === "all" || cfg.experiment === "chest_only" || cfg.experiment === "scratch_only") {
      rewardsConfig.experiment = cfg.experiment;
    }
    if (typeof cfg.rewarded_ad_enabled === "boolean") {
      rewardsConfig.rewarded_ad_enabled = cfg.rewarded_ad_enabled;
    }
    if (Number.isSafeInteger(cfg.rewarded_ad_credits) && cfg.rewarded_ad_credits > 0 && cfg.rewarded_ad_credits <= 5000) {
      rewardsConfig.rewarded_ad_credits = cfg.rewarded_ad_credits;
    }
  }

  function fairIndex(count) {
    if (typeof crypto !== "undefined" && crypto.getRandomValues) {
      const buf = new Uint32Array(1);
      const limit = 2 ** 32 - (2 ** 32 % count);
      do {
        crypto.getRandomValues(buf);
      } while (buf[0] >= limit);
      return buf[0] % count;
    }
    return Math.floor(Math.random() * count);
  }

  function todayKey(now = new Date()) {
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function yesterdayKey(now = new Date()) {
    const prev = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    return todayKey(prev);
  }

  function isSessionDone(key, today) {
    try {
      return typeof sessionStorage !== "undefined" && sessionStorage.getItem(key) === today;
    } catch {
      return false;
    }
  }

  function markSessionDone(key, today) {
    try {
      if (typeof sessionStorage !== "undefined") sessionStorage.setItem(key, today);
    } catch {}
  }

  function generateScratchCard() {
    const winIdx = fairIndex(SCRATCH_TIERS.length);
    const winTier = SCRATCH_TIERS[winIdx];
    const tiles = [winIdx, winIdx, winIdx];
    const others = SCRATCH_TIERS.map((_, i) => i).filter((i) => i !== winIdx);
    const counts = new Map();
    while (tiles.length < 9) {
      const pick = others[fairIndex(others.length)];
      const c = counts.get(pick) || 0;
      if (c < 2) {
        counts.set(pick, c + 1);
        tiles.push(pick);
      }
    }
    for (let i = tiles.length - 1; i > 0; i--) {
      const j = fairIndex(i + 1);
      [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
    }
    return {
      winIdx,
      prize: winTier.value,
      tiles,
      revealed: Array(9).fill(false),
      claimed: false,
    };
  }

  function defaultState() {
    return {
      daily: { streak: 0, lastClaim: "" },
      dailyChest: { lastClaim: "", lastReward: 0, lastPick: null },
      dailyFreeSpins: { lastClaim: "" },
      scratch: {
        date: "",
        usedToday: 0,
        lastPrize: 0,
        active: null,
      },
      milestonesClaimed: [],
      lastMessage: "",
    };
  }

  function readState(raw) {
    try {
      if (typeof location !== "undefined" &&
          (location.hostname === "127.0.0.1" || location.hostname === "localhost") &&
          location.search.includes("reset-daily=1")) {
        if (typeof sessionStorage !== "undefined") sessionStorage.clear();
        if (typeof history !== "undefined" && history.replaceState) {
          history.replaceState(null, "", location.pathname + (location.hash || "#home"));
        }
        return defaultState();
      }
    } catch {}
    const base = defaultState();
    if (!raw || typeof raw !== "object") return base;

    if (raw.daily && typeof raw.daily === "object") {
      const streak = Number.isSafeInteger(raw.daily.streak) && raw.daily.streak >= 0 && raw.daily.streak <= 7
        ? raw.daily.streak : 0;
      const lastClaim = typeof raw.daily.lastClaim === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.daily.lastClaim)
        ? raw.daily.lastClaim : "";
      base.daily = { streak, lastClaim };
    }

    if (raw.dailyChest && typeof raw.dailyChest === "object") {
      const lastClaim = typeof raw.dailyChest.lastClaim === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.dailyChest.lastClaim)
        ? raw.dailyChest.lastClaim : "";
      const lastReward = Number.isSafeInteger(raw.dailyChest.lastReward) && raw.dailyChest.lastReward >= 0
        ? raw.dailyChest.lastReward : 0;
      let lastPick = null;
      const lp = raw.dailyChest.lastPick;
      if (lp && typeof lp === "object" && Number.isInteger(lp.picked) && lp.picked >= 0 && lp.picked <= 2 &&
          Array.isArray(lp.prizes) && lp.prizes.length === 3 && lp.prizes.every((v) => GOLD_CHEST_REWARDS.includes(v))) {
        lastPick = { picked: lp.picked, prizes: lp.prizes.slice(), won: lp.prizes[lp.picked] };
      }
      base.dailyChest = { lastClaim, lastReward, lastPick };
    }

    if (raw.dailyFreeSpins && typeof raw.dailyFreeSpins === "object") {
      const lastClaim = typeof raw.dailyFreeSpins.lastClaim === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.dailyFreeSpins.lastClaim)
        ? raw.dailyFreeSpins.lastClaim : "";
      base.dailyFreeSpins = { lastClaim };
    }

    if (raw.scratch && typeof raw.scratch === "object") {
      const dateRaw = typeof raw.scratch.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.scratch.date)
        ? raw.scratch.date
        : (typeof raw.scratch.lastClaim === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.scratch.lastClaim) ? raw.scratch.lastClaim : "");
      const usedToday = Number.isSafeInteger(raw.scratch.usedToday) && raw.scratch.usedToday >= 0
        ? Math.min(DAILY_SCRATCH_LIMIT, raw.scratch.usedToday)
        : (raw.scratch.lastClaim === dateRaw && dateRaw ? 1 : 0);
      const lastPrize = Number.isSafeInteger(raw.scratch.lastPrize) && raw.scratch.lastPrize >= 0
        ? raw.scratch.lastPrize : 0;
      let active = null;
      const a = raw.scratch.active;
      if (a && typeof a === "object" && Array.isArray(a.tiles) && a.tiles.length === 9 &&
          Array.isArray(a.revealed) && a.revealed.length === 9 &&
          Number.isSafeInteger(a.winIdx) && a.winIdx >= 0 && a.winIdx < SCRATCH_TIERS.length &&
          a.claimed !== true) {
        active = {
          winIdx: a.winIdx,
          prize: SCRATCH_TIERS[a.winIdx].value,
          tiles: a.tiles.map((t) => (Number.isSafeInteger(t) && t >= 0 && t < SCRATCH_TIERS.length ? t : 0)),
          revealed: a.revealed.map(Boolean),
          claimed: false,
        };
      }
      base.scratch = { date: dateRaw, usedToday, lastPrize, active };
    }

    if (Array.isArray(raw.milestonesClaimed)) {
      const validIds = new Set(MILESTONES.map((m) => m.id));
      base.milestonesClaimed = [...new Set(raw.milestonesClaimed.filter((id) => validIds.has(id)))];
    }

    return base;
  }

  function ensureState(s) {
    if (!s.rewards) s.rewards = defaultState();
    if (!s.rewards.dailyChest) s.rewards.dailyChest = { lastClaim: "", lastReward: 0, lastPick: null };
    if (!s.rewards.dailyFreeSpins) s.rewards.dailyFreeSpins = { lastClaim: "" };
    if (!s.rewards.scratch) s.rewards.scratch = { date: "", usedToday: 0, lastPrize: 0, active: null };
    return s.rewards;
  }

  function addPoints() {
    // Scratch card is strictly once-a-day; lifetime points still unlock Milestone Vault rewards.
  }

  function tickPlaytime() {
    return { changed: false, justUnlocked: false, elapsedSec: 0 };
  }

  function isDailyLoginAvailable(s) {
    const r = ensureState(s);
    const today = todayKey();
    return r.daily.lastClaim !== today && !isSessionDone("jg_daily_login_done", today);
  }

  function isDailyChestAvailable(s) {
    const r = ensureState(s);
    const today = todayKey();
    return r.dailyChest.lastClaim !== today && !isSessionDone("jg_daily_chest_done", today);
  }

  function scratchesUsedToday(s) {
    const r = ensureState(s);
    const today = todayKey();
    let used = r.scratch.date === today ? (r.scratch.usedToday || 0) : 0;
    try {
      if (typeof sessionStorage !== "undefined") {
        const raw = sessionStorage.getItem("jg_daily_scratch_used");
        if (raw && raw.startsWith(today + ":")) {
          const n = Number(raw.split(":")[1]);
          if (Number.isInteger(n) && n > used) used = n;
        }
      }
    } catch {}
    return Math.min(DAILY_SCRATCH_LIMIT, Math.max(0, used));
  }

  function remainingScratchesToday(s) {
    return Math.max(0, DAILY_SCRATCH_LIMIT - scratchesUsedToday(s));
  }

  function isDailyScratchAvailable(s) {
    return remainingScratchesToday(s) > 0;
  }

  function isDailyFreeSpinsAvailable(s) {
    const r = ensureState(s);
    const today = todayKey();
    return r.dailyFreeSpins.lastClaim !== today && !isSessionDone("jg_daily_freespins_done", today);
  }

  function countReady(s) {
    const r = ensureState(s);
    let ready = 0;
    if (isDailyChestAvailable(s)) ready++;
    if (isDailyLoginAvailable(s)) ready++;
    if (isDailyScratchAvailable(s)) ready++;
    for (const m of MILESTONES) {
      if ((s.points || 0) >= m.target && !r.milestonesClaimed.includes(m.id)) ready++;
    }
    return ready;
  }

  function nextDailyDay(daily) {
    const today = todayKey();
    if (daily.lastClaim === today) return daily.streak;
    if (daily.lastClaim === yesterdayKey()) {
      return daily.streak >= 7 ? 1 : daily.streak + 1;
    }
    return 1;
  }

  function creditWallet(s, walletCap, amount) {
    const before = s.credits;
    s.credits = Math.min(walletCap, s.credits + amount);
    s.best = Math.max(s.best, s.credits);
    return s.credits - before;
  }

  function openWelcomeChain(s) {
    const r = ensureState(s);
    if (isDailyChestAvailable(s)) {
      r.chestModal = true;
      r.dailyModal = false;
      r.scratchModal = false;
      r.popup = null;
      return true;
    }
    if (isDailyLoginAvailable(s)) {
      r.dailyModal = true;
      r.chestModal = false;
      r.scratchModal = false;
      r.popup = null;
      return true;
    }
    return false;
  }

  function handleAction(action, param, s, walletCap, persistFn, sfxFn) {
    const r = ensureState(s);

    if (action === "dismiss-popup") {
      if (!r.popup && !r.scratchModal && !r.chestModal && !r.dailyModal) return false;
      const prevKind = r.popup?.kind || (r.chestModal ? "chest" : r.scratchModal ? "scratch" : r.dailyModal ? "daily" : "");
      r.popup = null;
      r.scratchModal = false;
      r.chestModal = false;
      r.dailyModal = false;
      // Chain Daily Login pop-up when closing Daily Gold Chest or Daily Gem Scratch Card (if still unclaimed today)
      if ((prevKind === "chest" || prevKind === "scratch") && isDailyLoginAvailable(s) && !r.dailyChainShown) {
        r.dailyChainShown = true;
        r.dailyModal = true;
      }
      sfxFn("button");
      return true;
    }

    if (action === "open-lobby-scratch") {
      if (!isDailyScratchAvailable(s)) return false;
      if (!r.scratch.active || r.scratch.active.claimed) {
        r.scratch.active = generateScratchCard();
        persistFn();
      }
      r.scratchModal = true;
      r.chestModal = false;
      r.dailyModal = false;
      r.popup = null;
      sfxFn("button");
      return true;
    }

    if (action === "pick-daily-chest" || action === "pick-gold-chest") {
      if (!isDailyChestAvailable(s)) return false;
      const idx = Number(param);
      if (!Number.isInteger(idx) || idx < 0 || idx > 2) return false;
      const today = todayKey();
      const pool = GOLD_CHEST_REWARDS.slice();
      for (let i = pool.length - 1; i > 0; i--) {
        const j = fairIndex(i + 1);
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      const prizes = pool.slice(0, 3);
      const won = prizes[idx];
      const added = creditWallet(s, walletCap, won);
      r.dailyChest = { lastClaim: today, lastReward: won, lastPick: { picked: idx, prizes, won } };
      markSessionDone("jg_daily_chest_done", today);
      r.chestModal = false;
      r.dailyModal = false;
      r.scratchModal = false;
      r.popup = {
        kind: "chest",
        title: "Daily Gold Chest",
        won: added,
        capped: added < won,
        picked: idx,
        prizes,
      };
      r.lastMessage = `Daily Gold Chest opened: +${added.toLocaleString("en-US")} virtual credits${added < won ? " (wallet cap reached)" : ""}. Come back tomorrow!`;
      persistFn();
      sfxFn("chest");
      return true;
    }

    if (action === "claim-free-spins") {
      const today = todayKey();
      if (!isDailyFreeSpinsAvailable(s)) return false;
      const bet = [5, 10, 25, 50, 100].includes(s.bet) ? s.bet : 10;
      const currentLeft = s.prismBonus && Number.isInteger(s.prismBonus.left) ? s.prismBonus.left : 0;
      const nextLeft = Math.min(6, currentLeft + DAILY_FREE_SPINS);
      s.prismBonus = { left: nextLeft, bet, extended: false };
      r.dailyFreeSpins = { lastClaim: today };
      markSessionDone("jg_daily_freespins_done", today);
      r.scratchModal = false;
      r.popup = {
        kind: "freespins",
        title: "Daily Free Spins",
        spins: DAILY_FREE_SPINS,
        note: `${nextLeft} Free Spins ready in Prism Stacks at ${bet}-coin bet. Zero virtual credit cost per spin!`,
      };
      r.lastMessage = `Daily Free Spins claimed: ${nextLeft} Free Spins ready in Prism Stacks!`;
      persistFn();
      sfxFn("freeSpin");
      return true;
    }

    if (action === "claim-daily") {
      const today = todayKey();
      if (!isDailyLoginAvailable(s)) return false;
      const day = nextDailyDay(r.daily);
      const amount = DAILY_REWARDS[day - 1];
      const added = creditWallet(s, walletCap, amount);
      r.daily = { streak: day, lastClaim: today };
      markSessionDone("jg_daily_login_done", today);
      r.chestModal = false;
      r.dailyModal = false;
      r.scratchModal = false;
      r.popup = {
        kind: "daily",
        title: `Daily Login · Day ${day}`,
        won: added,
        capped: added < amount,
        day,
      };
      r.lastMessage = `Day ${day} Daily Login claimed: +${added.toLocaleString("en-US")} virtual credits${added < amount ? " (wallet cap reached)" : ""}.`;
      persistFn();
      sfxFn("chest");
      return true;
    }

    if (action === "start-scratch") {
      if (!isDailyScratchAvailable(s)) return false;
      if (r.scratch.active && !r.scratch.active.claimed) return false;
      r.scratch.active = generateScratchCard();
      r.lastMessage = "Daily Gem Scratch Card ready. Scratch the foil crest to match 3 gems.";
      persistFn();
      sfxFn("button");
      return true;
    }

    if (action === "reveal-tile" || action === "reveal-all") {
      const card = r.scratch.active;
      if (!card || card.claimed || !isDailyScratchAvailable(s)) return false;
      if (action === "reveal-all") {
        card.revealed = Array(9).fill(true);
      } else {
        const idx = Number(param);
        if (!Number.isInteger(idx) || idx < 0 || idx > 8 || card.revealed[idx]) return false;
        card.revealed[idx] = true;
      }
      let winRevealed = 0;
      for (let i = 0; i < 9; i++) {
        if (card.revealed[i] && card.tiles[i] === card.winIdx) winRevealed++;
      }
      if (winRevealed >= 3) {
        const today = todayKey();
        const nextUsed = Math.min(DAILY_SCRATCH_LIMIT, scratchesUsedToday(s) + 1);
        const left = Math.max(0, DAILY_SCRATCH_LIMIT - nextUsed);
        card.claimed = true;
        const added = creditWallet(s, walletCap, card.prize);
        r.scratch.date = today;
        r.scratch.usedToday = nextUsed;
        r.scratch.lastPrize = card.prize;
        r.scratch.active = null;
        try {
          if (typeof sessionStorage !== "undefined") {
            sessionStorage.setItem("jg_daily_scratch_used", `${today}:${nextUsed}`);
          }
        } catch {}
        r.scratchModal = false;
        r.popup = {
          kind: "scratch",
          title: "Daily Gem Scratch Card",
          won: added,
          capped: added < card.prize,
          note: left > 0
            ? `${left} scratch ${left === 1 ? "card" : "cards"} remaining today.`
            : "All 3 daily scratches used. Come back tomorrow!",
        };
        r.lastMessage = `Daily Scratch Card matched 3: +${added.toLocaleString("en-US")} virtual credits${added < card.prize ? " (wallet cap reached)" : ""}. ${left > 0 ? `${left} left today.` : "Come back tomorrow!"}`;
        sfxFn("win");
      } else {
        sfxFn("button");
      }
      persistFn();
      return true;
    }

    if (action === "claim-milestone") {
      const m = MILESTONES.find((item) => item.id === param);
      if (!m || (s.points || 0) < m.target || r.milestonesClaimed.includes(m.id)) return false;
      r.milestonesClaimed.push(m.id);
      const added = creditWallet(s, walletCap, m.reward);
      r.lastMessage = `${m.title} unlocked: +${added.toLocaleString("en-US")} virtual credits${added < m.reward ? " (wallet cap reached)" : ""}.`;
      persistFn();
      sfxFn("chest");
      return true;
    }

    return false;
  }

  function renderScratchGridHtml(card, imgFn) {
    const tilesHtml = card.tiles.map((tierIdx, i) => {
      const rev = card.revealed[i];
      const tier = SCRATCH_TIERS[tierIdx];
      const isWinMatch = rev && tierIdx === card.winIdx;
      return `<button type="button" class="scratch-tile${rev ? " revealed" : ""}${isWinMatch ? " match" : ""}" data-reward-action="reveal-tile" data-reward-param="${i}" ${rev ? "disabled" : ""} aria-label="${rev ? `Revealed ${tier.label} credits` : `Scratch or tap tile ${i + 1}`}">
        <span class="scratch-under">
          <img src="${imgFn(tier.sym, 0)}" alt="" width="34" height="34">
          <span>${tier.label}</span>
        </span>
        ${rev ? "" : `<canvas class="scratch-foil" data-tile="${i}" aria-hidden="true"></canvas>`}
      </button>`;
    }).join("");
    return `<p class="scratch-tip">Hold left mouse button or drag finger across the foil crest to scratch.</p>
      <div class="scratch-grid" role="group" aria-label="3 by 3 gem scratch card">${tilesHtml}</div>
      <div class="scratch-actions">
        <button type="button" class="secondary" data-reward-action="reveal-all">Reveal all tiles</button>
      </div>`;
  }

  function renderPopupHtml(r, formatNum, imgFn, s) {
    const chestSrc = typeof imgFn === "function" ? imgFn(14, 0) : "assets/jewelglass-symbol-0-14.webp";
    if (r.chestModal && s && isDailyChestAvailable(s)) {
      return `<div class="reward-popup-backdrop" role="dialog" aria-modal="true" aria-labelledby="chest-popup-title">
        <div class="reward-popup-card scratch-popup-card">
          <div class="reward-popup-sparkles" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span></div>
          <h2 id="chest-popup-title">Daily Gold Chest</h2>
          <p class="reward-popup-note">Select a chest to open (100, 200, 300 or 500 virtual credits, once a day).</p>
          <div class="gold-chest-grid lobby-chest-grid" role="group" aria-label="Select a Gold Chest">
            ${[0, 1, 2].map((idx) => `<button type="button" class="gold-chest-btn ready lobby-chest-btn" data-reward-action="pick-daily-chest" data-reward-param="${idx}" aria-label="Open Daily Gold Chest ${idx + 1}">
              <span class="gold-chest-stage" aria-hidden="true">
                <span class="gold-chest-rays"></span>
                <span class="gold-chest-glow"></span>
                <img src="${chestSrc}" alt="" width="48" height="48">
              </span>
              <strong class="gold-chest-label">Open</strong>
            </button>`).join("")}
          </div>
          <button type="button" class="secondary reward-popup-close reward-popup-sub" data-reward-action="dismiss-popup">Close</button>
        </div>
      </div>`;
    }
    if (r.dailyModal && s && isDailyLoginAvailable(s)) {
      const day = nextDailyDay(r.daily);
      const amt = DAILY_REWARDS[day - 1];
      return `<div class="reward-popup-backdrop" role="dialog" aria-modal="true" aria-labelledby="daily-login-popup-title">
        <div class="reward-popup-card">
          <div class="reward-popup-sparkles" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span></div>
          <div class="reward-popup-stage" aria-hidden="true">
            <span class="gold-chest-rays"></span>
            <span class="gold-chest-glow"></span>
            <img src="assets/jewelglass-crest.webp" alt="" width="76" height="76">
          </div>
          <h2 id="daily-login-popup-title">Daily Login &middot; Day ${day}</h2>
          <p class="reward-popup-amount">+${formatNum(amt)} <span>virtual credits</span></p>
          <p class="reward-popup-note">Claim your once-a-day login bonus. Virtual credits have no cash value.</p>
          <button type="button" class="gold reward-popup-close" data-reward-action="claim-daily">Claim +${formatNum(amt)}</button>
          <button type="button" class="secondary reward-popup-close reward-popup-sub" data-reward-action="dismiss-popup">Close</button>
        </div>
      </div>`;
    }
    if (r.scratchModal && r.scratch?.active && !r.scratch.active.claimed) {
      return `<div class="reward-popup-backdrop" role="dialog" aria-modal="true" aria-labelledby="scratch-popup-title">
        <div class="reward-popup-card scratch-popup-card">
          <h2 id="scratch-popup-title">Daily Gem Scratch Card</h2>
          ${renderScratchGridHtml(r.scratch.active, imgFn)}
          <button type="button" class="secondary reward-popup-close" data-reward-action="dismiss-popup">Close</button>
        </div>
      </div>`;
    }
    if (!r.popup) return "";
    const iconSrc = r.popup.kind === "scratch" || r.popup.kind === "freespins"
      ? "assets/jewelglass-crest.webp"
      : chestSrc;
    const amountHtml = r.popup.kind === "freespins"
      ? `<p class="reward-popup-amount">+${formatNum(r.popup.spins)} <span>Free Spins</span></p>`
      : `<p class="reward-popup-amount">+${formatNum(r.popup.won)} <span>virtual credits</span></p>`;
    const actionHtml = r.popup.kind === "freespins"
      ? `<a class="gold reward-popup-close reward-popup-link" href="#game" data-reward-action="dismiss-popup">Play Free Spins Now</a>
         <button type="button" class="secondary reward-popup-close reward-popup-sub" data-reward-action="dismiss-popup">Close</button>`
      : `<button type="button" class="gold reward-popup-close" data-reward-action="dismiss-popup">Collect &amp; Close</button>`;
    return `<div class="reward-popup-backdrop" role="dialog" aria-modal="true" aria-labelledby="reward-popup-title">
      <div class="reward-popup-card">
        <div class="reward-popup-sparkles" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span></div>
        <div class="reward-popup-stage" aria-hidden="true">
          <span class="gold-chest-rays"></span>
          <span class="gold-chest-glow"></span>
          <img src="${iconSrc}" alt="" width="76" height="76">
        </div>
        <h2 id="reward-popup-title">${r.popup.title}</h2>
        ${amountHtml}
        ${r.popup.capped ? `<p class="reward-popup-note">Wallet cap reached.</p>` : ""}
        ${r.popup.kind === "chest" && Array.isArray(r.popup.prizes) ? `<div class="reward-popup-chests" aria-label="Chest rewards revealed">
          ${r.popup.prizes.map((val, idx) => `<div class="reward-popup-chest${idx === r.popup.picked ? " picked" : ""}">
            <span>Chest ${idx + 1}</span>
            <strong>+${formatNum(val)}</strong>
          </div>`).join("")}
        </div>` : ""}
        <p class="reward-popup-note">${r.popup.note || "Virtual credits have no cash value. Come back tomorrow for your next daily reward."}</p>
        ${actionHtml}
      </div>
    </div>`;
  }

  function renderLobbyBanner(s, fmt, imgFn) {
    const r = ensureState(s);
    const formatNum = typeof fmt === "function" ? fmt : (n) => Number(n || 0).toLocaleString("en-US");
    const safeImg = typeof imgFn === "function" ? imgFn : (id) => `assets/jewelglass-symbol-0-${id}.webp`;
    const chestSrc = safeImg(14, 0);
    const ready = countReady(s);
    const badge = ready > 0 ? `<span class="rewards-ready-badge">${ready} ready</span>` : `<span class="rewards-ready-badge muted">View</span>`;
    const vaultLink = `<a class="rewards-hub-link" href="#rewards">
      <span class="rewards-hub-copy">
        <strong>Rewards Vault</strong>
        <small>Daily Gold Chest, Daily Login &amp; Daily Scratch Card</small>
      </span>
      ${badge}
    </a>`;

    const showDaily = isDailyLoginAvailable(s);
    const showChest = rewardsConfig.experiment !== "scratch_only" && isDailyChestAvailable(s);
    const showScratch = rewardsConfig.experiment !== "chest_only" && isDailyScratchAvailable(s);
    const dailyDay = nextDailyDay(r.daily);
    const dailyAmt = DAILY_REWARDS[dailyDay - 1];

    const dailyCard = showDaily
      ? `<div class="lobby-once-card lobby-daily-login" role="region" aria-label="Daily login reward">
          <div class="lobby-once-copy">
            <strong>Daily Login &middot; Day ${dailyDay}</strong>
            <small>Once a day virtual bonus (+${formatNum(dailyAmt)})</small>
          </div>
          <button type="button" class="gold lobby-once-btn" data-reward-action="claim-daily">Claim +${formatNum(dailyAmt)}</button>
        </div>`
      : "";

    const chestCard = showChest
      ? `<div class="lobby-once-card lobby-daily-chest" role="region" aria-label="Daily Gold Chest">
          <div class="lobby-once-head">
            <strong>Daily Gold Chest</strong>
            <small>Select a chest to open (once a day)</small>
          </div>
          <div class="gold-chest-grid lobby-chest-grid" role="group" aria-label="Select a Gold Chest">
            ${[0, 1, 2].map((idx) => `<button type="button" class="gold-chest-btn ready lobby-chest-btn" data-reward-action="pick-daily-chest" data-reward-param="${idx}" aria-label="Open Daily Gold Chest ${idx + 1}">
              <span class="gold-chest-stage" aria-hidden="true">
                <span class="gold-chest-rays"></span>
                <span class="gold-chest-glow"></span>
                <img src="${chestSrc}" alt="" width="48" height="48">
              </span>
              <strong class="gold-chest-label">Open</strong>
            </button>`).join("")}
          </div>
        </div>`
      : "";

    const scratchLeft = remainingScratchesToday(s);
    const scratchCard = showScratch
      ? `<div class="lobby-once-card lobby-daily-login lobby-daily-scratch" role="region" aria-label="Daily Gem Scratch Card">
          <div class="lobby-once-copy">
            <strong>Daily Gem Scratch Card</strong>
            <small>${scratchLeft} of ${DAILY_SCRATCH_LIMIT} left today &middot; 100 to 500 virtual credits</small>
          </div>
          <button type="button" class="gold lobby-once-btn" data-reward-action="open-lobby-scratch">Scratch (${scratchLeft})</button>
        </div>`
      : "";

    const popupHtml = renderPopupHtml(r, formatNum, safeImg, s);
    const extras = dailyCard || chestCard || scratchCard
      ? `<div class="lobby-daily-strip">${dailyCard}${chestCard}${scratchCard}</div>`
      : "";
    return `${vaultLink}${extras}${popupHtml}`;
  }

  function renderScreen(s, walletCap, fmt, imgFn) {
    const r = ensureState(s);
    const dailyClaimed = !isDailyLoginAvailable(s);
    const freeSpinsAvailable = isDailyFreeSpinsAvailable(s);
    const chestAvailable = isDailyChestAvailable(s);
    const scratchAvailable = isDailyScratchAvailable(s);
    const currentDay = nextDailyDay(r.daily);

    const dailyDaysHtml = DAILY_REWARDS.map((val, idx) => {
      const dayNum = idx + 1;
      const isDone = dailyClaimed ? dayNum <= r.daily.streak : dayNum < currentDay;
      const isCurrent = !dailyClaimed && dayNum === currentDay;
      return `<li class="daily-step${isDone ? " done" : ""}${isCurrent ? " current" : ""}">
        <span class="daily-day">Day ${dayNum}</span>
        <strong>+${fmt(val)}</strong>
      </li>`;
    }).join("");

    const lp = !chestAvailable && r.dailyChest.lastPick ? r.dailyChest.lastPick : null;
    const goldChestsHtml = [0, 1, 2].map((idx) => {
      const isPicked = lp && lp.picked === idx;
      const prizeLabel = lp ? `+${fmt(lp.prizes[idx])}` : chestAvailable ? "Pick Chest" : "Claimed";
      return `<button type="button" class="gold-chest-btn${chestAvailable ? " ready" : ""}${isPicked ? " picked" : ""}${lp && !isPicked ? " revealed" : ""}" data-reward-action="pick-daily-chest" data-reward-param="${idx}" ${chestAvailable ? "" : "disabled"} aria-label="${chestAvailable ? `Open Daily Gold Chest ${idx + 1}` : `Daily Gold Chest ${idx + 1} claimed`}">
        <span class="gold-chest-stage" aria-hidden="true">
          <span class="gold-chest-rays"></span>
          <span class="gold-chest-glow"></span>
          <img src="${imgFn(14, 0)}" alt="" width="64" height="64">
        </span>
        <strong class="gold-chest-label">${prizeLabel}</strong>
      </button>`;
    }).join("");

    const scratchLeft = remainingScratchesToday(s);
    let scratchBody = "";
    if (!scratchAvailable) {
      const wonNote = r.scratch.lastPrize
        ? `<p class="reward-claimed-note">Last card won <strong>+${fmt(r.scratch.lastPrize)} virtual credits</strong>.</p>`
        : "";
      scratchBody = `${wonNote}
        <button type="button" class="secondary" disabled>All 3 used today &middot; Come back tomorrow</button>`;
    } else if (r.scratch.active && !r.scratch.active.claimed) {
      scratchBody = renderScratchGridHtml(r.scratch.active, imgFn);
    } else {
      scratchBody = `<button type="button" class="gold" data-reward-action="start-scratch">Open Scratch Card (${scratchLeft} of ${DAILY_SCRATCH_LIMIT} left)</button>`;
    }

    const milestonesHtml = MILESTONES.map((m) => {
      const claimed = r.milestonesClaimed.includes(m.id);
      const pts = Math.min(m.target, s.points || 0);
      const unlocked = pts >= m.target && !claimed;
      return `<li class="milestone-row${claimed ? " claimed" : ""}">
        <div class="milestone-info">
          <strong>${m.title}</strong>
          <small>${fmt(pts)} / ${fmt(m.target)} lifetime points &middot; +${fmt(m.reward)} credits</small>
          <progress class="reward-progress" value="${pts}" max="${m.target}"></progress>
        </div>
        <button type="button" class="${unlocked ? "gold" : "secondary"}" data-reward-action="claim-milestone" data-reward-param="${m.id}" ${unlocked ? "" : "disabled"}>
          ${claimed ? "Claimed" : unlocked ? "Claim" : "Locked"}
        </button>
      </li>`;
    }).join("");

    const notice = r.lastMessage ? `<p class="reward-toast" role="status">${r.lastMessage}</p>` : "";
    const popupHtml = renderPopupHtml(r, fmt, imgFn, s);

    return `<a class="back" href="#home">&lsaquo; Lobby</a>
      <section class="panel rewards-screen">
        <h1>Rewards Vault</h1>
        <p class="rewards-intro">Daily virtual credit bonuses (once per day each) and lifetime milestones. All credits are virtual with no cash value (wallet cap ${fmt(walletCap)}).</p>
        ${notice}

        <section class="reward-card gold-chest-card${chestAvailable ? " is-ready" : ""}" aria-labelledby="gold-chest-title">
          <div class="reward-card-head">
            <h2 id="gold-chest-title">Daily Gold Chest</h2>
            <span class="reward-pill${chestAvailable ? " gold-ready-pill" : ""}">${chestAvailable ? "Ready today" : "Claimed today"}</span>
          </div>
          <p class="reward-meta">${chestAvailable ? "Choose one radiant Gold Chest once a day for a random reward of <strong>100 to 500</strong> virtual credits." : "Already opened today. Come back tomorrow for your next Daily Gold Chest."}</p>
          <div class="gold-chest-grid" role="group" aria-label="Choose a Gold Chest">${goldChestsHtml}</div>
        </section>

        <section class="reward-card" aria-labelledby="daily-vault-title">
          <div class="reward-card-head">
            <h2 id="daily-vault-title">Daily Check-In Vault</h2>
            <span class="reward-pill">${dailyClaimed ? "Claimed today" : `Day ${currentDay} ready`}</span>
          </div>
          <ol class="daily-grid">${dailyDaysHtml}</ol>
          <button type="button" class="gold" data-reward-action="claim-daily" ${dailyClaimed ? "disabled" : ""}>
            ${dailyClaimed ? "Come back tomorrow" : `Claim Day ${currentDay} (+${fmt(DAILY_REWARDS[currentDay - 1])})`}
          </button>
        </section>

        <section class="reward-card" aria-labelledby="scratch-card-title">
          <div class="reward-card-head">
            <h2 id="scratch-card-title">Daily Gem Scratch Card</h2>
            <span class="reward-pill">${scratchAvailable ? `${scratchLeft} / ${DAILY_SCRATCH_LIMIT} left` : "Claimed today"}</span>
          </div>
          <p class="reward-meta">Scratch up to ${DAILY_SCRATCH_LIMIT} cards per day to match 3 gems for 100, 200, 300, 400 or 500 virtual credits (equal 20% chance per tier).</p>
          ${scratchBody}
        </section>

        <section class="reward-card" aria-labelledby="milestones-title">
          <div class="reward-card-head">
            <h2 id="milestones-title">Milestone Vault</h2>
            <span class="reward-pill">Lifetime points</span>
          </div>
          <ul class="milestone-list">${milestonesHtml}</ul>
        </section>
      </section>${popupHtml}`;
  }

  let crestImg = null;
  function getCrestImage(onLoad) {
    if (!crestImg && typeof Image !== "undefined") {
      crestImg = new Image();
      crestImg.src = "assets/jewelglass-crest.webp";
    }
    if (crestImg && !crestImg.complete && onLoad) {
      crestImg.addEventListener("load", onLoad, { once: true });
    }
    return crestImg;
  }

  function paintFoil(canvas, img) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(48, Math.round(rect.width || 88));
    const h = Math.max(48, Math.round(rect.height || 72));
    const dpr = Math.min(2, (typeof devicePixelRatio !== "undefined" ? devicePixelRatio : 1) || 1);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#4c267d");
    grad.addColorStop(0.5, "#281148");
    grad.addColorStop(1, "#3b1b63");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(255, 226, 138, 0.14)";
    ctx.lineWidth = 1;
    for (let x = -h; x < w + h; x += 10) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h * 0.65, h);
      ctx.stroke();
    }

    if (img && img.complete && img.naturalWidth) {
      const maxW = w * 0.64;
      const maxH = h * 0.68;
      const sc = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight);
      const dw = img.naturalWidth * sc;
      const dh = img.naturalHeight * sc;
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    }
    return { ctx, w, h, dpr, hits: new Set(), revealed: false };
  }

  function bindScratchSurface(rootEl, s, walletCap, persistFn, sfxFn, rerenderFn) {
    const grid = rootEl?.querySelector(".scratch-grid");
    if (!grid) return;
    const foils = [...grid.querySelectorAll("canvas.scratch-foil")];
    if (!foils.length) return;

    const states = new Map();
    const img = getCrestImage(() => {
      foils.forEach((cv) => {
        const st = states.get(cv);
        if (st && !st.revealed && st.hits.size === 0) {
          const fresh = paintFoil(cv, img);
          if (fresh) states.set(cv, fresh);
        }
      });
    });

    foils.forEach((cv) => {
      const st = paintFoil(cv, img);
      if (st) states.set(cv, st);
    });

    let scratching = false;
    let dragged = false;

    function scratchAt(clientX, clientY) {
      const el = document.elementFromPoint(clientX, clientY);
      const tile = el?.closest?.(".scratch-tile");
      if (!tile) return;
      const cv = tile.querySelector("canvas.scratch-foil");
      if (!cv) return;
      const st = states.get(cv);
      if (!st || st.revealed) return;

      const rect = cv.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

      st.ctx.save();
      st.ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      st.ctx.globalCompositeOperation = "destination-out";
      st.ctx.beginPath();
      st.ctx.arc(x, y, 16, 0, Math.PI * 2);
      st.ctx.fill();
      st.ctx.restore();

      const gx = Math.min(4, Math.max(0, Math.floor((x / rect.width) * 5)));
      const gy = Math.min(4, Math.max(0, Math.floor((y / rect.height) * 5)));
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const nx = gx + dx;
          const ny = gy + dy;
          if (nx >= 0 && nx < 5 && ny >= 0 && ny < 5) st.hits.add(ny * 5 + nx);
        }
      }

      if (st.hits.size >= 11) {
        st.revealed = true;
        cv.remove();
        tile.classList.add("revealed");
        tile.disabled = true;
        const idx = Number(cv.dataset.tile);
        const card = ensureState(s).scratch.active;
        const wasClaimed = card?.claimed;
        handleAction("reveal-tile", idx, s, walletCap, persistFn, sfxFn);
        if (card && !wasClaimed && card.claimed) {
          rerenderFn();
        }
      }
    }

    grid.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (!e.target.closest(".scratch-foil")) return;
      scratching = true;
      dragged = false;
      scratchAt(e.clientX, e.clientY);
    });

    grid.addEventListener("pointermove", (e) => {
      if (!scratching) return;
      if (e.pointerType === "mouse" && (e.buttons & 1) === 0) {
        scratching = false;
        return;
      }
      dragged = true;
      e.preventDefault();
      scratchAt(e.clientX, e.clientY);
    });

    const stopScratch = () => { scratching = false; };
    window.addEventListener("pointerup", stopScratch, { passive: true });
    grid.addEventListener("pointercancel", stopScratch);

    grid.addEventListener("click", (e) => {
      if (dragged && e.target.closest(".scratch-tile")) {
        e.preventDefault();
        e.stopPropagation();
        dragged = false;
      }
    }, true);
  }

  root.JG_REWARDS = {
    DAILY_REWARDS,
    GOLD_CHEST_REWARDS,
    DAILY_SCRATCH_LIMIT,
    DAILY_FREE_SPINS,
    SCRATCH_TIERS,
    MILESTONES,
    readState,
    setConfig,
    addPoints,
    tickPlaytime,
    isDailyLoginAvailable,
    isDailyFreeSpinsAvailable,
    isDailyChestAvailable,
    isDailyScratchAvailable,
    remainingScratchesToday,
    countReady,
    openWelcomeChain,
    handleAction,
    renderLobbyBanner,
    renderScreen,
    bindScratchSurface,
  };
})(typeof globalThis !== "undefined" ? globalThis : this);

// Deterministic slot simulator using the live production scoring engine in assets/game/engine-v2.js.
// Usage: node scripts/simulate_slots.mjs [--spins=1000000] [--seed=20261215] [--bets=5,10,25,50,100] [--game=all] [--json]

import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, "..");
const V2 = require(path.join(ROOT, "assets", "game", "engine-v2.js"));

const WALLET_CAP = 11000;
const START_CREDITS = 1000;

function parseArgs(argv) {
  const opts = {
    spins: 1000000,
    seed: 20261215,
    bets: [10],
    game: "all",
    json: false,
  };
  for (const arg of argv) {
    if (arg.startsWith("--spins=")) opts.spins = Number(arg.slice(8));
    else if (arg.startsWith("--seed=")) opts.seed = Number(arg.slice(7));
    else if (arg.startsWith("--bets=")) opts.bets = arg.slice(7).split(",").map(Number);
    else if (arg.startsWith("--game=")) opts.game = arg.slice(7);
    else if (arg === "--json") opts.json = true;
  }
  return opts;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function runGameSimulation(gameIndex, spins, bet, baseSeed) {
  const rng = mulberry32((baseSeed + gameIndex * 7919 + bet * 101) >>> 0);
  const game = V2.GAMES[gameIndex];

  let totalWagered = 0;
  let totalPayout = 0;
  let basePayout = 0;
  let freeSpinPayout = 0;
  let paidHits = 0;
  let netPositiveSpins = 0;
  let wildActivations = 0;
  let scatterTriggers = 0;
  let chestTriggers = 0;
  let eligibleFreeSpins = 0;
  let hourglassExtensions = 0;
  let totalFreeSpinsPlayed = 0;
  let maxPayout = 0;
  let sumSqRatio = 0;

  let wallet = START_CREDITS;
  let totalCreditedWithCap = 0;
  let capLostCredits = 0;

  for (let i = 0; i < spins; i++) {
    totalWagered += bet;
    if (wallet < bet) wallet = START_CREDITS;
    const afterDebit = wallet - bet;

    const paid = V2.simulatePaidSpin(gameIndex, bet, undefined, rng);
    let roundPayout = paid.payout;
    basePayout += paid.payout;
    if (paid.payout > 0) paidHits++;
    if (paid.wildActivated) wildActivations++;
    if (paid.triggeredChest) chestTriggers++;
    if (paid.triggeredFreeSpins) scatterTriggers++;

    let bonus = paid.bonus;
    while (bonus && bonus.left > 0) {
      totalFreeSpinsPlayed++;
      if (!bonus.extended) eligibleFreeSpins++;
      const fs = V2.simulatePaidSpin(gameIndex, bet, bonus, rng);
      roundPayout += fs.payout;
      freeSpinPayout += fs.payout;
      if (fs.triggeredHourglass) hourglassExtensions++;
      bonus = fs.bonus;
    }

    if (roundPayout > bet) netPositiveSpins++;
    if (roundPayout > maxPayout) maxPayout = roundPayout;

    totalPayout += roundPayout;
    const ratio = roundPayout / bet;
    sumSqRatio += ratio * ratio;

    const nextWallet = Math.min(WALLET_CAP, afterDebit + roundPayout);
    const credited = nextWallet - afterDebit;
    totalCreditedWithCap += credited;
    capLostCredits += roundPayout - credited;
    wallet = nextWallet;
  }

  const rtp = (totalPayout / totalWagered) * 100;
  const meanRatio = totalPayout / totalWagered;
  const variance = Math.max(0, sumSqRatio / spins - meanRatio * meanRatio);
  const volatility = Math.sqrt(variance);

  const res = {
    gameIndex,
    name: game.name,
    layout: `${game.cols}x${game.rows}`,
    bet,
    spins,
    rtp,
    cappedRtp: (totalCreditedWithCap / totalWagered) * 100,
    capImpactPct: (capLostCredits / totalWagered) * 100,
    paidHitRate: (paidHits / spins) * 100,
    netPositiveRate: (netPositiveSpins / spins) * 100,
    wildRate: (wildActivations / spins) * 100,
    scatterRate: (scatterTriggers / spins) * 100,
    chestRate: (chestTriggers / spins) * 100,
    hourglassRate: eligibleFreeSpins > 0 ? (hourglassExtensions / eligibleFreeSpins) * 100 : 0,
    freeSpinContribPct: (freeSpinPayout / totalWagered) * 100,
    baseContribPct: (basePayout / totalWagered) * 100,
    maxPayout,
    maxPayoutX: maxPayout / bet,
    volatility,
  };

  res.targetsMet =
    res.rtp >= 94 && res.rtp <= 97 &&
    res.paidHitRate >= 25 && res.paidHitRate <= 40 &&
    res.wildRate >= 5 && res.wildRate <= 12 &&
    res.scatterRate >= 0.75 && res.scatterRate <= 1.25 &&
    res.chestRate >= 2 && res.chestRate <= 4 &&
    res.hourglassRate >= 15 && res.hourglassRate <= 25;

  return res;
}

const opts = parseArgs(process.argv.slice(2));
const gameIndices = opts.game === "all"
  ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]
  : opts.game.split(",").map(Number);

const results = [];
for (const bet of opts.bets) {
  for (const gi of gameIndices) {
    results.push(runGameSimulation(gi, opts.spins, bet, opts.seed));
  }
}

if (opts.json) {
  console.log(JSON.stringify(results, null, 2));
} else {
  console.log(`Simulation: ${opts.spins.toLocaleString()} paid spins/game | seed=${opts.seed}`);
  console.log(
    "Game".padEnd(18),
    "Grid".padEnd(5),
    "Bet".padStart(4),
    "RTP%".padStart(7),
    "Hit%".padStart(6),
    "Net+%".padStart(6),
    "Wild%".padStart(6),
    "Scat%".padStart(6),
    "Chst%".padStart(6),
    "Hrgl%".padStart(6),
    "FS%".padStart(6),
    "MaxX".padStart(7),
    "Vol".padStart(6),
    "Cap-%".padStart(6),
    "Status"
  );
  console.log("-".repeat(118));
  for (const r of results) {
    console.log(
      r.name.padEnd(18),
      r.layout.padEnd(5),
      String(r.bet).padStart(4),
      r.rtp.toFixed(2).padStart(7),
      r.paidHitRate.toFixed(2).padStart(6),
      r.netPositiveRate.toFixed(2).padStart(6),
      r.wildRate.toFixed(2).padStart(6),
      r.scatterRate.toFixed(2).padStart(6),
      r.chestRate.toFixed(2).padStart(6),
      r.hourglassRate.toFixed(2).padStart(6),
      r.freeSpinContribPct.toFixed(2).padStart(6),
      (r.maxPayoutX.toFixed(1) + "x").padStart(7),
      r.volatility.toFixed(2).padStart(6),
      r.capImpactPct.toFixed(2).padStart(6),
      r.targetsMet ? "PASS" : "MISS"
    );
  }
}

// Standalone math prototyping and tuning harness for all 9 Jewelglass Arcade games.
// Every game uses fixed 5x3, 5x4, or 5x5 layouts, 12 regular symbols (0..11) + 4 features (12..15),
// genuine independent per-cell random draws, and documented fixed paytables.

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

// Payline definitions (row index per column 0..4)
const LINES_5x3_20 = [
  [1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2],
  [0, 1, 2, 1, 0], [2, 1, 0, 1, 2],
  [0, 0, 1, 2, 2], [2, 2, 1, 0, 0],
  [1, 0, 0, 0, 1], [1, 2, 2, 2, 1],
  [0, 1, 1, 1, 0], [2, 1, 1, 1, 2],
  [1, 0, 1, 2, 1], [1, 2, 1, 0, 1],
  [0, 1, 0, 1, 0], [2, 1, 2, 1, 2],
  [1, 1, 0, 1, 1], [1, 1, 2, 1, 1],
  [0, 2, 0, 2, 0], [2, 0, 2, 0, 2],
  [0, 2, 2, 2, 0],
];

const LINES_5x3_10 = LINES_5x3_20.slice(0, 10);

const LINES_5x4_20 = [
  [0, 0, 0, 0, 0], [1, 1, 1, 1, 1], [2, 2, 2, 2, 2], [3, 3, 3, 3, 3],
  [0, 1, 2, 1, 0], [3, 2, 1, 2, 3], [1, 2, 3, 2, 1], [2, 1, 0, 1, 2],
  [0, 0, 1, 2, 3], [3, 3, 2, 1, 0], [0, 1, 1, 1, 0], [3, 2, 2, 2, 3],
  [1, 0, 0, 0, 1], [2, 3, 3, 3, 2], [1, 2, 2, 2, 1], [2, 1, 1, 1, 2],
  [0, 1, 0, 1, 0], [3, 2, 3, 2, 3], [1, 0, 1, 2, 1], [2, 3, 2, 1, 2],
];

const LINES_5x5_25 = [
  [0, 0, 0, 0, 0], [1, 1, 1, 1, 1], [2, 2, 2, 2, 2], [3, 3, 3, 3, 3], [4, 4, 4, 4, 4],
  [0, 1, 2, 3, 4], [4, 3, 2, 1, 0],
  [0, 1, 2, 1, 0], [4, 3, 2, 3, 4],
  [1, 2, 3, 2, 1], [3, 2, 1, 2, 3],
  [2, 1, 0, 1, 2], [2, 3, 4, 3, 2],
  [0, 0, 1, 2, 2], [4, 4, 3, 2, 2],
  [2, 2, 1, 0, 0], [2, 2, 3, 4, 4],
  [1, 0, 0, 0, 1], [3, 4, 4, 4, 3],
  [0, 2, 4, 2, 0], [4, 2, 0, 2, 4],
  [1, 1, 2, 3, 3], [3, 3, 2, 1, 1],
  [0, 1, 0, 1, 0], [4, 3, 4, 3, 4],
];

// 5x5 Crossing lines: 5 horizontal rows + 2 main diagonals + 4 offset diagonals + center vertical + 4 V-crosses = 16 lines
function buildEmberCrossLines() {
  const lines = [];
  for (let r = 0; r < 5; r++) lines.push([0, 1, 2, 3, 4].map((c) => r * 5 + c));
  lines.push([0, 6, 12, 18, 24]);   // Main falling diagonal
  lines.push([20, 16, 12, 8, 4]);   // Main rising diagonal
  lines.push([1, 7, 13, 19]);       // Upper falling diagonal
  lines.push([5, 11, 17, 23]);      // Lower falling diagonal
  lines.push([15, 11, 7, 3]);       // Upper rising diagonal
  lines.push([21, 17, 13, 9]);      // Lower rising diagonal
  lines.push([2, 7, 12, 17, 22]);   // Center pillar
  lines.push([0, 6, 12, 8, 4]);     // Upper V
  lines.push([20, 16, 12, 18, 24]); // Lower V
  lines.push([0, 6, 12, 16, 20]);   // Left V
  lines.push([4, 8, 12, 18, 24]);   // Right V
  return lines;
}
const EMBER_LINES = buildEmberCrossLines();

function rowsToCells(rowsArr, cols) {
  return rowsArr.map((r, c) => r * cols + c);
}

// Feature probabilities calibrated to hit:
// Scatter >=3: ~1.00% | Chest >=3: ~3.00% | Hourglass >=2: ~20.0%
const FEAT_BY_CELLS = {
  15: { scatter: 0.0312, chest: 0.0472, hourglass: 0.0558 },
  20: { scatter: 0.0235, chest: 0.0350, hourglass: 0.0417 },
  25: { scatter: 0.0186, chest: 0.0277, hourglass: 0.0332 },
};

// 9 games configuration
export const GAMES = [
  {
    id: 0,
    name: "Prism Stacks",
    cols: 5,
    rows: 3,
    rule: "lines_cascade",
    lines: LINES_5x3_20.map((r) => rowsToCells(r, 5)),
    wildProb: 0.022,
    // 12 regular symbols (0..11): 0..3 fruit, 4 Seven, 5 Diamond, 6 Crown, 7 Bell, 8 A, 9 K, 10 Q, 11 J
    weights: [23, 20, 16, 11, 2.5, 1.5, 3.5, 4.5, 5.0, 4.5, 4.5, 4.0],
    pays3: [0.65, 0.79, 1.00, 1.38, 3.58, 6.60, 2.62, 1.86, 1.31, 1.14, 1.00, 0.86],
    payScale4: 2.6,
    payScale5: 7.5,
    wildLine3: 5.20,
    cascadeMults: [1, 1.5, 2, 3],
    freeSpinMult: 1.5,
  },
  {
    id: 1,
    name: "Copper Columns",
    cols: 5,
    rows: 3,
    rule: "columns_mult",
    wildProb: 0.044,
    weights: [31, 25, 16, 9, 5.0, 3.8, 3.0, 2.2, 1.8, 1.4, 1.0, 0.8],
    paysCol: [1.88, 2.30, 3.00, 3.96, 5.35, 7.06, 9.20, 12.0, 15.8, 20.9, 27.8, 38.5],
    wildColPay: 40.5,
    freeSpinMult: 1.5,
  },
  {
    id: 2,
    name: "Ember Crossing",
    cols: 5,
    rows: 5,
    rule: "cross_lines",
    lines: EMBER_LINES,
    wildProb: 0.021,
    weights: [21, 18.5, 15, 12, 8.0, 6.5, 5.2, 4.3, 3.4, 2.6, 2.0, 1.5],
    pays3: [0.98, 1.18, 1.48, 1.90, 2.48, 3.22, 4.15, 5.30, 6.95, 9.10, 11.9, 16.5],
    payScale4: 2.8,
    payScale5: 8.0,
    wildLine3: 14.0,
    freeSpinMult: 1.5,
  },
  {
    id: 3,
    name: "Fourfold Garden",
    cols: 5,
    rows: 4,
    rule: "lines_corners",
    lines: LINES_5x4_20.map((r) => rowsToCells(r, 5)),
    wildProb: 0.018,
    weights: [19, 17, 14.5, 12, 9, 7, 6, 4.8, 3.8, 3.0, 2.3, 1.6],
    pays3: [0.95, 1.14, 1.40, 1.76, 2.28, 2.98, 3.85, 4.92, 6.32, 8.23, 10.9, 15.3],
    payScale4: 2.6,
    payScale5: 7.5,
    wildLine3: 13.0,
    cornerBonusMult: 12,
    freeSpinMult: 1.5,
  },
  {
    id: 4,
    name: "Bramble Mosaic",
    cols: 5,
    rows: 5,
    rule: "cluster_cascade",
    minCluster: 4,
    wildProb: 0.014,
    weights: [18, 16, 14, 12, 9.5, 7.5, 6.2, 5.0, 4.2, 3.3, 2.5, 1.8],
    paysCluster5: [1.22, 1.50, 1.84, 2.35, 3.02, 3.85, 4.98, 6.40, 8.28, 10.9, 14.3, 19.8],
    extraCellFactor: 0.45,
    cascadeMults: [1, 1.5, 2, 3],
    freeSpinMult: 1.5,
  },
  {
    id: 5,
    name: "Aerie Trail",
    cols: 5,
    rows: 4,
    rule: "ways_1024",
    wildProb: 0.0085,
    weights: [12, 11.5, 11, 10.5, 9.5, 9, 8, 7.5, 6.5, 5.5, 5, 4],
    paysWay3: [0.31, 0.36, 0.45, 0.54, 0.68, 0.82, 1.02, 1.28, 1.68, 2.20, 2.98, 4.40],
    payScale4: 2.4,
    payScale5: 6.0,
    freeSpinMult: 1.4,
  },
  {
    id: 6,
    name: "Dynamo Hall",
    cols: 5,
    rows: 4,
    rule: "scatter_anywhere",
    minCount: 6,
    wildProb: 0.0095,
    weights: [19, 17, 14.5, 12, 9, 7, 6, 4.8, 3.8, 3.0, 2.3, 1.6],
    pays6: [1.65, 1.98, 2.45, 3.08, 3.95, 5.06, 6.48, 8.22, 10.6, 13.9, 18.2, 25.3],
    extraSymbolFactor: 0.45,
    freeSpinMult: 1.5,
  },
  {
    id: 7,
    name: "Storm Loom",
    cols: 5,
    rows: 3,
    rule: "lines_both_ways",
    lines: LINES_5x3_10.map((r) => rowsToCells(r, 5)),
    wildProb: 0.017,
    weights: [19, 17, 14.5, 12, 9, 7, 6, 4.8, 3.8, 3.0, 2.3, 1.6],
    pays3: [1.22, 1.46, 1.82, 2.33, 3.04, 3.95, 5.06, 6.48, 8.50, 11.1, 14.6, 20.2],
    payScale4: 2.6,
    payScale5: 7.0,
    wildLine3: 16.2,
    freeSpinMult: 1.5,
  },
  {
    id: 8,
    name: "Moonwood Patrol",
    cols: 5,
    rows: 5,
    rule: "lines_pack_wild",
    lines: LINES_5x5_25.map((r) => rowsToCells(r, 5)),
    wildProb: 0.014,
    weights: [17, 15.5, 13.5, 11.5, 9.5, 7.8, 6.5, 5.2, 4.3, 3.6, 3.0, 2.6],
    pays3: [0.96, 1.13, 1.38, 1.73, 2.25, 2.90, 3.72, 4.75, 6.13, 8.04, 10.6, 14.7],
    payScale4: 2.6,
    payScale5: 7.5,
    wildLine3: 14.7,
    freeSpinMult: 1.5,
  },
];

function drawCell(game, rng, allowFeatures = true) {
  const cells = game.cols * game.rows;
  const feat = FEAT_BY_CELLS[cells];
  const r = rng();
  if (allowFeatures) {
    let acc = game.wildProb;
    if (r < acc) return 12;
    acc += feat.scatter;
    if (r < acc) return 13;
    acc += feat.chest;
    if (r < acc) return 14;
    acc += feat.hourglass;
    if (r < acc) return 15;
  } else {
    // Cascade refill: allow Wild at half rate, no extra Scatter/Chest/Hourglass on cascade drops
    if (r < game.wildProb * 0.6) return 12;
  }
  // Regular symbol 0..11
  let w = rng() * 100;
  for (let i = 0; i < 12; i++) {
    w -= game.weights[i];
    if (w < 0) return i;
  }
  return 11;
}

function drawGrid(game, rng) {
  const n = game.cols * game.rows;
  const grid = new Array(n);
  for (let i = 0; i < n; i++) grid[i] = drawCell(game, rng, true);
  return grid;
}

function evalLine(grid, lineCells, pays3, scale4, scale5, wildLine3, bet, mult, reverse = false) {
  const seq = reverse ? [...lineCells].reverse() : lineCells;
  let target = -1;
  let count = 0;
  for (let i = 0; i < seq.length; i++) {
    const s = grid[seq[i]];
    if (s >= 13) break; // Scatter/Chest/Hourglass breaks line
    if (s === 12) {
      count++;
      continue;
    }
    if (target === -1) {
      target = s;
      count++;
    } else if (s === target) {
      count++;
    } else {
      break;
    }
  }
  if (count < 3) return null;
  const matchedCells = seq.slice(0, count);
  const scale = count === 3 ? 1 : count === 4 ? scale4 : scale5;
  const basePay = target === -1 ? wildLine3 : pays3[target];
  const payout = Math.max(1, Math.round(bet * basePay * scale * mult));
  const usedWild = matchedCells.some((c) => grid[c] === 12);
  return { cells: matchedCells, payout, symbol: target === -1 ? 12 : target, usedWild };
}

function scoreBoard(game, grid, bet, mult) {
  const wins = [];
  const wildCells = new Set();
  const { cols, rows, rule } = game;

  if (rule === "lines_cascade" || rule === "cross_lines" || rule === "lines_corners" || rule === "lines_pack_wild") {
    for (let li = 0; li < game.lines.length; li++) {
      const res = evalLine(grid, game.lines[li], game.pays3, game.payScale4, game.payScale5, game.wildLine3, bet, mult, false);
      if (res) {
        wins.push(res);
        if (res.usedWild) res.cells.forEach((c) => grid[c] === 12 && wildCells.add(c));
      }
    }
    if (rule === "lines_corners") {
      const corners = [0, cols - 1, (rows - 1) * cols, rows * cols - 1];
      const syms = corners.map((c) => grid[c]);
      if (syms.every((s) => s <= 12)) {
        const t = syms.find((s) => s < 12) ?? 12;
        if (syms.every((s) => s === t || s === 12)) {
          const base = t === 12 ? game.wildLine3 : game.pays3[t];
          const payout = Math.max(1, Math.round(bet * base * game.cornerBonusMult * mult));
          wins.push({ cells: corners, payout, symbol: t, usedWild: syms.includes(12) });
          corners.forEach((c) => grid[c] === 12 && wildCells.add(c));
        }
      }
    }
  } else if (rule === "lines_both_ways") {
    for (let li = 0; li < game.lines.length; li++) {
      const line = game.lines[li];
      const lr = evalLine(grid, line, game.pays3, game.payScale4, game.payScale5, game.wildLine3, bet, mult, false);
      if (lr) {
        wins.push(lr);
        if (lr.usedWild) lr.cells.forEach((c) => grid[c] === 12 && wildCells.add(c));
      }
      // Only check right-to-left if left-to-right wasn't a full 5-of-a-kind
      if (!lr || lr.cells.length < line.length) {
        const rl = evalLine(grid, line, game.pays3, game.payScale4, game.payScale5, game.wildLine3, bet, mult, true);
        if (rl) {
          wins.push(rl);
          if (rl.usedWild) rl.cells.forEach((c) => grid[c] === 12 && wildCells.add(c));
        }
      }
    }
  } else if (rule === "columns_mult") {
    const colWins = [];
    for (let c = 0; c < cols; c++) {
      const colCells = Array.from({ length: rows }, (_, r) => r * cols + c);
      const syms = colCells.map((idx) => grid[idx]);
      if (syms.some((s) => s >= 13)) continue;
      const t = syms.find((s) => s < 12) ?? 12;
      if (syms.every((s) => s === t || s === 12)) {
        colWins.push({ cells: colCells, symbol: t, usedWild: syms.includes(12) });
      }
    }
    const colMult = colWins.length;
    for (const cw of colWins) {
      const base = cw.symbol === 12 ? game.wildColPay : game.paysCol[cw.symbol];
      const payout = Math.max(1, Math.round(bet * base * colMult * mult));
      wins.push({ cells: cw.cells, payout, symbol: cw.symbol, usedWild: cw.usedWild });
      if (cw.usedWild) cw.cells.forEach((c) => grid[c] === 12 && wildCells.add(c));
    }
  } else if (rule === "cluster_cascade") {
    // Evaluate best cluster per regular symbol 0..11 (Wild 12 bridges any cluster)
    const claimed = new Set();
    for (let sym = 11; sym >= 0; sym--) {
      const visited = new Set();
      for (let i = 0; i < grid.length; i++) {
        if (grid[i] !== sym || visited.has(i) || claimed.has(i)) continue;
        const cluster = [i];
        visited.add(i);
        for (let k = 0; k < cluster.length; k++) {
          const cur = cluster[k];
          const cx = cur % cols;
          const neighbors = [
            cx > 0 ? cur - 1 : -1,
            cx < cols - 1 ? cur + 1 : -1,
            cur - cols,
            cur + cols,
          ];
          for (const nb of neighbors) {
            if (nb < 0 || nb >= grid.length || visited.has(nb)) continue;
            if (grid[nb] === sym || grid[nb] === 12) {
              visited.add(nb);
              cluster.push(nb);
            }
          }
        }
        if (cluster.length >= game.minCluster) {
          const extra = cluster.length - game.minCluster;
          const payout = Math.max(1, Math.round(bet * game.paysCluster5[sym] * (1 + extra * game.extraCellFactor) * mult));
          const usedWild = cluster.some((c) => grid[c] === 12);
          wins.push({ cells: cluster, payout, symbol: sym, usedWild });
          cluster.forEach((c) => {
            if (grid[c] === 12) wildCells.add(c);
            else claimed.add(c);
          });
        }
      }
    }
  } else if (rule === "ways_1024") {
    for (let sym = 0; sym < 12; sym++) {
      let reelsMatched = 0;
      let ways = 1;
      const matchedCells = [];
      let hasNatural = false;
      for (let c = 0; c < cols; c++) {
        const colMatches = [];
        for (let r = 0; r < rows; r++) {
          const idx = r * cols + c;
          if (grid[idx] === sym || grid[idx] === 12) {
            colMatches.push(idx);
            if (grid[idx] === sym) hasNatural = true;
          }
        }
        if (colMatches.length === 0) break;
        reelsMatched++;
        ways *= colMatches.length;
        matchedCells.push(...colMatches);
      }
      if (reelsMatched >= 3 && hasNatural) {
        const scale = reelsMatched === 3 ? 1 : reelsMatched === 4 ? game.payScale4 : game.payScale5;
        const payout = Math.max(1, Math.round(bet * game.paysWay3[sym] * scale * ways * mult));
        const usedWild = matchedCells.some((c) => grid[c] === 12);
        wins.push({ cells: matchedCells, payout, symbol: sym, usedWild });
        if (usedWild) matchedCells.forEach((c) => grid[c] === 12 && wildCells.add(c));
      }
    }
  } else if (rule === "scatter_anywhere") {
    const wildPos = [];
    for (let i = 0; i < grid.length; i++) if (grid[i] === 12) wildPos.push(i);
    // Pick best single symbol that benefits from Wilds (or score all natural 6+)
    for (let sym = 0; sym < 12; sym++) {
      const pos = [];
      for (let i = 0; i < grid.length; i++) if (grid[i] === sym) pos.push(i);
      // Wilds assist only if there are at least 4 natural symbols of this kind
      const total = pos.length >= 4 ? pos.length + wildPos.length : pos.length;
      if (total >= game.minCount) {
        const cells = pos.length >= 4 && wildPos.length ? [...pos, ...wildPos] : pos;
        const extra = total - game.minCount;
        const payout = Math.max(1, Math.round(bet * game.pays6[sym] * (1 + extra * game.extraSymbolFactor) * mult));
        const usedWild = pos.length >= 4 && wildPos.length > 0;
        wins.push({ cells, payout, symbol: sym, usedWild });
        if (usedWild) wildPos.forEach((c) => wildCells.add(c));
      }
    }
  }

  const payout = wins.reduce((s, w) => s + w.payout, 0);
  return { wins, payout, wildActivated: wildCells.size > 0 };
}

function cascadeDrop(game, grid, winCells, rng) {
  const { cols, rows } = game;
  const next = [...grid];
  for (let c = 0; c < cols; c++) {
    const survivors = [];
    for (let r = rows - 1; r >= 0; r--) {
      const idx = r * cols + c;
      if (!winCells.has(idx)) survivors.push(next[idx]);
    }
    let si = 0;
    for (let r = rows - 1; r >= 0; r--) {
      const idx = r * cols + c;
      if (si < survivors.length) next[idx] = survivors[si++];
      else next[idx] = drawCell(game, rng, false);
    }
  }
  return next;
}

function playSingleSpin(game, bet, bonus, rng) {
  let grid = drawGrid(game, rng);
  const fsMult = bonus ? game.freeSpinMult : 1;
  let totalPayout = 0;
  let wildActivated = false;

  // Features evaluated on the opening board
  let scatters = 0, chests = 0, clocks = 0;
  for (let i = 0; i < grid.length; i++) {
    if (grid[i] === 13) scatters++;
    else if (grid[i] === 14) chests++;
    else if (grid[i] === 15) clocks++;
  }

  let left = bonus ? bonus.left - 1 : 0;
  let extended = bonus ? bonus.extended : false;
  let triggeredFreeSpins = false;
  let triggeredChest = false;
  let triggeredHourglass = false;

  if (!bonus && scatters >= 3) {
    left = 5;
    triggeredFreeSpins = true;
  }
  if (bonus && !extended && clocks >= 2) {
    left += 1;
    extended = true;
    triggeredHourglass = true;
  }
  if (chests >= 3) {
    const factor = [2, 3, 5][Math.floor(rng() * 3)];
    totalPayout += bet * factor;
    triggeredChest = true;
  }

  const isCascade = game.rule === "lines_cascade" || game.rule === "cluster_cascade";
  const maxDrops = isCascade ? game.cascadeMults.length : 1;
  for (let drop = 0; drop < maxDrops; drop++) {
    const dropMult = (isCascade ? game.cascadeMults[drop] : 1) * fsMult;
    const res = scoreBoard(game, grid, bet, dropMult);
    if (res.payout === 0) break;
    totalPayout += res.payout;
    if (res.wildActivated) wildActivated = true;
    if (isCascade && drop + 1 < maxDrops) {
      const winSet = new Set();
      for (const w of res.wins) for (const c of w.cells) winSet.add(c);
      grid = cascadeDrop(game, grid, winSet, rng);
    }
  }

  return {
    payout: totalPayout,
    wildActivated,
    triggeredFreeSpins,
    triggeredChest,
    triggeredHourglass,
    bonus: left > 0 ? { left, bet, extended } : undefined,
  };
}

function simulate(game, spins = 150000, bet = 10, seed = 20261215) {
  const rng = mulberry32((seed + game.id * 7919 + bet * 101) >>> 0);
  let totalWagered = 0, totalPayout = 0, fsPayout = 0;
  let paidHits = 0, netPos = 0, wilds = 0, scatters = 0, chests = 0;
  let eligFs = 0, hrglExt = 0, maxPay = 0;

  for (let i = 0; i < spins; i++) {
    totalWagered += bet;
    const res = playSingleSpin(game, bet, undefined, rng);
    let roundPay = res.payout;
    if (res.payout > 0) paidHits++;
    if (res.wildActivated) wilds++;
    if (res.triggeredChest) chests++;
    if (res.triggeredFreeSpins) scatters++;

    let bonus = res.bonus;
    while (bonus && bonus.left > 0) {
      const wasElig = !bonus.extended;
      if (wasElig) eligFs++;
      const fs = playSingleSpin(game, bet, bonus, rng);
      roundPay += fs.payout;
      fsPayout += fs.payout;
      if (fs.triggeredHourglass) hrglExt++;
      bonus = fs.bonus;
    }

    totalPayout += roundPay;
    if (roundPay > bet) netPos++;
    if (roundPay > maxPay) maxPay = roundPay;
  }

  return {
    name: game.name,
    grid: `${game.cols}x${game.rows}`,
    rtp: (totalPayout / totalWagered) * 100,
    hit: (paidHits / spins) * 100,
    netPos: (netPos / spins) * 100,
    wild: (wilds / spins) * 100,
    scat: (scatters / spins) * 100,
    chest: (chests / spins) * 100,
    hrgl: eligFs > 0 ? (hrglExt / eligFs) * 100 : 0,
    fsPct: (fsPayout / totalWagered) * 100,
    maxX: maxPay / bet,
  };
}

console.log("Game".padEnd(18), "Grid", "  RTP%", "  Hit%", " Wild%", " Scat%", " Chst%", " Hrgl%", "   FS%", "  MaxX");
console.log("-".repeat(86));
for (const g of GAMES) {
  const r = simulate(g, 120000, 10);
  const ok =
    r.rtp >= 94 && r.rtp <= 97 &&
    r.hit >= 25 && r.hit <= 40 &&
    r.wild >= 5 && r.wild <= 12 &&
    r.scat >= 0.75 && r.scat <= 1.25 &&
    r.chest >= 2 && r.chest <= 4 &&
    r.hrgl >= 15 && r.hrgl <= 25;
  console.log(
    r.name.padEnd(18),
    r.grid.padEnd(4),
    r.rtp.toFixed(2).padStart(6),
    r.hit.toFixed(2).padStart(6),
    r.wild.toFixed(2).padStart(6),
    r.scat.toFixed(2).padStart(6),
    r.chest.toFixed(2).padStart(6),
    r.hrgl.toFixed(2).padStart(6),
    r.fsPct.toFixed(2).padStart(6),
    (r.maxX.toFixed(1) + "x").padStart(7),
    ok ? "PASS" : "TUNE"
  );
}

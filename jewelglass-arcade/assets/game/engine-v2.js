"use strict";
// Unified 14-game math engine, per-game visual effects, and per-game Web Audio synthesizer
// for Jewelglass Arcade. Loaded before game.js; also importable in Node for deterministic QA.
(function (root) {
  function rowsToCells(rowsArr, cols) {
    return rowsArr.map((r, c) => r * cols + c);
  }

  const LINES_3x3_8 = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [6, 4, 2],
  ];

  const LINES_4x4_14 = [
    [0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15],
    [0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15],
    [0, 5, 10, 15], [12, 9, 6, 3],
    [1, 6, 11], [4, 9, 14], [8, 5, 2], [13, 10, 7],
  ];

  const LINES_3x5_9 = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], [9, 10, 11], [12, 13, 14],
    [0, 4, 8], [6, 4, 2], [6, 10, 14], [12, 10, 8],
  ];

  const LINES_5x3_10 = [
    [1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2],
    [0, 1, 2, 1, 0], [2, 1, 0, 1, 2],
    [0, 0, 1, 2, 2], [2, 2, 1, 0, 0],
    [1, 0, 0, 0, 1], [1, 2, 2, 2, 1],
    [0, 1, 1, 1, 0],
  ].map((r) => rowsToCells(r, 5));

  const LINES_5x4_20 = [
    [0, 0, 0, 0, 0], [1, 1, 1, 1, 1], [2, 2, 2, 2, 2], [3, 3, 3, 3, 3],
    [0, 1, 2, 1, 0], [3, 2, 1, 2, 3], [1, 2, 3, 2, 1], [2, 1, 0, 1, 2],
    [0, 0, 1, 2, 3], [3, 3, 2, 1, 0], [0, 1, 1, 1, 0], [3, 2, 2, 2, 3],
    [1, 0, 0, 0, 1], [2, 3, 3, 3, 2], [1, 2, 2, 2, 1], [2, 1, 1, 1, 2],
    [0, 1, 0, 1, 0], [3, 2, 3, 2, 3], [1, 0, 1, 2, 1], [2, 3, 2, 1, 2],
  ].map((r) => rowsToCells(r, 5));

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
  ].map((r) => rowsToCells(r, 5));

  const EMBER_LINES = [
    [0, 1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13, 14], [15, 16, 17, 18, 19], [20, 21, 22, 23, 24],
    [0, 6, 12, 18, 24], [20, 16, 12, 8, 4],
    [1, 7, 13, 19], [5, 11, 17, 23], [15, 11, 7, 3], [21, 17, 13, 9],
    [2, 7, 12, 17, 22],
    [0, 6, 12, 8, 4], [20, 16, 12, 18, 24], [0, 6, 12, 16, 20], [4, 8, 12, 18, 24],
  ];

  // Fixed independent per-cell feature probabilities calibrated by board size
  // to hit Scatter 0.75-1.25%, Chest 2-4%, Hourglass 15-25% of eligible free spins.
  const FEAT_BY_CELLS = {
    9:  { scatter: 0.0550, chest: 0.0830, hourglass: 0.0950 },
    12: { scatter: 0.0400, chest: 0.0600, hourglass: 0.0705 },
    15: { scatter: 0.0312, chest: 0.0472, hourglass: 0.0558 },
    16: { scatter: 0.0294, chest: 0.0442, hourglass: 0.0522 },
    20: { scatter: 0.0235, chest: 0.0350, hourglass: 0.0417 },
    25: { scatter: 0.0186, chest: 0.0277, hourglass: 0.0332 },
  };

  const GAMES = [
    {
      id: 0,
      name: "Prism Stacks",
      cols: 3,
      rows: 3,
      rule: "lines_cascade",
      lines: LINES_3x3_8,
      wildProb: 0.036,
      weights: [32, 25, 17, 9, 2.2, 1.3, 2.5, 2.8, 2.8, 2.2, 1.7, 1.5],
      pays3: [1.56, 1.99, 2.70, 3.91, 10.75, 19.1, 7.65, 5.55, 4.17, 3.47, 3.04, 2.70],
      payScale4: 2.6,
      payScale5: 7.5,
      wildLine3: 15.6,
      cascadeMults: [1, 1.5, 2, 3],
      freeSpinMult: 1.5,
      names: [
        "Cherries", "Lemon", "Plum", "Watermelon", "Seven", "Diamond", "Crown", "Bell",
        "Ace (A)", "King (K)", "Queen (Q)", "Jack (J)", "Sun Wild", "Prism Scatter", "Gem Chest", "Hourglass"
      ],
      tagline: "3x3 classic gem reels with 8 paylines and cascades",
      instructions: "Match 3 identical symbols across any row, column or diagonal on a classic 3x3 board (8 paylines). Winning symbols cascade out and refill up to 4 times per spin with 1x, 1.5x, 2x and 3x multipliers.",
      theme: { glow: "#ffcf48", accent: "#4beaff", spark: "#ff8cf0", particle: "shard" },
      audio: { wave: "triangle", scale: [261.63, 293.66, 329.63, 369.99, 392.0, 440.0, 493.88, 523.25] },
    },
    {
      id: 1,
      name: "Copper Columns",
      cols: 4,
      rows: 3,
      rule: "columns_mult",
      wildProb: 0.046,
      weights: [38, 27, 15, 7, 3.8, 2.6, 2.0, 1.5, 1.1, 0.9, 0.6, 0.5],
      paysCol: [2.03, 2.59, 3.57, 4.92, 6.77, 9.10, 11.8, 15.5, 20.4, 27.1, 35.7, 49.2],
      wildColPay: 51.3,
      freeSpinMult: 1.5,
      names: [
        "Copper J", "Copper Q", "Copper K", "Copper A",
        "Brass Cog", "Copper Ingots", "Vault Key", "Mint Coin",
        "Pocket Compass", "Brass Bell", "Red Seven", "Sapphire Seal",
        "Sun Gear Wild", "Hex Gem Scatter", "Vault Chest", "Pocket Watch"
      ],
      tagline: "4x3 stacked copper columns with multi-column multipliers",
      instructions: "Match all 3 symbols vertically in any of the 4 columns on a 4x3 vault board. When 2 or more columns match on the same spin, every matching column payout multiplies by the total number of matching columns.",
      theme: { glow: "#f6a54c", accent: "#39c4ff", spark: "#ffe09a", particle: "spark" },
      audio: { wave: "triangle", scale: [293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33] },
    },
    {
      id: 2,
      name: "Ember Crossing",
      cols: 4,
      rows: 4,
      rule: "cross_lines",
      lines: LINES_4x4_14,
      wildProb: 0.020,
      weights: [23, 20, 15, 11, 7.5, 6.0, 4.8, 3.8, 3.0, 2.4, 2.0, 1.5],
      pays3: [1.32, 1.63, 2.10, 2.75, 3.63, 4.75, 6.12, 7.88, 10.25, 13.5, 17.75, 24.3],
      payScale4: 3.0,
      payScale5: 8.0,
      wildLine3: 19.8,
      freeSpinMult: 1.5,
      names: [
        "Ember J", "Ember Q", "Ember K", "Ember A",
        "Flame Lantern", "Royal Chalice", "Ember Garnet", "Lion Signet",
        "Phoenix Feather", "Blazing Scepter", "Sunfire Crown", "Volcanic Ruby",
        "Solar Flare Wild", "Ruby Scatter", "Blaze Chest", "Fire Hourglass"
      ],
      tagline: "4x4 forge grid with 14 rows, columns and diagonals",
      instructions: "Match 3 or 4 symbols along 14 crossing lines on a 4x4 forge board: 4 rows, 4 columns, 2 main diagonals and 4 offset diagonals.",
      theme: { glow: "#ff6b2b", accent: "#ffd452", spark: "#ff9b42", particle: "ember" },
      audio: { wave: "sawtooth", scale: [220.0, 233.08, 277.18, 293.66, 329.63, 349.23, 392.0, 440.0] },
    },
    {
      id: 3,
      name: "Fourfold Garden",
      cols: 5,
      rows: 4,
      rule: "lines_corners",
      lines: LINES_5x4_20,
      wildProb: 0.018,
      weights: [19, 17, 14.5, 12, 9, 7, 6, 4.8, 3.8, 3.0, 2.3, 1.6],
      pays3: [0.95, 1.13, 1.38, 1.76, 2.28, 2.98, 3.86, 4.94, 6.35, 8.26, 10.90, 15.30],
      payScale4: 2.6,
      payScale5: 7.5,
      wildLine3: 13.0,
      cornerBonusMult: 12,
      freeSpinMult: 1.5,
      names: [
        "Leaf J", "Leaf Q", "Leaf K", "Leaf A",
        "Golden Acorn", "Dewdrop Bud", "Garden Lily", "Sprout Pot",
        "Honeybee Brooch", "Sunburst Daisy", "Watering Can", "Gold Sunflower",
        "Clover Wild", "Emerald Scatter", "Blossom Basket", "Vine Clock"
      ],
      tagline: "5x4 conservatory with 20 paylines and 4-Corner Bloom",
      instructions: "Match 3, 4 or 5 symbols left-to-right on 20 fixed paylines across a 5x4 board. Matching all four outer corners awards a 12x Fourfold Corner Bloom bonus.",
      theme: { glow: "#5be67b", accent: "#ffe46b", spark: "#a9ff9c", particle: "petal" },
      audio: { wave: "sine", scale: [392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 739.99, 783.99] },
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
      paysCluster5: [1.22, 1.50, 1.85, 2.36, 3.04, 3.86, 5.00, 6.42, 8.30, 10.9, 14.4, 19.8],
      extraCellFactor: 0.45,
      cascadeMults: [1, 1.5, 2, 3],
      freeSpinMult: 1.5,
      names: [
        "Bramble J", "Bramble Q", "Bramble K", "Bramble A",
        "Wild Blackberry", "Orchard Pear", "Velvet Fig", "Twilight Plum",
        "Starfruit Gem", "Thorned Rose", "Crystal Berry", "Amethyst Lotus",
        "Briar Star Wild", "Amethyst Scatter", "Bramble Chest", "Thorn Hourglass"
      ],
      tagline: "5x5 cascading cluster pays in a twilight orchard",
      instructions: "Connect 4 or more identical symbols horizontally or vertically on a 5x5 board to score a cluster. Winning clusters cascade out and refill up to 4 drops with rising multipliers up to 3x.",
      theme: { glow: "#d26bff", accent: "#ff72c6", spark: "#f3b0ff", particle: "spore" },
      audio: { wave: "sine", scale: [329.63, 369.99, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25] },
    },
    {
      id: 5,
      name: "Aerie Trail",
      cols: 5,
      rows: 3,
      rule: "ways_1024",
      wildProb: 0.015,
      weights: [18, 16, 14, 12, 9.5, 7.5, 6.0, 4.8, 4.0, 3.2, 2.8, 2.2],
      paysWay3: [0.55, 0.655, 0.835, 1.04, 1.34, 1.69, 2.13, 2.73, 3.52, 4.61, 6.05, 8.53],
      payScale4: 2.6,
      payScale5: 6.5,
      freeSpinMult: 1.4,
      names: [
        "Sky J", "Sky Q", "Sky K", "Sky A",
        "Falcon Feather", "Cloud Shell", "Alpine Peak", "Wind Compass",
        "Silver Falcon", "Snow Owl", "Winged Shield", "Skyward Crown",
        "Winged Star Wild", "Sky Crystal", "Winged Chest", "Sky Watch"
      ],
      tagline: "5x3 alpine reels with 243 ways to win",
      instructions: "Match any symbol on 3, 4 or 5 consecutive reels starting from the left on a 5x3 board (243 ways). Multiple matches on the same reel multiply the number of winning ways.",
      theme: { glow: "#63c8ff", accent: "#fff0b0", spark: "#c7eeff", particle: "feather" },
      audio: { wave: "triangle", scale: [349.23, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 698.46] },
    },
    {
      id: 6,
      name: "Dynamo Hall",
      cols: 4,
      rows: 4,
      rule: "scatter_anywhere",
      minCount: 5,
      wildProb: 0.010,
      weights: [20, 17, 14.5, 12, 9, 7, 5.8, 4.6, 3.6, 2.8, 2.1, 1.6],
      pays6: [1.45, 1.77, 2.19, 2.79, 3.59, 4.59, 5.88, 7.49, 9.63, 12.6, 16.55, 22.95],
      extraSymbolFactor: 0.45,
      freeSpinMult: 1.5,
      names: [
        "Dynamo J", "Dynamo Q", "Dynamo K", "Dynamo A",
        "Copper Spool", "Filament Bulb", "Brass Fuse", "Cobalt Magnet",
        "Tesla Coil", "Turbine Rotor", "Plasma Orb", "Master Dynamo",
        "Turbine Wild", "Arc Battery", "Coil Chest", "Volt Gauge"
      ],
      tagline: "4x4 pay-anywhere generator with 5+ symbol charges",
      instructions: "Land 5 or more of the same symbol anywhere on the 4x4 board to pay. Each additional matching symbol boosts the payout. Turbine Wilds join any group of 3 or more matching symbols.",
      theme: { glow: "#35b6ff", accent: "#ffe159", spark: "#8ff0ff", particle: "arc" },
      audio: { wave: "square", scale: [220.0, 246.94, 261.63, 293.66, 329.63, 349.23, 392.0, 440.0] },
    },
    {
      id: 7,
      name: "Storm Loom",
      cols: 3,
      rows: 5,
      rule: "lines_both_ways",
      lines: LINES_3x5_9,
      wildProb: 0.026,
      weights: [26, 22, 16, 11, 6.5, 5.0, 4.0, 3.0, 2.3, 1.8, 1.4, 1.0],
      pays3: [2.04, 2.48, 3.19, 4.16, 5.49, 7.18, 9.22, 11.9, 15.6, 20.4, 26.5, 37.2],
      payScale4: 2.6,
      payScale5: 7.0,
      wildLine3: 31.5,
      freeSpinMult: 1.5,
      names: [
        "Storm J", "Storm Q", "Storm K", "Storm A",
        "Raindrop Gem", "Gale Leaf", "Hail Crystal", "Thunder Cloud",
        "Bolt Spindle", "Tempest Loom", "Bolt Medallion", "Storm Orchid",
        "Tempest Wild", "Bolt Crystal", "Storm Chest", "Tempest Clock"
      ],
      tagline: "3x5 tall storm loom with 9 row and diagonal lines",
      instructions: "Match 3 identical symbols across any of the 5 rows or 4 storm diagonals on a tall 3x5 loom board.",
      theme: { glow: "#6ea4ff", accent: "#ffe866", spark: "#c5d9ff", particle: "bolt" },
      audio: { wave: "sawtooth", scale: [246.94, 277.18, 293.66, 329.63, 369.99, 392.0, 440.0, 493.88] },
    },
    {
      id: 8,
      name: "Moonwood Patrol",
      cols: 5,
      rows: 5,
      rule: "lines_pack_wild",
      lines: LINES_5x5_25,
      wildProb: 0.014,
      weights: [17, 15.5, 13.5, 11.5, 9.5, 7.8, 6.5, 5.2, 4.3, 3.6, 3.0, 2.6],
      pays3: [0.94, 1.11, 1.35, 1.69, 2.20, 2.84, 3.64, 4.65, 5.99, 7.86, 10.38, 14.44],
      payScale4: 2.6,
      payScale5: 7.5,
      wildLine3: 14.4,
      freeSpinMult: 1.5,
      names: [
        "Moon J", "Moon Q", "Moon K", "Moon A",
        "Silver Paw", "Frost Pine", "Owl Feather", "Moon Lantern",
        "Night Raven", "Moon Amulet", "Silver Stag", "Alpha Wolf",
        "Wolf Sun Wild", "Crescent Scatter", "Moon Chest", "Lunar Clock"
      ],
      tagline: "5x5 moonlit forest with 25 paylines and Wolf Pack Wilds",
      instructions: "Match 3, 4 or 5 identical symbols left-to-right across 25 fixed paylines on a 5x5 board. Wolf Sun Wilds substitute for any regular symbol and pay their own high-value lines.",
      theme: { glow: "#9ec5ff", accent: "#ffd97d", spark: "#e4efff", particle: "stardust" },
      audio: { wave: "sine", scale: [293.66, 329.63, 349.23, 392.0, 440.0, 466.16, 523.25, 587.33] },
    },
    {
      id: 9,
      name: "Sunstone Sands",
      cols: 5,
      rows: 3,
      rule: "lines_both_ways",
      lines: LINES_5x3_10,
      wildProb: 0.017,
      weights: [19, 17, 14.5, 12, 9, 7, 6, 4.8, 3.8, 3.0, 2.3, 1.6],
      pays3: [1.22, 1.46, 1.82, 2.33, 3.04, 3.95, 5.06, 6.48, 8.50, 11.1, 14.6, 20.2],
      payScale4: 2.6,
      payScale5: 7.0,
      wildLine3: 16.2,
      freeSpinMult: 1.5,
      names: [
        "Temple J", "Temple Q", "Temple K", "Temple A",
        "Clay Urn", "River Lotus", "Golden Ankh", "Pyramid Medallion",
        "Desert Eye", "Jade Scarab", "Crook and Fan", "Golden Pharaoh",
        "Winged Sun Wild", "Oasis Scatter", "Tomb Chest", "Sand Timer"
      ],
      tagline: "5x3 desert temple with 10 lines that pay both ways",
      instructions: "Match 3, 4 or 5 identical symbols across 10 fixed paylines on a 5x3 temple board. Lines pay from left to right and from right to left.",
      theme: { glow: "#ffb938", accent: "#2fd8cf", spark: "#ffe39a", particle: "spark" },
      audio: { wave: "triangle", scale: [293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 523.25, 587.33] },
    },
    {
      id: 10,
      name: "Cloverlight Glen",
      cols: 5,
      rows: 4,
      rule: "cluster_cascade",
      minCluster: 4,
      wildProb: 0.016,
      weights: [22, 19, 16, 12, 8.5, 6.5, 5, 4, 3.2, 2.5, 1.9, 1.4],
      paysCluster5: [1.20, 1.48, 1.82, 2.32, 3.00, 3.80, 4.90, 6.30, 8.15, 10.7, 14.1, 19.4],
      extraCellFactor: 0.45,
      cascadeMults: [1, 1.5, 2, 3],
      freeSpinMult: 1.5,
      names: [
        "Clover J", "Clover Q", "Clover K", "Clover A", "Silver Horseshoe", "Toadstool", "Ladybird", "Clover Coin",
        "Golden Harp", "Green Top Hat", "Rainbow", "Emerald Crown", "Golden Clover Wild", "Dewdrop Scatter", "Glen Chest", "Glen Timer"
      ],
      tagline: "5x4 woodland clusters that cascade",
      instructions: "Connect 4 or more identical symbols horizontally or vertically on a 5x4 board to score a cluster. Winning clusters cascade out and refill up to 4 drops with rising multipliers up to 3x.",
      theme: { glow: "#6fe05a", accent: "#ffe27a", spark: "#d4ff9c", particle: "petal" },
      audio: { wave: "triangle", scale: [392.0, 440.0, 493.88, 587.33, 659.25, 698.46, 783.99, 880.0] },
    },
    {
      id: 11,
      name: "Emberleaf Temple",
      cols: 5,
      rows: 4,
      rule: "ways_1024",
      wildProb: 0.0085,
      weights: [12, 11.5, 11, 10.5, 9.5, 9, 8, 7.5, 6.5, 5.5, 5, 4],
      paysWay3: [0.31, 0.36, 0.45, 0.54, 0.68, 0.82, 1.02, 1.28, 1.68, 2.20, 2.98, 4.40],
      payScale4: 2.4,
      payScale5: 6.0,
      freeSpinMult: 1.4,
      names: [
        "Ember J", "Ember Q", "Ember K", "Ember A", "Carved Drum", "Flame Flower", "Jade Frog", "Feather Fan",
        "Stone Guardian", "Jaguar", "Fire Bowl", "Golden Idol", "Living Flame Wild", "Fire Opal Scatter", "Stone Chest", "Ember Timer"
      ],
      tagline: "5x4 jungle temple with 1,024 ways to win",
      instructions: "Match any symbol on 3, 4 or 5 consecutive reels starting from the left on a 5x4 board (1,024 ways). Multiple matches on the same reel multiply the number of winning ways.",
      theme: { glow: "#ff8a2b", accent: "#5fe08a", spark: "#ffd27a", particle: "ember" },
      audio: { wave: "triangle", scale: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33] },
    },
    {
      id: 12,
      name: "Honeypot Row",
      cols: 5,
      rows: 3,
      rule: "columns_mult",
      wildProb: 0.044,
      weights: [31, 25, 16, 9, 5.0, 3.8, 3.0, 2.2, 1.8, 1.4, 1.0, 0.8],
      paysCol: [1.90, 2.32, 3.02, 3.98, 5.38, 7.10, 9.26, 12.1, 15.9, 21.0, 28.0, 38.7],
      wildColPay: 40.5,
      freeSpinMult: 1.5,
      names: [
        "Honey J", "Honey Q", "Honey K", "Honey A", "Honeycomb", "Meadow Flower", "Honey Dipper", "Busy Bee",
        "Clay Honeypot", "Blue Honeypot", "Golden Honeypot", "Queen Bee", "Sun Honey Wild", "Amber Scatter", "Keeper's Chest", "Honey Timer"
      ],
      tagline: "5x3 honey pots with multiplying columns",
      instructions: "Match all 3 symbols vertically in any of the 5 columns on a 5x3 board. When 2 or more columns match on the same spin, every matching column payout multiplies by the total number of matching columns.",
      theme: { glow: "#ffbe3a", accent: "#c78bff", spark: "#ffe9a0", particle: "spark" },
      audio: { wave: "sine", scale: [349.23, 392.0, 440.0, 523.25, 587.33, 659.25, 698.46, 783.99] },
    },
    {
      id: 13,
      name: "Starlit Grimoire",
      cols: 5,
      rows: 4,
      rule: "scatter_anywhere",
      minCount: 6,
      wildProb: 0.0095,
      weights: [19, 17, 14.5, 12, 9, 7, 6, 4.8, 3.8, 3.0, 2.3, 1.6],
      pays6: [1.68, 2.00, 2.48, 3.12, 4.00, 5.12, 6.55, 8.32, 10.7, 14.0, 18.4, 25.6],
      extraSymbolFactor: 0.45,
      freeSpinMult: 1.5,
      names: [
        "Rune J", "Rune Q", "Rune K", "Rune A", "Study Candle", "Star Potion", "Quill and Ink", "Crystal Ball",
        "Moon Key", "Wizard Hat", "Star Wand", "The Grimoire", "Comet Star Wild", "Amethyst Scatter", "Spell Chest", "Star Timer"
      ],
      tagline: "5x4 spell board that pays anywhere",
      instructions: "Land 6 or more of the same symbol anywhere on the 5x4 board to pay. Each additional matching symbol boosts the payout. Comet Star Wilds join any group of 3 or more matching symbols.",
      theme: { glow: "#b27bff", accent: "#ffe08a", spark: "#ead2ff", particle: "stardust" },
      audio: { wave: "sine", scale: [329.63, 369.99, 392.0, 493.88, 523.25, 587.33, 659.25, 739.99] },
    },
  ];

  function drawCell(game, rng, allowFeatures) {
    const feat = FEAT_BY_CELLS[game.cols * game.rows];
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
    } else if (r < game.wildProb * 0.6) {
      return 12;
    }
    let w = rng() * 100;
    for (let i = 0; i < 12; i++) {
      w -= game.weights[i];
      if (w < 0) return i;
    }
    return 11;
  }

  function drawGrid(gameIndex, rng = Math.random) {
    const game = GAMES[gameIndex];
    const n = game.cols * game.rows;
    const grid = new Array(n);
    for (let i = 0; i < n; i++) grid[i] = drawCell(game, rng, true);
    return grid;
  }

  function evalLine(game, grid, lineCells, lineName, bet, mult, reverse) {
    const seq = reverse ? [...lineCells].reverse() : lineCells;
    let target = -1;
    let count = 0;
    for (let i = 0; i < seq.length; i++) {
      const s = grid[seq[i]];
      if (s >= 13) break;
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
    const cells = seq.slice(0, count);
    const scale = count === 3 ? 1 : count === 4 ? game.payScale4 : game.payScale5;
    const basePay = target === -1 ? game.wildLine3 : game.pays3[target];
    const payout = Math.max(1, Math.round(bet * basePay * scale * mult));
    const usedWild = cells.some((c) => grid[c] === 12);
    return {
      name: lineName,
      cells,
      multiplier: mult,
      payout,
      symbol: target === -1 ? 12 : target,
      trace: true,
      usedWild,
    };
  }

  function scoreBoard(game, grid, bet, mult) {
    const wins = [];
    const wildMap = new Map();
    const { cols, rows, rule } = game;

    if (rule === "lines_cascade" || rule === "cross_lines" || rule === "lines_corners" || rule === "lines_pack_wild") {
      for (let li = 0; li < game.lines.length; li++) {
        const res = evalLine(game, grid, game.lines[li], `Line ${li + 1}`, bet, mult, false);
        if (res) {
          wins.push(res);
          if (res.usedWild) res.cells.forEach((c) => grid[c] === 12 && wildMap.set(c, res.symbol));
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
            const usedWild = syms.includes(12);
            wins.push({ name: "Four Corners", cells: corners, multiplier: mult, payout, symbol: t, trace: false, usedWild });
            if (usedWild) corners.forEach((c) => grid[c] === 12 && wildMap.set(c, t));
          }
        }
      }
    } else if (rule === "lines_both_ways") {
      for (let li = 0; li < game.lines.length; li++) {
        const line = game.lines[li];
        const lr = evalLine(game, grid, line, `Line ${li + 1} L-R`, bet, mult, false);
        if (lr) {
          wins.push(lr);
          if (lr.usedWild) lr.cells.forEach((c) => grid[c] === 12 && wildMap.set(c, lr.symbol));
        }
        if (!lr || lr.cells.length < line.length) {
          const rl = evalLine(game, grid, line, `Line ${li + 1} R-L`, bet, mult, true);
          if (rl) {
            wins.push(rl);
            if (rl.usedWild) rl.cells.forEach((c) => grid[c] === 12 && wildMap.set(c, rl.symbol));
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
          colWins.push({ col: c + 1, cells: colCells, symbol: t, usedWild: syms.includes(12) });
        }
      }
      const colMult = colWins.length;
      for (const cw of colWins) {
        const base = cw.symbol === 12 ? game.wildColPay : game.paysCol[cw.symbol];
        const payout = Math.max(1, Math.round(bet * base * colMult * mult));
        wins.push({ name: `Column ${cw.col}`, cells: cw.cells, multiplier: colMult * mult, payout, symbol: cw.symbol, trace: true, usedWild: cw.usedWild });
        if (cw.usedWild) cw.cells.forEach((c) => grid[c] === 12 && wildMap.set(c, cw.symbol));
      }
    } else if (rule === "cluster_cascade") {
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
            const neighbors = [cx > 0 ? cur - 1 : -1, cx < cols - 1 ? cur + 1 : -1, cur - cols, cur + cols];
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
            wins.push({ name: `${game.names[sym]} cluster (${cluster.length})`, cells: cluster, multiplier: mult, payout, symbol: sym, trace: false, usedWild });
            cluster.forEach((c) => {
              if (grid[c] === 12) wildMap.set(c, sym);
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
          wins.push({ name: `${game.names[sym]} ${ways}w`, cells: matchedCells, multiplier: mult, payout, symbol: sym, trace: false, usedWild });
          if (usedWild) matchedCells.forEach((c) => grid[c] === 12 && wildMap.set(c, sym));
        }
      }
    } else if (rule === "scatter_anywhere") {
      const wildPos = [];
      const minNat = Math.max(3, game.minCount - 2);
      for (let i = 0; i < grid.length; i++) if (grid[i] === 12) wildPos.push(i);
      for (let sym = 0; sym < 12; sym++) {
        const pos = [];
        for (let i = 0; i < grid.length; i++) if (grid[i] === sym) pos.push(i);
        const total = pos.length >= minNat ? pos.length + wildPos.length : pos.length;
        if (total >= game.minCount) {
          const cells = pos.length >= minNat && wildPos.length ? [...pos, ...wildPos] : pos;
          const extra = total - game.minCount;
          const payout = Math.max(1, Math.round(bet * game.pays6[sym] * (1 + extra * game.extraSymbolFactor) * mult));
          const usedWild = pos.length >= minNat && wildPos.length > 0;
          wins.push({ name: `${game.names[sym]} x${total}`, cells, multiplier: mult, payout, symbol: sym, trace: false, usedWild });
          if (usedWild) wildPos.forEach((c) => wildMap.set(c, sym));
        }
      }
    }

    return { wins, payout: wins.reduce((s, w) => s + w.payout, 0), wildMap };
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

  function scoreSpin(gameIndex, openingGrid, bet, bonus, rng = Math.random) {
    const game = GAMES[gameIndex];
    const fsMult = bonus ? game.freeSpinMult : 1;
    let grid = [...openingGrid];
    const allWins = [];
    const effects = new Map();
    const messages = [];
    const drops = [];
    let wildActivated = false;

    const posOf = (id) => openingGrid.flatMap((s, i) => (s === id ? [i] : []));
    const scatters = posOf(13);
    const chests = posOf(14);
    const clocks = posOf(15);

    let left = bonus ? bonus.left - 1 : 0;
    let extended = bonus?.extended === true;
    let triggeredFreeSpins = false;
    let triggeredChest = false;
    let triggeredHourglass = false;

    if (!bonus && scatters.length >= 3) {
      left = 5;
      triggeredFreeSpins = true;
      messages.push(`${game.names[13]} +5 Free Spins`);
      scatters.forEach((c) => effects.set(c, 13));
    }
    if (bonus && !extended && clocks.length >= 2) {
      left += 1;
      extended = true;
      triggeredHourglass = true;
      messages.push(`${game.names[15]} +1 spin`);
      clocks.forEach((c) => effects.set(c, 15));
    }
    if (chests.length >= 3) {
      const factor = [2, 3, 5][Math.floor(rng() * 3)];
      const chestPay = bet * factor;
      triggeredChest = true;
      allWins.push({ name: game.names[14], cells: chests, trace: false, multiplier: factor, payout: chestPay });
      messages.push(`${game.names[14]} +${chestPay.toLocaleString("en-US")}`);
      chests.forEach((c) => effects.set(c, 14));
    }

    const isCascade = game.rule === "lines_cascade" || game.rule === "cluster_cascade";
    const maxDrops = isCascade ? game.cascadeMults.length : 1;

    for (let drop = 0; drop < maxDrops; drop++) {
      const dropMult = (isCascade ? game.cascadeMults[drop] : 1) * fsMult;
      const res = scoreBoard(game, grid, bet, dropMult);
      if (drop === 0 || res.payout > 0) {
        drops.push({
          grid: [...grid],
          wins: res.wins,
          wildMap: res.wildMap,
          mult: dropMult,
          payout: res.payout,
        });
      }
      if (res.payout === 0) break;
      for (const w of res.wins) allWins.push(w);
      if (res.wildMap.size > 0) {
        wildActivated = true;
        if (drop === 0) {
          for (const [cell, targetSym] of res.wildMap.entries()) effects.set(cell, targetSym);
        }
      }
      if (isCascade && drop + 1 < maxDrops) {
        const winSet = new Set();
        for (const w of res.wins) for (const c of w.cells) winSet.add(c);
        grid = cascadeDrop(game, grid, winSet, rng);
      }
    }

    if (wildActivated) messages.unshift(game.names[12]);
    if (isCascade && drops.length > 1) messages.push(`${drops.length}x Cascade`);
    if (bonus && !left) messages.push("Free spins complete");

    const finalDrop = drops[drops.length - 1] || { grid: openingGrid, wins: [] };
    for (const w of finalDrop.wins) {
      for (const c of w.cells) {
        if (!effects.has(c)) effects.set(c, 16);
      }
    }
    const rawPayout = allWins.reduce((s, w) => s + w.payout, 0);
    // Genuine random win multiplier (2x, 3x, 4x, 5x) with fixed probability rules & RTP normalization
    // Distribution: 2x (6.4%), 3x (3.2%), 4x (1.6%), 5x (0.8%), 1x (88.0%) -> E[M] = 1.208
    let winMultiplier = 1;
    let payout = 0;
    if (rawPayout > 0) {
      const mr = rng();
      if (mr < 0.008) winMultiplier = 5;
      else if (mr < 0.024) winMultiplier = 4;
      else if (mr < 0.056) winMultiplier = 3;
      else if (mr < 0.120) winMultiplier = 2;
      const normalizedBase = Math.max(1, Math.round(rawPayout / 1.208));
      payout = normalizedBase * winMultiplier;
      if (winMultiplier >= 2) {
        messages.unshift(`${winMultiplier}x Multiplier`);
      }
    }
    return {
      wins: allWins,
      displayWins: finalDrop.wins.length ? finalDrop.wins : allWins,
      finalGrid: finalDrop.grid,
      drops,
      effects,
      messages,
      payout,
      winMultiplier,
      isBigWin: payout >= bet * 10 || winMultiplier >= 4,
      wildActivated,
      triggeredFreeSpins,
      triggeredChest,
      triggeredHourglass,
      bonus: left > 0 ? { left, bet, extended } : undefined,
    };
  }

  function simulatePaidSpin(gameIndex, bet, bonus, rng) {
    const grid = drawGrid(gameIndex, rng);
    return scoreSpin(gameIndex, grid, bet, bonus, rng);
  }

  // Per-game visual effects renderer (Canvas 2D)
  function drawIdleSheen(ctx, gameIndex, timeMs, R, cols, rows, grid, reduced) {
    if (reduced) return;
    const game = GAMES[gameIndex];
    const cw = R.w / cols;
    const ch = R.h / rows;
    const phase = (timeMs / 2400) % 1;
    ctx.save();
    ctx.fillStyle = game.theme.glow;
    const rad = Math.min(cw, ch) * 0.36;
    for (let i = 0; i < grid.length; i++) {
      const sym = grid[i];
      if (sym < 8) continue; // Subtle idle sheen on premiums & feature icons only
      const x = R.x + (i % cols) * cw;
      const y = R.y + Math.floor(i / cols) * ch;
      const local = (phase + (i % cols) * 0.13 + Math.floor(i / cols) * 0.19) % 1;
      const pulse = Math.sin(local * Math.PI);
      if (pulse < 0.35) continue;
      ctx.globalAlpha = (pulse - 0.35) * 0.16;
      ctx.beginPath();
      ctx.arc(x + cw * 0.5, y + ch * 0.5, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSelectedOutline(ctx, gameIndex, cellIdx, R, cols, rows) {
    if (cellIdx === null || cellIdx === undefined || cellIdx < 0) return;
    const game = GAMES[gameIndex];
    const cw = R.w / cols;
    const ch = R.h / rows;
    const x = R.x + (cellIdx % cols) * cw;
    const y = R.y + Math.floor(cellIdx / cols) * ch;
    ctx.save();
    ctx.strokeStyle = game.theme.accent;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 3]);
    ctx.strokeRect(x + 2, y + 2, cw - 4, ch - 4);
    ctx.restore();
  }

  function drawCellEffect(ctx, gameIndex, target, time, left, top, width, height, images, reduced) {
    const game = GAMES[gameIndex];
    const pulse = reduced ? 0.8 : Math.sin(Math.min(1, time) * Math.PI);
    const featureColors = { 13: game.theme.accent, 14: "#ffd147", 15: "#32f0b8" };
    const color = featureColors[target] || game.theme.glow;
    const cx = left + width / 2;
    const cy = top + height / 2;

    ctx.save();
    ctx.translate(cx, cy);
    // Animated glowing border (fast dual-stroke, no shadowBlur lag)
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.36;
    ctx.lineWidth = 6 + (reduced ? 0 : 2 * pulse);
    ctx.strokeRect(2.5 - width / 2, 2.5 - height / 2, width - 5, height - 5);
    ctx.globalAlpha = 1;
    ctx.lineWidth = 2 + (reduced ? 0.5 : 1.8 * pulse);
    ctx.strokeRect(2.5 - width / 2, 2.5 - height / 2, width - 5, height - 5);

    // Wild transformation morph halo
    if (target < 12 && pulse > 0 && images[target]?.naturalWidth) {
      const size = Math.min(width, height) * (0.82 + 0.08 * pulse);
      ctx.globalAlpha = Math.min(1, pulse * 1.1);
      ctx.drawImage(images[target], -size / 2, -size / 2, size, size);
      if (!reduced) {
        ctx.beginPath();
        ctx.arc(0, 0, Math.min(width, height) * (0.18 + 0.36 * time), 0, Math.PI * 2);
        ctx.strokeStyle = game.theme.spark;
        ctx.lineWidth = 2 * pulse;
        ctx.stroke();
      }
    }

    // Per-game themed particle burst
    if (!reduced && pulse > 0.02) {
      ctx.fillStyle = target >= 13 ? color : game.theme.spark;
      ctx.globalAlpha = pulse * 0.92;
      const pType = game.theme.particle;
      const count = 12;
      for (let i = 0; i < count; i++) {
        const angle = (i * Math.PI * 2) / count + time * (pType === "bolt" ? 2.1 : 1.1);
        const dist = Math.min(width, height) * (0.18 + 0.36 * time);
        const px = Math.cos(angle) * dist;
        const py = Math.sin(angle) * dist;
        const r = (2.1 + (i % 2) * 0.9) * pulse;
        ctx.beginPath();
        if (pType === "shard" || pType === "bolt") {
          ctx.moveTo(px, py - r * 1.6);
          ctx.lineTo(px + r, py);
          ctx.lineTo(px, py + r * 1.6);
          ctx.lineTo(px - r, py);
          ctx.closePath();
        } else if (pType === "petal" || pType === "feather") {
          ctx.ellipse(px, py, r * 1.6, r * 0.8, angle, 0, Math.PI * 2);
        } else {
          ctx.arc(px, py, r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Play'n GO-inspired matched-symbol effects: corner brackets, glass glint, traveling payline sparks, shockwaves, 2x-5x multiplier & Big/Mega Win
  function drawWinBurst(ctx, gameIndex, progress, R, cols, rows, winnersSet, payout, bet, reduced, traces, winMult) {
    if (!winnersSet || !winnersSet.size) return;
    const game = GAMES[gameIndex];
    const cw = R.w / cols;
    const ch = R.h / rows;
    ctx.save();

    // 1. Matched-symbol animated corner brackets + diagonal glass sheen glint
    const pulse = reduced ? 0.85 : 0.65 + 0.35 * Math.sin(progress * Math.PI * 3);
    const br = Math.min(cw, ch) * 0.18;
    for (const idx of winnersSet) {
      const x = R.x + (idx % cols) * cw;
      const y = R.y + Math.floor(idx / cols) * ch;

      // Crisp golden corner brackets
      ctx.strokeStyle = "#ffe57f";
      ctx.globalAlpha = pulse;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      // Top-left
      ctx.moveTo(x + 3, y + 3 + br); ctx.lineTo(x + 3, y + 3); ctx.lineTo(x + 3 + br, y + 3);
      // Top-right
      ctx.moveTo(x + cw - 3 - br, y + 3); ctx.lineTo(x + cw - 3, y + 3); ctx.lineTo(x + cw - 3, y + 3 + br);
      // Bottom-right
      ctx.moveTo(x + cw - 3, y + ch - 3 - br); ctx.lineTo(x + cw - 3, y + ch - 3); ctx.lineTo(x + cw - 3 - br, y + ch - 3);
      // Bottom-left
      ctx.moveTo(x + 3 + br, y + ch - 3); ctx.lineTo(x + 3, y + ch - 3); ctx.lineTo(x + 3, y + ch - 3 - br);
      ctx.stroke();

      // Diagonal glass sheen sweep across each matched cell
      if (!reduced && progress < 0.85) {
        const gp = Math.min(1, progress / 0.72);
        ctx.save();
        ctx.beginPath();
        ctx.rect(x + 2, y + 2, cw - 4, ch - 4);
        ctx.clip();
        const gx = x - cw * 0.4 + gp * (cw * 1.8);
        const grad = ctx.createLinearGradient(gx - 14, y, gx + 14, y + ch);
        grad.addColorStop(0, "rgba(255,255,255,0)");
        grad.addColorStop(0.5, "rgba(255,248,200,0.42)");
        grad.addColorStop(1, "rgba(255,255,255,0)");
        ctx.globalAlpha = Math.sin(gp * Math.PI);
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, cw, ch);
        ctx.restore();
      }
    }

    // 2. Traveling glowing energy orb along each winning payline trace
    if (!reduced && traces && traces.length && progress < 1) {
      const tp = (progress * 1.35) % 1;
      for (const line of traces) {
        if (!line || line.length < 2) continue;
        const segs = line.length - 1;
        const pos = tp * segs;
        const si = Math.min(segs - 1, Math.floor(pos));
        const st = pos - si;
        const aIdx = line[si];
        const bIdx = line[si + 1];
        const ax = R.x + (aIdx % cols + 0.5) * cw;
        const ay = R.y + (Math.floor(aIdx / cols) + 0.5) * ch;
        const bx = R.x + (bIdx % cols + 0.5) * cw;
        const by = R.y + (Math.floor(bIdx / cols) + 0.5) * ch;
        const ox = ax + (bx - ax) * st;
        const oy = ay + (by - ay) * st;
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = "#ffe270";
        ctx.beginPath();
        ctx.arc(ox, oy, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(ox, oy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (reduced || progress >= 1) {
      ctx.restore();
      return;
    }

    // 3. Expanding shockwave ring + rising 4-point diamond sparks on each winning cell
    const ringP = Math.min(1, progress / 0.62);
    if (ringP < 1) {
      const ringAlpha = (1 - ringP) * 0.72;
      ctx.strokeStyle = game.theme.spark;
      ctx.lineWidth = 2.4 * (1 - ringP * 0.6);
      for (const idx of winnersSet) {
        const cx = R.x + (idx % cols + 0.5) * cw;
        const cy = R.y + (Math.floor(idx / cols) + 0.5) * ch;
        const rad = Math.min(cw, ch) * (0.16 + 0.42 * ringP);
        ctx.globalAlpha = ringAlpha;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.stroke();

        for (let k = 0; k < 5; k++) {
          const seed = (idx * 7 + k * 13) % 19;
          const ang = -Math.PI / 2 + ((k - 2) * 0.42) + (seed % 3 - 1) * 0.08;
          const dist = Math.min(cw, ch) * (0.14 + 0.58 * ringP);
          const sx = cx + Math.cos(ang) * dist;
          const sy = cy + Math.sin(ang) * dist - ringP * 10;
          const r = Math.max(1.2, (3.2 - ringP * 1.6) * (k % 2 ? 1.15 : 0.85));
          ctx.fillStyle = k % 2 ? "#fff2a6" : game.theme.spark;
          ctx.globalAlpha = (1 - ringP) * 0.95;
          ctx.beginPath();
          ctx.moveTo(sx, sy - r * 1.4);
          ctx.lineTo(sx + r * 0.7, sy);
          ctx.lineTo(sx, sy + r * 1.4);
          ctx.lineTo(sx - r * 0.7, sy);
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    // 4. Tiered Win Celebrations: 2x-5x MULTIPLIER, NICE WIN (>=4x), BIG WIN (>=8x), MEGA WIN (>=20x)
    const mult = bet > 0 ? payout / bet : 0;
    const hasMult = winMult && winMult >= 2;
    if (mult >= 4 || hasMult) {
      const tier = mult >= 20
        ? (hasMult ? `${winMult}x MEGA WIN!` : "MEGA WIN!")
        : mult >= 8
          ? (hasMult ? `${winMult}x BIG WIN!` : "BIG WIN!")
          : hasMult
            ? `${winMult}x MULTIPLIER!`
            : "NICE WIN!";
      const coinCount = mult >= 20 ? 26 : (mult >= 8 || winMult >= 4) ? 18 : 10;
      const alpha = Math.sin(Math.min(1, progress) * Math.PI);

      // Radiant rotating golden sunbeams behind BIG/MEGA WIN or 3x+ Multiplier
      if (mult >= 8 || winMult >= 3) {
        ctx.save();
        ctx.translate(R.x + R.w / 2, R.y + R.h * 0.48);
        ctx.rotate(progress * 1.4);
        ctx.globalAlpha = alpha * (mult >= 20 ? 0.34 : 0.24);
        const rayCount = 12;
        const maxR = Math.max(R.w, R.h) * 0.72;
        ctx.fillStyle = mult >= 20 ? "#fff0a0" : "#ffd654";
        for (let r = 0; r < rayCount; r++) {
          const a0 = (r * Math.PI * 2) / rayCount;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, maxR, a0, a0 + Math.PI / rayCount);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // Arcing spinning gold coins + gem confetti
      for (let c = 0; c < coinCount; c++) {
        const t = Math.min(1, Math.max(0, progress * 1.28 - (c % 6) * 0.045));
        if (t <= 0 || t >= 1) continue;
        const dir = (c % 2 === 0 ? 1 : -1) * (0.22 + ((c * 17) % 11) * 0.075);
        const cx = R.x + R.w * 0.5 + dir * R.w * 0.58 * t;
        const cy = R.y + R.h * 0.56 - Math.sin(t * Math.PI) * R.h * (0.46 + (c % 3) * 0.08) + t * t * R.h * 0.36;
        ctx.globalAlpha = (1 - t) * 0.96;
        if (c % 4 === 0 && mult >= 8) {
          // Gem confetti diamond
          ctx.fillStyle = c % 8 === 0 ? "#6ce5ff" : "#ff6be6";
          ctx.beginPath();
          ctx.moveTo(cx, cy - 5);
          ctx.lineTo(cx + 4, cy);
          ctx.lineTo(cx, cy + 5);
          ctx.lineTo(cx - 4, cy);
          ctx.closePath();
          ctx.fill();
        } else {
          // Spinning gold coin
          const spinW = Math.max(2.2, Math.abs(Math.cos(t * 11 + c)) * 7.2);
          ctx.fillStyle = "#ffd64a";
          ctx.strokeStyle = "#9c5e08";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(cx, cy, spinW, 7.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Glowing reel-frame border pulse
      ctx.globalAlpha = alpha * 0.65;
      ctx.strokeStyle = mult >= 20 ? "#fff2a6" : "#ffd654";
      ctx.lineWidth = 4;
      ctx.strokeRect(R.x + 2, R.y + 2, R.w - 4, R.h - 4);

      // Tier banner emblem with dark pill backdrop
      const scale = 0.82 + 0.24 * Math.sin(Math.min(1, progress * 2.4) * Math.PI * 0.5);
      ctx.save();
      ctx.globalAlpha = Math.min(1, alpha * 1.4);
      ctx.translate(R.x + R.w / 2, R.y + R.h * 0.48);
      ctx.scale(scale, scale);
      const bw = mult >= 20 ? 210 : 186;
      const bh = 44;
      ctx.fillStyle = "rgba(28, 10, 54, 0.9)";
      ctx.strokeStyle = mult >= 20 ? "#fff2a6" : "#ffd654";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 22);
      ctx.fill();
      ctx.stroke();
      ctx.font = `900 ${mult >= 20 ? 25 : 22}px "Cinzel", Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#2b0a3d";
      ctx.strokeText(tier, 0, 1);
      ctx.fillStyle = mult >= 20 ? "#fff5b8" : "#ffd859";
      ctx.fillText(tier, 0, 1);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawFeatureBanner(ctx, gameIndex, label, progress, R, reduced) {
    if (!label || progress >= 1) return;
    const game = GAMES[gameIndex];
    const alpha = reduced ? 0.92 : Math.sin(Math.min(1, progress) * Math.PI);
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, alpha * 1.2);
    const bw = Math.min(R.w * 0.88, 250);
    const bh = 32;
    const bx = R.x + (R.w - bw) / 2;
    const by = R.y + (R.h - bh) / 2 - (reduced ? 0 : progress * 12);
    ctx.fillStyle = "rgba(12, 8, 28, 0.88)";
    ctx.strokeStyle = game.theme.glow;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff5d4";
    ctx.font = "700 13px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, bx + bw / 2, by + bh / 2);
    ctx.restore();
  }

  // Background music, one track per game. Chords are [semitones above root, type],
  // one per bar. Melody and arp numbers pick chord notes, null is a rest.
  const CHORDS = { M: [0, 4, 7], m: [0, 3, 7], M7: [0, 4, 7, 11], m7: [0, 3, 7, 10], D7: [0, 4, 7, 10], s: [0, 5, 7] };
  const MUSIC = [
    // Prism Stacks: bright and sparkling
    { bpm: 108, root: 48, lead: "bell", beat: "soft", chords: [[0, "M7"], [7, "M"], [9, "m7"], [5, "M7"], [0, "M7"], [4, "m7"], [5, "M7"], [7, "s"]], arp: [0, 2, 1, 3, 2, 4, 3, 1], tune: [4, null, 5, 4, null, 3, 2, null, 3, null, 4, null, 2, null, null, null] },
    // Copper Columns: ticking clockwork
    { bpm: 114, root: 50, lead: "pluck", beat: "clock", chords: [[0, "m7"], [5, "M"], [0, "m7"], [10, "M"], [3, "M"], [5, "M"], [10, "M"], [0, "m"]], arp: [0, 3, 1, 3, 2, 3, 1, 3], tune: [3, 3, null, 4, null, 3, 2, null, 3, null, 2, null, 1, null, 2, null] },
    // Ember Crossing: dark and driving
    { bpm: 98, root: 45, lead: "warm", beat: "drive", chords: [[0, "m"], [0, "m"], [1, "M"], [0, "m"], [5, "m"], [0, "m"], [1, "M"], [7, "M"]], arp: [0, 0, 2, 0, 3, 0, 2, 1], tune: [3, null, null, 4, null, null, 3, null, 5, null, 4, null, 3, null, null, null] },
    // Fourfold Garden: light and airy
    { bpm: 102, root: 43, lead: "flute", beat: "soft", chords: [[0, "M"], [5, "M7"], [2, "m7"], [7, "M"], [9, "m7"], [5, "M7"], [0, "M"], [7, "s"]], arp: [0, 1, 2, 3, 4, 3, 2, 1], tune: [3, null, null, 4, 5, null, 4, null, 3, null, 2, null, 3, null, null, null] },
    // Bramble Mosaic: wistful twilight harp
    { bpm: 96, root: 52, lead: "pluck", beat: "brush", chords: [[0, "m7"], [8, "M7"], [3, "M"], [10, "M"], [5, "m7"], [0, "m7"], [8, "M7"], [10, "s"]], arp: [0, 2, 3, 4, 5, 4, 3, 2], tune: [5, null, 4, null, 3, null, null, 2, 3, null, 4, null, null, null, 2, null] },
    // Aerie Trail: open and uplifting
    { bpm: 112, root: 53, lead: "flute", beat: "drive", chords: [[0, "M"], [2, "M"], [9, "m7"], [7, "M"], [5, "M7"], [0, "M"], [2, "m7"], [7, "s"]], arp: [0, 2, 3, 2, 4, 2, 3, 2], tune: [2, null, 3, null, 4, null, 5, null, 4, null, null, 3, 4, null, null, null] },
    // Dynamo Hall: art-deco swing
    { bpm: 118, root: 45, lead: "pluck", beat: "swing", chords: [[0, "m7"], [5, "D7"], [10, "M7"], [3, "M7"], [8, "M7"], [2, "m7"], [7, "D7"], [0, "m7"]], arp: [null, 2, null, 3, null, 2, null, 1], tune: [4, null, 3, 4, null, 5, null, 3, null, 2, null, 3, 1, null, null, null] },
    // Storm Loom: tense and rolling
    { bpm: 110, root: 47, lead: "warm", beat: "drive", chords: [[0, "m"], [8, "M"], [3, "M"], [10, "M"], [0, "m"], [5, "m"], [8, "M"], [7, "M"]], arp: [0, 2, 3, 2, 0, 2, 4, 2], tune: [5, null, null, 4, 3, null, 4, null, 2, null, 3, null, null, null, 3, 4] },
    // Moonwood Patrol: slow and mysterious
    { bpm: 92, root: 50, lead: "bell", beat: "brush", chords: [[0, "m"], [8, "M7"], [5, "m7"], [0, "m"], [3, "M7"], [10, "M"], [8, "M7"], [7, "s"]], arp: [0, null, 2, 3, null, 4, 3, null], tune: [4, null, null, null, 3, null, 5, null, 4, null, null, 2, null, null, null, null] },
    // Sunstone Sands: desert caravan
    { bpm: 100, root: 50, lead: "flute", beat: "clock", chords: [[0, "M"], [1, "M"], [0, "M"], [10, "m"], [0, "M"], [1, "M"], [10, "m"], [0, "M"]], arp: [0, null, 2, 3, 2, null, 1, 2], tune: [4, null, 5, 4, 3, null, null, 4, 3, 2, 3, null, 2, null, null, null] },
    // Cloverlight Glen: light woodland jig
    { bpm: 116, root: 43, lead: "flute", beat: "soft", chords: [[0, "M"], [0, "M"], [5, "M"], [7, "M"], [0, "M"], [9, "m"], [5, "M"], [7, "M"]], arp: [0, 2, 3, 0, 2, 3, 4, 2], tune: [3, 4, 5, 4, 3, null, 2, 3, 4, null, 3, 2, 3, null, null, null] },
    // Emberleaf Temple: jungle drums
    { bpm: 104, root: 45, lead: "pluck", beat: "drive", chords: [[0, "m"], [3, "M"], [0, "m"], [10, "M"], [0, "m"], [5, "m"], [3, "M"], [10, "M"]], arp: [0, 2, null, 3, 0, null, 2, 3], tune: [3, null, 3, 4, null, 3, null, 2, 3, null, 1, null, 2, null, null, null] },
    // Honeypot Row: easy sunny swing
    { bpm: 112, root: 41, lead: "pluck", beat: "swing", chords: [[0, "M"], [9, "m7"], [2, "m7"], [7, "D7"], [0, "M"], [5, "M"], [7, "D7"], [0, "M"]], arp: [null, 2, null, 3, null, 1, null, 2], tune: [3, null, 4, 3, 2, null, 3, null, 4, null, 5, null, 3, null, null, null] },
    // Starlit Grimoire: curious and magical
    { bpm: 94, root: 52, lead: "bell", beat: "brush", chords: [[0, "m"], [5, "M"], [0, "m"], [8, "M7"], [3, "M"], [5, "M"], [8, "M7"], [10, "s"]], arp: [0, 2, 4, 2, 3, 2, 4, 1], tune: [5, null, null, 4, 3, null, 4, null, 5, null, 3, null, null, null, 2, null] },
  ];
  const MUSIC_BARS = 16;
  const MUSIC_TAIL = 2;

  const MUSIC_RATE = 32000;

  // Renders two bars plus their ringing tail, off the main thread.
  function renderBars(m, fast, firstBar) {
    const rate = MUSIC_RATE;
    const eighth = 30 / (m.bpm * (fast ? 1.12 : 1));
    const bar = eighth * 8;
    const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const ctx = new AC(2, Math.ceil((bar * 2 + MUSIC_TAIL) * rate), rate);
    const hz = (note) => 440 * Math.pow(2, (note + (fast ? 2 : 0) - 69) / 12);

    const echo = ctx.createDelay(1);
    echo.delayTime.value = eighth * 1.5;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.28;
    echo.connect(feedback).connect(echo);
    echo.connect(ctx.destination);
    const bus = (cutoff, pan, send) => {
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = cutoff;
      let out = lp;
      if (ctx.createStereoPanner) {
        out = ctx.createStereoPanner();
        out.pan.value = pan;
        lp.connect(out);
      }
      out.connect(ctx.destination);
      if (send) {
        const g = ctx.createGain();
        g.gain.value = send;
        out.connect(g).connect(echo);
      }
      return lp;
    };
    const pad = bus(1100, 0, 0.1);
    const bass = bus(480, 0, 0);
    const arp = bus(2600, -0.35, 0.3);
    const lead = bus(3200, 0.25, 0.35);
    const drums = bus(9000, 0, 0);

    const play = (out, freq, t, dur, gain, wave, attack, endFreq) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = wave;
      o.frequency.setValueAtTime(freq, t);
      if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t + dur * 0.6);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(gain, t + attack);
      g.gain.setTargetAtTime(0, t + Math.max(attack, dur * 0.35), dur * 0.22);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + dur * 1.6);
    };
    const noise = ctx.createBuffer(1, rate / 4, rate);
    const nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const hiss = ctx.createBiquadFilter();
    hiss.type = "highpass";
    hiss.frequency.value = 5200;
    hiss.connect(drums);
    const hit = (t, gain, dur) => {
      const n = ctx.createBufferSource();
      const g = ctx.createGain();
      n.buffer = noise;
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
      n.connect(g).connect(hiss);
      n.start(t);
      n.stop(t + dur);
    };
    const kick = (t, gain) => play(drums, 120, t, 0.24, gain, "sine", 0.003, 46);
    const leads = {
      bell: (f, t) => { play(lead, f, t, 0.9, 0.13, "sine", 0.004); play(lead, f * 3, t, 0.35, 0.035, "sine", 0.003); },
      pluck: (f, t) => { play(lead, f, t, 0.5, 0.15, "triangle", 0.004); play(lead, f * 2, t, 0.22, 0.04, "sine", 0.003); },
      flute: (f, t) => { play(lead, f, t, 0.75, 0.13, "sine", 0.05); play(lead, f * 2, t, 0.6, 0.022, "sine", 0.07); },
      warm: (f, t) => { play(lead, f, t, 0.7, 0.05, "sawtooth", 0.02); play(lead, f / 2, t, 0.7, 0.07, "triangle", 0.02); },
    };

    for (let b = firstBar; b < firstBar + 2; b++) {
      const t0 = (b - firstBar) * bar;
      const [step, type] = m.chords[b % m.chords.length];
      const tones = CHORDS[type];
      // Fold high roots down, so chords stay close to each other.
      const base = m.root + (step > 7 ? step - 12 : step);
      const tone = (i) => base + tones[i % tones.length] + 12 * Math.floor(i / tones.length);
      const full = b >= MUSIC_BARS / 2;

      tones.forEach((n) => {
        play(pad, hz(base + 12 + n), t0, bar * 0.95, 0.05, "triangle", 0.18);
        play(pad, hz(base + 12 + n) * 1.004, t0, bar * 0.95, 0.028, "sawtooth", 0.25);
      });

      const low = base > 47 ? base - 12 : base;
      if (m.beat === "swing") {
        [0, 2, 1, 2].forEach((c, i) => play(bass, hz(low + tones[c]), t0 + i * 2 * eighth, eighth * 1.8, 0.24, "triangle", 0.01));
      } else {
        const steps = m.beat === "drive" ? [0, 2, 3, 4, 6, 7] : [0, 3, 4, 6];
        steps.forEach((i) => play(bass, hz(low + (i === 6 ? 7 : 0)), t0 + i * eighth, eighth * 1.6, 0.24, "triangle", 0.01));
      }

      for (let i = 0; i < 8; i++) {
        const late = m.beat === "swing" && i % 2 ? eighth * 0.3 : 0;
        const t = t0 + i * eighth + late;
        const a = m.arp[i];
        if (a !== null) play(arp, hz(tone(a) + 12), t, eighth * 1.7, full ? 0.06 : 0.085, "triangle", 0.005);
        const note = m.tune[(b % 2) * 8 + i];
        // The second half carries the melody, the first half only hints at it.
        if (note !== null && (full || b % 4 === 3)) leads[m.lead](hz(tone(note) + 12), t);

        if (m.beat === "drive") {
          if (i % 4 === 0) kick(t, 0.32);
          hit(t, i % 4 === 2 ? 0.1 : 0.035, i % 4 === 2 ? 0.13 : 0.04);
        } else if (m.beat === "clock") {
          if (i % 4 === 0) kick(t, 0.24);
          play(drums, i % 2 ? 1500 : 2100, t, 0.04, 0.035, "sine", 0.002);
          if (i % 4 === 2) hit(t, 0.06, 0.08);
        } else if (m.beat === "swing") {
          if (i === 0 || i === 4) kick(t, 0.2);
          if (i % 2 === 0 || i === 3 || i === 7) hit(t, i % 4 === 2 ? 0.075 : 0.045, 0.09);
        } else if (m.beat === "brush") {
          if (i === 0) kick(t, 0.2);
          if (i % 2 === 0) hit(t, i === 4 ? 0.055 : 0.025, 0.16);
        } else {
          if (i === 0 || i === 5) kick(t, 0.24);
          hit(t, i === 4 ? 0.07 : 0.022, i === 4 ? 0.12 : 0.04);
        }
        if (fast && i % 2 === 1) hit(t, 0.05, 0.05);
      }
    }

    // The callback form also works on older iOS versions.
    return new Promise((resolve, reject) => {
      ctx.oncomplete = (e) => resolve(e.renderedBuffer);
      ctx.startRendering()?.catch?.(reject);
    });
  }

  // Builds a full loop before playback, so playing it costs nothing per frame.
  // Short pieces render several times faster than one long one.
  async function renderMusic(ctx, gameIndex, fast) {
    const m = MUSIC[gameIndex] || MUSIC[0];
    const bar = 240 / (m.bpm * (fast ? 1.12 : 1));
    const frames = Math.round(bar * MUSIC_BARS * MUSIC_RATE);
    const buffer = ctx.createBuffer(2, frames, MUSIC_RATE);
    const mix = [buffer.getChannelData(0), buffer.getChannelData(1)];
    for (let b = 0; b < MUSIC_BARS; b += 2) {
      const piece = await renderBars(m, fast, b);
      const at = Math.round(b * bar * MUSIC_RATE);
      mix.forEach((out, c) => {
        const d = piece.getChannelData(c);
        // The last tail wraps to the start, so the loop has no seam.
        const head = Math.min(d.length, frames - at);
        for (let i = 0; i < head; i++) out[at + i] += d[i];
        for (let i = head; i < d.length; i++) out[i - head] += d[i];
      });
    }
    let sum = 0;
    let peak = 0;
    let count = 0;
    for (const d of mix) {
      for (let i = 0; i < frames; i += 7) {
        const v = Math.abs(d[i]);
        sum += v * v;
        if (v > peak) peak = v;
        count++;
      }
    }
    // Same loudness for every track, without clipping.
    const level = Math.min(0.085 / Math.sqrt(sum / count), 0.5 / peak);
    return { buffer, length: frames / MUSIC_RATE, level };
  }

  // Web Audio engine: rendered music loops and synthesized sound effects
  class GameAudioEngine {
    constructor() {
      this.ctx = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.music = null;
      this.musicCache = new Map();
      this.musicEnabled = false;
      this.sfxEnabled = true;
      this.gameIndex = 0;
      this.inFreeSpins = false;
    }

    ensureContext() {
      if (typeof window === "undefined") return null;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!this.ctx) {
        this.ctx = new AC();
        // Stops loud wins from distorting when they play over the music.
        const limiter = this.ctx.createDynamicsCompressor();
        limiter.threshold.value = -6;
        limiter.knee.value = 3;
        limiter.ratio.value = 20;
        limiter.attack.value = 0.002;
        limiter.release.value = 0.12;
        limiter.connect(this.ctx.destination);
        this.output = limiter;

        this.musicGain = this.ctx.createGain();
        this.musicGain.gain.value = 1.15;
        this.musicGain.connect(limiter);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 1.3;
        this.sfxGain.connect(limiter);
      }
      // iOS also reports "interrupted", for example after a phone call.
      if (this.ctx.state !== "running") {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    tone(freq, startOffset, duration, peakGain, wave, dest, endFreq) {
      const ctx = this.ctx;
      if (!ctx || ctx.state !== "running") return;
      const t0 = ctx.currentTime + startOffset;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = wave || "triangle";
      osc.frequency.setValueAtTime(freq, t0);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + duration);
      g.gain.setValueAtTime(0.0008, t0);
      g.gain.linearRampToValueAtTime(peakGain, t0 + Math.min(0.03, duration * 0.25));
      g.gain.exponentialRampToValueAtTime(0.0008, t0 + duration);
      osc.connect(g).connect(dest);
      osc.start(t0);
      osc.stop(t0 + duration + 0.02);
    }

    setGame(gameIndex, inFreeSpins = false) {
      const changed = this.gameIndex !== gameIndex || this.inFreeSpins !== inFreeSpins;
      this.gameIndex = gameIndex;
      this.inFreeSpins = inFreeSpins;
      if (changed && this.musicEnabled) {
        this.stopMusic();
        this.startMusic();
      }
    }

    setMusic(enabled) {
      this.musicEnabled = !!enabled;
      if (this.musicEnabled) this.startMusic();
      else this.stopMusic();
    }

    setSfx(enabled) {
      this.sfxEnabled = !!enabled;
    }

    startMusic() {
      const ctx = this.ensureContext();
      if (!ctx || !this.musicEnabled) return;
      const key = this.gameIndex + (this.inFreeSpins ? "f" : "");
      if (this.music?.key === key) return;
      this.stopMusic();
      const music = { key, source: null, gain: null };
      this.music = music;
      this.loadMusic(key).then((track) => {
        // The player may have left or changed game while the track was rendering.
        if (this.music !== music) return;
        const offset = track.offset % track.length;
        music.source = ctx.createBufferSource();
        music.source.buffer = track.buffer;
        music.source.loop = true;
        music.gain = ctx.createGain();
        music.gain.gain.setValueAtTime(0, ctx.currentTime);
        music.gain.gain.linearRampToValueAtTime(track.level, ctx.currentTime + 0.6);
        music.source.connect(music.gain).connect(this.musicGain);
        music.source.start(0, offset);
        music.track = track;
        music.startedAt = ctx.currentTime - offset;
      }).catch(() => {
        if (this.music === music) this.music = null;
      });
    }

    loadMusic(key) {
      let track = this.musicCache.get(key);
      if (!track) {
        track = renderMusic(this.ctx, parseInt(key, 10), key.endsWith("f")).then((t) => ({ ...t, offset: 0 }));
        track.catch(() => this.musicCache.delete(key));
      }
      // Keep only the two latest tracks, about 10 MB each.
      this.musicCache.delete(key);
      this.musicCache.set(key, track);
      if (this.musicCache.size > 2) this.musicCache.delete(this.musicCache.keys().next().value);
      return track;
    }

    stopMusic() {
      const music = this.music;
      this.music = null;
      if (!music?.source) return;
      const now = this.ctx.currentTime;
      music.track.offset = now - music.startedAt;
      music.gain.gain.cancelScheduledValues(now);
      music.gain.gain.setTargetAtTime(0, now, 0.05);
      music.source.stop(now + 0.3);
    }

    stopAll() {
      this.stopMusic();
      if (this.ctx && this.ctx.state === "running") {
        this.ctx.suspend().catch(() => {});
      }
    }

    triggerHaptic(kind) {
      try {
        if (typeof window === "undefined") return;
        if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        if (window.JGHaptics && typeof window.JGHaptics.postMessage === "function") {
          window.JGHaptics.postMessage(kind);
          return;
        }
        if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
          const ms = kind === "bigWin" || kind === "chest" ? [22, 35, 34] : kind === "win" ? 20 : kind === "reelStop" ? 10 : 7;
          navigator.vibrate(ms);
        }
      } catch {}
    }

    playSfx(gameIndex, cue, param = 0) {
      // Tactile haptic feedback on supported native/mobile devices
      if (cue === "button" || cue === "spinStart") this.triggerHaptic("tap");
      else if (cue === "reelStop" || cue === "anticipate") this.triggerHaptic("reelStop");
      else if (cue === "win" || cue === "wild" || cue === "hourglass") this.triggerHaptic("win");
      else if (cue === "bigWin" || cue === "scatter" || (cue === "multiplier" && param >= 4)) this.triggerHaptic("bigWin");
      else if (cue === "multiplier") this.triggerHaptic("win");
      else if (cue === "chest") this.triggerHaptic("chest");

      if (!this.sfxEnabled) return;
      const ctx = this.ensureContext();
      if (!ctx || ctx.state !== "running") return;
      const p = GAMES[gameIndex]?.audio || GAMES[0].audio;
      const root = p.scale[0];
      const d = this.sfxGain;

      switch (cue) {
        case "button":
          this.tone(root * 1.5, 0, 0.055, 0.20, "triangle", d, root * 1.85);
          this.tone(root * 3.0, 0, 0.025, 0.08, "sine", d);
          break;
        case "spinStart":
          this.tone(root * 0.75, 0, 0.18, 0.28, p.wave, d, root * 1.55);
          this.tone(root * 1.15, 0.05, 0.14, 0.18, "sine", d, root * 2.0);
          break;
        case "reelStop": {
          const note = p.scale[Math.min(p.scale.length - 1, param % p.scale.length)] * 0.72;
          // Crisp mechanical click + warm pitched reel thud
          this.tone(1850 + (param % 5) * 140, 0, 0.018, 0.12, "triangle", d, 620);
          this.tone(note, 0.005, 0.095, 0.28, "triangle", d, note * 0.68);
          break;
        }
        case "win":
          // Harmonic arpeggio + metallic coin-clink shimmer
          [0, 2, 4, 7].forEach((s, i) => {
            this.tone(p.scale[s], i * 0.068, 0.28, 0.26, p.wave, d);
            this.tone(p.scale[s] * 2, i * 0.068 + 0.015, 0.14, 0.10, "sine", d);
          });
          break;
        case "bigWin":
          // Layered triumphant fanfare + sparkling coin cascade
          [0, 2, 4, 5, 7, 4, 7].forEach((s, i) => {
            const mult = i >= 5 ? 1.5 : 1;
            this.tone(p.scale[s] * mult, i * 0.075, 0.38, 0.30, p.wave, d);
            this.tone(p.scale[s] * mult * 1.5, i * 0.075 + 0.02, 0.24, 0.14, "sine", d);
          });
          for (let c = 0; c < 5; c++) {
            this.tone(2400 + c * 180, 0.12 + c * 0.065, 0.07, 0.09, "sine", d, 2900 + c * 150);
          }
          break;
        case "wild":
          this.tone(p.scale[4], 0, 0.22, 0.26, "sine", d, p.scale[7] * 1.5);
          this.tone(p.scale[2], 0.05, 0.24, 0.20, "triangle", d, p.scale[6] * 1.25);
          break;
        case "scatter":
          [0, 3, 5, 7].forEach((s, i) => this.tone(p.scale[s] * 1.25, i * 0.085, 0.34, 0.28, "triangle", d));
          break;
        case "freeSpin":
          [2, 4, 7, 4, 7].forEach((s, i) => this.tone(p.scale[s] * 1.25, i * 0.07, 0.28, 0.24, "sine", d));
          break;
        case "chest":
          // Crisp latch pop + radiant golden chord swell
          this.tone(root * 0.9, 0, 0.075, 0.28, "square", d, root * 0.55);
          [0, 2, 4, 7].forEach((s, i) => {
            this.tone(p.scale[s] * 1.5, 0.08 + i * 0.055, 0.32, 0.24, "triangle", d);
            this.tone(p.scale[s] * 3.0, 0.09 + i * 0.055, 0.16, 0.09, "sine", d);
          });
          break;
        case "hourglass":
          this.tone(p.scale[7] * 1.5, 0, 0.28, 0.24, "sine", d, p.scale[2]);
          this.tone(p.scale[4] * 1.5, 0.14, 0.28, 0.26, "triangle", d, p.scale[7] * 1.5);
          break;
        case "anticipate":
          // Rising tension sweep + 6 accelerating crystal ticks during fast-rolling column
          this.tone(root * 0.9, 0, 0.52, 0.16, "sine", d, root * 2.2);
          for (let k = 0; k < 6; k++) {
            const off = k * 0.082;
            const freq = p.scale[Math.min(p.scale.length - 1, k + 1)] * (1 + k * 0.08);
            this.tone(freq, off, 0.055, 0.16 + k * 0.018, "triangle", d, freq * 1.15);
          }
          break;
        case "multiplier": {
          // Escalating 2x -> 5x crystal power chord
          const mult = Math.max(2, Math.min(5, Number(param) || 2));
          const pitchBoost = 1 + (mult - 2) * 0.14;
          const steps = mult >= 4 ? [0, 2, 4, 7, 7] : [0, 2, 4, 7];
          steps.forEach((s, i) => {
            const f = p.scale[s] * pitchBoost * (i === 4 ? 1.5 : 1);
            this.tone(f, i * 0.055, 0.26, 0.24, p.wave, d, f * 1.04);
            this.tone(f * 2, i * 0.055 + 0.015, 0.14, 0.11, "sine", d);
          });
          break;
        }
      }
    }
  }

  function paytableRows(gameIndex, bet, imgFn) {
    const g = GAMES[gameIndex];
    const fmt = (v) => Math.max(1, Math.round(v)).toLocaleString("en-US");
    if (g.rule === "columns_mult") {
      const rows = g.names.slice(0, 12).map((name, id) =>
        `<tr><th scope="row"><img width="30" height="30" src="${imgFn(id, gameIndex)}" alt=""> ${name}</th><td>${fmt(bet * g.paysCol[id])}</td><td>${fmt(bet * g.paysCol[id] * 2)}</td></tr>`
      ).join("");
      return `<table><caption>Payout at ${bet}-coin bet</caption><thead><tr><th scope="col">Symbol</th><th scope="col">1 Col</th><th scope="col">2 Cols (x2)</th></tr></thead><tbody>${rows}</tbody></table>`;
    }
    if (g.rule === "cluster_cascade") {
      const rows = g.names.slice(0, 12).map((name, id) =>
        `<tr><th scope="row"><img width="30" height="30" src="${imgFn(id, gameIndex)}" alt=""> ${name}</th><td>${fmt(bet * g.paysCluster5[id])}</td><td>${fmt(bet * g.paysCluster5[id] * (1 + 2 * g.extraCellFactor))}</td></tr>`
      ).join("");
      return `<table><caption>Cluster payouts at ${bet}-coin bet</caption><thead><tr><th scope="col">Symbol</th><th scope="col">4 cells</th><th scope="col">6 cells</th></tr></thead><tbody>${rows}</tbody></table>`;
    }
    if (g.rule === "scatter_anywhere") {
      const rows = g.names.slice(0, 12).map((name, id) =>
        `<tr><th scope="row"><img width="30" height="30" src="${imgFn(id, gameIndex)}" alt=""> ${name}</th><td>${fmt(bet * g.pays6[id])}</td><td>${fmt(bet * g.pays6[id] * (1 + 2 * g.extraSymbolFactor))}</td></tr>`
      ).join("");
      return `<table><caption>Pay-anywhere at ${bet}-coin bet</caption><thead><tr><th scope="col">Symbol</th><th scope="col">${g.minCount}+</th><th scope="col">${g.minCount + 2}+</th></tr></thead><tbody>${rows}</tbody></table>`;
    }
    const baseArr = g.rule === "ways_1024" ? g.paysWay3 : g.pays3;
    const rows = g.names.slice(0, 12).map((name, id) =>
      `<tr><th scope="row"><img width="30" height="30" src="${imgFn(id, gameIndex)}" alt=""> ${name}</th><td>${fmt(bet * baseArr[id])}</td><td>${fmt(bet * baseArr[id] * g.payScale4)}</td><td>${fmt(bet * baseArr[id] * g.payScale5)}</td></tr>`
    ).join("");
    return `<table><caption>Symbol payouts at ${bet}-coin bet</caption><thead><tr><th scope="col">Symbol</th><th scope="col">3x</th><th scope="col">4x</th><th scope="col">5x</th></tr></thead><tbody>${rows}</tbody></table>`;
  }

  const api = {
    GAMES,
    FEAT_BY_CELLS,
    drawGrid,
    scoreSpin,
    simulatePaidSpin,
    drawIdleSheen,
    drawSelectedOutline,
    drawCellEffect,
    drawWinBurst,
    drawFeatureBanner,
    paytableRows,
    audio: new GameAudioEngine(),
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  } else {
    root.JG_V2 = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);

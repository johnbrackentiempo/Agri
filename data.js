const sampleProfiles = {
  france: {
    coverage: "sample",
    derogations: [
      "Track temporary CAP implementation flexibilities and eco-scheme adaptations.",
      "Monitor nitrates and water-related regional exemptions separately from national CAP notes."
    ],
    policies: [
      "Large CAP beneficiary with strong coupling between food sovereignty, farm income, and environmental conditionality.",
      "Frequent use of sector support and pressure for administrative simplification."
    ],
    prices: {
      wheat: "Soft wheat benchmark: high strategic relevance",
      milk: "Large dairy market with strong co-op and processor influence",
      fertilizer: "Input costs remain politically sensitive"
    },
    climateCommitment: {
      headline: "High-level climate ambition with contested implementation pace in farming.",
      signals: [
        "Pressure to balance emissions goals with farm income stability.",
        "Agroecology, methane, and soil-carbon measures remain politically salient."
      ]
    },
    sourcesNeeded: [
      "CAP Strategic Plan",
      "National agriculture ministry updates",
      "Eurostat price series",
      "NECP and climate law tracking"
    ]
  },
  poland: {
    coverage: "sample",
    derogations: [
      "Watch CAP flexibility requests tied to market disruption, border pressure, and input costs.",
      "Regional implementation differences matter for environmental obligations."
    ],
    policies: [
      "Farm policy often centers on resilience, grain logistics, and support for smaller holdings.",
      "Political focus can shift quickly around import pressure and domestic producer protection."
    ],
    prices: {
      wheat: "Grain pricing highly sensitive to regional trade flows",
      milk: "Competitive dairy sector with export relevance",
      fertilizer: "Input affordability remains a major concern"
    },
    climateCommitment: {
      headline: "Climate transition framed through energy security and rural competitiveness.",
      signals: [
        "Adaptation and resilience messaging often land better than pure decarbonization framing.",
        "Implementation should be read alongside broader national energy politics."
      ]
    },
    sourcesNeeded: [
      "CAP Strategic Plan",
      "Polish ministry notices",
      "Market observatories",
      "National energy and climate plan"
    ]
  },
  netherlands: {
    coverage: "sample",
    derogations: [
      "High relevance of environmental derogations linked to nitrates and livestock intensity.",
      "Court decisions and domestic implementation can materially change the operating picture."
    ],
    policies: [
      "Policy debate strongly shaped by nitrogen, water quality, and livestock restructuring.",
      "Agricultural productivity is high, but regulatory friction is equally high."
    ],
    prices: {
      wheat: "Less central than livestock-linked sectors",
      milk: "Dairy remains commercially significant",
      fertilizer: "Input costs and nutrient rules interact directly"
    },
    climateCommitment: {
      headline: "Ambitious climate posture with intense pressure around agricultural emissions.",
      signals: [
        "Methane, nitrogen, and land-use constraints are tightly linked in practice.",
        "Farm transition policy should be read with biodiversity and court-enforcement context."
      ]
    },
    sourcesNeeded: [
      "CAP Strategic Plan",
      "Dutch nitrogen policy updates",
      "Eurostat and market observatories",
      "Climate act / NECP documents"
    ]
  },
  ireland: {
    coverage: "sample",
    derogations: [
      "Nitrates derogation status is a core watchpoint for intensive grass-based farming.",
      "Any tightening can have immediate herd and land-management implications."
    ],
    policies: [
      "Strong export-oriented agri-food model with dairy at the center of policy debate.",
      "Policy mix often balances competitiveness with water quality and emissions pressure."
    ],
    prices: {
      wheat: "Secondary to dairy and livestock discussions",
      milk: "Critical benchmark for sector sentiment",
      fertilizer: "Input prices remain key to margins"
    },
    climateCommitment: {
      headline: "Clear climate targets, but delivery pressure is strongest in agriculture.",
      signals: [
        "Biogenic methane policy is especially politically sensitive.",
        "Measures around efficiency, feed, and land use are central to implementation."
      ]
    },
    sourcesNeeded: [
      "CAP Strategic Plan",
      "Irish nitrates derogation decisions",
      "Milk and input market series",
      "Climate action plan"
    ]
  }
};

const mapPositions = {
  IE: { x: 1, y: 4 },
  PT: { x: 1, y: 7 },
  ES: { x: 2, y: 7 },
  FR: { x: 3, y: 5 },
  BE: { x: 4, y: 4 },
  NL: { x: 4, y: 3 },
  LU: { x: 4, y: 5 },
  DE: { x: 5, y: 4 },
  DK: { x: 5, y: 2 },
  SE: { x: 6, y: 1 },
  FI: { x: 8, y: 1 },
  EE: { x: 8, y: 3 },
  LV: { x: 8, y: 4 },
  LT: { x: 8, y: 5 },
  PL: { x: 7, y: 4 },
  CZ: { x: 6, y: 5 },
  AT: { x: 6, y: 6 },
  SK: { x: 7, y: 6 },
  HU: { x: 8, y: 6 },
  SI: { x: 6, y: 7 },
  HR: { x: 7, y: 7 },
  IT: { x: 5, y: 8 },
  RO: { x: 9, y: 7 },
  BG: { x: 9, y: 8 },
  EL: { x: 10, y: 10 },
  CY: { x: 12, y: 10 },
  MT: { x: 5, y: 10 }
};

export const nextSteps = [
  {
    title: "Replace placeholders with sourced records",
    detail:
      "Pull country-level entries from CAP Strategic Plans, ministry pages, Eurostat, and DG AGRI market observatories."
  },
  {
    title: "Normalize country comparisons",
    detail:
      "Add a common schema for derogation type, policy status, latest price date, and climate target year so cross-country filtering becomes reliable."
  },
  {
    title: "Add freshness tracking",
    detail:
      "Store last-updated dates and source links for each field so the tool shows what is current and what still needs verification."
  },
  {
    title: "Upgrade from tile map to geographic map",
    detail:
      "Swap the tile layout for a true SVG Europe map once the data model is stable, keeping the same click behavior and filters."
  }
];

const memberStates = [
  ["Austria", "AT"],
  ["Belgium", "BE"],
  ["Bulgaria", "BG"],
  ["Croatia", "HR"],
  ["Cyprus", "CY"],
  ["Czechia", "CZ"],
  ["Denmark", "DK"],
  ["Estonia", "EE"],
  ["Finland", "FI"],
  ["France", "FR"],
  ["Germany", "DE"],
  ["Greece", "EL"],
  ["Hungary", "HU"],
  ["Ireland", "IE"],
  ["Italy", "IT"],
  ["Latvia", "LV"],
  ["Lithuania", "LT"],
  ["Luxembourg", "LU"],
  ["Malta", "MT"],
  ["Netherlands", "NL"],
  ["Poland", "PL"],
  ["Portugal", "PT"],
  ["Romania", "RO"],
  ["Slovakia", "SK"],
  ["Slovenia", "SI"],
  ["Spain", "ES"],
  ["Sweden", "SE"]
];

export const countries = memberStates.map(([name, code]) => {
  const key = name.toLowerCase().replaceAll(" ", "-");
  const profile = sampleProfiles[key];

  return {
    id: key,
    name,
    code,
    map: mapPositions[code],
    coverage: profile?.coverage ?? "placeholder",
    derogations: profile?.derogations ?? [
      "No curated summary added yet. Add country-specific CAP, environmental, or market derogations here."
    ],
    policies: profile?.policies ?? [
      "Policy profile pending. Capture the main agricultural policy posture, support design, and political pressure points."
    ],
    prices: profile?.prices ?? {
      wheat: "Add tracked price indicator",
      milk: "Add tracked price indicator",
      fertilizer: "Add tracked price indicator"
    },
    climateCommitment: profile?.climateCommitment ?? {
      headline: "Climate summary pending.",
      signals: ["Add agriculture-facing climate targets, risks, and implementation notes."]
    },
    sourcesNeeded: profile?.sourcesNeeded ?? [
      "CAP Strategic Plan",
      "National ministry source",
      "Eurostat or market observatory series",
      "NECP / climate strategy"
    ]
  };
});

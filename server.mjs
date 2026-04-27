import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const port = Number(process.env.PORT || 8000);
const cacheTtlMs = 15 * 60 * 1000;

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8"
};

const newsCache = new Map();
const eurostatCache = new Map();

const countryGeoCodes = {
  austria: "AT",
  belgium: "BE",
  bulgaria: "BG",
  croatia: "HR",
  cyprus: "CY",
  czechia: "CZ",
  denmark: "DK",
  estonia: "EE",
  finland: "FI",
  france: "FR",
  germany: "DE",
  greece: "EL",
  hungary: "HU",
  ireland: "IE",
  italy: "IT",
  latvia: "LV",
  lithuania: "LT",
  luxembourg: "LU",
  malta: "MT",
  netherlands: "NL",
  poland: "PL",
  portugal: "PT",
  romania: "RO",
  slovakia: "SK",
  slovenia: "SI",
  spain: "ES",
  sweden: "SE"
};

const countryNames = {
  austria: "Austria",
  belgium: "Belgium",
  bulgaria: "Bulgaria",
  croatia: "Croatia",
  cyprus: "Cyprus",
  czechia: "Czechia",
  denmark: "Denmark",
  estonia: "Estonia",
  finland: "Finland",
  france: "France",
  germany: "Germany",
  greece: "Greece",
  hungary: "Hungary",
  ireland: "Ireland",
  italy: "Italy",
  latvia: "Latvia",
  lithuania: "Lithuania",
  luxembourg: "Luxembourg",
  malta: "Malta",
  netherlands: "Netherlands",
  poland: "Poland",
  portugal: "Portugal",
  romania: "Romania",
  slovakia: "Slovakia",
  slovenia: "Slovenia",
  spain: "Spain",
  sweden: "Sweden"
};

const countryAliases = {
  belgium: ["belgium", "flemish", "wallonia", "walloon", "flanders"],
  czechia: ["czechia", "czech republic", "czech"],
  germany: ["germany", "german"],
  greece: ["greece", "greek"],
  ireland: ["ireland", "irish"],
  netherlands: ["netherlands", "dutch"],
  slovakia: ["slovakia", "slovak"],
  slovenia: ["slovenia", "slovenian"],
  spain: ["spain", "spanish"],
  sweden: ["sweden", "swedish"],
  finland: ["finland", "finnish"],
  poland: ["poland", "polish"],
  france: ["france", "french"],
  italy: ["italy", "italian"],
  portugal: ["portugal", "portuguese"],
  romania: ["romania", "romanian"],
  austria: ["austria", "austrian"],
  denmark: ["denmark", "danish"],
  estonia: ["estonia", "estonian"],
  latvia: ["latvia", "latvian"],
  lithuania: ["lithuania", "lithuanian"],
  luxembourg: ["luxembourg", "luxembourgish"],
  malta: ["malta", "maltese"],
  cyprus: ["cyprus", "cypriot"],
  croatia: ["croatia", "croatian"],
  hungary: ["hungary", "hungarian"],
  bulgaria: ["bulgaria", "bulgarian"]
};

const countryKeywords = {
  belgium: ["nitrates", "dairy", "livestock"],
  denmark: ["pig", "pigmeat", "dairy", "nutrient", "water"],
  finland: ["milk", "cereals", "food security", "peat"],
  france: ["wine", "cereals", "livestock", "organic"],
  germany: ["livestock", "dairy", "cereals", "nitrogen"],
  greece: ["olive", "water", "irrigation", "sheep"],
  ireland: ["dairy", "beef", "nitrates", "methane"],
  italy: ["olive", "wine", "fruit", "organic"],
  netherlands: ["nitrogen", "livestock", "dairy", "horticulture"],
  poland: ["cereals", "poultry", "dairy", "grain"],
  portugal: ["drought", "water", "wine", "fruit"],
  romania: ["cereals", "grain", "oilseed", "livestock"],
  spain: ["drought", "irrigation", "olive", "fruit", "vegetables"],
  sweden: ["milk", "cereals", "food security", "livestock"]
};

const officialSources = [
  {
    label: "European Parliament food and agriculture topic",
    url: "https://www.europarl.europa.eu/topics/en/topic/food-and-agriculture",
    hrefIncludes: ["/topics/en/article/", "/news/en/"]
  },
  {
    label: "European Parliament AGRI committee",
    url: "https://www.europarl.europa.eu/committees/en/agri/home/highlights",
    hrefIncludes: ["/committees/en/product/product-details/", "/news/en/press-room/"]
  },
  {
    label: "European Commission agriculture",
    url: "https://agriculture.ec.europa.eu/index_en",
    hrefIncludes: ["/media/news/", "/news/"]
  }
];

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(payload));
}

function decodeHtml(text) {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&ndash;/g, "-")
    .replace(/&mdash;/g, "-")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function stripHtml(text) {
  return decodeHtml(
    text
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
  );
}

function resolveUrl(baseUrl, maybeRelative) {
  try {
    return new URL(maybeRelative, baseUrl).toString();
  } catch {
    return null;
  }
}

function extractDate(context) {
  const text = stripHtml(context);
  const namedDate = text.match(/\b\d{1,2}\s+[A-Z][a-z]+\s+20\d{2}\b/);
  if (namedDate) return namedDate[0];

  const numericDate = text.match(/\b\d{2}-\d{2}-20\d{2}\b/);
  if (numericDate) return numericDate[0];

  return "Official update";
}

function extractNote(context, title) {
  const text = stripHtml(context);
  if (!text) return "Latest official agriculture item.";

  let note = text.replace(title, "").trim();
  if (note.length > 220) {
    note = `${note.slice(0, 217).trim()}...`;
  }

  return note || "Latest official agriculture item.";
}

function isUsefulTitle(title) {
  if (!title || title.length < 12 || title.length > 180) return false;

  const blocked = [
    "European Parliament",
    "Committee on Agriculture and Rural Development",
    "Latest news",
    "Highlights",
    "Home",
    "Menu",
    "View all",
    "Sign up",
    "Subscribe to the RSS feed",
    "All Committees Top Page",
    "Share this page"
  ];

  return !blocked.includes(title);
}

function extractItemsFromHtml(html, source) {
  const items = [];
  const seen = new Set();
  const anchorRegex = /<a[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;

  for (const match of html.matchAll(anchorRegex)) {
    const href = match[1];
    if (!source.hrefIncludes.some((pattern) => href.includes(pattern))) continue;

    const title = stripHtml(match[2]);
    if (!isUsefulTitle(title)) continue;

    const url = resolveUrl(source.url, href);
    if (!url || seen.has(url)) continue;

    const start = Math.max(0, match.index - 260);
    const end = Math.min(html.length, match.index + match[0].length + 700);
    const context = html.slice(start, end);

    items.push({
      title,
      note: extractNote(context, title),
      date: extractDate(context),
      url,
      source: source.label
    });

    seen.add(url);
    if (items.length >= 12) break;
  }

  return items;
}

function scoreItem(item, countryId) {
  const haystack = `${item.title} ${item.note}`.toLowerCase();
  const aliases = countryAliases[countryId] ?? [countryNames[countryId]?.toLowerCase() ?? countryId];
  const keywords = countryKeywords[countryId] ?? [];
  let score = 0;

  for (const alias of aliases) {
    if (alias && haystack.includes(alias)) score += 8;
  }

  for (const keyword of keywords) {
    if (haystack.includes(keyword)) score += 2;
  }

  if (haystack.includes("agriculture") || haystack.includes("farm")) score += 1;
  if (haystack.includes("cap")) score += 1;

  return score;
}

async function fetchOfficialItems() {
  const results = await Promise.all(
    officialSources.map(async (source) => {
      try {
        const response = await fetch(source.url, {
          headers: {
            "User-Agent": "Mozilla/5.0 Codex EU Agri Toolbox"
          }
        });

        if (!response.ok) return [];
        const html = await response.text();
        return extractItemsFromHtml(html, source);
      } catch {
        return [];
      }
    })
  );

  return results.flat();
}

function getOrderedCategories(dataset, dimensionName) {
  const dimension = dataset?.dimension?.[dimensionName];
  if (!dimension?.category?.index) return [];
  const labels = dimension.category.label ?? {};

  return Object.entries(dimension.category.index)
    .sort((a, b) => a[1] - b[1])
    .map(([code, position]) => ({
      code,
      position,
      label: labels[code] ?? code
    }));
}

function pickDimensionName(dataset, candidates) {
  return candidates.find((name) => dataset?.id?.includes(name)) ?? null;
}

function pickObservationCode(entries, options = {}) {
  const {
    exactCodes = [],
    labelIncludes = [],
    excludeCodes = [],
    fallbackFirst = true
  } = options;

  for (const code of exactCodes) {
    const match = entries.find((entry) => entry.code === code);
    if (match) return match.code;
  }

  for (const phrase of labelIncludes) {
    const lowerPhrase = phrase.toLowerCase();
    const match = entries.find((entry) => entry.label.toLowerCase().includes(lowerPhrase));
    if (match) return match.code;
  }

  if (!fallbackFirst) return null;

  return entries.find((entry) => !excludeCodes.includes(entry.code))?.code ?? null;
}

function getObservationValue(dataset, selector) {
  if (!dataset?.id || !dataset?.size || !dataset?.value) return null;

  const indices = dataset.id.map((dimensionName) => {
    const categoryIndex = dataset.dimension?.[dimensionName]?.category?.index ?? {};
    const selectedCode = selector[dimensionName];
    if (selectedCode == null || !(selectedCode in categoryIndex)) return null;
    return categoryIndex[selectedCode];
  });

  if (indices.some((value) => value == null)) return null;

  let flatIndex = 0;
  for (let index = 0; index < indices.length; index += 1) {
    let stride = 1;
    for (let next = index + 1; next < dataset.size.length; next += 1) {
      stride *= dataset.size[next];
    }
    flatIndex += indices[index] * stride;
  }

  return dataset.value[String(flatIndex)] ?? null;
}

function buildSeriesPoints(dataset, selector) {
  const timeDimension = pickDimensionName(dataset, ["time"]);
  if (!timeDimension) return [];

  const timeEntries = getOrderedCategories(dataset, timeDimension);
  return timeEntries
    .map((timeEntry) => {
      const value = getObservationValue(dataset, {
        ...selector,
        [timeDimension]: timeEntry.code
      });

      if (typeof value !== "number" || Number.isNaN(value)) return null;

      return {
        period: timeEntry.code,
        label: timeEntry.label,
        value: Number(value)
      };
    })
    .filter(Boolean);
}

function trimSeries(points, count = 12) {
  return points.slice(Math.max(0, points.length - count));
}

function buildSeriesSummary({ key, title, datasetCode, unitLabel, points, note }) {
  if (!points.length) return null;

  const trimmedPoints = trimSeries(points, key === "foodSpendShare" ? 10 : 12);
  const latest = trimmedPoints.at(-1);
  const previous = trimmedPoints.at(-2);
  const change = previous ? Number((latest.value - previous.value).toFixed(1)) : null;

  return {
    key,
    title,
    datasetCode,
    unitLabel,
    period: latest.label || latest.period,
    latestValue: Number(latest.value.toFixed(1)),
    change,
    note,
    points: trimmedPoints
  };
}

async function fetchEurostatDataset(datasetCode, params) {
  const url = new URL(
    `https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/${datasetCode}`
  );

  url.searchParams.set("lang", "EN");
  for (const [key, value] of Object.entries(params)) {
    if (value == null) continue;
    url.searchParams.set(key, value);
  }

  const response = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 Codex EU Agri Toolbox"
    }
  });

  if (!response.ok) {
    throw new Error(`Eurostat request failed for ${datasetCode} (${response.status})`);
  }

  return response.json();
}

async function buildEurostatPayload(countryId) {
  const cached = eurostatCache.get(countryId);
  if (cached && Date.now() - cached.cachedAt < cacheTtlMs) {
    return cached.payload;
  }

  const geo = countryGeoCodes[countryId];
  if (!geo) {
    throw new Error("No Eurostat geo code for country.");
  }

  const hicpDataset = await fetchEurostatDataset("prc_hicp_manr", { geo });
  const hicpUnitDim = pickDimensionName(hicpDataset, ["unit"]);
  const hicpFoodDim = pickDimensionName(hicpDataset, ["coicop"]);
  const hicpSeries = hicpUnitDim && hicpFoodDim
    ? buildSeriesPoints(hicpDataset, {
        [hicpUnitDim]: pickObservationCode(getOrderedCategories(hicpDataset, hicpUnitDim), {
          exactCodes: ["RCH_A"],
          labelIncludes: ["annual rate of change"]
        }),
        [hicpFoodDim]: pickObservationCode(getOrderedCategories(hicpDataset, hicpFoodDim), {
          exactCodes: ["CP01"],
          labelIncludes: ["food and non-alcoholic beverages"]
        }),
        geo
      })
    : [];

  const outputDataset = await fetchEurostatDataset("apri_pi20_outq", { geo });
  const outputUnitDim = pickDimensionName(outputDataset, ["unit"]);
  const outputProductDim = outputDataset.id.find(
    (dimensionName) => !["freq", "unit", "geo", "time"].includes(dimensionName)
  );
  const outputSeries = outputUnitDim && outputProductDim
    ? buildSeriesPoints(outputDataset, {
        [outputUnitDim]: pickObservationCode(getOrderedCategories(outputDataset, outputUnitDim), {
          exactCodes: ["I15"],
          labelIncludes: ["index 2015=100", "index"]
        }),
        [outputProductDim]: pickObservationCode(getOrderedCategories(outputDataset, outputProductDim), {
          exactCodes: ["TOT"],
          labelIncludes: ["total", "total agricultural output", "agricultural output"]
        }),
        geo
      })
    : [];

  const inputDataset = await fetchEurostatDataset("apri_pi20_inq", { geo });
  const inputUnitDim = pickDimensionName(inputDataset, ["unit"]);
  const inputProductDim = inputDataset.id.find(
    (dimensionName) => !["freq", "unit", "geo", "time"].includes(dimensionName)
  );
  const inputSeries = inputUnitDim && inputProductDim
    ? buildSeriesPoints(inputDataset, {
        [inputUnitDim]: pickObservationCode(getOrderedCategories(inputDataset, inputUnitDim), {
          exactCodes: ["I15"],
          labelIncludes: ["index 2015=100", "index"]
        }),
        [inputProductDim]: pickObservationCode(getOrderedCategories(inputDataset, inputProductDim), {
          exactCodes: ["TOT"],
          labelIncludes: [
            "goods and services currently consumed in agriculture",
            "means of production currently consumed",
            "total"
          ]
        }),
        geo
      })
    : [];

  const expenditureDataset = await fetchEurostatDataset("nama_10_co3_p3", { geo });
  const expenditureUnitDim = pickDimensionName(expenditureDataset, ["unit"]);
  const expenditureItemDim = expenditureDataset.id.find(
    (dimensionName) => !["unit", "geo", "time"].includes(dimensionName)
  );
  const expenditureSeries = expenditureUnitDim && expenditureItemDim
    ? buildSeriesPoints(expenditureDataset, {
        [expenditureUnitDim]: pickObservationCode(
          getOrderedCategories(expenditureDataset, expenditureUnitDim),
          {
            exactCodes: ["PC"],
            labelIncludes: ["percentage", "share"]
          }
        ),
        [expenditureItemDim]: pickObservationCode(
          getOrderedCategories(expenditureDataset, expenditureItemDim),
          {
            labelIncludes: ["food and non-alcoholic beverages", "food and non alcoholic beverages"]
          }
        ),
        geo
      })
    : [];

  const series = [
    buildSeriesSummary({
      key: "foodInflation",
      title: "Food inflation",
      datasetCode: "prc_hicp_manr",
      unitLabel: "Annual rate (%)",
      points: hicpSeries,
      note: "HICP annual rate for food and non-alcoholic beverages."
    }),
    buildSeriesSummary({
      key: "agriOutputPrices",
      title: "Agricultural output prices",
      datasetCode: "apri_pi20_outq",
      unitLabel: "Index (2015=100)",
      points: outputSeries,
      note: "Quarterly farm-gate output price index."
    }),
    buildSeriesSummary({
      key: "agriInputPrices",
      title: "Agricultural input prices",
      datasetCode: "apri_pi20_inq",
      unitLabel: "Index (2015=100)",
      points: inputSeries,
      note: "Quarterly index for goods and services currently consumed in agriculture."
    }),
    buildSeriesSummary({
      key: "foodSpendShare",
      title: "Household food spend share",
      datasetCode: "nama_10_co3_p3",
      unitLabel: "Share of expenditure (%)",
      points: expenditureSeries,
      note: "Household expenditure share for food and non-alcoholic beverages."
    })
  ].filter(Boolean);

  const payload = {
    country: countryId,
    geo,
    updatedAt: new Date().toISOString(),
    sourceLabel: "Eurostat Statistics API",
    series
  };

  eurostatCache.set(countryId, { cachedAt: Date.now(), payload });
  return payload;
}

async function buildEurostatDebugPayload(countryId) {
  const geo = countryGeoCodes[countryId];
  const datasetCodes = ["prc_hicp_manr", "apri_pi20_outq", "apri_pi20_inq", "nama_10_co3_p3"];
  const datasets = [];

  for (const datasetCode of datasetCodes) {
    const dataset = await fetchEurostatDataset(datasetCode, { geo });
    datasets.push({
      datasetCode,
      id: dataset.id,
      size: dataset.size,
      dimensions: Object.fromEntries(
        dataset.id.map((dimensionName) => [
          dimensionName,
          getOrderedCategories(dataset, dimensionName).slice(0, 20)
        ])
      )
    });
  }

  return {
    country: countryId,
    geo,
    updatedAt: new Date().toISOString(),
    datasets
  };
}

async function buildNewsPayload(countryId) {
  const cached = newsCache.get(countryId);
  if (cached && Date.now() - cached.cachedAt < cacheTtlMs) {
    return cached.payload;
  }

  const allItems = await fetchOfficialItems();
  const ranked = allItems
    .map((item, index) => ({
      ...item,
      score: scoreItem(item, countryId),
      order: index
    }))
    .sort((a, b) => b.score - a.score || a.order - b.order);

  const topItems = ranked.slice(0, 5).map(({ score, order, ...item }) => item);
  const payload = {
    country: countryId,
    updatedAt: new Date().toISOString(),
    sourceLabel: "European Parliament and European Commission official pages",
    items: topItems
  };

  newsCache.set(countryId, { cachedAt: Date.now(), payload });
  return payload;
}

async function serveFile(requestPath, response) {
  const safePath = requestPath === "/" ? "/index.html" : requestPath;
  const normalizedPath = path
    .normalize(safePath)
    .replace(/^(\.\.[/\\])+/, "")
    .replace(/^[/\\]+/, "");
  const filePath = path.join(__dirname, normalizedPath);

  if (!filePath.startsWith(__dirname)) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }

  try {
    const bytes = await readFile(filePath);
    const contentType = mimeTypes[path.extname(filePath).toLowerCase()] ?? "application/octet-stream";
    response.writeHead(200, { "Content-Type": contentType });
    response.end(bytes);
  } catch {
    response.writeHead(404);
    response.end("Not found");
  }
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host}`);

  if (url.pathname === "/health" || url.pathname === "/api/health") {
    sendJson(response, 200, {
      status: "ok",
      app: "EU Agri Policy Toolbox",
      updatedAt: new Date().toISOString()
    });
    return;
  }

  if (url.pathname === "/api/news") {
    const countryId = url.searchParams.get("country") ?? "france";

    if (!countryNames[countryId]) {
      sendJson(response, 400, { error: "Unknown country." });
      return;
    }

    try {
      const payload = await buildNewsPayload(countryId);
      sendJson(response, 200, payload);
    } catch {
      sendJson(response, 500, { error: "Could not load official news right now." });
    }
    return;
  }

  if (url.pathname === "/api/eurostat") {
    const countryId = url.searchParams.get("country") ?? "france";
    const debug = url.searchParams.get("debug") === "1";

    if (countryId !== "france") {
      sendJson(response, 400, {
        error: "The Eurostat pilot is currently wired for France only."
      });
      return;
    }

    try {
      const payload = debug
        ? await buildEurostatDebugPayload(countryId)
        : await buildEurostatPayload(countryId);
      sendJson(response, 200, payload);
    } catch (error) {
      sendJson(response, 500, {
        error: "Could not load Eurostat data right now.",
        detail: error instanceof Error ? error.message : String(error)
      });
    }
    return;
  }

  await serveFile(url.pathname, response);
});

server.listen(port, () => {
  console.log(`EU Agri Policy Toolbox running at http://localhost:${port}`);
});

import { comparisonExpansion } from "./comparison-expansion.js";
// World Bank AG.SRF.TOTL.K2 (surface area, sq. km), 2024 observations,
// retrieved 2026-12-16 from api.worldbank.org; see
// docs/worldbank-source-snapshot.json. Canada excluded pending source
// discrepancy review. Item order is load-bearing: pair page URLs use
// earlier-vs-later order, so append new countries instead of reordering.
export const categories = {
  area: {
    label: "Country area",
    unit: "km²",
    dimension: "surface area",
    note: "Equal-area squares, not geographic outlines. Square area is proportional to country surface area, including inland water. World Bank 2024 observations.",
    source: "https://data.worldbank.org/indicator/AG.SRF.TOTL.K2",
    items: [
      ["kor", "South Korea", 100460],
      ["jpn", "Japan", 377974.71],
      ["deu", "Germany", 357680],
      ["ind", "India", 3287263],
      ["aus", "Australia", 7741220],
      ["bra", "Brazil", 8510420],
      ["usa", "United States", 9831510],
      ["chn", "China", 9562910],
      ["rus", "Russia", 17125190],
      ["prk", "North Korea", 120540],
      ["vnm", "Vietnam", 331338.31],
      ["tha", "Thailand", 513115],
      ["idn", "Indonesia", 1916906.8],
      ["phl", "Philippines", 300000],
      ["mys", "Malaysia", 330534],
      ["sgp", "Singapore", 735.6],
      ["gbr", "United Kingdom", 243610],
      ["fra", "France", 606410],
      ["ita", "Italy", 302070],
      ["esp", "Spain", 505981.25],
      ["mex", "Mexico", 1957193.9],
      ["tur", "Türkiye", 785350],
      ["sau", "Saudi Arabia", 2149690],
      ["mng", "Mongolia", 1564115.746],
    ],
  },
  space: {
    label: "Planet diameter",
    unit: "km",
    dimension: "equatorial diameter",
    note: "Circles compare equatorial diameters from the NASA Planetary Fact Sheet. Distances, rings, surface details and volumes are not represented. Values are rounded reference measurements.",
    source: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/",
    items: [
      ["mercury", "Mercury", 4879],
      ["venus", "Venus", 12104],
      ["earth", "Earth", 12756],
      ["mars", "Mars", 6792],
      ["jupiter", "Jupiter", 142984],
      ["saturn", "Saturn", 120536],
      ["uranus", "Uranus", 51118],
      ["neptune", "Neptune", 49528],
    ],
  },
  height: {
    label: "Landmark height",
    unit: "m",
    dimension: "height",
    note: "Bars compare published heights, not building silhouettes or volumes. Eiffel Tower height includes its antenna; Burj Khalifa uses architectural height. A custom height is your own reference value.",
    source: "https://www.toureiffel.paris/en/the-monument/key-figures",
    items: [
      ["eiffel", "Eiffel Tower", 330],
      ["burj", "Burj Khalifa", 828],
      ["person", "Example person", 1.75],
    ],
  },
};
Object.assign(categories, {
  "length": {
    "label": "Length units",
    "unit": "m",
    "dimension": "length",
    "items": [
      [
        "mm",
        "1 mm",
        0.001
      ],
      [
        "cm",
        "1 cm",
        0.01
      ],
      [
        "dm",
        "1 dm",
        0.1
      ],
      [
        "m",
        "1 m",
        1
      ],
      [
        "dam",
        "1 dam",
        10
      ],
      [
        "km",
        "1 km",
        1000
      ]
    ],
    "note": "Bars compare exact metric lengths in metres; they are not area comparisons.",
    "source": "https://www.bipm.org/en/publications/si-brochure",
    "sourceLabel": "BIPM · SI Brochure"
  },
  "mass": {
    "label": "Mass units",
    "unit": "g",
    "dimension": "mass",
    "items": [
      [
        "mg",
        "1 mg",
        0.001
      ],
      [
        "cg",
        "1 cg",
        0.01
      ],
      [
        "dg",
        "1 dg",
        0.1
      ],
      [
        "g",
        "1 g",
        1
      ],
      [
        "hg",
        "1 hg",
        100
      ],
      [
        "kg",
        "1 kg",
        1000
      ]
    ],
    "note": "Bars compare mass in grams, not the physical sizes of objects. Metric prefixes are exact powers of ten.",
    "source": "https://www.bipm.org/en/publications/si-brochure",
    "sourceLabel": "BIPM · SI Brochure"
  },
  "duration": {
    "label": "Time units",
    "unit": "s",
    "dimension": "duration",
    "items": [
      [
        "second",
        "1 second",
        1
      ],
      [
        "minute",
        "1 minute",
        60
      ],
      [
        "hour",
        "1 hour",
        3600
      ],
      [
        "day",
        "1 day",
        86400
      ],
      [
        "week",
        "1 week",
        604800
      ]
    ],
    "note": "Bars compare elapsed durations. A day means exactly 24 hours and a week means seven such days, not a calendar interval across clock changes.",
    "source": "https://www.bipm.org/en/publications/si-brochure",
    "sourceLabel": "BIPM · SI Brochure"
  },
  "volume": {
    "label": "Volume units",
    "unit": "L",
    "dimension": "volume",
    "items": [
      [
        "ml",
        "1 mL",
        0.001
      ],
      [
        "cl",
        "1 cL",
        0.01
      ],
      [
        "dl",
        "1 dL",
        0.1
      ],
      [
        "l",
        "1 L",
        1
      ],
      [
        "kl",
        "1 kL",
        1000
      ]
    ],
    "note": "Bars compare volume in litres, not container silhouettes. One litre equals one cubic decimetre.",
    "source": "https://www.bipm.org/en/publications/si-brochure",
    "sourceLabel": "BIPM · SI Brochure"
  }
});
Object.assign(categories, comparisonExpansion);

export function measures(a, b, category) {
  if (!Number.isFinite(a) || !Number.isFinite(b) || a <= 0 || b <= 0)
    throw Error("Choose positive, finite measurements.");
  const max = Math.max(a, b),
    power = category === "area" ? 0.5 : 1;
  return {
    ratio: a / b,
    aScale: (a / max) ** power,
    bScale: (b / max) ** power,
  };
}

// ISO 3166-1 alpha-2 codes for Intl.DisplayNames localization of the
// country items above (en/ko/ja/es names come from the platform, so new
// countries need no message entries). Shared by app.js and build.mjs.
export const countryCodes = {
  kor: "KR",
  jpn: "JP",
  deu: "DE",
  ind: "IN",
  aus: "AU",
  bra: "BR",
  usa: "US",
  chn: "CN",
  rus: "RU",
  prk: "KP",
  vnm: "VN",
  tha: "TH",
  idn: "ID",
  phl: "PH",
  mys: "MY",
  sgp: "SG",
  gbr: "GB",
  fra: "FR",
  ita: "IT",
  esp: "ES",
  mex: "MX",
  tur: "TR",
  sau: "SA",
  mng: "MN",
};

// Country pair pages are published for demand combinations only: every
// Korea-vs-X pair, the pairs among the original seven countries (existing
// URLs), and the major-country pairs below. All 24 countries stay
// selectable in the tool itself; unpublished combinations work through
// the picker and shared links without minting hundreds of thin pages.
const legacyCountryIds = new Set(["kor", "jpn", "deu", "ind", "aus", "bra", "usa"]);
const majorCountryPairs = new Set(
  [
    ["jpn", "chn"],
    ["chn", "ind"],
    ["usa", "chn"],
    ["usa", "rus"],
    ["chn", "rus"],
    ["prk", "chn"],
    ["prk", "rus"],
    ["jpn", "rus"],
    ["deu", "fra"],
    ["gbr", "fra"],
    ["deu", "gbr"],
    ["esp", "fra"],
    ["fra", "ita"],
    ["vnm", "tha"],
    ["idn", "mys"],
    ["aus", "idn"],
    ["usa", "mex"],
    ["bra", "mex"],
    ["sau", "tur"],
    ["ind", "idn"],
  ].map((pair) => pair.slice().sort().join("-")),
);
export function isPublishedCountryPair(a, b) {
  return (
    a === "kor" ||
    b === "kor" ||
    (legacyCountryIds.has(a) && legacyCountryIds.has(b)) ||
    majorCountryPairs.has([a, b].sort().join("-"))
  );
}

// Human-readable ratio: about two significant figures instead of eight
// decimals (0.26578498 -> 0.27, 3.7627 -> 3.8, 170.47 -> 170). The sourced
// values in the table stay exact; only the displayed ratio is rounded.
function roundedRatio(ratio) {
  if (ratio >= 10000) return Number(ratio.toPrecision(3));
  if (ratio >= 100) return Math.round(ratio);
  if (ratio >= 1) return Math.round(ratio * 10) / 10;
  return Number(ratio.toPrecision(2));
}
export function ratioNeedsApprox(ratio) {
  if (!Number.isFinite(ratio) || ratio <= 0) return false;
  return Math.abs(roundedRatio(ratio) - ratio) > 1e-12 * Math.max(1, ratio);
}
const superscripts = {
  "-": "⁻",
  0: "⁰",
  1: "¹",
  2: "²",
  3: "³",
  4: "⁴",
  5: "⁵",
  6: "⁶",
  7: "⁷",
  8: "⁸",
  9: "⁹",
};
export function formatRatio(ratio, locale = "en") {
  if (!Number.isFinite(ratio) || ratio <= 0)
    throw Error("Choose positive, finite measurements.");
  if (ratio < 0.0001 || ratio >= 1e12) {
    let exponent = Math.floor(Math.log10(ratio));
    let mantissa = Math.round((ratio / 10 ** exponent) * 10) / 10;
    if (mantissa >= 10) {
      mantissa = 1;
      exponent += 1;
    }
    const mantissaText = mantissa.toLocaleString(locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    const exponentText = String(exponent)
      .split("")
      .map((digit) => superscripts[digit])
      .join("");
    return `${mantissaText}×10${exponentText}`;
  }
  const rounded = roundedRatio(ratio);
  // 0.995 would round to 1, which reads as "the same size"; cap it.
  if (ratio < 1 && rounded >= 1)
    return (0.99).toLocaleString(locale, { maximumFractionDigits: 2 });
  return rounded.toLocaleString(
    locale,
    ratio < 1
      ? { maximumSignificantDigits: 2 }
      : { maximumFractionDigits: ratio >= 100 ? 0 : 1 },
  );
}

import { scienceComparisons } from "./science-comparisons.js";
Object.assign(categories, scienceComparisons);

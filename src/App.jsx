import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line as ReLine,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ComposableMap, Geographies, Geography, Marker, Line, Annotation } from "react-simple-maps";
import {
  ArrowRight,
  BarChart3,
  Building2,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  Euro,
  Factory,
  Flame,
  Globe2,
  Landmark,
  Layers3,
  Lightbulb,
  MapPinned,
  MousePointer2,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";

const C = {
  navy: "#071B4E",
  blue: "#0B4FB3",
  mid: "#3F7DDC",
  pale: "#EAF2FF",
  gold: "#F3B21A",
  cyan: "#10B7B8",
  orange: "#F06423",
  red: "#D22B2B",
  green: "#0C9B63",
  ink: "#0A1633",
};

// Natural Earth countries via world-atlas. react-simple-maps reads this TopoJSON directly.
// For production, download this JSON into /public/maps/countries-110m.json and replace the URL with a local path.
const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const slides = [
  { id: "architecture", title: "Scale & Architecture", icon: Landmark },
  { id: "macro", title: "Macro Pulse", icon: BarChart3 },
  { id: "single", title: "Single Market", icon: Layers3 },
  { id: "competitive", title: "Competitiveness", icon: Zap },
  { id: "russia", title: "Russia Reset", icon: Flame },
];

const euroArea = new Set([
  "Austria", "Belgium", "Croatia", "Cyprus", "Estonia", "Finland", "France", "Germany", "Greece", "Ireland",
  "Italy", "Latvia", "Lithuania", "Luxembourg", "Malta", "Netherlands", "Portugal", "Slovakia", "Slovenia", "Spain",
  "Bulgaria",
]);

const euNonEuro = new Set([
  "Czechia", "Czech Republic", "Denmark", "Hungary", "Poland", "Romania", "Sweden",
]);

const euStates = new Set([...euroArea, ...euNonEuro]);

const countryAliases = {
  "Czech Republic": "Czechia",
  "Bosnia and Herz.": "Bosnia and Herzegovina",
  "Macedonia": "North Macedonia",
  "Dem. Rep. Congo": "Democratic Republic of the Congo",
  "United Kingdom": "United Kingdom",
  "Russia": "Russia",
  "Russian Federation": "Russia",
};

const countryInfo = {
  France: { code: "FR", type: "Euro-area state", gdp: "€2.9T", population: "68M", note: "Large domestic market and industrial base." },
  Germany: { code: "DE", type: "Euro-area state", gdp: "€4.1T", population: "84M", note: "Manufacturing anchor of the euro area." },
  Italy: { code: "IT", type: "Euro-area state", gdp: "€2.1T", population: "59M", note: "Major industrial and consumer economy." },
  Spain: { code: "ES", type: "Euro-area state", gdp: "€1.5T", population: "48M", note: "Services, tourism and renewables scale." },
  Netherlands: { code: "NL", type: "Euro-area state", gdp: "€1.0T", population: "18M", note: "Trade, logistics and financial hub." },
  Poland: { code: "PL", type: "EU, not euro area", gdp: "€0.8T", population: "37M", note: "Fast-growing CEE manufacturing hub." },
  Sweden: { code: "SE", type: "EU, not euro area", gdp: "€0.6T", population: "11M", note: "Innovation-heavy Nordic economy." },
  Romania: { code: "RO", type: "EU, not euro area", gdp: "€0.3T", population: "19M", note: "CEE growth and industrial integration." },
  Ireland: { code: "IE", type: "Euro-area state", gdp: "€0.5T", population: "5M", note: "Tech, pharma and FDI concentration." },
  Belgium: { code: "BE", type: "Euro-area state", gdp: "€0.6T", population: "12M", note: "EU institutional and logistics node." },
  Austria: { code: "AT", type: "Euro-area state", gdp: "€0.5T", population: "9M", note: "Central European financial and industrial link." },
  Finland: { code: "FI", type: "Euro-area state", gdp: "€0.3T", population: "6M", note: "Nordic technology and industrial economy." },
};

const capitalMarkers = [
  { name: "France", code: "FR", coordinates: [2.35, 48.86] },
  { name: "Germany", code: "DE", coordinates: [13.4, 52.52] },
  { name: "Italy", code: "IT", coordinates: [12.49, 41.9] },
  { name: "Spain", code: "ES", coordinates: [-3.7, 40.42] },
  { name: "Netherlands", code: "NL", coordinates: [4.9, 52.37] },
  { name: "Poland", code: "PL", coordinates: [21.01, 52.23] },
  { name: "Sweden", code: "SE", coordinates: [18.07, 59.33] },
  { name: "Romania", code: "RO", coordinates: [26.1, 44.43] },
  { name: "Ireland", code: "IE", coordinates: [-6.26, 53.35] },
  { name: "Belgium", code: "BE", coordinates: [4.35, 50.85] },
  { name: "Austria", code: "AT", coordinates: [16.37, 48.21] },
  { name: "Finland", code: "FI", coordinates: [24.94, 60.17] },
];

const energyNodes = [
  { name: "Norway", coordinates: [10.75, 59.91], color: C.blue },
  { name: "EU", coordinates: [8.5, 49.8], color: C.navy },
  { name: "Russia", coordinates: [37.62, 55.75], color: "#697386" },
  { name: "LNG", coordinates: [-9, 38.7], color: C.blue },
  { name: "North Africa", coordinates: [10.2, 34.2], color: C.blue },
];

const growthData = [
  { q: "Q1 24", ea: 0.4, eu: 0.3 },
  { q: "Q2 24", ea: 0.1, eu: 0.2 },
  { q: "Q3 24", ea: 0.3, eu: 0.3 },
  { q: "Q4 24", ea: 0.2, eu: 0.2 },
  { q: "Q1 25", ea: -0.1, eu: 0.0 },
  { q: "Q2 25", ea: -0.3, eu: -0.2 },
  { q: "Q3 25", ea: -0.1, eu: 0.0 },
  { q: "Q4 25", ea: 0.2, eu: 0.2 },
  { q: "Q1 26", ea: 0.1, eu: 0.2 },
];

const inflationData = [
  { m: "Apr 24", headline: 6.3, core: 2.5, energy: 7.7 },
  { m: "Jul 24", headline: 5.5, core: 2.3, energy: 6.4 },
  { m: "Oct 24", headline: 4.4, core: 2.1, energy: 4.0 },
  { m: "Jan 25", headline: 3.8, core: 2.2, energy: 2.9 },
  { m: "Apr 25", headline: 3.2, core: 2.2, energy: 2.0 },
  { m: "Jul 25", headline: 2.8, core: 2.1, energy: 1.8 },
  { m: "Oct 25", headline: 2.7, core: 2.0, energy: 1.7 },
  { m: "Jan 26", headline: 2.8, core: 2.0, energy: 1.9 },
  { m: "Apr 26", headline: 3.0, core: 1.9, energy: 2.4 },
];

const ecbData = [
  { m: "Jun 24", rate: 4.0 },
  { m: "Dec 24", rate: 3.5 },
  { m: "Jun 25", rate: 2.8 },
  { m: "Dec 25", rate: 2.0 },
  { m: "Apr 26", rate: 2.0 },
];

const singleMarketData = [
  { name: "Goods", value: 38, color: C.blue, text: "Common standards, customs union, scale in manufacturing and trade." },
  { name: "Services", value: 24, color: C.cyan, text: "Finance, transport, digital and professional services remain the next integration frontier." },
  { name: "Capital", value: 18, color: C.gold, text: "Capital markets are still fragmented; the Savings & Investments Union is the policy answer." },
  { name: "People", value: 20, color: "#78A9F7", text: "Labour mobility and mutual recognition support flexibility across the Union." },
];

const rdData = [
  { region: "EU", value: 2.2 },
  { region: "US", value: 3.6 },
  { region: "China", value: 4.9 },
];

const electricityData = [
  { region: "EU", value: 158 },
  { region: "US", value: 89 },
  { region: "China", value: 67 },
];

const vcData = [
  { region: "EU", value: 11 },
  { region: "US", value: 53 },
  { region: "China", value: 91 },
];

const russiaTrade = [
  { metric: "Exports to Russia", before: 96, after: 37, unit: "€B", drop: "-61%" },
  { metric: "Imports from Russia", before: 203, after: 20, unit: "€B", drop: "-90%" },
  { metric: "Russia share of EU imports", before: 9.2, after: 1.0, unit: "%", drop: "-8.2 pp" },
  { metric: "Energy deficit", before: 42.7, after: 3.3, unit: "€B", drop: "-92%" },
];

const macroScenarios = {
  Baseline: {
    tone: "Controlled energy shock, weak but positive growth, inflation above target in 2026 and gradual normalisation afterwards.",
    accent: C.blue,
    oil: "contained",
    gas: "contained",
    policy: "Hold / data-dependent",
    kpis: [
      { label: "2026 GDP", value: "0.9%", note: "ECB baseline" },
      { label: "2026 HICP", value: "2.6%", note: "headline inflation" },
      { label: "2026 Core", value: "2.3%", note: "ex-energy & food" },
    ],
    projections: [
      { year: "2025", gdp: 1.5, hicp: 2.1, core: 2.4, baseGdp: 1.5, baseHicp: 2.1 },
      { year: "2026", gdp: 0.9, hicp: 2.6, core: 2.3, baseGdp: 0.9, baseHicp: 2.6 },
      { year: "2027", gdp: 1.3, hicp: 2.0, core: 2.2, baseGdp: 1.3, baseHicp: 2.0 },
      { year: "2028", gdp: 1.4, hicp: 2.1, core: 2.1, baseGdp: 1.4, baseHicp: 2.1 },
    ],
    pressure: [
      { name: "Energy", value: 6.2 },
      { name: "Import prices", value: 4.3 },
      { name: "Wages", value: 3.4 },
      { name: "Productivity", value: 0.4 },
    ],
  },
  Adverse: {
    tone: "Energy prices peak materially higher; inflation is higher in 2026 while growth loses momentum through weaker demand and uncertainty.",
    accent: C.orange,
    oil: "$119/bbl",
    gas: "€87/MWh",
    policy: "Tightening risk",
    kpis: [
      { label: "2026 GDP", value: "0.6%", note: "lower than baseline" },
      { label: "2026 HICP", value: "3.5%", note: "+0.9pp vs baseline" },
      { label: "2026 Core", value: "2.4%", note: "limited pass-through" },
    ],
    projections: [
      { year: "2025", gdp: 1.5, hicp: 2.1, core: 2.4, baseGdp: 1.5, baseHicp: 2.1 },
      { year: "2026", gdp: 0.6, hicp: 3.5, core: 2.4, baseGdp: 0.9, baseHicp: 2.6 },
      { year: "2027", gdp: 1.2, hicp: 2.1, core: 2.7, baseGdp: 1.3, baseHicp: 2.0 },
      { year: "2028", gdp: 1.6, hicp: 1.6, core: 2.1, baseGdp: 1.4, baseHicp: 2.1 },
    ],
    pressure: [
      { name: "Energy", value: 8.7 },
      { name: "Inflation impulse", value: 3.5 },
      { name: "GDP drag", value: 0.3 },
      { name: "Core pressure", value: 2.7 },
    ],
  },
  Severe: {
    tone: "A stronger and more persistent energy shock creates stagflation risk: weak growth in 2026–27 and inflation staying far above target.",
    accent: C.red,
    oil: "$145/bbl",
    gas: "€106/MWh",
    policy: "Forceful response risk",
    kpis: [
      { label: "2026 GDP", value: "0.4%", note: "stall-speed economy" },
      { label: "2027 HICP", value: "4.8%", note: "persistent inflation" },
      { label: "2027 Core", value: "3.9%", note: "second-round effects" },
    ],
    projections: [
      { year: "2025", gdp: 1.5, hicp: 2.1, core: 2.4, baseGdp: 1.5, baseHicp: 2.1 },
      { year: "2026", gdp: 0.4, hicp: 4.4, core: 2.6, baseGdp: 0.9, baseHicp: 2.6 },
      { year: "2027", gdp: 0.9, hicp: 4.8, core: 3.9, baseGdp: 1.3, baseHicp: 2.0 },
      { year: "2028", gdp: 1.9, hicp: 2.8, core: 2.9, baseGdp: 1.4, baseHicp: 2.1 },
    ],
    pressure: [
      { name: "Energy", value: 10.6 },
      { name: "Inflation impulse", value: 4.8 },
      { name: "GDP drag", value: 0.5 },
      { name: "Core pressure", value: 3.9 },
    ],
  },
};

const macroActuals = [
  { label: "April 2026 HICP", value: "3.0%", note: "up from 2.6% in March" },
  { label: "Energy inflation", value: "10.9%", note: "largest component shock" },
  { label: "March unemployment", value: "6.2%", note: "euro area" },
  { label: "ECB deposit rate", value: "2.00%", note: "policy anchor" },
];

const singleMarketPanels = {
  Goods: {
    icon: Factory,
    accent: C.blue,
    title: "Goods: the most complete part of the Single Market",
    thesis: "Common product rules, mutual recognition and the customs union allow firms to treat Europe as one manufacturing and distribution platform.",
    metrics: [
      { label: "Core mechanism", value: "Standards", note: "one product, many markets" },
      { label: "Economic role", value: "Scale", note: "manufacturing and logistics" },
      { label: "Friction", value: "Compliance", note: "national implementation still matters" },
    ],
    outputs: {
      Consumers: "Lower search costs, wider product choice and stronger consumer protection across borders.",
      Companies: "Firms can spread fixed costs over a much larger addressable market.",
      Jobs: "Manufacturing, logistics and wholesale employment depend heavily on cross-border supply chains.",
      Trade: "Intra-EU trade is the operational proof that the Single Market works as an economic engine.",
    },
    bars: [
      { name: "Integration", value: 86 },
      { name: "Scale", value: 82 },
      { name: "Remaining friction", value: 44 },
    ],
  },
  Services: {
    icon: Building2,
    accent: C.cyan,
    title: "Services: the largest unfinished opportunity",
    thesis: "Services are central to value added, but cross-border provision still faces licensing, recognition and national-rule barriers.",
    metrics: [
      { label: "Core mechanism", value: "Access", note: "cross-border provision" },
      { label: "Economic role", value: "Value add", note: "finance, tech, professions" },
      { label: "Friction", value: "Rules", note: "licensing and recognition" },
    ],
    outputs: {
      Consumers: "More cross-border services mean better prices, digital access and professional choice.",
      Companies: "Service firms scale more slowly when each country behaves like a separate compliance market.",
      Jobs: "Labour-intensive services are the key channel from integration to employment quality.",
      Trade: "Services are the next frontier for raising intra-EU trade intensity.",
    },
    bars: [
      { name: "Integration", value: 54 },
      { name: "Scale", value: 70 },
      { name: "Remaining friction", value: 72 },
    ],
  },
  Capital: {
    icon: BarChart3,
    accent: C.gold,
    title: "Capital: savings are abundant, risk capital is fragmented",
    thesis: "Europe has deep savings, but capital markets are less integrated than the real economy, limiting late-stage funding and risk-sharing.",
    metrics: [
      { label: "Core mechanism", value: "Allocation", note: "savings → investment" },
      { label: "Economic role", value: "Funding", note: "scale-ups and infrastructure" },
      { label: "Policy answer", value: "SIU", note: "Savings & Investments Union" },
    ],
    outputs: {
      Consumers: "Households need better channels from bank deposits and savings into productive long-term investment.",
      Companies: "Fragmented capital markets make it harder for European firms to finance scale-up phases at home.",
      Jobs: "Capital depth determines whether innovative firms become large employers in Europe or abroad.",
      Trade: "Capital integration supports trade by financing expansion, inventory, infrastructure and innovation.",
    },
    bars: [
      { name: "Integration", value: 48 },
      { name: "Scale", value: 64 },
      { name: "Remaining friction", value: 78 },
    ],
  },
  People: {
    icon: Users,
    accent: "#78A9F7",
    title: "People: labour mobility and human-capital matching",
    thesis: "Free movement helps match workers with opportunities, but housing, language, qualification recognition and local services limit full mobility.",
    metrics: [
      { label: "Core mechanism", value: "Mobility", note: "work and residence" },
      { label: "Economic role", value: "Matching", note: "skills to vacancies" },
      { label: "Friction", value: "Recognition", note: "qualifications and housing" },
    ],
    outputs: {
      Consumers: "Mobile people expand choice: study, work, healthcare access and consumer rights across borders.",
      Companies: "Companies benefit when talent pools are European rather than purely national.",
      Jobs: "Free movement supports adjustment when demand shifts across regions and sectors.",
      Trade: "People flows reinforce business networks, services exports and cross-border entrepreneurship.",
    },
    bars: [
      { name: "Integration", value: 68 },
      { name: "Scale", value: 76 },
      { name: "Remaining friction", value: 56 },
    ],
  },
};

const russiaLayerConfig = {
  Energy: {
    accent: C.blue,
    title: "Energy flows",
    text: "Pipeline dependence fell sharply; LNG, Norway and North Africa became the visual resilience layer.",
    badges: ["LNG", "Norway", "North Africa", "Reduced Russia pipeline"],
  },
  Goods: {
    accent: C.gold,
    title: "Goods trade collapse",
    text: "The goods relationship moved from large two-way flows to a narrow residual channel shaped by sanctions and rerouting.",
    badges: ["Exports -61%", "Imports -90%", "Russia import share 1.0%"],
  },
  Sanctions: {
    accent: C.red,
    title: "Sanctions wall",
    text: "Restrictions act like a policy border: they do not just reduce volumes, they change counterparties, routes and permissible goods.",
    badges: ["Technology controls", "Energy restrictions", "Financial limits"],
  },
  "Trade Balance": {
    accent: C.green,
    title: "Balance repair",
    text: "The EU goods deficit with Russia narrowed sharply as energy imports collapsed faster than exports.",
    badges: ["Deficit €107B → €17B", "Improvement €90B", "Energy deficit €3.3B"],
  },
};

const sourceGroups = {
  general: [
    { label: "Eurostat — euro indicators", url: "https://ec.europa.eu/eurostat/news/euro-indicators" },
    { label: "ECB — data portal", url: "https://data.ecb.europa.eu/" },
    { label: "European Commission — Single Market", url: "https://commission.europa.eu/topics/single-market_en" },
  ],
  architecture: [
    { label: "European Commission — Single Market facts", url: "https://commission.europa.eu/topics/single-market_en" },
    { label: "Council of the EU — Single Market facts", url: "https://www.consilium.europa.eu/en/policies/the-eu-single-market-benefits-facts-and-figures/" },
    { label: "Eurostat — EU data", url: "https://ec.europa.eu/eurostat" },
  ],
  macro: [
    { label: "ECB — March 2026 staff projections", url: "https://www.ecb.europa.eu/press/projections/html/ecb.projections202603_ecbstaff~ebe291cd3d.en.html" },
    { label: "Eurostat — euro indicators", url: "https://ec.europa.eu/eurostat/news/euro-indicators" },
    { label: "ECB — monetary policy decisions", url: "https://www.ecb.europa.eu/press/govcdec/mopo/html/index.en.html" },
  ],
  singleMarket: [
    { label: "European Commission — Single Market", url: "https://commission.europa.eu/topics/single-market_en" },
    { label: "Council of the EU — Single Market benefits", url: "https://www.consilium.europa.eu/en/policies/the-eu-single-market-benefits-facts-and-figures/" },
  ],
  competitiveness: [
    { label: "European Commission — Draghi report", url: "https://commission.europa.eu/topics/eu-competitiveness/draghi-report_en" },
    { label: "European Commission — Competitiveness Compass", url: "https://commission.europa.eu/topics/eu-competitiveness/competitiveness-compass_en" },
    { label: "IEA — energy market data", url: "https://www.iea.org/" },
  ],
  russia: [
    { label: "Eurostat — EU trade with Russia", url: "https://ec.europa.eu/eurostat/statistics-explained/index.php?title=EU_trade_with_Russia_-_latest_developments" },
    { label: "European Commission — EU sanctions against Russia", url: "https://commission.europa.eu/topics/eu-solidarity-ukraine/eu-sanctions-against-russia-following-invasion-ukraine_en" },
    { label: "Council of the EU — sanctions against Russia", url: "https://www.consilium.europa.eu/en/policies/sanctions-against-russia/" },
  ],
  map: [
    { label: "react-simple-maps", url: "https://www.react-simple-maps.io/" },
    { label: "TopoJSON world-atlas", url: "https://github.com/topojson/world-atlas" },
  ],
};

function cx(...x) {
  return x.filter(Boolean).join(" ");
}

function normalizeName(name) {
  return countryAliases[name] || name;
}

function getGeoName(geo) {
  return normalizeName(geo?.properties?.name || geo?.properties?.NAME || geo?.properties?.ADMIN || geo?.id || "");
}

function getCountryFill(name, selectedName, hoverName, mode = "overview") {
  const n = normalizeName(name);
  const active = n === selectedName || n === hoverName;

  if (mode === "russia") {
    if (n === "Russia") return active ? "#9AA3B5" : "#D8DDE7";
    if (euStates.has(n)) return active ? C.navy : "#AFCBF4";
    if (["Norway", "United Kingdom", "Switzerland", "Turkey", "Ukraine", "Belarus", "Moldova", "Serbia", "Bosnia and Herzegovina", "North Macedonia", "Albania", "Montenegro"].includes(n)) return "#E4E9F2";
    return "#EEF2F7";
  }

  if (euroArea.has(n)) return active ? C.navy : C.blue;
  if (euNonEuro.has(n)) return active ? "#265FB9" : "#78A9F7";
  return active ? "#B8C1D4" : "#E4E9F2";
}

function formatNumber(v) {
  if (typeof v === "string") return v;
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(v);
}

function AnimatedNumber({ value, prefix = "", suffix = "", size = "text-6xl", decimals = 0 }) {
  return (
    <motion.div
      key={`${value}-${prefix}-${suffix}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={cx("font-black tracking-tight text-[#071B4E]", size)}
    >
      {prefix}
      {typeof value === "number" ? value.toFixed(decimals).replace(/\.0$/, "") : value}
      {suffix}
    </motion.div>
  );
}

function Card({ children, className = "", delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4, boxShadow: "0 20px 50px rgba(7,27,78,0.13)" }}
      className={cx(
        "rounded-[28px] border border-slate-200/80 bg-white/86 p-6 shadow-[0_12px_36px_rgba(7,27,78,0.08)] backdrop-blur-xl",
        className
      )}
    >
      {children}
    </motion.div>
  );
}

function Title({ kicker, title, subtitle }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55 }}
      className="mb-7 flex items-start justify-between gap-6"
    >
      <div>
        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-[#EAF2FF] px-4 py-2 text-sm font-bold uppercase tracking-[0.18em] text-[#0B4FB3]">
          <Sparkles size={16} /> {kicker}
        </div>
        <h1 className="max-w-5xl text-5xl font-black leading-[0.96] tracking-[-0.045em] text-[#071B4E] md:text-6xl">
          {title}
        </h1>
        {subtitle && <p className="mt-4 max-w-4xl text-lg font-medium leading-7 text-slate-600">{subtitle}</p>}
      </div>
      <div className="hidden shrink-0 rounded-3xl border border-[#F3B21A]/40 bg-white/80 px-5 py-4 text-right shadow-sm lg:block">
        <div className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Interactive board</div>
        <div className="mt-1 text-lg font-black text-[#071B4E]">Europe • EU • Eurozone</div>
      </div>
    </motion.div>
  );
}

function Nav({ active, setActive }) {
  return (
    <div className="fixed bottom-6 left-1/2 z-50 flex w-[min(1120px,calc(100vw-32px))] -translate-x-1/2 items-center justify-between gap-3 rounded-[30px] border border-white/70 bg-white/78 p-2 shadow-[0_18px_60px_rgba(7,27,78,0.18)] backdrop-blur-2xl">
      {slides.map((s, i) => {
        const Icon = s.icon;
        const is = i === active;
        return (
          <button
            key={s.id}
            onClick={() => setActive(i)}
            className={cx(
              "group relative flex min-w-0 flex-1 items-center justify-center gap-2 rounded-[22px] px-3 py-3 text-sm font-black transition-all",
              is ? "bg-[#071B4E] text-white shadow-lg" : "text-[#071B4E] hover:bg-[#EAF2FF]"
            )}
          >
            <Icon size={18} className={is ? "text-[#F3B21A]" : "text-[#0B4FB3]"} />
            <span className="hidden truncate md:inline">{s.title}</span>
            {is && (
              <motion.div
                layoutId="navGlow"
                className="absolute inset-x-8 -bottom-1 h-[3px] rounded-full bg-[#F3B21A]"
                transition={{ type: "spring", stiffness: 420, damping: 34 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

function Chrome({ active, setActive }) {
  return (
    <>
      <Nav active={active} setActive={setActive} />
      <button
        onClick={() => setActive((x) => Math.max(0, x - 1))}
        className="fixed left-6 top-1/2 z-50 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/70 bg-white/75 text-[#071B4E] shadow-lg backdrop-blur-xl disabled:opacity-30"
        disabled={active === 0}
      >
        <ChevronLeft />
      </button>
      <button
        onClick={() => setActive((x) => Math.min(slides.length - 1, x + 1))}
        className="fixed right-6 top-1/2 z-50 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-white/70 bg-white/75 text-[#071B4E] shadow-lg backdrop-blur-xl disabled:opacity-30"
        disabled={active === slides.length - 1}
      >
        <ChevronRight />
      </button>
    </>
  );
}

function EuropeOverviewMap({ selectedName, setSelectedName }) {
  const [hoverName, setHoverName] = useState(null);
  const profile = countryInfo[selectedName] || { code: selectedName?.slice(0, 2)?.toUpperCase(), type: euStates.has(selectedName) ? "EU member state" : "European country", gdp: "—", population: "—", note: "Country-level profile can be extended in the final deck." };

  return (
    <div className="h-full min-h-[560px] rounded-[34px] bg-gradient-to-br from-[#F7FAFF] via-white to-[#D9E8FF] p-5">
      <div className="relative h-[410px] overflow-hidden rounded-[28px] border border-white/70 bg-white/30">
        <div className="absolute inset-0 opacity-[0.16]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #071B4E 1px, transparent 0)", backgroundSize: "28px 28px" }} />

        <div className="absolute left-5 top-5 z-20 rounded-3xl border border-white/80 bg-white/88 p-4 shadow-lg backdrop-blur-xl">
          <div className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-[#071B4E]">Map legend</div>
          <div className="space-y-2 text-xs font-bold text-slate-700">
            <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-[#0B4FB3]" /> Euro-area state</div>
            <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-[#78A9F7]" /> EU, not euro area</div>
            <div className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-[#E4E9F2]" /> Non-EU / neighbours</div>
            <div className="flex items-center gap-2"><MousePointer2 size={14} /> Hover or click</div>
          </div>
        </div>

        <ComposableMap
          projection="geoAzimuthalEqualArea"
          projectionConfig={{ rotate: [-10, -52, 0], scale: 760 }}
          width={950}
          height={620}
          className="relative z-10 h-full w-full drop-shadow-sm"
        >
          <defs>
            <filter id="countryShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="6" stdDeviation="5" floodColor="#071B4E" floodOpacity="0.12" />
            </filter>
          </defs>
          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const name = getGeoName(geo);
                const isRelevant = name !== "Antarctica";
                const active = normalizeName(name) === selectedName || normalizeName(name) === hoverName;
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    onMouseEnter={() => setHoverName(normalizeName(name))}
                    onMouseLeave={() => setHoverName(null)}
                    onClick={() => setSelectedName(normalizeName(name))}
                    style={{
                      default: {
                        fill: getCountryFill(name, selectedName, hoverName),
                        stroke: "#FFFFFF",
                        strokeWidth: active ? 1.25 : 0.6,
                        outline: "none",
                        filter: active ? "url(#countryShadow)" : "none",
                        transition: "all 180ms ease",
                        cursor: isRelevant ? "pointer" : "default",
                      },
                      hover: {
                        fill: getCountryFill(name, selectedName, name),
                        stroke: "#F3B21A",
                        strokeWidth: 1.4,
                        outline: "none",
                        cursor: "pointer",
                      },
                      pressed: { outline: "none" },
                    }}
                  />
                );
              })
            }
          </Geographies>

          {capitalMarkers.map((m) => (
            <Marker key={m.name} coordinates={m.coordinates} onClick={() => setSelectedName(m.name)}>
              <motion.g whileHover={{ scale: 1.2 }} animate={{ scale: selectedName === m.name ? 1.18 : 1 }} style={{ cursor: "pointer" }}>
                <circle r={selectedName === m.name ? 7 : 4.5} fill={selectedName === m.name ? C.gold : "#FFFFFF"} stroke={C.navy} strokeWidth={2} />
                <text textAnchor="middle" y={-10} style={{ fontFamily: "Inter, sans-serif", fontSize: 11, fontWeight: 900, fill: C.navy, paintOrder: "stroke", stroke: "white", strokeWidth: 3 }}>
                  {m.code}
                </text>
              </motion.g>
            </Marker>
          ))}
        </ComposableMap>

        {hoverName && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute right-5 top-5 z-20 rounded-2xl border border-white/80 bg-white/90 px-4 py-3 text-sm font-black text-[#071B4E] shadow-lg backdrop-blur-xl"
          >
            {hoverName}
          </motion.div>
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={selectedName}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          className="mt-4 grid grid-cols-12 gap-4 rounded-[28px] border border-white/80 bg-white/92 p-4 shadow-xl backdrop-blur-xl"
        >
          <div className="col-span-12 md:col-span-3">
            <div className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">selected profile</div>
            <div className="mt-1 text-4xl font-black text-[#071B4E]">{profile.code || selectedName}</div>
          </div>
          <div className="col-span-6 rounded-2xl bg-[#F7FAFF] p-3 md:col-span-2">
            <div className="text-xs font-black text-slate-400">GDP</div>
            <div className="text-xl font-black text-[#071B4E]">{profile.gdp}</div>
          </div>
          <div className="col-span-6 rounded-2xl bg-[#F7FAFF] p-3 md:col-span-2">
            <div className="text-xs font-black text-slate-400">Population</div>
            <div className="text-xl font-black text-[#071B4E]">{profile.population}</div>
          </div>
          <div className="col-span-12 rounded-2xl bg-[#EAF2FF] p-3 text-sm font-black text-[#0B4FB3] md:col-span-2">{profile.type}</div>
          <div className="col-span-12 rounded-2xl bg-white p-3 text-sm font-semibold leading-5 text-slate-600 md:col-span-3">{profile.note}</div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function EuropeRussiaMap({ layer }) {
  const [hoverName, setHoverName] = useState(null);
  const [selectedFlow, setSelectedFlow] = useState({ layer: "Energy", text: null });
  const config = russiaLayerConfig[layer];
  const accent = config.accent;

  const layerText = selectedFlow.layer === layer && selectedFlow.text ? selectedFlow.text : config.text;

  const setFlowText = (text) => setSelectedFlow({ layer, text });

  const renderRoutes = () => {
    if (layer === "Energy") {
      return (
        <>
          <Line from={[37.62, 55.75]} to={[13.4, 52.52]} stroke={C.red} strokeWidth={3.5} strokeLinecap="round" strokeDasharray="8 7" markerEnd="url(#arrowRed)" onClick={() => setFlowText("Russian pipeline exposure was reduced or shut down; the old dependency channel is shown as a red dashed route.")} style={{ cursor: "pointer", filter: "url(#routeGlowRed)" }} />
          <Line from={[30.52, 50.45]} to={[16.37, 48.21]} stroke={C.red} strokeWidth={2.4} strokeLinecap="round" strokeDasharray="6 6" markerEnd="url(#arrowRed)" onClick={() => setFlowText("The Ukrainian transit route became a minimal and politically sensitive residual channel.")} style={{ cursor: "pointer" }} />
          <Line from={[10.75, 59.91]} to={[4.9, 52.37]} stroke={C.blue} strokeWidth={3.8} strokeLinecap="round" markerEnd="url(#arrowBlue)" onClick={() => setFlowText("Norwegian pipeline gas became a key stabiliser of Europe’s post-shock energy system.")} style={{ cursor: "pointer", filter: "url(#routeGlowBlue)" }} />
          <Line from={[-9, 38.7]} to={[2.35, 48.86]} stroke={C.blue} strokeWidth={3.4} strokeLinecap="round" markerEnd="url(#arrowBlue)" onClick={() => setFlowText("Global LNG increased flexibility, but tied import costs more directly to global gas competition.")} style={{ cursor: "pointer" }} />
          <Line from={[10.2, 34.2]} to={[12.49, 41.9]} stroke={C.blue} strokeWidth={3.0} strokeLinecap="round" markerEnd="url(#arrowBlue)" onClick={() => setFlowText("North African pipeline routes support diversification for Southern Europe.")} style={{ cursor: "pointer" }} />
        </>
      );
    }

    if (layer === "Goods") {
      return (
        <>
          <Line from={[8.5, 49.8]} to={[37.62, 55.75]} stroke={C.gold} strokeWidth={5} strokeLinecap="round" markerEnd="url(#arrowGold)" onClick={() => setFlowText("EU exports to Russia fell from about €96B to €37B: a large but not complete collapse.")} style={{ cursor: "pointer", filter: "url(#routeGlowGold)" }} />
          <Line from={[37.62, 54.2]} to={[12.5, 47.7]} stroke={C.red} strokeWidth={7} strokeLinecap="round" strokeDasharray="10 7" markerEnd="url(#arrowRed)" onClick={() => setFlowText("EU imports from Russia fell from about €203B to €20B as energy and sanctioned goods flows were cut.")} style={{ cursor: "pointer", opacity: 0.82 }} />
        </>
      );
    }

    if (layer === "Sanctions") {
      return (
        <>
          <Line from={[21.0, 59.4]} to={[26.1, 44.4]} stroke={C.red} strokeWidth={5} strokeLinecap="round" strokeDasharray="2 9" onClick={() => setFlowText("The eastern policy border is shown as a sanctions wall: financial, technology, dual-use and energy restrictions reshape flows.")} style={{ cursor: "pointer", filter: "url(#routeGlowRed)" }} />
          <Line from={[24.0, 60.1]} to={[37.62, 55.75]} stroke={C.red} strokeWidth={2.5} strokeLinecap="round" strokeDasharray="5 6" markerEnd="url(#arrowRed)" />
          <Line from={[13.4, 52.52]} to={[37.62, 55.75]} stroke={C.red} strokeWidth={2.5} strokeLinecap="round" strokeDasharray="5 6" markerEnd="url(#arrowRed)" />
        </>
      );
    }

    return (
      <>
        <Line from={[37.62, 55.75]} to={[9.5, 49.7]} stroke={C.green} strokeWidth={5} strokeLinecap="round" markerEnd="url(#arrowGreen)" onClick={() => setFlowText("The EU goods deficit with Russia narrowed from around €107B in 2021 to €17B in 2024.")} style={{ cursor: "pointer", filter: "url(#routeGlowGreen)" }} />
        <Line from={[8.5, 49.8]} to={[37.62, 55.75]} stroke={C.green} strokeWidth={2.5} strokeLinecap="round" strokeDasharray="6 7" markerEnd="url(#arrowGreen)" />
      </>
    );
  };

  const nodeSet = layer === "Energy"
    ? energyNodes
    : [
        { name: "EU", coordinates: [8.5, 49.8], color: C.navy },
        { name: "Russia", coordinates: [37.62, 55.75], color: layer === "Trade Balance" ? C.green : C.red },
      ];

  const detailCards = {
    Energy: [
      { k: "Alternative supply", v: "Norway + LNG", color: C.blue },
      { k: "Russian route", v: "reduced", color: C.red },
      { k: "Economic effect", v: "security premium", color: C.navy },
    ],
    Goods: [
      { k: "EU exports", v: "€96B → €37B", color: C.gold },
      { k: "EU imports", v: "€203B → €20B", color: C.red },
      { k: "Residual channel", v: "sanctions-shaped", color: C.navy },
    ],
    Sanctions: [
      { k: "Policy border", v: "financial limits", color: C.red },
      { k: "Controlled goods", v: "tech / dual-use", color: C.red },
      { k: "Market impact", v: "rerouting", color: C.navy },
    ],
    "Trade Balance": [
      { k: "Deficit", v: "€107B → €17B", color: C.green },
      { k: "Improvement", v: "€90B", color: C.green },
      { k: "Main driver", v: "lower energy imports", color: C.navy },
    ],
  }[layer];

  return (
    <div className="space-y-4">
      <div className="relative h-[405px] overflow-hidden rounded-[34px] bg-gradient-to-br from-[#F7FAFF] via-white to-[#EAF2FF] p-5">
        <div className="absolute inset-0 opacity-[0.13]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #071B4E 1px, transparent 0)", backgroundSize: "24px 24px" }} />

        <div className="absolute left-6 top-6 z-20 flex flex-wrap gap-2">
          {config.badges.map((b) => (
            <motion.div key={b} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="rounded-full border border-white/80 bg-white/90 px-3 py-2 text-xs font-black shadow-sm backdrop-blur-xl" style={{ color: accent }}>
              {b}
            </motion.div>
          ))}
        </div>

        <ComposableMap
          projection="geoAzimuthalEqualArea"
          projectionConfig={{ rotate: [-18, -53, 0], scale: 700 }}
          width={950}
          height={600}
          className="relative z-10 h-full w-full"
        >
          <defs>
            <filter id="routeGlowBlue" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#0B4FB3" floodOpacity="0.35" /></filter>
            <filter id="routeGlowRed" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#D22B2B" floodOpacity="0.35" /></filter>
            <filter id="routeGlowGold" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#F3B21A" floodOpacity="0.35" /></filter>
            <filter id="routeGlowGreen" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#0C9B63" floodOpacity="0.35" /></filter>
            <marker id="arrowBlue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill={C.blue} /></marker>
            <marker id="arrowRed" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill={C.red} /></marker>
            <marker id="arrowGold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill={C.gold} /></marker>
            <marker id="arrowGreen" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill={C.green} /></marker>
          </defs>

          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const name = getGeoName(geo);
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    onMouseEnter={() => setHoverName(normalizeName(name))}
                    onMouseLeave={() => setHoverName(null)}
                    style={{
                      default: {
                        fill: getCountryFill(name, null, hoverName, "russia"),
                        stroke: "#FFFFFF",
                        strokeWidth: 0.55,
                        outline: "none",
                      },
                      hover: {
                        fill: getCountryFill(name, normalizeName(name), hoverName, "russia"),
                        stroke: "#F3B21A",
                        strokeWidth: 1.2,
                        outline: "none",
                      },
                      pressed: { outline: "none" },
                    }}
                  />
                );
              })
            }
          </Geographies>

          <AnimatePresence mode="wait">
            <motion.g key={layer} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
              {renderRoutes()}
            </motion.g>
          </AnimatePresence>

          {nodeSet.map((node) => (
            <Marker key={node.name} coordinates={node.coordinates}>
              <g>
                <circle r={6} fill={node.color} stroke="#fff" strokeWidth={2} />
                <text textAnchor="middle" y={-12} style={{ fontFamily: "Inter, sans-serif", fontSize: 12, fontWeight: 900, fill: C.navy, paintOrder: "stroke", stroke: "white", strokeWidth: 3 }}>
                  {node.name}
                </text>
              </g>
            </Marker>
          ))}
        </ComposableMap>

        {hoverName && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="absolute right-7 top-7 z-20 rounded-2xl border border-white/80 bg-white/90 px-4 py-3 text-sm font-black text-[#071B4E] shadow-lg backdrop-blur-xl">
            {hoverName}
          </motion.div>
        )}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={layer + layerText}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.32 }}
          className="grid grid-cols-12 gap-4"
        >
          <div className="col-span-12 rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-xs font-black uppercase tracking-[0.18em]" style={{ color: accent }}>{config.title}</div>
            <div className="mt-2 text-lg font-black leading-6 text-[#071B4E]">{layerText}</div>
          </div>
          <div className="col-span-12 grid grid-cols-1 gap-3 md:grid-cols-3">
            {detailCards.map((d) => (
              <div key={d.k} className="min-h-[92px] rounded-[24px] border border-slate-100 bg-[#F7FAFF] p-4">
                <div className="text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">{d.k}</div>
                <div className="mt-2 text-xl font-black leading-6" style={{ color: d.color }}>{d.v}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function ArchitectureSlide() {
  const [selectedName, setSelectedName] = useState("France");
  return (
    <SlideShell>
      <Title
        kicker="Board 01"
        title="Europe, EU & Eurozone: scale and architecture"
        subtitle="The story starts with institutional geography: Europe is the region, the EU is the economic and political platform, and the euro area is the monetary core managed by the ECB."
      />
      <div className="grid grid-cols-12 gap-6">
        <Card className="col-span-12 lg:col-span-7 p-0" delay={0.05}>
          <EuropeOverviewMap selectedName={selectedName} setSelectedName={setSelectedName} />
        </Card>
        <div className="col-span-12 grid grid-cols-2 gap-5 lg:col-span-5">
          <Metric icon={Users} value="27" label="EU member states" note="Political and regulatory union" delay={0.10} />
          <Metric icon={Euro} value="21" label="euro-area states" note="Shared currency and monetary policy" delay={0.16} />
          <Metric icon={Building2} value="~450M" label="consumers" note="One of the world’s largest demand pools" delay={0.22} />
          <Metric icon={CircleDollarSign} value="~€18T" label="GDP" note="Large, advanced, high-income economy" delay={0.28} />
          <Card className="col-span-2 bg-gradient-to-br from-[#071B4E] to-[#0B4FB3] text-white" delay={0.34}>
            <div className="mb-4 flex items-center gap-3"><Globe2 className="text-[#F3B21A]" /><div className="text-lg font-black">Opening thesis</div></div>
            <p className="text-lg font-semibold leading-7 text-blue-50">
              Europe’s economic power comes less from one dominant country and more from a shared architecture: single market, common currency for the core, and coordinated policy rules.
            </p>
          </Card>
        </div>
      </div>
    </SlideShell>
  );
}

function Metric({ icon: Icon, value, label, note, delay }) {
  return (
    <Card delay={delay} className="relative overflow-hidden">
      <div className="absolute right-[-30px] top-[-30px] h-28 w-28 rounded-full bg-[#EAF2FF]" />
      <Icon className="relative z-10 mb-4 text-[#0B4FB3]" size={38} />
      <AnimatedNumber value={value} size="text-5xl" />
      <div className="mt-1 text-lg font-black text-[#071B4E]">{label}</div>
      <div className="mt-2 text-sm font-semibold leading-5 text-slate-500">{note}</div>
    </Card>
  );
}

function MacroSlide() {
  const [scenario, setScenario] = useState("Baseline");
  const current = macroScenarios[scenario];
  const scenarioNames = ["Baseline", "Adverse", "Severe"];

  return (
    <SlideShell>
      <Title
        kicker="Board 02"
        title="Macroeconomic pulse: three paths for growth, inflation and policy"
        subtitle="The tab now changes the whole analytical board: growth path, inflation path, energy assumptions, core pressure and the monetary-policy dilemma."
      />

      <div className="mb-5 flex flex-wrap gap-3">
        {scenarioNames.map((s) => (
          <button
            key={s}
            onClick={() => setScenario(s)}
            className={cx(
              "rounded-2xl border px-7 py-3 text-sm font-black transition-all",
              scenario === s
                ? "border-[#071B4E] bg-[#071B4E] text-white shadow-lg"
                : "border-slate-200 bg-white text-[#071B4E] hover:bg-[#EAF2FF]"
            )}
          >
            {s}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={scenario}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="mb-5 grid grid-cols-12 gap-4"
        >
          <div className="col-span-12 rounded-3xl border border-[#F3B21A]/35 bg-[#FFF7DF] px-6 py-4 text-lg font-black text-[#071B4E] lg:col-span-8">
            {current.tone}
          </div>
          <div className="col-span-12 grid grid-cols-2 gap-4 lg:col-span-4">
            <div className="rounded-3xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
              <div className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">Oil peak</div>
              <div className="mt-1 text-2xl font-black" style={{ color: current.accent }}>{current.oil}</div>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
              <div className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">Gas peak</div>
              <div className="mt-1 text-2xl font-black" style={{ color: current.accent }}>{current.gas}</div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="grid grid-cols-12 gap-6">
        <Card className="col-span-12 lg:col-span-4" delay={0.05}>
          <PanelHead title="Real GDP path" sub="annual growth, %" sources={sourceGroups.macro} />
          <div className="h-[290px]">
            <ResponsiveContainer>
              <LineChart data={current.projections} margin={{ top: 10, right: 16, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E3E9F5" />
                <XAxis dataKey="year" tick={{ fontSize: 12, fill: "#5B6680" }} />
                <YAxis tick={{ fontSize: 12, fill: "#5B6680" }} domain={[0, 2.2]} />
                <Tooltip />
                <ReLine type="monotone" dataKey="baseGdp" name="ECB baseline" stroke="#9DB6E8" strokeWidth={3} strokeDasharray="6 6" dot={false} />
                <ReLine type="monotone" dataKey="gdp" name={scenario} stroke={current.accent} strokeWidth={5} dot={{ r: 5, strokeWidth: 3, fill: "white" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3">
            {current.kpis.map((k) => (
              <div key={k.label} className="rounded-2xl bg-[#F7FAFF] p-3">
                <div className="text-[10px] font-black uppercase tracking-wide text-slate-400">{k.label}</div>
                <div className="mt-1 text-2xl font-black text-[#071B4E]">{k.value}</div>
                <div className="text-xs font-bold text-slate-500">{k.note}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="col-span-12 lg:col-span-4" delay={0.10}>
          <PanelHead title="Inflation path" sub="HICP and core HICP, annual %" sources={sourceGroups.macro} />
          <div className="h-[290px]">
            <ResponsiveContainer>
              <AreaChart data={current.projections} margin={{ top: 10, right: 16, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id={`macroInfl-${scenario}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={current.accent} stopOpacity={0.28} />
                    <stop offset="95%" stopColor={current.accent} stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E3E9F5" />
                <XAxis dataKey="year" tick={{ fontSize: 12, fill: "#5B6680" }} />
                <YAxis tick={{ fontSize: 12, fill: "#5B6680" }} domain={[0, 5.5]} />
                <Tooltip />
                <Area type="monotone" dataKey="hicp" name="Headline HICP" stroke={current.accent} fill={`url(#macroInfl-${scenario})`} strokeWidth={5} />
                <ReLine type="monotone" dataKey="core" name="Core HICP" stroke={C.navy} strokeWidth={3} dot={{ r: 4 }} />
                <ReLine type="monotone" dataKey="baseHicp" name="Baseline HICP" stroke="#9DB6E8" strokeWidth={2} strokeDasharray="6 6" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 rounded-3xl bg-[#EAF2FF] p-4 text-sm font-bold leading-5 text-[#071B4E]">
            April 2026 flash estimate already shows the shock: headline inflation 3.0%, energy inflation 10.9%.
          </div>
        </Card>

        <Card className="col-span-12 lg:col-span-4" delay={0.15}>
          <PanelHead title="Pressure dashboard" sub="current facts and scenario stress points" sources={sourceGroups.macro} />
          <div className="grid grid-cols-2 gap-3">
            {macroActuals.map((k) => (
              <div key={k.label} className="rounded-3xl border border-slate-100 bg-[#F7FAFF] p-4">
                <div className="text-xs font-black uppercase tracking-wide text-slate-400">{k.label}</div>
                <div className="mt-1 text-3xl font-black text-[#071B4E]">{k.value}</div>
                <div className="mt-1 text-xs font-bold text-slate-500">{k.note}</div>
              </div>
            ))}
          </div>
          <div className="mt-5 h-[170px]">
            <ResponsiveContainer>
              <BarChart data={current.pressure} margin={{ top: 6, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E3E9F5" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#5B6680" }} />
                <YAxis tick={{ fontSize: 11, fill: "#5B6680" }} />
                <Tooltip />
                <Bar dataKey="value" radius={[12, 12, 0, 0]} fill={current.accent} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 rounded-3xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">Policy read-through</div>
            <div className="mt-1 text-xl font-black text-[#071B4E]">{current.policy}</div>
          </div>
        </Card>
      </div>
    </SlideShell>
  );
}

function SourceButton({ sources = sourceGroups.general }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative z-40">
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white text-[#0B4FB3] shadow-sm transition-all hover:border-[#0B4FB3] hover:bg-[#EAF2FF]"
        aria-label="Show sources"
      >
        i
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-11 w-[310px] rounded-3xl border border-slate-200 bg-white p-4 text-left shadow-[0_20px_60px_rgba(7,27,78,0.18)]"
          >
            <div className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-slate-400">Sources</div>
            <div className="space-y-2">
              {sources.map((s) => (
                <a
                  key={s.url}
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-2xl bg-[#F7FAFF] px-3 py-2 text-sm font-bold leading-5 text-[#071B4E] transition-all hover:bg-[#EAF2FF] hover:text-[#0B4FB3]"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PanelHead({ title, sub, sources = sourceGroups.general }) {
  return (
    <div className="relative mb-5 flex items-start justify-between gap-3">
      <div>
        <h3 className="text-2xl font-black text-[#071B4E]">{title}</h3>
        <p className="mt-1 text-sm font-bold text-slate-500">{sub}</p>
      </div>
      <SourceButton sources={sources} />
    </div>
  );
}

function MiniRate({ title, value, icon: Icon, data }) {
  return (
    <Card className="p-4" delay={0.18}>
      <Icon className="mb-2 text-[#0B4FB3]" />
      <div className="text-sm font-black text-slate-500">{title}</div>
      <div className="text-4xl font-black text-[#071B4E]">{value}</div>
      <div className="mt-3 h-[80px]">
        <ResponsiveContainer>
          <LineChart data={data}>
            <ReLine type="stepAfter" dataKey="rate" stroke={C.blue} strokeWidth={3} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

function MiniKpi({ title, value, icon: Icon, note }) {
  return (
    <Card className="p-4" delay={0.22}>
      <Icon className="mb-2 text-[#0B4FB3]" />
      <div className="text-sm font-black text-slate-500">{title}</div>
      <div className="text-4xl font-black text-[#071B4E]">{value}</div>
      <div className="mt-2 text-xs font-bold leading-4 text-slate-500">{note}</div>
    </Card>
  );
}

function SingleMarketOutputCard({ name, text, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={cx(
        "flex w-full items-center justify-between rounded-3xl border p-4 text-left shadow-sm transition-all",
        active ? "border-[#071B4E] bg-[#071B4E] text-white shadow-lg" : "border-slate-200 bg-white text-[#071B4E] hover:bg-[#EAF2FF]"
      )}
    >
      <div>
        <div className={cx("text-xs font-black uppercase tracking-[0.18em]", active ? "text-blue-100" : "text-slate-400")}>output</div>
        <div className="text-xl font-black">{name}</div>
      </div>
      <ArrowRight className={active ? "text-[#F3B21A]" : "text-[#0B4FB3]"} />
    </button>
  );
}

function SingleMarketSlide() {
  const [selectedName, setSelectedName] = useState("Goods");
  const [selectedOutput, setSelectedOutput] = useState("Companies");
  const selected = singleMarketPanels[selectedName];
  const Icon = selected.icon;
  const outputText = selected.outputs[selectedOutput];

  return (
    <SlideShell>
      <Title
        kicker="Board 03"
        title="Single Market engine: where integration creates economic scale"
        subtitle="Each freedom now opens a different operating model: what moves, where value is created, what still blocks scale and who benefits."
      />

      <div className="grid grid-cols-12 gap-6">
        <Card className="col-span-12 lg:col-span-3" delay={0.05}>
          <PanelHead title="Four freedoms" sub="click to change the board" sources={sourceGroups.singleMarket} />
          <div className="space-y-4">
            {Object.entries(singleMarketPanels).map(([name, item]) => {
              const ItemIcon = item.icon;
              const active = selectedName === name;
              return (
                <button
                  key={name}
                  onClick={() => {
                    setSelectedName(name);
                    setSelectedOutput("Companies");
                  }}
                  className={cx(
                    "flex w-full items-center gap-4 rounded-3xl border p-4 text-left transition-all",
                    active ? "border-[#071B4E] bg-[#071B4E] text-white shadow-xl" : "border-slate-200 bg-white text-[#071B4E] hover:bg-[#EAF2FF]"
                  )}
                >
                  <div className="grid h-13 w-13 place-items-center rounded-2xl" style={{ background: active ? C.gold : item.accent, color: active ? C.navy : "white" }}>
                    <ItemIcon size={25} />
                  </div>
                  <div>
                    <div className="text-xl font-black">{name}</div>
                    <div className={cx("text-xs font-bold", active ? "text-blue-100" : "text-slate-500")}>{item.metrics[0].note}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="col-span-12 lg:col-span-6" delay={0.10}>
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedName}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
            >
              <div className="mb-6 flex items-start gap-5">
                <div className="grid h-17 w-17 shrink-0 place-items-center rounded-[24px] text-white shadow-lg" style={{ background: selected.accent }}>
                  <Icon size={36} />
                </div>
                <div>
                  <h3 className="text-3xl font-black leading-tight text-[#071B4E]">{selected.title}</h3>
                  <p className="mt-3 text-lg font-semibold leading-7 text-slate-600">{selected.thesis}</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {selected.metrics.map((m) => (
                  <div key={m.label} className="rounded-3xl border border-slate-100 bg-[#F7FAFF] p-4">
                    <div className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">{m.label}</div>
                    <div className="mt-2 text-2xl font-black text-[#071B4E]">{m.value}</div>
                    <div className="mt-1 text-xs font-bold leading-4 text-slate-500">{m.note}</div>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid grid-cols-12 gap-5">
                <div className="col-span-7 rounded-[28px] bg-gradient-to-br from-[#071B4E] to-[#0B4FB3] p-6 text-white">
                  <div className="text-xs font-black uppercase tracking-[0.18em] text-blue-100">selected output</div>
                  <div className="mt-2 text-3xl font-black text-[#F3B21A]">{selectedOutput}</div>
                  <p className="mt-3 text-base font-semibold leading-6 text-blue-50">{outputText}</p>
                </div>
                <div className="col-span-5 rounded-[28px] border border-slate-200 bg-white p-4">
                  <div className="mb-3 text-sm font-black text-[#071B4E]">Qualitative scorecard</div>
                  <div className="space-y-3">
                    {selected.bars.map((b) => (
                      <div key={b.name}>
                        <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-black uppercase tracking-wide text-slate-500">
                          <span>{b.name}</span>
                          <span className="text-[#071B4E]">{b.value}/100</span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-[#EAF2FF]">
                          <motion.div
                            key={`${selectedName}-${b.name}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${b.value}%` }}
                            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                            className="h-full rounded-full"
                            style={{ background: selected.accent }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 rounded-2xl bg-[#F7FAFF] p-3 text-xs font-bold leading-4 text-slate-600">
                    Qualitative index for storytelling: how mature the freedom is, how much scale it creates, and how much friction remains.
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </Card>

        <Card className="col-span-12 lg:col-span-3" delay={0.15}>
          <PanelHead title="Who benefits?" sub="click an output card" sources={sourceGroups.singleMarket} />
          <div className="space-y-4">
            {Object.keys(selected.outputs).map((out) => (
              <SingleMarketOutputCard
                key={`${selectedName}-${out}`}
                name={out}
                text={selected.outputs[out]}
                active={selectedOutput === out}
                onClick={() => setSelectedOutput(out)}
              />
            ))}
          </div>
          <div className="mt-5 rounded-3xl bg-[#EAF2FF] p-5 text-sm font-bold leading-5 text-[#071B4E]">
            Anchor facts: 450M consumers, 26M businesses and about €18T GDP in the Single Market.
          </div>
        </Card>
      </div>
    </SlideShell>
  );
}

function CompetitivenessSlide() {
  const [tab, setTab] = useState("Innovation");
  const tabs = ["Innovation", "Energy", "Capital"];
  const current = {
    Innovation: { title: "Innovation gap", text: "Europe has world-class science and industrial depth, but commercial scale-up is weaker than in the US and China.", data: rdData, unit: "% of GDP", icon: Lightbulb },
    Energy: { title: "Energy cost shock", text: "Higher and more volatile energy prices weigh directly on manufacturing competitiveness and margins.", data: electricityData, unit: "€/MWh", icon: Zap },
    Capital: { title: "Capital fragmentation", text: "Savings are large, but capital markets remain fragmented, making late-stage funding harder to mobilise.", data: vcData, unit: "€B", icon: Landmark },
  }[tab];
  const Icon = current.icon;
  return (
    <SlideShell>
      <Title
        kicker="Board 04"
        title="Competitiveness challenge: productivity, energy, capital"
        subtitle="The strategic problem is not lack of wealth. The issue is how quickly Europe converts savings, research and industrial capacity into globally scalable firms."
      />
      <div className="mb-5 flex gap-3">
        {tabs.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={cx("rounded-2xl px-6 py-3 text-sm font-black transition-all", tab === t ? "bg-[#071B4E] text-white shadow-lg" : "bg-white text-[#071B4E] hover:bg-[#EAF2FF]")}>{t}</button>
        ))}
      </div>
      <div className="grid grid-cols-12 gap-6">
        <Card className="col-span-12 lg:col-span-4" delay={0.05}>
          <div className="mb-5 grid h-16 w-16 place-items-center rounded-3xl bg-[#EAF2FF] text-[#0B4FB3]"><Icon size={34} /></div>
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }}>
              <h3 className="text-3xl font-black text-[#071B4E]">{current.title}</h3>
              <p className="mt-4 text-lg font-semibold leading-7 text-slate-600">{current.text}</p>
              <div className="mt-6 rounded-3xl border border-[#F06423]/30 bg-[#FFF0E9] p-5 text-[#B7350D]">
                <div className="text-sm font-black uppercase tracking-[0.18em]">strategic warning</div>
                <div className="mt-2 text-xl font-black">Act now to close gaps and protect long-term growth.</div>
              </div>
            </motion.div>
          </AnimatePresence>
        </Card>
        <Card className="col-span-12 lg:col-span-5" delay={0.12}>
          <PanelHead title={`${tab} benchmark`} sub={current.unit} sources={sourceGroups.competitiveness} />
          <div className="h-[400px]">
            <ResponsiveContainer>
              <BarChart data={current.data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E3E9F5" />
                <XAxis dataKey="region" tick={{ fontSize: 14, fill: "#071B4E", fontWeight: 800 }} />
                <YAxis tick={{ fontSize: 12, fill: "#5B6680" }} />
                <Tooltip />
                <Bar dataKey="value" radius={[18, 18, 0, 0]}>
                  {current.data.map((d, i) => <Cell key={d.region} fill={i === 0 ? C.mid : i === 1 ? C.navy : C.orange} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <div className="col-span-12 grid grid-cols-1 gap-5 lg:col-span-3">
          <Card delay={0.18} className="bg-gradient-to-br from-[#071B4E] to-[#0B4FB3] text-white">
            <div className="text-sm font-black uppercase tracking-[0.18em] text-blue-100">investment gap</div>
            <div className="mt-3 text-5xl font-black text-[#F3B21A]">€750–800B</div>
            <div className="mt-2 text-lg font-bold text-blue-50">additional annual investment need</div>
          </Card>
          <Card delay={0.22}>
            <PanelHead title="Policy answer" sub="Build • Connect • Invest" sources={sourceGroups.competitiveness} />
            <div className="space-y-4 text-base font-bold text-[#071B4E]">
              <div className="rounded-2xl bg-[#EAF2FF] p-4">Savings & Investments Union</div>
              <div className="rounded-2xl bg-[#EAF2FF] p-4">Energy security and grid investment</div>
              <div className="rounded-2xl bg-[#EAF2FF] p-4">Scale-up finance and procurement</div>
            </div>
          </Card>
        </div>
      </div>
    </SlideShell>
  );
}

function RussiaSlide() {
  const [layer, setLayer] = useState("Energy");
  return (
    <SlideShell>
      <Title
        kicker="Board 05"
        title="Europe–Russia economic reset: from dependence to controlled exposure"
        subtitle="The relationship changed from deep energy and goods dependence into a much narrower, sanctions-shaped exposure. This is the one slide where Russia matters; the broader story is European resilience."
      />
      <div className="mb-5 flex flex-wrap gap-3">
        {["Energy", "Goods", "Sanctions", "Trade Balance"].map((l) => (
          <button key={l} onClick={() => setLayer(l)} className={cx("rounded-2xl border px-6 py-3 text-sm font-black transition-all", layer === l ? "border-[#071B4E] bg-[#071B4E] text-white shadow-lg" : "border-slate-200 bg-white text-[#071B4E] hover:bg-[#EAF2FF]")}>{l}</button>
        ))}
      </div>
      <div className="grid grid-cols-12 gap-6">
        <Card className="col-span-12 lg:col-span-3" delay={0.05}>
          <PanelHead title="Trade dependency" sub="Q1 2022 → Q4 2025" sources={sourceGroups.russia} />
          <div className="space-y-5">
            {russiaTrade.map((r, i) => (
              <motion.div key={r.metric} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + i * 0.07 }} className="rounded-3xl bg-[#F7FAFF] p-4">
                <div className="text-sm font-black uppercase tracking-wide text-slate-500">{r.metric}</div>
                <div className="mt-3 flex items-end justify-between gap-2">
                  <div className="text-2xl font-black text-[#071B4E]">{r.unit}{formatNumber(r.before).replace("%", "")}</div>
                  <div className="text-xl font-black text-[#D22B2B]">{r.drop}</div>
                  <div className="text-2xl font-black text-[#0B4FB3]">{r.unit}{formatNumber(r.after).replace("%", "")}</div>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${Math.max(8, Math.min(100, (r.after / r.before) * 100))}%` }} transition={{ delay: 0.25, duration: 0.7 }} className="h-full bg-[#0B4FB3]" />
                </div>
              </motion.div>
            ))}
          </div>
        </Card>
        <Card className="col-span-12 lg:col-span-6" delay={0.12}>
          <PanelHead title="Energy-flow map" sub={`active layer: ${layer}`} sources={sourceGroups.russia} />
          <EuropeRussiaMap layer={layer} />
        </Card>
        <div className="col-span-12 grid grid-cols-1 gap-5 lg:col-span-3">
          <Card delay={0.18}>
            <PanelHead title="Goods balance" sub="EU deficit with Russia" sources={sourceGroups.russia} />
            <div className="space-y-4">
              <BalanceBox year="2021" value="€107B" color={C.red} />
              <BalanceBox year="2024" value="€17B" color={C.blue} />
              <div className="rounded-3xl bg-[#EAFBF3] p-5 text-[#0C9B63]">
                <div className="text-sm font-black uppercase tracking-[0.18em]">improvement</div>
                <div className="mt-1 text-4xl font-black">€90B</div>
              </div>
            </div>
          </Card>
          <Card delay={0.22} className="bg-gradient-to-br from-[#071B4E] to-[#0B4FB3] text-white">
            <ShieldCheck className="mb-4 text-[#F3B21A]" size={42} />
            <div className="text-2xl font-black">Strategic takeaway</div>
            <p className="mt-3 text-base font-semibold leading-6 text-blue-50">Dependence was not removed costlessly. It was replaced with diversified supply, higher strategic control and a more complex energy security premium.</p>
          </Card>
        </div>
      </div>
    </SlideShell>
  );
}

function BalanceBox({ year, value, color }) {
  return (
    <div className="rounded-3xl bg-[#F7FAFF] p-5">
      <div className="inline rounded-xl bg-white px-3 py-1 text-sm font-black text-[#071B4E] shadow-sm">{year}</div>
      <div className="mt-4 text-sm font-black uppercase tracking-[0.15em] text-slate-500">deficit</div>
      <div className="text-4xl font-black" style={{ color }}>{value}</div>
    </div>
  );
}

function SlideShell({ children }) {
  return (
    <motion.section
      initial={{ opacity: 0, x: 40, filter: "blur(8px)" }}
      animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, x: -40, filter: "blur(8px)" }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto min-h-screen w-full max-w-[1600px] px-8 pb-32 pt-8 md:px-14 md:pt-12"
    >
      {children}
      <div className="mt-7 text-xs font-semibold text-slate-400">Sources used for data labels: Eurostat, ECB, European Commission / Draghi report, Council of the EU. Figures rounded for presentation use.</div>
    </motion.section>
  );
}

export default function EuropeDeck() {
  const [active, setActive] = useState(0);
  const Current = useMemo(() => [ArchitectureSlide, MacroSlide, SingleMarketSlide, CompetitivenessSlide, RussiaSlide][active], [active]);

  return (
    <div className="min-h-screen overflow-hidden bg-[#F5F8FF] text-[#0A1633]">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div animate={{ x: [0, 18, 0], y: [0, -22, 0] }} transition={{ duration: 12, repeat: Infinity }} className="absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#0B4FB3]/10 blur-3xl" />
        <motion.div animate={{ x: [0, -20, 0], y: [0, 16, 0] }} transition={{ duration: 14, repeat: Infinity }} className="absolute -right-24 top-32 h-[520px] w-[520px] rounded-full bg-[#F3B21A]/12 blur-3xl" />
        <motion.div animate={{ x: [0, 14, 0], y: [0, 24, 0] }} transition={{ duration: 16, repeat: Infinity }} className="absolute bottom-[-180px] left-1/3 h-[460px] w-[460px] rounded-full bg-[#10B7B8]/10 blur-3xl" />
      </div>

      <div className="fixed left-8 top-7 z-40 flex items-center gap-3 rounded-3xl border border-white/70 bg-white/75 px-5 py-3 shadow-lg backdrop-blur-xl">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#071B4E] text-[#F3B21A]"><Euro /></div>
        <div>
          <div className="text-xs font-black uppercase tracking-[0.18em] text-slate-400">Europe dashboard</div>
          <div className="text-base font-black text-[#071B4E]">{slides[active].title}</div>
        </div>
      </div>

      <Chrome active={active} setActive={setActive} />

      <AnimatePresence mode="wait">
        <Current key={slides[active].id} />
      </AnimatePresence>
    </div>
  );
}

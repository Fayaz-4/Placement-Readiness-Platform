import { buildCompanyIntel, buildInitialSkillConfidenceMap, buildRoundMapping, calculateFinalScore } from "./analysis";

const HISTORY_KEY = "placement_analysis_history_v1";
const LATEST_KEY = "placement_analysis_latest_v1";

const DEFAULT_OTHER_SKILLS = ["Communication", "Problem solving", "Basic coding", "Projects"];

function safeParse(value, fallback) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function nowIso() {
  return new Date().toISOString();
}

function sanitizeString(value) {
  return typeof value === "string" ? value : "";
}

function sanitizeStringArray(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((item) => typeof item === "string" && item.trim()).map((item) => item.trim());
}

function makeEmptyExtractedSkills() {
  return {
    coreCS: [],
    languages: [],
    web: [],
    data: [],
    cloud: [],
    testing: [],
    other: []
  };
}

function toExtractedSkills(raw) {
  const normalized = makeEmptyExtractedSkills();

  if (!raw || typeof raw !== "object") {
    normalized.other = [...DEFAULT_OTHER_SKILLS];
    return normalized;
  }

  normalized.coreCS = sanitizeStringArray(raw.coreCS ?? raw["Core CS"]);
  normalized.languages = sanitizeStringArray(raw.languages ?? raw.Languages);
  normalized.web = sanitizeStringArray(raw.web ?? raw.Web);
  normalized.data = sanitizeStringArray(raw.data ?? raw.Data);
  normalized.cloud = sanitizeStringArray(raw.cloud ?? raw["Cloud/DevOps"]);
  normalized.testing = sanitizeStringArray(raw.testing ?? raw.Testing);
  normalized.other = sanitizeStringArray(raw.other ?? raw.General);

  const hasAnyCore = ["coreCS", "languages", "web", "data", "cloud", "testing"].some((key) => normalized[key].length > 0);
  if (!hasAnyCore && normalized.other.length === 0) {
    normalized.other = [...DEFAULT_OTHER_SKILLS];
  }

  return normalized;
}

function toRoundMapping(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const roundTitle = sanitizeString(item.roundTitle ?? item.round);
      const whyItMatters = sanitizeString(item.whyItMatters ?? item.why);
      const focusAreas = sanitizeStringArray(item.focusAreas);
      if (!roundTitle || !whyItMatters) return null;
      return { roundTitle, focusAreas, whyItMatters };
    })
    .filter(Boolean);
}

function toChecklist(raw) {
  if (Array.isArray(raw)) {
    return raw
      .map((item) => {
        if (!item || typeof item !== "object") return null;
        const roundTitle = sanitizeString(item.roundTitle);
        const items = sanitizeStringArray(item.items);
        if (!roundTitle) return null;
        return { roundTitle, items };
      })
      .filter(Boolean);
  }

  if (raw && typeof raw === "object") {
    return Object.entries(raw).map(([roundTitle, items]) => ({
      roundTitle,
      items: sanitizeStringArray(items)
    }));
  }

  return [];
}

function toPlan7Days(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const day = sanitizeString(item.day);
      const focus = sanitizeString(item.focus);
      const tasks = sanitizeStringArray(item.tasks);
      if (!day || !focus) return null;
      return { day, focus, tasks };
    })
    .filter(Boolean);
}

function getAllSkills(extractedSkills) {
  const seen = new Set();
  return [
    ...extractedSkills.coreCS,
    ...extractedSkills.languages,
    ...extractedSkills.web,
    ...extractedSkills.data,
    ...extractedSkills.cloud,
    ...extractedSkills.testing,
    ...extractedSkills.other
  ].filter((skill) => {
    if (seen.has(skill)) return false;
    seen.add(skill);
    return true;
  });
}

function toSkillConfidenceMap(rawMap, extractedSkills) {
  const allSkills = getAllSkills(extractedSkills);
  const source = rawMap && typeof rawMap === "object" ? rawMap : {};
  const mapped = {};

  allSkills.forEach((skill) => {
    mapped[skill] = source[skill] === "know" ? "know" : "practice";
  });

  return mapped;
}

function normalizeEntry(raw) {
  if (!raw || typeof raw !== "object") return null;

  const id = sanitizeString(raw.id);
  const jdText = sanitizeString(raw.jdText);
  if (!id || !jdText) return null;

  const createdAt = sanitizeString(raw.createdAt) || nowIso();
  const company = sanitizeString(raw.company);
  const role = sanitizeString(raw.role);

  const extractedSkills = toExtractedSkills(raw.extractedSkills);
  const questions = sanitizeStringArray(raw.questions);
  const checklist = toChecklist(raw.checklist);
  const plan7Days = toPlan7Days(raw.plan7Days ?? raw.plan);

  const baseScoreValue = Number(raw.baseScore ?? raw.baseReadinessScore ?? raw.readinessScore ?? raw.finalScore);
  const baseScore = Number.isFinite(baseScoreValue) ? Math.min(100, Math.max(0, baseScoreValue)) : 35;

  const skillConfidenceMap = toSkillConfidenceMap(raw.skillConfidenceMap, extractedSkills);
  const finalScore = calculateFinalScore(baseScore, skillConfidenceMap);

  const companyIntel = raw.companyIntel && typeof raw.companyIntel === "object" ? raw.companyIntel : buildCompanyIntel({ company, jdText });
  const roundMappingRaw = toRoundMapping(raw.roundMapping);
  const roundMapping = roundMappingRaw.length ? roundMappingRaw : buildRoundMapping(extractedSkills, companyIntel);

  return {
    id,
    createdAt,
    company,
    role,
    jdText,
    extractedSkills,
    roundMapping,
    checklist,
    plan7Days,
    questions,
    baseScore,
    skillConfidenceMap,
    finalScore,
    updatedAt: sanitizeString(raw.updatedAt) || nowIso(),
    companyIntel
  };
}

function readHistoryRaw() {
  if (typeof window === "undefined") return [];
  const parsed = safeParse(localStorage.getItem(HISTORY_KEY) || "[]", []);
  return Array.isArray(parsed) ? parsed : [];
}

export function getHistory() {
  return getHistoryWithMeta().entries;
}

export function getHistoryWithMeta() {
  if (typeof window === "undefined") return { entries: [], corruptedCount: 0 };

  const rawEntries = readHistoryRaw();
  const entries = [];
  let corruptedCount = 0;

  rawEntries.forEach((raw) => {
    const normalized = normalizeEntry(raw);
    if (normalized) entries.push(normalized);
    else corruptedCount += 1;
  });

  return { entries, corruptedCount };
}

export function getLatestAnalysis() {
  if (typeof window === "undefined") return null;
  const rawLatest = safeParse(localStorage.getItem(LATEST_KEY) || "null", null);
  const normalized = normalizeEntry(rawLatest);
  if (normalized) return normalized;

  const { entries } = getHistoryWithMeta();
  return entries[0] || null;
}

export function getAnalysisById(id) {
  if (!id) return null;
  const history = getHistory();
  return history.find((entry) => entry.id === id) || null;
}

export function saveAnalysis(entry) {
  if (typeof window === "undefined") return;
  const normalizedEntry = normalizeEntry(entry);
  if (!normalizedEntry) return;

  const history = getHistory();
  const next = [normalizedEntry, ...history].slice(0, 100);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  localStorage.setItem(LATEST_KEY, JSON.stringify(normalizedEntry));
}

export function updateAnalysisEntry(id, updates) {
  if (typeof window === "undefined" || !id) return null;
  const history = getHistory();
  let updatedEntry = null;

  const nextHistory = history.map((entry) => {
    if (entry.id !== id) return entry;
    const candidate = normalizeEntry({ ...entry, ...updates, id: entry.id, updatedAt: nowIso() });
    if (!candidate) return entry;
    updatedEntry = candidate;
    return candidate;
  });

  if (!updatedEntry) return null;

  localStorage.setItem(HISTORY_KEY, JSON.stringify(nextHistory));

  const latest = getLatestAnalysis();
  if (latest?.id === id) {
    localStorage.setItem(LATEST_KEY, JSON.stringify(updatedEntry));
  }

  return updatedEntry;
}

export function makeStrictEntry(payload) {
  return normalizeEntry(payload);
}

export function getDefaultSkillConfidenceMap(extractedSkills) {
  return buildInitialSkillConfidenceMap(toExtractedSkills(extractedSkills));
}

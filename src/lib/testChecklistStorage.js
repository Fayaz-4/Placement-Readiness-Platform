const CHECKLIST_KEY = "placement_prp_test_checklist_v1";

export const TEST_ITEMS = [
  {
    id: "jd_required_validation",
    label: "JD required validation works",
    hint: "Leave JD empty and click Analyze. Expect validation error."
  },
  {
    id: "short_jd_warning",
    label: "Short JD warning shows for <200 chars",
    hint: "Paste a short JD (e.g., 80 chars) and verify warning appears."
  },
  {
    id: "skills_grouping",
    label: "Skills extraction groups correctly",
    hint: "Use mixed-stack JD and verify Core CS/Languages/Web/Data/Cloud/Testing groups."
  },
  {
    id: "round_mapping_dynamic",
    label: "Round mapping changes based on company + skills",
    hint: "Compare enterprise company (Infosys) vs unknown startup with different skill sets."
  },
  {
    id: "score_deterministic",
    label: "Score calculation is deterministic",
    hint: "Run same JD/company/role twice and compare base score values."
  },
  {
    id: "toggle_live_score",
    label: "Skill toggles update score live",
    hint: "Toggle between 'I know this' and 'Need practice' and verify final score updates instantly."
  },
  {
    id: "persist_after_refresh",
    label: "Changes persist after refresh",
    hint: "Refresh results page and verify toggles + final score remain unchanged."
  },
  {
    id: "history_save_load",
    label: "History saves and loads correctly",
    hint: "Create entries, open from History, and verify data matches saved analysis."
  },
  {
    id: "export_buttons_content",
    label: "Export buttons copy the correct content",
    hint: "Use copy/download actions and verify included sections are accurate."
  },
  {
    id: "no_console_errors",
    label: "No console errors on core pages",
    hint: "Open browser console on Practice, Results, and History and verify no runtime errors."
  }
];

function safeParse(value, fallback) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function getDefaultChecklistState() {
  return TEST_ITEMS.reduce((acc, item) => {
    acc[item.id] = false;
    return acc;
  }, {});
}

export function getChecklistState() {
  if (typeof window === "undefined") return getDefaultChecklistState();

  const parsed = safeParse(localStorage.getItem(CHECKLIST_KEY) || "{}", {});
  const defaults = getDefaultChecklistState();

  return Object.keys(defaults).reduce((acc, key) => {
    acc[key] = parsed[key] === true;
    return acc;
  }, {});
}

export function saveChecklistState(state) {
  if (typeof window === "undefined") return;
  localStorage.setItem(CHECKLIST_KEY, JSON.stringify(state));
}

export function resetChecklistState() {
  const defaults = getDefaultChecklistState();
  saveChecklistState(defaults);
  return defaults;
}

export function getChecklistProgress(state) {
  const total = TEST_ITEMS.length;
  const passed = TEST_ITEMS.reduce((count, item) => count + (state[item.id] ? 1 : 0), 0);
  return { passed, total, allPassed: passed === total };
}

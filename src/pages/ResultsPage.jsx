import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { buildCompanyIntel, buildRoundMapping, calculateFinalScore } from "../lib/analysis";
import { getAnalysisById, getLatestAnalysis, updateAnalysisEntry } from "../lib/storage";

const SKILL_LABELS = {
  coreCS: "Core CS",
  languages: "Languages",
  web: "Web",
  data: "Data",
  cloud: "Cloud/DevOps",
  testing: "Testing",
  other: "Other"
};

function getAllSkills(extractedSkills) {
  const seen = new Set();
  return [
    ...(extractedSkills?.coreCS || []),
    ...(extractedSkills?.languages || []),
    ...(extractedSkills?.web || []),
    ...(extractedSkills?.data || []),
    ...(extractedSkills?.cloud || []),
    ...(extractedSkills?.testing || []),
    ...(extractedSkills?.other || [])
  ].filter((skill) => {
    if (seen.has(skill)) return false;
    seen.add(skill);
    return true;
  });
}

function buildPlanText(entry) {
  return (entry.plan7Days || [])
    .map((dayPlan) => {
      const tasks = (dayPlan.tasks || []).map((task) => `- ${task}`).join("\n");
      return `${dayPlan.day}: ${dayPlan.focus}\n${tasks}`;
    })
    .join("\n\n");
}

function buildChecklistText(entry) {
  return (entry.checklist || [])
    .map((round) => `${round.roundTitle}\n${(round.items || []).map((item) => `- ${item}`).join("\n")}`)
    .join("\n\n");
}

function buildQuestionsText(entry) {
  return (entry.questions || []).map((question, index) => `${index + 1}. ${question}`).join("\n");
}

function buildRoundMappingText(roundMapping) {
  return (roundMapping || [])
    .map((item, index) => `${index + 1}. ${item.roundTitle}\n   Focus: ${(item.focusAreas || []).join(", ")}\n   Why: ${item.whyItMatters}`)
    .join("\n");
}

function buildSkillsText(extractedSkills) {
  return Object.entries(SKILL_LABELS)
    .map(([key, label]) => {
      const skills = extractedSkills?.[key] || [];
      if (!skills.length) return null;
      return `${label}: ${skills.join(", ")}`;
    })
    .filter(Boolean)
    .join("\n");
}

function buildDownloadText(entry, finalScore, skillConfidenceMap, companyIntel, roundMapping) {
  const confidenceText = Object.entries(skillConfidenceMap || {})
    .map(([skill, confidence]) => `${skill}: ${confidence === "know" ? "I know this" : "Need practice"}`)
    .join("\n");

  const intelText = companyIntel
    ? [
        `Company: ${companyIntel.companyName}`,
        `Industry: ${companyIntel.industry}`,
        `Estimated Size: ${companyIntel.sizeCategory}`,
        `Typical Hiring Focus: ${companyIntel.typicalHiringFocus}`,
        companyIntel.modeNote
      ].join("\n")
    : "Company intel not available (no company name provided).";

  return [
    "Placement Readiness Analysis",
    `Company: ${entry.company || ""}`,
    `Role: ${entry.role || ""}`,
    `Created: ${new Date(entry.createdAt).toLocaleString()}`,
    `Updated: ${new Date(entry.updatedAt || entry.createdAt).toLocaleString()}`,
    `Base Score: ${entry.baseScore}/100`,
    `Final Score: ${finalScore}/100`,
    "",
    "Company Intel",
    intelText,
    "",
    "Round Mapping",
    buildRoundMappingText(roundMapping),
    "",
    "Key Skills Extracted",
    buildSkillsText(entry.extractedSkills),
    "",
    "Skill Self-Assessment",
    confidenceText,
    "",
    "Round-wise Preparation Checklist",
    buildChecklistText(entry),
    "",
    "7-Day Plan",
    buildPlanText(entry),
    "",
    "10 Likely Interview Questions",
    buildQuestionsText(entry)
  ].join("\n");
}

async function copyText(content) {
  if (navigator?.clipboard?.writeText) {
    await navigator.clipboard.writeText(content);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = content;
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  document.body.removeChild(textarea);
}

function ResultsPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const stateEntry = location.state?.entry || null;
  const id = searchParams.get("id");
  const [entry, setEntry] = useState(null);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [skillConfidenceMap, setSkillConfidenceMap] = useState({});
  const [hasUserToggle, setHasUserToggle] = useState(false);

  useEffect(() => {
    const selected = stateEntry || (id ? getAnalysisById(id) : getLatestAnalysis());
    setEntry(selected);
    setHasUserToggle(false);

    if (!selected) {
      setSkillConfidenceMap({});
      return;
    }

    setSkillConfidenceMap(selected.skillConfidenceMap || {});
  }, [id, stateEntry]);

  const allSkills = useMemo(() => getAllSkills(entry?.extractedSkills), [entry]);

  const companyIntel = useMemo(() => {
    if (!entry) return null;
    return entry.companyIntel || buildCompanyIntel({ company: entry.company, jdText: entry.jdText });
  }, [entry]);

  const roundMapping = useMemo(() => {
    if (!entry) return [];
    if (Array.isArray(entry.roundMapping) && entry.roundMapping.length > 0) return entry.roundMapping;
    return buildRoundMapping(entry.extractedSkills || {}, companyIntel);
  }, [entry, companyIntel]);

  const finalScore = useMemo(() => calculateFinalScore(entry?.baseScore || 0, skillConfidenceMap), [entry?.baseScore, skillConfidenceMap]);

  useEffect(() => {
    if (!entry?.id || !hasUserToggle) return;

    const updated = updateAnalysisEntry(entry.id, {
      skillConfidenceMap,
      finalScore,
      updatedAt: new Date().toISOString(),
      companyIntel,
      roundMapping
    });

    if (updated) {
      setEntry(updated);
    }
  }, [entry?.id, hasUserToggle, skillConfidenceMap, finalScore, companyIntel, roundMapping]);

  function onSetConfidence(skill, value) {
    setHasUserToggle(true);
    setSkillConfidenceMap((prev) => ({ ...prev, [skill]: value }));
  }

  async function onCopy(contentBuilder, message) {
    if (!entry) return;
    await copyText(contentBuilder(entry));
    setFeedbackMessage(message);
    setTimeout(() => setFeedbackMessage(""), 1600);
  }

  function onDownloadTxt() {
    if (!entry) return;
    const text = buildDownloadText(entry, finalScore, skillConfidenceMap, companyIntel, roundMapping);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `placement-analysis-${entry.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  if (!entry) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Analysis Found</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-slate-600">Run an analysis from Practice to see results here.</p>
        </CardContent>
      </Card>
    );
  }

  const weakSkills = allSkills.filter((skill) => skillConfidenceMap[skill] !== "know").slice(0, 3);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Analysis Summary</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-5">
          <Stat label="Company" value={entry.company || "-"} />
          <Stat label="Role" value={entry.role || "-"} />
          <Stat label="Base Score" value={`${entry.baseScore}/100`} />
          <Stat label="Final Score" value={`${finalScore}/100`} />
          <Stat label="Updated" value={new Date(entry.updatedAt || entry.createdAt).toLocaleString()} />
        </CardContent>
      </Card>

      {companyIntel ? (
        <Card>
          <CardHeader>
            <CardTitle>Company Intel</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 md:grid-cols-3">
              <Stat label="Company" value={companyIntel.companyName} />
              <Stat label="Industry" value={companyIntel.industry} />
              <Stat label="Estimated Size" value={companyIntel.sizeCategory} />
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Typical Hiring Focus</p>
              <p className="mt-1 text-sm text-slate-800">{companyIntel.typicalHiringFocus}</p>
            </div>
            <p className="text-xs text-slate-500">{companyIntel.modeNote}</p>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Round Mapping</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {roundMapping.map((item, index) => (
              <div key={`${index}-${item.roundTitle}`} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span className="h-3 w-3 rounded-full bg-primary" />
                  {index < roundMapping.length - 1 ? <span className="mt-1 h-14 w-px bg-slate-300" /> : null}
                </div>
                <div className="flex-1 rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="text-sm font-semibold text-slate-900">{item.roundTitle}</p>
                  {item.focusAreas?.length ? <p className="mt-1 text-xs text-slate-600">Focus: {item.focusAreas.join(", ")}</p> : null}
                  <p className="mt-1 text-xs text-slate-600">Why this round matters: {item.whyItMatters}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">Demo Mode: Company intel generated heuristically.</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Export Tools</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onCopy(buildPlanText, "7-day plan copied")}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-primary"
          >
            Copy 7-day plan
          </button>
          <button
            type="button"
            onClick={() => onCopy(buildChecklistText, "Round checklist copied")}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-primary"
          >
            Copy round checklist
          </button>
          <button
            type="button"
            onClick={() => onCopy(buildQuestionsText, "10 questions copied")}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-primary"
          >
            Copy 10 questions
          </button>
          <button
            type="button"
            onClick={onDownloadTxt}
            className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:opacity-90"
          >
            Download as TXT
          </button>
          {feedbackMessage ? <span className="self-center text-xs text-slate-500">{feedbackMessage}</span> : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Key Skills Extracted</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(SKILL_LABELS).map(([key, label]) => {
            const skills = entry.extractedSkills?.[key] || [];
            if (!skills.length) return null;

            return (
              <div key={key}>
                <p className="mb-2 text-sm font-semibold text-slate-800">{label}</p>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => {
                    const know = skillConfidenceMap[skill] === "know";
                    return (
                      <div key={skill} className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2">
                        <p className="text-xs font-semibold text-slate-800">{skill}</p>
                        <div className="mt-2 flex gap-1">
                          <button
                            type="button"
                            onClick={() => onSetConfidence(skill, "know")}
                            className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                              know ? "bg-primary text-white" : "border border-slate-300 bg-white text-slate-700"
                            }`}
                          >
                            I know this
                          </button>
                          <button
                            type="button"
                            onClick={() => onSetConfidence(skill, "practice")}
                            className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                              !know ? "bg-slate-700 text-white" : "border border-slate-300 bg-white text-slate-700"
                            }`}
                          >
                            Need practice
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Round-wise Preparation Checklist</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {(entry.checklist || []).map((round) => (
            <div key={round.roundTitle}>
              <p className="mb-2 text-sm font-semibold text-slate-800">{round.roundTitle}</p>
              <ul className="space-y-2">
                {(round.items || []).map((item) => (
                  <li key={item} className="text-sm text-slate-700">
                    - {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>7-Day Plan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {(entry.plan7Days || []).map((dayPlan) => (
            <div key={dayPlan.day} className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">
                {dayPlan.day}: {dayPlan.focus}
              </p>
              <ul className="mt-2 space-y-1">
                {(dayPlan.tasks || []).map((task) => (
                  <li key={task} className="text-sm text-slate-700">
                    - {task}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>10 Likely Interview Questions</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-2">
            {(entry.questions || []).map((question, index) => (
              <li key={`${index}-${question}`} className="text-sm text-slate-700">
                {index + 1}. {question}
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Action Next</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm font-medium text-slate-700">Top weak skills:</p>
          <div className="flex flex-wrap gap-2">
            {(weakSkills.length ? weakSkills : ["No weak skills marked"]).map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-slate-300 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700"
              >
                {skill}
              </span>
            ))}
          </div>
          <p className="text-sm text-slate-800">Start Day 1 plan now.</p>
        </CardContent>
      </Card>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold text-slate-900">{value}</p>
    </div>
  );
}

export default ResultsPage;

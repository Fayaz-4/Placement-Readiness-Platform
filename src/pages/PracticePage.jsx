import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { buildAnalysis } from "../lib/analysis";
import { makeStrictEntry, saveAnalysis } from "../lib/storage";

function PracticePage() {
  const navigate = useNavigate();
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [jdText, setJdText] = useState("");
  const [error, setError] = useState("");

  const isShortJd = useMemo(() => jdText.trim().length > 0 && jdText.trim().length < 200, [jdText]);

  function onAnalyze() {
    if (!jdText.trim()) {
      setError("Please paste a job description to run analysis.");
      return;
    }

    setError("");

    const generated = buildAnalysis({ company, role, jdText });
    const now = new Date().toISOString();
    const id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const strictEntry = makeStrictEntry({
      id,
      createdAt: now,
      company: company.trim(),
      role: role.trim(),
      jdText,
      extractedSkills: generated.extractedSkills,
      roundMapping: generated.roundMapping,
      checklist: generated.checklist,
      plan7Days: generated.plan7Days,
      questions: generated.questions,
      baseScore: generated.baseScore,
      skillConfidenceMap: generated.skillConfidenceMap,
      finalScore: generated.finalScore,
      updatedAt: now,
      companyIntel: generated.companyIntel
    });

    if (!strictEntry) {
      setError("Could not create analysis entry. Please try again.");
      return;
    }

    saveAnalysis(strictEntry);
    navigate(`/results?id=${strictEntry.id}`);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Analyze Job Description</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Company</label>
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Infosys"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Role</label>
            <input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Software Engineer"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Job Description</label>
          <textarea
            rows={14}
            required
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            placeholder="Paste the full JD text here..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-primary"
          />
        </div>

        {isShortJd ? <p className="text-sm text-amber-700">This JD is too short to analyze deeply. Paste full JD for better output.</p> : null}
        {error ? <p className="text-sm text-red-600">{error}</p> : null}

        <button
          type="button"
          onClick={onAnalyze}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
        >
          Analyze
        </button>
      </CardContent>
    </Card>
  );
}

export default PracticePage;

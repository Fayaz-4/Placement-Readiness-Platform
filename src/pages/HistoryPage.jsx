import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { getHistoryWithMeta } from "../lib/storage";

function HistoryPage() {
  const navigate = useNavigate();
  const { entries, corruptedCount } = useMemo(() => getHistoryWithMeta(), []);

  if (!entries.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>History</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {corruptedCount > 0 ? <p className="text-sm text-amber-700">One saved entry couldn't be loaded. Create a new analysis.</p> : null}
          <p className="text-sm text-slate-600">No analysis history yet. Analyze a JD from Practice first.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>History</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {corruptedCount > 0 ? <p className="text-sm text-amber-700">One saved entry couldn't be loaded. Create a new analysis.</p> : null}
        {entries.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => navigate(`/results?id=${entry.id}`)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-left transition hover:border-primary"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-slate-900">
                {(entry.company || "Unknown Company") + " - " + (entry.role || "Unknown Role")}
              </p>
              <p className="text-xs font-medium text-primary">{entry.finalScore}/100</p>
            </div>
            <p className="mt-1 text-xs text-slate-500">{new Date(entry.updatedAt || entry.createdAt).toLocaleString()}</p>
          </button>
        ))}
      </CardContent>
    </Card>
  );
}

export default HistoryPage;

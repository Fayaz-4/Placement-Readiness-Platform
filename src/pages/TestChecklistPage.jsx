import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import {
  TEST_ITEMS,
  getChecklistProgress,
  getChecklistState,
  resetChecklistState,
  saveChecklistState
} from "../lib/testChecklistStorage";

function TestChecklistPage() {
  const [checklistState, setChecklistState] = useState(() => getChecklistState());

  useEffect(() => {
    saveChecklistState(checklistState);
  }, [checklistState]);

  const progress = useMemo(() => getChecklistProgress(checklistState), [checklistState]);

  function onToggle(id) {
    setChecklistState((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function onReset() {
    setChecklistState(resetChecklistState());
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>PRP Test Checklist</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm font-semibold text-slate-900">Tests Passed: {progress.passed} / {progress.total}</p>
          {progress.allPassed ? (
            <p className="text-sm text-emerald-700">All checks completed. Shipping gate can be unlocked.</p>
          ) : (
            <p className="text-sm text-amber-700">Fix issues before shipping.</p>
          )}
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-primary"
          >
            Reset checklist
          </button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Validation Items</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {TEST_ITEMS.map((item) => (
            <label
              key={item.id}
              className="block rounded-lg border border-slate-200 bg-slate-50 p-3 transition hover:border-primary"
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={checklistState[item.id] || false}
                  onChange={() => onToggle(item.id)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
                />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-slate-900">{item.label}</p>
                  {item.hint ? <p className="text-xs text-slate-500">How to test: {item.hint}</p> : null}
                </div>
              </div>
            </label>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export default TestChecklistPage;

import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { getChecklistProgress, getChecklistState } from "../lib/testChecklistStorage";

function ShipGatePage() {
  const checklistState = getChecklistState();
  const progress = useMemo(() => getChecklistProgress(checklistState), [checklistState]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>PRP Ship Gate</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm font-semibold text-slate-900">Tests Passed: {progress.passed} / {progress.total}</p>

        {progress.allPassed ? (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-sm font-semibold text-emerald-800">Ship Unlocked</p>
            <p className="mt-1 text-sm text-emerald-700">All checklist items are complete. You can proceed to ship.</p>
          </div>
        ) : (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-semibold text-amber-800">Shipping Locked</p>
            <p className="mt-1 text-sm text-amber-700">Fix issues before shipping.</p>
          </div>
        )}

        {!progress.allPassed ? (
          <Link
            to="/prp/07-test"
            className="inline-flex rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Open Test Checklist
          </Link>
        ) : null}
      </CardContent>
    </Card>
  );
}

export default ShipGatePage;

"use client";

import * as React from "react";
import { Button } from "@/ui/components/button";

const PastHistorySection = React.lazy(() =>
  import("@/features/medical-history/past-history/page")
);

export default function PastHistoryAdd() {
  const [showPastHistory, setShowPastHistory] = React.useState(false);

  return (
    <div>
      <div className="mt-4 bg-surface p-4 rounded">
        <div className="flex items-center justify-between">
          <div className="font-medium">Past History?</div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPastHistory(true)}
            >
              Yes
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPastHistory(false)}
            >
              No
            </Button>
          </div>
        </div>
      </div>

      {showPastHistory && (
        <React.Suspense fallback={<div className="mt-2">Loading past history...</div>}>
          <PastHistorySection />
        </React.Suspense>
      )}
    </div>
  );
}

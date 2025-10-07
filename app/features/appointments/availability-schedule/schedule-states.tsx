// Schedule view state components (loading, error, empty)

import type { ReactElement } from "react";
import type { AppError } from "@/core/error/app-error";

export function DefaultLoadingRenderer(): ReactElement {
  return (
    <div className="flex items-center justify-center p-12">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
        <p className="text-sm text-gray-600">Loading schedule...</p>
      </div>
    </div>
  );
}

export function DefaultErrorRenderer({ error }: { error: AppError }): ReactElement {
  return (
    <div className="flex items-center justify-center p-12">
      <div className="max-w-md bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <svg className="w-6 h-6 text-red-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <h3 className="font-semibold text-red-900 mb-1">Failed to load schedule</h3>
            <p className="text-sm text-red-700">{error.message}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DefaultEmptyRenderer(): ReactElement {
  return (
    <div className="flex items-center justify-center p-12">
      <div className="text-center max-w-sm">
        <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No practitioners available</h3>
        <p className="text-sm text-gray-600">There are no practitioners scheduled for this time period.</p>
      </div>
    </div>
  );
}

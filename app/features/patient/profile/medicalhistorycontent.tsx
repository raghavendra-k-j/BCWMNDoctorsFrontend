import React from "react";
import { Icon } from "@iconify/react";

export function MedicalHistoryContent() {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 flex flex-col items-center justify-center min-h-[400px]">
      <Icon icon="mdi:wrench" className="text-6xl text-slate-300 mb-4" />
      <h3 className="text-xl font-semibold text-slate-700 mb-2">Under Development</h3>
      <p className="text-sm text-slate-500">Medical history feature is coming soon</p>
    </div>
  );
}
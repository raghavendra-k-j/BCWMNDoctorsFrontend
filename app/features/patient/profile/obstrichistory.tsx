import React, { useEffect, useContext } from "react";
import { Observer } from "mobx-react-lite";
import { WomanProfileContext } from "./context";
import { useSessionStore } from "@/features/session/context";
import { Icon } from "@iconify/react";
import { formatDate } from "@/core/utils/date-fmt";

export default function ObstetricHistoryContent() {
  const store = useContext(WomanProfileContext);
  const sessionStore = useSessionStore();
  const patientId = sessionStore.patientUser.id.toString();

  useEffect(() => {
    if (patientId) {
      store?.fetchObstetricSummaryData(patientId);
      store?.fetchObstetricHistoryData(patientId);
    }
  }, [patientId]);

  if (!store) return null;

  return (
    <Observer>
      {() => {
        const summaryLoading = store.obstetricSummaryLoading;
        const summaryError = store.obstetricSummaryError;
        const summaryData = store.obstetricSummary;

        const historyLoading = store.obstetricHistoryLoading;
        const historyError = store.obstetricHistoryError;
        const historyData = store.obstetricHistory || [];

        // GLOBAL LOADING
        if ((summaryLoading || historyLoading) && !summaryData && historyData.length === 0) {
          return (
            <div className="flex justify-center items-center h-72">
              <div className="text-center">
                <div className="animate-spin h-8 w-8 border-b-2 border-slate-600 rounded-full mx-auto mb-3"></div>
                <p className="text-slate-600 text-sm font-medium">Loading obstetric data...</p>
              </div>
            </div>
          );
        }

        return (
          <div className="space-y-4">

            {/* ========== COMPACT OBSTETRIC SUMMARY SECTION ========== */}
            <div className="bg-white shadow rounded-lg border border-slate-200 p-3 md:p-4">
              <h3 className="text-xs font-semibold text-slate-900 tracking-wide mb-3 uppercase">
                Obstetric Summary
              </h3>

              {summaryLoading && !summaryData ? (
                <div className="flex justify-center py-6">
                  <div className="animate-spin h-5 w-5 border-b-2 border-slate-600 rounded-full"></div>
                </div>
              ) : summaryError && !summaryData ? (
                <div className="text-center text-red-600 bg-red-50 p-3 rounded-lg border border-red-100 text-xs">
                  <Icon icon="mdi:alert-circle-outline" className="text-lg mb-1 mx-auto" />
                  <p>{summaryError}</p>
                </div>
              ) : !summaryData ? (
                <div className="text-center py-3 text-slate-500 text-xs">
                  No summary available.
                </div>
              ) : (
                <>
                  {/* MOBILE SUMMARY CARDS */}
              {/* MOBILE SUMMARY IN ONE-LINE 3-COLUMN GRID */}
<div className="grid grid-cols-3 gap-2 md:hidden">
  <SummaryInline label="Gravida" value={summaryData.gravida} />
  <SummaryInline label="Para" value={summaryData.para} />
  <SummaryInline label="Term" value={summaryData.totalTermBirths} />
  <SummaryInline label="Preterm" value={summaryData.totalPretermBirths} />
  <SummaryInline label="Abortions" value={summaryData.totalAbortions} />
  <SummaryInline label="Living" value={summaryData.totalLivingChildren} />
  <SummaryInline label="Miscarriages" value={summaryData.totalMiscarriages} />
</div>


                  {/* DESKTOP SUMMARY GRID */}
                  <div className="hidden md:grid md:grid-cols-4 lg:grid-cols-7 gap-2">
                    <SummaryItem label="Gravida" value={summaryData.gravida} />
                    <SummaryItem label="Para" value={summaryData.para} />
                    <SummaryItem label="Term" value={summaryData.totalTermBirths} />
                    <SummaryItem label="Preterm" value={summaryData.totalPretermBirths} />
                    <SummaryItem label="Abortions" value={summaryData.totalAbortions} />
                    <SummaryItem label="Living" value={summaryData.totalLivingChildren} />
                    <SummaryItem label="Miscarriages" value={summaryData.totalMiscarriages} />
                  </div>
                </>
              )}
            </div>

            {/* ========== OBSTETRIC HISTORY SECTION (unchanged) ========== */}
            <div className="bg-white shadow rounded-xl border border-slate-200 p-4">
              <h3 className="text-sm font-semibold text-slate-900 tracking-wide mb-4 uppercase">
                Obstetric History
              </h3>

              {historyLoading && historyData.length === 0 ? (
                <div className="flex justify-center items-center py-12">
                  <div className="text-center">
                    <div className="animate-spin h-8 w-8 border-b-2 border-slate-600 rounded-full mx-auto mb-3"></div>
                    <p className="text-slate-600 text-sm font-medium">Loading obstetric history...</p>
                  </div>
                </div>
              ) : historyError && historyData.length === 0 ? (
                <div className="flex justify-center items-center py-12">
                  <div className="text-center text-red-600 bg-red-50 p-6 rounded-lg border border-red-100 max-w-md mx-auto">
                    <Icon icon="mdi:alert-circle-outline" className="text-2xl mb-3 mx-auto" />
                    <h3 className="font-semibold text-lg mb-1">Unable to load obstetric history</h3>
                    <p className="text-sm">{historyError}</p>
                  </div>
                </div>
              ) : historyData.length === 0 ? (
                <div className="text-center py-10 text-slate-600">No obstetric records found.</div>
              ) : (
                <>
                  {/* MOBILE VIEW */}
                  <div className="space-y-4 md:hidden">
                    {historyData.map((row) => (
                      <div
                        key={row.obstetricHistoryId}
                        className="border border-slate-200 rounded-lg p-4 shadow-sm bg-slate-50"
                      >
                        <div className="mb-2">
                          <p className="text-xs font-semibold text-slate-500">
                            Pregnancy No: {row.pregnancyNo}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-sm">
                         <p>
  <span className="font-semibold">Year:</span>{" "}
  {row.pregnancyYear ? formatDate(new Date(row.pregnancyYear)) : "-"}
</p>

                          <p><span className="font-semibold">Outcome:</span> {row.pregnancyOutcome || "-"}</p>
                          <p><span className="font-semibold">GA:</span> {row.gestationalAge || "-"}</p>
                          <p><span className="font-semibold">Delivery:</span> {row.modeOfDelivery || "-"}</p>
                          <p><span className="font-semibold">Gender:</span> {row.babyGender || "-"}</p>
                          <p><span className="font-semibold">Weight(Kg):</span> {row.babyWeight || "-"}</p>
                          <p className="col-span-2"><span className="font-semibold">Risks:</span> {row.risks || "-"}</p>
                          <p className="col-span-2"><span className="font-semibold">Remarks:</span> {row.remarks || "-"}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* DESKTOP TABLE */}
                  <div className="overflow-x-auto hidden md:block">
                    <table className="min-w-full border border-slate-300">
                      <thead className="bg-slate-100 text-sm">
                        <tr>
                          <th className="border p-2">Preg No</th>
                          <th className="border p-2">Year</th>
                          <th className="border p-2">Outcome</th>
                          <th className="border p-2">GA</th>
                          <th className="border p-2">Delivery</th>
                          <th className="border p-2">Gender</th>
                          <th className="border p-2">Weight(kg)</th>
                          <th className="border p-2">Risks</th>
                          <th className="border p-2">Remarks</th>
                        </tr>
                      </thead>

                      <tbody>
                        {historyData.map((row) => (
                          <tr key={row.obstetricHistoryId} className="text-center text-sm">
                            <td className="border p-2">{row.pregnancyNo}</td>
                            <td className="border p-2">
  {row.pregnancyYear ? formatDate(new Date(row.pregnancyYear)) : "-"}
</td>

                            <td className="border p-2">{row.pregnancyOutcome || "-"}</td>
                            <td className="border p-2">{row.gestationalAge || "-"}</td>
                            <td className="border p-2">{row.modeOfDelivery || "-"}</td>
                            <td className="border p-2">{row.babyGender || "-"}</td>
                            <td className="border p-2">{row.babyWeight || "-"}</td>
                            <td className="border p-2">{row.risks || "-"}</td>
                            <td className="border p-2">{row.remarks || "-"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>
        );
      }}
    </Observer>
  );
}

// Compact SummaryCard
function SummaryCard({ label, value }: { label: string; value?: number | null }) {
  return (
    <div className="border border-slate-200 rounded-md p-2 bg-slate-50">
      <p className="text-[10px] font-semibold text-slate-500 uppercase mb-1">{label}</p>
      <p className="text-lg font-bold text-slate-900">{value ?? 0}</p>
    </div>
  );
}

// Compact SummaryItem
function SummaryItem({ label, value }: { label: string; value?: number | null }) {
  return (
    <div className="border border-slate-200 rounded-md p-2 bg-slate-50 text-center">
      <p className="text-[10px] font-semibold text-slate-500 uppercase mb-1">{label}</p>
      <p className="text-xl font-bold text-slate-900">{value ?? 0}</p>
    </div>
  );
}

function SummaryInline({ label, value }: { label: string; value?: number | null }) {
  return (
    <div className="text-[11px] font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-md p-1">
      {label}: <span className="font-bold">{value ?? 0}</span>
    </div>
  );
}

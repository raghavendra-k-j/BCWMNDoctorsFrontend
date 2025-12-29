import React, { useEffect, useContext } from "react";
import { observer } from "mobx-react-lite";
import { WomanProfileContext } from "./context";
import { useSessionStore } from "@/features/session/context";
import { Icon } from "@iconify/react";
import { formatDate } from "@/core/utils/date-fmt";

import {
  DetailPanelCard,
  DetailPanelHeader,
  DetailPanelTitle,
  DetailPanelContent,
} from "@/features/shared/components/card/detail-panel-card";

const ObstetricHistoryContent = observer(() => {
  const store = useContext(WomanProfileContext);
  const sessionStore = useSessionStore();
  const patientId = sessionStore.patientUser.userId.toString();

  useEffect(() => {
    if (patientId) {
      store?.fetchObstetricSummaryData(patientId);
      store?.fetchObstetricHistoryData(patientId);
    }
  }, [patientId]);

  if (!store) return null;

  const summaryLoading = store.obstetricSummaryLoading;
  const summaryError = store.obstetricSummaryError;
  const summaryData = store.obstetricSummary;

  const historyLoading = store.obstetricHistoryLoading;
  const historyError = store.obstetricHistoryError;
  const historyData = store.obstetricHistory || [];

  // ===== GLOBAL LOADING =====
  if ((summaryLoading || historyLoading) && !summaryData && historyData.length === 0) {
    return (
      <div className="min-h-[200px] flex flex-col items-center justify-center">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mb-3"></div>
        <p className="text-muted-foreground text-sm">Loading obstetric data…</p>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 space-y-6">

      {/* ======================================================
          O B S T E T R I C   S U M M A R Y
      ======================================================= */}
      <DetailPanelCard>
        <DetailPanelHeader>
          <DetailPanelTitle>Obstetric Summary</DetailPanelTitle>
        </DetailPanelHeader>

        <DetailPanelContent className="p-4 lg:p-6">

          {/* Summary Loading */}
          {summaryLoading && !summaryData && (
            <div className="flex justify-center py-6">
              <div className="animate-spin h-5 w-5 border-b-2 border-slate-600 rounded-full"></div>
            </div>
          )}

          {/* Summary Error */}
          {summaryError && !summaryData && (
            <div className="text-center text-red-600 bg-red-50 p-3 rounded-lg border border-red-100 text-xs">
              <Icon icon="mdi:alert-circle-outline" className="text-lg mb-1 mx-auto" />
              <p>{summaryError}</p>
            </div>
          )}

          {/* Empty Summary */}
          {!summaryError && !summaryData && (
            <div className="text-center py-3 text-muted-foreground text-xs">
              No summary available.
            </div>
          )}

          {/* Summary Content */}
          {summaryData && (
            <>
              {/* MOBILE: Inline Summary */}
              <div className="grid grid-cols-3 gap-2 md:hidden">
                <SummaryInline label="Gravida" value={summaryData.gravida} />
                <SummaryInline label="Para" value={summaryData.para} />
                <SummaryInline label="Term" value={summaryData.totalTermBirths} />
                <SummaryInline label="Preterm" value={summaryData.totalPretermBirths} />
                <SummaryInline label="Abortions" value={summaryData.totalAbortions} />
                <SummaryInline label="Living" value={summaryData.totalLivingChildren} />
                <SummaryInline label="Miscarriages" value={summaryData.totalMiscarriages} />
              </div>

              {/* DESKTOP Summary Grid */}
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
        </DetailPanelContent>
      </DetailPanelCard>

      {/* ======================================================
          O B S T E T R I C   H I S T O R Y
      ======================================================= */}
      <DetailPanelCard>
        <DetailPanelHeader>
          <DetailPanelTitle>Obstetric History</DetailPanelTitle>
        </DetailPanelHeader>

        <DetailPanelContent className="p-4 lg:p-6">
          {/* History loading */}
          {historyLoading && historyData.length === 0 && (
            <div className="flex flex-col items-center py-10">
              <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mb-3"></div>
              <p className="text-muted-foreground text-sm">Loading obstetric history…</p>
            </div>
          )}

          {/* Error */}
          {historyError && historyData.length === 0 && (
            <div className="text-center text-red-600 bg-red-50 p-4 rounded-lg border border-red-100">
              <Icon icon="mdi:alert-circle-outline" className="text-2xl mb-3 mx-auto" />
              <p className="font-semibold text-lg">Unable to load obstetric history</p>
              <p className="text-sm">{historyError}</p>
            </div>
          )}

          {/* Empty */}
          {!historyError && historyData.length === 0 && (
            <div className="text-center py-10 text-muted-foreground">
              No obstetric records found.
            </div>
          )}

          {/* CONTENT */}
          {historyData.length > 0 && (
            <>
              {/* MOBILE CARDS */}
              <div className="space-y-4 md:hidden">
                {historyData.map((row) => (
                  <div
                    key={row.pregnancyNo}
                    className="border border-slate-200 rounded-lg p-4 bg-slate-50 shadow-sm"
                  >
                    <p className="text-xs font-semibold text-slate-500 mb-2">
                      Pregnancy #{row.pregnancyNo}
                    </p>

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
                <table className="min-w-full border border-slate-300 text-sm">
                  <thead className="bg-slate-100">
                    <tr>
                      <th className="border p-2">Preg No</th>
                      <th className="border p-2">Year</th>
                      <th className="border p-2">Outcome</th>
                      <th className="border p-2">GA</th>
                      <th className="border p-2">Delivery</th>
                      <th className="border p-2">Gender</th>
                      <th className="border p-2">Weight (kg)</th>
                      <th className="border p-2">Risks</th>
                      <th className="border p-2">Remarks</th>
                    </tr>
                  </thead>

                  <tbody>
                    {historyData.map((row) => (
                      <tr key={row.pregnancyNo} className="text-center">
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
        </DetailPanelContent>
      </DetailPanelCard>
    </div>
  );
});

/* ============= SMALL SUMMARY COMPONENTS ============= */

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

export default ObstetricHistoryContent;

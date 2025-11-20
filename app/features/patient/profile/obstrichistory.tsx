import React, { useEffect, useContext } from "react";
import { Observer } from "mobx-react-lite";
import { WomanProfileContext } from "./context";
import { useSessionStore } from "@/features/session/context";
import { Icon } from "@iconify/react";

export default function ObstetricHistoryContent() {
  const store = useContext(WomanProfileContext);
  const sessionStore = useSessionStore();
  const patientId = sessionStore.patientUser.id.toString();

  // Fetch data ONCE when patientId is ready
  useEffect(() => {
    if (patientId) {
      store?.fetchObstetricHistoryData(patientId);
    }
  }, [patientId]); // IMPORTANT: store removed to avoid re-fetch loops

  if (!store) return null;

  return (
    <Observer>
      {() => {
        const loading = store.obstetricHistoryLoading;
        const error = store.obstetricHistoryError;
        const data = store.obstetricHistory || [];

        // ---------- LOADING ----------
        if (loading && data.length === 0) {
          return (
            <div className="flex justify-center items-center h-72">
              <div className="text-center">
                <div className="animate-spin h-8 w-8 border-b-2 border-slate-600 rounded-full mx-auto mb-3"></div>
                <p className="text-slate-600 text-sm font-medium">
                  Loading obstetric history...
                </p>
              </div>
            </div>
          );
        }

        // ---------- ERROR ----------
        if (error && data.length === 0) {
          return (
            <div className="flex justify-center items-center h-72">
              <div className="text-center text-red-600 bg-red-50 p-6 rounded-lg border border-red-100 max-w-md mx-auto">
                <Icon
                  icon="mdi:alert-circle-outline"
                  className="text-2xl mb-3 mx-auto"
                />
                <h3 className="font-semibold text-lg mb-1">
                  Unable to load obstetric history
                </h3>
                <p className="text-sm">{error}</p>
              </div>
            </div>
          );
        }

        // ---------- EMPTY ----------
        if (data.length === 0) {
          return (
            <div className="text-center py-10 text-slate-600">
              No obstetric records found.
            </div>
          );
        }

        // ---------- SUCCESS UI ----------
        return (
          <div className="bg-white shadow rounded-xl border border-slate-200 p-4">
            <h3 className="text-sm font-semibold text-slate-900 tracking-wide mb-4 uppercase">
              Obstetric History
            </h3>

            {/* MOBILE VIEW */}
            <div className="space-y-4 md:hidden">
              {data.map((row) => (
                <div
                  key={row.obstetricHistoryId}
                  className="border border-slate-200 rounded-lg p-4 shadow-sm bg-slate-50"
                >
                  <div className="flex mb-2">
                    <p>
                      <span className="text-xs font-semibold text-slate-500">
                        Pregnancy No:
                      </span>{" "}
                      {row.pregnancyNo}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <p>
                      <span className="font-semibold">Year:</span>{" "}
                      {row.pregnancyYear}
                    </p>
                    <p>
                      <span className="font-semibold">Outcome:</span>{" "}
                      {row.pregnancyOutcome}
                    </p>
                    <p>
                      <span className="font-semibold">GA:</span>{" "}
                      {row.gestationalAge}
                    </p>
                    <p>
                      <span className="font-semibold">Delivery:</span>{" "}
                      {row.modeOfDelivery}
                    </p>
                    <p>
                      <span className="font-semibold">Gender:</span>{" "}
                      {row.babyGender}
                    </p>
                    <p>
                      <span className="font-semibold">Weight(Kg):</span>{" "}
                      {row.babyWeight}
                    </p>
                    <p className="col-span-2">
                      <span className="font-semibold">Risks:</span>{" "}
                      {row.risks}
                    </p>
                    <p className="col-span-2">
                      <span className="font-semibold">Remarks:</span>{" "}
                      {row.remarks}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* DESKTOP TABLE VIEW */}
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
                  {data.map((row) => (
                    <tr key={row.obstetricHistoryId} className="text-center text-sm">
                      <td className="border p-2">{row.pregnancyNo}</td>
                      <td className="border p-2">{row.pregnancyYear}</td>
                      <td className="border p-2">{row.pregnancyOutcome}</td>
                      <td className="border p-2">{row.gestationalAge}</td>
                      <td className="border p-2">{row.modeOfDelivery}</td>
                      <td className="border p-2">{row.babyGender}</td>
                      <td className="border p-2">{row.babyWeight}</td>
                      <td className="border p-2">{row.risks}</td>
                      <td className="border p-2">{row.remarks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      }}
    </Observer>
  );
}

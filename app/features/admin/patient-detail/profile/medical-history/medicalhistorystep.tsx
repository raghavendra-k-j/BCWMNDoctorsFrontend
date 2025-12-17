import React, { useEffect, useRef } from "react";
import { Observer, observer } from "mobx-react-lite";
import { Field } from "@/ui/components/field";
import { Textarea } from "@/ui/components/textarea";
import { Label } from "@/ui/components/label";
import { Input } from "@/ui/components/input";
import { useMedicalHistoryStore } from "./context";
import { DetailPanelCard } from "@/features/shared/components/card/detail-panel-card";
import { MedicalHistoryStore } from "./store";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { useParams } from "react-router";
import { MedicalHistoryContext } from './context'

interface MedicalHistoryProviderProps {
  children: React.ReactNode;
}

export function MedicalHistoryProvider({ children }: MedicalHistoryProviderProps) {
  const storeRef = useRef<MedicalHistoryStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = new MedicalHistoryStore();
  }
  return (
    <MedicalHistoryContext.Provider value={storeRef.current}>
      {children}
    </MedicalHistoryContext.Provider>
  );
}


function MedicalHistoryStepComponent() {
  const someStore = useMedicalHistoryStore();
  const params = useParams();
  const patientIdStr = params.patientId;
  const patientId = Number(patientIdStr);
  const storeRef = useRef<MedicalHistoryStore | null>(null);
  if (storeRef.current == null) {
    storeRef.current = new MedicalHistoryStore();
  }
  const store = storeRef.current;
  useEffect(() => {
    if (store.medicalDetailState.isInit) {
      store.medicalloadProfile(patientId);
    }
  }, [store, patientId]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    store.saveData();
    alert("Medical history saved successfully!");
  };

  return (
    <MedicalHistoryContext.Provider value={store}>
      <div className="p-4">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Past / Personal History */}
          <DetailPanelCard>
            <SomeCOmponent />
            <section>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
                <Field>
                  <Label>Past History</Label>
                  <Textarea
                    value={store.pasthistory}
                    onChange={(e) => store.updateField("pasthistory", e.target.value)}
                    placeholder="Enter past history"
                    rows={3}
                  />
                </Field>

                <Field>
                  <Label>Personal History</Label>
                  <Textarea
                    value={store.personalhistory}
                    onChange={(e) => store.updateField("personalhistory", e.target.value)}
                    placeholder="Enter personal history"
                    rows={3}
                  />
                </Field>
              </div>
            </section>

            {/* Family / Medication */}
            <section>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
                <Field>
                  <Label>Family History</Label>
                  <Textarea
                    value={store.familyhistory}
                    onChange={(e) => store.updateField("familyhistory", e.target.value)}
                    placeholder="Enter family history"
                    rows={3}
                  />
                </Field>

                <Field>
                  <Label>Present Medication</Label>
                  <Textarea
                    value={store.presentmedication}
                    onChange={(e) => store.updateField("presentmedication", e.target.value)}
                    placeholder="Enter current medication"
                    rows={3}
                  />
                </Field>
              </div>
            </section>
          </DetailPanelCard>

          {/* Obstetric History Table */}
          <DetailPanelCard>
            <section className="p-4">
              <h3 className="text-lg font-semibold mb-4">Previous Obstetric History</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full border border-gray-300 divide-y divide-gray-300">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-3 py-2 text-left">#</th>
                      <th className="px-3 py-2 text-left">Year</th>
                      <th className="px-3 py-2 text-left">Antenatal</th>
                      <th className="px-3 py-2 text-left">Mode of Delivery</th>
                      <th className="px-3 py-2 text-left">Sex</th>
                      <th className="px-3 py-2 text-left">Weight</th>
                      <th className="px-3 py-2 text-left">Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {store.obstetricHistory.map((row, index) => (
                      <tr key={index} className="border-b border-gray-200">
                        <td className="px-3 py-2">{index + 1}</td>
                        {Object.keys(row).map((key) => (
                          <td key={key} className="px-3 py-2">
                            <Input
                              value={(row as any)[key]}
                              onChange={(e) => store.updateObstetricRow(index, key, e.target.value)}
                              placeholder={key.charAt(0).toUpperCase() + key.slice(1)}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => store.addObstetricRow()}
                  className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90"
                >
                  Add
                </button>
              </div>
            </section>
          </DetailPanelCard>
          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90"
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </MedicalHistoryContext.Provider>
  );
}


function SomeCOmponent() {
  const store = useMedicalHistoryStore();
  return (
    <Observer>
      {() => {
        if (store.medicalDetailState.isError) {
          return (
            <AdminPageError
              appError={store.medicalDetailState.error}
              onRetry={() => { }}
            />
          );
        }
        return null;
      }}
    </Observer>
  );
}


function MedicalHistory() {
  return (
    <MedicalHistoryProvider>
      <MedicalHistoryStepComponent />
    </MedicalHistoryProvider>
  );
}

// export const MedicalHistoryStep = observer(MedicalHistory);
export default observer(MedicalHistory);


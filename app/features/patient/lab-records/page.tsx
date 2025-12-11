// features/patient/lab-records/index.tsx
import { useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { PatientLabRecordsContext, PatientLabRecordsStore } from "./store";
import { LabRecordsHeader } from "./header";
import { LabRecordsTable } from "./labrecords";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { useSessionStore } from "@/features/session/context";
import { patientNamespace } from "@/i18n/namespaces";

export default function PatientLabRecordsPage() {
  const sessionStore = useSessionStore();
  const { t } = useTranslation([patientNamespace]);
  const storeRef = useRef<PatientLabRecordsStore | null>(null);

  const patientId = sessionStore.patientUser.id.toString();

  if (!storeRef.current) {
    storeRef.current = new PatientLabRecordsStore({
      t,
      patientId,
    });
  }

  const store = storeRef.current;

  useEffect(() => {
    if (store.labRecordsListState.isInit) {
      store.loadRecords();
    }
  }, []);

  return (
    <PatientLabRecordsContext.Provider value={store}>
      <AdminFixedMain>
        <LabRecordsHeader />
        <LabRecordsTable />
      </AdminFixedMain>
    </PatientLabRecordsContext.Provider>
  );
}
// domain/patients/visits/pages/VisitsPage.tsx
import { useRef, useEffect } from "react";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { VisitsHeader } from "./header";
import { VisitsTable } from "./visitspage";
import { PatientVisitsContext } from "./context";
import { VisitStore } from "./store";

export function VisitsPage() {
  const storeRef = useRef<VisitStore | null>(null);
  if (!storeRef.current) storeRef.current = new VisitStore();

  useEffect(() => {
    storeRef.current!.loadVisits();
  }, []);

  return (
    <PatientVisitsContext.Provider value={storeRef.current}>
      <AdminFixedMain>
        <VisitsHeader />
        <AdminDataTableContainer>
          <VisitsTable />
        </AdminDataTableContainer>
      </AdminFixedMain>
    </PatientVisitsContext.Provider>
  );
}

export default VisitsPage;

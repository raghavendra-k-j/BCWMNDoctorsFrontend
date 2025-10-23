import { useRef, useEffect } from "react";
import { AppointmentContext } from "./context";
import { AppointmentStore } from "./store";
import { AppointmentHeader } from "./header";
import { AppointmentsTable } from "./appointments-table";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";

export default function PatientAppointmentsPage() {
  const storeRef = useRef<AppointmentStore | null>(null);
  if (!storeRef.current) storeRef.current = new AppointmentStore();

  useEffect(() => {
    storeRef.current!.loadAppointments();
  }, []);

  return (
    <AppointmentContext.Provider value={storeRef.current}>
      <AdminFixedMain>
        <div>
          This is header
        </div>
        {/* <AppointmentHeader />  */}
        {/* <AdminDataTableContainer>
          <AppointmentsTable />
        </AdminDataTableContainer> */}
      </AdminFixedMain>
    </AppointmentContext.Provider>
  );
}

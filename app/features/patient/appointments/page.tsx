import { useRef, useEffect } from "react";
import { useNavigate } from "react-router";
import { useTranslation } from "react-i18next";
import { AppointmentContext, AppointmentStore } from "./store";
import { AppointmentHeader } from "./header";
import { AppointmentsTable } from "./appointments-table";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { useSessionStore } from "@/features/session/context";
import { apptMgmtNamespace, apptMgmtOldNamespace, patientNamespace } from "@/i18n/namespaces";

export default function PatientAppointmentsPage() {
  const sessionStore = useSessionStore();
  const navigate = useNavigate();
  const { t } = useTranslation([patientNamespace, apptMgmtNamespace, apptMgmtOldNamespace]);
  const storeRef = useRef<AppointmentStore | null>(null);

  const patientId = sessionStore.patientUser.userId.toString();

  if (!storeRef.current) {
    storeRef.current = new AppointmentStore({
      t,
      navigate,
      patientId,
    });
  }

  const store = storeRef.current;

  useEffect(() => {
    if (store.apptsListState.isInit) {
      store.loadAppointments();
    }
  }, []);

  return (
    <AppointmentContext.Provider value={store}>
      <AdminFixedMain>
        <AppointmentHeader />
        <AppointmentsTable />
      </AdminFixedMain>
    </AppointmentContext.Provider>
  );
}
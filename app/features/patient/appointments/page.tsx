import { useRef, useEffect } from "react"
import { AppointmentContext } from "./context"
import { AppointmentStore } from "./store"
import { AppointmentHeader } from "./header"
import { AppointmentsTable } from "./appointments-table"
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main"
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container"
import { useSessionStore } from "@/features/session/context"

export default function PatientAppointmentsPage() {
  const storeRef = useRef<AppointmentStore | null>(null)
  const sessionStore = useSessionStore()
  const patientId = sessionStore.patientUser.id.toString()

  if (!storeRef.current) storeRef.current = new AppointmentStore()

  useEffect(() => {
    storeRef.current!.loadAppointments(patientId)
  }, [patientId])

  return (
    <AppointmentContext.Provider value={storeRef.current}>
      <AdminFixedMain>
        <AppointmentHeader />
        <AdminDataTableContainer>
          <AppointmentsTable />
        </AdminDataTableContainer>
      </AdminFixedMain>
    </AppointmentContext.Provider>
  )
}

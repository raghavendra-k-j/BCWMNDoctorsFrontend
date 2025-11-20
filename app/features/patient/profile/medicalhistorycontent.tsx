import React, { useContext, useEffect } from "react"
import { WomanProfileContext } from "./context"
import { Icon } from "@iconify/react"
import { formatDate } from "@/core/utils/date-fmt"
import { useSessionStore } from "@/features/session/context"

// Loader for React Router - required to handle data requests
export async function loader() {
  // Return null since data is fetched client-side by the store
  return null;
}

export function MedicalHistoryContent() {
  const store = useContext(WomanProfileContext)
  const sessionStore = useSessionStore()
  const patientId = sessionStore.patientUser.id.toString()
  if (!store) return null

  // Fetch only if not already fetched
  useEffect(() => {
    if (!store.medicalHistory && !store.medicalHistoryLoading) {
      //store.fetchMedicalHistoryData(store.woman?.id?.toString() ?? "")
      store.fetchMedicalHistoryData(patientId);
    }
  }, [store])

  // ----- COMPONENT HELPERS -----
  const InfoItem = ({
    label,
    value,
  }: {
    label: string
    value: string | React.ReactNode
  }) => (
    <div className="flex flex-col">
      <span className="text-xs text-slate-500 font-medium uppercase">
        {label}
      </span>
      <span className="text-sm text-slate-900 font-semibold">
        {value || "-"}
      </span>
    </div>
  )

  const Card = ({
    title,
    icon,
    children,
  }: {
    title: string
    icon?: string
    children: React.ReactNode
  }) => (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
      <div className="flex items-center gap-2 mb-3">
        {icon && (
          <Icon icon={icon} className="text-slate-600 text-base" />
        )}
        <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide">
          {title}
        </h3>
      </div>
      {children}
    </div>
  )

  // ----- LOADING -----
  if (store.medicalHistoryLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-center">
          <div className="animate-spin h-8 w-8 border-b-2 border-slate-600 rounded-full mx-auto mb-3"></div>
          <p className="text-slate-600 text-sm font-medium">
            Loading medical history...
          </p>
        </div>
      </div>
    )
  }
  

  // ----- ERROR / NO DATA -----
  if (store.medicalHistoryError || !store.medicalHistory) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-center text-red-600 bg-red-50 p-6 rounded-lg border border-red-100 max-w-md">
          <Icon
            icon="mdi:alert-circle-outline"
            className="text-2xl mb-3 mx-auto"
          />
          <h3 className="font-semibold text-lg mb-1">
            Unable to load medical history
          </h3>
          <p className="text-sm">
            {store.medicalHistoryError || "Data not available"}
          </p>
        </div>
      </div>
    )
  }

  // ----- FULL CONTENT -----
  const mh = store.medicalHistory

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* PAST HISTORY */}
      <Card title="Past History" icon="mdi:history">
        <div className="space-y-2">
          {/* <InfoItem
            label="Details"
            value={mh.pastHistory || "No past history recorded"}
          /> */}
          <p>{mh.pastHistory|| "No past history recorded"}</p>
          
        </div>
      </Card>

      {/* ALLERGIES */}
      <Card title="Allergies" icon="mdi:alert-circle">
        <p>{mh.pastHistory|| "No past history recorded"}</p>
      </Card>

      {/* SURGICAL HISTORY */}
      <Card title="Surgical History" icon="mdi:hospital-box">
        <p>{mh.surgicalHistory || "No surgical history recorded"}</p>
      </Card>

      {/* MEDICATION */}
      <Card title="Present Medication" icon="mdi:pill">
        <p>{mh.presentMedication || "No current medications"}</p>
      </Card>

      {/* PERSONAL HISTORY */}
      <Card title="Personal History" icon="mdi:account-circle">
        <div className="space-y-2">
          <p>{mh.personalHistory || "No personal history recorded"}</p>
        </div>
      </Card>

      {/* FAMILY HISTORY */}
      <Card title="Family History" icon="mdi:account-group">
        <div className="space-y-2">
          <p>{mh.familyHistory || "No family history recorded"}</p>
        </div>
      </Card>
    </div>
  )
}

export default MedicalHistoryContent;

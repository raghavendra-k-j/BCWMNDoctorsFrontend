import React, { useContext, useEffect } from "react"
import { WomanProfileContext } from "./context"
import { Icon } from "@iconify/react"
import { formatDate } from "@/core/utils/date-fmt"
import { useSessionStore } from "@/features/session/context"

export function MedicalHistoryContent() {
  const store = useContext(WomanProfileContext)
  const sessionStore = useSessionStore()
  const patientId = sessionStore.patientUser.id.toString()
  
  if (!store) return null

  // Fetch medical history when component mounts or patientId changes
  useEffect(() => {
    if (patientId && !store.medicalHistoryLoading) {
      store.fetchMedicalHistoryData(patientId);
    }
  }, [store, patientId]) // Added patientId to dependencies

  // ----- Rest of your component remains the same -----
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

  // Loading state
  if (store.medicalHistoryLoading && !store.medicalHistory) {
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

  // Error state
  if (store.medicalHistoryError && !store.medicalHistory) {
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

  // Data state
  const mh = store.medicalHistory

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* PAST HISTORY */}
      <Card title="Past History" icon="mdi:history">
        <p>{mh?.pastHistory || "No past history recorded"}</p>
      </Card>

      {/* ALLERGIES */}
      <Card title="Allergies" icon="mdi:alert-circle">
        <p>{mh?.allergies || "No known allergies"}</p> {/* Fixed: was using pastHistory */}
      </Card>

      {/* SURGICAL HISTORY */}
      <Card title="Surgical History" icon="mdi:hospital-box">
        <p>{mh?.surgicalHistory || "No surgical history recorded"}</p>
      </Card>

      {/* MEDICATION */}
      <Card title="Present Medication" icon="mdi:pill">
        <p>{mh?.presentMedication || "No current medications"}</p>
      </Card>

      {/* PERSONAL HISTORY */}
      <Card title="Personal History" icon="mdi:account-circle">
        <p>{mh?.personalHistory || "No personal history recorded"}</p>
      </Card>

      {/* FAMILY HISTORY */}
      <Card title="Family History" icon="mdi:account-group">
        <p>{mh?.familyHistory || "No family history recorded"}</p>
      </Card>
    </div>
  )
}

export default MedicalHistoryContent;
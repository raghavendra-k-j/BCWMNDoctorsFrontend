import React, { useContext, useEffect } from "react"
import { WomanProfileContext } from "./context"
import { useSessionStore } from "@/features/session/context"

export function MedicalHistoryContent() {
  const store = useContext(WomanProfileContext)
  const sessionStore = useSessionStore()
  const patientId = sessionStore.patientUser.id.toString()
  
  if (!store) return null

  // Fetch medical history when component mounts or patientId changes
  useEffect(() => {
    if (patientId && !store.medicalHistoryLoading) {
      store.fetchMedicalHistoryData(patientId)
    }
  }, [store, patientId])

  // ----- Helper Components -----
  const InfoItem = ({
    label,
    value,
  }: {
    label: string
    value: string | React.ReactNode
  }) => (
    <div className="flex flex-col">
      <span className="text-xs text-slate-500 font-medium">{label}</span>
      <span className="text-sm text-slate-900 font-semibold">
        {value || "-"}
      </span>
    </div>
  )

  const Card = ({
    title,
    children,
  }: {
    title: string
    children: React.ReactNode
  }) => (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
      <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide mb-3">
        {title}
      </h3>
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
      <Card title="Past History">
        <p>{mh?.pastHistory || "No past history recorded"}</p>
      </Card>

      <Card title="Allergies">
        <p>{mh?.allergies || "No known allergies"}</p>
      </Card>

      <Card title="Surgical History">
        <p>{mh?.surgicalHistory || "No surgical history recorded"}</p>
      </Card>

      <Card title="Present Medication">
        <p>{mh?.presentMedication || "No current medications"}</p>
      </Card>

      <Card title="Personal History">
        <p>{mh?.personalHistory || "No personal history recorded"}</p>
      </Card>

      <Card title="Family History">
        <p>{mh?.familyHistory || "No family history recorded"}</p>
      </Card>
    </div>
  )
}

export default MedicalHistoryContent

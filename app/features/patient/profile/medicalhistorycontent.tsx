import React, { useContext, useEffect } from "react"
import { WomanProfileContext } from "./context"
import { useSessionStore } from "@/features/session/context"

export function MedicalHistoryContent() {
  const store = useContext(WomanProfileContext)
  const sessionStore = useSessionStore()
  const patientId = sessionStore.patientUser.id.toString()

  if (!store) return null

  // Fetch data
  useEffect(() => {
    if (patientId && !store.medicalHistoryLoading) {
      store.fetchMedicalHistoryData(patientId)
    }
  }, [store, patientId])

  // Reusable Card with optional risk tag
  const Card = ({
    title,
    risk,
    children,
  }: {
    title: string
    risk?: boolean
    children: React.ReactNode
  }) => (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
      <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wide mb-3 flex items-center gap-1">
        {title}
        {risk && <span className="text-red-600">*</span>}
      </h3>

      {risk && (
        <div className="text-xs text-red-600 mb-2 font-medium">
          Risk identified
        </div>
      )}

      {children}
    </div>
  )

  // Loading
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

  // Error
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

  const mh = store.medicalHistory

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

      <Card
        title="Past History"
        risk={mh?.pastHistoryHasRisk}
      >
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

      <Card
        title="Personal History"
        risk={mh?.personalHistoryHasRisk}
      >
        <p>{mh?.personalHistory || "No personal history recorded"}</p>
      </Card>

      <Card
        title="Family History"
        risk={mh?.familyHistoryHasRisk}
      >
        <p>{mh?.familyHistory || "No family history recorded"}</p>
      </Card>

    </div>
  )
}

export default MedicalHistoryContent

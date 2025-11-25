import React, { useContext, useEffect } from "react"
import { observer } from "mobx-react-lite"
import { WomanProfileContext } from "./context"
import { useSessionStore } from "@/features/session/context"

export const MedicalHistoryContent = observer(() => {
  const store = useContext(WomanProfileContext)
  const sessionStore = useSessionStore()
  const patientId = sessionStore.patientUser.id.toString()

  if (!store) return null

  // Fetch data when component mounts or patientId changes
  useEffect(() => {
    if (patientId) {
      store.fetchMedicalHistoryData(patientId)
    }
  }, [patientId])

  // Reusable Card component with optional risk tag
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
          {title} {risk && <span className="text-red-500">*</span>}
        </h3>
      
      {risk && (
        <div className="text-xs text-red-600 mb-2 font-medium">
          Risk identified
        </div>
      )}
      {children}
    </div>
  )

  // Loading state
  if (store.medicalHistoryLoading) {
    return (
      <div className="h-8 w-8 border-b-2 border-slate-600 rounded-full mx-auto mb-3">
        <div className="text-center">
          <div className="mb-2 text-lg font-medium">Loading medical history...</div>
          <div className="text-sm text-muted-foreground">Please wait</div>
        </div>
      </div>
    )
  }

  // Error state
  if (store.medicalHistoryError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4">
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <p className="font-semibold text-red-900">Unable to load medical history</p>
            <p className="mt-1 text-sm text-red-700">
              {store.medicalHistoryError || "Data not available"}
            </p>
          </div>
        </div>
      </div>
    )
  }

  const mh = store.medicalHistory

   return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* PAST HISTORY */}
      <Card title="Past History">
        <p>{mh?.pastHistory || "No past history recorded"}</p>
      </Card>

      {/* ALLERGIES */}
      <Card title="Allergies" >
        <p>{mh?.allergies || "No known allergies"}</p> {/* Fixed: was using pastHistory */}
      </Card>

      {/* SURGICAL HISTORY */}
      <Card title="Surgical History" >
        <p>{mh?.surgicalHistory || "No surgical history recorded"}</p>
      </Card>

      {/* MEDICATION */}
      <Card title="Present Medication">
        <p>{mh?.presentMedication || "No current medications"}</p>
      </Card>

      {/* PERSONAL HISTORY */}
      <Card title="Personal History" >
        <p>{mh?.personalHistory || "No personal history recorded"}</p>
      </Card>

      {/* FAMILY HISTORY */}
      <Card title="Family History" >
        <p>{mh?.familyHistory || "No family history recorded"}</p>
      </Card>
    </div>
  )
})

export default MedicalHistoryContent
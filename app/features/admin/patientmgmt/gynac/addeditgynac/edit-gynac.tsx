import { useEffect, useRef, useState } from 'react'
import { Observer } from 'mobx-react-lite'
import { useNavigate, useParams } from 'react-router'
import { buildGynecologyRecordsRoute } from '@/features/shared/routes/admin-routes'
import { AdminFixedMain } from '@/features/shared/components/admin-containers/admin-main'
import { AdminPageLoader } from '@/features/shared/components/states/admin-page-loader'
import { AdminPageError } from '@/features/shared/components/states/admin-page-error'
import { GynacAddStore } from './store'
import { GynacAddContext, usegyaneStore } from './context'
import type { VisitItem } from '../store'
import { useSessionStore } from '@/features/session/context'
import { GlobalNavigationBlocker } from './globalNavigationblocker'
import { AddEditHeader } from "../header";
import { RecordButton, type TranscribeResult } from "@/features/transcribe";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace } from "@/i18n/namespaces";

// Restructured Imports
import {
  generateFormFillingPrompt,
  handleGynacTranscriptionResult,
  useGynacTranscription
} from '../tabs/form-logic/transcription'
import { HOPiFormView } from '../tabs/hopi/hopi-view'
import { ManagementSection } from '../tabs/management-section'
import { ExaminationSection } from '../tabs/examination-section'
interface AncEditPageProps {
  onBack: () => void
  editData: VisitItem
}

export default function AncEditPage({ onBack, editData }: AncEditPageProps) {
  const storeRef = useRef<GynacAddStore | null>(null)
  const sessionStore = useSessionStore()

  if (!storeRef.current) {
    storeRef.current = new GynacAddStore(sessionStore)
  }

  return (
    <GynacAddContext.Provider value={storeRef.current}>
      <PageInner onBack={onBack} editData={editData} />
    </GynacAddContext.Provider>
  )
}

import { VisitStorage } from '../visit-storage'

// ... existing imports

function PageInner({ onBack, editData }: AncEditPageProps) {
  const store = usegyaneStore()
  const { t } = useTranslation(gynecologyNamespace)
  const { patientId, visitId } = useParams() // ✅ Capture visitId
  const navigate = useNavigate()

  useGynacTranscription(store)

  useEffect(() => {
    // Priority: 1. editData prop, 2. visitId from URL, 3. Reset (Add Mode)
    if (editData) {
      store.loadEditData(editData)
    } else if (visitId) {
      // ✅ Fallback: Parse ID from URL and fetch from Storage
      const id = parseInt(visitId, 10)
      const visit = VisitStorage.getById(id)
      if (visit) {
        store.loadEditData(visit)
      } else {
        // Handle case where ID not found (optional: redirect or show error)
        console.warn(`Visit ID ${id} not found`)
        store.resetForm()
      }
    } else {
      store.resetForm()
    }

    if (patientId) {
      store.loadAppointmentDetails(patientId)
    }
  }, [editData, visitId, store, patientId])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    //  Pass navigation callback to submit
    await store.submit(() => {
      // Navigate back using the same logic as the back button
      if (onBack) {
        onBack()
      } else {
        navigate(buildGynecologyRecordsRoute(patientId!))
      }
    })
  }
  // Voice-to-Form: Handle transcription result
  const handleTranscription = (result: TranscribeResult) => {
    handleGynacTranscriptionResult(result, store)
  }

  return (
    <AdminFixedMain>
      <Observer>
        {() => (
          <GlobalNavigationBlocker
            when={store.hasUnsavedChanges}
            onProceed={() => store.markAsSaved()}
            onCancel={() => { }}
          />
        )}
      </Observer>

      <Observer>
        {() => {
          if (store.initDataLoadState?.isLoading) return <AdminPageLoader />
          if (store.initDataLoadState?.isError)
            return (
              <AdminPageError
                appError={store.initDataLoadState.error}
                onRetry={() => store.loadEditData(editData)}
              />
            )

          return (
            <AddEditHeader
              mode='edit'
              patientId={patientId || ''}
              onSubmit={handleSubmit}
              formId='gynac-edit-form'
              submitButtonText={
                store.submitState.isLoading ? t("actions.updating") : t("actions.update")
              }
              isLoading={store.submitState.isLoading}
              headerActions={
                <RecordButton
                  prompt={generateFormFillingPrompt()}
                  onResult={handleTranscription}
                />
              }
              hopiContent={
                <>
                  <HOPiFormView />
                </>
              }
              examinationContent={
                <>
                  <div>
                    <ExaminationSection />
                  </div>
                </>
              }
              managementContent={<ManagementSection />}
            />
          )
        }}
      </Observer>
    </AdminFixedMain>
  )
}

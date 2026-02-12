import { useEffect, useRef, useState } from 'react'
import { Observer } from 'mobx-react-lite'
import { useNavigate, useParams } from 'react-router'
import { buildGynecologyRecordsRoute } from '@/features/shared/routes/admin-routes'
import { AdminFixedMain } from '@/features/shared/components/admin-containers/admin-main'
import { AdminPageLoader } from '@/features/shared/components/states/admin-page-loader'
import { AdminPageError } from '@/features/shared/components/states/admin-page-error'
import { GynacAddStore } from '../stores/gynac-add-store'
import { GynacAddContext, usegyaneStore } from '../context'
import type { VisitItem } from '../../store'
import { useSessionStore } from '@/features/session/context'
import { GlobalNavigationBlocker } from './globalNavigationblocker'
import { AddEditHeader } from "../../header";
import { RecordButton, type TranscribeResult } from "@/features/transcribe";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace } from "@/i18n/namespaces";
import { ActiveMeetingLayout } from "../../../components/active-meeting/layout";

// Restructured Imports
import {
  generateFormFillingPrompt,
  handleGynacTranscriptionResult,
  useGynacTranscription
} from '../../tabs/form-logic/transcription'
import { HOPiFormView } from '../../tabs/hopi/hopi-view'
import { ManagementSection } from '../../tabs/management-section'
import { ExaminationSection } from '../../tabs/examination-section'
import { useActiveMeetingStore } from '../../../components/active-meeting/store'
import VisitApptContextProvider from '../../../components/visit-appt/view'
import { VisitInternalCategory } from '@/domain/appt/models/visit-internal-category'
import { useVisitApptStore } from '../../../components/visit-appt/store'

interface AncEditPageProps {
  onBack: () => void
  editData: VisitItem
}

export default function AncEditPage({ onBack, editData }: AncEditPageProps) {
  const { patientId, visitId } = useParams<{ patientId: string, visitId: string }>()
  if (!patientId || !visitId) {
    throw new Error("Patient ID and Visit ID are required");
  }
  return (
    <VisitApptContextProvider
      patientId={patientId}
      visitInternalCategory={VisitInternalCategory.GYNAE}
      visitId={visitId}
    >
      <ActiveMeetingLayout>
        <EditPageInner onBack={onBack} editData={editData} />
      </ActiveMeetingLayout>
    </VisitApptContextProvider>
  );
}

function EditPageInner({ onBack, editData }: AncEditPageProps) {
  const storeRef = useRef<GynacAddStore | null>(null)
  const sessionStore = useSessionStore()
  const activeMeetingStore = useActiveMeetingStore()
  const { visitId } = useParams()
  // ref to track previous visitId to detect changes
  const lastVisitIdRef = useRef<string | undefined>(visitId);
  const visitApptStore = useVisitApptStore();

  // Re-initialize store if visitId changes (handle route change without unmount)
  // Or if it's the first render
  if (!storeRef.current || (visitId && lastVisitIdRef.current !== visitId)) {
    storeRef.current = new GynacAddStore(sessionStore, activeMeetingStore, visitApptStore)
    lastVisitIdRef.current = visitId;
  }

  return (
    <GynacAddContext.Provider value={storeRef.current}>
      <PageInner onBack={onBack} editData={editData} />
    </GynacAddContext.Provider>
  )
}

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
    } else if (visitId && patientId) {
      // Fetch from API
      store.loadVisitData(patientId, visitId);
    } else {
      store.resetForm()
    }

    if (patientId) {
      store.currentPatientId = patientId;
      store.loadBranchOptions();
      store.dataLoader.loadActiveDiagnoses(patientId);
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
          // Use isPending to catch both INIT and LOADING states
          if (store.initDataLoadState?.isPending) return <AdminPageLoader />
          if (store.initDataLoadState?.isError)
            return (
              <AdminPageError
                appError={store.initDataLoadState.error}
                onRetry={() => {
                  if (editData) {
                    store.loadEditData(editData);
                  } else if (visitId && patientId) {
                    store.loadVisitData(patientId, visitId);
                  }
                }}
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
                  prompt={() => generateFormFillingPrompt(
                    store.activeDiagnoses.map((d: any) => d.diagnosis),
                    store.branchOptions.map((b: any) => b.name || b.branchName)
                  )}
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

import { useSessionStore } from '@/features/session/context'
import { AdminMain } from '@/features/shared/components/admin-containers/admin-main'
import { AdminContainer } from '@/features/shared/components/admin-containers/admin-scrollable-container'
import { AdminPageError } from '@/features/shared/components/states/admin-page-error'
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden"
import { AdminPageLoader } from '@/features/shared/components/states/admin-page-loader'
import { canEditGynaeVisit } from "@/features/shared/permissions/patient-permissions"
import { buildGynecologyRecordsRoute } from '@/features/shared/routes/admin-routes'
import { RecordButton, type RecordButtonRef, type TranscribeResult } from "@/features/transcribe"
import { gynecologyNamespace } from "@/i18n/namespaces"
import { DataState } from "@/ui/utils/data-state"
import { runInAction } from "mobx"
import { Observer } from 'mobx-react-lite'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from "react-i18next"
import { useNavigate, useParams } from 'react-router'
import { AddEditHeader } from "../../header"
import type { VisitItem } from '../../store'
import { GynacAddContext, usegyaneStore } from '../context'
import { GynacAddStore } from '../stores/gynac-add-store'
import { GlobalNavigationBlocker } from './globalNavigationblocker'

// Restructured Imports
import { PageForbidden } from '@/features/common/shared/components/page-forbidden'
import { useVisitApptStore } from '../../../components/visit-appt/store'
import { useMedicalHistoryDataStore } from '../../../medical-history/store'
import { ExaminationSection } from '../../tabs/examination-section'
import {
  generateFormFillingPrompt,
  handleGynacTranscriptionResult,
  useGynacTranscription
} from '../../tabs/form-logic/transcription'
import { HOPiFormView } from '../../tabs/hopi/hopi-view'
import { ManagementSection } from '../../tabs/management-section'
import { GynaeDataProvider } from './medical-history'

interface AncEditPageProps {
  onBack: () => void
  editData: VisitItem
}

// EditGynacPage: Entry point for the Edit Gynac page
export default function AncEditPage({ onBack, editData }: AncEditPageProps) {
  const { patientId, visitId } = useParams<{ patientId: string, visitId: string }>()
  if (!patientId || !visitId) {
    throw new Error("Patient ID and Visit ID are required");
  }

  const sessionStore = useSessionStore();

  // Check Permission
  const hasEditPermission = canEditGynaeVisit(sessionStore.adminUser.sessionRole);
  if (!hasEditPermission) {
    return (
      <AdminMain scrollable={true} centered={true}>
        <PageForbidden />
      </AdminMain>
    );
  }
  
  return (
    <GynaeDataProvider
      patientId={patientId}
      visitId={visitId}
    >
      <EditPageInner onBack={onBack} editData={editData} />
    </GynaeDataProvider>
  );
}

function EditPageInner({ onBack, editData }: AncEditPageProps) {
  const storeRef = useRef<GynacAddStore | null>(null)
  const sessionStore = useSessionStore()
  const { visitId } = useParams()
  // ref to track previous visitId to detect changes
  const lastVisitIdRef = useRef<string | undefined>(visitId);
  const visitApptStore = useVisitApptStore();
  const medicalHistoryDataStore = useMedicalHistoryDataStore();

  // Re-initialize store if visitId changes (handle route change without unmount)
  // Or if it's the first render
  if (!storeRef.current || (visitId && lastVisitIdRef.current !== visitId)) {
    storeRef.current = new GynacAddStore(
      sessionStore,
      visitApptStore,
      medicalHistoryDataStore,
    )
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
  const recordButtonRef = useRef<RecordButtonRef>(null)
  const [isRecordingActive, setIsRecordingActive] = useState(false)
  const { t } = useTranslation(gynecologyNamespace)
  const { patientId, visitId } = useParams() //  Capture visitId
  const navigate = useNavigate()
  const sessionStore = useSessionStore()

  // Permission check: User must have edit permission to access this page
  if (!canEditGynaeVisit(sessionStore.adminUser?.sessionRole)) {
    return (
      <AdminMain scrollable={false} centered={true}>
        <AdminPageForbidden />
      </AdminMain>
    );
  }

  useGynacTranscription(store)


  useEffect(() => {
    const loadData = async () => {
      // Priority: 1. editData prop, 2. visitId from URL, 3. Reset (Add Mode)
      if (editData) {
        store.loadEditData(editData);
      } else if (visitId && patientId) {
        // Fetch from API
        await store.loadVisitData(patientId, visitId);
      } else {
        store.resetForm();
      }

      if (patientId) {
        store.currentPatientId = patientId;
        store.loadBranchOptions();
        store.dataLoader.loadActiveDiagnoses(patientId, visitId || 0);
      }

      // Setup medical history data provider after visit data is loaded
      store.setupMedicalHistoryDataProvider();
    };

    loadData();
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
    <AdminContainer scrollable={false}>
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

          if (store.submitState?.isError) {
            return (
              <AdminPageError
                appError={store.submitState.error}
                onRetry={() => {
                  runInAction(() => {
                    store.submitState = DataState.init();
                  });
                }}
              />
            );
          }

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
                <Observer>
                  {() =>
                    !store.medicalHistoryStore.isMounted ? (
                      <RecordButton
                        ref={recordButtonRef}
                        prompt={() => generateFormFillingPrompt(
                          store.activeDiagnoses.map((d) => d.diagnosis),
                          store.branchOptions.map((b) => (b as any).name || (b as any).branchName)
                        )}
                        onResult={handleTranscription}
                        onStateChange={setIsRecordingActive}
                      />
                    ) : null
                  }
                </Observer>
              }
              isRecordingActive={isRecordingActive}
              onStopRecording={() => recordButtonRef.current?.cancel()}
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
    </AdminContainer>
  )
}

import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageEmpty } from "@/features/shared/components/states/admin-page-empty";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { canCreateGynaeVisit } from "@/features/shared/permissions/patient-permissions";
import { buildGynecologyRecordsRoute } from "@/features/shared/routes/admin-routes";
import { RecordButton, type RecordButtonRef, type TranscribeResult } from "@/features/transcribe";
import { gynecologyNamespace } from "@/i18n/namespaces";
import { ApiError } from "@/infra/api/api-error";
import { DataState } from "@/ui/utils/data-state";
import { runInAction } from "mobx";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { AddEditHeader } from "../../header";
import { GynacAddContext, usegyaneStore } from "../context";
import { GynacAddStore } from "../stores/gynac-add-store";
import { GlobalNavigationBlocker } from "./globalNavigationblocker";

// Restructured Imports
import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
import { AdminContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { useVisitApptStore } from "../../../components/visit-appt/store";
import { useMedicalHistoryDataStore } from "../../../medical-history/store";
import { ExaminationSection } from "../../tabs/examination-section";
import {
  generateFormFillingPrompt,
  handleGynacTranscriptionResult,
  useGynacTranscription
} from "../../tabs/form-logic/transcription";
import { HOPiFormView } from "../../tabs/hopi/hopi-view";
import { ManagementSection } from "../../tabs/management-section";
import { GynaeDataProvider } from "./medical-history";

interface AncAddPageProps {
  onBack?: () => void;
}

// AddGynacPage: Entry point for the Add Gynac page
export default function AncAddPage({ onBack }: AncAddPageProps) {
  const { patientId } = useParams<{ patientId: string }>();
  if (!patientId) {
    throw new Error("Patient ID is required");
  }

  const sessionStore = useSessionStore();

  // Check Permission
  const hasCreatePermission = canCreateGynaeVisit(sessionStore.adminUser.sessionRole);
  if (!hasCreatePermission) {
    return (
      <AdminMain scrollable={true} centered={true}>
        <PageForbidden />
      </AdminMain>
    );
  }

  return (
    <GynaeDataProvider
      patientId={patientId}
      visitId={null}
    >
      <AddPageInner onBack={onBack} />
    </GynaeDataProvider>
  );
}


function AddPageInner({ onBack }: AncAddPageProps) {
  const storeRef = useRef<GynacAddStore | null>(null);
  const sessionStore = useSessionStore();
  const visitApptStore = useVisitApptStore();
  const medicalHistoryStore = useMedicalHistoryDataStore();

  //  Initialize store only once - prevents store recreation on re-renders
  if (!storeRef.current) {
    storeRef.current = new GynacAddStore(
      sessionStore,
      visitApptStore,
      medicalHistoryStore,
    );
  }
  const store = storeRef.current;

  return (
    <GynacAddContext.Provider value={store}>
      <PageInner onBack={onBack} />
    </GynacAddContext.Provider>
  );
}




function PageInner({ onBack }: AncAddPageProps) {
  const store = usegyaneStore();
  const recordButtonRef = useRef<RecordButtonRef>(null);
  const [isRecordingActive, setIsRecordingActive] = useState(false);
  const { t } = useTranslation(gynecologyNamespace);
  const navigate = useNavigate(); // call useNavigate here at component level
  const { patientId } = useParams();
  const [searchParams] = useSearchParams();
  const sessionStore = useSessionStore();

  // Permission check: User must have create permission to access this page
  if (!canCreateGynaeVisit(sessionStore.adminUser.sessionRole)) {
    return (
      <AdminMain scrollable={false} centered={true}>
        <AdminPageForbidden />
      </AdminMain>
    );
  }

  useGynacTranscription(store);

  // INITIALIZATION: Reset form on mount
  useEffect(() => {
    store.resetForm();

    // Pre-fill visit category if passed in URL
    const visitCategory = searchParams.get("visitCategory");
    if (visitCategory) {
      store.visitCategory.set(visitCategory);
    }
    //added parentVisitId for follow-up and triage visit 7-3-2026
    // the source visit's ID is passed in the URL to specify which visit this new one follows chronologically.
    const parentVisitId = searchParams.get("parentVisitId");
    if (parentVisitId) {
      store.parentVisitId = parseInt(parentVisitId);
    }

    if (patientId) {
      store.loadAppointmentDetails(patientId, false).then(() => {
        store.setupMedicalHistoryDataProvider();
        store.markAsSaved();
      });
    }
  }, [store, patientId, searchParams]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    //  Pass navigation callback to submit
    await store.submit(() => {
      // Navigate back using the same logic as the back button
      if (onBack) {
        onBack();
      } else {
        navigate(buildGynecologyRecordsRoute(patientId!));
      }
    });
  };

  // Voice-to-Form: Handle transcription result
  const handleTranscription = (result: TranscribeResult) => {
    handleGynacTranscriptionResult(result, store);
  };

  return (
    <AdminContainer scrollable={false}>
      {/* Global Navigation Blocker - Prevents accidental navigation with unsaved changes */}
      <Observer>
        {() => (
          <GlobalNavigationBlocker
            when={!store.initDataLoadState?.isLoading && !store.initDataLoadState?.isError && store.hasUnsavedChanges}
            onProceed={() => store.markAsSaved()}
            onCancel={() => { }}
          />
        )}
      </Observer>

      {/*  Main Content Area with Form Sections */}
      <Observer>
        {() => {
          if (store.initDataLoadState?.isLoading) return <AdminPageLoader />;

          // Calculate error component if initDataLoadState has an error
          let inlineError: React.ReactNode = null;
          if (store.initDataLoadState?.isError) {
            const error = store.initDataLoadState.error;
            if (error instanceof ApiError) {
              if (error.statusCode === 403) {
                inlineError = <AdminPageForbidden />;
              } else if (error.statusCode === 404) {
                inlineError = (
                  <AdminPageEmpty
                    message="Patient Records Not Found"
                    description="We couldn't find the requested patient information. Please verify the patient ID or try again."
                  />
                );
              }
            }

            // Fallback to standard error component if not handled above
            if (!inlineError) {
              inlineError = (
                <AdminPageError
                  appError={error}
                  onRetry={() => store.loadAppointmentDetails(patientId!, false)}
                />
              );
            }
          }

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
            <>
              <AddEditHeader
                mode="add"
                patientId={patientId || ""}
                onSubmit={handleSubmit}
                formId="gynac-form"
                submitButtonText={
                  store.submitState.isLoading ? t("actions.saving") : t("actions.save")
                }
                isLoading={store.submitState.isLoading}
                error={inlineError}
                isRecordingActive={isRecordingActive}
                onStopRecording={() => recordButtonRef.current?.cancel()}
                headerActions={
                  <Observer>
                    {() =>
                      !store.medicalHistoryStore.isMounted ? (
                        <RecordButton
                          ref={recordButtonRef}
                          prompt={() => generateFormFillingPrompt(
                            store.activeDiagnoses.map((d) => d.diagnosis),
                            store.branchOptions.map((b) => (b as any).name || (b as any).branchName),
                            store.diagnosisStore?.conditions?.map((c) => c.conditionName) || []
                          )}
                          onResult={handleTranscription}
                          onStateChange={setIsRecordingActive}
                        />
                      ) : null
                    }
                  </Observer>
                }
                hopiContent={
                  <>
                    <HOPiFormView error={inlineError} />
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
            </>
          );
        }}
      </Observer>
    </AdminContainer>
  );
}

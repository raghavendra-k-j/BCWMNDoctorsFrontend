import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { buildGynecologyRecordsRoute } from "@/features/shared/routes/admin-routes";
import { RecordButton, type TranscribeResult } from "@/features/transcribe";
import { gynecologyNamespace } from "@/i18n/namespaces";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { AddEditHeader } from "../../header";
import { GynacAddContext, usegyaneStore } from "../context";
import { GynacAddStore } from "../stores/gynac-add-store";
import { GlobalNavigationBlocker } from "./globalNavigationblocker";

// Restructured Imports
import { useActiveMeetingStore } from "../../../active-meeting/context";
import { ActiveMeetingLayout } from "../../../active-meeting/layout";
import { ActiveAppointmentWrapper } from "../../../active-meeting/active-appointment-wrapper";
import { ActiveAppointmentBadge } from "../../../active-meeting/active-appt-badge";
import type { ActiveAppointmentResult } from "../../../active-meeting/active-appointment-store";
import { ExaminationSection } from "../../tabs/examination-section";
import {
  generateFormFillingPrompt,
  handleGynacTranscriptionResult,
  useGynacTranscription
} from "../../tabs/form-logic/transcription";
import { HOPiFormView } from "../../tabs/hopi/hopi-view";
import { ManagementSection } from "../../tabs/management-section";

interface AncAddPageProps {
  onBack?: () => void;
}

export default function AncAddPage({ onBack }: AncAddPageProps) {
  return (
      <ActiveMeetingLayout>
        <AddPageInner onBack={onBack} />
      </ActiveMeetingLayout>
  );
}


function AddPageInner({ onBack }: AncAddPageProps) {
  const storeRef = useRef<GynacAddStore | null>(null);
  const sessionStore = useSessionStore();
  //  Initialize store only once - prevents store recreation on re-renders
  if (!storeRef.current) {
    storeRef.current = new GynacAddStore(sessionStore, useActiveMeetingStore());
  }
  const store = storeRef.current;

  return (
    <GynacAddContext.Provider value={store}>
      <AddPageInnerWithWrapper onBack={onBack} />
    </GynacAddContext.Provider>
  );
}


function AddPageInnerWithWrapper({ onBack }: AncAddPageProps) {
  const { patientId } = useParams();

  return (
    <ActiveAppointmentWrapper patientId={patientId || ""}>
      {(result) => <PageInnerWithAppointment onBack={onBack} result={result} />}
    </ActiveAppointmentWrapper>
  );
}

function PageInnerWithAppointment({ onBack, result }: AncAddPageProps & { result: ActiveAppointmentResult }) {
  const store = usegyaneStore();
  const resultRef = useRef<string | null>(null);

  // Set confirmed appointment when result changes - using useEffect ensures it runs after render
  useEffect(() => {
    const resultKey = result.status === 'confirmed' ? result.data.activeMeetingInfo.apptId : 'independent';

    // Only update if the result key has changed
    if (resultRef.current !== resultKey) {
      console.log("Active appointment result changed:", result);
      resultRef.current = resultKey;

      if (result.status === 'confirmed') {
        console.log("Setting confirmed appointment in store", result.data);
        store.setConfirmedActiveAppointment(result.data);
      }
    }
  }, [store, result]);

  return <PageInner onBack={onBack} />;
}



function PageInner({ onBack }: AncAddPageProps) {
  const store = usegyaneStore();
  const { t } = useTranslation(gynecologyNamespace);
  const navigate = useNavigate(); // call useNavigate here at component level
  const { patientId } = useParams();
  const [searchParams] = useSearchParams();

  useGynacTranscription(store);

  // INITIALIZATION: Reset form on mount
  useEffect(() => {
    store.resetForm();

    // Pre-fill visit category if passed in URL
    const visitCategory = searchParams.get("visitCategory");
    if (visitCategory) {
      store.visitCategory.set(visitCategory);
    }

    if (patientId) {
      store.loadAppointmentDetails(patientId);
    }
  }, [store, patientId, searchParams]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // ✅ Pass navigation callback to submit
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
    <AdminFixedMain>
      {/* Global Navigation Blocker - Prevents accidental navigation with unsaved changes */}
      <Observer>
        {() => (
          <GlobalNavigationBlocker
            when={store.hasUnsavedChanges}
            onProceed={() => store.markAsSaved()}
            onCancel={() => { }}
          />
        )}
      </Observer>

      {/*  Main Content Area with Form Sections */}
      <Observer>
        {() => {
          if (store.initDataLoadState?.isLoading) return <AdminPageLoader />;
          if (store.initDataLoadState?.isError)
            return (
              <AdminPageError
                appError={store.initDataLoadState.error}
                onRetry={() => store.resetForm()}
              />
            );

          return (
            <>
              {/* Active Appointment Badge */}
              <Observer>
                {() => {
                  const confirmedApptId = store.confirmedApptId;
                  if (confirmedApptId) {
                    return (
                      <div className="px-6 py-3">
                        <ActiveAppointmentBadge apptId={confirmedApptId} />
                      </div>
                    );
                  }
                  return null;
                }}
              </Observer>

              <AddEditHeader
                mode="add"
                patientId={patientId || ""}
                onSubmit={handleSubmit}
                formId="gynac-form"
                submitButtonText={
                  store.submitState.isLoading ? t("actions.saving") : t("actions.save")
                }
                isLoading={store.submitState.isLoading}
                headerActions={
                  <RecordButton
                    prompt={() => generateFormFillingPrompt(store.activeDiagnoses.map(d => d.diagnosis))}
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
            </>
          );
        }}
      </Observer>
    </AdminFixedMain>
  );
}

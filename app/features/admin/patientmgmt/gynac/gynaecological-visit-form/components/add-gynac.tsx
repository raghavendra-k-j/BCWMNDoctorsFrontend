import { useEffect, useRef, useState } from "react";
import { Observer } from "mobx-react-lite";
import { useParams, useNavigate, useSearchParams } from "react-router";
import { buildGynecologyRecordsRoute } from "@/features/shared/routes/admin-routes";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { GynacAddStore } from "../stores/gynac-add-store";
import { GynacAddContext, usegyaneStore } from "../context";
import { useSessionStore } from "@/features/session/context";
import { GlobalNavigationBlocker } from "./globalNavigationblocker";
import { AddEditHeader } from "../../header";
import { RecordButton, type TranscribeResult } from "@/features/transcribe";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace } from "@/i18n/namespaces";

// Restructured Imports
import {
  generateFormFillingPrompt,
  handleGynacTranscriptionResult,
  useGynacTranscription
} from "../../tabs/form-logic/transcription";
import { HOPiFormView } from "../../tabs/hopi/hopi-view";
import { ManagementSection } from "../../tabs/management-section";
import { ExaminationSection } from "../../tabs/examination-section";

interface AncAddPageProps {
  onBack?: () => void;
}

export default function AncAddPage({ onBack }: AncAddPageProps) {
  const storeRef = useRef<GynacAddStore | null>(null);
  const sessionStore = useSessionStore();

  //  Initialize store only once - prevents store recreation on re-renders
  if (!storeRef.current) {
    storeRef.current = new GynacAddStore(sessionStore);
  }

  return (
    <GynacAddContext.Provider value={storeRef.current}>
      <PageInner onBack={onBack} />
    </GynacAddContext.Provider>
  );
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
          );
        }}
      </Observer>
    </AdminFixedMain>
  );
}

import { useEffect, useRef, useState } from "react";
import { Observer } from "mobx-react-lite";
import { useParams, useNavigate } from "react-router";
import { buildGynecologyRecordsRoute } from "@/features/shared/routes/admin-routes";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";

import { GynacAddStore } from "./store";
import { GynacAddContext, usegyaneStore } from "./context";
import { useSessionStore } from "@/features/session/context";

import { GlobalNavigationBlocker } from "./globalNavigationblocker";
import { AddEditHeader } from "../header";

import { PrescriptionSection } from "../presciption/prescription-section";

import {
  HOPiFormView,
  InvestigationsView,
  FollowUpView,
  useGynacTranscription
} from "./form";
import { ExaminationPage } from "./examniation/page";

interface AncAddPageProps {
  onBack?: () => void;
}

export default function AncAddPage({ onBack }: AncAddPageProps) {
  const storeRef = useRef<GynacAddStore | null>(null);
  const sessionStore = useSessionStore();

  // 🔒 Initialize store only once - prevents store recreation on re-renders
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
  const navigate = useNavigate(); // call useNavigate here at component level
  const { patientId } = useParams();

  useGynacTranscription(store);

  // 🔄 INITIALIZATION: Reset form on mount
  useEffect(() => {
    store.resetForm();
    if (patientId) {
      store.loadAppointmentDetails(patientId);
    }
  }, [store, patientId]);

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

  return (
    <AdminFixedMain>
      {/* 🚧 Global Navigation Blocker - Prevents accidental navigation with unsaved changes */}
      <Observer>
        {() => (
          <GlobalNavigationBlocker
            when={store.hasUnsavedChanges}
            onProceed={() => store.markAsSaved()}
            onCancel={() => { }}
          />
        )}
      </Observer>

      {/* 📋 Main Content Area with Form Sections */}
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
              submitButtonText={store.submitState.isLoading ? "Saving..." : "Save"}
              isLoading={store.submitState.isLoading}
              hopiContent={
                <>
                  <HOPiFormView />
                </>
              }
              examinationContent={
                <>
                  <div><ExaminationPage /></div>
                </>
              }
              managementContent={
                <>
                  <InvestigationsView />
                  <PrescriptionSection store={store.prescriptionStore} />
                  <FollowUpView />
                </>
              }
            />
          );
        }}
      </Observer>
    </AdminFixedMain>
  );
}
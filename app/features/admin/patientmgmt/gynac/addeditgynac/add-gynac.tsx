import { useEffect, useRef, useState } from "react";
import { Observer } from "mobx-react-lite";
import { useParams, useNavigate } from "react-router";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";

import { AncAddStore } from "./store";
import { AncAddContext, useAncAddStore } from "./context";
import { useSessionStore } from "@/features/session/context";

import { GlobalNavigationBlocker } from "./globalNavigationblocker";
import { AddEditHeader } from "../header";

import {
  VisitDetailsView,
  ObstetricHistoryView,
  PresentingComplaintsView,
  PhysicalExaminationsView,
  ClinicalAssessmentView,
  InvestigationsView,
  FollowUpView
} from "./form";

interface AncAddPageProps {
  onBack?: () => void;
}

export default function AncAddPage({ onBack }: AncAddPageProps) {
  const storeRef = useRef<AncAddStore | null>(null);
  const sessionStore = useSessionStore();

  // 🔒 Initialize store only once - prevents store recreation on re-renders
  if (!storeRef.current) {
    storeRef.current = new AncAddStore(sessionStore);
  }

  return (
    <AncAddContext.Provider value={storeRef.current}>
      <PageInner onBack={onBack} />
    </AncAddContext.Provider>
  );
}

function PageInner({ onBack }: AncAddPageProps) {
  const store = useAncAddStore();
  const navigate = useNavigate(); // ✅ Call useNavigate here at component level
  const { patientId } = useParams();
  const [showBackModal, setShowBackModal] = useState(false);

  // 🔄 INITIALIZATION: Reset form on mount
  useEffect(() => {
    store.resetForm();
  }, [store]);

  const handleBackClick = () => {
    if (store.hasUnsavedChanges) {
      setShowBackModal(true);
    } else {
      if (onBack) {
        onBack();
      } else {
        navigate(`/admin/patients/${patientId}/gynecology-records`);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // ✅ Pass navigation callback to submit
    await store.submit(() => {
      // Navigate back using the same logic as the back button
      if (onBack) {
        onBack();
      } else {
        navigate(`/admin/patients/${patientId}/gynecology-records`);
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
              onBackClick={handleBackClick}
              onSubmit={handleSubmit}
              formId="gynac-form"
              submitButtonText={store.submitState.isLoading ? "Saving..." : "Save"}
              isLoading={store.submitState.isLoading}
              hopiContent={
                <>
                  <div><VisitDetailsView /></div>
                  <div><ObstetricHistoryView /></div>
                  <div><PresentingComplaintsView /></div>
                  <div><ClinicalAssessmentView /></div>
                </>
              }
              examinationContent={
                <>
                  <div><PhysicalExaminationsView /></div>
                </>
              }
              managementContent={
                <>
                  <div><InvestigationsView /></div>
                  <div><FollowUpView /></div>
                </>
              }
            />
          );
        }}
      </Observer>
    </AdminFixedMain>
  );
}
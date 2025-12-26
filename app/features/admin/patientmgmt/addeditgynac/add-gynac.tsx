import { useEffect, useRef, useState } from "react";
import { Observer } from "mobx-react-lite";
import { Calendar, Mic } from "lucide-react";
import { useParams, useNavigate } from "react-router"; // ✅ Add useNavigate import
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import {
  AdminPageHeaderBar,
  AdminTitleGroup
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import {
  AdminPageCrumb,
  AdminPageCrumbSeparator
} from "@/features/shared/components/admin-containers/admin-page-title";

import { SaveButton } from "@/features/shared/components/button/save-button";
import { Button } from "@/ui/components/button";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";

import { AncAddStore } from "./store";
import { AncAddContext, useAncAddStore } from "./context";
import { useSessionStore } from "@/features/session/context";

import { GlobalNavigationBlocker } from "./globalNavigationblocker";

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

  const handleSubmit = async (e: React.FormEvent) => {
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

      {/* 🔝 Page Header with Breadcrumbs and Actions */}
      <AdminPageHeaderBar>
        <AdminTitleGroup>
          {/* Breadcrumb: ANC Visits List */}
          <AdminPageCrumb
            title="Gynecology-Records"
            variant="inactive"
            to={`/admin/patients/${patientId}/gynecology-records`}
            onClick={handleBackClick}
            icon={Calendar}
          />
          <AdminPageCrumbSeparator />
          {/* ➕ Static Title: "Add ANC Visit" */}
          <AdminPageCrumb
            title="Add Gynecology-Record"
            variant="active"
            icon={Calendar}
          />
        </AdminTitleGroup>

        {/* 🎤💾 Action Buttons: Voice Input + Save */}
        <div className="flex gap-2">
          {/* 🎤 Voice Input Button (Future Feature) */}
          <Button
            type="button"
            variant="destructive"
            size="icon"
            className="h-9 w-9 rounded-full"
          >
            <Mic className="h-5 w-5" />
          </Button>

          {/* 💾 Save Button */}
          <Observer>
            {() => (
              <SaveButton
                text={
                  store.submitState.isLoading
                    ? "Saving..."
                    : "Save"
                }
                type="submit"
                form="gynac-form"
                loading={store.submitState.isLoading}
                disabled={store.submitState.isLoading}
              />
            )}
          </Observer>
        </div>
      </AdminPageHeaderBar>

      {/* 📋 Main Content Area with Form Sections */}
      <div>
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
              <div className="p-6 pb-32 max-h-[calc(100vh-200px)] overflow-y-auto">
                <form id="gynac-form" onSubmit={handleSubmit} className="space-y-8">
                  <div><VisitDetailsView /></div>
                  <div><ObstetricHistoryView /></div>
                  <div><PresentingComplaintsView /></div>
                  <div><PhysicalExaminationsView /></div>
                  <div><ClinicalAssessmentView /></div>
                  <div><InvestigationsView /></div>
                  <div><FollowUpView /></div>
                </form>
              </div>
            );
          }}
        </Observer>
      </div>
    </AdminFixedMain>
  );
}
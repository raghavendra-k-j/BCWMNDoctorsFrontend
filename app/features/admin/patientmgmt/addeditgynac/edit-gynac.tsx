import { useEffect, useRef, useState } from "react";
import { Observer } from "mobx-react-lite";
import { Calendar, Mic } from "lucide-react";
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
import type { VisitItem } from "../gynac/store";
import { useSessionStore } from "@/features/session/context";

import { GlobalNavigationBlocker } from "./globalNavigationblocker";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";


import {
  VisitDetailsView,
  ObstetricHistoryView,
  PresentingComplaintsView,
  PhysicalExaminationsView,
  ClinicalAssessmentView,
  InvestigationsView,
  FollowUpView
} from "./form";

interface AncEditPageProps {
  onBack: () => void;
  editData: VisitItem;
}

export default function AncEditPage({ onBack, editData }: AncEditPageProps) {
  const storeRef = useRef<AncAddStore | null>(null);
  const sessionStore = useSessionStore();

  if (!storeRef.current) {
    storeRef.current = new AncAddStore(sessionStore);
  }

  return (
    <AncAddContext.Provider value={storeRef.current}>
      <PageInner onBack={onBack} editData={editData} />
    </AncAddContext.Provider>
  );
}

function PageInner({ onBack, editData }: AncEditPageProps) {
  const store = useAncAddStore();
  const [showBackModal, setShowBackModal] = useState(false);

  useEffect(() => {
    if (editData) {
      store.loadEditData(editData);
    } else {
      store.resetForm();
    }
  }, [editData, store]);

  const handleBackClick = () => {
    if (store.hasUnsavedChanges) {
      setShowBackModal(true);
    } else {
      onBack();
    }
  };

  const handleBackModalConfirm = () => {
    setShowBackModal(false);
    store.markAsSaved();
    onBack();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await store.submit(onBack);
  };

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


      {/* ✅ Reused ConfirmationDialog (instead of custom unsaved modal) */}
      <ConfirmationDialog
        open={showBackModal}
        onOpenChange={(open) => {
          if (!open) setShowBackModal(false);
        }}
        title="Discard Changesss?"
        description="Unsaved changes will be lost. Do you want to continue?"
        confirmLabel="Discard Changes"
        cancelLabel="Cancel"
        variant="destructive"
        onConfirm={handleBackModalConfirm}
      />

      <AdminPageHeaderBar>
        <AdminTitleGroup>
          <AdminPageCrumb
            title="Gynaecology-Record"
            variant="inactive"
            onClick={handleBackClick}
            icon={Calendar}
          />
          <AdminPageCrumbSeparator />
          <AdminPageCrumb
            title="Edit Gynaecology-Record"
            variant="active"
            icon={Calendar}
          />
        </AdminTitleGroup>

        <div className="flex gap-2">
          <Button
            type="button"
            variant="destructive"
            size="icon"
            className="h-9 w-9 rounded-full"
          >
            <Mic className="h-5 w-5" />
          </Button>

          <Observer>
            {() => (
              <SaveButton
                text={store.submitState.isLoading ? "Updating..." : "Update"}
                type="submit"
                form="gynac-edit-form"
                loading={store.submitState.isLoading}
                disabled={store.submitState.isLoading}
              />
            )}
          </Observer>
        </div>
      </AdminPageHeaderBar>

      <div>
        <Observer>
          {() => {
            if (store.initDataLoadState?.isLoading) return <AdminPageLoader />;
            if (store.initDataLoadState?.isError)
              return (
                <AdminPageError
                  appError={store.initDataLoadState.error}
                  onRetry={() => store.loadEditData(editData)}
                />
              );

            return (
              // <div className="p-6 pb-32 max-h-[calc(100vh-200px)] overflow-y-auto space-y-6">
              //   <form id="gynac-edit-form" onSubmit={handleSubmit}>
              //   <VisitDetailsView />
              //     <ObstetricHistoryView />
              //     <PresentingComplaintsView />
              //     <PhysicalExaminationsView />
              //     <ClinicalAssessmentView />
              //     <InvestigationsView />
              //     <FollowUpView />
              //   </form>
              // </div>

              <div className="p-6 pb-32 max-h-[calc(100vh-200px)] overflow-y-auto">
                <form id="gynac-edit-form" onSubmit={handleSubmit} className="space-y-8">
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

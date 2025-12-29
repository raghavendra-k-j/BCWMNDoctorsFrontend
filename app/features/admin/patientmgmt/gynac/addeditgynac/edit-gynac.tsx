import { useEffect, useRef, useState } from "react";
import { Observer } from "mobx-react-lite";
import { useParams } from "react-router";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";

import { AncAddStore } from "./store";
import { AncAddContext, useAncAddStore } from "./context";
import type { VisitItem } from "../store";
import { useSessionStore } from "@/features/session/context";

import { GlobalNavigationBlocker } from "./globalNavigationblocker";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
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
  const { patientId } = useParams();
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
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
            <AddEditHeader
              mode="edit"
              patientId={patientId || ""}
              onBackClick={handleBackClick}
              onSubmit={handleSubmit}
              formId="gynac-edit-form"
              submitButtonText={store.submitState.isLoading ? "Updating..." : "Update"}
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

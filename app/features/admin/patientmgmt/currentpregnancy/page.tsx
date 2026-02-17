// page.tsx - Main page with view/edit/create logic
import { logger } from "@/core/utils/logger";
import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { SaveButton } from "@/features/shared/components/button/save-button";
import {
  DetailPanelCard,
  DetailPanelContent,
  DetailPanelHeader,
  DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import {
  canCreatePregnancy,
  canEditPregnancy,
  canViewPregnancy
} from "@/features/shared/permissions/patient-permissions";
import { RecordButton } from "@/features/transcribe";
import { pregnancyNamespace } from "@/i18n/namespaces";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useBlocker, useParams } from "react-router-dom";
import { usePatientDetailsStore } from "../details/context";
import { CurrentPregnancyContext, useCurrentPregnancyStore } from "./context";
import {
  PregnancyFormFields,
  generateCurrentPregnancyPrompt,
  useTranscriptionHandler
} from "./form";
import { CurrentPregnancyStore } from "./store";



// ============================================================================
// UNIFIED PREGNANCY FORM COMPONENT
// ============================================================================
function PregnancyForm() {
  const { t } = useTranslation([pregnancyNamespace]);
  const store = useCurrentPregnancyStore();
  const patientDetailsStore = usePatientDetailsStore();
  const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);
  const handleTranscriptionResult = useTranscriptionHandler();
  const sessionStore = useSessionStore();
  const canEdit = canEditPregnancy(sessionStore.adminUser.sessionRole);
  const canCreate = canCreatePregnancy(sessionStore.adminUser.sessionRole);

  const handleSubmit = async (e: React.FormEvent) => {
    logger.debug("Form Submit Event Trigged");
    e.preventDefault();
    const success = await store.submit();
    if (success) {
      patientDetailsStore.updateCurrentPregnancy(store.pregnancyData);
    }
  };

  const handleCancel = () => {
    if (store.hasUnsavedChanges) {
      setShowUnsavedChangesDialog(true);
    } else {
      store.cancelEdit();
    }
  };

  const handleCancelWithRevert = () => {
    setShowUnsavedChangesDialog(false);
    store.cancelEdit();
  };

  const handleStayOnPage = () => {
    setShowUnsavedChangesDialog(false);
  };

  return (
    <Observer>
      {() => {
        // Read-only view
        if (store.isReadOnly) {
          return (
            <DetailPanelCard>
              <DetailPanelHeader>
                <div className="flex justify-between items-center">
                  <DetailPanelTitle>  {t("section_current_pregnancy_title")}</DetailPanelTitle>
                  {canEdit && (
                    <Button variant="outline" onClick={() => store.enterEditMode()}>
                      {t("button_edit")}
                    </Button>
                  )}
                </div>
              </DetailPanelHeader>
              <DetailPanelContent className="p-6">
                <PregnancyFormFields idPrefix="view" disabled={true} />
              </DetailPanelContent>
            </DetailPanelCard>
          );
        }

        // Create or Edit form
        return (
          <>
            <form onSubmit={handleSubmit} autoComplete="off">
              <DetailPanelCard>
                <DetailPanelHeader>
                  <div className="flex justify-between items-center">
                    <DetailPanelTitle>
                      {t("section_current_pregnancy_title")}
                      {store.isEditing && " - Edit"}
                    </DetailPanelTitle>
                    <div className="flex items-center gap-2">
                      {(store.isEditing ? canEdit : canCreate) && (
                        <>
                          <RecordButton
                            prompt={generateCurrentPregnancyPrompt()}
                            onResult={handleTranscriptionResult}
                          />
                          {store.isEditing && (
                            <Button
                              variant="outline"
                              type="button"
                              onClick={handleCancel}
                              disabled={store.isLoading}
                            >
                              {t("button_cancel")}
                            </Button>
                          )}
                          <SaveButton
                            text={
                              store.isLoading
                                ? t("button_saving")
                                : store.isEditing
                                  ? t("button_save_changes")
                                  : t("button_save")
                            }
                            type="submit"
                            loading={store.isLoading}
                            disabled={store.isLoading}
                          />
                        </>
                      )}
                    </div>
                  </div>
                </DetailPanelHeader>
                <DetailPanelContent className="p-6">
                  <PregnancyFormFields
                    idPrefix={store.isEditing ? "edit" : "input"}
                    disabled={store.isLoading}
                  />
                </DetailPanelContent>
              </DetailPanelCard>
            </form>

            {store.isEditing && (
              <ConfirmationDialog
                open={showUnsavedChangesDialog}
                onOpenChange={setShowUnsavedChangesDialog}
                title="Unsaved Changes"
                description="You have unsaved changes. Are you sure you want to cancel? Your changes will be lost."
                confirmLabel="Discard Changes"
                cancelLabel="Stay on Page"
                onConfirm={handleCancelWithRevert}
                onCancel={handleStayOnPage}
                variant="destructive"
              />
            )}
          </>
        );
      }}
    </Observer>
  );
}

// ============================================================================
// PAGE INNER - Handles loading and mode switching
// ============================================================================
function PageInner() {
  const { t } = useTranslation([pregnancyNamespace]);
  const store = useCurrentPregnancyStore();
  const { patientId } = useParams<{ patientId: string }>();
  const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);
  const sessionStore = useSessionStore();

  const hasLoadedRef = useRef(false);

  // View Permission Check
  if (!canViewPregnancy(sessionStore.adminUser.sessionRole)) {
    return (
      <AdminFixedMain>
        <AdminScrollableContainer>
          <div className="flex items-center justify-center h-full">
            <AdminPageForbidden />
          </div>
        </AdminScrollableContainer>
      </AdminFixedMain>
    );
  }

  // Navigation blocker for unsaved changes
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      store.hasUnsavedChanges &&
      currentLocation.pathname !== nextLocation.pathname
  );

  useEffect(() => {
    if (patientId && !hasLoadedRef.current) {
      console.log("Loading pregnancy data for patient:", patientId);
      store.loadPregnancyData(patientId);
      hasLoadedRef.current = true;
    }
  }, [patientId, store]);

  useEffect(() => {
    hasLoadedRef.current = false;
  }, [patientId]);

  // Handle navigation blocker
  useEffect(() => {
    if (blocker.state === "blocked") {
      setShowUnsavedChangesDialog(true);
    }
  }, [blocker.state]);

  const handleDiscardChanges = () => {
    setShowUnsavedChangesDialog(false);
    blocker.proceed?.();
  };

  const handleStayOnPage = () => {
    setShowUnsavedChangesDialog(false);
    blocker.reset?.();
  };

  return (
    <AdminFixedMain>
      <AdminScrollableContainer>
        <Observer>
          {() => {
            console.log("Render - Mode:", store.mode, "Load State:", store.loadState);

            // Loading state
            if (store.loadState.isLoading) {
              return (
                <div className="flex items-center justify-center h-full">
                  <AdminPageLoader />
                </div>
              );
            }

            // Error state
            if (store.loadState.isError) {
              return (
                <div className="flex items-center justify-center h-full">
                  <AdminPageError
                    appError={store.loadState.error}
                    onRetry={() => {
                      if (patientId) {
                        hasLoadedRef.current = false;
                        store.loadPregnancyData(patientId);
                        hasLoadedRef.current = true;
                      }
                    }}
                  />
                </div>
              );
            }

            // Loaded - show form
            if (store.loadState.isLoaded) {
              return (
                <>
                  <div className={cn("space-y-5 p-5")}>
                    <PregnancyForm />
                  </div>

                  <ConfirmationDialog
                    open={showUnsavedChangesDialog}
                    onOpenChange={setShowUnsavedChangesDialog}
                    title="Unsaved Changes"
                    description="You have unsaved changes. Are you sure you want to leave this page? Your changes will be lost."
                    confirmLabel="Discard Changes"
                    cancelLabel="Stay on Page"
                    onConfirm={handleDiscardChanges}
                    onCancel={handleStayOnPage}
                    variant="destructive"
                  />
                </>
              );
            }

            return null;
          }}
        </Observer>
      </AdminScrollableContainer>
    </AdminFixedMain>
  );
}

// ============================================================================
// MAIN PAGE COMPONENT
// ============================================================================
export default function CurrentPregnancyPage() {
  const { t } = useTranslation([pregnancyNamespace]);
  const storeRef = useRef<CurrentPregnancyStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = new CurrentPregnancyStore({
      t: t
    });
  }
  const store = storeRef.current;

  return (
    <CurrentPregnancyContext.Provider value={store}>
      <PageInner />
    </CurrentPregnancyContext.Provider>
  );
}

export { useCurrentPregnancyStore } from "./context";

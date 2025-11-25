// Updated page.tsx with unsaved changes warning
import { SaveButton } from "@/features/shared/components/button/save-button";
import {
  DetailPanelCard,
  DetailPanelContent,
  DetailPanelHeader,
  DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Button } from "@/ui/components/button";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import { useBlocker, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { pregnancyNamespace } from "@/i18n/namespaces";
import { cn } from "@/ui/utils/cn";
import { CurrentPregnancyContext, useCurrentPregnancyStore } from "./context";
import { CurrentPregnancyStore } from "./store";


// ============================================================================
// CREATE FORM - For new pregnancy entry
// ============================================================================
function CreatePregnancyForm() {
  const { t } = useTranslation([pregnancyNamespace]);
  const store = useCurrentPregnancyStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await store.createNewPregnancy();
  };

  return (
    <form onSubmit={handleSubmit} autoComplete="off">
      <DetailPanelCard>
        <DetailPanelHeader>
          <div className="flex justify-between items-center">
            <DetailPanelTitle>{t("section_current_pregnancy_title")}</DetailPanelTitle>
            <SaveButton
              text={store.submitState.isLoading ? t("button_saving") : t("button_save")}
              type="submit"
              loading={store.submitState.isLoading}
              disabled={store.submitState.isLoading}
            />
          </div>
        </DetailPanelHeader>

        <DetailPanelContent className="p-6">
          <Observer>
            {() => (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <DateFormField
                    id="input-lmp-date"
                    label={t("field_lmp_date_label")}
                    placeholder={t("field_lmp_date_placeholder")}
                    field={store.lmpDate}
                    disabled={store.submitState.isLoading}
                  />
                  
                  <DateFormField
                    id="input-edd-date"
                    label={t("field_edd_date_label")}
                    placeholder={t("field_edd_date_placeholder")}
                    field={store.eddDate}
                    disabled={store.submitState.isLoading}
                  />
                  
                  <DateFormField
                    id="input-scan-edd-date"
                    label={t("field_scan_edd_date_label")}
                    placeholder={t("field_scan_edd_date_placeholder")}
                    field={store.scanEddDate}
                    disabled={store.submitState.isLoading}
                  />
                  
                  <DateFormField
                    id="input-pregnancy-end-date"
                    label={t("field_pregnancy_end_date_label")}
                    placeholder={t("field_pregnancy_end_date_placeholder")}
                    field={store.pregnancyEndDate}
                    disabled={store.submitState.isLoading}
                  />
                </div>

                <TextareaFormField
                  rows={2}
                  id="input-pregnancy-outcome"
                  label={t("field_pregnancy_outcome_label")}
                  placeholder={t("field_pregnancy_outcome_placeholder")}
                  field={store.pregnancyOutcome}
                  disabled={store.submitState.isLoading}
                />
              </div>
            )}
          </Observer>
        </DetailPanelContent>
      </DetailPanelCard>
    </form>
  );
}

// ============================================================================
// VIEW SCREEN - Display saved pregnancy data (read-only)
// ============================================================================
function ViewPregnancyScreen() {
  const { t } = useTranslation([pregnancyNamespace]);
  const store = useCurrentPregnancyStore();

  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <div className="flex justify-between items-center">
          <DetailPanelTitle>{t("section_current_pregnancy_title")}</DetailPanelTitle>
          <Button variant="outline" onClick={() => store.enterEditMode()}>
            {t("button_edit")}
          </Button>
        </div>
      </DetailPanelHeader>

      <DetailPanelContent className="p-6">
        <Observer>
          {() => (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <DateFormField
                  id="view-lmp-date"
                  label={t("field_lmp_date_label")}
                  placeholder={t("field_lmp_date_placeholder")}
                  field={store.lmpDate}
                  disabled={true}
                />
                
                <DateFormField
                  id="view-edd-date"
                  label={t("field_edd_date_label")}
                  placeholder={t("field_edd_date_placeholder")}
                  field={store.eddDate}
                  disabled={true}
                />
                
                <DateFormField
                  id="view-scan-edd-date"
                  label={t("field_scan_edd_date_label")}
                  placeholder={t("field_scan_edd_date_placeholder")}
                  field={store.scanEddDate}
                  disabled={true}
                />
                
                <DateFormField
                  id="view-pregnancy-end-date"
                  label={t("field_pregnancy_end_date_label")}
                  placeholder={t("field_pregnancy_end_date_placeholder")}
                  field={store.pregnancyEndDate}
                  disabled={true}
                />
              </div>

              <TextareaFormField
                rows={5}
                id="view-pregnancy-outcome"
                label={t("field_pregnancy_outcome_label")}
                placeholder={t("field_pregnancy_outcome_placeholder")}
                field={store.pregnancyOutcome}
                disabled={true}
              />
            </div>
          )}
        </Observer>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// ============================================================================
// EDIT SCREEN - Modify existing pregnancy data
// ============================================================================
function EditPregnancyScreen() {
  const { t } = useTranslation([pregnancyNamespace]);
  const store = useCurrentPregnancyStore();
  const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await store.updateExistingPregnancy();
  };

  const handleCancel = () => {
    // Check for unsaved changes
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
    <>
      <form onSubmit={handleSubmit} autoComplete="off">
        <DetailPanelCard>
          <DetailPanelHeader>
            <div className="flex justify-between items-center">
              <DetailPanelTitle>{t("section_current_pregnancy_title")} - Edit</DetailPanelTitle>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  type="button"
                  onClick={handleCancel}
                  disabled={store.submitState.isLoading}
                >
                  {t("button_cancel")}
                </Button>
                <SaveButton
                  text={
                    store.submitState.isLoading
                      ? t("button_saving")
                      : t("button_save_changes")
                  }
                  type="submit"
                  loading={store.submitState.isLoading}
                  disabled={store.submitState.isLoading}
                />
              </div>
            </div>
          </DetailPanelHeader>

          <DetailPanelContent className="p-6">
            <Observer>
              {() => (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <DateFormField
                      id="edit-lmp-date"
                      label={t("field_lmp_date_label")}
                      placeholder={t("field_lmp_date_placeholder")}
                      field={store.lmpDate}
                      disabled={store.submitState.isLoading}
                    />
                    
                    <DateFormField
                      id="edit-edd-date"
                      label={t("field_edd_date_label")}
                      placeholder={t("field_edd_date_placeholder")}
                      field={store.eddDate}
                      disabled={store.submitState.isLoading}
                    />
                    
                    <DateFormField
                      id="edit-scan-edd-date"
                      label={t("field_scan_edd_date_label")}
                      placeholder={t("field_scan_edd_date_placeholder")}
                      field={store.scanEddDate}
                      disabled={store.submitState.isLoading}
                    />
                    
                    <DateFormField
                      id="edit-pregnancy-end-date"
                      label={t("field_pregnancy_end_date_label")}
                      placeholder={t("field_pregnancy_end_date_placeholder")}
                      field={store.pregnancyEndDate}
                      disabled={store.submitState.isLoading}
                    />
                  </div>

                  <TextareaFormField
                    rows={2}
                    id="edit-pregnancy-outcome"
                    label={t("field_pregnancy_outcome_label")}
                    placeholder={t("field_pregnancy_outcome_placeholder")}
                    field={store.pregnancyOutcome}
                    disabled={store.submitState.isLoading}
                  />
                </div>
              )}
            </Observer>
          </DetailPanelContent>
        </DetailPanelCard>
      </form>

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
    </>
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

  const hasLoadedRef = useRef(false);

  // Navigation blocker for unsaved changes
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      store.hasUnsavedChanges &&
      currentLocation.pathname !== nextLocation.pathname
  );

  useEffect(() => {
    if (patientId && !hasLoadedRef.current) {
      console.log("🔄 Loading pregnancy data for patient:", patientId);
      store.loadPregnancyData(Number(patientId));
      hasLoadedRef.current = true;
    }
  }, [patientId]);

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
            console.log("🎯 Render - Mode:", store.mode, "Load State:", store.loadState);
            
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
                        store.loadPregnancyData(Number(patientId));
                        hasLoadedRef.current = true;
                      }
                    }}
                  />
                </div>
              );
            }

            // Loaded - show appropriate screen based on mode
            if (store.loadState.isLoaded) {
              return (
                <>
                  <div className={cn("space-y-5 p-5")}>
                    {store.mode === "create" && <CreatePregnancyForm />}
                    {store.mode === "view" && <ViewPregnancyScreen />}
                    {store.mode === "edit" && <EditPregnancyScreen />}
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
  if(!storeRef.current) {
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
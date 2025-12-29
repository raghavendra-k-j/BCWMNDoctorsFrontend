import React, { useEffect, useRef, useState } from "react";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import {
  AdminPageHeaderBar,
  AdminTitleGroup
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { Button } from "@/ui/components/button";
import {
  DetailPanelCard,
  DetailPanelContent,
} from "@/features/shared/components/card/detail-panel-card";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Checkbox } from "@/ui/components/checkbox";
import { Label } from "@/ui/components/label";
import { FieldError } from "@/ui/components/field";
import { FileText } from "lucide-react";
import { useBlocker, useParams } from "react-router-dom";
import { MedicalHistoryContext, useMedicalHistoryStore } from "./context";
import { MedicalHistoryStore } from "./store";

import { medicalHistoryNamespace } from "@/i18n/namespaces";
import { AdminPageCrumbSeparator } from "@/features/shared/components/patient-containers/patient-page-title";
import { AutoTextareaFormField } from "@/ui/components/textarea-field/AutoTextareaFormField";

import { locationFormatter } from "@/ui/input-formatters/identity-formatters";
export default function MedicalHistoryPage() {
  const { t } = useTranslation([medicalHistoryNamespace]);
  const storeRef = useRef<MedicalHistoryStore | null>(null);

  if (!storeRef.current) {
    storeRef.current = new MedicalHistoryStore({ t });
  }

  return (
    <MedicalHistoryContext.Provider value={storeRef.current}>
      <PageInner />
    </MedicalHistoryContext.Provider>
  );
}

function PageInner() {
  const { t } = useTranslation([medicalHistoryNamespace]);
  const store = useMedicalHistoryStore();
  const { patientId } = useParams<{ patientId: string }>();
  const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      store.hasUnsavedChanges &&
      currentLocation.pathname !== nextLocation.pathname
  );

  useEffect(() => {
    if (patientId) {
      store.medicalLoadProfile(Number(patientId));
    }
    return () => {
      store.dispose();
    };
  }, [patientId, store]);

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

  const handleCancel = () => {
    // Check for unsaved changes
    if (store.hasUnsavedChanges) {
      // Show confirmation dialog
      setShowUnsavedChangesDialog(true);
    } else {
      // No unsaved changes - just revert and exit edit mode
      store.revertToInitialValues();
      store.setEditing(false);
    }
  };

  const handleCancelWithRevert = () => {
    // This is called from the confirmation dialog when user confirms discard
    setShowUnsavedChangesDialog(false);
    // Revert all changes to initial values
    store.revertToInitialValues();
    // Exit edit mode
    store.setEditing(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await store.submitForm({
      showSuccessToast: true,
      exitEditMode: true
    });

    // If save was successful, the store already exits edit mode
    // No additional action needed here
  };

  return (
    <AdminFixedMain asChild>
      <form onSubmit={handleSubmit} autoComplete="off" className="h-full">
        <AdminPageHeaderBar>
          <AdminTitleGroup>
            <AdminPageCrumb
              title={t("page.title", { defaultValue: "Medical History" })}
              variant="active"
              icon={FileText}
            />
            {store.isEditing && store.hasData && (
              <>
                <AdminPageCrumbSeparator />
                <AdminPageCrumb
                  title={t("page.edit", { defaultValue: "Edit" })}
                  variant="active"
                />
              </>
            )}
          </AdminTitleGroup>
          <Observer>
            {() => {
              // No data = show Save button (create mode)
              if (!store.hasData) {
                return (
                  <SaveButton
                    text={store.submitState.isLoading ? t("actions.saving", { defaultValue: "Saving..." }) : t("actions.save", { defaultValue: "Save" })}
                    type="submit"
                    loading={store.submitState.isLoading}
                    disabled={store.submitState.isLoading}
                  />
                );
              }

              // Has data + editing = show Cancel and Save Changes
              if (store.isEditing) {
                return (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      type="button"
                      onClick={handleCancel}
                      disabled={store.submitState.isLoading}
                    >
                      {t("actions.cancel", { defaultValue: "Cancel" })}
                    </Button>
                    <SaveButton
                      text={store.submitState.isLoading ? t("actions.saving", { defaultValue: "Saving..." }) : t("actions.saveChanges", { defaultValue: "Save Changes" })}
                      type="submit"
                      loading={store.submitState.isLoading}
                      disabled={store.submitState.isLoading}
                    />
                  </div>
                );
              }

              // Has data + not editing = show Edit button
              return (
                <Button variant="outline" onClick={() => store.setEditing(true)}>
                  {t("actions.edit", { defaultValue: "Edit" })}
                </Button>
              );
            }}
          </Observer>
        </AdminPageHeaderBar>

        <AdminScrollableContainer className="px-6 py-6">
          <Observer>
            {() => {
              // Show loading state
              if (store.loadState.isLoading) {
                return (
                  <div className="flex justify-center items-center h-64" role="status" aria-live="polite">
                    <p className="text-slate-500">{t("status.loading", { defaultValue: "Loading..." })}</p>
                  </div>
                );
              }

              // Show error state or editable form for first entry
              if (store.loadState.isError) {
                return (
                  <div className="text-center p-8">
                    <p className="text-red-500 mb-4">{t("errors.load", { defaultValue: "Failed to load medical history" })}</p>
                    <Button onClick={() => store.medicalLoadProfile(Number(patientId))}>
                      {t("actions.retry", { defaultValue: "Retry" })}
                    </Button>
                  </div>
                );
              }

              // No data = show editable form for first-time entry (create mode)
              // Has data + not editing = show read-only form
              // Has data + editing = show editable form (update mode)
              const isFormEditable = !store.hasData || store.isEditing;

              return <MedicalHistoryForm isEditing={isFormEditable} />;
            }}
          </Observer>
        </AdminScrollableContainer>

        <ConfirmationDialog
          open={showUnsavedChangesDialog}
          onOpenChange={setShowUnsavedChangesDialog}
          title={t("dialogs.unsaved.title", { defaultValue: "Unsaved Changes" })}
          description={t("dialogs.unsaved.description", { defaultValue: "You have unsaved changes. Are you sure you want to leave this page? Your changes will be lost." })}
          confirmLabel={t("dialogs.unsaved.confirm", { defaultValue: "Discard Changes" })}
          cancelLabel={t("dialogs.unsaved.cancel", { defaultValue: "Stay on Page" })}
          onConfirm={blocker.state === "blocked" ? handleDiscardChanges : handleCancelWithRevert}
          onCancel={handleStayOnPage}
          variant="destructive"
        />
      </form>
    </AdminFixedMain>
  );
}

interface MedicalHistoryFormProps {
  isEditing: boolean;
}

export function MedicalHistoryForm({ isEditing }: MedicalHistoryFormProps) {
  const store = useMedicalHistoryStore();
  const isDisabled = !isEditing || store.submitState.isLoading;

  return (
    <div className="space-y-6">
      <DetailPanelCard>
        <DetailPanelContent className="p-6">
          <Observer>
            {() => (
              <div className="medical-history-form grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Past History with Risk Checkbox */}
                <div className="space-y-3">
                  <AutoTextareaFormField
                    id="input-past-history"
                    label={store.t("fields.pastHistory.label")}
                    placeholder={store.t("fields.pastHistory.placeholder")}
                    field={store.pastHistory}
                    minRows={3}
                    disabled={isDisabled}
                  />
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="past-history-risk"
                        checked={store.pastHistoryHasRisk}
                        onCheckedChange={(checked) =>
                          store.setPastHistoryHasRisk(!!checked)
                        }
                        disabled={isDisabled}
                      />
                      <Label htmlFor="past-history-risk" className="text-sm cursor-pointer">
                        {store.t("fields.markAsRisk.label")}
                      </Label>
                    </div>
                    {store.pastHistoryRiskError && (
                      <FieldError
                        className="ml-6"
                        errors={[{ message: store.pastHistoryRiskError }]}
                      />
                    )}
                  </div>
                </div>

                {/* Personal History with Risk Checkbox */}
                <div className="space-y-3">
                  <AutoTextareaFormField
                    id="input-personal-history"
                    label={store.t("fields.personalHistory.label")}
                    placeholder={store.t("fields.personalHistory.placeholder")}
                    field={store.personalHistory}
                    minRows={3}
                    maxRows={10}
                    disabled={isDisabled}
                  />
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="personal-history-risk"
                        checked={store.personalHistoryHasRisk}
                        onCheckedChange={(checked) =>
                          store.setPersonalHistoryHasRisk(!!checked)
                        }
                        disabled={isDisabled}
                      />
                      <Label htmlFor="personal-history-risk" className="text-sm cursor-pointer">
                        {store.t("fields.markAsRisk.label")}
                      </Label>
                    </div>
                    {store.personalHistoryRiskError && (
                      <FieldError
                        className="ml-6"
                        errors={[{ message: store.personalHistoryRiskError }]}
                      />
                    )}
                  </div>
                </div>

                {/* Family History with Risk Checkbox */}
                <div className="space-y-3">
                  <AutoTextareaFormField
                    id="input-family-history"
                    label={store.t("fields.familyHistory.label")}
                    placeholder={store.t("fields.familyHistory.placeholder")}
                    field={store.familyHistory}
                    minRows={3}
                    disabled={isDisabled}
                  />
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="family-history-risk"
                        checked={store.familyHistoryHasRisk}
                        onCheckedChange={(checked) =>
                          store.setFamilyHistoryHasRisk(!!checked)
                        }
                        disabled={isDisabled}
                      />
                      <Label htmlFor="family-history-risk" className="text-sm cursor-pointer">
                        {store.t("fields.markAsRisk.label")}
                      </Label>
                    </div>
                    {store.familyHistoryRiskError && (
                      <FieldError
                        className="ml-6"
                        errors={[{ message: store.familyHistoryRiskError }]}
                      />
                    )}
                  </div>
                </div>

                {/* Present Medication */}
                <AutoTextareaFormField
                  id="input-present-medication"
                  label={store.t("fields.presentMedication.label")}
                  placeholder={store.t("fields.presentMedication.placeholder")}
                  field={store.presentMedication}
                  minRows={3}
                  disabled={isDisabled}
                  inputFormatters={[locationFormatter()]}
                />

                {/* Allergies */}
                <AutoTextareaFormField
                  id="input-allergies"
                  label={store.t("fields.allergies.label")}
                  placeholder={store.t("fields.allergies.placeholder")}
                  field={store.allergies}
                  minRows={3}
                  disabled={isDisabled}
                />

                {/* Surgical History */}
                <AutoTextareaFormField
                  id="input-surgical-history"
                  label={store.t("fields.surgicalHistory.label")}
                  placeholder={store.t("fields.surgicalHistory.placeholder")}
                  field={store.surgicalHistory}
                  minRows={3}
                  disabled={isDisabled}
                />
              </div>
            )}
          </Observer>
        </DetailPanelContent>
      </DetailPanelCard>
    </div>
  );
}
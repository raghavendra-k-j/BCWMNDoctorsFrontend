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
import {
  DetailPanelCard,
  DetailPanelContent
} from "@/features/shared/components/card/detail-panel-card";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Checkbox } from "@/ui/components/checkbox";
import { Label } from "@/ui/components/label";
import { FieldError } from "@/ui/components/field";
import { FileText } from "lucide-react";
import { useBlocker, useParams } from "react-router-dom";
import { MedicalHistoryContext, useMedicalHistoryStore } from "./context";
import { MedicalHistoryStore } from "./store";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { medicalHistoryNamespace } from "@/i18n/namespaces";
import { UnderDevelopmentBanner } from "@/features/shared/components/banners/under-development-panel";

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
  const store = useMedicalHistoryStore();
  const { patientId } = useParams<{ patientId: string }>();
  const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] =
    useState(false);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      store.hasUnsavedChanges &&
      currentLocation.pathname !== nextLocation.pathname
  );

  useEffect(() => {
    if (patientId) {
      store.medicalLoadProfile(Number(patientId));
    }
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    store.submitForm();
  };

  return (
    <AdminFixedMain asChild>
      <form onSubmit={handleSubmit} autoComplete="off">
        <AdminPageHeaderBar>
          <AdminTitleGroup>
            <AdminPageCrumb
              title="Medical History"
              variant="active"
              icon={FileText}
            />
          </AdminTitleGroup>
          <Observer>
            {() => (
              <SaveButton
                text={store.submitState.isLoading ? "Saving..." : "Save"}
                type="submit"
                loading={store.submitState.isLoading}
                disabled={store.submitState.isLoading}
              />
            )}
          </Observer>
        </AdminPageHeaderBar>

        <AdminScrollableContainer className="px-6 py-6">
          <UnderDevelopmentBanner />
          <Observer>{() => <MedicalHistoryForm />}</Observer>
        </AdminScrollableContainer>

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
      </form>
    </AdminFixedMain>
  );
}

export function MedicalHistoryForm() {
  const store = useMedicalHistoryStore();

  return (
    <div className="space-y-6">
      <DetailPanelCard>
        <DetailPanelContent className="p-6">
          <Observer>
            {() => (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Past History with Risk Checkbox */}
                <div className="space-y-3">
                  <TextareaFormField
                    id="input-past-history"
                    label={store.t("field_past_history_label")}
                    placeholder={store.t("field_past_history_placeholder")}
                    field={store.pastHistory}
                    rows={3}
                    disabled={store.submitState.isLoading}
                  />
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="past-history-risk"
                        checked={store.pastHistoryHasRisk}
                        onCheckedChange={(checked) =>
                          store.setPastHistoryHasRisk(!!checked)
                        }
                        disabled={store.submitState.isLoading}
                      />
                      <Label
                        htmlFor="past-history-risk"
                        className="text-sm cursor-pointer"
                      >
                        {store.t("field_mark_as_risk_label")}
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
                  <TextareaFormField
                    id="input-personal-history"
                    label={store.t("field_personal_history_label")}
                    placeholder={store.t("field_personal_history_placeholder")}
                    field={store.personalHistory}
                    rows={3}
                    disabled={store.submitState.isLoading}
                  />
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="personal-history-risk"
                        checked={store.personalHistoryHasRisk}
                        onCheckedChange={(checked) =>
                          store.setPersonalHistoryHasRisk(!!checked)
                        }
                        disabled={store.submitState.isLoading}
                      />
                      <Label
                        htmlFor="personal-history-risk"
                        className="text-sm cursor-pointer"
                      >
                        {store.t("field_mark_as_risk_label")}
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
                  <TextareaFormField
                    id="input-family-history"
                    label={store.t("field_family_history_label")}
                    placeholder={store.t("field_family_history_placeholder")}
                    field={store.familyHistory}
                    rows={3}
                    disabled={store.submitState.isLoading}
                  />
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="family-history-risk"
                        checked={store.familyHistoryHasRisk}
                        onCheckedChange={(checked) =>
                          store.setFamilyHistoryHasRisk(!!checked)
                        }
                        disabled={store.submitState.isLoading}
                      />
                      <Label
                        htmlFor="family-history-risk"
                        className="text-sm cursor-pointer"
                      >
                        {store.t("field_mark_as_risk_label")}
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
                <TextareaFormField
                  id="input-present-medication"
                  label={store.t("field_present_medication_label")}
                  placeholder={store.t("field_present_medication_placeholder")}
                  field={store.presentMedication}
                  rows={3}
                  disabled={store.submitState.isLoading}
                />

                {/* Allergies */}
                <TextareaFormField
                  id="input-allergies"
                  label={store.t("field_allergies_label")}
                  placeholder={store.t("field_allergies_placeholder")}
                  field={store.allergies}
                  rows={3}
                  disabled={store.submitState.isLoading}
                />

                {/* Surgical History */}
                <TextareaFormField
                  id="input-surgical-history"
                  label={store.t("field_surgical_history_label")}
                  placeholder={store.t("field_surgical_history_placeholder")}
                  field={store.surgicalHistory}
                  rows={3}
                  disabled={store.submitState.isLoading}
                />
              </div>
            )}
          </Observer>
        </DetailPanelContent>
      </DetailPanelCard>
    </div>
  );
}

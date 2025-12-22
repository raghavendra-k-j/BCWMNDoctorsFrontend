// obstetric-summary-section.tsx
import { SaveButton } from "@/features/shared/components/button/save-button";
import {
  DetailPanelCard,
  DetailPanelContent,
  DetailPanelHeader,
  DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { Button } from "@/ui/components/button";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import {
  digitsOnlyFormatter,
  lengthLimitingFormatter
} from "@/ui/input-formatters";
import { Observer } from "mobx-react-lite";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { useObstetricHistoryStore } from "./context";
import { ConfirmationDialog } from "@/ui/components/alert-dialog";

export function ObstetricSummarySection() {
  const { t } = useTranslation([obstetricHistoryNamespace]);
  const store = useObstetricHistoryStore();
  const [showCancelWarning, setShowCancelWarning] = useState(false);

  const handleSaveSummary = async () => {
    const ok = await store.submitForm();
    if (ok !== false) {
      store.isEditingSummary = false;
    }
  };

  const handleCancelEdit = () => {
    if (store.hasUnsavedChanges) {
      setShowCancelWarning(true);
    } else {
      store.revertToInitialValues();
      store.isEditingSummary = false;
    }
  };

  const handleDiscardChanges = () => {
    setShowCancelWarning(false);
    store.revertToInitialValues();
    store.isEditingSummary = false;
  };

  const handleStayEditing = () => {
    setShowCancelWarning(false);
  };

  const handleSaveChanges = async () => {
    if (!store.validateSummaryFields()) return;
    const ok = await store.submitForm();
    if (ok !== false) {
      store.isEditingSummary = false;
    }
  };

  return (
    <>
      <DetailPanelCard>
        <DetailPanelHeader>
          <div className="flex justify-between items-center">
            <DetailPanelTitle>{t("sections.summary.title")}</DetailPanelTitle>
            <Observer>
              {() => {
                if (store.hasSummaryData && !store.isEditingSummary) {
                  return (
                    <Button
                      variant="outline"
                      type="button"
                      onClick={() => (store.isEditingSummary = true)}
                      disabled={store.submitState.isLoading}
                    >
                      {t("actions.edit")}
                    </Button>
                  );
                }

                if (store.isEditingSummary && store.hasSummaryData) {
                  return (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        type="button"
                        onClick={handleCancelEdit}
                        disabled={store.submitState.isLoading}
                      >
                        {t("actions.cancel")}
                      </Button>
                      <SaveButton
                        text={
                          store.submitState.isLoading
                            ? t("actions.saving")
                            : t("actions.save_changes")
                        }
                        type="button"
                        onClick={handleSaveChanges}
                        loading={store.submitState.isLoading}
                        disabled={store.submitState.isLoading}
                      />
                    </div>
                  );
                }

                if (!store.hasSummaryData) {
                  return (
                    <SaveButton
                      text={
                        store.submitState.isLoading
                          ? t("actions.saving")
                          : t("actions.save")
                      }
                      type="button"
                      onClick={handleSaveSummary}
                      loading={store.submitState.isLoading}
                      disabled={store.submitState.isLoading}
                    />
                  );
                }

                return null;
              }}
            </Observer>
          </div>
        </DetailPanelHeader>
        <DetailPanelContent className="p-4">
          <Observer>
            {() => (
              <div className="flex gap-6">
                <TextFormField
                  label={t("fields.gravida.label")}
                  field={store.gravida}
                  placeholder={t("fields.gravida.placeholder")}
                  className="col-span-1"
                  inputFormatters={[
                    digitsOnlyFormatter(),
                    lengthLimitingFormatter(3)
                  ]}
                  disabled={
                    (store.hasSummaryData && !store.isEditingSummary) ||
                    store.submitState.isLoading
                  }
                />

                <TextFormField
                  label={t("fields.para.label")}
                  field={store.para}
                  placeholder={t("fields.para.placeholder")}
                  className="col-span-1"
                  inputFormatters={[
                    digitsOnlyFormatter(),
                    lengthLimitingFormatter(3)
                  ]}
                  disabled={
                    (store.hasSummaryData && !store.isEditingSummary) ||
                    store.submitState.isLoading
                  }
                />

                <TextFormField
                  label={t("fields.full_term.label")}
                  field={store.totalTermBirths}
                  placeholder={t("fields.full_term.placeholder")}
                  className="col-span-1"
                  inputFormatters={[
                    digitsOnlyFormatter(),
                    lengthLimitingFormatter(3)
                  ]}
                  disabled={
                    (store.hasSummaryData && !store.isEditingSummary) ||
                    store.submitState.isLoading
                  }
                />

                <TextFormField
                  label={t("fields.preterm_birth.label")}
                  field={store.totalPretermBirths}
                  placeholder={t("fields.preterm_birth.placeholder")}
                  className="col-span-1"
                  inputFormatters={[
                    digitsOnlyFormatter(),
                    lengthLimitingFormatter(3)
                  ]}
                  disabled={
                    (store.hasSummaryData && !store.isEditingSummary) ||
                    store.submitState.isLoading
                  }
                />

                <TextFormField
                  label={t("fields.miscarriages.label")}
                  field={store.totalMiscarriages}
                  placeholder={t("fields.miscarriages.placeholder")}
                  className="col-span-1"
                  inputFormatters={[
                    digitsOnlyFormatter(),
                    lengthLimitingFormatter(3)
                  ]}
                  disabled={
                    (store.hasSummaryData && !store.isEditingSummary) ||
                    store.submitState.isLoading
                  }
                />

                <TextFormField
                  label={t("fields.abortions.label")}
                  field={store.totalAbortions}
                  placeholder={t("fields.abortions.placeholder")}
                  className="col-span-1"
                  inputFormatters={[
                    digitsOnlyFormatter(),
                    lengthLimitingFormatter(3)
                  ]}
                  disabled={
                    (store.hasSummaryData && !store.isEditingSummary) ||
                    store.submitState.isLoading
                  }
                />

                <TextFormField
                  label={t("fields.living_children.label")}
                  field={store.totalLivingChildren}
                  placeholder={t("fields.living_children.placeholder")}
                  className="col-span-1"
                  inputFormatters={[
                    digitsOnlyFormatter(),
                    lengthLimitingFormatter(3)
                  ]}
                  disabled={
                    (store.hasSummaryData && !store.isEditingSummary) ||
                    store.submitState.isLoading
                  }
                />
              </div>
            )}
          </Observer>
        </DetailPanelContent>
      </DetailPanelCard>
      <ConfirmationDialog
        open={showCancelWarning}
        onOpenChange={setShowCancelWarning}
        title={t("dialogs.unsaved.title")}
        description={t("dialogs.unsaved.summary_description")}
        confirmLabel={t("actions.discard")}
        cancelLabel={t("actions.keep_editing")}
        onConfirm={handleDiscardChanges}
        onCancel={handleStayEditing}
        variant="destructive"
      />
    </>
  );
}
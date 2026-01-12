//add-obstetric-history-modal.tsx
import { SaveButton } from "@/features/shared/components/button/save-button";
import { Button } from "@/ui/components/button";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { Checkbox } from "@/ui/components/checkbox/checkbox";
import { SearchInput } from "@/ui/components/search-input/search-input";
import { Gender } from "@/domain/common/models/gender";
import {
  ActionDialog,
  ActionDialogBody,
  ActionDialogCloseButton,
  ActionDialogContent,
  ActionDialogFooter,
  ActionDialogHeader,
  ActionDialogTitle
} from "@/ui/components/dialog/action-dialog";
// import { YearPicker } from "@/ui/components/date-field/year-picker";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { useObstetricHistoryStore } from "./context";
import { ShieldAlert, X, ChevronDown, ChevronUp, AlertTriangle } from "lucide-react";
import { lengthLimitingFormatter, digitsOnlyFormatter } from "@/ui/input-formatters";
import { decimalNumberFormatter } from "@/ui/input-formatters/base-formatters";
import { YearFormField } from "@/ui/components/date-field/year-picker";
import { CONCEPTION_METHOD_OPTIONS, MODE_OF_DELIVERY_OPTIONS, PREGNANCY_OUTCOME_OPTIONS, PREGNANCY_COMPLICATIONS } from "./config";


interface AddObstetricHistoryModalProps {
  open: boolean;
  onClose: () => void;
  isEditing?: boolean;
  editingIndex?: number | null;
}

export function AddObstetricHistoryModal({
  open,
  onClose,
  isEditing,
}: AddObstetricHistoryModalProps) {
  const { t } = useTranslation([obstetricHistoryNamespace]);
  const store = useObstetricHistoryStore();
  const [showCancelWarning, setShowCancelWarning] = useState(false);
  const [isRiskSummaryOpen, setIsRiskSummaryOpen] = useState(true);
  const [complicationSearchQuery, setComplicationSearchQuery] = useState("");
  const prevOpenRef = useRef(open);

  useEffect(() => {
    // Only initialize when modal opens (transitions from closed to open)
    // and only if NOT in editing mode
    if (open && !prevOpenRef.current && !isEditing) {
      const nextPregnancyNo = store.ObstetricHistory.length + 1;
      store.initializeModalFields(nextPregnancyNo.toString());
    }
    prevOpenRef.current = open;
  }, [open, isEditing, store]);

  const handleSave = async () => {
    try {
      await store.saveModalData();
      onClose();
    } catch (error) {
      console.error("Failed to add obstetric history:", error);
    }
  };

  const handleCancelClick = () => {
    if (store.hasUnsavedModalChanges) {
      setShowCancelWarning(true);
    } else {
      store.resetModalFields();
      onClose();
    }
  };

  const handleDiscardModalChanges = () => {
    setShowCancelWarning(false);
    store.resetModalFields();
    onClose();
  };

  const handleStayInModal = () => {
    setShowCancelWarning(false);
  };

  return (
    <>
      <ActionDialog
        open={open}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            handleCancelClick();
          }
        }}
      >
        <ActionDialogContent className="max-w-2xl min-h-60 h-full max-h-[700px]">
          <ActionDialogHeader>
            <ActionDialogTitle>
              {isEditing ? t("modals.edit.title") : t("modals.add.title")}
            </ActionDialogTitle>
            <ActionDialogCloseButton onClose={handleCancelClick} />
          </ActionDialogHeader>

          <Observer>
            {() => (
              <ActionDialogBody className="p-6">
                <div className="grid grid-cols-12 gap-4">

                  {store.modalFields.pregnancyNo && (
                    <div className="col-span-4">
                      <TextFormField
                        id="input-pregnancy-no"
                        label={t("fields.pregnancy_no.label")}
                        placeholder={t("fields.pregnancy_no.placeholder")}
                        field={store.modalFields.pregnancyNo}
                        disabled={true}
                      />
                    </div>
                  )}

                  {store.modalFields.yearField && (
                    <div className="col-span-4">
                      <YearFormField
                        id="input-year"
                        label={t("fields.year.label")}
                        placeholder={t("fields.year.placeholder")}
                        field={store.modalFields.yearField}
                        disabled={store.modalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {store.modalFields.conceptionMethodField && (
                    <div className="col-span-4">
                      <SelectFormField
                        id="input-conception-method"
                        label="Conception"
                        placeholder="Select method..."
                        field={store.modalFields.conceptionMethodField}
                        options={Array.from(CONCEPTION_METHOD_OPTIONS)}
                        optionValue={(option: string) => option}
                        optionLabel={(option: string) => option}
                        disabled={store.modalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {store.modalFields.numberOfFetusField && (
                    <div className="col-span-4">
                      <TextFormField
                        id="input-number-of-fetus"
                        label="# of Fetus"
                        placeholder="1"
                        field={store.modalFields.numberOfFetusField}
                        disabled={store.modalSaveState.isLoading}
                        inputFormatters={[
                          digitsOnlyFormatter(),
                          lengthLimitingFormatter(2)
                        ]}
                      />
                    </div>
                  )}


                  {store.modalFields.gestationalAgeField && (
                    <div className="col-span-4">
                      <TextFormField
                        id="input-gestational-age"
                        label={t("fields.gestational_age.label")}
                        placeholder={t("fields.gestational_age.placeholder")}
                        field={store.modalFields.gestationalAgeField}
                        disabled={store.modalSaveState.isLoading}
                        inputFormatters={[
                          digitsOnlyFormatter(),
                          lengthLimitingFormatter(2)
                        ]}
                      />
                    </div>
                  )}

                  {store.modalFields.deliveryModeField && (
                    <div className="col-span-4">
                      <SelectFormField
                        id="input-delivery-mode"
                        label={t("fields.delivery_mode.label")}
                        placeholder={t("fields.delivery_mode.placeholder")}
                        field={store.modalFields.deliveryModeField}
                        options={Array.from(MODE_OF_DELIVERY_OPTIONS)}
                        optionValue={(option: string) => option}
                        optionLabel={(option: string) => option}
                        disabled={store.modalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {/* Fetus Details Section - Dynamic based on # of Fetus */}
                  <Observer>
                    {() => {
                      const numberOfFetuses = parseInt(store.modalFields.numberOfFetusField?.value || "0");

                      if (numberOfFetuses > 0) {
                        return (
                          <div className="col-span-12">
                            <div className="space-y-3">
                              <h3 className="text-sm font-semibold text-primary flex items-center gap-2">
                                <span className="text-lg">👶</span>
                                Fetus Details
                              </h3>

                              {/* Fetus Details Table */}
                              <div className="border border-strong rounded-(--input-radius) overflow-hidden">
                                <table className="w-full">
                                  <thead className="bg-surface-container">
                                    <tr className="border-b border-strong">
                                      <th className="px-3 py-2 text-left text-xs font-semibold text-on-surface w-12">#</th>
                                      <th className="px-3 py-2 text-left text-xs font-semibold text-on-surface">Outcome</th>
                                      <th className="px-3 py-2 text-left text-xs font-semibold text-on-surface">Gender</th>
                                      <th className="px-3 py-2 text-left text-xs font-semibold text-on-surface">Birth Weight (grams)</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {store.fetusDetails.map((fetus, index) => (
                                      <tr key={index} className="border-b border-default last:border-b-0">
                                        <td className="px-3 py-2">
                                          <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold">
                                            {index + 1}
                                          </div>
                                        </td>
                                        <td className="px-3 py-2">
                                          <SelectFormField
                                            id={`input-fetus-outcome-${index}`}
                                            placeholder="Select outcome..."
                                            field={fetus.outcome}
                                            options={Array.from(PREGNANCY_OUTCOME_OPTIONS)}
                                            optionValue={(option: string) => option}
                                            optionLabel={(option: string) => option}
                                            disabled={store.modalSaveState.isLoading}
                                            label=""
                                          />
                                        </td>
                                        <td className="px-3 py-2">
                                          <SelectFormField
                                            id={`input-fetus-gender-${index}`}
                                            placeholder="Select..."
                                            field={fetus.gender}
                                            options={Gender.values}
                                            optionValue={(g: Gender) => g.value}
                                            optionLabel={(g: Gender) => g.label}
                                            disabled={store.modalSaveState.isLoading}
                                            label=""
                                          />
                                        </td>
                                        <td className="px-3 py-2">
                                          <TextFormField
                                            id={`input-fetus-weight-${index}`}
                                            placeholder="Enter weight in grams"
                                            field={fetus.weight}
                                            disabled={store.modalSaveState.isLoading}
                                            inputFormatters={[
                                              digitsOnlyFormatter(),
                                              lengthLimitingFormatter(5)
                                            ]}
                                            label=""
                                          />
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  </Observer>

                  {store.modalFields.outcomeField && false && (
                    <div className="col-span-4">
                      <SelectFormField
                        id="input-outcome"
                        label={t("fields.outcome.label")}
                        placeholder={t("fields.outcome.placeholder")}
                        field={store.modalFields.outcomeField!}
                        options={[]}
                        optionValue={(o: string) => o}
                        optionLabel={(o: string) => o}
                        disabled={store.modalSaveState.isLoading}
                      />
                    </div>
                  )}
                  {store.modalFields.babyGenderField && false && (
                    <div className="col-span-4">
                      <SelectFormField
                        id="input-baby-gender"
                        label={t("fields.baby_gender.label")}
                        placeholder={t("fields.baby_gender.placeholder")}
                        field={store.modalFields.babyGenderField!}
                        options={Gender.values}
                        optionValue={(g: Gender) => g.value}
                        optionLabel={(g: Gender) => g.label}
                        disabled={store.modalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {store.modalFields.babyWeightField && false && (
                    <div className="col-span-4">
                      <TextFormField
                        id="input-baby-weight"
                        label={t("fields.baby_weight.label")}
                        placeholder={t("fields.baby_weight.placeholder")}
                        field={store.modalFields.babyWeightField!}
                        inputFormatters={[
                          decimalNumberFormatter(),
                          lengthLimitingFormatter(9)
                        ]}
                        disabled={store.modalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {/* Previous Pregnancy Complications Section */}
                  {store.modalFields.risksField && (
                    <div className="col-span-12">
                      <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-on-surface">
                          Previous Pregnancy Complications
                        </h3>

                        {/* Risk Summary Accordion */}
                        {store.selectedRisks.length > 0 && (
                          <div className="border border-destructive/20 bg-destructive/5 rounded-(--input-radius) overflow-hidden transition-all duration-200">
                            <div
                              className="flex items-center justify-between px-3 py-2 cursor-pointer hover:bg-destructive/10 transition-colors"
                              onClick={() => setIsRiskSummaryOpen(!isRiskSummaryOpen)}
                            >
                              <h4 className="text-sm font-semibold text-destructive flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4" />
                                Risk Summary
                              </h4>
                              <div className="flex items-center gap-3">
                                <span className="bg-destructive text-destructive-foreground text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                                  {store.selectedRisks.length} Risk{store.selectedRisks.length !== 1 ? 's' : ''}
                                </span>
                                {isRiskSummaryOpen ? (
                                  <ChevronUp className="w-4 h-4 text-destructive" />
                                ) : (
                                  <ChevronDown className="w-4 h-4 text-destructive" />
                                )}
                              </div>
                            </div>

                            {isRiskSummaryOpen && (
                              <div className="px-3 pb-2 space-y-1 animate-in slide-in-from-top-1 duration-200">
                                {store.selectedRisks.map((risk, index) => (
                                  <div key={index} className="flex items-center justify-between text-xs text-on-surface bg-surface border border-default px-2 py-1 rounded-(--input-radius)">
                                    <div className="flex items-center gap-2">
                                      <span className="w-1.5 h-1.5 rounded-full bg-destructive" />
                                      <span>{risk}</span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        store.removeRisk(risk);
                                      }}
                                      className="text-tertiary hover:text-destructive transition-colors p-0.5 hover:bg-destructive/10 rounded-full"
                                    >
                                      <X size={12} />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Search Input for Complications */}
                        <div>
                          <SearchInput
                            placeholder="Search complications to add..."
                            value={complicationSearchQuery}
                            onTextChanged={setComplicationSearchQuery}
                            className="bg-surface"
                          />
                        </div>

                        {/* Complications List - Visible only when searching */}
                        {complicationSearchQuery.trim().length > 0 && (
                          <div className="border border-strong rounded-(--input-radius) max-h-60 overflow-y-auto animate-in slide-in-from-top-2">
                            <div className="divide-y divide-default">
                              {PREGNANCY_COMPLICATIONS
                                .filter(c => c.toLowerCase().includes(complicationSearchQuery.toLowerCase()))
                                .map((complication, index) => {
                                  const isChecked = store.selectedRisks.includes(complication);
                                  return (
                                    <div
                                      key={index}
                                      className="flex items-center justify-between px-4 py-3 hover:bg-surface-container transition-colors"
                                    >
                                      <span className="text-sm text-on-surface">{complication}</span>
                                      <div className="flex items-center gap-2">
                                        <label htmlFor={`complication-${index}`} className="text-xs font-medium text-primary cursor-pointer select-none">
                                          Mark as Risk
                                        </label>
                                        <Checkbox
                                          id={`complication-${index}`}
                                          checked={isChecked}
                                          onCheckedChange={() => store.toggleRisk(complication)}
                                        />
                                      </div>
                                    </div>
                                  );
                                })}
                              {PREGNANCY_COMPLICATIONS.filter(c => c.toLowerCase().includes(complicationSearchQuery.toLowerCase())).length === 0 && (
                                <div className="p-4 text-center text-sm text-tertiary">
                                  No matching complications found.
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Free Text Input */}
                        {store.modalFields.riskInputField && (
                          <div className="flex gap-3">
                            <div className="flex-1">
                              <TextFormField
                                id="input-risks-other"
                                label="Other Risk/s (Free text):"
                                placeholder="Enter other risk factors..."
                                field={store.modalFields.riskInputField}
                                disabled={store.modalSaveState.isLoading}
                              />
                            </div>
                            <div className="flex items-end">
                              <Button
                                type="button"
                                variant="default"
                                className="whitespace-nowrap"
                                disabled={store.modalSaveState.isLoading}
                                onClick={() => {
                                  const val = store.modalFields.riskInputField?.value;
                                  if (val && val.trim().length > 0) {
                                    store.addRisk(val.trim());
                                    store.modalFields.riskInputField?.set("");
                                  }
                                }}
                              >
                                + Mark as Risk
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}


                  {store.modalFields.remarksField && (
                    <div className="col-span-12">
                      <TextareaFormField
                        id="input-remarks"
                        label={t("fields.remarks.label")}
                        placeholder={t("fields.remarks.placeholder")}
                        field={store.modalFields.remarksField}
                        rows={3}
                        disabled={store.modalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {store.modalFields.planofmangementField && (
                    <div className="col-span-12">
                      <TextareaFormField
                        id="input-planofmangement"
                        label={t("fields.planofmangement.label")}
                        placeholder={t("fields.planofmangement.placeholder")}
                        field={store.modalFields.planofmangementField}
                        rows={3}
                        disabled={store.modalSaveState.isLoading}
                      />
                    </div>
                  )}
                </div>
              </ActionDialogBody>

            )}
          </Observer>

          <Observer>
            {() => (
              <ActionDialogFooter>
                <Button
                  variant="outline"
                  onClick={handleCancelClick}
                  disabled={store.modalSaveState.isLoading}
                >
                  {t("actions.cancel")}
                </Button>
                <SaveButton
                  text={
                    isEditing
                      ? store.modalSaveState.isLoading
                        ? t("actions.saving")
                        : t("actions.save_changes")
                      : store.modalSaveState.isLoading
                        ? t("actions.adding")
                        : t("actions.save")
                  }
                  onClick={handleSave}
                  loading={store.modalSaveState.isLoading}
                  disabled={store.modalSaveState.isLoading}
                />
              </ActionDialogFooter>
            )}
          </Observer>
        </ActionDialogContent>
      </ActionDialog>

      {/* Warning Dialog for Unsaved Changes in Modal */}
      <ConfirmationDialog
        open={showCancelWarning}
        onOpenChange={setShowCancelWarning}
        title={t("dialogs.unsaved.title")}
        description={t("dialogs.unsaved.modal_description")}
        confirmLabel={t("actions.discard")}
        cancelLabel={t("actions.stay")}
        onConfirm={handleDiscardModalChanges}
        onCancel={handleStayInModal}
        variant="destructive"
      />
    </>
  );
}
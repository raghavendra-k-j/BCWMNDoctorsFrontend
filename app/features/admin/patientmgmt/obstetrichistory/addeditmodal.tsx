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
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/ui/components/accordion/accordion";
import { YearFormField } from "@/ui/components/date-field/year-picker";
import { CONCEPTION_METHOD_OPTIONS, MODE_OF_DELIVERY_OPTIONS, PREGNANCY_OUTCOME_OPTIONS, PREGNANCY_COMPLICATIONS } from "./config";
import { TableWithForm, type TableWithFormColumn } from "@/features/shared/components/datatable/table-with-form";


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
                        placeholder="Enter number of fetus"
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
                      const numberOfFetusField = store.modalFields.numberOfFetusField;
                      const numberOfFetuses = parseInt(numberOfFetusField?.value || "0");
                      const hasValidationError = numberOfFetusField?.errorMessage;

                      // Only show table if there's a valid number and no validation errors
                      if (numberOfFetuses > 0 && !hasValidationError) {
                        // Helper function to check if a fetus row is complete
                        const isFetusRowComplete = (index: number): boolean => {
                          const fetus = store.fetusDetails[index];
                          if (!fetus) return false;
                          return (
                            (fetus.outcome.value !== null && fetus.outcome.value !== "") &&
                            (fetus.gender.value !== null) &&
                            (fetus.weight.value !== null && fetus.weight.value !== "")
                          );
                        };

                        // Helper function to check if user can fill a specific row
                        const canFillRow = (index: number): boolean => {
                          if (index === 0) return true; // First row is always fillable
                          return isFetusRowComplete(index - 1); // Can only fill if previous row is complete
                        };

                        // Define columns for the table
                        const fetusColumns: TableWithFormColumn<any>[] = [
                          {
                            id: "index",
                            header: "#",
                            width: "48px",
                            cellRender: (_row, index) => (
                              <div className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold">
                                {index + 1}
                              </div>
                            ),
                          },
                          {
                            id: "outcome",
                            header: "Outcome",
                            headerRenderFn: () => (
                              <span>
                                Outcome <span className="text-destructive">*</span>
                              </span>
                            ),
                            cellRender: (fetus, index) => (
                              <SelectFormField
                                id={`input-fetus-outcome-${index}`}
                                placeholder="Select outcome..."
                                field={fetus.outcome}
                                options={Array.from(PREGNANCY_OUTCOME_OPTIONS)}
                                optionValue={(option: string) => option}
                                optionLabel={(option: string) => option}
                                disabled={store.modalSaveState.isLoading || !canFillRow(index)}
                                label=""
                              />
                            ),
                          },
                          {
                            id: "gender",
                            header: "Gender",
                            headerRenderFn: () => (
                              <span>
                                Gender <span className="text-destructive">*</span>
                              </span>
                            ),
                            cellRender: (fetus, index) => (
                              <SelectFormField
                                id={`input-fetus-gender-${index}`}
                                placeholder="Select..."
                                field={fetus.gender}
                                options={Gender.values}
                                optionValue={(g: Gender) => g.value}
                                optionLabel={(g: Gender) => g.label}
                                disabled={store.modalSaveState.isLoading || !canFillRow(index)}
                                label=""
                              />
                            ),
                          },
                          {
                            id: "weight",
                            header: "Birth Weight (grams)",
                            headerRenderFn: () => (
                              <span>
                                Birth Weight (grams) <span className="text-destructive">*</span>
                              </span>
                            ),
                            cellRender: (fetus, index) => (
                              <TextFormField
                                id={`input-fetus-weight-${index}`}
                                placeholder="Enter weight in grams"
                                field={fetus.weight}
                                disabled={store.modalSaveState.isLoading || !canFillRow(index)}
                                inputFormatters={[
                                  digitsOnlyFormatter(),
                                  lengthLimitingFormatter(5)
                                ]}
                                label=""
                              />
                            ),
                          },
                        ];

                        return (
                          <div className="col-span-12">
                            <div className="space-y-3">
                              <h3 className="text-sm font-semibold text-primary flex items-center gap-2">
                                <span className="text-lg">👶</span>
                                Fetus Details
                              </h3>

                              {/* Fetus Details Table */}
                              <div className="border border-strong rounded-(--input-radius) overflow-hidden">
                                <TableWithForm
                                  columns={fetusColumns}
                                  data={store.fetusDetails}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  </Observer>


                  {/* Previous Pregnancy Complications Section */}
                  {store.modalFields.risksField && (
                    <div className="col-span-12">
                      <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-on-surface">
                          Previous Pregnancy Complications
                        </h3>

                        {/* Risk Summary Accordion */}
                        {store.selectedRisks.length > 0 && (
                          <Accordion
                            type="single"
                            collapsible
                            value={isRiskSummaryOpen ? "risk-summary" : ""}
                            onValueChange={(value) => setIsRiskSummaryOpen(value === "risk-summary")}
                          >
                            <AccordionItem
                              value="risk-summary"
                              className="border border-destructive/20 bg-destructive/5 rounded-(--input-radius) overflow-hidden"
                            >
                              <AccordionTrigger className="px-3 py-2 hover:no-underline">
                                <div className="flex items-center justify-between w-full">
                                  <h4 className="text-sm font-medium text-destructive flex items-center gap-2">
                                    <AlertTriangle className="w-4 h-4" />
                                    Risk Summary
                                  </h4>
                                  <span className="bg-destructive text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full mr-2">
                                    {store.selectedRisks.length} Risk{store.selectedRisks.length !== 1 ? 's' : ''}
                                  </span>
                                </div>
                              </AccordionTrigger>
                              <AccordionContent className="px-3 pb-3 pt-0">
                                <div className="flex flex-wrap gap-2">
                                  {store.selectedRisks.map((risk, index) => (
                                    <div
                                      key={index}
                                      className="inline-flex items-center gap-1.5 bg-destructive/10 text-destructive px-3 py-1 rounded-full text-sm"
                                    >
                                      <span>{risk}</span>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          store.removeRisk(risk);
                                        }}
                                        className="hover:text-destructive/70 transition-colors font-bold"
                                      >
                                        (x)
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          </Accordion>
                        )}

                        {/* Show Risk Text */}
                        {store.selectedRisks.length > 0 && (
                          <div className="text-sm text-black font-medium">
                            Show Risk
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
                                        <label htmlFor={`complication-${index}`} className="text-xs font-medium text-destructive cursor-pointer select-none">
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
                                variant="destructive"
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
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { SaveButton } from "@/features/shared/components/button/save-button";
import {
  DetailPanelCard,
  DetailPanelContent,
  DetailPanelHeader,
  DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Button } from "@/ui/components/button";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { Gender } from "@/domain/common/models/gender";
import { Baby } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef, useState } from "react";
import { useBlocker, useParams } from "react-router-dom";
import { ObstetricHistoryContext, useObstetricHistoryStore } from "./context";
import { ObstetricHistoryStore, type ObstetricHistoryRow } from "./store";
import { digitsOnlyFormatter, lengthLimitingFormatter } from "@/ui/input-formatters";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { decimalNumberFormatter } from "@/ui/input-formatters/base-formatters";
import { 
  ActionDialog, 
  ActionDialogBody, 
  ActionDialogCloseButton, 
  ActionDialogContent, 
  ActionDialogFooter, 
  ActionDialogHeader, 
  ActionDialogTitle 
} from "@/ui/components/dialog/action-dialog";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { type ColumnDef, DataTable } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { DateField } from "@/ui/components/date-field/date-field";
import { cn } from "@/ui/utils/cn";
import { YearPicker } from "@/ui/components/date-field/year-picker";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { toAppError } from "@/core/error/app-error-factory";

export default function ObstetricHistoryPage() {
  const storeRef = useRef<ObstetricHistoryStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = new ObstetricHistoryStore();
  }
  return (
    <ObstetricHistoryContext.Provider value={storeRef.current}>
      <PageInner />
    </ObstetricHistoryContext.Provider>
  );
}

function PageInner() {
  const store = useObstetricHistoryStore();
  const { patientId } = useParams<{ patientId: string }>();
  const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      store.hasUnsavedChanges &&
      currentLocation.pathname !== nextLocation.pathname
  );

  useEffect(() => {
    if (patientId) {
      store.loadObstetricHistory(Number(patientId));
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
  <form onSubmit={handleSubmit} autoComplete="off" className="h-full">
    <AdminPageHeaderBar>
      <AdminTitleGroup>
        <AdminPageCrumb
          title=" Saved Data"
          variant="active"
       
        />
      </AdminTitleGroup>
    </AdminPageHeaderBar>

    <AdminScrollableContainer>
      <Observer>
        {() => (
          <div className={cn("space-y-5 p-5")}>
            <ObstetricSummarySection />
            <ObstetricHistorySection />
          </div>
        )}
      </Observer>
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
    
    // <AdminFixedMain asChild>
  
    //   <form onSubmit={handleSubmit} autoComplete="off" className="h-full">

    //     <AdminScrollableContainer>
    //       <Observer>
    //         {() => (
    //           <div className={cn("space-y-5 p-5")}>
    //             <ObstetricSummarySection />
    //             <ObstetricHistorySection />
    //           </div>
    //         )}
    //       </Observer>
    //     </AdminScrollableContainer>

    //     <ConfirmationDialog
    //       open={showUnsavedChangesDialog}
    //       onOpenChange={setShowUnsavedChangesDialog}
    //       title="Unsaved Changes"
    //       description="You have unsaved changes. Are you sure you want to leave this page? Your changes will be lost."
    //       confirmLabel="Discard Changes"
    //       cancelLabel="Stay on Page"
    //       onConfirm={handleDiscardChanges}
    //       onCancel={handleStayOnPage}
    //       variant="destructive"
    //     />
    //   </form>
    // </AdminFixedMain>
  );
}

function ObstetricSummarySection() {
  const store = useObstetricHistoryStore();

  const handleSaveSummary = () => {
    store.submitForm();
  };

  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <div className="flex justify-between items-center">
          <DetailPanelTitle>Obstetric Summary</DetailPanelTitle>
          <Observer>
            {() => (
              <SaveButton
                text={store.submitState.isLoading ? "Saving..." : "Save"}
                type="button"
                onClick={handleSaveSummary}
                loading={store.submitState.isLoading}
                disabled={store.submitState.isLoading}
              />
            )}
          </Observer>
        </div>
      </DetailPanelHeader>
      <DetailPanelContent className="p-4">
        <Observer>
          {() => (
            <div className="flex gap-6">
              <TextFormField
                label="Gravida"
                field={store.gravida}
                placeholder="0"
                className="col-span-1"
                inputFormatters={[digitsOnlyFormatter(), lengthLimitingFormatter(3)]}
                disabled={store.submitState.isLoading}
              />

              <TextFormField
                label="Para"
                field={store.para}
                placeholder="0"
                className="col-span-1"
                inputFormatters={[digitsOnlyFormatter(), lengthLimitingFormatter(3)]}
                disabled={store.submitState.isLoading}
              />

              <TextFormField
                label="Full-term"
                field={store.totalTermBirths}
                placeholder="0"
                className="col-span-1"
                inputFormatters={[digitsOnlyFormatter(), lengthLimitingFormatter(3)]}
                disabled={store.submitState.isLoading}
              />

              <TextFormField
                label="Pre-term Birth"
                field={store.totalPretermBirths}
                placeholder="0"
                className="col-span-1"
                inputFormatters={[digitsOnlyFormatter(), lengthLimitingFormatter(3)]}
                disabled={store.submitState.isLoading}
              />

              <TextFormField
                label="Miscarriages"
                field={store.totalMiscarriages}
                placeholder="0"
                className="col-span-1"
                inputFormatters={[digitsOnlyFormatter(), lengthLimitingFormatter(3)]}
                disabled={store.submitState.isLoading}
              />

              <TextFormField
                label="Abortions"
                field={store.totalAbortions}
                placeholder="0"
                className="col-span-1"
                inputFormatters={[digitsOnlyFormatter(), lengthLimitingFormatter(3)]}
                disabled={store.submitState.isLoading}
              />

              <TextFormField
                label="Living Children"
                field={store.totalLivingChildren}
                placeholder="0"
                className="col-span-1"
                inputFormatters={[digitsOnlyFormatter(), lengthLimitingFormatter(3)]}
                disabled={store.submitState.isLoading}
              />
            </div>
          )}
        </Observer>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}


function ObstetricHistorySection() {
  const store = useObstetricHistoryStore();
  const { patientId } = useParams<{ patientId: string }>();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewModalData, setViewModalData] = useState<{ 
    title: string; 
    content: string; 
    pregnancyNo: number 
  } | null>(null);

  // Add retry handler
  const handleRetry = () => {
    if (patientId) {
      store.loadObstetricHistory(Number(patientId));
    }
  };

  const truncateText = (text: string, maxLength: number = 19) => {
    if (!text) return "";
    const trimmed = text.trim();
    if (trimmed.length <= maxLength) return trimmed;
    return { text: trimmed.substring(0, maxLength), isTruncated: true };
  };

  const columns = useMemo<ColumnDef<ObstetricHistoryRow>[]>(() => [
    {
      id: "pregnancyNo",
      headerRenderFn: () => "Pregnancy No",
      cellRenderFn: (row: ObstetricHistoryRow) => row.pregnancyNo.value || "-",
    },
    {
      id: "year",
      headerRenderFn: () => "Year",
      cellRenderFn: (row: ObstetricHistoryRow) => {
        const val = row.pregnancyYear.value;
        if (!val) return "-";
        // If it's a string, prefer a 4-digit prefix (handles "YYYY-MM-DD" or ISO)
        if (typeof val === "string") {
          const s = val.trim();
          // If already a 4-digit year
          if (/^\d{4}$/.test(s)) return s;
          // If YYYY-MM-DD or similar, take first 4 chars
          if (s.length >= 4 && /^\d{4}/.test(s.substring(0,4))) {
            return s.substring(0,4);
          }
          // fallback
          return s;
        }
        // other types: stringify fallback
        return String(val);
      },
    },
    {
      id: "outcome",
      headerRenderFn: () => "Outcome",
      cellRenderFn: (row: ObstetricHistoryRow) => row.pregnancyOutcome.value || "-",
    },
    {
      id: "gestationalAge",
      headerRenderFn: () => "Gest Age",
      cellRenderFn: (row: ObstetricHistoryRow) => row.gestationalAge.value || "-",
    },
    {
      id: "deliveryMode",
      headerRenderFn: () => "Delivery Mode",
      cellRenderFn: (row: ObstetricHistoryRow) => row.modeOfDelivery.value || "-",
    },
    {
      id: "babyGender",
      headerRenderFn: () => "Baby Gender",
      cellRenderFn: (row: ObstetricHistoryRow) => row.babyGender.value || "-",
    },
    {
      id: "babyWeight",
      headerRenderFn: () => "Baby Weight (Grams)",
      cellRenderFn: (row: ObstetricHistoryRow) => row.babyWeight.value || "-",
    },
    {
      id: "risks",
      headerRenderFn: () => "Risks",
      cellRenderFn: (row: ObstetricHistoryRow) => {
        const risksValue = row.risks.value;
        const truncated = truncateText(risksValue, 19);
        
        if (typeof truncated === "string") {
          return truncated || "-";
        }
        
        return (
          <span>
            {truncated.text}
            <span
              className="cursor-pointer text-blue-600 hover:text-blue-800 ml-1 text-sm font-medium"
              onClick={(e) => {
                e.stopPropagation();
                setViewModalData({ 
                  title: "Risks", 
                  content: risksValue || "No risks", 
                  pregnancyNo: Number(row.pregnancyNo.value) || 0
                });
              }}
            >
              ...
            </span>
          </span>
        );
      },
    },
    {
      id: "remarks",
      headerRenderFn: () => "Remarks",
      cellRenderFn: (row: ObstetricHistoryRow) => {
        const remarksValue = row.remarks.value;
        const truncated = truncateText(remarksValue, 19);
        
        if (typeof truncated === "string") {
          return truncated || "-";
        }
        
        return (
          <span>
            {truncated.text}
            <span
              className="cursor-pointer text-blue-600 hover:text-blue-800 ml-1 text-sm font-medium"
              onClick={(e) => {
                e.stopPropagation();
                setViewModalData({ 
                  title: "Remarks", 
                  content: remarksValue || "No remarks", 
                  pregnancyNo: Number(row.pregnancyNo.value) || 0
                });
              }}
            >
              ...
            </span>
          </span>
        );
      },
    },
  ], []);

  return (
    <>
      <DetailPanelCard className="pb-8">
        <DetailPanelHeader>
          <div className="flex justify-between items-center">
            <DetailPanelTitle>Obstetric History Outcome</DetailPanelTitle>
            <CreateButton
              type="button"
              variant="default"
              size="default"
              onClick={() => setIsAddModalOpen(true)}
              disabled={store.submitState.isLoading}
              text="Add"
            />
          </div>
        </DetailPanelHeader>

        <AdminDataTableContainer >
          <Observer>
            {() => (
              <DataTable
                columns={columns}
                isInit={() => store.loadState.isInit}
                isLoading={() => store.loadState.isLoading}
                isError={() => store.loadState.isError}
                 isLoaded={() => store.loadState.isLoaded} 
                getError={() => store.loadState.error}
                getData={() => store.ObstetricHistory}
                errorRenderFn={(error) => {
                  const appError = toAppError(error);
                  return (
                    <DataTableError
                      message={appError.message}
                      description={appError.description}
                      retryOptions={{ onRetry: handleRetry }}
                    />
                  );
                }}
                emptyRenderFn={() => (
                  <DataTableEmpty description="No obstetric history records yet. Add a new record to get started." />
                )}
              />
            )}
          </Observer>
        </AdminDataTableContainer>
      </DetailPanelCard>

      {/* View Modal for Risks/Remarks */}
      {viewModalData && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-[500px] max-h-[600px] overflow-auto">
            <h2 className="text-lg font-semibold mb-4 border-b pb-3">
              {viewModalData.title} - Pregnancy {viewModalData.pregnancyNo}
            </h2>
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-gray-800 whitespace-pre-wrap break-words">
                {viewModalData.content}
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <Button variant="outline" onClick={() => setViewModalData(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      <AddObstetricHistoryModal 
        open={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)}
        store={store}
      />
    </>
  );
}
// Modal Component for Adding Obstetric History
function AddObstetricHistoryModal({
  open,
  onClose,
  store,
}: {
  open: boolean;
  onClose: () => void;
  store: ObstetricHistoryStore;
}) {
  const [showCancelWarning, setShowCancelWarning] = useState(false);

  // Initialize modal fields when opening
  useEffect(() => {
    if (open) {
      const nextPregnancyNo = store.ObstetricHistory.length + 1;
      store.initializeModalFields(nextPregnancyNo.toString());
    }
  }, [open, store, store.ObstetricHistory.length]);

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
      <ActionDialog open={open} onOpenChange={(isOpen) => {
        if (!isOpen) {
          handleCancelClick();
        }
      }}>
        <ActionDialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <ActionDialogHeader>
            <ActionDialogTitle>Add Obstetric History</ActionDialogTitle>
            <ActionDialogCloseButton onClose={handleCancelClick} />
          </ActionDialogHeader>

          <Observer>
            {() => (
              <ActionDialogBody className="p-6">
                <div className="grid grid-cols-3 gap-4">
                  {store.modalFields.pregnancyNo && (
                    <TextFormField
                      id="input-pregnancy-no"
                      label="Pregnancy No"
                      placeholder="Pregnancy No"
                      field={store.modalFields.pregnancyNo}
                      disabled={true}
                    />
                  )}

                  {store.modalFields.yearField && (
                    <YearPicker
                      id="input-year"
                      label="Year"
                      placeholder="Year"
                      field={store.modalFields.yearField}
                      disabled={store.modalSaveState.isLoading}
                    />
                  )}

                  {store.modalFields.outcomeField && (
                    <TextFormField
                      id="input-outcome"
                      label="Outcome"
                      placeholder="Outcome"
                      field={store.modalFields.outcomeField}
                      disabled={store.modalSaveState.isLoading}
                    />
                  )}

                  {store.modalFields.gestationalAgeField && (
                    <TextFormField
                      id="input-gestational-age"
                      label="Gestational Age"
                      placeholder="Gestational Age"
                      field={store.modalFields.gestationalAgeField}
                      disabled={store.modalSaveState.isLoading}
                    />
                  )}

                  {store.modalFields.deliveryModeField && (
                    <TextFormField
                      id="input-delivery-mode"
                      label="Delivery Mode"
                      placeholder="Delivery Mode"
                      field={store.modalFields.deliveryModeField}
                      disabled={store.modalSaveState.isLoading}
                    />
                  )}

                  {store.modalFields.babyGenderField && (
                    <SelectFormField
                      id="input-baby-gender"
                      label="Baby Gender"
                      placeholder="Select gender"
                      field={store.modalFields.babyGenderField}
                      options={Gender.values}
                      optionValue={(g: Gender) => g.value}
                      optionLabel={(g: Gender) => g.label}
                      disabled={store.modalSaveState.isLoading}
                    />
                  )}

                  {store.modalFields.babyWeightField && (
                    <TextFormField
                      id="input-baby-weight"
                      label="Baby Weight (Grams)"
                      placeholder="Baby Weight"
                      field={store.modalFields.babyWeightField}
                      inputFormatters={[decimalNumberFormatter(), lengthLimitingFormatter(9)]}
                      disabled={store.modalSaveState.isLoading}
                    />
                  )}

                  {store.modalFields.risksField && (
                    <div className="col-span-3">
                      <TextareaFormField
                        id="input-risks"
                        label="Risks"
                        placeholder="Risks"
                        field={store.modalFields.risksField}
                        rows={3}
                        disabled={store.modalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {store.modalFields.remarksField && (
                    <div className="col-span-3">
                      <TextareaFormField
                        id="input-remarks"
                        label="Remarks"
                        placeholder="Remarks"
                        field={store.modalFields.remarksField}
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
                  Cancel
                </Button>
                <SaveButton
                  text={store.modalSaveState.isLoading ? "Adding..." : "Save"}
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
        title="Unsaved Changes"
        description="You have unsaved changes in this form. Are you sure you want to cancel? Your changes will be lost."
        confirmLabel="Discard Changes"
        cancelLabel="Stay on Page"
        onConfirm={handleDiscardModalChanges}
        onCancel={handleStayInModal}
        variant="destructive"
      />
    </>
  );
}
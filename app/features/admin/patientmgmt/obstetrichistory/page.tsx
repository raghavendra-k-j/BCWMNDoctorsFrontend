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
import { TextField } from "@/ui/components/text-field";
import { Baby } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef, useState } from "react";
import { useBlocker, useParams } from "react-router-dom";
import { ObstetricHistoryContext, useObstetricHistoryStore } from "./context";
import { ObstetricHistoryStore, type ObstetricHistoryRow } from "./store";
import { digitsOnlyFormatter, lengthLimitingFormatter } from "@/ui/input-formatters";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { TextAreaField } from "@/ui/components/textarea-field";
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
import { DataTableEmpty } from "@/features/shared/components/datatable/data-table-state-views";
import { DateField } from "@/ui/components/date-field/date-field";
import { cn } from "@/ui/utils/cn";
import { UnderDevelopmentBanner } from "@/features/shared/components/banners/under-development-panel";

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
  }, [patientId]);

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
      <AdminScrollableContainer >
          <Observer>
            {() => (
             <div className={cn("space-y-5 p-5")}>
                <UnderDevelopmentBanner />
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
        <div className="flex gap-6 ">
              <TextField
                label="Gravida"
                field={store.gravida}
                placeholder="0"
                className="col-span-1"
                inputFormatters={[digitsOnlyFormatter(), lengthLimitingFormatter(3)]}
                disabled={store.submitState.isLoading}
              />

              <TextField
                label="Para"
                field={store.para}
                placeholder="0"
                className="col-span-1"
                inputFormatters={[digitsOnlyFormatter(), lengthLimitingFormatter(3)]}
                disabled={store.submitState.isLoading}
              />

              <TextField
                label="Full-term"
                field={store.totalTermBirths}
                placeholder="0"
                className="col-span-1"
                inputFormatters={[digitsOnlyFormatter(), lengthLimitingFormatter(3)]}
                disabled={store.submitState.isLoading}
              />

              <TextField
                label="Pre-term Birth"
                field={store.totalPretermBirths}
                placeholder="0"
                className="col-span-1"
                inputFormatters={[digitsOnlyFormatter(), lengthLimitingFormatter(3)]}
                disabled={store.submitState.isLoading}
              />

              <TextField
                label="Miscarriages"
                field={store.totalMiscarriages}
                placeholder="0"
                className="col-span-1"
                inputFormatters={[digitsOnlyFormatter(), lengthLimitingFormatter(3)]}
                disabled={store.submitState.isLoading}
              />

              <TextField
                label="Abortions"
                field={store.totalAbortions}
                placeholder="0"
                className="col-span-1"
                inputFormatters={[digitsOnlyFormatter(), lengthLimitingFormatter(3)]}
                disabled={store.submitState.isLoading}
              />

              <TextField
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
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewModalData, setViewModalData] = useState<{ 
    title: string; 
    content: string; 
    pregnancyNo: number 
  } | null>(null);

  const columns = useMemo<ColumnDef<ObstetricHistoryRow>[]>(() => [
    {
      id: "pregnancyNo",
      headerRenderFn: () => "Pregnancy No",
      cellRenderFn: (row: ObstetricHistoryRow) => row.pregnancyNo.value || "-",
      // width: { kind: "flex", weight: 1, min: 120 },
    },
    {
      id: "year",
      headerRenderFn: () => "Year",
      cellRenderFn: (row: ObstetricHistoryRow) => row.pregnancyYear.value || "-",
      // width: { kind: "flex", weight: 1, min: 100 },
    },
    {
      id: "outcome",
      headerRenderFn: () => "Outcome",
      cellRenderFn: (row: ObstetricHistoryRow) => row.pregnancyOutcome.value || "-",
      // width: { kind: "flex", weight: 1, min: 120 },
    },
    {
      id: "gestationalAge",
      headerRenderFn: () => "Gest Age",
      cellRenderFn: (row: ObstetricHistoryRow) => row.gestationalAge.value || "-",
      // width: { kind: "flex", weight: 1, min: 100 },
    },
    {
      id: "deliveryMode",
      headerRenderFn: () => "Delivery Mode",
      cellRenderFn: (row: ObstetricHistoryRow) => row.modeOfDelivery.value || "-",
      // width: { kind: "flex", weight: 1, min: 140 },
    },
    {
      id: "babyGender",
      headerRenderFn: () => "Baby Gender",
      cellRenderFn: (row: ObstetricHistoryRow) => row.babyGender.value || "-",
      // width: { kind: "flex", weight: 1, min: 120 },
    },
    {
      id: "babyWeight",
      headerRenderFn: () => "Baby Weight (Grams)",
      cellRenderFn: (row: ObstetricHistoryRow) => row.babyWeight.value || "-",
      // width: { kind: "flex", weight: 1, min: 160 },
    },
    {
      id: "risks",
      headerRenderFn: () => "Risks",
      cellRenderFn: (row: ObstetricHistoryRow, index: number) => {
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
                  pregnancyNo: index + 1 
                });
              }}
            >
              ...
            </span>
          </span>
        );
      },
      // width: { kind: "flex", weight: 1.5, min: 180 },
    },
    {
      id: "remarks",
      headerRenderFn: () => "Remarks",
      cellRenderFn: (row: ObstetricHistoryRow, index: number) => {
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
                  pregnancyNo: index + 1 
                });
              }}
            >
              ...
            </span>
          </span>
        );
      },
      // width: { kind: "flex", weight: 1.5, min: 180 },
    },
  ], []);

  const truncateText = (text: string, maxLength: number = 19) => {
    if (!text) return "";
    const trimmed = text.trim();
    if (trimmed.length <= maxLength) return trimmed;
    return { text: trimmed.substring(0, maxLength), isTruncated: true };
  };

  return (
    <>
      <DetailPanelCard>
        <DetailPanelHeader>
          <div className="flex justify-between items-center ">
            <DetailPanelTitle>Obstetric History</DetailPanelTitle>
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

        <AdminDataTableContainer>
          <Observer>
            {() => (
              <DataTable
                columns={columns}
                isInit={() => store.loadState.isInit}
                isLoading={() => store.loadState.isLoading}
                isError={() => false}
                isLoaded={() => store.loadState.isLoaded || store.ObstetricHistory.length > 0}
                getError={() => null}
                getData={() => store.ObstetricHistory}
                emptyRenderFn={() => (
                  <DataTableEmpty description="No obstetric history records found. Click 'Add' to create a new record." />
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
                  <TextField
                    id="input-pregnancy-no"
                    label="Pregnancy No"
                    placeholder="Pregnancy No"
                    field={store.modalFields.pregnancyNo}
                    disabled={true}
                  />

                 
            <DateField
                    id="input-year"
                    label="Year"
                    type="date"
                    placeholder="Year"
                    field={store.modalFields.yearField}
                    // inputFormatters={[digitsOnlyFormatter(), lengthLimitingFormatter(4)]}
                    disabled={store.modalSaveState.isLoading}
          />
                  <TextField
                    id="input-outcome"
                    label="Outcome"
                    placeholder="Outcome"
                    field={store.modalFields.outcomeField}
                    disabled={store.modalSaveState.isLoading}
                  />

                  <TextField
                    id="input-gestational-age"
                    label="Gestational Age"
                    placeholder="Gestational Age"
                    field={store.modalFields.gestationalAgeField}
                    disabled={store.modalSaveState.isLoading}
                  />

                  <TextField
                    id="input-delivery-mode"
                    label="Delivery Mode"
                    placeholder="Delivery Mode"
                    field={store.modalFields.deliveryModeField}
                    disabled={store.modalSaveState.isLoading}
                  />

                  <TextField
                    id="input-baby-gender"
                    label="Baby Gender"
                    placeholder="Baby Gender"
                    field={store.modalFields.babyGenderField}
                    disabled={store.modalSaveState.isLoading}
                  />

                  <TextField
                    id="input-baby-weight"
                    label="Baby Weight (Grams)"
                    placeholder="Baby Weight"
                    field={store.modalFields.babyWeightField}
                    inputFormatters={[decimalNumberFormatter(), lengthLimitingFormatter(9)]}
                    disabled={store.modalSaveState.isLoading}
                  />

                  <div className="col-span-3">
                    <TextAreaField
                      id="input-risks"
                      label="Risks"
                      placeholder="Risks"
                      field={store.modalFields.risksField}
                      rows={3}
                      disabled={store.modalSaveState.isLoading}
                    />
                  </div>

                  <div className="col-span-3">
                    <TextAreaField
                      id="input-remarks"
                      label="Remarks"
                      placeholder="Remarks"
                      field={store.modalFields.remarksField}
                      rows={3}
                      disabled={store.modalSaveState.isLoading}
                    />
                  </div>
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





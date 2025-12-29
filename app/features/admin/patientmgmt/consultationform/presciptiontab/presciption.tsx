// prescription-section.tsx
import { SaveButton } from "@/features/shared/components/button/save-button";
import {
  DetailPanelCard,
  DetailPanelContent,
  DetailPanelHeader,
  DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { Button } from "@/ui/components/button";
import { DataTable, DataTableFooter } from "@/features/shared/components/datatable";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTableError, DataTableEmpty } from "@/features/shared/components/datatable/data-table-state-views";
import { toAppError } from "@/core/error/app-error-factory";
import { Observer } from "mobx-react-lite";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useConsultationFormStore } from "../context";
import { usePrescriptionColumns } from "./presciptioncolumn";
import { AddPrescriptionModal } from "./modal";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import type { PrescriptionRow } from "../store";

export function PrescriptionSection() {
  const { t } = useTranslation();
  const store = useConsultationFormStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletingIndex, setDeletingIndex] = useState<number | null>(null);

  const handleEdit = (index: number, row: PrescriptionRow) => {
    setEditingIndex(index);
    setIsEditing(true);
    store.populatePrescriptionModalFields(row);
    setShowAddModal(true);
  };

  const handleDelete = (index: number) => {
    setDeletingIndex(index);
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    if (deletingIndex !== null) {
      store.removePrescription(deletingIndex);
    }
    setShowDeleteDialog(false);
    setDeletingIndex(null);
  };

  const handleAddNew = () => {
    setIsEditing(false);
    setEditingIndex(null);
    setShowAddModal(true);
  };

  const handleModalClose = () => {
    setShowAddModal(false);
    setIsEditing(false);
    setEditingIndex(null);
  };

  const columns = usePrescriptionColumns({
    onEdit: handleEdit,
    onDelete: handleDelete
  });

  return (
    <>
      <DetailPanelCard>
        <DetailPanelHeader>
          <div className="flex justify-between items-center">
            <DetailPanelTitle>Prescriptions</DetailPanelTitle>
            {/* <Observer>
  {() => (
    <>
      {store.isAddMode && (
        <Button
          variant="default"
          type="button"
          onClick={handleAddNew}
          disabled={store.submitState.isLoading}
        >
          Add Prescription
        </Button>
      )}
    </>
  )}
</Observer> */}
            <Observer>
              {() => (
                <Button
                  variant="default"
                  type="button"
                  onClick={handleAddNew}
                  disabled={store.submitState.isLoading}
                >
                  Add Prescription
                </Button>
              )}
            </Observer>
          </div>
        </DetailPanelHeader>

        <DetailPanelContent className="p-4">
          <AdminDataTableContainer>
            <Observer>
              {() => (
                <DataTable
                  columns={columns}
                  isInit={() => false}
                  isLoading={() => false}
                  isError={() => false}
                  isLoaded={() => true}
                  getError={() => new Error("No error")}
                   getData={() => store.prescriptionsList}
                  errorRenderFn={(error) => {
                    const appError = toAppError(error);
                    return (
                      <DataTableError
                        message={appError.message}
                        description={appError.description}
                      />
                    );
                  }}
                  emptyRenderFn={() => (
                    <DataTableEmpty description="No prescriptions added yet. Click 'Add Prescription' to create a new entry." />
                  )}
                />
              )}
            </Observer>
          </AdminDataTableContainer>
        </DetailPanelContent>
      </DetailPanelCard>

      <AddPrescriptionModal
        open={showAddModal}
        onClose={handleModalClose}
        isEditing={isEditing}
        editingIndex={editingIndex}
      />

      <ConfirmationDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Prescription"
        description="Are you sure you want to delete this prescription? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={confirmDelete}
        onCancel={() => {
          setShowDeleteDialog(false);
          setDeletingIndex(null);
        }}
        variant="destructive"
      />
    </>
  );
}

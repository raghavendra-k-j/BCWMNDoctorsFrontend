// prescription-section.tsx
import { Button } from "@/ui/components/button";
import { DataTable } from "@/features/shared/components/datatable";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTableError, DataTableEmpty } from "@/features/shared/components/datatable/data-table-state-views";
import { toAppError } from "@/core/error/app-error-factory";
import { Observer } from "mobx-react-lite";
import { useState } from "react";
import type { PrescriptionRow, PrescriptionStore } from "./prescription-store";
import { AddPrescriptionModal } from "./prescription-modal";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { usePrescriptionColumns } from "./prescription-columns";
import { Plus } from "lucide-react";
import {
    FormCard,
    FormCardSection,
    FormSectionHeader,
    FormSectionTitle,
    FormSectionContent
} from "@/features/shared/components/card/form-card";

interface PrescriptionSectionProps {
    store: PrescriptionStore;
    disabled?: boolean;
    showCard?: boolean;
    title?: string;
    addButtonText?: string;
    emptyMessage?: string;
}

export function PrescriptionSection({
    store,
    disabled = false,
    showCard = true,
    title = "Prescriptions",
    addButtonText = "Add Prescription",
    emptyMessage = "No prescriptions added yet"
}: PrescriptionSectionProps) {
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
        onDelete: handleDelete,
        data: store.prescriptionsList,
        disabled
    });

    const innerContent = (
        <>
            <AdminDataTableContainer wrapperClassName="pb-6">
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
                                <DataTableEmpty description={emptyMessage} />
                            )}
                        />
                    )}
                </Observer>
            </AdminDataTableContainer>

            <AddPrescriptionModal
                store={store}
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

    if (!showCard) {
        return <div className="space-y-4">{innerContent}</div>;
    }

    return (
        <FormCard>
            <FormCardSection>
                <FormSectionHeader className="flex justify-between items-center pr-6">
                    <FormSectionTitle>{title}</FormSectionTitle>
                    <Observer>
                        {() => (
                            <Button
                                variant="default"
                                type="button"
                                onClick={handleAddNew}
                                disabled={disabled}
                            >
                                {addButtonText}
                            </Button>
                        )}
                    </Observer>
                </FormSectionHeader>
                <FormSectionContent>
                    {innerContent}
                </FormSectionContent>
            </FormCardSection>
        </FormCard>
    );
}
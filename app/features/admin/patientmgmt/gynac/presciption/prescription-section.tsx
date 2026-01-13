import { Button } from "@/ui/components/button";
import { DataTable } from "@/features/shared/components/datatable";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTableError, DataTableEmpty } from "@/features/shared/components/datatable/data-table-state-views";
import { toAppError } from "@/core/error/app-error-factory";
import { Observer } from "mobx-react-lite";
import { useState } from "react";
import type { PrescriptionRow, PrescriptionStore } from "./prescription-store";
import { AddPrescriptionModal } from "./prescription-modal";
import { usePrescriptionColumns } from "./prescription-columns";
import {
    FormCard,
    FormCardSection,
    FormSectionHeader,
    FormSectionTitle,
    FormSectionContent
} from "@/features/shared/components/card/form-card";
<<<<<<< HEAD
import { useTranslation } from "react-i18next";
import { prescriptionNamespace } from "@/i18n/namespaces";
=======
>>>>>>> origin/feature/medical-history

interface PrescriptionSectionProps {
    store: PrescriptionStore;
    disabled?: boolean;
    showCard?: boolean;
    title?: string;
    addButtonText?: string;
    emptyMessage?: string;
    entityName?: string;
}

export function PrescriptionSection({
    store,
    disabled = false,
    showCard = true,
<<<<<<< HEAD
    title,
    addButtonText,
    emptyMessage,
    entityName = "Prescription"
}: PrescriptionSectionProps) {
    const { t } = useTranslation(prescriptionNamespace);

    const displayTitle = title || t("section.title");
    const displayAddButtonText = addButtonText || t("section.add.button");
    const displayEmptyMessage = emptyMessage || t("section.empty.message");

=======
    title = "Prescriptions",
    addButtonText = "Add Prescription",
    emptyMessage = "No prescriptions added yet",
    entityName = "Prescription"
}: PrescriptionSectionProps) {
>>>>>>> origin/feature/medical-history
    const [showAddModal, setShowAddModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);

    const handleEdit = (index: number, row: PrescriptionRow) => {
        setEditingIndex(index);
        setIsEditing(true);
        store.populatePrescriptionModalFields(row);
        setShowAddModal(true);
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
<<<<<<< HEAD
                                <DataTableEmpty description={displayEmptyMessage} />
=======
                                <DataTableEmpty description={emptyMessage} />
>>>>>>> origin/feature/medical-history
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
                entityName={entityName}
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
<<<<<<< HEAD
                    <FormSectionTitle>{displayTitle}</FormSectionTitle>
=======
                    <FormSectionTitle>{title}</FormSectionTitle>
>>>>>>> origin/feature/medical-history
                    <Observer>
                        {() => (
                            <Button
                                variant="default"
                                type="button"
                                onClick={handleAddNew}
                                disabled={disabled}
                            >
<<<<<<< HEAD
                                {displayAddButtonText}
=======
                                {addButtonText}
>>>>>>> origin/feature/medical-history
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
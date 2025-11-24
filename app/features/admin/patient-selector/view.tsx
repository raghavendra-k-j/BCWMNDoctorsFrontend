import { formatDate } from "@/core/utils/date-fmt";
import { formatPhone } from "@/core/utils/phone-fmt";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import type { ColumnDef } from "@/features/shared/components/datatable";
import { DataTable } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { AdminModalDataListFooter } from "@/features/shared/components/navigation/admin-model-list-footer";
import { AdminPatientTableCell } from "@/features/shared/components/table-cells/patient-cell";
import { ActionDialog, ActionDialogCloseButton, ActionDialogContent, ActionDialogHeader, ActionDialogTitle } from "@/ui/components/dialog/action-dialog";
import { SearchInput } from "@/ui/components/search-input";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { patientManagementNamespace, commonNamespace } from '@/i18n/namespaces';
import { useEffect, useMemo, useRef } from "react";
import { PatientSelectorContext, PatientSelectorStore, type PatientSelectorProps } from "./store";
import { toAppError } from "@/core/error/app-error-factory";

export function PatientSelector({ onPatientSelect, onClose }: PatientSelectorProps) {
    const storeRef = useRef<PatientSelectorStore | null>(null);
    const { t } = useTranslation([patientManagementNamespace, commonNamespace]);
    if (!storeRef.current) {
        storeRef.current = new PatientSelectorStore({ onPatientSelect, onClose, t });
    }
    const store = storeRef.current;

    useEffect(() => {
        if (store.patientsListState.isInit) {
            store.loadPatients();
        }
    }, []);

    const columns: ColumnDef<PatientListItem>[] = useMemo(() => [
        {
            id: "name",
            headerRenderFn: () => store.t ? store.t('name', { ns: commonNamespace }) : t('name', { ns: commonNamespace }),
            cellRenderFn: (patient: PatientListItem) => (
                <AdminPatientTableCell
                    patientId={patient.patientId}
                    name={patient.name}
                />
            ),
            width: { kind: "flex", weight: 1, min: 240 }
        },
        {
            id: "hospitalNo",
            headerRenderFn: () => store.t ? store.t('patients_list_column_hospital_no', { ns: patientManagementNamespace }) : t('patients_list_column_hospital_no', { ns: patientManagementNamespace }),
            cellRenderFn: (patient: PatientListItem) => patient.hospitalNo,
            width: { kind: "flex", weight: 1, min: 120 }
        },
        {
            id: "phone",
            headerRenderFn: () => store.t ? store.t('phone', { ns: commonNamespace }) : t('phone', { ns: commonNamespace }),
            cellRenderFn: (patient: PatientListItem) => patient.phone && formatPhone(patient.phone),
            width: { kind: "flex", weight: 1, min: 140 }
        },
        {
            id: "email",
            headerRenderFn: () => store.t ? store.t('email', { ns: commonNamespace }) : t('email', { ns: commonNamespace }),
            cellRenderFn: (patient: PatientListItem) => patient.email,
            width: { kind: "flex", weight: 1, min: 200 }
        },
        {
            id: "dob",
            headerRenderFn: () => store.t ? store.t('field_dob_label', { ns: patientManagementNamespace }) : t('field_dob_label', { ns: patientManagementNamespace }),
            cellRenderFn: (patient: PatientListItem) => patient.dob && formatDate(patient.dob),
            width: { kind: "flex", weight: 1, min: 120 }
        },
    ], []);

    return (
        <PatientSelectorContext.Provider value={storeRef.current}>
            <ActionDialog open={true} onOpenChange={(isOpen) => { if (!isOpen) { store.onClose(); } }}>
                <ActionDialogContent className="w-full max-w-5xl h-full max-h-[700px]">

                    {/* Header */}
                    <ActionDialogHeader className="gap-4">
                        <ActionDialogTitle>{store.t ? store.t('patient_selector_title', { ns: patientManagementNamespace }) : t('patient_selector_title', { ns: patientManagementNamespace })}</ActionDialogTitle>
                        <div className="flex flex-row flex-1 gap-4 justify-end items-center">

                            {/* Search Input */}
                            <Observer>
                                {() => (<SearchInput
                                    value={store.searchQuery}
                                    onTextChanged={(text) => store.changeSearchQuery(text)}
                                    placeholder={store.t ? store.t('patient_selector_search_placeholder', { ns: patientManagementNamespace }) : t('patient_selector_search_placeholder', { ns: patientManagementNamespace })}
                                    className="max-w-md"
                                />)}
                            </Observer>

                            {/* Close Button */}
                            <ActionDialogCloseButton onClose={() => store.onClose()} />
                        </div>
                    </ActionDialogHeader>

                    {/* Body */}
                    <Observer>
                        {() => (
                            <DataTable
                                columns={columns}
                                isInit={() => store.patientsListState.isInit}
                                isLoading={() => store.patientsListState.isLoading}
                                isError={() => store.patientsListState.isError}
                                isLoaded={() => store.patientsListState.isLoaded}
                                getError={() => store.patientsListState.error as any}
                                getData={() => store.patientsList}
                                errorRenderFn={(error) => {
                                    const appError = toAppError(error);
                                    return (
                                        <DataTableError
                                            message={appError.message}
                                            description={appError.description}
                                            retryOptions={{ onRetry: () => store.loadPatients() }}
                                        />
                                    );
                                }}
                                emptyRenderFn={() => (
                                    <DataTableEmpty
                                        description={store.t ? store.t('patients_list_no_patients_found', { ns: patientManagementNamespace }) : t('patients_list_no_patients_found', { ns: patientManagementNamespace })}
                                    />
                                )}
                                onRowClick={onPatientSelect}
                            />
                        )}
                    </Observer>

                    {/* Footer */}
                    <Observer>
                        {() => store.patientsListState.isLoaded ? (
                            <AdminModalDataListFooter
                                currentPage={store.currentPage}
                                totalItems={store.totalItems}
                                pageSize={store.pageSize}
                                onPageChange={(page) => store.changePage(page)}
                                onPageSizeChange={(size) => store.changePageSize(size)}
                            />
                        ) : null}
                    </Observer>


                </ActionDialogContent>
            </ActionDialog>
        </PatientSelectorContext.Provider>
    );
}
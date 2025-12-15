import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import { formatPhone } from "@/core/utils/phone-fmt";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import type { ColumnDef } from "@/features/shared/components/datatable";
import { DataTable } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { AdminModalDataListFooter } from "@/features/shared/components/navigation/admin-model-list-footer";
import { AdminPatientTableCell } from "@/features/shared/components/table-cells/patient-cell";
import { patientManagementNamespace } from '@/i18n/namespaces';
import { ActionDialog, ActionDialogCloseButton, ActionDialogContent, ActionDialogHeader, ActionDialogTitle } from "@/ui/components/dialog/action-dialog";
import { SearchInput } from "@/ui/components/search-input";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { PatientSelectorContext, PatientSelectorStore, type PatientSelectorProps } from "./store";
import { serverFileUrlSafe } from "@/infra/api/server-file";


//#region PatientSelector Component
export function PatientSelector({ onPatientSelect, onClose }: PatientSelectorProps) {
    const { t } = useTranslation([patientManagementNamespace]);
    const storeRef = useRef<PatientSelectorStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new PatientSelectorStore({ onPatientSelect, onClose });
    }
    const store = storeRef.current;

    useEffect(() => {
        store.mount();
        return () => {
            store.unmount();
        };
    }, [store]);

    const columns: ColumnDef<PatientListItem>[] = useMemo(() => [
        {
            id: "name",
            headerRenderFn: () => t('patientList.columns.name'),
            cellRenderFn: (patient: PatientListItem) => (
                <AdminPatientTableCell
                    patientId={patient.patientId}
                    name={patient.name}
                    profileUrl={serverFileUrlSafe(patient.profilePictureUrl)}
                />
            ),
            width: { kind: "flex", weight: 1, min: 240 }
        },
        {
            id: "hospitalNo",
            headerRenderFn: () => t('patientList.columns.hospitalNo'),
            cellRenderFn: (patient: PatientListItem) => patient.hospitalNo,
            width: { kind: "flex", weight: 1, min: 120 }
        },
        {
            id: "phone",
            headerRenderFn: () => t('patientList.columns.phone'),
            cellRenderFn: (patient: PatientListItem) => patient.phone && formatPhone(patient.phone),
            width: { kind: "flex", weight: 1, min: 140 }
        },
        {
            id: "email",
            headerRenderFn: () => t('patientList.columns.email'),
            cellRenderFn: (patient: PatientListItem) => patient.email,
            width: { kind: "flex", weight: 1, min: 200 }
        },
        {
            id: "dob",
            headerRenderFn: () => t('patientList.columns.dob'),
            cellRenderFn: (patient: PatientListItem) => patient.dob && formatDate(patient.dob),
            width: { kind: "flex", weight: 1, min: 120 }
        },
    ], [t]);

    return (
        <PatientSelectorContext.Provider value={storeRef.current}>
            <ActionDialog open={true} onOpenChange={(isOpen) => { if (!isOpen) { store.onClose(); } }}>
                <ActionDialogContent className="w-full max-w-5xl h-full max-h-[700px]">

                    {/* Header */}
                    <ActionDialogHeader className="gap-4">
                        <ActionDialogTitle>{t('patientSelector.title')}</ActionDialogTitle>
                        <div className="flex flex-row flex-1 gap-4 justify-end items-center">

                            {/* Search Input */}
                            <Observer>
                                {() => (<SearchInput
                                    value={store.searchQuery}
                                    onTextChanged={(text) => store.changeSearchQuery(text)}
                                    placeholder={t('patientSelector.searchPlaceholder')}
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
                                    <DataTableEmpty description={t('patientSelector.empty')} />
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
//#endregion
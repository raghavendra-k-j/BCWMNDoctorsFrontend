import { toAppError } from "@/core/error/app-error-factory";
import { formatAge } from "@/core/utils/age-fmt";
import { formatDate } from "@/core/utils/date-fmt";
import { formatFullName } from "@/core/utils/name";
import type { SortDirection } from "@/domain/common/models/sort-criteria";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { ActiveStatusBadge } from "@/features/shared/components/badges/active-status-badge";
import { AscDescSort, AscDescSortValue, DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/components";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { AdminPatientTableCell } from "@/features/shared/components/table-cells/patient-cell";
import { canDeactivatePatient, canEditPatient, canViewPatient } from "@/features/shared/permissions";
import { commonNamespace, patientManagementNamespace } from '@/i18n/namespaces';
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Badge } from "@/ui/components/badge";
import { cn } from "@/ui/utils/cn";
import { Eye, PowerOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMemo } from "react";
import type { PatientSortField } from "./store";
import { usePatientListStore } from "./store";



function toAscDescValue(dir: SortDirection | null): AscDescSortValue {
    if (dir === "ASC")  return AscDescSortValue.ASC;
    if (dir === "DESC") return AscDescSortValue.DESC;
    return AscDescSortValue.NONE;
}


function fromAscDescValue(value: AscDescSortValue): SortDirection | null {
    if (value === AscDescSortValue.ASC)  return "ASC";
    if (value === AscDescSortValue.DESC) return "DESC";
    return null;
}


function makeSortTrailing(
    store: ReturnType<typeof usePatientListStore>,
    field: PatientSortField,
    currentDir: () => SortDirection | null,
) {
    return () => (
        <Observer>
            {() => {
                const dir = currentDir();
                return (
                    <AscDescSort
                        key={dir ?? "NONE"}
                        value={toAscDescValue(dir)}
                        onChange={(v) => store.changeSort(field, fromAscDescValue(v))}
                    />
                );
            }}
        </Observer>
    );
}

export function PatientTableView() {
    const store = usePatientListStore();
    const t = store.t;
    const sessionRole = store.sessionStore.adminUser.sessionRole;

    const columns = useMemo<ColumnDef<PatientListItem>[]>(() => {
        const baseColumns: ColumnDef<PatientListItem>[] = [
            {
                id: "name",
                headerRenderFn: () => t('patients_list_column_name', { ns: patientManagementNamespace }),
                headerTrailing: makeSortTrailing(store, "name", () => store.nameSort),
                cellRenderFn: (patient) => (
                    <AdminPatientTableCell
                        patientId={patient.patientId}
                        avatarName={patient.name}
                        name={formatFullName(patient.name, null, patient.salutation)}
                        secondaryText={undefined}
                        profileUrl={serverFileUrlSafe(patient.profilePictureUrl)}
                    />
                ),
                width: { kind: "flex", min: 50, max: 250, weight: 2 },
                sticky: 'left',
            },
            {
                id: "patientId",
                headerRenderFn: () => t('patients_list_column_patient_id', { ns: patientManagementNamespace }),
                headerTrailing: makeSortTrailing(store, "patientId", () => store.patientIdSort),
                cellRenderFn: (patient) => <span className="text-[length:var(--data-tabe-font-size-default)]">{patient.patientId}</span>,
                width: { kind: 'flex', min: 160 },
            },
            {
                id: "phone",
                headerRenderFn: () => t('patients_list_column_phone', { ns: patientManagementNamespace }),
                cellRenderFn: (patient) => <span className="text-[length:var(--data-tabe-font-size-default)]">{patient.phone}</span>,
                width: { kind: 'flex', min: 140 },
            },
            {
                id: "age",
                headerRenderFn: () => t('patients_list_column_age', { ns: patientManagementNamespace }),
                headerTrailing: makeSortTrailing(store, "age", () => store.ageSort),
                cellRenderFn: (patient) => <span className="text-[length:var(--data-tabe-font-size-default)]">{formatAge(patient.ageInYears, patient.ageInMonths)}</span>,
                width: { kind: "flex", min: 100 },
            },
            {
                id: "risks",
                headerRenderFn: () => t('patients_list_column_risks', { ns: patientManagementNamespace }),
                cellRenderFn: (patient) => {
                    const hasRisks = !!patient.hasRisks;
                    return (
                        <div className="flex flex-col gap-1 py-1">
                            <Badge
                                variant="outline"
                                className={cn(
                                    "border-none w-fit px-2 py-0 h-5 text-[10px] uppercase tracking-wider font-semibold",
                                    hasRisks
                                        ? "bg-red-50 text-red-600 hover:bg-red-50 hover:text-red-600"
                                        : "bg-emerald-50 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-600"
                                )}
                            >
                                {hasRisks ? "Has Risk" : "No Risks"}
                            </Badge>
                        </div>
                    );
                },
                width: { kind: "flex", min: 130 },
            },
            {
                id: "status",
                headerRenderFn: () => t('patients_list_column_status', { ns: patientManagementNamespace }),
                cellRenderFn: (patient) => (<ActiveStatusBadge isActive={patient.isActive} />),
                width: { kind: 'flex', min: 100 },
            },
            {
                id: "createdAt",
                headerRenderFn: () => t('patients_list_column_created_date', { ns: patientManagementNamespace }),
                headerTrailing: makeSortTrailing(store, "createdAt", () => store.createdAtSort),
                cellRenderFn: (patient) => <span className="text-[length:var(--data-tabe-font-size-default)]">{formatDate(patient.createdAt)}</span>,
                width: { kind: "flex", min: 130 },
            },
        ];

        const hasActions = canViewPatient(sessionRole) || canEditPatient(sessionRole);
        if (hasActions) {
            baseColumns.push({
                id: "actions",
                headerRenderFn: () => t('actions', { ns: commonNamespace }),
                sticky: 'right',
                cellRenderFn: (patient) => (
                    <ActionCell
                        actions={[
                            ...(canViewPatient(sessionRole) ? [{
                                label: t('action_view', { ns: commonNamespace }),
                                icon: Eye,
                                onClick: (e: any) => {
                                    store.navigateToPatientDetails(patient.patientId);
                                }
                            }] : []),
                            ...(canDeactivatePatient(sessionRole) ? [{
                                label: t('action_deactivate', { ns: commonNamespace }),
                                icon: PowerOff,
                                onClick: () => { store.setDeactivateModalOpen(patient); },
                                variant: "destructive" as const,
                            }] : [])
                        ]}
                    />
                ),
                width: { kind: "flex", min: 120 },
            });
        }
        return baseColumns;
    }, [store, t, sessionRole]);

    return (
        <>
            <DataTable
                columns={columns}
                isInit={() => store.patientListState.isInit}
                isLoading={() => store.patientListState.isLoading}
                isError={() => store.patientListState.isError}
                isLoaded={() => store.patientListState.isLoaded}
                getError={() => store.patientListState.error as any}
                getData={() => store.patientsList}
                errorRenderFn={(error) => {
                    const appError = toAppError(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            appError={appError}
                            retryOptions={{
                                onRetry: () => store.loadPatientsList()
                            }}
                        />
                    );
                }}
                emptyRenderFn={() => (
                    <DataTableEmpty
                        description={t('patients_list_no_patients_found', { ns: patientManagementNamespace })}
                    />
                )}
                onRowClick={(item) => { store.navigateToPatientDetails(item.patientId); }}
            />
            <Observer>
                {() => store.patientListState.isLoaded ? (
                    <DataTableFooter
                        currentPage={store.currentPage}
                        pageSize={store.pageSize}
                        totalItems={store.patientsQueryRes.totalElements}
                        onPageChange={(page) => store.changePage(page)}
                        onPageSizeChange={(size) => store.changePageSize(size)}
                    />
                ) : null}
            </Observer>
        </>
    );
}
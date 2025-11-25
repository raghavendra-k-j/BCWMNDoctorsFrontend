// import { toAppError } from "@/core/error/app-error-factory";
// import { formatDate } from "@/core/utils/date-fmt";
// import { useSessionStore } from "@/features/session/context";
// import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
// import {
//     AdminActionsGroup,
//     AdminPageHeaderBar,
//     AdminTitleGroup
// } from "@/features/shared/components/admin-containers/admin-page-header-container";
// import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
// import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
// import { CreateButton } from "@/features/shared/components/button/create-button";
// import {
//     DataTable,
//     DataTableFooter,
//     type ColumnDef
// } from "@/features/shared/components/datatable";
// import {
//     DataTableEmpty,
//     DataTableError
// } from "@/features/shared/components/datatable/data-table-state-views";
// import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
// import { commonNamespace, pregnancyNamespace } from "@/i18n/namespaces";
// import { Baby, Edit } from "lucide-react";
// import { Observer } from "mobx-react-lite";
// import { useEffect, useMemo, useRef } from "react";
// import { useTranslation } from "react-i18next";
// import type { PregnancyListItem } from "../currentpregnancy/model";
// import { PregnancyUpsertView } from "../currentpregnancy/modal/view";
// import {
//     PregnanciesListContext,
//     PregnanciesListStore,
//     usePregnanciesListStore
// } from "./store";

// export default function PregnanciesListPage() {
//     const sessionStore = useSessionStore();
//     const storeRef = useRef<PregnanciesListStore | null>(null);
    
//     if (!storeRef.current) {
//         storeRef.current = new PregnanciesListStore({ sessionStore });
//     }
//     const store = storeRef.current;
//     const { t } = useTranslation([pregnancyNamespace, commonNamespace]);

//     useEffect(() => {
//         if (store.pregnanciesListState.isInit) {
//             store.loadPregnanciesList();
//         }
//     }, []);

//     return (
//         <PregnanciesListContext.Provider value={store}>
//             <AdminFixedMain>
//                 {/* Header */}
//                 <AdminPageHeaderBar>
//                     {/* Title */}
//                     <AdminTitleGroup>
//                         <AdminPageCrumb
//                             title={t('pregnancies_page_title')}
//                             icon={Baby}
//                         />
//                     </AdminTitleGroup>

//                     {/* Actions */}
//                     <AdminActionsGroup>
//                         <CreateButton
//                             text={t('pregnancies_btn_create')}
//                             onClick={() => store.openPregnancyUpsertModal()}
//                         />
//                     </AdminActionsGroup>
//                 </AdminPageHeaderBar>

//                 {/* Table */}
//                 <PregnanciesTable />

//                 {/* Upsert Modal */}
//                 <Observer>
//                     {() => {
//                         const modalState = store.upsertModalState;
//                         if (!modalState?.isOpen) {
//                             return null;
//                         }
//                         return (
//                             <PregnancyUpsertView
//                                 patientPregId={modalState.patientPregId}
//                                 patientId={modalState.patientId}
//                                 mode={modalState.mode}
//                                 onClose={() => store.closeUpsertModal()}
//                                 onSave={() => {
//                                     store.closeUpsertModal();
//                                     store.resetAndLoadPregnanciesList();
//                                 }}
//                             />
//                         );
//                     }}
//                 </Observer>
//             </AdminFixedMain>
//         </PregnanciesListContext.Provider>
//     );
// }

// function PregnanciesTable() {
//     const store = usePregnanciesListStore();
//     const { t } = useTranslation([pregnancyNamespace, commonNamespace]);
    
//     const columns = useMemo<ColumnDef<PregnancyListItem>[]>(() => {
//         const baseColumns: ColumnDef<PregnancyListItem>[] = [
//             // {
//             //     id: "patientId",
//             //     headerRenderFn: () => t('pregnancies_table_col_patient_id'),
//             //     cellRenderFn: (pregnancy: PregnancyListItem) => pregnancy.patientId.toString(),
//             //     width: { kind: "flex", weight: 1, min: 120 },
//             // },
//             {
//                 id: "lmpDate",
//                 headerRenderFn: () => t('pregnancies_table_col_lmp_date'),
//                 cellRenderFn: (pregnancy: PregnancyListItem) => 
//                     pregnancy.lmpDate ? formatDate(pregnancy.lmpDate) : '-',
//                 width: { kind: "flex", weight: 1, min: 140 },
//             },
//             {
//                 id: "eddDate",
//                 headerRenderFn: () => t('pregnancies_table_col_edd_date'),
//                 cellRenderFn: (pregnancy: PregnancyListItem) => 
//                     pregnancy.eddDate ? formatDate(pregnancy.eddDate) : '-',
//                 width: { kind: "flex", weight: 1, min: 140 },
//             },
//             {
//                 id: "scanEDD",
//                 headerRenderFn: () => t('pregnancies_table_col_scan_edd'),
//                 cellRenderFn: (pregnancy: PregnancyListItem) => 
//                     pregnancy.scanEDD ? formatDate(pregnancy.scanEDD) : '-',
//                 width: { kind: "flex", weight: 1, min: 140 },
//             },
//             {
//                 id: "endDate",
//                 headerRenderFn: () => t('pregnancies_table_col_end_date'),
//                 cellRenderFn: (pregnancy: PregnancyListItem) => 
//                     pregnancy.endDate ? formatDate(pregnancy.endDate) : '-',
//                 width: { kind: "flex", weight: 1, min: 140 },
//             },
//             {
//                 id: "outCome",
//                 headerRenderFn: () => t('pregnancies_table_col_outcome'),
//                 cellRenderFn: (pregnancy: PregnancyListItem) => pregnancy.outCome || '-',
//                 width: { kind: "flex", weight: 2, min: 200 },
//             },
//             {
//                 id: "actions",
//                 headerRenderFn: () => t('pregnancies_table_col_actions'),
//                 cellRenderFn: (pregnancy: PregnancyListItem) => (
//                     <ActionCell
//                         actions={[
//                             {
//                                 label: t('action_edit', { ns: commonNamespace }),
//                                 icon: Edit,
//                                 onClick: () => store.openPregnancyUpsertModal({ 
//                                     patientPregId: pregnancy.patientPregId,
//                                     patientId: pregnancy.patientId 
//                                 })
//                             }
//                         ]}
//                     />
//                 ),
//                 width: { kind: "flex", weight: 1, min: 80 },
//             },
//         ];

//         return baseColumns;
//     }, [t, store]);

//     return (
//         <AdminDataTableContainer>
//             <DataTable
//                 columns={columns}
//                 isInit={() => store.pregnanciesListState.isInit}
//                 isLoading={() => store.pregnanciesListState.isLoading}
//                 isError={() => store.pregnanciesListState.isError}
//                 isLoaded={() => store.pregnanciesListState.isLoaded}
//                 getError={() => store.pregnanciesListState.error}
//                 getData={() => store.pregnanciesList}
//                 onRowClick={(pregnancy: PregnancyListItem) => 
//                     store.openPregnancyUpsertModal({ 
//                         patientPregId: pregnancy.patientPregId,
//                         patientId: pregnancy.patientId 
//                     })
//                 }
//                 errorRenderFn={(error) => {
//                     const appError = toAppError(error);
//                     return (
//                         <DataTableError
//                             // message={appError.message}
//                             // description={appError.description}
//                             // retryOptions={{ onRetry: () => store.loadPregnanciesList() }}
//                         />
//                     );
//                 }}
//                 emptyRenderFn={() => (
//                     <DataTableEmpty
//                         description={t('pregnancies_empty_no_data')}
//                     />
//                 )}
//             />

//             <Observer>
//                 {() => store.pregnanciesListState.isLoaded ? (
//                     <DataTableFooter
//                         currentPage={store.currentPage}
//                         pageSize={store.pageSize}
//                         totalItems={store.pregnanciesRes.totalElements}
//                         onPageChange={(page) => store.changePage(page)}
//                         onPageSizeChange={(size) => store.changePageSize(size)}
//                     />
//                 ) : null}
//             </Observer>
//         </AdminDataTableContainer>
//     );
// }

import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import {
    AdminActionsGroup,
    AdminPageHeaderBar,
    AdminTitleGroup
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { CreateButton } from "@/features/shared/components/button/create-button";
import {
    DataTable,
    DataTableFooter,
    type ColumnDef
} from "@/features/shared/components/datatable";
import {
    DataTableEmpty,
    DataTableError
} from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { commonNamespace, pregnancyNamespace } from "@/i18n/namespaces";
import { Baby, Edit } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { UnderDevelopmentBanner } from "@/features/shared/components/banners/under-development-panel";
import type { PregnancyListItem } from "../currentpregnancy/model";
import { PregnancyUpsertView } from "../currentpregnancy/modal/view";
import {
    PregnanciesListContext,
    PregnanciesListStore,
    usePregnanciesListStore
} from "./store";

export default function PregnanciesListPage() {
    const sessionStore = useSessionStore();
    const storeRef = useRef<PregnanciesListStore | null>(null);
    
    if (!storeRef.current) {
        storeRef.current = new PregnanciesListStore({ sessionStore });
    }
    const store = storeRef.current;
    const { t } = useTranslation([pregnancyNamespace, commonNamespace]);

    useEffect(() => {
        if (store.pregnanciesListState.isInit) {
            store.loadPregnanciesList();
        }
    }, []);

    return (
        <PregnanciesListContext.Provider value={store}>
            <AdminFixedMain>
                {/* Header */}
                <AdminPageHeaderBar>
                    {/* Title */}
                    <AdminTitleGroup>
                        <AdminPageCrumb
                            title={t('pregnancies_page_title')}
                            icon={Baby}
                        />
                    </AdminTitleGroup>

                    {/* Actions */}
                    <AdminActionsGroup>
                        <CreateButton
                            text={t('pregnancies_btn_create')}
                            onClick={() => store.openPregnancyUpsertModal()}
                        />
                    </AdminActionsGroup>
                </AdminPageHeaderBar>

                {/* Temporary development banner */}
                <div className="mb-4">
                    <UnderDevelopmentBanner />
                </div>

                {/* Table */}
                <PregnanciesTable />

                {/* Upsert Modal */}
                <Observer>
                    {() => {
                        const modalState = store.upsertModalState;
                        if (!modalState?.isOpen) {
                            return null;
                        }
                        return (
                            <PregnancyUpsertView
                                patientPregId={modalState.patientPregId}
                                patientId={modalState.patientId}
                                mode={modalState.mode}
                                onClose={() => store.closeUpsertModal()}
                                onSave={() => {
                                    store.closeUpsertModal();
                                    store.resetAndLoadPregnanciesList();
                                }}
                            />
                        );
                    }}
                </Observer>
            </AdminFixedMain>
        </PregnanciesListContext.Provider>
    );
}

function PregnanciesTable() {
    const store = usePregnanciesListStore();
    const { t } = useTranslation([pregnancyNamespace, commonNamespace]);
    
    const columns = useMemo<ColumnDef<PregnancyListItem>[]>(() => {
        const baseColumns: ColumnDef<PregnancyListItem>[] = [
            {
                id: "lmpDate",
                headerRenderFn: () => t('pregnancies_table_col_lmp_date'),
                cellRenderFn: (pregnancy: PregnancyListItem) => 
                    pregnancy.lmpDate ? formatDate(pregnancy.lmpDate) : '-',
                width: { kind: "flex", weight: 1, min: 140 },
            },
            {
                id: "eddDate",
                headerRenderFn: () => t('pregnancies_table_col_edd_date'),
                cellRenderFn: (pregnancy: PregnancyListItem) => 
                    pregnancy.eddDate ? formatDate(pregnancy.eddDate) : '-',
                width: { kind: "flex", weight: 1, min: 140 },
            },
            {
                id: "scanEDD",
                headerRenderFn: () => t('pregnancies_table_col_scan_edd'),
                cellRenderFn: (pregnancy: PregnancyListItem) => 
                    pregnancy.scanEDD ? formatDate(pregnancy.scanEDD) : '-',
                width: { kind: "flex", weight: 1, min: 140 },
            },
            {
                id: "endDate",
                headerRenderFn: () => t('pregnancies_table_col_end_date'),
                cellRenderFn: (pregnancy: PregnancyListItem) => 
                    pregnancy.endDate ? formatDate(pregnancy.endDate) : '-',
                width: { kind: "flex", weight: 1, min: 140 },
            },
            {
                id: "outCome",
                headerRenderFn: () => t('pregnancies_table_col_outcome'),
                cellRenderFn: (pregnancy: PregnancyListItem) => pregnancy.outCome || '-',
                width: { kind: "flex", weight: 2, min: 200 },
            },
            {
                id: "actions",
                headerRenderFn: () => t('pregnancies_table_col_actions'),
                cellRenderFn: (pregnancy: PregnancyListItem) => (
                    <ActionCell
                        actions={[
                            {
                                label: t('action_edit', { ns: commonNamespace }),
                                icon: Edit,
                                onClick: () => store.openPregnancyUpsertModal({ 
                                    patientPregId: pregnancy.patientPregId,
                                    patientId: pregnancy.patientId 
                                })
                            }
                        ]}
                    />
                ),
                width: { kind: "flex", weight: 1, min: 80 },
            },
        ];

        return baseColumns;
    }, [t, store]);

    return (
        <AdminDataTableContainer>
            <Observer>
                {() => {
                    // Show empty state immediately on init (page load) before any data is loaded
                    if (store.pregnanciesListState.isInit) {
                        return (
                            <DataTableEmpty
                                description={t('pregnancies_empty_no_data')}
                            />
                        );
                    }

                    // Show the data table for all other states (loading, loaded, error)
                    return (
                        <>
                            <DataTable
                                columns={columns}
                                isInit={() => false} // Never init since we handle it above
                                isLoading={() => store.pregnanciesListState.isLoading}
                                isError={() => store.pregnanciesListState.isError}
                                isLoaded={() => store.pregnanciesListState.isLoaded}
                                getError={() => store.pregnanciesListState.error}
                                getData={() => store.pregnanciesListState.value?.content || []}
                                onRowClick={(pregnancy: PregnancyListItem) => 
                                    store.openPregnancyUpsertModal({ 
                                        patientPregId: pregnancy.patientPregId,
                                        patientId: pregnancy.patientId 
                                    })
                                }
                                errorRenderFn={(error) => {
                                    const appError = toAppError(error);
                                    return (
                                        <DataTableError
                                            message={appError.message}
                                            description={appError.description}
                                            retryOptions={{ onRetry: () => store.loadPregnanciesList() }}
                                        />
                                    );
                                }}
                                emptyRenderFn={() => (
                                    <DataTableEmpty
                                        description={t('pregnancies_empty_no_data')}
                                    />
                                )}
                            />

                            {store.pregnanciesListState.isLoaded && store.pregnanciesListState.value && (
                                <DataTableFooter
                                    currentPage={store.currentPage}
                                    pageSize={store.pageSize}
                                    totalItems={store.pregnanciesListState.value.totalElements}
                                    onPageChange={(page) => store.changePage(page)}
                                    onPageSizeChange={(size) => store.changePageSize(size)}
                                />
                            )}
                        </>
                    );
                }}
            </Observer>
        </AdminDataTableContainer>
    );
}
import React from "react";
import { Observer } from "mobx-react-lite";
import { PatientConsultationStore } from "../store";
import { toAppError } from "@/core/error/app-error-factory";
import { DataTable, DataTableFooter } from "@/features/shared/components/datatable";
import { DataTableFooterMobile } from "@/features/shared/components/datatable/data-table-mobile-responsive-footer";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import { DataTableError, DataTableEmpty } from "@/features/shared/components/datatable/components";

import { useConsultationColumns } from "@/features/admin/patientmgmt/consultationform/columtable";
import { ConsultationMobileList } from "./mobile-list";
import { useSessionStore } from "@/features/session/context";

interface ConsultationTableContentProps {
    store: PatientConsultationStore;
    handleRetry: () => void;
    handleViewMore: (data: {
        title: string;
        content: string;
        visitNumber: string;
    }) => void;
    handleViewDetail: (visitId: number) => void;
    t: any;
}

export function ConsultationTableContent({
    store,
    handleRetry,
    handleViewMore,
    handleViewDetail,
    t
}: ConsultationTableContentProps) {

    const sessionStore = useSessionStore();

    const columns = useConsultationColumns({
        onEdit: (id) => handleViewDetail(Number(id)),
        store,
        onViewMore: handleViewMore,
        onPrint: (visitId) => {
            const patientName = sessionStore.patientUser?.fullName || "";
            store.printConsultation(visitId, patientName);
        },
        isPatientContext: true
    });

    return (
        <DataTableContainer>
            {/* Desktop View */}
            <div className="hidden sm:flex flex-col min-h-0 flex-1">
                <Observer>
                    {() => (
                        <DataTable
                            columns={columns}
                            isInit={() => false}
                            isLoading={() => store.loadState.isLoading}
                            isError={() => store.loadState.isError}
                            isLoaded={() => store.loadState.isLoaded}
                            getError={() => store.loadState.error ?? new Error(t("unknown.error"))}
                            getData={() => store.consultations as any}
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
                                <DataTableEmpty description={t("no.records")} />
                            )}
                        />
                    )}
                </Observer>
            </div>

            {/* Mobile View */}
            <div className="block sm:hidden flex-1 overflow-hidden">
                <Observer>
                    {() => (
                        <ConsultationMobileList
                            store={store}
                            t={t}
                            onViewDetail={handleViewDetail}
                        />
                    )}
                </Observer>
            </div>

            <Observer>
                {() => store.loadState.isLoaded ? (
                    <>
                        <div className="hidden sm:block">
                            <DataTableFooter
                                currentPage={store.currentPage}
                                pageSize={store.pageSize}
                                totalItems={store.totalItems}
                                onPageChange={(page) => store.changePage(page)}
                                onPageSizeChange={(size) => store.changePageSize(size)}
                            />
                        </div>
                        <div className="block sm:hidden">
                            <DataTableFooterMobile
                                currentPage={store.currentPage}
                                pageSize={store.pageSize}
                                totalItems={store.totalItems}
                                onPageChange={(page) => store.changePage(page)}
                                onPageSizeChange={(size) => store.changePageSize(size)}
                            />
                        </div>
                    </>
                ) : null}
            </Observer>
        </DataTableContainer>
    );
}

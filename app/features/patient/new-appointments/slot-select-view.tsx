import { formatInputDateString } from "@/core/utils/date-input-format";
import { apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { DateInput } from "@/ui/components/date-input";
import { SearchInput } from "@/ui/components/search-input";
import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useCreateApptStore } from "./store";
import { SlotSelectContext, useSlotSelectStore } from "./slot-select-store";
import { DoctorSlotList } from "../../common/apptmgmt/components/doctor-slot-list";
import { PanelCard } from "@/features/shared/components/card/panel-card";
import { CreateApptFooter } from "@/features/common/apptmgmt/create/components/create-appt-footer";
import { DataTableFooterMobile } from "@/features/shared/components/datatable/data-table-mobile-responsive-footer";

export function SlotSelectView() {
    const { t } = useTranslation([apptMgmtNamespace]);
    const parentStore = useCreateApptStore();
    const store = parentStore.slotSelectionStore;

    useEffect(() => {
        store.mount();
        return () => {
            store.unmount();
        };
    }, [store]);

    return (<SlotSelectContext.Provider value={store}>
        <div className="grid grid-cols-12 px-4 pt-4 gap-4 h-full overflow-y-hidden">

            {/* Slot List View - Full Width for Patient */}
            <SlotListMain className="col-span-12" />

        </div>
        <CreateApptFooter>
            <Observer>
                {() => (
                    <Button
                        onClick={() => store.gotoConsultationDetails()}
                        disabled={!store.canGoToConsulationDetails}>
                        {t('actions.next', { ns: baseNamespace })}
                    </Button>
                )}
            </Observer>
        </CreateApptFooter>
    </SlotSelectContext.Provider>);
}

//#region SlotListMain
function SlotListMain({ className }: { className?: string }) {
    const store = useSlotSelectStore();
    const { t } = useTranslation([apptMgmtNamespace]);

    return (
        <PanelCard className={cn("rounded-t-(--panel-card-radius) overflow-y-hidden flex flex-col flex-1", className)}>

            {/* Header with Search */}
            <div className="px-6 py-2 border-b border-default">
                <div className="flex flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <h2 className="text-lg font-semibold hidden sm:block">{t('slotSelection.title')}</h2>
                        <div className="flex items-center gap-2">
                            <Observer>
                                {() => (
                                    <DateInput
                                        value={store.apptDate}
                                        onDateChange={(date) => store.setDate(date)}
                                        min={formatInputDateString(new Date())}
                                    />
                                )}
                            </Observer>
                        </div>
                    </div>
                    <div className="flex-1 max-w-md">
                        <Observer>
                            {() => (
                                <SearchInput
                                    value={store.searchQuery}
                                    onTextChanged={(query) => store.changeSearchQuery(query)}
                                    placeholder={t('slotSelection.searchPlaceholder')}
                                />
                            )}
                        </Observer>
                    </div>
                </div>
            </div>

            {/* Doctor Slot List */}
            <DoctorSlotList
                isInit={() => store.doctorSlotsListState.isInit}
                isLoading={() => store.doctorSlotsListState.isLoading}
                isError={() => store.doctorSlotsListState.isError}
                isLoaded={() => store.doctorSlotsListState.isLoaded}
                getError={() => store.doctorSlotsListState.error}
                getItems={() => store.doctorList}
                hasSearchOrFilters={() => store.hasSearchOrFilters}
                onSlotSelect={(item, slot) => store.selectSlot(item, slot)}
                isSlotSelected={(item, slot) => store.isSlotSelected(item, slot)}
                isDoctorSelected={(item) => store.isDoctorSelected(item)}
                currentPage={() => store.currentPage}
                totalItems={() => {
                    if (store.doctorSlotsListState.isLoaded) {
                        return store.slotsQueryRes.totalElements;
                    }
                    return 0;
                }}
                onPageChange={(page) => store.changePage(page)}
                pageSize={() => store.pageSize}
                onPageSizeChange={(pageSize) => store.changePageSize(pageSize)}
                onRetry={() => store.loadDoctors()}
                hideFooterOnMobile={true}
            />
            <div className="block sm:hidden">
                <Observer>
                    {() => (
                        <DataTableFooterMobile
                            currentPage={store.currentPage + 1}
                            pageSize={store.pageSize}
                            totalItems={store.doctorSlotsListState.isLoaded ? store.slotsQueryRes.totalElements : 0}
                            onPageChange={(page) => store.changePage(page - 1)}
                            onPageSizeChange={(size) => store.changePageSize(size)}
                        />
                    )}
                </Observer>
            </div>
        </PanelCard>
    );
}
//#endregion

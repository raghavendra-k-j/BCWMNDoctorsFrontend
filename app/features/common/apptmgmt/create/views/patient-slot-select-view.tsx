import { formatInputDateString } from "@/core/utils/date-input-format";
import { apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { DateInput } from "@/ui/components/date-input";
import { SearchInput } from "@/ui/components/search-input";
import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { DoctorSlotList } from "@/features/common/apptmgmt/components/doctor-slot-list";
import { PanelCard } from "@/features/shared/components/card/panel-card";
import { CreateApptFooter } from "@/features/common/apptmgmt/create/components/create-appt-footer";
import { SlotSelectContext, usePatientSlotSelectStore, type PatientSlotSelectStore } from "../stores/patient-slot-select-store";
import { useCreateApptStore } from "../store";

//#region Component
export function PatientSlotSelectView() {
    const { t } = useTranslation([apptMgmtNamespace]);
    const store = usePatientSlotSelectStore();

    useEffect(() => {
        store.mount();
        return () => {
            store.unmount();
        };
    }, [store]);

    return (<SlotSelectContext.Provider value={store}>
        <div className="grid grid-cols-12 px-4 pt-4 gap-4 h-full overflow-y-hidden">
            <SlotListMain className="col-span-12" />
        </div>
        <CreateApptFooter>
            <Observer>
                {() => (
                    <Button
                        onClick={() => store.gotoConsultationDetails()}
                        disabled={!store.canGoToConsulationDetails || store.isVerifyingSlot}
                        loading={store.isVerifyingSlot}
                    >
                        {t('actions.next', { ns: baseNamespace })}
                    </Button>
                )}
            </Observer>
        </CreateApptFooter>
    </SlotSelectContext.Provider>);
}

//#region Component with store prop (for use in page)
export function PatientSlotSelectViewWithStore({ store }: { store: PatientSlotSelectStore }) {
    const { t } = useTranslation([apptMgmtNamespace]);

    useEffect(() => {
        store.mount();
        return () => {
            store.unmount();
        };
    }, [store]);

    return (<SlotSelectContext.Provider value={store}>
        <div className="grid grid-cols-12 px-4 pt-4 gap-4 h-full overflow-y-hidden">
            <SlotListMainWithStore store={store} className="col-span-12" />
        </div>
        <CreateApptFooter>
            <Observer>
                {() => (
                    <Button
                        onClick={() => store.gotoConsultationDetails()}
                        disabled={!store.canGoToConsulationDetails || store.isVerifyingSlot}
                        loading={store.isVerifyingSlot}
                    >
                        {t('actions.next', { ns: baseNamespace })}
                    </Button>
                )}
            </Observer>
        </CreateApptFooter>
    </SlotSelectContext.Provider>);
}
//#endregion


//#region SlotListMain
function SlotListMain({ className }: { className?: string }) {
    const store = usePatientSlotSelectStore();
    const parentStore = useCreateApptStore();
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
                                        max={formatInputDateString(parentStore.shedulingPolicy.bookingDateLimit)}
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
            />
        </PanelCard>
    );
}

//#region SlotListMain with store prop
function SlotListMainWithStore({ store, className }: { store: PatientSlotSelectStore; className?: string }) {
    const { t } = useTranslation([apptMgmtNamespace]);
    const parentStore = useCreateApptStore();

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
                                        max={formatInputDateString(parentStore.shedulingPolicy.bookingDateLimit)}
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
            />
        </PanelCard>
    );
}
//#endregion
//#endregion

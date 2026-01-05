import { formatInputDateString } from "@/core/utils/date-input-format";
import { formatFullName } from "@/core/utils/name";
import { apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { DateInput } from "@/ui/components/date-input";
import { SearchInput } from "@/ui/components/search-input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/ui/components/select/select";
import { cn } from "@/ui/utils/cn";
import { Calendar, Clock, Search } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useCreateApptStore } from "./store";
import { SlotSelectContext, useSlotSelectStore } from "./slot-select-store";
import { DoctorSlotList } from "../../admin/apptmgmt/components/doctor-slot-list";
import { PanelCard } from "@/features/shared/components/card/panel-card";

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

    return (
        <SlotSelectContext.Provider value={store}>
            <div className="flex flex-col h-full overflow-y-hidden pb-20">
                {/* 1. Selection Controls: Appt Type and Date (Single Line) */}
                <div className="flex flex-wrap items-center gap-x-8 gap-y-4 mb-6 bg-surface p-4 rounded-xl border border-default shadow-sm">
                    {/* Appointment Type */}
                    <div className="flex items-center gap-3">
                        <label className="text-xs font-bold text-secondary uppercase tracking-wider flex items-center gap-2 whitespace-nowrap">
                            <Clock className="size-3.5" />
                            Appointment Type
                        </label>
                        <div className="w-56">
                            <Observer>
                                {() => (
                                    <Select
                                        value={store.selectedApptType?.apptTypeId}
                                        onValueChange={(val) => {
                                            const type = store.apptTypesState.value?.find(t => t.apptTypeId === val);
                                            if (type) store.setApptType(type);
                                        }}
                                    >
                                        <SelectTrigger className="bg-surface border-default h-10">
                                            <SelectValue placeholder="Choose type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {store.apptTypesState.value?.map((type) => (
                                                <SelectItem key={type.apptTypeId} value={type.apptTypeId}>
                                                    {type.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            </Observer>
                        </div>
                    </div>

                    {/* Appointment Date */}
                    <div className="flex items-center gap-3">
                        <label className="text-xs font-bold text-secondary uppercase tracking-wider flex items-center gap-2 whitespace-nowrap">
                            <Calendar className="size-3.5" />
                            Appointment Date
                        </label>
                        <div className="w-48">
                            <Observer>
                                {() => (
                                    <DateInput
                                        value={store.apptDate}
                                        onDateChange={(date) => store.setDate(date)}
                                        min={formatInputDateString(new Date())}
                                        className="bg-surface border-default h-10"
                                    />
                                )}
                            </Observer>
                        </div>
                    </div>
                </div>

                <SlotListMain className="flex-1" />
            </div>

            {/* Sticky Footer */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-surface/80 backdrop-blur-xl border-t border-default z-20">
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-4">
                    <div className="flex-1 min-w-0">
                        <Observer>
                            {() => {
                                const selected = store.selectedSlot;
                                if (!selected) return <p className="text-xs text-tertiary font-medium">Please select a doctor and slot</p>;
                                return (
                                    <div className="hidden sm:block">
                                        <p className="text-[10px] text-primary font-bold uppercase tracking-wider">Your Selection</p>
                                        <p className="text-sm font-bold text-strong truncate">
                                            {formatFullName(selected.doctor.firstName, selected.doctor.lastName)}
                                        </p>
                                    </div>
                                );
                            }}
                        </Observer>
                    </div>
                    <Observer>
                        {() => (
                            <Button
                                size="lg"
                                className="px-8 rounded-xl font-bold"
                                disabled={!store.canGoToConsulationDetails}
                                onClick={() => store.gotoConsultationDetails()}
                            >
                                {t('actions.next', { ns: baseNamespace })}
                            </Button>
                        )}
                    </Observer>
                </div>
            </div>
        </SlotSelectContext.Provider>
    );
}

function SlotListMain({ className }: { className?: string }) {
    const store = useSlotSelectStore();
    const { t } = useTranslation([apptMgmtNamespace]);

    return (
        <PanelCard className={cn("rounded-xl overflow-y-hidden flex flex-col h-full", className)}>
            {/* Header with Search */}
            <div className="px-6 py-4 border-b border-default">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                        <Search className="size-5 text-secondary" />
                        Available Doctors
                    </h2>
                    <div className="flex-1 max-w-sm">
                        <Observer>
                            {() => (
                                <SearchInput
                                    value={store.searchQuery}
                                    onTextChanged={(query) => store.changeSearchQuery(query)}
                                    placeholder={t('slotSelection.searchPlaceholder')}
                                    className="bg-surface border-default"
                                />
                            )}
                        </Observer>
                    </div>
                </div>
            </div>

            {/* Doctor Slot List */}
            <div className="flex-1 overflow-y-auto">
                <DoctorSlotList
                    isInit={() => store.doctorSlotsListState.isInit}
                    isLoading={() => store.doctorSlotsListState.isLoading}
                    isError={() => store.doctorSlotsListState.isError}
                    isLoaded={() => store.doctorSlotsListState.isLoaded}
                    getError={() => store.doctorSlotsListState.error!}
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
            </div>
        </PanelCard>
    );
}

import { formatInputDateString } from "@/core/utils/date-input-format";
import { apptMgmtNamespace, baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { DateInput } from "@/ui/components/date-input";
import { SearchInput } from "@/ui/components/search-input";
import { cn } from "@/ui/utils/cn";
import { Search, Calendar, MapPin, Video, FlaskConical, Clock } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useCreateApptStore } from "../store";
import { SlotSelectContext, SlotSelectStore, useSlotSelectStore } from "./store";
import { Avatar } from "@/ui/components/avatar";
import { serverFileUrl } from "@/infra/api/server-file";
import { formatFullName } from "@/core/utils/name";
import { Badge } from "@/ui/components/badge";
import { formatSlotTimeFromSlotInfo } from "@/domain/appt/utils/time-utils";
import type { DoctorSlotListItem } from "@/domain/appt/models/doctor-slot";
import { Skeleton } from "@/ui/components/skeleton";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";

export function SlotSelectView() {
    const parentStore = useCreateApptStore();
    const store = parentStore.slotSelectionStore;

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <SlotSelectContext.Provider value={store}>

            <div className="flex flex-col gap-6 p-4 pb-24">
                {/* 1. Appointment Type */}
                <section className="space-y-3">
                    <h2 className="text-sm font-bold text-secondary uppercase tracking-wider flex items-center gap-2">
                        <Clock className="size-4" />
                        Select Appointment Type
                    </h2>
                    <Observer>
                        {() => (
                            <div className="grid grid-cols-3 gap-3">
                                {store.apptTypesState.isLoaded ? (
                                    store.apptTypesState.value?.map((type) => {
                                        const isSelected = store.selectedApptType?.apptTypeId === type.apptTypeId;
                                        return (
                                            <button
                                                key={type.apptTypeId}
                                                onClick={() => store.setApptType(type)}
                                                className={cn(
                                                    "flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all gap-2",
                                                    isSelected
                                                        ? "border-primary bg-primary/5 text-primary shadow-sm"
                                                        : "border-transparent bg-surface text-secondary hover:border-neutral-200"
                                                )}
                                            >
                                                {getApptTypeIcon(type.name)}
                                                <span className="text-[10px] font-bold uppercase tracking-tight text-center">
                                                    {type.name}
                                                </span>
                                            </button>
                                        );
                                    })
                                ) : (
                                    Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-20 rounded-xl" />)
                                )}
                            </div>
                        )}
                    </Observer>
                </section>

                {/* 2. Date Selection */}
                <section className="space-y-3">
                    <h2 className="text-sm font-bold text-secondary uppercase tracking-wider flex items-center gap-2">
                        <Calendar className="size-4" />
                        Select Date
                    </h2>
                    <Observer>
                        {() => (
                            <div className="relative">
                                <DateInput
                                    value={store.apptDate}
                                    onDateChange={(date) => store.setDate(date)}
                                    min={formatInputDateString(new Date())}
                                    className="bg-surface border-none shadow-sm h-12 rounded-xl text-base font-medium focus:ring-2 focus:ring-primary/20 transition-all"
                                />
                            </div>
                        )}
                    </Observer>
                </section>

                {/* 3. Search and Doctors */}
                <section className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold text-secondary uppercase tracking-wider flex items-center gap-2">
                            <Search className="size-4" />
                            Select Doctor & Slot
                        </h2>
                    </div>

                    <div className="sticky top-[140px] z-10 bg-neutral-50/80 backdrop-blur-md py-2 -mx-1 px-1">
                        <Observer>
                            {() => (
                                <SearchInput
                                    value={store.searchQuery}
                                    onTextChanged={(q) => store.changeSearchQuery(q)}
                                    placeholder="Search by doctor name or specialty..."
                                    className="bg-surface border-none shadow-sm h-12 rounded-xl"
                                />
                            )}
                        </Observer>
                    </div>

                    <div className="space-y-4">
                        <Observer>
                            {() => {
                                if (store.doctorSlotsListState.isLoading) {
                                    return (
                                        <div className="space-y-4">
                                            {Array(3).fill(0).map((_, i) => <DoctorCardSkeleton key={i} />)}
                                        </div>
                                    );
                                }
                                if (store.doctorSlotsListState.isLoaded) {
                                    const items = store.doctorList;
                                    if (items.length === 0) {
                                        return (
                                            <div className="text-center py-12 bg-surface rounded-2xl border border-dashed border-neutral-300">
                                                <p className="text-secondary font-medium">No doctors available for this date.</p>
                                                <p className="text-xs text-tertiary mt-1">Try selecting a different date or search query.</p>
                                            </div>
                                        );
                                    }
                                    return (
                                        <div className="space-y-4">
                                            {items.map((doctor) => (
                                                <DoctorCard
                                                    key={doctor.doctor.doctorId}
                                                    item={doctor}
                                                    store={store}
                                                />
                                            ))}
                                        </div>
                                    );
                                }
                                return null;
                            }}
                        </Observer>
                    </div>

                </section>
            </div>

            {/* Sticky Footer */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-surface/80 backdrop-blur-xl border-t border-default z-20">
                <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                        <Observer>
                            {() => {
                                const selected = store.selectedSlot;
                                if (!selected) return <p className="text-xs text-tertiary font-medium">Please select a doctor and slot</p>;
                                return (
                                    <div>
                                        <p className="text-[10px] text-primary font-bold uppercase tracking-wider">Your Selection</p>
                                        <p className="text-sm font-bold text-strong truncate">
                                            {formatFullName(selected.doctor.firstName, selected.doctor.lastName)}
                                        </p>
                                        <p className="text-xs text-secondary font-medium">
                                            {formatSlotTimeFromSlotInfo(selected.slot)}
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
                                className="px-8 rounded-xl font-bold shadow-lg shadow-primary/20"
                                disabled={!store.canGoToConsulationDetails}
                                onClick={() => store.gotoConsultationDetails()}
                            >
                                Continue
                            </Button>
                        )}
                    </Observer>
                </div>
            </div>
        </SlotSelectContext.Provider>
    );
}

function DoctorCard({ item, store }: { item: DoctorSlotListItem, store: SlotSelectStore }) {
    const doctor = item.doctor;
    const slots = item.slots;
    const fullName = formatFullName(doctor.firstName, doctor.lastName);

    return (
        <div className={cn(
            "bg-surface rounded-2xl p-4 border-2 transition-all shadow-sm",
            store.isDoctorSelected(item) ? "border-primary" : "border-transparent"
        )}>
            <div className="flex gap-4">
                <Avatar
                    id={doctor.doctorId}
                    name={fullName}
                    imageUrl={doctor.profilePictureUrl && serverFileUrl(doctor.profilePictureUrl)}
                    sizeClass="size-16"
                    textSizeClass="text-lg"
                    className="rounded-xl shadow-inner"
                />
                <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-strong truncate">{fullName}</h3>
                    <p className="text-xs text-primary font-bold mb-2 uppercase tracking-tight">
                        {doctor.specialization || 'General Physician'}
                    </p>
                    <div className="flex items-center gap-1.5">
                        <Badge variant="secondary" className="bg-neutral-100 text-secondary text-[10px] py-0 px-1.5 h-5">
                            {doctor.yearsOfExperience || 0} Years Exp
                        </Badge>
                        <Badge variant="secondary" className="bg-success/10 text-success text-[10px] py-0 px-1.5 h-5">
                            High Rating
                        </Badge>
                    </div>
                </div>
            </div>

            <div className="mt-4 pt-4 border-t border-neutral-100">
                <p className="text-[10px] font-bold text-tertiary uppercase tracking-wider mb-2">Available Slots</p>
                <div className="grid grid-cols-4 gap-2">
                    {slots.map((slot: any, idx: number) => {
                        const isSelected = store.isSlotSelected(item, slot);
                        return (
                            <button
                                key={slot.slotId || idx}
                                onClick={() => store.selectSlot(item, slot)}
                                className={cn(
                                    "px-2 py-2 rounded-lg text-xs font-bold transition-all border-2",
                                    isSelected
                                        ? "bg-primary border-primary text-on-primary shadow-md shadow-primary/20"
                                        : "bg-surface border-neutral-100 text-secondary hover:border-primary/30"
                                )}
                            >
                                {formatSlotTimeFromSlotInfo(slot)}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

function DoctorCardSkeleton() {
    return (
        <div className="bg-surface rounded-2xl p-4 border-2 border-transparent shadow-sm space-y-4">
            <div className="flex gap-4">
                <Skeleton className="size-16 rounded-xl" />
                <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <div className="flex gap-2">
                        <Skeleton className="h-5 w-16" />
                        <Skeleton className="h-5 w-20" />
                    </div>
                </div>
            </div>
            <div className="grid grid-cols-4 gap-2 pt-4 border-t border-neutral-100">
                {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-8 rounded-lg" />)}
            </div>
        </div>
    );
}

function getApptTypeIcon(name: string) {
    const n = name?.toUpperCase() || '';
    if (n.includes('VIDEO') || n.includes('ONLINE')) return <Video className="size-6" />;
    if (n.includes('CLINIC') || n.includes('IN-PERSON') || n.includes('CONSULTATION')) return <MapPin className="size-6" />;
    if (n.includes('LAB') || n.includes('TEST')) return <FlaskConical className="size-6" />;
    return <Clock className="size-6" />;
}

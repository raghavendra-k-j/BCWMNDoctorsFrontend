import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminSubAppBar, AdminSubAppBarActions, AdminSubAppBarTitle } from "@/features/shared/components/admin-containers/admin-subappbar";
import { UnderDevelopmentBanner } from '@/features/shared/components/banners/under-development-panel';
import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
import { Button } from "@/ui/components/button";
import { DateInput } from "@/ui/components/date-input";
import { Calendar, Clock, Users } from 'lucide-react';
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useStaffDetailsStore } from "../details/context";
import { StaffCalendarContext, StaffCalendarStore, useStaffCalendarStore } from "./store";

export default function StaffCalendarView() {
    const detailsStore = useStaffDetailsStore();
    const storeRef = useRef<StaffCalendarStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new StaffCalendarStore({ staffId: detailsStore.staffId });
    }

    return (
        <StaffCalendarContext.Provider value={storeRef.current}>
            <PageInner />
        </StaffCalendarContext.Provider>
    );
}

function PageInner() {
    const store = useStaffCalendarStore();
    const detailsStore = useStaffDetailsStore();
    const [generateDate, setGenerateDate] = useState<Date | null>(null);
    const [listStartDate, setListStartDate] = useState<Date | null>(null);
    const [listEndDate, setListEndDate] = useState<Date | null>(null);

    useEffect(() => {
        // Load today's slots by default
        store.listSlots();
    }, []);

    return (
        <div>
            <AdminSubAppBar>
                <AdminSubAppBarTitle>Calendar</AdminSubAppBarTitle>
                <AdminSubAppBarActions>
                    <DateInput value={generateDate} onDateChange={setGenerateDate} placeholder="Select date" />
                    <Button
                        variant="default"
                        onClick={async () => {
                            if (!generateDate) {
                                toast.error('Please pick a date first');
                                return;
                            }
                            await store.generateSlots(generateDate);
                        }}
                        loading={store.isLoading}
                    >
                        Generate Slots
                    </Button>
                    <div className="flex items-center gap-2">
                        <DateInput value={listStartDate} onDateChange={setListStartDate} placeholder="Start date" />
                        <DateInput value={listEndDate} onDateChange={setListEndDate} placeholder="End date" />
                        <Button
                            variant="outline"
                            onClick={async () => {
                                await store.listSlots(listStartDate || undefined, listEndDate || undefined);
                            }}
                            loading={store.isListing}
                        >
                            List
                        </Button>
                        <Button
                            variant="ghost"
                            onClick={async () => { await store.listSlots(listStartDate || undefined, listEndDate || undefined); }}
                        >
                            Refresh
                        </Button>
                    </div>
                </AdminSubAppBarActions>
            </AdminSubAppBar>

            <UnderDevelopmentBanner />
            <AdminScrollableContainer>
                <Observer>
                    {() => (
                        <div className="p-4">
                            <div className="mb-4 flex items-center justify-between gap-4">
                                <div className="flex items-center gap-3">
                                    <div className="text-sm font-semibold">Slots</div>
                                    <div className="text-xs text-secondary">{store.slotsList?.length ?? 0} total</div>
                                    <div className="text-xs text-secondary">&nbsp;•&nbsp;{store.slotsList?.filter(s => s.status === 'available').length ?? 0} free</div>
                                    <div className="text-xs text-secondary">&nbsp;•&nbsp;{store.slotsList?.filter(s => s.status === 'occupied').length ?? 0} occupied</div>
                                </div>
                                <div className="text-sm text-secondary">Showing: {listStartDate ? formatDate(listStartDate) : '—'} to {listEndDate ? formatDate(listEndDate) : '—'}</div>
                            </div>
                            <div className="flex items-center gap-3 mb-3">
                                <div className="inline-flex items-center gap-2 px-2 py-1 rounded border border-default bg-success-50 text-success-700 text-xs">●<span className="ml-1">Available</span></div>
                                <div className="inline-flex items-center gap-2 px-2 py-1 rounded border border-default bg-blue-50 text-blue-700 text-xs">●<span className="ml-1">Occupied</span></div>
                                <div className="inline-flex items-center gap-2 px-2 py-1 rounded border border-default bg-neutral-50 text-neutral-700 text-xs">●<span className="ml-1">Break</span></div>
                            </div>

                            <DetailPanelCard>
                                <DetailPanelHeader>
                                    <DetailPanelTitle>Slots</DetailPanelTitle>
                                </DetailPanelHeader>
                                <DetailPanelContent className="p-4">
                                    {store.isListing && <div className="text-sm text-secondary">Listing slots...</div>}
                                    <SlotGrid />
                                </DetailPanelContent>
                            </DetailPanelCard>
                        </div>
                    )}
                </Observer>
            </AdminScrollableContainer>
        </div>
    );
}

function SlotGrid() {
    const store = useStaffCalendarStore();
    const slots = store.slotsList || [];
    const sortedSlots = [...slots].sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());

    const getSlotStatusClasses = (status: string) => {
        switch (status) {
            case 'occupied': return 'bg-blue-50 text-blue-700 border-blue-200';
            case 'available': return 'bg-success-50 text-success-700 border-success-200';
            case 'break': return 'bg-neutral-50 text-neutral-700 border-neutral-200';
            default: return 'bg-neutral-50 text-neutral-700 border-neutral-200';
        }
    };
    const getSlotStatusIcon = (status: string) => {
        switch (status) {
            case 'occupied': return <Users className="w-4 h-4" />;
            case 'available': return <Calendar className="w-4 h-4" />;
            case 'break': return <Clock className="w-4 h-4" />;
            default: return <Clock className="w-4 h-4" />;
        }
    };

    if (!slots || slots.length === 0) {
        return (<div className="text-sm text-secondary">No slots available</div>);
    }

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {sortedSlots.map((slot, idx) => (
                <div key={idx} className={`p-3 rounded-lg border ${getSlotStatusClasses(slot.status)} flex flex-col gap-1 hover:shadow-md transition-shadow cursor-default`}>
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="p-1 rounded bg-white/60">{getSlotStatusIcon(slot.status)}</div>
                            <div className="font-semibold text-sm">{formatTime(slot.startsAt)}</div>
                        </div>
                        <div className="text-xs font-medium inline-block px-2 py-0.5 rounded-full bg-white/60 uppercase">{slot.status}</div>
                    </div>
                    <div className="text-xs text-secondary">{formatTime(slot.endsAt)}</div>
                </div>
            ))}
        </div>
    );
}
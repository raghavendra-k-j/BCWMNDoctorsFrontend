import { formatDate, formatTime } from "@/core/utils/date-fmt";
import type { DoctorTimeslot } from "@/domain/appt/models/doctor-timeslot";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminSubAppBar, AdminSubAppBarActions, AdminSubAppBarTitle } from "@/features/shared/components/admin-containers/admin-subappbar";
import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { DateTimeInput } from "@/ui/components/date-time-input/date-time-input";
import { Calendar, Clock, RefreshCw, Plus, User } from 'lucide-react';
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useStaffDetailsStore } from "../details/context";
import { StaffCalendarContext, StaffCalendarStore, useStaffCalendarStore } from "./store";

// ────────────────────────────────────────────────────────────────────────────
// Main View
// ────────────────────────────────────────────────────────────────────────────

export default function StaffCalendarView() {
    const detailsStore = useStaffDetailsStore();
    const storeRef = useRef<StaffCalendarStore | null>(null);
    
    if (!storeRef.current) {
        const doctorId = parseInt(detailsStore.staffId, 10);
        storeRef.current = new StaffCalendarStore({ doctorId });
    }

    return (
        <StaffCalendarContext.Provider value={storeRef.current}>
            <PageContent />
        </StaffCalendarContext.Provider>
    );
}

// ────────────────────────────────────────────────────────────────────────────
// Page Content
// ────────────────────────────────────────────────────────────────────────────

function PageContent() {
    const store = useStaffCalendarStore();

    useEffect(() => {
        store.loadTimeslots();
    }, []);

    return (
        <div className="flex flex-col h-full">
            <AdminSubAppBar>
                <AdminSubAppBarTitle>Timeslot Management (Internal)</AdminSubAppBarTitle>
                <AdminSubAppBarActions>
                    <Observer>
                        {() => (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => store.loadTimeslots()}
                                loading={store.isLoadingTimeslots}
                            >
                                <RefreshCw className="w-4 h-4 mr-2" />
                                Refresh
                            </Button>
                        )}
                    </Observer>
                </AdminSubAppBarActions>
            </AdminSubAppBar>

            <AdminScrollableContainer>
                <div className="p-6 space-y-6">
                    {/* Create Timeslot Section */}
                    <CreateTimeslotCard />

                    {/* Timeslot List Section */}
                    <TimeslotListCard />
                </div>
            </AdminScrollableContainer>
        </div>
    );
}

// ────────────────────────────────────────────────────────────────────────────
// Create Timeslot Card
// ────────────────────────────────────────────────────────────────────────────

function CreateTimeslotCard() {
    const store = useStaffCalendarStore();
    const [startsAt, setStartsAt] = useState<Date | null>(null);
    const [endsAt, setEndsAt] = useState<Date | null>(null);

    const handleCreate = async () => {
        if (!startsAt || !endsAt) {
            toast.error("Please select both start and end times");
            return;
        }

        if (endsAt <= startsAt) {
            toast.error("End time must be after start time");
            return;
        }

        // Format to ISO 8601 without timezone (local datetime)
        const formatToLocalISO = (date: Date) => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            const hours = String(date.getHours()).padStart(2, '0');
            const minutes = String(date.getMinutes()).padStart(2, '0');
            const seconds = String(date.getSeconds()).padStart(2, '0');
            return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
        };

        const success = await store.createTimeslot(
            formatToLocalISO(startsAt),
            formatToLocalISO(endsAt)
        );

        if (success) {
            setStartsAt(null);
            setEndsAt(null);
        }
    };

    return (
        <DetailPanelCard>
            <DetailPanelHeader>
                <DetailPanelTitle>
                    <Plus className="w-5 h-5 mr-2 inline" />
                    Create New Timeslot
                </DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent className="p-4">
                <div className="flex flex-col gap-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-secondary">Start Time</label>
                            <DateTimeInput
                                value={startsAt}
                                onDateChange={setStartsAt}
                                placeholder="Select start time"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-secondary">End Time</label>
                            <DateTimeInput
                                value={endsAt}
                                onDateChange={setEndsAt}
                                placeholder="Select end time"
                            />
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <Observer>
                            {() => (
                                <Button
                                    variant="default"
                                    onClick={handleCreate}
                                    loading={store.isCreatingTimeslot}
                                    disabled={!startsAt || !endsAt}
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Create Timeslot
                                </Button>
                            )}
                        </Observer>
                    </div>
                </div>
            </DetailPanelContent>
        </DetailPanelCard>
    );
}

// ────────────────────────────────────────────────────────────────────────────
// Timeslot List Card
// ────────────────────────────────────────────────────────────────────────────

function TimeslotListCard() {
    const store = useStaffCalendarStore();

    return (
        <DetailPanelCard>
            <DetailPanelHeader>
                <DetailPanelTitle>
                    <Calendar className="w-5 h-5 mr-2 inline" />
                    Timeslots
                </DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent className="p-4">
                <Observer>
                    {() => {
                        if (store.isLoadingTimeslots) {
                            return (
                                <div className="flex items-center justify-center py-8 text-secondary">
                                    <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                                    Loading timeslots...
                                </div>
                            );
                        }

                        if (store.timeslots.length === 0) {
                            return (
                                <div className="flex flex-col items-center justify-center py-8 text-secondary">
                                    <Calendar className="w-12 h-12 mb-2 opacity-50" />
                                    <p>No timeslots found</p>
                                    <p className="text-xs">Create a new timeslot using the form above</p>
                                </div>
                            );
                        }

                        return (
                            <div className="space-y-4">
                                {/* Stats */}
                                <div className="flex items-center gap-4 text-sm text-secondary mb-4">
                                    <span><strong>{store.timeslots.length}</strong> total slots</span>
                                    <span>•</span>
                                    <span><strong>{store.timeslots.filter(s => s.status === 'Available').length}</strong> available</span>
                                    <span>•</span>
                                    <span><strong>{store.timeslots.filter(s => s.isBooked).length}</strong> booked</span>
                                </div>

                                {/* Timeslot Grid */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                                    {store.timeslots.map((slot) => (
                                        <TimeslotCard key={slot.slotId} slot={slot} />
                                    ))}
                                </div>
                            </div>
                        );
                    }}
                </Observer>
            </DetailPanelContent>
        </DetailPanelCard>
    );
}

// ────────────────────────────────────────────────────────────────────────────
// Timeslot Card
// ────────────────────────────────────────────────────────────────────────────

function TimeslotCard({ slot }: { slot: DoctorTimeslot }) {
    const getStatusVariant = (status: string, isBooked: boolean): "default" | "secondary" | "destructive" | "outline" => {
        if (isBooked) return "destructive";
        if (status === "Available") return "default";
        if (status === "Cancelled") return "secondary";
        return "outline";
    };

    return (
        <div className="border border-default rounded-lg p-4 hover:shadow-md transition-shadow bg-card">
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
                <Badge variant={getStatusVariant(slot.status, slot.isBooked)}>
                    {slot.isBooked ? "Booked" : slot.status}
                </Badge>
                <span className="text-xs text-muted font-mono">ID: {slot.slotId}</span>
            </div>

            {/* Date */}
            <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4 text-secondary" />
                <span className="text-sm font-medium">{slot.slotDate}</span>
            </div>

            {/* Time Range */}
            <div className="flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-secondary" />
                <span className="text-sm">
                    {formatTime(new Date(slot.slotStart))} - {formatTime(new Date(slot.slotEnd))}
                </span>
            </div>

            {/* Booked By (if applicable) */}
            {slot.bookedBy && (
                <div className="flex items-center gap-2 pt-2 border-t border-default">
                    <User className="w-4 h-4 text-secondary" />
                    <span className="text-xs text-secondary">Booked by: {slot.bookedBy}</span>
                </div>
            )}

            {/* Metadata */}
            <div className="text-xs text-muted mt-2 pt-2 border-t border-default">
                Created: {formatDate(new Date(slot.createdAt))}
            </div>
        </div>
    );
}
import { EasyAdminAppBarTitle } from "@/features/admin-shell/components/easy-admin-appbar";
import { EasyAppbarPageLayout } from "@/features/admin-shell/components/easy-appbar-page-layout";
import { ScheduleView } from "@/features/appointments/availability-schedule";
import { 
    DefaultLoadingRenderer, 
    DefaultErrorRenderer, 
    DefaultEmptyRenderer 
} from "@/features/appointments/availability-schedule";
import { useRef } from "react";
import { useNavigate } from "react-router";
import { AvailabilityCalendarContext, useAvailabilityCalendarPageStore } from "./context";
import { AvailabilityCalendarStore } from "./store";

function PageInner() {
    const store = useAvailabilityCalendarPageStore();
    const navigate = useNavigate();

    const handleSlotClick = ({ slot, practitioner }: any) => {
        console.log("Slot clicked:", { slot, practitioner });
        
        // Navigate to new appointment screen with query params
        const params = new URLSearchParams({
            practitionerId: practitioner.id.toString(),
            practitionerName: practitioner.name,
            startTime: slot.startMinutes.toString(),
            endTime: slot.endMinutes.toString(),
            date: store.selectedDate.toISOString(),
        });
        
        navigate(`/admin/new-appointment?${params.toString()}`);
    };

    return (
        <EasyAppbarPageLayout
            appBar={{
                startContent: <EasyAdminAppBarTitle>Practitioners Availability Schedule</EasyAdminAppBarTitle>
            }}
        >
            <ScheduleView
                dataState={() => store.dataState}
                loadingRenderer={() => <DefaultLoadingRenderer />}
                errorRenderer={(error) => <DefaultErrorRenderer error={error} />}
                emptyRenderer={() => <DefaultEmptyRenderer />}
                onSlotClicked={handleSlotClick}
            />
        </EasyAppbarPageLayout>
    );
}

export default function AvailabilityCalendarPage() {
    const storeRef = useRef<AvailabilityCalendarStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AvailabilityCalendarStore();
    }
    return (
        <AvailabilityCalendarContext.Provider value={storeRef.current}>
            <PageInner />
        </AvailabilityCalendarContext.Provider>
    );
}
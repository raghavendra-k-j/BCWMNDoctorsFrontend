import { useRef } from "react";
import { StaffCalendarContext, StaffCalendarStore } from "./store";
import { Center } from "@/ui/components/center";

export default function StaffCalendarView() {
    const storeRef = useRef<StaffCalendarStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new StaffCalendarStore();
    }
    const store = storeRef.current;

    return (
        <StaffCalendarContext.Provider value={storeRef.current}>
            <PageInner />
        </StaffCalendarContext.Provider>
    );
}

function PageInner() {
    return (
        <Center>
            <div>
                Staff Calendar Content
            </div>
        </Center>
    );
}
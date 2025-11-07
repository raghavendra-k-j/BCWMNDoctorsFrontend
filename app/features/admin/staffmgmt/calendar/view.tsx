import { useRef } from "react";
import { StaffCalendarContext } from "./context";
import { StaffCalendarStore } from "./store";

export default function StaffCalendarView() {
    const storeRef = useRef<StaffCalendarStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new StaffCalendarStore();
    }

    return (
        <StaffCalendarContext.Provider value={storeRef.current}>
            <PageInner />
        </StaffCalendarContext.Provider>
    );
}

function PageInner() {
    return (
        <div>
            Staff Calendar Content
        </div>
    );
}
import { useRef } from "react";
import { UserAvailabilityContext } from "./context";
import { UserAvailabilityStore } from "./store";
import { AvailabilityContent } from "../components/availability-tab";

export default function UserAvailabilityPage() {
    const storeRef = useRef<UserAvailabilityStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new UserAvailabilityStore();
    }

    return (
        <UserAvailabilityContext.Provider value={storeRef.current}>
            <PageInner />
        </UserAvailabilityContext.Provider>
    );
}

function PageInner() {
    return (
        <div>
            <AvailabilityContent />
        </div>
    );
}
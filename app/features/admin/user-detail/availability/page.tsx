import { useRef } from "react";
import { UserAvailabilityContext } from "./context";
import { UserAvailabilityStore } from "./store";
import { AvailabilityContent } from "./availability-content";
import { useAdminUserDetailStore } from "../context";

export default function UserAvailabilityPage() {
    const parentStore = useAdminUserDetailStore();
    const storeRef = useRef<UserAvailabilityStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new UserAvailabilityStore({ parentStore });
    }

    return (
        <UserAvailabilityContext.Provider value={storeRef.current}>
            <PageInner />
        </UserAvailabilityContext.Provider>
    );
}

function PageInner() {
    return (
        <div className="overflow-y-auto">
            <AvailabilityContent />
        </div>
    );
}
import React, { useEffect } from "react";
import { useParams } from "react-router";
import { AvailabilityMgmtContext } from "./context";
import { AvailabilityMgmtStore } from "./store";
import { AvailabilityMgmtView } from "./view";

export default function AvailabilityMgmtPage() {
    const { userId } = useParams<{ userId: string }>();
    const storeRef = React.useRef<AvailabilityMgmtStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new AvailabilityMgmtStore();
    }

    const store = storeRef.current;

    // Load availability for the specified user
    useEffect(() => {
        if (userId) {
            const practitionerId = parseInt(userId);
            if (!isNaN(practitionerId)) {
                store.loadAvailability(practitionerId, new Date());
            }
        }
    }, [userId, store]);

    return (
        <AvailabilityMgmtContext.Provider value={store}>
            <div className="container mx-auto px-4 py-8">
                <AvailabilityMgmtView />
            </div>
        </AvailabilityMgmtContext.Provider>
    );
}
import React, { useEffect } from "react";
import { MyAvailabilityContext } from "./context";
import { MyAvailabilityStore } from "./store";
import { AvailabilityMgmtContext } from "../availability-mgmt/context";
import { AvailabilityMgmtStore } from "../availability-mgmt/store";
import { AvailabilityMgmtView } from "../availability-mgmt/view";

export default function MyAvailabilityPage() {
    const myAvailabilityStoreRef = React.useRef<MyAvailabilityStore | null>(null);
    const availabilityMgmtStoreRef = React.useRef<AvailabilityMgmtStore | null>(null);

    // Initialize stores
    if (!myAvailabilityStoreRef.current) {
        myAvailabilityStoreRef.current = new MyAvailabilityStore();
    }

    if (!availabilityMgmtStoreRef.current) {
        availabilityMgmtStoreRef.current = new AvailabilityMgmtStore();
    }

    const myAvailabilityStore = myAvailabilityStoreRef.current;
    const availabilityMgmtStore = availabilityMgmtStoreRef.current;

    // Initialize current user data (would come from auth/session in real app)
    useEffect(() => {
        if (!myAvailabilityStore.isInitialized) {
            // TODO: Get current user from session/auth
            myAvailabilityStore.initializeForCurrentUser(
                1, // TODO: Get from auth
                "Dr. John Doe", // TODO: Get from auth
                "General Medicine" // TODO: Get from auth
            );
        }
    }, [myAvailabilityStore]);

    // Load availability when user is initialized
    useEffect(() => {
        if (myAvailabilityStore.isInitialized && myAvailabilityStore.currentUserId) {
            availabilityMgmtStore.loadAvailability(
                myAvailabilityStore.currentUserId,
                new Date()
            );
        }
    }, [myAvailabilityStore.isInitialized, myAvailabilityStore.currentUserId, availabilityMgmtStore]);

    return (
        <MyAvailabilityContext.Provider value={myAvailabilityStore}>
            <AvailabilityMgmtContext.Provider value={availabilityMgmtStore}>
                <div className="container mx-auto px-4 py-8">
                    <AvailabilityMgmtView />
                </div>
            </AvailabilityMgmtContext.Provider>
        </MyAvailabilityContext.Provider>
    );
}
"use client"

import { Observer } from "mobx-react-lite";
import { createContext, useContext, useMemo, useEffect, type ReactNode } from "react";
import { ActiveApptConfirmationModal } from "./active-appt-confirmation-modal";
import { ActiveAppointmentStore, type ActiveAppointmentResult } from "./active-appointment-store";
import { useActiveMeetingStore } from "./context";

/**
 * Context for the active appointment wrapper
 */
const ActiveAppointmentWrapperContext = createContext<ActiveAppointmentStore | null>(null);

export function useActiveAppointmentStore() {
    const store = useContext(ActiveAppointmentWrapperContext);
    if (!store) {
        throw new Error("useActiveAppointmentStore must be used within ActiveAppointmentWrapper");
    }
    return store;
}

interface ActiveAppointmentWrapperProps {
    /**
     * The current patient ID for the form being opened
     */
    patientId: string;
    /**
     * Children to render after decision is made
     */
    children: (result: ActiveAppointmentResult) => ReactNode;
}

/**
 * Wrapper component that handles active appointment confirmation flow
 *
 * Flow:
 * 1. Checks if there's an active meeting
 * 2. If yes, shows confirmation/warning modal based on patient ID match
 * 3. On user decision, renders children with the result
 * 4. If no active meeting, directly renders with independent status
 */
export function ActiveAppointmentWrapper({ patientId, children }: ActiveAppointmentWrapperProps) {
    const activeMeetingStore = useActiveMeetingStore();

    // Create store instance
    const store = useMemo(() => new ActiveAppointmentStore(activeMeetingStore), [activeMeetingStore]);

    // Initialize check when patientId changes
    useEffect(() => {
        store.initializeCheck(patientId);
    }, [store, patientId]);

    const activeMeeting = activeMeetingStore.optActiveMeeting;

    return (
        <ActiveAppointmentWrapperContext.Provider value={store}>
            <Observer>
                {() => {
                    // Show modal if needed
                    if (store.showModal) {
                        return (
                            <ActiveApptConfirmationModal
                                open={store.showModal}
                                onOpenChange={(open) => {
                                    if (!open) store.decline();
                                }}
                                onConfirm={() => store.confirm()}
                                mode={store.modalMode}
                                apptId={activeMeeting?.apptId}
                                activePatientId={activeMeeting?.patientId}
                                currentPatientId={patientId}
                            />
                        );
                    }

                    // Decision made - render children with result
                    if (store.result) {
                        return <>{children(store.result)}</>;
                    }

                    // Initial loading state (should be quick)
                    return null;
                }}
            </Observer>
        </ActiveAppointmentWrapperContext.Provider>
    );
}

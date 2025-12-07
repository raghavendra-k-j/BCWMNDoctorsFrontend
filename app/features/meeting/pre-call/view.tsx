/**
 * Pre-Call View - Main entry point for pre-call experience
 * 
 * Two-phase flow:
 * 1. Appointment Details - Shows meeting info with Join button
 * 2. Device Setup - Camera preview + device tests
 * 
 * Lifecycle:
 * - Store created once in ref (persists across React Strict Mode remounts)
 * - mount() starts countdown timer when component mounts
 * - unmount() cleans up timers and audio when component unmounts
 */

import { globalNamespace } from "@/i18n/namespaces";
import { ArrowLeft } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { MeetingButton } from "../components/button";
import { MeetingAppBarLogo, MeetingBaseAppBar, MeetingPageRoot } from "../components/page-components";
import { useMeetingStore } from "../context";
import { useMeetingZone } from "../zone-store";
import { AppointmentDetailsPhase } from "./appointment-phase";
import { DeviceSetupPhase } from "./device-phase";
import { PreCallPhase } from "./models";
import { PreCallContext, PreCallStore } from "./store";

export function PreCallView() {
    const meetingZone = useMeetingZone();
    const meetingStore = useMeetingStore();
    const preCallStoreRef = useRef<PreCallStore | null>(null);
    const depsRef = useRef({ meetingStore, meetingZone });

    // Detect dependency changes and dispose old store
    const hasDepsChanged =
        depsRef.current.meetingStore !== meetingStore ||
        depsRef.current.meetingZone !== meetingZone;

    // Unmount old store
    if (hasDepsChanged && preCallStoreRef.current) {
        preCallStoreRef.current.unmount();
        preCallStoreRef.current = null;
        depsRef.current = { meetingStore, meetingZone };
    }

    // Create store once - persists across strict mode remounts
    if (!preCallStoreRef.current) {
        preCallStoreRef.current = new PreCallStore({
            meetingStore,
            meetingZone,
        });
    }
    const preCallStore = preCallStoreRef.current;
    const t = preCallStore.t;

    // Handle mount/unmount lifecycle
    useEffect(() => {
        preCallStore.mount();
        return () => {
            preCallStore.unmount();
        };
    }, [preCallStore]);

    return (
        <PreCallContext.Provider value={preCallStore}>
            <MeetingPageRoot>

                {/* AppBar */}
                <MeetingBaseAppBar
                    leading={
                        <Observer>
                            {() => (
                                preCallStore.currentPhase === PreCallPhase.DEVICE_SETUP ? (
                                    <MeetingButton
                                        variant={"ghost"}
                                        onClick={() => preCallStore.goToAppointmentDetails()}>
                                        <ArrowLeft className="size-5" />
                                        {t("btn_back", { ns: globalNamespace })}
                                    </MeetingButton>
                                ) : (
                                    <MeetingAppBarLogo />
                                )
                            )}
                        </Observer>
                    }
                />

                {/* Main Content */}
                <Observer>
                    {() => {
                        switch (preCallStore.currentPhase) {
                            case PreCallPhase.APPOINTMENT_DETAILS:
                                return <AppointmentDetailsPhase />;
                            case PreCallPhase.DEVICE_SETUP:
                                return <DeviceSetupPhase />;
                            default:
                                return null;
                        }
                    }}
                </Observer>
                
            </MeetingPageRoot>
        </PreCallContext.Provider>
    );
}

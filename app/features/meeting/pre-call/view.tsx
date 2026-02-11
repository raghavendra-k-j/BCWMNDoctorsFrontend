import { baseNamespace } from "@/i18n/namespaces";
import { ArrowLeft } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { MeetingButton } from "../components/button";
import { MeetingAppBarLogo, MeetingBaseAppBar, MeetingPageRoot } from "../components/page-components";
import { useMeetingStore } from "../context";
import { useMeetingZone } from "../zone-store";
import { AppointmentDetailsPhase } from "./appointment-phase";
import { DeviceSetupPhase } from "./device-setup-phase";
import { PreCallPhase } from "./models";
import { PreCallContext, PreCallStore } from "./store";

/**
 * PreCallView is the main entry point for the pre-call experience.
 * It manages the initialization of the PreCallStore and handles the navigation
 * between the appointment details phase and the device setup phase.
 */
export function PreCallView() {
    const meetingZone = useMeetingZone();
    const meetingStore = useMeetingStore();
    
    const preCallStore = useMemo(() => new PreCallStore({
        meetingStore,
        meetingZone,
    }), [meetingStore, meetingZone]);
    const t = preCallStore.t;

    useEffect(() => {
        preCallStore.mount();
        return () => {
            preCallStore.unmount();
        };
    }, [preCallStore]);

    return (
        <PreCallContext.Provider value={preCallStore}>
            <MeetingPageRoot>

                <MeetingBaseAppBar
                    leading={
                        <Observer>
                            {() => (
                                <div className="flex items-center gap-2">
                                    {/* Show Back button only in Device Setup phase */}
                                    {preCallStore.currentPhase === PreCallPhase.DEVICE_SETUP && (
                                        <MeetingButton
                                            variant={"ghost"}
                                            onClick={() => preCallStore.goToAppointmentDetails()}>
                                            <ArrowLeft className="size-5" />
                                            {t("actions.back", { ns: baseNamespace })}
                                        </MeetingButton>
                                    )}
                                    <MeetingAppBarLogo />
                                </div>
                            )}
                        </Observer>
                    }
                />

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

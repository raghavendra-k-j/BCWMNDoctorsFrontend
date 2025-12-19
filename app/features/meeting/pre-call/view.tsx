import { baseNamespace } from "@/i18n/namespaces";
import { ArrowLeft } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { MeetingButton } from "../components/button";
import { MeetingAppBarLogo, MeetingBaseAppBar, MeetingPageRoot } from "../components/page-components";
import { useMeetingStore } from "../context";
import { useMeetingZone } from "../zone-store";
import { AppointmentDetailsPhase } from "./appointment-phase";
import { DeviceSetupPhase } from "./device-setup-phase";
import { PreCallPhase } from "./models";
import { PreCallContext, PreCallStore } from "./store";

export function PreCallView() {
    const meetingZone = useMeetingZone();
    const meetingStore = useMeetingStore();
    const preCallStoreRef = useRef<PreCallStore | null>(null);
    const depsRef = useRef({ meetingStore, meetingZone });

    const hasDepsChanged =
        depsRef.current.meetingStore !== meetingStore ||
        depsRef.current.meetingZone !== meetingZone;

    if (hasDepsChanged && preCallStoreRef.current) {
        preCallStoreRef.current.unmount();
        preCallStoreRef.current = null;
        depsRef.current = { meetingStore, meetingZone };
    }

    if (!preCallStoreRef.current) {
        preCallStoreRef.current = new PreCallStore({
            meetingStore,
            meetingZone,
        });
    }
    const preCallStore = preCallStoreRef.current;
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

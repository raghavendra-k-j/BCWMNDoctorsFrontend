import { meetingNamespace } from "@/i18n/namespaces";
import { DataStatus } from "@/ui/utils/data-state";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { MeetingPageLoader, MeetingPageRetryableError } from "./components/page-components";
import { CameraAndMicPermissionModal, SingleMediaPermissionDeniedModal } from "./components/permission-modals";
import { useMeetingStore } from "./context";
import { ActivePermissionModal } from "./models";
import { MeetingZoneContext, MeetingZoneStore, useMeetingZone } from "./zone-store";


/**
 * Initializes the meeting zone store and provides it to child components via context.
 * Manages the loading and error states during the zone initialization process.
 */
export function MeetingZone({ children }: { children: React.ReactNode }) {
    const meetingStore = useMeetingStore();
    const zoneRef = useRef<MeetingZoneStore | null>(null);
    if (!zoneRef.current) {
        zoneRef.current = new MeetingZoneStore({ meetingStore });
    }
    const zone = zoneRef.current;
    const { t } = zone;

    useEffect(() => {
        zone.mount();
        return () => {
            zone.unmount();
        };
    }, [zone]);

    return (
        <MeetingZoneContext.Provider value={zone}>
            <PermissionModalsContainer />

            <Observer>
                {() => {
                    const state = zone.initState.state;
                    switch (state) {
                        case DataStatus.INIT:
                        case DataStatus.LOADING:
                            return <MeetingPageLoader
                                message={t('meetingDetails.loader', { ns: meetingNamespace })}
                            />;
                        case DataStatus.ERROR:
                            return <MeetingPageRetryableError
                                appError={zone.initState.error!}
                                onRetry={() => zone.initialize()}
                            />;
                        case DataStatus.LOADED:
                            return <>{children}</>;
                        default:
                            return null;
                    }
                }}
            </Observer>
        </MeetingZoneContext.Provider>
    );
}

/**
 * Monitors the zone store for active permission requests and renders the corresponding modal.
 * Handles specific cases like microphone denied, camera denied, or both.
 */
function PermissionModalsContainer() {
    const zone = useMeetingZone();
    return (
        <Observer>
            {() => {
                const modal = zone.activePermissionModal;
                if (modal === null) return null;
                const onClose = () => zone.setShowPermissionModel(null);
                switch (modal) {
                    case ActivePermissionModal.MICROPHONE_DENIED: {
                        return (
                            <SingleMediaPermissionDeniedModal
                                type="microphone"
                                onClose={onClose}
                                buttonAction={() => zone.redirectToBrowserSettingsHelp()}
                            />
                        );
                    }
                    case ActivePermissionModal.CAMERA_DENIED: {
                        return (
                            <SingleMediaPermissionDeniedModal
                                type="camera"
                                onClose={onClose}
                                buttonAction={() => zone.redirectToBrowserSettingsHelp()}
                            />
                        );
                    }
                    case ActivePermissionModal.CAMERA_MICROPHONE: {
                        return (
                            <CameraAndMicPermissionModal
                                onClose={onClose}
                                onClickAllow={() => zone.requestCameraAndMicPermission()}
                                isPermanentlyDenied={zone.isCameraAndMicrophonePermissionDenied}
                                onClickOpenBrowserSettings={() => zone.redirectToBrowserSettingsHelp()}
                            />
                        );
                    }
                    default:
                        return null;
                }
            }}
        </Observer>
    );
}

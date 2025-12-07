import { globalNamespace, meetingNamespace } from "@/i18n/namespaces";
import { DataStatus } from "@/ui/utils/data-state";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { MeetingLoaderView, MeetingRetryableErrorView } from "./components/page-components";
import { CameraAndMicPermissionModal, SingleMediaPermissionDeniedModal } from "./components/permission-modals";
import { ActivePermissionModal } from "./models";
import { MeetingZoneContext, MeetingZoneStore, useMeetingZone } from "./zone-store";

/**
 * MeetingZone wrapper that manages camera/microphone permissions and device selection.
 * 
 * Lifecycle:
 * - Store created once in ref (persists across React Strict Mode remounts)
 * - mount() adds event listeners when component mounts
 * - unmount() removes event listeners when component unmounts
 */
export function MeetingZone({ children }: { children: React.ReactNode }) {
    const { t } = useTranslation([meetingNamespace, globalNamespace]);
    const zoneRef = useRef<MeetingZoneStore | null>(null);

    // Create store once - persists across strict mode remounts
    if (!zoneRef.current) {
        zoneRef.current = new MeetingZoneStore({ t });
    }
    const zone = zoneRef.current;

    // Handle mount/unmount lifecycle - safe for React Strict Mode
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
                            return <MeetingLoaderView
                                message={t('zone_init_loader_msg', { ns: meetingNamespace })}
                            />;
                        case DataStatus.ERROR:
                            return <MeetingRetryableErrorView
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

function PermissionModalsContainer() {
    const zone = useMeetingZone();
    return (
        <Observer>
            {() => {
                const modal = zone.activePermissionModal;
                if (modal === null) return null;
                const onClose = () => zone.closePermissionModal();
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

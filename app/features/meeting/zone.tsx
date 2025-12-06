import { globalNamespace, meetingNamespace } from "@/i18n/namespaces";
import { Spinner } from "@/ui/components/spinner";
import { DataStatus } from "@/ui/utils/data-state";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { MeetingButton } from "./components/button";
import { MeetingErrorView } from "./components/error-view";
import { MeetingCenteredFallback } from "./components/page-components";
import { CameraAndMicPermissionModal, SingleMediaPermissionDeniedModal } from "./components/permission-modals";
import { ActivePermissionModal } from "./models";
import { MeetingZoneContext, MeetingZoneStore, useMeetingZone } from "./zone-store";

export function MeetingZone({ children }: { children: React.ReactNode }) {
    const { t } = useTranslation([meetingNamespace]);
    const zoneRef = useRef<MeetingZoneStore | null>(null);
    if (!zoneRef.current) {
        zoneRef.current = new MeetingZoneStore(t);
    }
    const zone = zoneRef.current;


    useEffect(() => {
        if (zone.initState.isInit) {
            zone.initialize();
        }
    }, [zone]);

    return (<MeetingZoneContext.Provider value={zone}>

        <PermissionModalsContainer />

        <Observer>
            {() => {
                const state = zone.initState.state;
                switch (state) {
                    case DataStatus.INIT:
                    case DataStatus.LOADING:
                        return <ZoneLoaderView />;
                    case DataStatus.ERROR:
                        return <ZoneErrorView zone={zone} />;
                    case DataStatus.LOADED:
                        return (<>{children}</>);
                    default:
                        return null;
                }
            }}
        </Observer>
    </MeetingZoneContext.Provider>);
}

function ZoneLoaderView() {
    const { t } = useTranslation([meetingNamespace]);
    return (
        <MeetingCenteredFallback innerClassName="gap-2">
            <Spinner className="size-12" aria-label={t('zone_init_loader_msg', { ns: meetingNamespace })} />
            <div className="text-sm text-secondary">{t('zone_init_loader_msg', { ns: meetingNamespace })}</div>
        </MeetingCenteredFallback>
    );
}

function ZoneErrorView({ zone }: { zone: MeetingZoneStore }) {
    const { t } = useTranslation([meetingNamespace, globalNamespace]);
    const appError = zone.initState.error!;
    return (
        <MeetingCenteredFallback>
            <MeetingErrorView
                message={appError.message}
                description={appError.description}
                actions={
                    <MeetingButton onClick={() => zone.initialize()}>
                        {t('btn_retry', { ns: globalNamespace })}
                    </MeetingButton>
                }
            />
        </MeetingCenteredFallback>
    );
}


function PermissionModalsContainer() {
    const zone = useMeetingZone();
    return (<Observer>
        {() => {
            const modal = zone.activePermissionModal;
            if (modal === null) return null;
            const onClose = () => zone.closePermissionModal();
            switch (modal) {
                case ActivePermissionModal.MICROPHONE_DENIED: {
                    return <SingleMediaPermissionDeniedModal
                        type="microphone"
                        onClose={onClose}
                        buttonAction={() => zone.redirectToBrowserSettingsHelp()}
                    />;
                }
                case ActivePermissionModal.CAMERA_DENIED: {
                    return <SingleMediaPermissionDeniedModal
                        type="camera"
                        onClose={onClose}
                        buttonAction={() => zone.redirectToBrowserSettingsHelp()}
                    />;
                }
                case ActivePermissionModal.CAMERA_MICROPHONE: {
                    return <CameraAndMicPermissionModal
                        onClose={onClose}
                        onClickAllow={() => zone.requestCameraAndMicPermission()}
                        isPermanentlyDenied={zone.isCameraAndMicrophonePermissionDenied}
                        onClickOpenBrowserSettings={() => zone.redirectToBrowserSettingsHelp()}
                    />;
                }
                default:
                    return null;
            }
        }}
    </Observer>);
}
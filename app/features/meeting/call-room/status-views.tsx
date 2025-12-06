import type { AppError } from "@/core/error/app-error";
import { globalNamespace, meetingNamespace } from "@/i18n/namespaces";
import { Spinner } from "@/ui/components/spinner";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { MeetingButton } from "../components/button";
import { MeetingErrorView } from "../components/error-view";
import { MiniPlayerNotSupportedModal } from "../components/not-supported-feature-models";
import { CallRoomCenteredFallback, CallRoomScrollablePageContent } from "./page-components";
import { useCallRoomStore } from "./store";

/**
 * Container for the Mini Player Not Supported modal.
 * Observes the mini player store and shows the modal via portal if needed.
 */
export function MiniPlayerNotSupportedModalContainer() {
    const callRoomStore = useCallRoomStore();
    return (
        <Observer>
            {() => {
                const miniPlayerStore = callRoomStore.miniPlayerStore;
                if (!miniPlayerStore.isPipNotSupportedModalShown) return null;
                return (
                    <MiniPlayerNotSupportedModal
                        onClose={() => miniPlayerStore.closePipNotSupportedModal()}
                        buttonAction={() => miniPlayerStore.closePipNotSupportedModal()}
                    />
                );
            }}
        </Observer>
    );
}

/**
 * Loading state view for the call room (joining or initializing).
 */
export function CallRoomLoadingView() {
    const { t } = useTranslation([meetingNamespace]);
    return (
        <CallRoomCenteredFallback innerClassName="gap-2">
            <Spinner className="size-12" aria-label={t('joining_loader_msg', { ns: meetingNamespace })} />
            <div className="text-sm call-room-text-default">{t('joining_loader_msg', { ns: meetingNamespace })}</div>
        </CallRoomCenteredFallback>
    );
}

/**
 * Error state view for the call room.
 */
export function CallRoomErrorView({ appError, onRetry }: { appError: AppError, onRetry: () => void }) {
    const { t } = useCallRoomStore();
    return (
        <CallRoomScrollablePageContent className="flex flex-col">
            <div className="flex flex-col justify-center items-center my-auto mx-auto p-6">
                <MeetingErrorView
                    message={appError.message}
                    description={appError.description}
                    actions={
                        <MeetingButton onClick={() => onRetry()}>
                            {t('btn_retry', { ns: globalNamespace })}
                        </MeetingButton>
                    }
                />
            </div>
        </CallRoomScrollablePageContent>
    );
}

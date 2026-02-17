import type { AppError } from "@/core/error/app-error";
import { baseNamespace, meetingNamespace } from "@/i18n/namespaces";
import { Spinner } from "@/ui/components/spinner";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { MeetingButton } from "../components/button";
import { MeetingErrorView } from "../components/error-view";
import { MiniPlayerNotSupportedModal } from "../components/not-supported-feature-models";
import { MeetingCenteredFallback, MeetingScrollablePageContent } from "../components/page-components";
import { useCallRoomStore } from "./store";

/*
 * Shows a modal when PiP (mini player) is not supported, letting users dismiss it.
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

/*
 * Displays a centered loading indicator while the call is initializing or joining.
 */
export function CallRoomLoadingView() {
    const { t } = useTranslation([meetingNamespace]);
    return (
        <MeetingCenteredFallback innerClassName="gap-2">
            <Spinner className="size-12" aria-label={t("status.joining")} />
            <div className="text-sm text-(--meeting-text-default)">{t("status.joining")}</div>
        </MeetingCenteredFallback>
    );
}

/*
 * Shows an error message with a retry action when setup or joining fails.
 */
export function CallRoomErrorView({ appError, onRetry }: { appError: AppError, onRetry: () => void }) {
    const { t } = useCallRoomStore();
    return (
        <MeetingScrollablePageContent className="flex flex-col">
            <div className="flex flex-col justify-center items-center my-auto mx-auto p-6">
                <MeetingErrorView
                    message={appError.message}
                    description={appError.description}
                    actions={
                        appError.allowRetry ? (
                            <MeetingButton onClick={() => onRetry()}>
                                {t('actions.retry', { ns: baseNamespace })}
                            </MeetingButton>
                        ) : null
                    }
                />
            </div>
        </MeetingScrollablePageContent>
    );
}

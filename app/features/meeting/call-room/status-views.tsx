import type { AppError } from "@/core/error/app-error";
import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { baseNamespace, meetingNamespaceOld } from "@/i18n/namespaces";
import { Spinner } from "@/ui/components/spinner";
import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { MeetingButton } from "../components/button";
import { MeetingErrorView } from "../components/error-view";
import { MiniPlayerNotSupportedModal } from "../components/not-supported-feature-models";
import { useMeetingStore } from "../context";
import { MeetingViewMode } from "../models";
import { CallRoomCenteredFallback, CallRoomRoot, CallRoomScrollablePageContent } from "./page-components";
import { useCallRoomStore } from "./store";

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

function CallRoomSimpleAppBar() {
    const meetingStore = useMeetingStore();
    const isInAppMode = meetingStore.viewMode === MeetingViewMode.IN_APP;

    return (
        <header className={cn(
            `meeting-appbar-bg 
            flex items-center justify-between shrink-0 gap-6
            border-b border-(--meeting-appbar-border)
            px-4 @sm:px-6 py-2 h-14`,
            isInAppMode && "floating-window-drag-handle cursor-move"
        )}>
            <div className="flex items-center gap-6 shrink-0">
                <BrandLogo
                    imageClassName="h-10"
                    showImage={true}
                    hideText={true}
                    whiteLogo={false}
                />
            </div>
        </header>
    );
}

export function CallRoomLoadingView() {
    const { t } = useTranslation([meetingNamespaceOld]);
    return (
        <CallRoomRoot className="relative w-full h-full overflow-hidden">
            <div className="flex flex-col flex-1 min-h-0">
                <CallRoomSimpleAppBar />
                <CallRoomCenteredFallback innerClassName="gap-2">
                    <Spinner className="size-12" aria-label={t('joining_loader_msg', { ns: meetingNamespaceOld })} />
                    <div className="text-sm text-(--meeting-text-default)">{t('joining_loader_msg', { ns: meetingNamespaceOld })}</div>
                </CallRoomCenteredFallback>
            </div>
        </CallRoomRoot>
    );
}

export function CallRoomErrorView({ appError, onRetry }: { appError: AppError, onRetry: () => void }) {
    const { t } = useCallRoomStore();
    return (
        <CallRoomRoot className="relative w-full h-full overflow-hidden">
            <div className="flex flex-col flex-1 min-h-0">
                <CallRoomSimpleAppBar />
                <CallRoomScrollablePageContent className="flex flex-col">
                    <div className="flex flex-col justify-center items-center my-auto mx-auto p-6">
                        <MeetingErrorView
                            message={appError.message}
                            description={appError.description}
                            actions={
                                <MeetingButton onClick={() => onRetry()}>
                                    {t('actions.retry', { ns: baseNamespace })}
                                </MeetingButton>
                            }
                        />
                    </div>
                </CallRoomScrollablePageContent>
            </div>
        </CallRoomRoot>
    );
}

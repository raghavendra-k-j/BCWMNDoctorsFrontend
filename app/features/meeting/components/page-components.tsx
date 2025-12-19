import type { AppError } from "@/core/error/app-error";
import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { baseNamespace } from "@/i18n/namespaces";
import { Spinner } from "@/ui/components/spinner";
import { cn } from "@/ui/utils/cn";
import { Slot } from "@radix-ui/react-slot";
import { useContext } from "react";
import { useTranslation } from "react-i18next";
import { MeetingContext } from "../context";
import { MeetingViewMode } from "../models";
import { MeetingButton } from "./button";
import { DragHandle } from "./drag-control";
import { MeetingErrorView } from "./error-view";


//#region Root Component
/**
 * Root Component of the meeting view that provides background and base layout.
 * Automatically adds DragHandle in IN_APP mode.
 */
export function MeetingPageRoot({ children, className }: { children: React.ReactNode, className?: string }) {
    const meetingStore = useContext(MeetingContext);
    const isInAppMode = meetingStore?.viewMode === MeetingViewMode.IN_APP;
    return (
        <div className={cn("@container bg-(--meeting-bg) text-(--meeting-text-default) flex-1 h-full flex flex-col overflow-hidden", className)}>
            {isInAppMode && <DragHandle />}
            <div className="flex-1 min-h-0 flex flex-col">
                {children}
            </div>
        </div>
    );
}
//#endregion


//#region AppBar Components
/**
 * Base AppBar that provides background and border.
 * Use this when you need custom leading/trailing content.
 */
export function MeetingBaseAppBar({ leading, trailing, className }: { leading?: React.ReactNode; trailing?: React.ReactNode; className?: string }) {
    return (
        <header className={cn(`
        bg-(--meeting-appbar-bg) border-b border-(--meeting-appbar-border)
        flex items-center px-4 sm:px-6 py-2 h-14 shrink-0`, className)}>
            {leading}
            {trailing}
        </header>
    );
}

/**
 * Logo component for the appbar.
 */
export function MeetingAppBarLogo() {
    return (<BrandLogo
        imageClassName="h-10"
        showImage={true}
        hideText={true}
    />);
}

/**
 * AppBar with logo and optional trailing content.
 */
export function MeetingPageAppBar({ trailing, className }: { trailing?: React.ReactNode; className?: string }) {
    return (
        <header className={cn(`
        bg-(--meeting-appbar-bg) border-b border-(--meeting-appbar-border)
        flex items-center px-4 sm:px-6 py-2 h-14 shrink-0`, className)}>
            <MeetingAppBarLogo />
            {trailing}
        </header>
    );
}
//#endregion


//#region Content Wrappers
/**
 * Main Content Area for Meeting Pages.
 * Supports scrollable content via the `scrollable` prop.
 */
export function MeetingPageContent({
    children,
    asChild = false,
    scrollable = false,
    className
}: {
    children: React.ReactNode;
    asChild?: boolean;
    scrollable?: boolean;
    className?: string;
}) {
    const Comp = asChild ? Slot : "main";
    return (
        <Comp className={cn(
            "flex-1 h-full",
            scrollable ? "overflow-y-auto meeting-scrollbar" : "overflow-y-hidden",
            className
        )}>
            {children}
        </Comp>
    );
}

/**
 * Centered Fallback Container.
 * @param showAppBar - If true, shows the AppBar with logo
 */
export function MeetingCenteredFallback({ 
    children, 
    innerClassName,
    showAppBar = false
}: { 
    children: React.ReactNode; 
    innerClassName?: string;
    showAppBar?: boolean;
}) {
    return (
        <MeetingPageRoot>
            {showAppBar && <MeetingPageAppBar />}
            <MeetingPageContent scrollable={showAppBar} className="flex flex-col">
                <div className={cn(
                    "flex flex-col justify-center items-center",
                    showAppBar ? "my-auto mx-auto p-6" : "h-full p-4 @md:p-6",
                    innerClassName
                )}>
                    {children}
                </div>
            </MeetingPageContent>
        </MeetingPageRoot>
    );
}

/**
 * Scrollable page content with root wrapper.
 */
export function MeetingScrollablePageContent({ children, asChild = false, className }: { children: React.ReactNode; asChild?: boolean; className?: string }) {
    const Comp = asChild ? Slot : "main";
    return (
        <MeetingPageRoot>
            <Comp className={cn("flex-1 h-full overflow-y-auto meeting-scrollbar", className)}>
                {children}
            </Comp>
        </MeetingPageRoot>
    );
}
//#endregion


//#region Status Views
/**
 * Loader View with spinner and optional message.
 */
export function MeetingPageLoader({ message }: { message?: string }) {
    return (
        <MeetingCenteredFallback showAppBar innerClassName="gap-2">
            <Spinner className="size-12" aria-label={message} />
            {message && <div className="text-sm">{message}</div>}
        </MeetingCenteredFallback>
    );
}

/**
 * Retryable Error View with retry button.
 */
export function MeetingPageRetryableError({ appError, onRetry }: { appError: AppError; onRetry: () => void }) {
    const { t } = useTranslation([baseNamespace]);
    return (
        <MeetingCenteredFallback showAppBar innerClassName="gap-2">
            <MeetingErrorView
                message={appError.message}
                description={appError.description}
                actions={
                    <MeetingButton onClick={onRetry}>
                        {t('actions.retry')}
                    </MeetingButton>
                }
            />
        </MeetingCenteredFallback>
    );
}
//#endregion
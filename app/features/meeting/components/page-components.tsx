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


// Root Component of the meeting view that provided background and base layout
export function MeetingPageRoot({ children, className }: { children: React.ReactNode, className?: string }) {
    const meetingStore = useContext(MeetingContext);
    const isInAppMode = meetingStore?.viewMode === MeetingViewMode.IN_APP;
    return (
        <div className={cn(`@container bg-(--meeting-bg) text-(--meeting-text-default) flex-1 h-full flex flex-col overflow-hidden`, className)}>
            {isInAppMode && <DragHandle />}
            <div className="flex-1 min-h-0 flex flex-col">
                {children}
            </div>
        </div>
    );
}

// Base AppBar that provides background and border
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

// Logo component for the appbar
export function MeetingAppBarLogo() {
    return (<BrandLogo
        imageClassName="h-10"
        showImage={true}
        hideText={true}
    />);
}



// AppBar with logo and trailing content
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



// Main Content Area for Meeting Pages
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

// Centered Fallback Container for Meeting Pages
export function MeetingPageCenteredFallback({ children, innerClassName }: { children: React.ReactNode; innerClassName?: string }) {
    return (
        <MeetingPageRoot>
            <MeetingPageAppBar />
            <MeetingPageContent scrollable className="flex flex-col">
                <div className={cn("flex flex-col justify-center items-center my-auto mx-auto p-6", innerClassName)}>
                    {children}
                </div>
            </MeetingPageContent>
        </MeetingPageRoot>
    );
}


// Loader View
export function MeetingPageLoader({ message }: { message?: string }) {
    return (
        <MeetingPageCenteredFallback innerClassName="gap-2">
            <Spinner className="size-12" aria-label={message} />
            {message && <div className="text-sm">{message}</div>}
        </MeetingPageCenteredFallback>
    );
}


// Retryable Error View
export function MeetingPageRetryableError({ appError, onRetry }: { appError: AppError; onRetry: () => void }) {
    const { t } = useTranslation([baseNamespace]);
    return (
        <MeetingPageCenteredFallback innerClassName="gap-2">
            <MeetingErrorView
                message={appError.message}
                description={appError.description}
                actions={
                    <MeetingButton onClick={onRetry}>
                        {t('actions.retry')}
                    </MeetingButton>
                }
            />
        </MeetingPageCenteredFallback>
    );
}
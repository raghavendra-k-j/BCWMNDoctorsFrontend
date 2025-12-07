import type { AppError } from "@/core/error/app-error";
import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { globalNamespace } from "@/i18n/namespaces";
import { Spinner } from "@/ui/components/spinner";
import { cn } from "@/ui/utils/cn";
import { Slot } from "@radix-ui/react-slot";
import { useTranslation } from "react-i18next";
import { MeetingButton } from "./button";
import { MeetingErrorView } from "./error-view";

// Root View of the Meeting Page, Handles Background and Layout
export function MeetingPageRoot({ children, className }: { children: React.ReactNode, className?: string }) {
    return (<div className={cn(`bg-(--meeting-bg) text-(--meeting-text-default) flex-1 h-full flex flex-col overflow-y-hidden`, className)}>
        {children}
    </div>);
}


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


export function MeetingAppBarLogo() {
    return (<BrandLogo
        imageClassName="h-10"
        showImage={true}
        hideText={true}
    />);
}



// Common AppBar for Meeting Pages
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

// Provides Scrollable Main Content Area for Meeting Pages
export function MeetingScrollablePageContent({ children, asChild = false, className }: { children: React.ReactNode; asChild?: boolean; className?: string }) {
    const Comp = asChild ? Slot : "main";
    return (
        <Comp className={cn(`flex-1 h-full overflow-y-auto meeting-scrollbar`, className)}>
            {children}
        </Comp>
    );
}

export function MeetingFixedPageContent({ children, asChild = false, className }: { children: React.ReactNode; asChild?: boolean; className?: string }) {
    const Comp = asChild ? Slot : "div";
    return (
        <Comp className={cn("flex-1 h-full overflow-y-hidden", className)}>
            {children}
        </Comp>
    );
}

// Centered Fallback Container for Meeting Pages
export function MeetingPageCenteredFallback({ children, innerClassName }: { children: React.ReactNode; innerClassName?: string }) {
    return (
        <MeetingPageRoot>
            <MeetingPageAppBar />
            <MeetingScrollablePageContent className="flex flex-col">
                <div className={cn("flex flex-col justify-center items-center my-auto mx-auto p-6", innerClassName)}>
                    {children}
                </div>
            </MeetingScrollablePageContent>
        </MeetingPageRoot>
    );
}


export function MeetingLoaderView({ message }: { message: string }) {
    return (
        <MeetingPageCenteredFallback innerClassName="gap-2">
            <Spinner className="size-12" aria-label={message} />
            <div className="text-sm">{message}</div>
        </MeetingPageCenteredFallback>
    );
}


export function MeetingRetryableErrorView({ appError, onRetry }: { appError: AppError; onRetry: () => void }) {
    const { t } = useTranslation([globalNamespace]);
    return (
        <MeetingPageCenteredFallback innerClassName="gap-2">
            <MeetingErrorView
                message={appError.message}
                description={appError.description}
                actions={
                    <MeetingButton onClick={onRetry}>
                        {t('btn_retry', { ns: globalNamespace })}
                    </MeetingButton>
                }
            />
        </MeetingPageCenteredFallback>
    );
}
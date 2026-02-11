import type { AppError } from "@/core/error/app-error";
import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { baseNamespace } from "@/i18n/namespaces";
import { Spinner } from "@/ui/components/spinner";
import { cn } from "@/ui/utils/cn";
import { Slot } from "@radix-ui/react-slot";
import { useTranslation } from "react-i18next";
import { useOptMeetingStore } from "../context";
import { MeetingViewMode } from "../models";
import { MeetingButton } from "./button";
import { DragHandle } from "./drag-control";
import { MeetingErrorView } from "./error-view";


//#region Root Component
/** 
 * Root Wrapper component that provides:
 * - A flex column layout with full height
 * - The meeting theme context (bg/text colors)
 * - Container query support with @container
 * - A 'DragHandle' when in IN_APP mode
 */
export function MeetingPageRoot({ children, className }: { children: React.ReactNode, className?: string }) {
    const meetingStore = useOptMeetingStore();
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

/** 
 * Base UI Skeleton for an App Bar that provides:
 * - A horizontal flex container for 'leading' and 'trailing' slots
 * - Standard meeting app bar styling (bg, border, height)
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
 * A specialized Logo component that provides:
 * - The brand logo image sized for the app bar
 * - Hides the text for a compact look
 */
export function MeetingAppBarLogo() {
    return (<BrandLogo
        imageClassName="h-10"
        showImage={true}
        hideText={true}
    />);
}

/** 
 * A Composition of MeetingBaseAppBar that provides:
 * - The `MeetingAppBarLogo` in the leading slot
 * - An optional `trailing` slot for actions (e.g. settings cog)
 */
export function MeetingPageAppBar({ trailing, className }: { trailing?: React.ReactNode; className?: string }) {
    return (
        <MeetingBaseAppBar
            leading={<MeetingAppBarLogo />}
            trailing={trailing}
            className={className}
        />
    );
}

/** 
 * Main Content Container that provides:
 * - A scrollable area with `meeting-scrollbar` styling (optional)
 * - AsChild support for polymorphic rendering (via Radix Slot)
 * - Flex-1 expansion to fill available space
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
 * A Composition of `MeetingPageRoot` designed for Empty/Loading/Error states that provides:
 * - Centered positioning of children (flex-col, justify-center, items-center)
 * - Optional `MeetingPageAppBar` if `showAppBar` is true
 * - Responsive padding logic based on app bar visibility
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
 * A Convenience wrapper that provides:
 * - `MeetingPageRoot` combined with `MeetingPageContent`
 * - Scrollable content enabled by default
 */
export function MeetingScrollablePageContent({ children, asChild = false, className }: { children: React.ReactNode; asChild?: boolean; className?: string }) {
    return (
        <MeetingPageRoot>
            <MeetingPageContent scrollable={true} asChild={asChild} className={className}>
                {children}
            </MeetingPageContent>
        </MeetingPageRoot>
    );
}

/** 
 * A Loading State View that provides:
 * - A `Spinner` and optional message centered on the screen
 * - Wraps content in `MeetingCenteredFallback` with the app bar enabled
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
 * An Error State View that provides:
 * - Display of error message and description via `MeetingErrorView`
 * - A 'Retry' button executing the `onRetry` callback
 * - Centered layout with app bar via `MeetingCenteredFallback`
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
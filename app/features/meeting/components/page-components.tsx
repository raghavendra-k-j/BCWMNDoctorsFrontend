import { BrandLogo } from "@/features/shared/components/branding/brand-logo";
import { cn } from "@/ui/utils/cn";
import { Slot } from "@radix-ui/react-slot";

// Root View of the Meeting Page, Handles Background and Layout
export function MeetingPageRoot({ children, className }: { children: React.ReactNode, className?: string }) {
    return (<div className={cn("bg-linear-to-br from-teal-50 via-pink-50 to-pink-50 flex-1 h-full flex flex-col overflow-y-hidden", className)}>
        {children}
    </div>);
}

// Common AppBar for Meeting Pages
export function MeetingPageAppBar({ trailing, className }: { trailing?: React.ReactNode; className?: string }) {
    return (
        <header className={cn("bg-surface shadow-sm flex items-center px-4 sm:px-6 py-2 h-14 shrink-0", className)}>
            <BrandLogo
                imageClassName="h-10"
                showImage={true}
                hideText={true}
            />
            {trailing}
        </header>
    );
}

// Provides Scrollable Main Content Area for Meeting Pages
export function MeetingScrollablePageContent({ children, asChild = false, className }: { children: React.ReactNode; asChild?: boolean; className?: string }) {
    const Comp = asChild ? Slot : "main";
    return (
        <Comp className={cn("flex-1 h-full overflow-y-auto", className)}>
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


// Fallback Frame Used in Suspense, Loading, Error States
export function MeetingPageFallbackContainer({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <MeetingPageRoot>
            <MeetingPageAppBar />
            {children}
        </MeetingPageRoot>
    );
}


// Centered Fallback Container for Meeting Pages
export function MeetingCenteredFallback({ children, innerClassName }: { children: React.ReactNode; innerClassName?: string }) {
    return (
        <MeetingPageFallbackContainer>
            <MeetingScrollablePageContent className="flex flex-col">
                <div className={cn("flex flex-col justify-center items-center my-auto mx-auto p-6", innerClassName)}>
                    {children}
                </div>
            </MeetingScrollablePageContent>
        </MeetingPageFallbackContainer>
    );
}
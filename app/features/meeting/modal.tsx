"use client";

import { Dialog, DialogContent } from "@/ui/components/dialog/dialog";
import { cn } from "@/ui/utils/cn";
import { X } from "lucide-react";
import { lazy, Suspense, useCallback, useState } from "react";
import { MeetingPageAppBar, MeetingPageRoot } from "./components/page-components";

const MeetingView = lazy(() => import("./view"));

// #region Meeting Modal Types
export interface MeetingModalProps {
    /** The meeting link to join */
    meetingLink: string;
    /** Whether the modal is open */
    open: boolean;
    /** Callback when the open state changes */
    onOpenChange: (open: boolean) => void;
    /** Optional class name for the dialog content */
    className?: string;
}

export interface UseMeetingModalReturn {
    /** Whether the modal is currently open */
    isOpen: boolean;
    /** Open the modal with a specific meeting link */
    open: (meetingLink: string) => void;
    /** Close the modal */
    close: () => void;
    /** The current meeting link */
    meetingLink: string | null;
    /** Props to spread on the MeetingModal component */
    modalProps: {
        open: boolean;
        onOpenChange: (open: boolean) => void;
        meetingLink: string;
    };
}
// #endregion


// #region Hook for managing meeting modal state
/**
 * Hook to manage the meeting modal state
 * @example
 * ```tsx
 * const meetingModal = useMeetingModal();
 * 
 * // Open the modal
 * meetingModal.open("abc123");
 * 
 * // Close the modal
 * meetingModal.close();
 * 
 * // Use in JSX
 * <MeetingModal {...meetingModal.modalProps} />
 * ```
 */
export function useMeetingModal(): UseMeetingModalReturn {
    const [isOpen, setIsOpen] = useState(false);
    const [meetingLink, setMeetingLink] = useState<string | null>(null);

    const open = useCallback((link: string) => {
        setMeetingLink(link);
        setIsOpen(true);
    }, []);

    const close = useCallback(() => {
        setIsOpen(false);
        // Don't clear the meeting link immediately to allow for exit animations
        setTimeout(() => setMeetingLink(null), 300);
    }, []);

    const handleOpenChange = useCallback((open: boolean) => {
        if (!open) {
            close();
        } else {
            setIsOpen(true);
        }
    }, [close]);

    return {
        isOpen,
        open,
        close,
        meetingLink,
        modalProps: {
            open: isOpen,
            onOpenChange: handleOpenChange,
            meetingLink: meetingLink ?? "",
        },
    };
}
// #endregion


// #region Meeting Modal Component
/**
 * A modal dialog that renders the full meeting experience
 * 
 * @example
 * ```tsx
 * const [open, setOpen] = useState(false);
 * 
 * <Button onClick={() => setOpen(true)}>Join Meeting</Button>
 * <MeetingModal
 *     open={open}
 *     onOpenChange={setOpen}
 *     meetingLink="abc123"
 * />
 * ```
 * 
 * @example With useMeetingModal hook
 * ```tsx
 * const meetingModal = useMeetingModal();
 * 
 * <Button onClick={() => meetingModal.open("abc123")}>Join Meeting</Button>
 * <MeetingModal {...meetingModal.modalProps} />
 * ```
 */
export function MeetingModal({
    meetingLink,
    open,
    onOpenChange,
    className,
}: MeetingModalProps) {
    if (!meetingLink) {
        return null;
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className={cn(
                    // Full screen - no margins, no border radius
                    "max-w-none w-screen h-screen max-h-screen p-0",
                    // Remove gap between elements
                    "gap-0",
                    // Ensure proper overflow handling
                    "overflow-hidden",
                    // No border radius for true full screen
                    "rounded-none",
                    // Remove border for seamless look
                    "border-0",
                    className
                )}
            >
                {/* Close button positioned in the top-right corner */}
                <button
                    onClick={() => onOpenChange(false)}
                    className={cn(
                        "absolute top-4 right-4 z-50",
                        "flex items-center justify-center",
                        "size-10 rounded-full",
                        "bg-surface/80 backdrop-blur-sm",
                        "border border-default",
                        "text-secondary hover:text-default",
                        "transition-all duration-200",
                        "hover:bg-surface hover:scale-105",
                        "focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                    )}
                    aria-label="Close meeting"
                >
                    <X className="size-5" />
                </button>

                {/* Meeting content - fills the entire modal */}
                <div className="w-full h-full overflow-hidden">
                    <Suspense fallback={<MeetingModalFallback />}>
                        <MeetingView meetingLink={meetingLink} />
                    </Suspense>
                </div>
            </DialogContent>
        </Dialog>
    );
}
// #endregion


// #region Fallback Component
function MeetingModalFallback() {
    return (
        <MeetingPageRoot>
            <MeetingPageAppBar />
        </MeetingPageRoot>
    );
}
// #endregion

import { cn } from "@/ui/utils/cn";
import { Slot } from "@radix-ui/react-slot";

export function CallRoomRoot({ children, className }: { children: React.ReactNode, className?: string }) {
    return (<div className={cn("call-room-bg flex-1 h-full overflow-y-hidden call-room-text-default", className)}>
        {children}
    </div>);
}

export function CallRoomScrollablePageContent({ children, asChild = false, className }: { children: React.ReactNode; asChild?: boolean; className?: string }) {
    const Comp = asChild ? Slot : "main";
    return (
        <CallRoomRoot>
            <Comp className={cn("flex-1 h-full overflow-y-auto call-room-scrollbar", className)}>
                {children}
            </Comp>
        </CallRoomRoot>
    );
}

export function CallRoomCenteredFallback({ children, innerClassName }: { children: React.ReactNode; innerClassName?: string }) {
    return (
        <CallRoomRoot>
            <div className={cn("flex flex-col justify-center items-center h-full p-4 md:p-6", innerClassName)}>
                {children}
            </div>
        </CallRoomRoot>
    );
}
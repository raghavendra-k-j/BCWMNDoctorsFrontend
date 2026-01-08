import { cn } from "@/ui/utils/cn";

export function PatientPageMain({ children, className, scrollable = true }: { children?: React.ReactNode, className?: string, scrollable?: boolean }) {
    return (
        <div className={cn("flex flex-col h-full bg-background w-full", scrollable ? "overflow-y-auto" : "overflow-y-hidden", className)}>
            {children}
        </div>
    );
}

export function PatientCenteredMain({ children, scrollable = true, className }: { children?: React.ReactNode, scrollable?: boolean, className?: string }) {
    return (
        <div className={cn("w-full flex flex-col h-full bg-background", scrollable ? "overflow-y-auto" : "overflow-y-hidden", className)}>
            <div className="my-auto">
                {children}
            </div>
        </div>
    );
}



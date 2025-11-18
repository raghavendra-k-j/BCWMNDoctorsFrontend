import { cn } from "@/ui/utils/cn"


export function AdminDataTableContainer({ children, wrapperClassName, cardClassName }: { children: React.ReactNode, wrapperClassName?: string, cardClassName?: string }) {
    return (
        <div className={cn("px-4 lg:px-6 pt-4 lg:pt-6 flex-1 flex flex-col min-h-0", wrapperClassName)}>
            <div className={cn("bg-surface shadow-sm rounded-lg border border-default flex flex-col min-h-0", cardClassName)}>
                {children}
            </div>
        </div>
    );
}
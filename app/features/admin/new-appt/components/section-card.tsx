import { cn } from "@/ui/utils/cn";

interface SectionCardProps {
    title?: string;
    description?: string;
    children: React.ReactNode;
    className?: string;
    noPadding?: boolean;
}

export function SectionCard({ 
    title, 
    description, 
    children, 
    className,
    noPadding = false 
}: SectionCardProps) {
    return (
        <div className={cn(
            "bg-surface border border-default rounded-lg shadow-sm",
            className
        )}>
            {(title || description) && (
                <div className="px-4 py-3 border-b border-default">
                    {title && (
                        <h3 className="text-[15px] font-semibold text-strong">{title}</h3>
                    )}
                    {description && (
                        <p className="text-[13px] text-secondary mt-0.5">{description}</p>
                    )}
                </div>
            )}
            <div className={cn(
                !noPadding && "p-4"
            )}>
                {children}
            </div>
        </div>
    );
}

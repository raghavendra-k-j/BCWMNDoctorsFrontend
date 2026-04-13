import { ReadMore } from "@/ui/components/readmore";
import { cn } from "@/ui/utils/cn";
import { Inbox } from "lucide-react";

export interface ComponentEmptyProps {
    message: string;
    description?: string;
    actions?: React.ReactNode;
    icon?: React.ComponentType<{ className?: string }>;
    hideIcon?: boolean;
    className?: string;
}

/** A compact empty display block for placing within smaller components like cards.
 * Can be used in both admin and patient modules for consistent empty state presentation. */
export function ComponentEmpty({ message, description, actions, icon: Icon, hideIcon = false, className }: ComponentEmptyProps) {
    const EmptyIcon = Icon || Inbox;

    return (
        <div className={cn("flex flex-col items-center gap-4 p-6 text-center", className)}>

            {/* Icon Badge */}
            {!hideIcon && (
                <div className="flex items-center justify-center size-12 rounded-full bg-neutral-200 text-default shrink-0">
                    <EmptyIcon className="size-6" strokeWidth={2} />
                </div>
            )}

            {/* Text Hierarchy */}
            <div className="flex flex-col items-center gap-1.5 w-full max-w-sm">
                <p className="text-sm text-default leading-snug">
                    {message || "No data available"}
                </p>
                {description && (
                    <div className="text-xs text-secondary leading-relaxed">
                        <ReadMore lines={3} showMoreText="Read more" showLessText="Show less">
                            {description}
                        </ReadMore>
                    </div>
                )}
            </div>

            {/* Actions */}
            {actions}
        </div>
    );
}

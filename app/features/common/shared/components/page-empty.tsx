import { ReadMore } from "@/ui/components/readmore";
import { cn } from "@/ui/utils/cn";
import { Inbox } from "lucide-react";

export interface PageEmptyProps {
    message: string;
    description?: string;
    actions?: React.ReactNode;
    icon?: React.ComponentType<{ className?: string }>;
    className?: string;
}

/** Standard empty state display for pages, showing empty message and optional actions.
 * Can be used in both admin and patient modules for consistent empty state presentation. */
export function PageEmpty({ message, description, actions, icon: Icon, className }: PageEmptyProps) {
    const EmptyIcon = Icon || Inbox;

    return (
        <div className={cn("flex flex-col items-center justify-center gap-5 p-12 text-center", className)}>

            {/* Icon Badge */}
            <div className="flex items-center justify-center size-16 rounded-full bg-neutral-200 text-default shrink-0">
                <EmptyIcon className="size-8" strokeWidth={2} />
            </div>

            {/* Text Hierarchy */}
            <div className="flex flex-col items-center gap-2 w-full max-w-md">
                <h3 className="text-base font-semibold text-strong leading-snug">
                    {message || "No data available"}
                </h3>

                {description && (
                    <p className="text-sm text-secondary leading-relaxed">
                        <ReadMore lines={3} showMoreText="Read more" showLessText="Show less">
                            {description}
                        </ReadMore>
                    </p>
                )}
            </div>

            {/* Actions */}
            {actions}
        </div>
    );
}

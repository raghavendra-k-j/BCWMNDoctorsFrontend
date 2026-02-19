import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { ChevronDown } from "lucide-react";
import { useState } from "react";


export interface PersonDetailItem {
    key: string;
    label: string;
    value: React.ReactNode;
    icon?: React.ReactNode;
}

interface ApptPersonInfoItemProps {
    personId: string;
    fullName: string;
    profileAvatarName: string;
    profilePictureUrl?: string | null;
    label: React.ReactNode;
    subtitle?: React.ReactNode;
    trailing?: React.ReactNode;
    details?: PersonDetailItem[];
    showMoreLabel?: string;
    showLessLabel?: string;
}

export function ApptPersonInfoItem({
    personId,
    fullName,
    profileAvatarName,
    profilePictureUrl,
    label,
    subtitle,
    trailing,
    details,
    showMoreLabel = "Show details",
    showLessLabel = "Hide details",
}: ApptPersonInfoItemProps) {
    const [isExpanded, setIsExpanded] = useState(false);
    const hasDetails = details && details.length > 0;

    return (
        <div className="flex flex-col">
            <div className="flex items-start gap-4 px-4 py-3">
                <Avatar
                    id={personId}
                    name={profileAvatarName}
                    imageUrl={profilePictureUrl}
                    sizeClass="size-14"
                    textSizeClass="text-2xl"
                    className="rounded-xl"
                />
                <div className="flex-1">
                    <div className="text-xs text-secondary uppercase tracking-wide">
                        {label}
                    </div>
                    <div className="font-semibold text-base-m">{fullName}</div>
                    {subtitle && subtitle}

                    {/* Show more/less toggle button */}
                    {hasDetails && (
                        <button
                            type="button"
                            onClick={() => setIsExpanded(!isExpanded)}
                            className="mt-1.5 inline-flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors cursor-pointer"
                        >
                            <span>{isExpanded ? showLessLabel : showMoreLabel}</span>
                            <ChevronDown
                                className={cn(
                                    "size-3.5 transition-transform duration-200",
                                    isExpanded && "rotate-180"
                                )}
                            />
                        </button>
                    )}
                </div>
                {trailing && trailing}
            </div>

            {/* Expandable details section */}
            {hasDetails && (
                <div
                    className={cn(
                        "grid transition-all duration-200 ease-out",
                        isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    )}
                >
                    <div className="overflow-hidden">
                        <div className="px-4 pb-3 pt-1 ml-[72px] space-y-2">
                            {details.map((detail) => (
                                <PersonDetailRow
                                    key={detail.key}
                                    label={detail.label}
                                    value={detail.value}
                                    icon={detail.icon}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

/**
 * Internal component for rendering a single detail row.
 */
function PersonDetailRow({
    label,
    value,
    icon,
}: {
    label: string;
    value: React.ReactNode;
    icon?: React.ReactNode;
}) {
    return (
        <div className="flex items-start gap-2">
            {icon && <span className="text-secondary mt-0.5">{icon}</span>}
            <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-xs text-secondary uppercase tracking-wide">{label}</span>
                <span className="text-sm text-default break-all">
                    {value ?? "-"}
                </span>
            </div>
        </div>
    );
}

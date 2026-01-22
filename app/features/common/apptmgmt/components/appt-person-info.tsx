import { baseNamespace } from "@/i18n/namespaces";
import { Avatar } from "@/ui/components/avatar/avatar";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

interface PersonDetail {
    key: string;
    label: string;
    value: string;
}

interface ApptPersonInfoProps {
    personId: string;
    fullName: string;
    profilePictureUrl?: string | null;
    label: string;
    subTitle?: ReactNode;
    details?: PersonDetail[];
    trailing?: ReactNode;
}

/**
 * Generic component for displaying person info with expandable details.
 */
export function ApptPersonInfo({
    personId,
    fullName,
    profilePictureUrl,
    label,
    subTitle,
    details = [],
    trailing
}: ApptPersonInfoProps) {
    const { t } = useTranslation(baseNamespace);
    const [isExpanded, setIsExpanded] = useState(false);

    const hasDetails = details.length > 0;

    return (
        <div className="px-4 py-3 border-b border-default">
            <span className="text-xs text-secondary tracking-wide">
                {label}
            </span>

            <div className="flex items-center gap-3 mt-2">
                <Avatar
                    id={personId}
                    name={fullName}
                    imageUrl={profilePictureUrl}
                    sizeClass="size-10"
                    textSizeClass="text-base"
                />
                <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-default truncate">
                        {fullName}
                    </h3>
                    {subTitle && (
                        <p className="text-sm text-secondary truncate">
                            {subTitle}
                        </p>
                    )}
                </div>
                {trailing}
            </div>

            {/* Expandable details */}
            {hasDetails && (
                <div className="mt-2">
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="text-sm text-primary hover:underline flex items-center gap-1"
                    >
                        {t("actions.viewDetails")}
                        {isExpanded ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
                    </button>
                    {isExpanded && (
                        <div className="mt-2 space-y-1 text-sm">
                            {details.map((detail) => (
                                <div key={detail.key}>
                                    <span className="text-secondary font-medium">
                                        {detail.label}:
                                    </span>
                                    <span className="text-default ml-1">
                                        {detail.value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
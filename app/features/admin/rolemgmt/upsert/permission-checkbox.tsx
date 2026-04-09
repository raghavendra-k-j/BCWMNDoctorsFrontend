import { Bool3 } from "@/core/utils/bool3";
import type { Permission } from "@/domain/common/models/permission";
import { roleMgmtNamespace } from "@/i18n/namespaces";
import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { Check, Info, Minus } from "lucide-react";
import { useTranslation } from "react-i18next";

export type PermissionCheckboxProps = {
    id: string;
    label: string;
    checked: Bool3;
    onChange: () => void;
    className?: string;
    disabled?: boolean;
    isImplicit?: boolean;
    implicitInfo?: string;
    description?: string | null;
    dependencies?: Permission[];
    tooltipDelay?: number;
    onImplicitClick?: () => void;
};

export function PermissionCheckbox({
    id,
    label,
    checked,
    onChange,
    className = "",
    disabled = false,
    isImplicit = false,
    implicitInfo,
    description = null,
    dependencies = [],
    tooltipDelay = 500,
    onImplicitClick,
}: PermissionCheckboxProps) {
    const isIndeterminate = checked.isNone;
    const isChecked = checked.isTrue;
    const isInteractive = !disabled && !isImplicit;
    const isDisabledOrImplicit = disabled || isImplicit;
    const { t } = useTranslation(roleMgmtNamespace);

    const handleImplicitClick = () => {
        if (isImplicit && !disabled && onImplicitClick) {
            onImplicitClick();
        }
    };

    const isImplicitClickable = isImplicit && !disabled && onImplicitClick;
    const checkboxClasses = cn(
        "relative flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",

        {
            "border-gray-400 bg-white hover:border-primary-500": !isChecked && !isIndeterminate && isInteractive,
            "border-primary/70 bg-primary/70": (isChecked || isIndeterminate) && isImplicit,
            "border-primary bg-primary": (isChecked || isIndeterminate) && !isImplicit,
        },

        {
            "cursor-pointer": isInteractive || isImplicitClickable,
            "cursor-not-allowed": isDisabledOrImplicit && !isImplicitClickable,
            "opacity-40 hover:border-gray-400": disabled,
        }
    );

    const labelClasses = cn(
        "select-none text-sm leading-none transition-colors flex items-center gap-1.5",
        {
            "cursor-pointer": isInteractive || isImplicitClickable,
            "cursor-not-allowed": isDisabledOrImplicit && !isImplicitClickable,
            "text-primary/80": isImplicit,
            "text-default": !isImplicit,
            "opacity-40": disabled && !isImplicit,
        }
    );

    // Generate tooltip content
    const hasTooltip = description || dependencies.length > 0;
    const tooltipContent = (
        <div className="space-y-2">
            {description && <div>{description}</div>}
            {dependencies.length > 0 && (
                <div>
                    <div className="font-semibold mb-1">{t('upsert.permissions.requiresLabel')}</div>
                    <ul className="list-disc list-inside space-y-1">
                        {dependencies.map((dep) => (
                            <li key={dep.permissionId}>{dep.name}</li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );

    const checkboxContent = (
        <div className={cn("group flex items-center gap-2.5", className)}>
            <button
                type="button"
                role="checkbox"
                aria-checked={isIndeterminate ? "mixed" : isChecked}
                aria-labelledby={`${id}-label`}
                disabled={isDisabledOrImplicit}
                onClick={isImplicit && !disabled ? handleImplicitClick : onChange}
                className={checkboxClasses}
            >
                {isChecked && !isIndeterminate && (
                    <Check className="h-3 w-3 text-white" strokeWidth={2.5} aria-hidden="true" />
                )}
                {isIndeterminate && (
                    <Minus className="h-3 w-3 text-white" strokeWidth={2.5} aria-hidden="true" />
                )}
            </button>

            <label
                id={`${id}-label`}
                onClick={isInteractive ? onChange : (isImplicit && !disabled ? handleImplicitClick : undefined)}
                className={labelClasses}
            >
                {label}
                {isImplicit && (
                    <TooltipView
                        trigger={
                            <span className="inline-flex items-center gap-1 text-xs text-primary/80 shrink-0">
                                <Info className="h-3 w-3" />
                            </span>
                        }
                        content={implicitInfo || t('upsert.permissions.implicitTooltip')}
                    />
                )}
            </label>
        </div>
    );

    return hasTooltip ? (
        <TooltipView
            trigger={checkboxContent}
            content={tooltipContent}
            delayDuration={tooltipDelay}
        />
    ) : checkboxContent;
}

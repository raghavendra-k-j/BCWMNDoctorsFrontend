import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { ArrowLeft, type LucideIcon } from "lucide-react";
import { useNavigate } from "react-router";
import { navigateBackOrFallback } from "@/features/shared/utils/nav-util";
import { useTranslation } from "react-i18next";
import { baseNamespace } from "@/i18n/namespaces";

/** Ghost-style icon button for admin app bar actions with optional tooltip.
 * Code Review: COMPLETED
 */
export function AdminAppBarButton({ 
    icon: Icon, 
    onClick, 
    tooltip,
    ariaLabel, 
    className 
}: { 
    icon: LucideIcon; 
    onClick?: () => void; 
    tooltip?: string;
    ariaLabel?: string; 
    className?: string;
}) {
    const button = (
        <button
            type="button"
            onClick={onClick}
            aria-label={ariaLabel ?? tooltip}
            className={cn(
                "flex items-center justify-center size-9 rounded-lg",
                "text-default hover:text-default",
                "hover:bg-neutral-100 active:bg-neutral-200",
                "transition-colors duration-150",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1",
                className
            )}
        >
            <Icon className="size-5" />
        </button>
    );

    if (tooltip) {
        return <TooltipView trigger={button} content={tooltip} />;
    }

    return button;
}

/** A standalone back button with icon, handling history navigation.
 * Code Review: COMPLETED
 */
export function AdminBackButton({ to, icon: Icon = ArrowLeft, tooltip }: { to: string, icon?: LucideIcon, tooltip?: string }) {
    const navigate = useNavigate();
    const { t } = useTranslation(baseNamespace);
    const handleBack = () => navigateBackOrFallback(navigate, to);
    
    return (
        <AdminAppBarButton 
            onClick={handleBack}
            icon={Icon}
            tooltip={tooltip ?? t('actions.back')}
            className="mr-2"
        />
    );
}

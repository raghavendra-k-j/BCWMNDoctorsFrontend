import { baseNamespace } from "@/i18n/namespaces";
import { reloadPageWithToast } from "@/features/shared/utils/reload-utils";
import { TooltipView } from "@/ui/components/tooltip";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { RotateCw } from "lucide-react";
import { useTranslation } from "react-i18next";

export interface MobileRefreshButtonProps {
    /** Visual variant for different contexts */
    variant?: "light" | "dark";
    /** Additional CSS classes */
    className?: string;
}

/**
 * Mobile-only refresh button component.
 * Displays a refresh icon that reloads the page with a toast notification.
 * Only visible on mobile devices (lg breakpoint and below).
 *
 * @example
 * // Dark variant for dark backgrounds (e.g., PgStateContainer header)
 * <MobileRefreshButton variant="dark" />
 *
 * @example
 * // Light variant for light backgrounds (e.g., AuthHeader, SiteHeader)
 * <MobileRefreshButton variant="light" />
 */
export function MobileRefreshButton({
    variant = "light",
    className
}: MobileRefreshButtonProps) {
    const { t: tBase } = useTranslation(baseNamespace);

    const variantStyles = {
        dark: "text-on-primary hover:text-on-primary hover:bg-white/10",
        light: "text-default hover:text-primary-600 hover:bg-primary-50"
    };

    return (
        <TooltipView
            content={tBase("actions.reloadPage")}
            trigger={
                <Button
                    className={cn(
                        "flex lg:hidden shadow-none",
                        variantStyles[variant],
                        className
                    )}
                    variant="ghost"
                    size="icon"
                    onClick={() => reloadPageWithToast(tBase)}
                >
                    <RotateCw className="size-4" />
                </Button>
            }
        />
    );
}

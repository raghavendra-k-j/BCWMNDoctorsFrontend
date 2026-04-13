import { reloadPageWithToast } from "@/features/shared/utils/reload-utils";
import { baseNamespace } from "@/i18n/namespaces";
import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { Menu, RotateCw } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { forwardRef } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

type AppLayoutBarProps = {
    children: React.ReactNode;
    className?: string;
};

type AppLayoutBrandingProps = {
    linkTo: string;
    children: React.ReactNode;
    subtitle?: React.ReactNode;
    className?: string;
};

type AppLayoutHamburgerMenuProps = {
    onToggle: () => void;
    ariaLabel?: string;
    className?: string;
};

type AppLayoutRefreshButtonProps = {
    ariaLabel?: string;
    className?: string;
};

export function AppLayoutBar({ children, className }: AppLayoutBarProps) {
    return (
        <header
            className={cn(
                "h-(--appbar-height) bg-(--appbar-bg) shadow-md z-50 flex items-center justify-between px-(--appbar-padding-x)",
                className
            )}
        >
            {children}
        </header>
    );
}

export function AppLayoutBranding({ linkTo, children, subtitle, className }: AppLayoutBrandingProps) {
    return (
        <div className={cn("flex min-w-0 flex-1 flex-col items-start justify-center gap-[var(--appbar-branding-gap)]", className)}>
            <Link
                to={linkTo}
                className="inline-flex min-w-0 max-w-full no-underline hover:opacity-90 transition-opacity"
            >
                <div className="min-w-0 max-w-full overflow-hidden">
                    {children}
                </div>
            </Link>
            {subtitle && (
                <div className="min-w-0 max-w-full overflow-hidden">
                    {subtitle}
                </div>
            )}
        </div>
    );
}

type AppLayoutIconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    children: React.ReactNode;
};

export const AppLayoutIconButton = forwardRef<HTMLButtonElement, AppLayoutIconButtonProps>(
    ({ children, className, ...props }, ref) => {
        return (
            <button
                ref={ref}
                className={cn(
                    "flex items-center justify-center",
                    "size-(--appbar-button-size)",
                    "text-(--appbar-button-text)",
                    "hover:text-(--appbar-button-text-hover) hover:bg-(--appbar-button-bg-hover)",
                    "active:bg-(--appbar-button-bg-active)",
                    "transition-colors duration-(--transition-duration)",
                    "cursor-pointer",
                    className
                )}
                {...props}
            >
                {children}
            </button>
        );
    }
);

AppLayoutIconButton.displayName = "AppLayoutIconButton";

export function AppLayoutHamburgerMenu({
    onToggle,
    ariaLabel = "Open navigation",
    className
}: AppLayoutHamburgerMenuProps) {
    return (
        <AppLayoutIconButton
            type="button"
            onClick={onToggle}
            aria-label={ariaLabel}
            className={cn("lg:hidden", className)}
        >
            <Menu className="size-[var(--appbar-hamburger-icon-size)]" />
        </AppLayoutIconButton>
    );
}

export function AppLayoutRefreshButton({
    ariaLabel,
    className
}: AppLayoutRefreshButtonProps) {
    const { t } = useTranslation(baseNamespace);

    return (
        <TooltipView
            content={t("actions.reloadPage")}
            trigger={
                <AppLayoutIconButton
                    type="button"
                    onClick={() => reloadPageWithToast(t)}
                    aria-label={ariaLabel ?? t("actions.reloadPage")}
                    className={cn("lg:hidden", className)}
                >
                    <RotateCw className="size-[var(--appbar-refresh-icon-size)]" />
                </AppLayoutIconButton>
            }
        />
    );
}

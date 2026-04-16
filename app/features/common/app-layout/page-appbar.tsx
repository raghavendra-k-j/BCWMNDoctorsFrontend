import { navigateBackOrFallback } from "@/features/shared/utils/nav-util";
import { baseNamespace } from "@/i18n/namespaces";
import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { ArrowLeft, type LucideIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

export function PageSubAppBar({ children, className }: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                "flex flex-row justify-between items-center",
                "bg-[var(--page-subappbar-bg)] border-b border-[var(--page-subappbar-border)]",
                "px-[var(--page-subappbar-padding-x)] py-[var(--page-subappbar-padding-y)]",
                className
            )}
        >
            {children}
        </div>
    );
}

export function PageSubAppBarTitle({ children, className }: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <h1
            className={cn(
                "text-[length:var(--page-subappbar-title-size)]",
                "text-[color:var(--page-subappbar-title-color)]",
                "font-[var(--page-subappbar-title-weight)]",
                className
            )}
        >
            {children}
        </h1>
    );
}

export function PageSubAppBarActions({ children, className }: {
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={cn("flex flex-row items-center gap-[var(--page-subappbar-actions-gap)]", className)}>
            {children}
        </div>
    );
}

export function PageAppBarButton({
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
                "flex items-center justify-center",
                "size-[var(--page-appbar-button-size)] rounded-[var(--page-appbar-button-radius)]",
                "text-[color:var(--page-appbar-button-color)]",
                "hover:bg-[var(--page-appbar-button-hover-bg)]",
                "active:bg-[var(--page-appbar-button-active-bg)]",
                "transition-colors duration-(--transition-duration)",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--page-appbar-button-focus-ring)] focus-visible:ring-offset-1",
                className
            )}
        >
            <Icon className="size-[var(--page-appbar-button-icon-size)]" />
        </button>
    );

    if (tooltip) {
        return <TooltipView trigger={button} content={tooltip} />;
    }

    return button;
}

export function PageBackButton({ to, icon: Icon = ArrowLeft, tooltip }: {
    to: string;
    icon?: LucideIcon;
    tooltip?: string;
}) {
    const navigate = useNavigate();
    const { t } = useTranslation(baseNamespace);

    return (
        <PageAppBarButton
            onClick={() => navigateBackOrFallback(navigate, to)}
            icon={Icon}
            tooltip={tooltip ?? t("actions.back")}
            className="mr-[var(--page-back-button-margin-right)]"
        />
    );
}

export function PageBaseAppBar({ className, children }: {
    className?: string;
    children?: React.ReactNode;
}) {
    return (
        <PageSubAppBar className={className}>
            {children}
        </PageSubAppBar>
    );
}

export function PageAppBarTitle({ children, className }: {
    children?: React.ReactNode;
    className?: string;
}) {
    return (
        <h1
            className={cn(
                "text-[length:var(--page-appbar-title-size)]",
                "text-[color:var(--page-appbar-title-color)]",
                "font-[var(--page-appbar-title-weight)]",
                className
            )}
        >
            {children}
        </h1>
    );
}

export function PageAppBarLeading({ children, className }: {
    children?: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={cn("flex flex-1 items-center gap-[var(--page-appbar-leading-gap)]", className)}>
            {children}
        </div>
    );
}

export function PageAppBarTrailing({ children, className }: {
    children?: React.ReactNode;
    className?: string;
}) {
    return (
        <div className={cn("flex items-center gap-[var(--page-appbar-trailing-gap)]", className)}>
            {children}
        </div>
    );
}

export function PageAppBar({ leading, trailing, children, className }: {
    leading?: React.ReactNode;
    trailing?: React.ReactNode;
    children?: React.ReactNode;
    className?: string;
}) {
    return (
        <PageBaseAppBar className={className}>
            {leading}
            {children}
            {trailing}
        </PageBaseAppBar>
    );
}

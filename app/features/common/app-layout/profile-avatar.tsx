import { Avatar } from "@/ui/components/avatar";
import { ActionPopover, ActionPopoverContext } from "@/ui/components/popover";
import { TruncatedText } from "@/ui/components/truncated-text";
import { cn } from "@/ui/utils/cn";
import type { LucideIcon } from "lucide-react";
import { ChevronDown } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";
import { createContext, forwardRef, useContext } from "react";
import { Link } from "react-router";
import "./styles.css";

export type AppLayoutProfileTheme = "dark" | "light";

const AppLayoutProfileThemeContext = createContext<AppLayoutProfileTheme>("dark");

type AppLayoutProfileTriggerProps = {
    avatarId: string;
    avatarName: string;
    avatarUrl?: string | null;
    primaryContent: React.ReactNode;
    secondaryContent?: React.ReactNode;
    ariaLabel: string;
    theme: AppLayoutProfileTheme;
} & ButtonHTMLAttributes<HTMLButtonElement>;

type AppLayoutProfileViewProps = {
    avatarId: string;
    avatarName: string;
    avatarUrl?: string | null;
    triggerTitle: React.ReactNode;
    triggerSubtitle?: React.ReactNode;
    ariaLabel: string;
    children: React.ReactNode;
    theme?: AppLayoutProfileTheme;
};

type AppLayoutProfileHeaderProps = {
    avatarId: string;
    avatarName: string;
    avatarUrl?: string | null;
    title: React.ReactNode;
    badge?: React.ReactNode;
};

type AppLayoutProfileBadgeProps = {
    label: React.ReactNode;
    icon?: LucideIcon;
};

type AppLayoutProfileDetailRowProps = {
    label: React.ReactNode;
    value: React.ReactNode;
    hasDivider?: boolean;
    className?: string;
};

type AppLayoutProfileNavActionProps = {
    icon: LucideIcon;
    label: React.ReactNode;
    to: string;
};

type AppLayoutProfileButtonActionProps = {
    icon: LucideIcon;
    label: React.ReactNode;
    onClick?: () => void | Promise<void>;
    variant?: "default" | "danger";
    closeOnClick?: boolean;
};

const AppLayoutProfileTrigger = forwardRef<HTMLButtonElement, AppLayoutProfileTriggerProps>(
    ({ avatarId, avatarName, avatarUrl, primaryContent, secondaryContent, ariaLabel, theme, ...props }, ref) => {
        return (
            <button
                ref={ref}
                type="button"
                {...props}
                data-profile-theme={theme}
                className={cn(
                    "app-profile-theme-root",
                    "cursor-pointer flex flex-row items-center",
                    "gap-[var(--profile-trigger-gap)]",
                    "px-[var(--profile-trigger-padding-x)]",
                    "py-[var(--profile-trigger-padding-y)]",
                    "max-w-[var(--profile-trigger-max-width)]",
                    "rounded-[var(--profile-trigger-radius)]",
                    "border border-[color:var(--profile-trigger-border-color)]",
                    "bg-[var(--profile-trigger-bg)]",
                    "text-[color:var(--profile-trigger-text-secondary-color)]",
                    "hover:text-[color:var(--profile-trigger-text-primary-color)]",
                    "hover:border-[color:var(--profile-trigger-hover-border-color)]",
                    "hover:bg-[var(--profile-trigger-hover-bg)]",
                    "transition-colors duration-[var(--transition-duration)]",
                    props.className
                )}
                aria-label={ariaLabel}
            >
                <Avatar
                    id={avatarId}
                    name={avatarName}
                    imageUrl={avatarUrl}
                    sizeClass="size-[var(--profile-trigger-avatar-size)]"
                    textSizeClass="text-[length:var(--profile-trigger-avatar-text-size)]"
                    className="shrink-0 shadow-sm rounded-[var(--profile-trigger-avatar-radius)] ring-1 ring-[color:var(--profile-trigger-avatar-ring-color)]"
                />
                <div className="hidden min-w-0 flex-1 lg:flex lg:flex-col lg:items-start lg:text-start">
                    <div className="w-full min-w-0 truncate font-medium text-[length:var(--profile-trigger-text-primary)] text-[color:var(--profile-trigger-text-primary-color)]">
                        {primaryContent}
                    </div>
                    {secondaryContent && (
                        <div className="w-full min-w-0 truncate text-[length:var(--profile-trigger-text-secondary)] text-[color:var(--profile-trigger-text-secondary-color)] font-semibold">
                            {secondaryContent}
                        </div>
                    )}
                </div>
                <ChevronDown className="hidden shrink-0 lg:block size-[var(--profile-trigger-icon-size)] text-[color:var(--profile-trigger-text-secondary-color)]" />
            </button>
        );
    }
);

AppLayoutProfileTrigger.displayName = "AppLayoutProfileTrigger";

export function AppLayoutProfileView({
    avatarId,
    avatarName,
    avatarUrl,
    triggerTitle,
    triggerSubtitle,
    ariaLabel,
    children,
    theme = "dark"
}: AppLayoutProfileViewProps) {
    return (
        <AppLayoutProfileThemeContext.Provider value={theme}>
            <ActionPopover
                trigger={
                    <AppLayoutProfileTrigger
                        avatarId={avatarId}
                        avatarName={avatarName}
                        avatarUrl={avatarUrl}
                        primaryContent={triggerTitle}
                        secondaryContent={triggerSubtitle}
                        ariaLabel={ariaLabel}
                        theme={theme}
                    />
                }
                side="bottom"
                align="end"
                contentClassName="p-0 rounded-(--profile-popover-border-radius) shadow-lg overflow-hidden"
                contentStyle={{ border: "none" }}
            >
                {children}
            </ActionPopover>
        </AppLayoutProfileThemeContext.Provider>
    );
}

export function AppLayoutProfilePanel({
    children,
    className
}: {
    children: React.ReactNode;
    className?: string;
}) {
    const theme = useContext(AppLayoutProfileThemeContext);

    return (
        <div
            data-profile-theme={theme}
            className={cn(
                "app-profile-theme-root",
                "min-w-[var(--profile-popover-min-width)] w-full max-w-[var(--profile-popover-max-width)]",
                "border border-[color:var(--profile-popover-border-color)]",
                "bg-(--profile-popover-bg) text-(--profile-popover-text-primary)",
                className
            )}
        >
            {children}
        </div>
    );
}

export function AppLayoutProfileHeader({
    avatarId,
    avatarName,
    avatarUrl,
    title,
    badge
}: AppLayoutProfileHeaderProps) {
    return (
        <div className="flex flex-col items-center border-b border-[color:var(--profile-popover-divider)] bg-[var(--profile-popover-surface-bg)] px-[var(--profile-popover-header-padding-x)] py-[var(--profile-popover-header-padding-y)]">
            <Avatar
                id={avatarId}
                name={avatarName}
                imageUrl={avatarUrl}
                sizeClass="size-[var(--profile-popover-avatar-size)]"
                textSizeClass="text-[length:var(--profile-popover-avatar-text-size)]"
                className="shrink-0 rounded-[var(--profile-popover-avatar-radius)]"
            />
            <TruncatedText
                lines={2}
                showInTooltip={false}
                className="mt-[var(--profile-popover-title-margin-top)] w-full text-center text-[length:var(--profile-popover-title-size)] font-[var(--profile-popover-title-weight)] text-[color:var(--profile-popover-text-primary)]"
            >
                {title}
            </TruncatedText>
            {badge}
        </div>
    );
}

export function AppLayoutProfileBadge({ label, icon: Icon }: AppLayoutProfileBadgeProps) {
    return (
        <div
            className={cn(
                "inline-flex items-center",
                "gap-[var(--profile-popover-badge-gap)]",
                "mt-[var(--profile-popover-badge-margin-top)]",
                "text-[length:var(--profile-popover-badge-font-size)]",
                "text-[color:var(--profile-popover-badge-text)]",
                "bg-[var(--profile-popover-badge-bg)]",
                "rounded-[var(--profile-popover-badge-radius)]",
                "px-[var(--profile-popover-badge-padding-x)]",
                "py-[var(--profile-popover-badge-padding-y)]",
                "font-bold"
            )}
        >
            {Icon && <Icon className="size-[var(--profile-popover-badge-icon-size)]" />}
            <span>{label}</span>
        </div>
    );
}

export function AppLayoutProfileDetails({ children }: { children: React.ReactNode }) {
    return <div className="py-[var(--profile-popover-details-padding-y)]">{children}</div>;
}

export function AppLayoutProfileDetailRow({
    label,
    value,
    hasDivider = false,
    className
}: AppLayoutProfileDetailRowProps) {
    return (
        <div
            className={cn(
                "flex flex-col",
                "gap-[var(--profile-popover-detail-row-gap)]",
                "px-[var(--profile-popover-detail-row-padding-x)]",
                "py-[var(--profile-popover-detail-row-padding-y)]",
                "text-[color:var(--profile-popover-text-secondary)]",
                "hover:bg-[var(--profile-popover-detail-row-hover-bg)]",
                "transition-colors",
                hasDivider && "border-b border-[color:var(--profile-popover-divider)]",
                className
            )}
        >
            <span className="text-[length:var(--profile-popover-detail-label-size)] uppercase tracking-[var(--profile-popover-detail-label-letter-spacing)] text-[color:var(--profile-popover-detail-label-color)] font-medium">
                {label}
            </span>
            <TruncatedText
                lines={2}
                showInTooltip={false}
                className="text-[length:var(--profile-popover-detail-value-size)] text-[color:var(--profile-popover-detail-value-color)] font-[var(--profile-popover-detail-value-weight)]"
            >
                {value}
            </TruncatedText>
        </div>
    );
}

export function AppLayoutProfileActions({ children }: { children: React.ReactNode }) {
    return <div className="border-t border-[color:var(--profile-popover-divider)] px-[var(--profile-popover-actions-padding-x)] py-[var(--profile-popover-actions-padding-y)]">{children}</div>;
}

export function AppLayoutProfileNavAction({
    icon: Icon,
    label,
    to
}: AppLayoutProfileNavActionProps) {
    const ctx = useContext(ActionPopoverContext);

    return (
        <Link
            to={to}
            onClick={() => ctx?.close()}
            className={cn(
                "flex items-center w-full",
                "min-h-[var(--profile-popover-action-height)]",
                "gap-[var(--profile-popover-action-gap)]",
                "px-[var(--profile-popover-action-padding-x)]",
                "rounded-[var(--profile-popover-action-radius)]",
                "text-[length:var(--profile-popover-action-font-size)]",
                "font-[var(--profile-popover-action-font-weight)]",
                "text-[color:var(--profile-popover-action-default-color)]",
                "hover:text-[color:var(--profile-popover-action-default-hover-color)]",
                "hover:bg-[var(--profile-popover-action-hover-bg)]",
                "transition-colors cursor-pointer"
            )}
        >
            <Icon className="size-[var(--profile-popover-action-icon-size)]" />
            <span>{label}</span>
        </Link>
    );
}

export function AppLayoutProfileButtonAction({
    icon: Icon,
    label,
    onClick,
    variant = "default",
    closeOnClick = true
}: AppLayoutProfileButtonActionProps) {
    const ctx = useContext(ActionPopoverContext);

    const handleClick = () => {
        const result = onClick?.();

        if (result && typeof (result as Promise<void>).then === "function") {
            void (result as Promise<void>).finally(() => {
                if (closeOnClick) {
                    ctx?.close();
                }
            });
            return;
        }

        if (closeOnClick) {
            ctx?.close();
        }
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            className={cn(
                "flex items-center w-full",
                "min-h-[var(--profile-popover-action-height)]",
                "gap-[var(--profile-popover-action-gap)]",
                "px-[var(--profile-popover-action-padding-x)]",
                "rounded-[var(--profile-popover-action-radius)]",
                "text-[length:var(--profile-popover-action-font-size)]",
                "font-[var(--profile-popover-action-font-weight)]",
                "transition-colors cursor-pointer",
                variant === "danger" ? [
                    "text-[color:var(--profile-popover-action-danger-color)]",
                    "hover:text-[color:var(--profile-popover-action-danger-hover-color)]",
                    "hover:bg-[var(--profile-popover-action-hover-bg)]"
                ] : [
                    "text-[color:var(--profile-popover-action-default-color)]",
                    "hover:text-[color:var(--profile-popover-action-default-hover-color)]",
                    "hover:bg-[var(--profile-popover-action-hover-bg)]"
                ]
            )}
        >
            <Icon className="size-[var(--profile-popover-action-icon-size)]" />
            <span>{label}</span>
        </button>
    );
}

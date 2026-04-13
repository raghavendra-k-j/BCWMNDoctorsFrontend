import { TooltipView } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { PanelLeft, PanelLeftClose } from "lucide-react";
import type React from "react";
import { NavLink, useMatch, useResolvedPath } from "react-router";

export type IconColorKey = "home" | "appointments" | "patients" | "staff" | "administration" | "default";

type SidebarMenuItemProps = {
    to: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    iconColor?: IconColorKey;
    end?: boolean;
    isCollapsed: boolean;
    onActiveClick?: () => void;
};

type SidebarSectionLabelProps = {
    label: string;
    isCollapsed: boolean;
};

type SidebarToggleButtonProps = {
    isCollapsed: boolean;
    onToggle: () => void;
    collapseLabel: string;
    expandLabel: string;
};

export function SidebarMenuItem({
    to,
    label,
    icon: Icon,
    iconColor = "default",
    end = false,
    isCollapsed,
    onActiveClick
}: SidebarMenuItemProps) {
    const resolved = useResolvedPath(to);
    const match = useMatch({ path: resolved.pathname, end });
    const isActive = !!match;

    const link = (
        <NavLink
            to={to}
            end={end}
            onClick={() => {
                if (isActive) {
                    onActiveClick?.();
                }
            }}
            className={cn(
                "sidebar-item cursor-pointer",
                isActive && "sidebar-item--active",
                isCollapsed && "sidebar-item--collapsed"
            )}
            style={{
                ["--sidebar-item-accent-fg" as string]: `var(--sidebar-icon-${iconColor}-fg)`,
                ["--sidebar-item-accent-bg" as string]: `var(--sidebar-icon-${iconColor}-bg)`
            } as React.CSSProperties}
        >
            <div className="sidebar-item__icon-wrapper">
                <Icon className="sidebar-item__icon" />
            </div>
            {!isCollapsed && <span className="sidebar-item__label">{label}</span>}
        </NavLink>
    );

    if (isCollapsed) {
        return (
            <TooltipView
                trigger={link}
                content={label}
                contentProps={{ side: "right", sideOffset: 5 }}
            />
        );
    }

    return link;
}

export function SidebarSectionLabel({ label, isCollapsed }: SidebarSectionLabelProps) {
    if (isCollapsed) {
        return <div className="sidebar-section-divider" />;
    }
    return <div className="sidebar-section">{label}</div>;
}

export function SidebarToggleButton({
    isCollapsed,
    onToggle,
    collapseLabel,
    expandLabel
}: SidebarToggleButtonProps) {
    const button = (
        <button
            type="button"
            onClick={onToggle}
            className={cn(
                "flex items-center rounded-[var(--sidebar-item-radius)] transition-colors cursor-pointer",
                "h-(--sidebar-item-height)",
                isCollapsed
                    ? "justify-center w-full p-0"
                    : "justify-start w-full gap-(--sidebar-item-gap) px-(--sidebar-item-padding-x)",
                "text-(--sidebar-text-secondary) hover:text-(--sidebar-text) hover:bg-(--sidebar-bg-hover)"
            )}
        >
            {isCollapsed ? (
                <PanelLeft className="size-[var(--sidebar-icon-size)]" />
            ) : (
                <>
                    <PanelLeftClose className="size-[var(--sidebar-icon-size)] shrink-0" />
                    <span className="text-[length:var(--sidebar-toggle-font-size)] font-[var(--sidebar-font-weight)] whitespace-nowrap overflow-hidden text-ellipsis">
                        {collapseLabel}
                    </span>
                </>
            )}
        </button>
    );

    if (isCollapsed) {
        return (
            <TooltipView
                trigger={button}
                content={expandLabel}
                contentProps={{ side: "right" }}
            />
        );
    }

    return button;
}

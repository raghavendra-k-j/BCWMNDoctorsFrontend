import { Button } from "@/ui/components/button";
import { Drawer, DrawerContent } from "@/ui/components/drawer";
import { cn } from "@/ui/utils/cn";
import { DialogDescription, DialogTitle } from "@radix-ui/react-dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { X } from "lucide-react";
import { useEffect, useEffectEvent, useRef } from "react";
import { useMediaQuery } from "react-responsive";
import { useLocation } from "react-router";
import { SidebarToggleButton } from "./menu-item";

type AppSidebarProps = {
    children: React.ReactNode;
    isCollapsed: boolean;
    onToggleCollapse: () => void;
    isDrawerOpen: boolean;
    onCloseDrawer: () => void;
    collapseLabel: string;
    expandLabel: string;
    drawerTitle: string;
    drawerDescription: string;
    showCollapseToggle?: boolean;
};

export function AppSidebar({
    children,
    isCollapsed,
    onToggleCollapse,
    isDrawerOpen,
    onCloseDrawer,
    collapseLabel,
    expandLabel,
    drawerTitle,
    drawerDescription,
    showCollapseToggle = true
}: AppSidebarProps) {
    const location = useLocation();
    const isLgUp = useMediaQuery({ minWidth: 1024 });
    const previousPathnameRef = useRef(location.pathname);
    const closeDrawer = useEffectEvent(() => {
        onCloseDrawer();
    });

    useEffect(() => {
        if (previousPathnameRef.current !== location.pathname) {
            closeDrawer();
            previousPathnameRef.current = location.pathname;
        }
    }, [location.pathname, closeDrawer]);

    useEffect(() => {
        if (isLgUp && isDrawerOpen) {
            closeDrawer();
        }
    }, [isLgUp, isDrawerOpen, closeDrawer]);

    if (isLgUp) {
        return (
            <aside className={cn(
                "app-sidebar hidden lg:flex",
                isCollapsed ? "app-sidebar--collapsed" : "app-sidebar--expanded"
            )}>
                {showCollapseToggle && (
                    <div className={cn(
                        "flex items-center border-b border-[var(--sidebar-border)]",
                        "m-[var(--sidebar-item-margin)] p-[var(--sidebar-item-margin)]",
                        isCollapsed ? "justify-center" : "justify-start"
                    )}>
                        <SidebarToggleButton
                            isCollapsed={isCollapsed}
                            onToggle={onToggleCollapse}
                            collapseLabel={collapseLabel}
                            expandLabel={expandLabel}
                        />
                    </div>
                )}

                <nav className="sidebar-nav">
                    {children}
                </nav>
            </aside>
        );
    }

    if (!isDrawerOpen) {
        return null;
    }

    return (
        <Drawer
            open={isDrawerOpen}
            onOpenChange={(open) => !open && onCloseDrawer()}
            direction="left"
        >
            <DrawerContent className="w-[var(--sidebar-width-expanded)] max-w-[var(--sidebar-width-expanded)] bg-(--sidebar-bg) text-(--sidebar-text) border-r border-[var(--sidebar-border)]">
                <div className="px-[var(--sidebar-drawer-header-padding-x)] py-[var(--sidebar-drawer-header-padding-y)] border-b border-[var(--sidebar-border)] flex flex-row items-center justify-between gap-[var(--sidebar-drawer-header-gap)]">
                    <div>
                        <DialogTitle className="text-[length:var(--sidebar-drawer-title-size)] text-[color:var(--sidebar-drawer-title-color)] font-[var(--sidebar-drawer-title-weight)] mb-0">
                            {drawerTitle}
                        </DialogTitle>
                        <VisuallyHidden>
                            <DialogDescription>{drawerDescription}</DialogDescription>
                        </VisuallyHidden>
                    </div>
                    <Button
                        type="button"
                        onClick={onCloseDrawer}
                        variant="ghost"
                        className="shadow-none text-(--appbar-button-text-hover) hover:text-(--appbar-button-text-hover) hover:bg-(--appbar-button-bg-hover)"
                    >
                        <X className="size-[var(--sidebar-drawer-close-icon-size)]" />
                    </Button>
                </div>

                <nav className="sidebar-nav">
                    {children}
                </nav>
            </DrawerContent>
        </Drawer>
    );
}

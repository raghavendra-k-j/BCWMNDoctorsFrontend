import { NavLink } from "react-router";
import { ChevronDown, LogOut, Lock, User } from "lucide-react";
import { cn } from "@/ui/utils/cn";
import { useAdminLayoutStore } from "./admin-layout-context";
import { EasyPopover, EasyPopoverItem } from "@/ui/components/popover";
import { Drawer, DrawerClose, DrawerContent, DrawerFooter, DrawerHeader } from "@/ui/components/drawer";
import styles from "./admin-layout.module.css";
import { ICON_SIZE } from "./admin-layout-const";
import { Avatar } from "@/ui/components/avatar";
import { defaultLogoPath } from "@/core/config/branding";
import { type NavItem, NavItemActionType, type NavSection, type NavDivider, type BaseNavItem, NavItemType } from "./admin-layout-models";
import { Observer } from "mobx-react-lite";
import { useAppStore } from "@/features/app-shell/context";


function SidebarBranding() {
    return (
        <div className={styles.brandingContainer}>
            <img src={defaultLogoPath} alt="Logo" className={styles.brandingLogo} />
            <div className={styles.brandingTitle}>Aryamba</div>
        </div>
    );
}

interface SidebarProfileProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    avatarId: string;
    primaryText: string;
    secondaryText: string;
    avatarUrl?: string | null;
}

function SidebarProfile({ avatarId, primaryText, secondaryText, avatarUrl, ...props }: SidebarProfileProps) {
    return (
        <button className={cn(styles.profileTrigger, "select-none")} {...props}>
            <Avatar
                id={avatarId}
                name={primaryText}
                imageUrl={avatarUrl ?? undefined}
                sizeClass="w-8 h-8"
                textSizeClass="text-sm"
            />
            <div className={styles.profileInfo}>
                <div className={styles.profileName}>{primaryText}</div>
                <div className={styles.profileRole}>{secondaryText}</div>
            </div>
            <ChevronDown className="h-4 w-4 ml-auto flex-shrink-0" />
        </button>
    );
}

function AdminSidebarProfile() {
    const store = useAdminLayoutStore();
    const user = store.user;
    return (
        <div className={styles.profileContainer}>
            <EasyPopover
                trigger={
                    <SidebarProfile
                        avatarId={user.idString}
                        primaryText={user.fullName}
                        secondaryText={user.identifier}
                        avatarUrl={user.profileUrl}
                    />
                }
                side="bottom"
                contentClassName="w-72 p-0"
            >
                <div className="px-3 py-3 border-b border-secondary">
                    <div className="flex items-center gap-3">
                        <Avatar
                            id={user.idString}
                            name={user.fullName}
                            imageUrl={user.profileUrl}
                            sizeClass="w-8 h-8"
                            textSizeClass="text-base"
                        />
                        <div className="flex-1 min-w-0">
                            <div className="font-semibold text-sm text-text-strong truncate">
                                {user.fullName}
                            </div>
                            <div className="text-sm text-text-secondary truncate">
                                {user.identifier}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="px-3 py-2 border-b border-secondary">
                    <div className="text-sm text-text-secondary font-medium flex items-center justify-between">
                        Role:
                        <span className="bg-primary text-on-primary px-2 py-0.5 rounded-full text-sm font-semibold">
                            {user.role.name}
                        </span>
                    </div>
                </div>

                <div className="p-1">
                    <EasyPopoverItem
                        label="My Profile"
                        icon={User}
                        onClick={store.onMyProfile}
                    />
                    <EasyPopoverItem
                        label="Change Password"
                        icon={Lock}
                        onClick={store.onChangePassword}
                    />
                    <EasyPopoverItem
                        label="Logout"
                        icon={LogOut}
                        onClick={store.onLogout}
                        className="text-destructive"
                    />
                </div>
            </EasyPopover>
        </div>
    );
}

type NavItemViewProps = {
    item: NavItem;
    isSection?: boolean;
    isDrawer?: boolean;
};

function NavItemView({ item, isSection = false, isDrawer = false }: NavItemViewProps) {
    const Icon = item.icon;

    const wrapperClass = `${styles.navItem} ${isSection ? styles.navItemSection : ''}`;

    const itemContent = (
        <>
            <Icon className={styles.iconNoShrink} size={ICON_SIZE} />
            <span className={styles.navItemLabel}>{item.label}</span>
        </>
    );

    const ItemWrapper = isDrawer ? DrawerClose : 'div';
    const wrapperProps = isDrawer ? { asChild: true } : {};

    switch (item.actionType) {
        case NavItemActionType.ACTION:
            return (
                <ItemWrapper {...wrapperProps}>
                    <button
                        className={wrapperClass}
                        onClick={item.data as () => void}
                    >
                        {itemContent}
                    </button>
                </ItemWrapper>
            );

        case NavItemActionType.LINK:
            return (
                <ItemWrapper {...wrapperProps}>
                    <NavLink
                        to={item.data as string}
                        className={wrapperClass}
                    >
                        {itemContent}
                    </NavLink>
                </ItemWrapper>
            );

        case NavItemActionType.EXTERNAL_LINK:
            return (
                <ItemWrapper {...wrapperProps}>
                    <a
                        href={item.data as string}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={wrapperClass}
                    >
                        {itemContent}
                    </a>
                </ItemWrapper>
            );

        default:
            return null;
    }
}

function NavSectionHeader({ section }: { section: NavSection }) {
    return (
        <div className={styles.navSectionHeader} role="heading" aria-level={3}>
            <div className={styles.navSectionLabel}>{section.label}</div>
        </div>
    );
}

function NavSectionView({ section, isDrawer = false }: { section: NavSection; isDrawer?: boolean }) {
    return (
        <div className={styles.navSection}>
            <NavSectionHeader section={section} />
            <div className={styles.navSectionItems}>
                {section.items.map((item) => (
                    <NavItemView
                        key={item.id}
                        item={item}
                        isSection={true}
                        isDrawer={isDrawer}
                    />
                ))}
            </div>
        </div>
    );
}

function NavDividerView({ divider }: { divider: NavDivider }) {
    return (
        <div className={styles.navDivider} role="separator" aria-label={divider.label || "divider"} />
    );
}

function SidebarNavList({ items, isDrawer = false }: { items: BaseNavItem[]; isDrawer?: boolean }) {
    return (
        <>
            {items.map((item) => {
                if (item.type === NavItemType.ITEM) {
                    return (
                        <NavItemView
                            key={item.id}
                            item={item as NavItem}
                            isDrawer={isDrawer}
                        />
                    );
                }
                if (item.type === NavItemType.SECTION) {
                    return (
                        <NavSectionView
                            key={item.id}
                            section={item as NavSection}
                            isDrawer={isDrawer}
                        />
                    );
                }
                if (item.type === NavItemType.DIVIDER) {
                    return (
                        <NavDividerView
                            key={item.id}
                            divider={item as NavDivider}
                        />
                    );
                }
                return null;
            })}
        </>
    );
}

function SidebarInner() {
    const store = useAdminLayoutStore();

    const sidebarClasses = cn(
        styles.sidebarContainer,
        styles.sidebarLight
    );

    return (
        <aside className={sidebarClasses}>
            <div className={styles.scrollableContent}>
                <nav className={styles.nav} aria-label="Main navigation">
                    <SidebarNavList items={store.items} />
                </nav>
            </div>
            <div className={styles.sidebarFooter}>
                <button className={styles.footerButton} onClick={store.onLogout}>
                    <LogOut size={ICON_SIZE} />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
}

export function AdminLayoutSidebar() {
    return (
        <>
            <DesktopSidebar />
            <MobileSidebarDrawer />
        </>
    );
}

function DesktopSidebar() {
    return <SidebarInner />;
}

function MobileSidebarDrawer() {
    const store = useAdminLayoutStore();
    const appStore = useAppStore();

    return (
        <Observer>
            {() => (
                <Drawer
                    open={store.isDrawerOpen}
                    onOpenChange={(open) => store.setDrawerOpen(open)}
                    direction="left"
                >
                    <DrawerContent className="overflow-y-auto h-full">
                        <div className="flex-1 overflow-auto">
                            <nav className="p-3" aria-label="Main navigation">
                                <SidebarNavList items={store.items} isDrawer={true} />
                            </nav>
                        </div>
                        <DrawerFooter className="border-t border-secondary pt-2">
                            <DrawerClose asChild>
                                <button className={styles.footerButton} onClick={store.onLogout}>
                                    <LogOut size={ICON_SIZE} />
                                    <span>Logout</span>
                                </button>
                            </DrawerClose>
                        </DrawerFooter>
                    </DrawerContent>
                </Drawer>
            )}
        </Observer>
    );
}
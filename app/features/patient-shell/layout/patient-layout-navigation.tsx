import { NavLink } from "react-router";
import { ChevronDown, LogOut, Lock, Calendar } from "lucide-react";
import { cn } from "@/ui/utils/cn";
import { usePatientLayoutStore } from "./patient-layout-context";
import { ActionPopover, ActionPopoverItem } from "@/ui/components/popover";
import styles from "./patient-layout.module.css";
import { ICON_SIZE } from "./patient-layout-const";
import { Avatar } from "@/ui/components/avatar";
import { defaultLogoPath } from "@/core/config/branding";
import { type NavItem, NavItemActionType } from "./patient-layout-models";
import { Button } from "@/ui/components/button";

function SidebarBranding() {
    return (
        <div className={styles.brandingContainer}>
            <img src={defaultLogoPath} alt="Logo" className={styles.brandingLogo} />
            <div className={styles.brandingTitle}>ARYAMBA</div>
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

function PatientProfileMenuItems() {
    const store = usePatientLayoutStore();

    return (
        <>
            <ActionPopoverItem
                label="Change Password"
                icon={Lock}
                onClick={store.onChangePassword}
               
            />
            <ActionPopoverItem
                label="Logout"
                icon={LogOut}
                onClick={store.onLogout}
                className="text-destructive"
            />
        </>
    );
}

function PatientSidebarProfile() {
    const store = usePatientLayoutStore();
    const user = store.user;
    return (
        <div className={styles.profileContainer}>
            <ActionPopover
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

                <div className="p-1">
                    <PatientProfileMenuItems />
                </div>
            </ActionPopover>
        </div>
    );
}

type NavItemViewProps = {
    item: NavItem;
    variant?: "sidebar" | "bottom";
};

function NavItemView({ item, variant = "sidebar" }: NavItemViewProps) {
    const Icon = item.icon;
    const wrapperClass = variant === "bottom" ? styles.bottomNavItem : styles.navItem;

    const itemContent = variant === "bottom" ? (
        <>
            <Icon className={styles.iconNoShrink} size={ICON_SIZE} />
            <span className={styles.bottomNavItemLabel}>{item.label}</span>
        </>
    ) : (
        <>
            <Icon className={styles.iconNoShrink} size={ICON_SIZE} />
            <span className={styles.navItemLabel}>{item.label}</span>
        </>
    );

    switch (item.actionType) {
        case NavItemActionType.ACTION:
            return (
                <button
                    className={wrapperClass}
                    onClick={item.data as () => void}
                >
                    {itemContent}
                </button>
            );

        case NavItemActionType.LINK:
            return (
                <NavLink
                    to={item.data as string}
                    className={wrapperClass}
                >
                    {itemContent}
                </NavLink>
            );

        case NavItemActionType.EXTERNAL_LINK:
            return (
                <a
                    href={item.data as string}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={wrapperClass}
                >
                    {itemContent}
                </a>
            );

        default:
            return null;
    }
}

function SidebarNav() {
    const store = usePatientLayoutStore();

    return (
        <nav className={styles.nav} aria-label="Main navigation">
            {store.items.map((item) => (
                <NavItemView key={item.id} item={item as NavItem} variant="sidebar" />
            ))}
        </nav>
    );
}

function BottomNav() {
    const store = usePatientLayoutStore();

    return (
        <nav className={styles.bottomNav} aria-label="Main navigation">
            {store.items.map((item) => (
                <NavItemView key={item.id} item={item as NavItem} variant="bottom" />
            ))}
        </nav>
    );
}

export function PatientSidebar() {
    const store = usePatientLayoutStore();

    const sidebarClasses = cn(
        styles.sidebarContainer,
        styles.sidebarLight
    );

    return (
        <aside className={sidebarClasses}>
            <SidebarBranding />
            <PatientSidebarProfile />
            <div className={styles.scrollableContent}>
                <SidebarNav />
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

export function PatientBottomNav() {
    return <BottomNav />;
}

function PatientAppBarProfile() {
    const store = usePatientLayoutStore();
    const user = store.user;

    return (
        <ActionPopover
            trigger={
                <button className="flex items-center gap-2 p-1 rounded-full hover:bg-primary/10 transition-colors">
                    <Avatar
                        id={user.idString}
                        name={user.fullName}
                        imageUrl={user.profileUrl}
                        sizeClass="w-8 h-8"
                        textSizeClass="text-sm"
                    />
                </button>
            }
            side="bottom"
            align="end"
            contentClassName="w-56 p-0"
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

            <div className="p-1">
                <PatientProfileMenuItems />
            </div>
        </ActionPopover>
    );
}

export function PatientAppBar() {
    return (
        <header className={styles.appBar}>
            <div className={styles.appBarContent}>
                <img src={defaultLogoPath} alt="Logo" className={styles.appBarLogo} />
                <div className={styles.appBarTitle}>ARYAMBA</div>
            </div>
            <div className={styles.appBarActions}>
                <PatientAppBarProfile />
            </div>
        </header>
    );
}

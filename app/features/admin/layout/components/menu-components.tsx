import { Separator } from "@/ui/components/separator";
import clsx from "clsx";
import { ChevronDown } from "lucide-react";
import { NavLink } from "react-router";
import styles from "../styles.module.css";

export function MenuContainer({ children }: { children: React.ReactNode }) {
    return <div className={clsx("flex flex-col", styles.menuList)}>{children}</div>;
}


export type NavLinkItemProps = {
    to: string;
    label: string;
    icon?: React.ComponentType<{ size?: number; className?: string }>;
    className?: string;
    end?: boolean;
}

export function NavLinkItem({ to, label, icon: Icon, className, end = false }: NavLinkItemProps) {
    return (
        <NavLink end={end} to={to} className={({ isActive }) => clsx(styles.navItem, className, { [styles.active]: isActive })}>
            {Icon && <Icon className={clsx("shrink-0")} size={18} />}
            <span className={styles.navItemLabel}>{label}</span>
        </NavLink>
    );
}

export function NavSeparator() {
    return <Separator className={styles.navDivider} />;
}

export type NavSectionProps = {
    label: string;
    children: React.ReactNode;
}

export function NavSection({ label, children }: NavSectionProps) {
    return (
        <div className={styles.navSection}>
            <div className={styles.navSectionLabel}>{label}</div>
            {children}
        </div>
    );
}

export type NavSubMenuProps = {
    label: string;
    icon?: React.ComponentType<{ size?: number; className?: string }>;
    isExpanded: boolean;
    onToggle: () => void;
    children: React.ReactNode;
}

export function NavSubMenu({ label, icon: Icon, isExpanded, onToggle, children }: NavSubMenuProps) {
    return (
        <div>
            <div className={styles.navSubMenu} onClick={onToggle}>
                {Icon && <Icon className="shrink-0" size={18} />}
                <span className={styles.navItemLabel}>{label}</span>
                <ChevronDown className={clsx("ml-auto", { "rotate-180": isExpanded })} size={16} />
            </div>
            {isExpanded && <div className={styles.navSubItems}>{children}</div>}
        </div>
    );
}
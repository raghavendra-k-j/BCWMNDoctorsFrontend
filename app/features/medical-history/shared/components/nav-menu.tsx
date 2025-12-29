import { NavItem } from "./nav-item";

// Pure data structure for navigation items
export interface NavMenuItem {
    id: string;
    to: string;
    label: string;
    icon?: React.ReactNode;
}

interface NavMenuProps {
    items: NavMenuItem[];
    title?: string;
}

/**
 * Pure function component for sidebar navigation menu
 * Renders a list of navigation items
 */
export function NavMenu({ items, title }: NavMenuProps) {
    return (
        <nav className="flex flex-col gap-2 p-4">
            {title && (
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2 px-4">
                    {title}
                </h2>
            )}
            <div className="flex flex-col gap-1">
                {items.map((item) => (
                    <NavItem
                        key={item.id}
                        to={item.to}
                        label={item.label}
                        icon={item.icon}
                    />
                ))}
            </div>
        </nav>
    );
}

import { NavLink } from "react-router";
import { cn } from "@/ui/utils/cn";

// Pure component props interface
interface NavItemProps {
    to: string;
    label: string;
    icon?: React.ReactNode;
}

/**
 * Pure function component for sidebar navigation item
 * Provides visual feedback for active state
 */
export function NavItem({ to, label, icon }: NavItemProps) {
    return (
        <NavLink
            to={to}
            className={({ isActive }) =>
                cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
                    "hover:bg-accent hover:text-accent-foreground",
                    isActive
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground"
                )
            }
        >
            {icon && <span className="flex-shrink-0">{icon}</span>}
            <span className="font-medium">{label}</span>
        </NavLink>
    );
}

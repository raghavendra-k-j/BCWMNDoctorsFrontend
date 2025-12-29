/**
 * Medical History Menu Component
 * Uses same design as patient details sidebar menu
 */

import { cn } from "@/ui/utils/cn";
import { 
    LayoutGrid, 
    History, 
    Scissors, 
    Users, 
    User, 
    Pill, 
    AlertTriangle,
    ChevronRight,
    type LucideIcon 
} from "lucide-react";
import { Link, useLocation } from "react-router";
import "../../details/styles.css";

// Menu item configuration
export interface MedHistoryMenuItem {
    label: string;
    icon: LucideIcon;
    path: string;
    iconColor: string;
}

export const medHistoryMenuItems: MedHistoryMenuItem[] = [
    { label: "Overview", icon: LayoutGrid, path: "overview", iconColor: "#6366f1" },
    { label: "Past History", icon: History, path: "past-history", iconColor: "#f59e0b" },
    { label: "Surgical History", icon: Scissors, path: "surgical-history", iconColor: "#8b5cf6" },
    { label: "Family History", icon: Users, path: "family-history", iconColor: "#3b82f6" },
    { label: "Personal History", icon: User, path: "personal-history", iconColor: "#10b981" },
    { label: "Current Medications", icon: Pill, path: "current-medications", iconColor: "#06b6d4" },
    { label: "Drug Allergies", icon: AlertTriangle, path: "drug-allergies", iconColor: "#ef4444" },
];

export interface MedHistoryMenuProps {
    basePath: string;
    className?: string;
}

export function MedHistoryMenu({ basePath, className }: MedHistoryMenuProps) {
    const location = useLocation();

    return (
        <div className={cn("ps-menu bg-white", className)}>
            <nav className="ps-menu__nav">
                {medHistoryMenuItems.map((item) => {
                    const fullPath = `${basePath}/${item.path}`;
                    const isActive = location.pathname.includes(item.path);

                    return (
                        <Link
                            key={item.path}
                            to={fullPath}
                            className={cn(
                                "ps-menu-item",
                                isActive && "ps-menu-item--active"
                            )}
                        >
                            <div 
                                className="ps-menu-item__icon"
                                style={{
                                    color: isActive ? '#ffffff' : item.iconColor
                                }}
                            >
                                <item.icon />
                            </div>
                            <span className="ps-menu-item__label">
                                {item.label}
                            </span>
                            {isActive && (
                                <ChevronRight className="ps-menu-item__chevron" />
                            )}
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}

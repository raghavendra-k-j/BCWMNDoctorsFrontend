import type { ReactNode } from "react";
import { useState } from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Button } from "@/ui/components/button";
import { AdminScrollableContainer } from "./admin-scrollable-container";
import { TooltipView } from "@/ui/components/tooltip/tooltip";

interface CustomSidebarProps {
    title: string;
    children: ReactNode;
    collapsedContent?: ReactNode;
    action?: ReactNode;
    defaultCollapsed?: boolean;
    showToggle?: boolean;
    isCollapsed?: boolean; // Controlled state
    onToggle?: (collapsed: boolean) => void; // Controlled toggle
    collapsedWidth?: string;
    expandedWidth?: string;
    height?: string;
    className?: string;
}

export function CustomSidebar({
    title,
    children,
    collapsedContent,
    action,
    defaultCollapsed = false,
    showToggle = true,
    isCollapsed: controlledIsCollapsed,
    onToggle,
    collapsedWidth = "w-12",
    expandedWidth = "w-80",
    height = "h-[calc(100vh-200px)]",
    className = "",
}: CustomSidebarProps) {
    const [internalIsCollapsed, setInternalIsCollapsed] = useState(defaultCollapsed);
    const isCollapsed = controlledIsCollapsed !== undefined ? controlledIsCollapsed : internalIsCollapsed;

    const handleToggle = () => {
        if (onToggle) {
            onToggle(!isCollapsed);
        } else {
            setInternalIsCollapsed(!isCollapsed);
        }
    };

    return (
        <div
            className={`flex-shrink-0 sticky top-0 ${height} overflow-hidden transition-all duration-300 ${isCollapsed ? collapsedWidth : expandedWidth
                } ${className}`}
        >
            <div className="h-full border border-gray-200 bg-transparent rounded-lg flex flex-col">
                {/* Sidebar Header */}
                <div className={`flex items-center border-b border-gray-200 bg-gray-100/70 transition-all duration-300 ${isCollapsed ? "justify-center h-12 py-0 px-0" : "justify-between px-4 py-3 h-auto"
                    }`}>
                    {!isCollapsed && (
                        <>
                            <h3 className="text-xs font-bold uppercase text-gray-700 flex-1 truncate">{title}</h3>
                            {action && <div className="mr-2 flex-shrink-0">{action}</div>}
                        </>
                    )}
                    {showToggle && (
                        <TooltipView
                            content={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                            contentProps={{ side: "right" }}
                            trigger={
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleToggle}
                                    className={`p-1 h-auto hover:bg-gray-100 transition-all ${isCollapsed ? "mx-auto" : "ml-auto"
                                        }`}
                                    aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                                >
                                    {isCollapsed ? (
                                        <PanelLeftOpen className="h-4 w-4 text-gray-600" />
                                    ) : (
                                        <PanelLeftClose className="h-4 w-4 text-gray-600" />
                                    )}
                                </Button>
                            }
                        />
                    )}
                </div>

                {/* Sidebar Content - Scrollable */}
                <AdminScrollableContainer className="flex-1">
                    {!isCollapsed ? (
                        children
                    ) : (
                        collapsedContent
                    )}
                </AdminScrollableContainer>
            </div>
        </div>
    );
}

interface CustomSidebarCollapsedIconsProps {
    icons: Array<{
        icon: ReactNode;
        title: string;
        onClick?: () => void;
    }>;
}

export function CustomSidebarCollapsedIcons({ icons }: CustomSidebarCollapsedIconsProps) {
    return (
        <div className="flex-1 flex flex-col items-center py-4 gap-4">
            {icons.map((item, index) => (
                <TooltipView
                    key={index}
                    content={item.title}
                    contentProps={{ side: "right" }}
                    trigger={
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="p-2 h-auto hover:bg-gray-100"
                            onClick={item.onClick}
                        >
                            {item.icon}
                        </Button>
                    }
                />
            ))}
        </div>
    );
}

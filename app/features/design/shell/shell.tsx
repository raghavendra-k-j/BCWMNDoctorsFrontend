import { Outlet, NavLink, useNavigate } from "react-router";
import { useState, useMemo, useEffect } from "react";
import { observer } from "mobx-react-lite";
import { DesignProvider, useDesignStore } from "./provider";
import { cn } from "@/ui/utils/cn";
import { Button } from "@/ui/components/button";
import { SearchInput } from "@/ui/components/search-input";
import { MenuIcon, XIcon, PaletteIcon, ComponentIcon } from "lucide-react";

const navItems = [
    { to: "/design/button", label: "Button", category: "Form Controls" },
    { to: "/design/button-group", label: "Button Group", category: "Form Controls" },
    { to: "/design/input", label: "Input & Textarea", category: "Form Controls" },
    { to: "/design/input-group", label: "Input Group", category: "Form Controls" },
    { to: "/design/select-list", label: "SelectList", category: "Form Controls" },
    { to: "/design/radio-checkbox", label: "Radio & Checkbox", category: "Form Controls" },
];

const categories = Array.from(new Set(navItems.map(item => item.category)));

function Sidebar({
    isOpen,
    onClose,
}: {
    isOpen: boolean;
    onClose: () => void;
}) {
    const [query, setQuery] = useState("");
    const navigate = useNavigate();

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return navItems;
        return navItems.filter((i) => i.label.toLowerCase().includes(q));
    }, [query]);

    const groupedItems = useMemo(() => {
        const grouped: Record<string, typeof navItems> = {};
        filtered.forEach(item => {
            if (!grouped[item.category]) {
                grouped[item.category] = [];
            }
            grouped[item.category].push(item);
        });
        return grouped;
    }, [filtered]);

    const handleSearchChange = (text: string) => {
        setQuery(text);
    };

    const handleNavClick = (to: string) => {
        navigate(to);
        onClose();
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && isOpen) {
                onClose();
            }
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose]);

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
                    onClick={onClose}
                    aria-hidden="true"
                />
            )}

            <aside
                className={cn(
                    "fixed left-0 top-0 z-50 flex h-screen w-64 flex-col",
                    "border-r border-neutral-200 bg-white shadow-xl",
                    "transition-transform duration-300 ease-out lg:relative lg:z-auto lg:translate-x-0 lg:shadow-none",
                    isOpen ? "translate-x-0" : "-translate-x-full"
                )}
                role="navigation"
                aria-label="Design system navigation"
            >
                {/* Sidebar Header */}
                <div className="flex h-14 items-center justify-between border-b border-neutral-200 px-4">
                    <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary-500 to-primary-600 shadow-sm">
                            <ComponentIcon className="h-4 w-4 text-white" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-semibold text-gray-900">Components</span>
                            <span className="text-[10px] text-gray-500">Design System</span>
                        </div>
                    </div>
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={onClose}
                        className="lg:hidden"
                        aria-label="Close navigation"
                    >
                        <XIcon className="h-4 w-4" />
                    </Button>
                </div>

                {/* Search */}
                <div className="border-b border-neutral-200 p-3">
                    <SearchInput
                        placeholder="Search components… (⌘K)"
                        onTextChanged={handleSearchChange}
                        className="w-full"
                    />
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto p-3" role="navigation">
                    {filtered.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-8 text-center">
                            <div className="mb-2 text-4xl">🔍</div>
                            <p className="text-sm text-gray-500">No components found</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {categories.map(category => {
                                const items = groupedItems[category];
                                if (!items || items.length === 0) return null;

                                return (
                                    <div key={category}>
                                        <div className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                                            {category}
                                        </div>
                                        <ul className="space-y-0.5" role="list">
                                            {items.map((item) => (
                                                <li key={item.to} role="listitem">
                                                    <NavLink
                                                        to={item.to}
                                                        onClick={() => handleNavClick(item.to)}
                                                        className={({ isActive }) =>
                                                            cn(
                                                                "group block rounded-md px-3 py-2 text-[13px] font-medium transition-all",
                                                                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 focus-visible:ring-offset-2",
                                                                isActive
                                                                    ? "bg-primary-50 text-primary-700 shadow-sm"
                                                                    : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                                                            )
                                                        }
                                                    >
                                                        <div className="flex items-center justify-between">
                                                            <span>{item.label}</span>
                                                        </div>
                                                    </NavLink>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </nav>

                {/* Sidebar Footer */}
                <div className="border-t border-neutral-200 p-3">
                    <div className="rounded-lg bg-gradient-to-br from-gray-50 to-gray-100 p-3 text-center">
                        <p className="text-[11px] font-medium text-gray-600">
                            {navItems.length} Components
                        </p>
                    </div>
                </div>
            </aside>
        </>
    );
}

const AppBar = observer(({
    onToggleSidebar,
}: {
    onToggleSidebar: () => void;
}) => {
    const store = useDesignStore();

    return (
        <header
            className={cn(
                "sticky top-0 z-30 flex h-14 items-center justify-between",
                "border-b border-neutral-200 bg-white/95 backdrop-blur-sm",
                "px-4 shadow-sm transition-all"
            )}
        >
            <div className="flex items-center gap-3">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={onToggleSidebar}
                    className="lg:hidden"
                    aria-label="Toggle navigation"
                >
                    <MenuIcon className="h-5 w-5" />
                </Button>
                <div className="flex items-center gap-2">
                    <PaletteIcon className="h-5 w-5 text-primary-600" />
                    <h1 className="text-base font-semibold text-gray-900">Design System</h1>
                </div>
            </div>

            <div className="flex items-center gap-3">
                <kbd className="hidden rounded border border-neutral-300 bg-neutral-50 px-2 py-1 text-[11px] font-semibold text-gray-600 sm:inline-block">
                    ⌘K
                </kbd>
                <div className="h-5 w-px bg-neutral-300 hidden sm:block" />
                <Button
                    variant="outline"
                    size="sm"
                    onClick={store.toggleBackground}
                    className={cn(
                        "gap-2 text-xs font-medium transition-all hover:scale-[1.02]",
                        "border-neutral-300 shadow-sm"
                    )}
                    title="Toggle canvas background"
                >
                    <div className={cn(
                        "h-3 w-3 rounded-full border-2 border-white shadow-sm",
                        store.useSurfaceBg ? "bg-white" : "bg-gray-100"
                    )} />
                    <span className="hidden sm:inline">
                        {store.useSurfaceBg ? "Surface" : "Background"}
                    </span>
                </Button>
            </div>
        </header>
    );
});

const Main = observer(() => {
    return (
        <main
            className="flex-1 overflow-y-auto"
            role="main"
        >
            <div className="mx-auto max-w-6xl p-6 lg:p-8">
                <Outlet />
            </div>
        </main>
    );
});

const PageInner = observer(() => {
    const store = useDesignStore();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Cmd+K or Ctrl+K to focus search
            if ((e.metaKey || e.ctrlKey) && e.key === "k") {
                e.preventDefault();
                const searchInput = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement;
                if (searchInput) {
                    searchInput.focus();
                    setSidebarOpen(true);
                }
            }
            // Cmd+B or Ctrl+B to toggle sidebar
            if ((e.metaKey || e.ctrlKey) && e.key === "b") {
                e.preventDefault();
                setSidebarOpen(prev => !prev);
            }
        };

        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, []);

    return (
        <div className="flex h-screen flex-col overflow-hidden bg-white">
            <AppBar onToggleSidebar={() => setSidebarOpen(prev => !prev)} />
            <div className="flex flex-1 overflow-hidden">
                <Sidebar
                    isOpen={sidebarOpen}
                    onClose={() => setSidebarOpen(false)}
                />
                <div 
                    className={cn(
                        "flex flex-1 flex-col overflow-hidden transition-colors duration-300",
                        store.useSurfaceBg ? "bg-white" : "bg-gray-50"
                    )}
                >
                    <Main />
                </div>
            </div>
        </div>
    );
});

export default function DesignShell() {
    return (
        <DesignProvider>
            <PageInner />
        </DesignProvider>
    );
}

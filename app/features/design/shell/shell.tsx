import { Outlet, NavLink, useNavigate } from "react-router";
import { useState, useMemo } from "react";
import { DesignProvider } from "./provider";
import { cn } from "@/ui/utils/cn";
import { Button } from "@/ui/components/button";
import { SearchInput } from "@/ui/components/search-input";

const navItems = [
    { to: "/design/button", label: "Button" },
    { to: "/design/button-group", label: "Button Group" },
    { to: "/design/input", label: "Input & Textarea" },
    { to: "/design/input-group", label: "Input Group" },
];

function Sidebar() {
    const [query, setQuery] = useState("");
    const navigate = useNavigate();

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return navItems;
        return navItems.filter((i) => i.label.toLowerCase().includes(q));
    }, [query]);

    const handleSearchChange = (text: string) => {
        setQuery(text);
    };

    return (
        <aside
            className={cn(
                "w-56 shrink-0 border-r border-default bg-surface/80 backdrop-blur-sm",
                "shadow-lg transition-colors"
            )}
        >
            {/* Search input using shared component */}
            <div className="p-4 border-b border-default">
                <SearchInput
                    placeholder="Search components…"
                    onTextChanged={handleSearchChange}
                    debounceMs={200}
                    className="w-full"
                />
            </div>

            <nav className="p-3">
                {filtered.length === 0 ? (
                    <div className="px-2 py-1.5 text-[12px] text-text-subtle">
                        No matches
                    </div>
                ) : (
                    <ul className="space-y-1">
                        {filtered.map((item) => (
                            <li key={item.to}>
                                <NavLink
                                    to={item.to}
                                    onClick={() => navigate(item.to)}
                                    className={({ isActive }) =>
                                        cn(
                                            "block rounded px-2 py-1.5 text-[13px] leading-5 transition-colors",
                                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
                                            isActive
                                                ? "bg-primary text-on-primary font-medium"
                                                : "text-text-default hover:bg-neutral-100"
                                        )
                                    }
                                >
                                    {item.label}
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                )}
            </nav>
        </aside>
    );
}

function AppBar({
    useSurfaceBg,
    onToggleBg,
}: {
    useSurfaceBg: boolean;
    onToggleBg: () => void;
}) {
    return (
        <header
            className={cn(
                "sticky top-0 z-20 flex items-center justify-between",
                "h-14 px-4 border-b border-default bg-surface/80 backdrop-blur-sm",
                "shadow-md"
            )}
        >
            <div className="text-sm font-medium text-text-default">Design System</div>

            <Button
                variant="outline"
                size="sm"
                onClick={onToggleBg}
                className="text-xs"
                title="Toggle main area background"
            >
                {useSurfaceBg ? "Use Background" : "Use Surface"}
            </Button>
        </header>
    );
}

function Main() {
    return (
        <main className="flex-1 overflow-y-auto p-6">
            <Outlet />
        </main>
    );
}

function PageInner({
    useSurfaceBg,
    onToggleBg,
}: {
    useSurfaceBg: boolean;
    onToggleBg: () => void;
}) {
    return (
        <div
            className={cn(
                "flex min-h-screen flex-col transition-colors",
                useSurfaceBg ? "bg-surface" : "bg-background"
            )}
        >
            <AppBar useSurfaceBg={useSurfaceBg} onToggleBg={onToggleBg} />
            <div className="flex flex-1">
                <Sidebar />
                <Main />
            </div>
        </div>
    );
}

export default function DesignShell() {
    const [useSurfaceBg, setUseSurfaceBg] = useState(false);

    return (
        <DesignProvider>
            <PageInner
                useSurfaceBg={useSurfaceBg}
                onToggleBg={() => setUseSurfaceBg((v) => !v)}
            />
        </DesignProvider>
    );
}

import { Outlet, Link, useLocation } from "react-router";
import { DesignProvider } from "./provider";
import { cn } from "@/ui/utils/cn";

export default function DesignShell() {
    const location = useLocation();
    const isActive = (path: string) => location.pathname === path;

    return (
        <DesignProvider>
            <div className="min-h-screen bg-neutral-50">
                <header className="bg-white border-b shadow-sm">
                    <div className="container mx-auto px-6 py-4">
                        <h1 className="text-2xl font-bold text-primary">Design System</h1>
                        <p className="text-sm text-text-secondary mt-1">Component library and design tokens</p>
                    </div>
                </header>
                <div className="container mx-auto flex gap-6 py-6 px-6">
                    <nav className="w-64 shrink-0">
                        <div className="bg-white rounded-lg border p-4">
                            <h2 className="text-sm font-semibold text-text-secondary mb-3">Components</h2>
                            <ul className="space-y-1">
                                <li>
                                    <Link 
                                        to="/design/button" 
                                        className={cn(
                                            "block px-3 py-2 rounded-md text-sm transition-colors",
                                            isActive("/design/button") 
                                                ? "bg-primary text-on-primary font-medium" 
                                                : "hover:bg-neutral-100 text-text-default"
                                        )}
                                    >
                                        Button
                                    </Link>
                                </li>
                                <li>
                                    <Link 
                                        to="/design/button-group" 
                                        className={cn(
                                            "block px-3 py-2 rounded-md text-sm transition-colors",
                                            isActive("/design/button-group") 
                                                ? "bg-primary text-on-primary font-medium" 
                                                : "hover:bg-neutral-100 text-text-default"
                                        )}
                                    >
                                        Button Group
                                    </Link>
                                </li>
                                <li>
                                    <Link 
                                        to="/design/input" 
                                        className={cn(
                                            "block px-3 py-2 rounded-md text-sm transition-colors",
                                            isActive("/design/input") 
                                                ? "bg-primary text-on-primary font-medium" 
                                                : "hover:bg-neutral-100 text-text-default"
                                        )}
                                    >
                                        Input & Textarea
                                    </Link>
                                </li>
                                <li>
                                    <Link 
                                        to="/design/input-group" 
                                        className={cn(
                                            "block px-3 py-2 rounded-md text-sm transition-colors",
                                            isActive("/design/input-group") 
                                                ? "bg-primary text-on-primary font-medium" 
                                                : "hover:bg-neutral-100 text-text-default"
                                        )}
                                    >
                                        Input Group
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </nav>
                    <main className="flex-1 bg-white rounded-lg border p-6 min-w-0">
                        <Outlet />
                    </main>
                </div>
            </div>
        </DesignProvider>
    );
}
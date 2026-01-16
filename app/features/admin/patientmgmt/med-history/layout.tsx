/**
 * Medical History Layout
 * Supports both routing (with Outlet) and internal state-based navigation (with children)
 */

import { Outlet } from "react-router";
import { MedHistoryMenu } from "./menu";
import "../details/styles.css";
import "./styles.css";

export interface MedHistoryLayoutProps {
    /** 
     * Base path for menu links. 
     * Use "." for routing, "#" for internal state navigation 
     */
    basePath?: string;

    /** 
     * Optional click handler for menu items (for internal state navigation).
     * If provided, prevents default link behavior.
     */
    onMenuItemClick?: (path: string) => void;

    /** 
     * Content to render. If not provided, uses Outlet for routing.
     */
    children?: React.ReactNode;
}

export default function MedHistoryLayout({
    basePath = ".",
    onMenuItemClick,
    children
}: MedHistoryLayoutProps = {}) {
    return (
        <div className="flex h-full w-full overflow-hidden">
            {/* Medical History Sub-Menu */}
            <aside className="med-history-sidebar shrink-0 border-r border-[var(--ps-border)] bg-white overflow-y-auto patient-sidebar">
                <div
                    className="px-3 py-2.5 border-b border-[var(--ps-divider-color)] uppercase tracking-widest text-[color:var(--color-gray-400)]"
                    style={{
                        fontSize: 'var(--ps-collapse-font-size)',
                        fontWeight: 'var(--ps-collapse-font-weight)',
                        letterSpacing: 'var(--ps-collapse-letter-spacing)'
                    }}
                >
                    Medical History
                </div>
                <div
                    onClick={(e) => {
                        if (onMenuItemClick) {
                            // Intercept clicks for internal navigation
                            const target = e.target as HTMLElement;
                            const link = target.closest('a');
                            if (link) {
                                e.preventDefault();
                                const path = link.getAttribute('href')?.split('/').pop();
                                if (path) {
                                    onMenuItemClick(path);
                                }
                            }
                        }
                    }}
                >
                    <MedHistoryMenu basePath={basePath} />
                </div>
            </aside>

            {/* Content Area */}
            <main className="flex-1 overflow-y-auto bg-white">
                {children || <Outlet />}
            </main>
        </div>
    );
}

// Named export for convenience
export { MedHistoryLayout };

/**
 * Medical History Layout
 * Uses same design as patient details sidebar
 */

import { Outlet } from "react-router";
import { MedHistoryMenu } from "./menu";
import "../details/styles.css";

export default function MedHistoryLayout() {
    return (
        <div className="flex h-full w-full overflow-hidden patient-sidebar">
            {/* Sidebar Menu - Same styling as patient details */}
            <aside className="w-52 shrink-0 border-r border-[var(--ps-border)] bg-[var(--color-neutral-100)] overflow-y-auto">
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
                <MedHistoryMenu basePath="." />
            </aside>

            {/* Content Area */}
            <main className="flex-1 overflow-y-auto bg-gray-50/30">
                <Outlet />
            </main>
        </div>
    );
}

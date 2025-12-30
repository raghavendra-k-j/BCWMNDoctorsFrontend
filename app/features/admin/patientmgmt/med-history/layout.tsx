/**
 * Medical History Layout
 * Content area only - no sidebar (parent layout has sidebar)
 */

import { Outlet } from "react-router";
import { MedHistoryMenu } from "./menu";
import "../details/styles.css";
import "./styles.css";

export default function MedHistoryLayout() {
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
                <MedHistoryMenu basePath="." />
            </aside>

            {/* Content Area */}
            <main className="flex-1 overflow-y-auto bg-white">
                <Outlet />
            </main>
        </div>
    );
}

import { Outlet } from "react-router";
import { NavMenu, type NavMenuItem } from "./shared/components/nav-menu";
import { History, User } from "lucide-react";

/**
 * Pure function to generate navigation items
 * @param patientId - The patient ID for route generation
 * @returns Array of navigation menu items
 */
function createNavigationItems(patientId: string): NavMenuItem[] {
    return [
        {
            id: "past-history",
            to: `/admin/patients/${patientId}/medical-history-3/past-history`,
            label: "Past History",
            icon: <History className="w-5 h-5" />,
        },
        {
            id: "personal-history",
            to: `/admin/patients/${patientId}/medical-history-3/personal-history`,
            label: "Personal History",
            icon: <User className="w-5 h-5" />,
        },
    ];
}

interface MedicalHistoryLayoutProps {
    patientId: string;
}

/**
 * Medical History Layout
 * Pure function component with sidebar navigation
 */
export function MedicalHistoryLayout({ patientId }: MedicalHistoryLayoutProps) {
    const navItems = createNavigationItems(patientId);

    return (
        <div className="flex h-full">
            {/* Sidebar */}
            <aside className="w-64 border-r border-border bg-background">
                <NavMenu items={navItems} title="Medical History" />
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto bg-muted/10">
                <Outlet />
            </main>
        </div>
    );
}

/**
 * Default export wrapper that extracts patientId from URL
 */
export default function MedicalHistoryLayoutWrapper() {
    // Extract patientId from the URL path
    const patientId = window.location.pathname.split("/patients/")[1]?.split("/")[0] || "";

    return <MedicalHistoryLayout patientId={patientId} />;
}

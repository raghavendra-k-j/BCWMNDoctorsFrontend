import { useState } from "react";
import { AdminFixedContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { PatientRecordsTabs } from "./tabs";
import { MobilePatientView } from "./view-patient-mobile";
import { DesktopPatientView } from "./view-patient-desktop";


interface ViewPatientDetailsProps {
    onBack: () => void;
    data: any;
    mode?: "admin" | "patient";
}

export function ViewPatientDetails({ onBack, data, mode = "admin" }: ViewPatientDetailsProps) {
    const [activeTab, setActiveTab] = useState<'notes' | 'prescriptions' | 'investigations' | 'followup'>('notes');
    if (!data) return null;

    return (
        <AdminFixedContainer>
            {/* Tabs Navigation */}
            <PatientRecordsTabs activeTab={activeTab} setActiveTab={setActiveTab} />

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden p-2 pb-20 sm:pb-6 sm:p-6">
                {/* Mobile View */}
                <div className="md:hidden">
                    <MobilePatientView data={data} activeTab={activeTab} />
                </div>

                {/* Desktop View */}
                <div className="hidden md:block h-full">
                    <DesktopPatientView data={data} activeTab={activeTab} />
                </div>
            </div>
        </AdminFixedContainer>
    );
}

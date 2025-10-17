import { PatientLookupContext, PatientLookupStore } from "@/features/admin/patient-lookup";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminFlexHeaderContainer, AdminFlexHeaderTitleContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminBreadcrumbs, type AdminBreadcrumbItemData } from "@/features/shared/components/breadcrumbs/admin-breadcrumb";
import { CalendarPlus } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import {
    Step2Details,
    Step3PaymentConfirmation,
    Step3Review
} from "./components";
import { AdminNewAppointmentContext, useAdminNewAppointmentStore } from "./context";
import { NewAppointmentStore } from "./store";

const STEPS = [
    {
        number: 1,
        title: "Selection",
        description: "Date, patient & doctor"
    },
    {
        number: 2,
        title: "Details",
        description: "Consultation details"
    },
    {
        number: 3,
        title: "Review",
        description: "Confirm information"
    },
    {
        number: 4,
        title: "Draft",
        description: "Payment & share"
    }
];

export default function AdminNewAppointmentPage() {
    const storeRef = useRef<NewAppointmentStore | null>(null);
    const patientLookupStoreRef = useRef<PatientLookupStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new NewAppointmentStore({
            navigate: (() => { }) as any // Mock navigation function
        });
    }

    if (!patientLookupStoreRef.current) {
        patientLookupStoreRef.current = new PatientLookupStore();
    }

    return (
        <PatientLookupContext.Provider value={patientLookupStoreRef.current}>
            <AdminNewAppointmentContext.Provider value={storeRef.current}>
                <PageInner />
            </AdminNewAppointmentContext.Provider>
        </PatientLookupContext.Provider>
    );
}


function Header() {
    const breadcrumbItems: AdminBreadcrumbItemData[] = [
        { label: 'Appointments', link: '/admin/appointments' },
        { label: 'New Appointment', isCurrent: true },
    ];

    return (
        <AdminFlexHeaderContainer>
            <AdminBreadcrumbs items={breadcrumbItems} />
            <AdminFlexHeaderTitleContainer className="border-t border-default">
                <AdminPageTitle title="New Appointment" icon={CalendarPlus} />
            </AdminFlexHeaderTitleContainer>
        </AdminFlexHeaderContainer>
    );
}

function PageInner() {
    const store = useAdminNewAppointmentStore();
    return (<AdminFixedMain>
        <Header />
        <AdminScrollableContainer>
            <div className="p-6">
                <Observer>
                    {() => (
                        <>
                            {store.currentStep === 1 && <Step1Selection />}
                            {store.currentStep === 2 && <Step2Details />}
                            {store.currentStep === 3 && <Step3Review />}
                            {store.currentStep === 4 && <Step3PaymentConfirmation />}
                        </>
                    )}
                </Observer>
            </div>
        </AdminScrollableContainer>
    </AdminFixedMain>);
}
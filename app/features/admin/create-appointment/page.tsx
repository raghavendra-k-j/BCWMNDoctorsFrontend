import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminFlexHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { Header } from "./components/header";
import { AdminNewAppointmentContext, useAdminNewAppointmentStore } from "./context";
import { CurrentView } from "./models/current-view";
import { SlotSelectionView } from "./slot-selection/slot-selection-view";
import { AdminNewAppointmentStore } from "./store";
import { VisitDetailsView } from "./visit-details/visit-details-view";
import { ConsultationDetailsView } from "./consulation-details/consultation-details-view";
import { ConfirmationView } from "./confirmation/confirmation-view";

export default function AdminNewAppointment() {
    const storeRef = useRef<AdminNewAppointmentStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new AdminNewAppointmentStore();
    }

    return (
        <AdminNewAppointmentContext.Provider value={storeRef.current}>
            <PageInner />
        </AdminNewAppointmentContext.Provider>
    );
}

function PageInner() {
    const store = useAdminNewAppointmentStore();
    return (
        <AdminFixedMain>
            <AdminFlexHeaderContainer>
                <Header />
            </AdminFlexHeaderContainer>
            <AdminScrollableContainer>
                <Observer>
                    {() => {
                        switch (store.currentView) {
                            case CurrentView.SLOT_AND_PATIENT:
                                return <SlotSelectionView />;
                            case CurrentView.CONSULATION_DETAILS:
                                return <ConsultationDetailsView />;
                            case CurrentView.REVIEW_AND_CONFIRM:
                                return <ConfirmationView />;
                            default:
                                const _never: never = store.currentView;
                                throw new Error(`Unknown view: ${_never}`);
                        }
                    }}
                </Observer>
            </AdminScrollableContainer>
        </AdminFixedMain>
    );
}
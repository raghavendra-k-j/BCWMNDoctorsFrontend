import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminFlexHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { Header } from "./components/header";
import { ConfirmationView } from "./confirmation/confirmation-view";
import { AdminNewAppointmentContext, useAdminNewAppointmentStore } from "./context";
import { CurrentView } from "./models/current-view";
import { ReviewView } from "./review/review-view";
import { SlotSelectionView } from "./slot-selection/slot-selection-view";
import { AdminNewAppointmentStore } from "./store";
import { VisitDetailsView } from "./visit-details/visit-details-view";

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
            <AdminScrollableContainer className="p-0">
                <Observer>
                    {() => {
                        switch (store.currentView) {
                            case CurrentView.SLOT_SELECTION:
                                return <SlotSelectionView />;
                            case CurrentView.VISIT_DETAILS:
                                return <VisitDetailsView />;
                            case CurrentView.REVIEW:
                                return <ReviewView />;
                            case CurrentView.CONFIRMATION:
                                return <ConfirmationView />;
                            default:
                                return <SlotSelectionView />;
                        }
                    }}
                </Observer>
            </AdminScrollableContainer>
        </AdminFixedMain>
    );
}

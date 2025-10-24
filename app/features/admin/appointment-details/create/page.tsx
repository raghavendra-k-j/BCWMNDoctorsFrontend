import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { adminAppointmentsListRoute } from "@/features/shared/routes/admin-routes";
import { Calendar, CalendarPlus } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useContext, useRef } from "react";
import { useNavigate } from "react-router";
import { CreateAppointmentStepper } from "../components/create-stepper";
import ConsultationLayout from "../consulation/layout";
import { AppointmentDetailsContext } from "../context";
import { CurrentAppointmentStepView } from "../models/create-appointment-view";
import PaymentsPage from "../payment/layout";
import ReviewLayout from "../review/layout";
import SlotSelectView from "../slot-select/view";
import { CreateAppointmentContext, useCreateAppointmentStore } from "./context";
import { CreateAppointmentStore } from "./store";


export default function CreateAppointmentPage() {
    const detailsStore = useContext(AppointmentDetailsContext);
    const storeRef = useRef<CreateAppointmentStore | null>(null);
    const navigate = useNavigate();

    if (!storeRef.current) {
        storeRef.current = new CreateAppointmentStore({
            detailsStore: detailsStore,
            navigate: navigate
        });
    }

    return (
        <CreateAppointmentContext.Provider value={storeRef.current}>
            <PageInner />
        </CreateAppointmentContext.Provider>
    );
}


function Header() {
    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title="Appointments"
                    variant="inactive"
                    to={adminAppointmentsListRoute}
                    icon={Calendar}
                />
                <AdminPageCrumbSeparator />
                <AdminPageCrumb
                    title="Create Appointment"
                    variant="active"
                    icon={CalendarPlus}
                />
            </AdminTitleGroup>
            <CreateAppointmentStepper />
        </AdminPageHeaderBar>
    );
}

function PageInner() {
    const store = useCreateAppointmentStore();
    return (
        <AdminFixedMain>
            <Header />
            <AdminScrollableContainer>
                <Observer>
                    {() => {
                        switch (store.currentStepView) {
                            case CurrentAppointmentStepView.SLOT_AND_PATIENT:
                                return <SlotSelectView />;
                            case CurrentAppointmentStepView.CONSULATION_DETAILS:
                                return <ConsultationLayout />;
                            case CurrentAppointmentStepView.REVIEW_AND_CONFIRM:
                                return <ReviewLayout />;
                            case CurrentAppointmentStepView.PAYMENT:
                                return <PaymentsPage />;
                            default:
                                const _never: never = store.currentStepView;
                                throw new Error(`Unknown view: ${_never}`);
                        }
                    }}
                </Observer>
            </AdminScrollableContainer>
        </AdminFixedMain>
    );
}
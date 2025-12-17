import { Observer } from "mobx-react-lite";
// Import standard styles instead of CSS modules
import "./styles.css";

import { AlreadyPaidView } from "./components/already-paid-view";
import { CancelledView } from "./components/cancelled-view";
import { ErrorView } from "./components/error-view";
import { FailureView } from "./components/failure-view";
import { FreeAppointmentView } from "./components/free-appt-view";
import { LoadingView } from "./components/loading-view";
import { NoOrderIdView } from "./components/no-order-view";
import { PaymentReadyView } from "./components/payment-ready-view";
import { ProcessingView } from "./components/processing-view";
import { SuccessView } from "./components/success-view";
import { useApptPaymentStore } from "./context";

//#region Main View
/**
 * Main view component for the Appointment Payment Gateway.
 * Orchestrates the display of different states based on store.pageState.
 */
export function ApptPaymentView() {
    const store = useApptPaymentStore();

    return (
        <div className="pg-page-container">
            <Observer>
                {() => {
                    switch (store.pageState) {
                        case "loading":
                        case "sdk_loading":
                            return <LoadingView />;
                        case "error":
                            return <ErrorView />;
                        case "already_paid":
                            return <AlreadyPaidView />;
                        case "free_appointment":
                            return <FreeAppointmentView />;
                        case "cancelled":
                            return <CancelledView />;
                        case "no_order_id":
                            return <NoOrderIdView />;
                        case "loaded":
                        case "ready":
                            return <PaymentReadyView />;
                        case "processing":
                            return <ProcessingView />;
                        case "success":
                            return <SuccessView />;
                        case "failure":
                            return <FailureView />;
                        default:
                            return <LoadingView />;
                    }
                }}
            </Observer>
        </div>
    );
}
//#endregion

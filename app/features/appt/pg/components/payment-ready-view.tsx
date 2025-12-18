import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { ArrowRight, Loader2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useApptPaymentStore } from "../context";
import { DateInfoRow, PersonInfoRow } from "./shared";

//#region Component
/**
 * View showing appointment details and the Pay Now button.
 */
export function PaymentReadyView() {
    const store = useApptPaymentStore();
    const data = store.apptData!;

    return (
        <Observer>
            {() => (
                <div className="pg-card pg-animate-fade-in">
                    {/* Header */}
                    <div className="pg-card-header">
                        <h2 className="pg-card-title">Complete Your Payment</h2>
                    </div>

                    {/* Scrollable Content */}
                    <div className="pg-card-scrollable-content">
                        <div className="pg-appointment-info">
                            {/* Doctor Info */}
                            <PersonInfoRow
                                personId={String(data.apptId)}
                                name={data.doctorName}
                                imageUrl={data.doctorProfilePicUrl}
                                label="Doctor"
                                subtitle={data.doctorSpeciality}
                            />

                            {/* Patient Info */}
                            <PersonInfoRow
                                personId={data.patientPhone || data.patientName}
                                name={data.patientName}
                                label="Patient"
                            />

                            {/* Date & Time Info */}
                            <DateInfoRow
                                startsAt={data.appointmentStartTime}
                                endsAt={data.appointmentEndTime}
                                label="When"
                            />
                        </div>

                        {/* Amount */}
                        <div className="pg-amount-section">
                            <p className="pg-amount-label">Total Amount</p>
                            <p className="pg-amount-value">
                                {formatAmtWithSymbol(data.totalAmount)}
                            </p>
                        </div>
                    </div>

                    {/* Pay Button */}
                    <div className="pg-card-footer">
                        <button
                            type="button"
                            onClick={() => store.initiatePayment()}
                            className="pg-btn-primary"
                            disabled={store.pageState === "loaded"}
                        >
                            {store.pageState === "loaded" ? (
                                <>
                                    <Loader2 className="pg-spinner" style={{ width: 18, height: 18 }} />
                                    Preparing...
                                </>
                            ) : (
                                <>
                                    Pay Now
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </div>
                </div>
            )}
        </Observer>
    );
}
//#endregion

import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { apptBaseNamespace, baseNamespace } from "@/i18n/namespaces";
import { ApptPayContext } from "./context";
import { ApptPayPageState, type ApptPayViewProps } from "./models";
import { ApptPayStore } from "./store";
import { PayLoadingView } from "./components/loading-view";
import { PaySuccessView } from "./components/success-view";
import { PayFailureView } from "./components/failure-view";
import { PayReadyView } from "./components/ready-view";

/**
 * Main payment view component.
 * Accepts props and renders state-based UI.
 */
export function ApptPayView(props: ApptPayViewProps) {
    const { t } = useTranslation([apptBaseNamespace, baseNamespace]);

    // Create a new store for each unique combination of appointmentId and triggerPaymentOnLoad
    const store = useMemo(() => new ApptPayStore({
        ...props,
        t,
    }), [props.appointmentId, props.triggerPaymentOnLoad]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <ApptPayContext.Provider value={store}>
            <div className="appt-pay-container">
                <Observer>
                    {() => {
                        switch (store.pageState) {
                            case ApptPayPageState.INIT:
                            case ApptPayPageState.LOADING:
                            case ApptPayPageState.SYNCING:
                                return <PayLoadingView />;

                            case ApptPayPageState.READY:
                            case ApptPayPageState.PROCESSING:
                                return <PayReadyView />;

                            case ApptPayPageState.SUCCESS:
                                return <PaySuccessView />;

                            case ApptPayPageState.ALREADY_PAID:
                                return <PaySuccessView isAlreadyPaid />;

                            case ApptPayPageState.FREE_APPT:
                                return <PaySuccessView isFree />;

                            case ApptPayPageState.FAILURE:
                            case ApptPayPageState.ERROR:
                                return <PayFailureView />;

                            default:
                                return <PayLoadingView />;
                        }
                    }}
                </Observer>
            </div>
        </ApptPayContext.Provider>
    );
}


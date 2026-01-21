import { LegalFooter } from '@/features/common/shared/components/legal-footer';
import { PatientPageError } from '@/features/shared/components/states/patient-page-error';
import { Spinner } from '@/ui/components/spinner';
import { Observer } from 'mobx-react-lite';
import { motion } from 'motion/react';
import { useEffect, useMemo } from 'react';
import {
    ApptFreeView,
    PaymentCancelledView,
    PaymentCapturingView,
    PaymentFailureView,
    PaymentPendingView,
    PaymentSuccessView,
    UnknownStateView
} from './components';
import type { ApptPgViewProps } from './models';
import { ApptPgPageState, ApptPgStore, ApptPgStoreContext, useApptPgStore } from './store';

const loadingAnimation = {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 0.3, ease: "easeOut" as const }
};

export function ApptPgView(props: ApptPgViewProps) {
    const store = useMemo(() => new ApptPgStore({
        appointmentId: props.appointmentId,
        onPaymentSuccess: props.onPaymentSuccess,
        onPaymentFailure: props.onPaymentFailure,
        openPaymentOnLoad: props.openPaymentOnLoad ?? true,
    }), [props]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, []);


    return (
        <div className="flex-1 overflow-y-auto">
            <div className="max-w-md mx-auto px-4 py-6">
                <ApptPgStoreContext.Provider value={store}>
                    <Observer>
                        {() => {
                            if (store.initDataState.isLoaded) {
                                return (<MainContent />);
                            }
                            if (store.initDataState.isPending) {
                                return (<InitLoadingView />);
                            }
                            if (store.initDataState.isError) {
                                return (
                                    <PatientPageError
                                        appError={store.initDataState.error}
                                        onRetry={() => store.loadApptDetails()}
                                    />
                                );
                            }
                            return null;
                        }}
                    </Observer>
                </ApptPgStoreContext.Provider>
                
                <LegalFooter className="mt-8" />
            </div>
        </div>
    );
}

function InitLoadingView() {
    return (
        <motion.div 
            className="flex flex-col items-center justify-center p-6 min-h-[300px] bg-surface/80 backdrop-blur-sm shadow-lg border border-default rounded-(--card-radius)"
            {...loadingAnimation}
        >
            <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring" as const, stiffness: 260, damping: 20 }}
            >
                <Spinner className="size-10 text-primary" />
            </motion.div>
            <motion.p 
                className="text-sm text-secondary mt-3"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
            >
                Loading payment details...
            </motion.p>
        </motion.div>
    );
}

function MainContent() {
    const store = useApptPgStore();
    return (<Observer>
        {() => {
            const pageState = store.pageState;
            switch (pageState) {
                case ApptPgPageState.INIT:
                    return (<InitLoadingView />);
                case ApptPgPageState.PAYMENT_PENDING:
                    return (<PaymentPendingView />);
                case ApptPgPageState.PAYMENT_CAPTURING:
                case ApptPgPageState.PAYMENT_RECONCILING:
                    return (<PaymentCapturingView />);
                case ApptPgPageState.PAYMENT_SUCCESS:
                    return (<PaymentSuccessView />);
                case ApptPgPageState.PAYMENT_FAILURE:
                    return (<PaymentFailureView />);
                case ApptPgPageState.PAYMENT_CANCELLED:
                    return (<PaymentCancelledView />);
                case ApptPgPageState.APPT_FREE:
                    return (<ApptFreeView />);
                case ApptPgPageState.UNKNOW_STATE:
                    return (<UnknownStateView />);
                default:
                    return null;
            }
        }}
    </Observer>);
}
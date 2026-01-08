import {
    PatientAppBarButton,
    PatientAppBarLeading,
    PatientAppBarTitle,
    PatientPageAppBar
} from "@/features/shared/components/patient-containers/page-appbar";
import { PatientCenteredMain, PatientPageMain } from "@/features/shared/components/patient-containers/page-container";
import { PatientPageError } from "@/features/shared/components/states/patient-page-error";
import { PatientPageLoader } from "@/features/shared/components/states/patient-page-loader";
import { patientAppointmentListRoute } from "@/features/shared/routes/patient-routes";
import { navigateBackOrFallback } from "@/features/shared/utils/nav-util";
import { baseNamespace, patientApptNamespace } from "@/i18n/namespaces";
import { DataStatus } from "@/ui/utils/data-state";
import { ArrowLeft } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { ApptOverviewCard, ConsulationDetailsView, PaymentDetailsCard } from "./components";
import { AppointmentDetailsContext, AppointmentDetailsStore, useAppointmentDetailsStore } from "./store";

export default function AppointmentDetailsView() {
    const { t } = useTranslation([patientApptNamespace, baseNamespace]);
    const { appointmentId } = useParams<{ appointmentId: string }>();
    if (!appointmentId) {
        throw new Error("AppointmentDetailsView must be used with an appointmentId param");
    }

    const store = useMemo(() => new AppointmentDetailsStore({
        appointmentId: appointmentId,
        t: t
    }), [appointmentId]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <AppointmentDetailsContext.Provider value={store}>
            <Observer>
                {() => {
                    const initDataState = store.initDataState;
                    switch (initDataState.state) {
                        case DataStatus.INIT:
                        case DataStatus.LOADING:
                            return (<PatientCenteredMain>
                                <PatientPageLoader />
                            </PatientCenteredMain>);
                        case DataStatus.LOADED:
                            return (<LoadedView />);
                        case DataStatus.ERROR:
                            return (
                                <PatientCenteredMain>
                                    <PatientPageError
                                        appError={initDataState.error}
                                        onRetry={() => store.loadInitData()}
                                    />
                                </PatientCenteredMain>
                            );
                        default:
                            return null;
                    }
                }}
            </Observer>
        </AppointmentDetailsContext.Provider>
    );
}


//region Loaded View
function LoadedView() {
    return (
        <PatientPageMain>
            <ApptDetailsAppBar />
            <div className="flex-1 overflow-y-auto p-4 lg:p-6">
                <div className="max-w-2xl mx-auto space-y-4">
                    <ApptOverviewCard />
                    <PaymentDetailsCard />
                    <ConsulationDetailsView />
                </div>
            </div>
        </PatientPageMain>
    );
}
//endregion

//region ApptDetailsAppBar
export function ApptDetailsAppBar() {
    const store = useAppointmentDetailsStore();
    const t = store.t;
    const navigate = useNavigate();
    return (
        <PatientPageAppBar
            leading={
                <PatientAppBarLeading>
                    <PatientAppBarButton
                        icon={ArrowLeft}
                        onClick={() => navigateBackOrFallback(navigate, patientAppointmentListRoute)}
                        tooltip={t('actions.back', { ns: baseNamespace })}
                    />
                    <PatientAppBarTitle>{t('apptDetails.pageTitle')}</PatientAppBarTitle>
                </PatientAppBarLeading>
            }
        />
    );
}
//endregion
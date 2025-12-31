import { useEffect, useRef } from "react";
import { useParams } from "react-router";
import { Observer } from "mobx-react-lite";
import { FacilityViewContext, FacilityViewStore } from "./store";
import { FacilityReadView } from "./read-view";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { useSessionStore } from "@/features/session/context";
import { canViewFacilitySettings } from "@/features/shared/permission/facilitymgmt";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";

export default function FacilityViewPage() {
    const { facilityId } = useParams<{ facilityId: string }>();
    const sessionStore = useSessionStore();
    const storeRef = useRef<FacilityViewStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new FacilityViewStore();
    }
    const store = storeRef.current;

    useEffect(() => {
        if (facilityId) {
            store.init(facilityId);
        }
    }, [facilityId, store]);

    if (!canViewFacilitySettings(sessionStore.adminUser)) {
        return <AdminPageForbidden />;
    }

    return (
        <FacilityViewContext.Provider value={store}>
            <Observer>
                {() => {
                    if (store.facilityDetailsState.isLoading) {
                        return <AdminPageLoader />;
                    }
                    if (store.facilityDetailsState.isError) {
                        return <AdminPageError
                            appError={store.facilityDetailsState.error}
                            onRetry={() => store.loadFacilityDetails()}
                        />;
                    }
                    if (store.facilityDetailsState.isLoaded) {
                        return <FacilityReadView />;
                    }
                    return null;
                }}
            </Observer>
        </FacilityViewContext.Provider>
    );
}

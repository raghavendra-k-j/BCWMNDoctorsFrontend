import React, { useEffect, useRef } from "react";
import { Observer } from "mobx-react-lite";
import { useSessionStore } from "@/features/session/context";
import { useTranslation } from "react-i18next";
import { PatientDetailsStore } from "@/features/admin/patientmgmt/details/store";
import { PatientDetailsContext } from "@/features/admin/patientmgmt/details/context";
import { ProfileViewMode } from "@/features/admin/patientmgmt/details/types";
import { PatientProfileStore, PatientProfileContext } from "../../common/profile-view/store";
import { PatientProfileReadView } from "../../common/profile-view/read-view";
import { PatientProfileEditView } from "../../common/profile-view/edit-view";
import { patientManagementNamespace } from "@/i18n/namespaces";

export default function WomanProfilePage() {
    const sessionStore = useSessionStore();
    const { t } = useTranslation([patientManagementNamespace]);
    const patientId = sessionStore.patientUser.userId;

    const detailsStoreRef = useRef<PatientDetailsStore | null>(null);
    if (!detailsStoreRef.current) {
        detailsStoreRef.current = new PatientDetailsStore({
            patientId,
            sessionStore,
            t,
        });
    }
    const detailsStore = detailsStoreRef.current;

    const profileStoreRef = useRef<PatientProfileStore | null>(null);
    if (!profileStoreRef.current) {
        profileStoreRef.current = new PatientProfileStore();
    }
    const profileStore = profileStoreRef.current;

    useEffect(() => {
        detailsStore.mount();
        return () => detailsStore.unmount();
    }, [detailsStore]);

    return (
        <PatientDetailsContext.Provider value={detailsStore}>
            <PatientProfileContext.Provider value={profileStore}>
                <Observer>
                    {() => {
                        if (detailsStore.initDataState.isLoading) {
                            return (
                                <div className="w-full h-full flex items-center justify-center">
                                    <div className="text-center">
                                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                                        <p className="text-gray-600">Loading profile...</p>
                                    </div>
                                </div>
                            );
                        }

                        if (detailsStore.initDataState.isError) {
                            return (
                                <div className="w-full h-full flex items-center justify-center">
                                    <div className="text-center p-6">
                                        <p className="text-red-600 text-lg mb-2">Unable to load profile</p>
                                        <p className="text-gray-600">{detailsStore.initDataState.error?.message || 'Profile data not found'}</p>
                                    </div>
                                </div>
                            );
                        }

                        if (!detailsStore._patientDetails) {
                            return null;
                        }

                        return (
                            <div className="w-full h-full bg-slate-50 flex flex-col">
                                {detailsStore.profileViewMode === ProfileViewMode.VIEW ? (
                                    <PatientProfileReadView />
                                ) : (
                                    <PatientProfileEditView />
                                )}
                            </div>
                        );
                    }}
                </Observer>
            </PatientProfileContext.Provider>
        </PatientDetailsContext.Provider>
    );
}
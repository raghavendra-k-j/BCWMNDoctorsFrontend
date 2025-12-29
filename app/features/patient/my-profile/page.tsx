import { useEffect, useRef } from "react";
import { MyProfileContext, useMyProfileStore } from "./context";
import { MyProfileStore } from "./store";
import { Observer } from "mobx-react-lite";
import { useSessionStore } from "@/features/session/context";
import { useParams } from "react-router";

export default function MyProfile() {
    const storeRef = useRef<MyProfileStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new MyProfileStore();
    }

    return (
        <MyProfileContext.Provider value={storeRef.current}>
            <PageInner />
        </MyProfileContext.Provider>
    );
}

function PageInner() {
    const store = useMyProfileStore();
    const session = useSessionStore();
    const id = session.currentUser.userId;
    useEffect(() => {
        store.loadPatientProfile(id);
    }, [store]);


    return (
        <Observer>
            {() => {
                if (store.patientProfileLoadState.isLoading) {
                    return <div>Loading...</div>;
                }
                if (store.patientProfileLoadState.isError) {
                    return <div>Error loading profile.</div>;
                }
                else if (store.patientProfileLoadState.isInit) {
                    return <div>Loading...</div>;
                }
                return (<div>
                    <h1>My Profile</h1>
                    <PatientDetailsView />
                </div>);
            }}
        </Observer>
    );
}

function PatientDetailsView() {
    const store = useMyProfileStore();
    
    const data = store.patientProfileLoadState.value!;
    return (
        <div>
            <div>Name: {data.name}</div>
            <div>Date of Birth: {data.dob}</div>
            <div>Creator: {data.creator.firstName}</div>
        </div>
    );

}
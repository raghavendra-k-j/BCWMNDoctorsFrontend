import { Observer } from "mobx-react-lite";
import { useMemo, useEffect } from "react";
import { AppointmentListContext, AppointmentListStore } from "./store";

export default function AppointmentListView() {
    const store = useMemo(() => new AppointmentListStore(), []);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <AppointmentListContext.Provider value={store}>
            <Observer>
                {() => (
                    <div>Appointment List View</div>
                )}
            </Observer>
        </AppointmentListContext.Provider>
    );
}

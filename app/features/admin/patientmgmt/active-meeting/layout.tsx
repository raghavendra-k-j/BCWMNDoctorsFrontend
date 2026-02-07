import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { ActiveMeetingProvider } from "./context";
import { ActiveMeetingStore } from "./store";


export function ActiveMeetingLayout({ children }: { children: React.ReactNode }) {
    const store = useMemo(() => new ActiveMeetingStore(), []);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <ActiveMeetingProvider value={store}>
            <Observer>
                {() => {
                    if(store.dataState.isLoaded) {
                        return (<>{children}</>);
                    }
                    return null;
                }}
            </Observer>
        </ActiveMeetingProvider>
    );
}
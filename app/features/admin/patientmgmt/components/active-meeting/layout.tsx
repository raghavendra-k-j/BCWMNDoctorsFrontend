import { useEffect, useMemo } from "react";
import { ActiveMeetingContext, ActiveMeetingStore } from "./store";

interface ActiveMeetingLayoutProps {
    children: React.ReactNode;
}

export function ActiveMeetingLayout({ children }: ActiveMeetingLayoutProps) {
    const store = useMemo(() => new ActiveMeetingStore(), []);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    return (
        <ActiveMeetingContext.Provider value={store}>
            <>{children}</>
        </ActiveMeetingContext.Provider>
    );
}
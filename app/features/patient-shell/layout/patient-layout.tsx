import { useEffect, useRef } from "react";
import { PatientSidebar, PatientBottomNav, PatientAppBar } from "./patient-layout-navigation";
import { PatientLayoutContext } from "./patient-layout-context";
import { PatientLayoutStore } from "./patient-layout-store";
import styles from "./patient-layout.module.css";
import { useSessionStore } from "../../session/context";

interface PatientLayoutProps {
    children: React.ReactNode;
}

export function PatientLayout({ children }: PatientLayoutProps) {
    const sessionStore = useSessionStore();
    const storeRef = useRef<PatientLayoutStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new PatientLayoutStore({
            sessionStore: sessionStore,
        });
    }
    
    const store = storeRef.current;
    
    useEffect(() => {
        return () => {
            store.cleanup();
        };
    }, [store]);

    return (
        <PatientLayoutContext.Provider value={store}>
            <div className={styles.layoutContainer}>
                {/* Sidebar for desktop (hidden on mobile via CSS) */}
                <PatientSidebar />
                
                <div className={styles.contentArea}>
                    {/* App bar for mobile (hidden on desktop via CSS) */}
                    <PatientAppBar />
                    
                    <main className={styles.mainContent}>
                        {children}
                    </main>
                </div>

                {/* Bottom navigation for mobile (hidden on desktop via CSS) */}
                <PatientBottomNav />
            </div>
        </PatientLayoutContext.Provider>
    );
}

import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { AdminLayoutSidebar } from "./admin-layout-sidebar";
import { AdminLayoutContext } from "./admin-layout-context";
import { AdminLayoutStore } from "./admin-layout-store";
import styles from "./admin-layout.module.css";
import { useSessionStore } from "../../session/context";

interface AdminLayoutProps {
    children: React.ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
    const sessionStore = useSessionStore();
    const navigate = useNavigate();
    const storeRef = useRef<AdminLayoutStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminLayoutStore({
            sessionStore: sessionStore,
            navigate: navigate,
        });
    }
    
    const store = storeRef.current;
    
    useEffect(() => {
        return () => {
            store.cleanup();
        };
    }, [store]);

    return (
        <AdminLayoutContext.Provider value={store}>
            <div className={styles.layoutContainer}>
                <AdminLayoutSidebar />
                
                <div className={styles.contentArea}>
                    <main className={styles.mainContent}>
                        {children}
                    </main>
                </div>
            </div>
        </AdminLayoutContext.Provider>
    );
}
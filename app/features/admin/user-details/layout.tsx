import type { UserId } from "@/domain/common/types/user-id";
import { AdminFixedMain, AdminScrollableMain } from "@/features/shared/components/admin-containers/admin-main";
import { useEffect, useRef, type ReactNode } from "react";
import { Outlet, useParams } from 'react-router';
import { AdminUserDetailsContext, useAdminUserDetailsStore } from "./context";
import { AdminUserDetailsStore } from "./store";
import { UserDetailsHeader } from "./components/header";
import { Observer } from "mobx-react-lite";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";

export default function AdminUserDetailsLayout() {
    const { userId } = useParams<{ userId: string }>();
    if (!userId) {
        throw new Error("User ID is required in the URL parameters.");
    }
    
    const storeRef = useRef<AdminUserDetailsStore | null>(null);
    if (!storeRef.current || storeRef.current.userId !== Number(userId)) {
        storeRef.current = new AdminUserDetailsStore({
            userId: Number(userId) as UserId
        });
    }

    return (
        <AdminUserDetailsContext.Provider value={storeRef.current}>
            <LayoutInner />
        </AdminUserDetailsContext.Provider>
        
    );
}


function LayoutInner() {
    const store = useAdminUserDetailsStore();

    useEffect(() => {
        store.loadUserDetail();
    }, []);

    return (
        <>
        
    <Observer>
        {() => {
            const MainComponent = store.userDetailState.isLoaded ? AdminFixedMain : AdminScrollableMain;
            let content: ReactNode;
            if (store.userDetailState.isLoaded) {
                content = <><UserDetailsHeader /><Outlet /></>;
            } else if (store.userDetailState.isError) {
                const appError = store.userDetailState.error;
                content = <AdminPageError
                    appError={appError}
                    onRetry={() => store.loadUserDetail()}
                />;
            } else {
                content = <AdminPageLoader />;
            }
            return <MainComponent>{content}</MainComponent>;
        }}
    </Observer>
    </>    
);
}

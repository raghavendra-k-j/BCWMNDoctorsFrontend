import { AdminFixedMain, AdminScrollableMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { Outlet, useParams, useNavigate } from 'react-router';
import { Header } from "./components/header";
import { AdminUserDetailContext, useAdminUserDetailStore } from "./context";
import { AdminUserDetailStore } from "./store";


export default function AdminUserDetailLayout() {
    const { userId } = useParams<{ userId: string }>();
    const navigate = useNavigate();
    if (!userId) {
        throw new Error("User ID is required");
    }
    const storeRef = useRef<AdminUserDetailStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminUserDetailStore({ userId: parseInt(userId), navigate });
    }
    return (
        <AdminUserDetailContext.Provider value={storeRef.current}>
            <LayoutInner />
        </AdminUserDetailContext.Provider>
    );
}


function LayoutInner() {
    const store = useAdminUserDetailStore();

    useEffect(() => {
        store.loadUserDetail();
    }, [store]);

    return (
        <AdminFixedMain>
            <Observer>
                {() => {
                    if (store.userState.isLoaded) {
                        return <MainContent />;
                    }
                    else if (store.userState.isError) {
                        return <AdminPageError
                            appError={store.userState.error}
                            onRetry={() => store.loadUserDetail()}
                        />;
                    }
                    return (<AdminPageLoader />)
                }}
            </Observer>
        </AdminFixedMain>
    );
}


function MainContent() {
    return (<>
        <Header />
        <Outlet />
    </>);
}
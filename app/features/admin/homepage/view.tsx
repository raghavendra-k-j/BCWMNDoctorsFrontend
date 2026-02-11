import { useSessionStore } from "@/features/session/context";
import { AdminContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { adminNamespace } from "@/i18n/namespaces";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { GreetingView } from "./components/greeting";
import { AdminHomePageContext, AdminHomePageStore } from "./store";

export function AdminHomePageView() {
    const sessionStore = useSessionStore();
    const { t } = useTranslation(adminNamespace);
    const store = useMemo(() => new AdminHomePageStore({ t, sessionStore }), [t, sessionStore]);
    return (
        <AdminHomePageContext.Provider value={store}>
            <AdminContainer>
                <div className="p-6 space-y-6">
                    <GreetingView />
                </div>
            </AdminContainer>
        </AdminHomePageContext.Provider>
    );
}
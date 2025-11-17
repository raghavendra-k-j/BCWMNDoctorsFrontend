import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { adminNewAppointmentRoute } from "@/features/shared/routes/admin-routes";
import { apptMgmtNamespace, commonNamespace } from "@/i18n/namespaces";
import { SearchInput } from "@/ui/components/search-input";
import { Calendar } from "lucide-react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { AllApptsListContext, AllApptsListStore, useAllApptsListStore } from "./store";
import { ApptsListTable } from "./table-view";
import { FilterByApptStatusPopover } from "@/features/admin/apptmgmt/components/appt-status-filter";
import { FilterByPaymentStatusPopover } from "@/features/admin/apptmgmt/components/appt-payment-status-filter";

export default function AllApptsListPage() {
    const storeRef = useRef<AllApptsListStore | null>(null);
    const navigate = useNavigate();
    const { t } = useTranslation([apptMgmtNamespace, commonNamespace]);
    if (!storeRef.current) {
        storeRef.current = new AllApptsListStore({
            t: t,
            navigate: navigate,
        });
    }
    const store = storeRef.current;

    useEffect(() => {
        if (store.apptsListState.isInit) {
            store.loadAppts();
        }
    }, []);

    return (
        <AllApptsListContext.Provider value={store}>
            <AdminFixedMain>
                <Header />
                <ApptsListTable />
            </AdminFixedMain>
        </AllApptsListContext.Provider>
    );
}


function Header() {
    const store = useAllApptsListStore();
    const { t } = store;
    return (<AdminPageHeaderBar>
        <AdminTitleGroup>
            <AdminPageCrumb
                title={t("all_appts_list_page_title", { ns: apptMgmtNamespace })}
                icon={Calendar}
            />
        </AdminTitleGroup>
        <AdminActionsGroup className="flex-1 justify-end">
            <SearchInput
                className="w-full max-w-lg"
                placeholder={t("appt_list_search_placeholder", { ns: apptMgmtNamespace })}
                onTextChanged={(text) => { store.changeSearchQuery(text); }}
            />
            <FilterByApptStatusPopover />
            <FilterByPaymentStatusPopover />
            <CreateButton
                onClick={() => store.navigate(adminNewAppointmentRoute)}
                text={t("btn_new_appt", { ns: apptMgmtNamespace })}
            />
        </AdminActionsGroup>
    </AdminPageHeaderBar>);
}
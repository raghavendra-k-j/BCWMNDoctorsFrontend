import { FilterByPaymentStatusPopover } from "@/features/admin/apptmgmt/components/appt-payment-status-filter";
import { FilterByApptStatusPopover } from "@/features/admin/apptmgmt/components/appt-status-filter";
import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { adminNewAppointmentRoute } from "@/features/shared/routes/admin-routes";
import { apptMgmtNamespace, commonNamespace } from "@/i18n/namespaces";
import { DateRangePicker, DateRangeTrigger } from "@/ui/components/daterange-picker";
import { SearchInput } from "@/ui/components/search-input";
import { Calendar } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { AllApptsListContext, AllApptsListStore, useAllApptsListStore } from "./store";
import { ApptsListTable } from "./table-view";
import { Button } from "@/ui/components/button";

export default function AllApptsListPage() {
    const sessionStore = useSessionStore();
    const storeRef = useRef<AllApptsListStore | null>(null);
    const navigate = useNavigate();
    const { t } = useTranslation([apptMgmtNamespace, commonNamespace]);
    if (!storeRef.current) {
        storeRef.current = new AllApptsListStore({
            t: t,
            navigate: navigate,
            sessionStore: sessionStore,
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
    const isDoctor = store.actor.sessionRole.type.isDoctor;
    const titleKey = isDoctor ? "my_appts_page_title" : "all_appts_list_page_title";
    return (<AdminPageHeaderBar>
        <AdminTitleGroup>
            <AdminPageCrumb
                title={t(titleKey, { ns: apptMgmtNamespace })}
                icon={Calendar}
            />
        </AdminTitleGroup>
        <AdminActionsGroup className="flex-1 justify-end">
            <SearchInput
                className="w-full max-w-sm"
                placeholder={t("appt_list_search_placeholder", { ns: apptMgmtNamespace })}
                onTextChanged={(text) => { store.changeSearchQuery(text); }}
            />
            <Observer>
                {() => (
                    <DateRangePicker
                        heading={t("appt_list_filter_by_appt_date_heading", { ns: apptMgmtNamespace })}
                        showTime={true}
                        selectedRange={store.dateRangeFilter}
                        onRangeSelected={(range) => store.changeDateRangeFilter(range)}
                        trigger={<Button variant={"outline"}>
                            <DateRangeTrigger
                                range={store.dateRangeFilter}
                                showTime={true}
                                placeholder={t("appt_list_filter_by_appt_date_label", { ns: apptMgmtNamespace })}
                            />
                        </Button>}
                    />
                )}
            </Observer>
            <FilterByApptStatusPopover />
            <FilterByPaymentStatusPopover />
            <CreateButton
                onClick={() => store.navigate(adminNewAppointmentRoute)}
                text={t("btn_new_appt", { ns: apptMgmtNamespace })}
            />
        </AdminActionsGroup>
    </AdminPageHeaderBar>);
}
import { AdminPageHeaderBar, AdminTitleGroup, AdminActionsGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { SearchInput } from "@/ui/components/search-input";
import { Button } from "@/ui/components/button";
import { Calendar } from "lucide-react";
import { useAllApptsListStore } from "./store";
import { useTranslation } from "react-i18next";
import { apptMgmtOldNamespace } from "@/i18n/namespaces";
import { UnifiedApptFilterPopover } from "./unifiedfilter";

export default function Headernew() {
    const store = useAllApptsListStore();
    const { t } = useTranslation([apptMgmtOldNamespace]);

    const isDoctor = store.actor.sessionRole.type.isDoctor;
    const titleKey = isDoctor ? "my_appts_page_title" : "all_appts_list_page_title";

    return (
        <AdminPageHeaderBar>
    

            <AdminActionsGroup className="flex-1 justify-end">
                <SearchInput
                    className="w-full max-w-sm"
                    placeholder={t("appt_list_search_placeholder", { ns: apptMgmtOldNamespace })}
                    onTextChanged={(text) => store.changeSearchQuery(text)}
                />

                <UnifiedApptFilterPopover />
            </AdminActionsGroup>
        </AdminPageHeaderBar>
    );
}

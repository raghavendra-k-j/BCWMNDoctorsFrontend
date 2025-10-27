import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { adminUsersListRoute } from "@/features/shared/routes/admin-routes";
import { Calendar, Clock, Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useConsultationTimeStore } from "./context";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { SearchInput } from "@/ui/components/search-input";

export function ConsultationTimeHeader() {
    const store = useConsultationTimeStore();

    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title="Users"
                    variant="inactive"
                    to={adminUsersListRoute}
                    icon={Users}
                />
                <AdminPageCrumbSeparator />
                <AdminPageCrumb
                    title="Consultation Time"
                    variant="active"
                    icon={Clock}
                />
            </AdminTitleGroup>

            <div className="flex flex-row">
                <Observer>
                    {() => (
                        <SearchInput
                            value={store.searchQuery}
                            onTextChanged={(text) => {}}
                            placeholder="Search schedules..."
                        />
                    )}
                </Observer>
                <CreateButton
                    text="New Schedule"
                    onClick={() => store.openUpsertDrawer(null)}
                />
            </div>


            {/* <AdminActionButtonGroup>
                
            </AdminActionButtonGroup> */}
        </AdminPageHeaderBar>
    );
}

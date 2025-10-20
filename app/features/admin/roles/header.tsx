import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { SearchInput } from "@/ui/components/search-input";
import { Shield } from "lucide-react";
import { useAdminRolesListStore } from "./context";

export function Header() {
    const store = useAdminRolesListStore();
    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title="Roles"
                    icon={Shield}
                />
            </AdminTitleGroup>
            <div className="flex items-center gap-3">
                <SearchInput
                    onTextChanged={(text) => {
                        store.changeSearchQuery(text);
                    }}
                />
                <CreateButton text="Create Role" onClick={() => store.openUpsertDrawer()} />
            </div>
        </AdminPageHeaderBar>
    );
}
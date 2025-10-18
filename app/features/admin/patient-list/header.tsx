import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { SearchInput } from "@/ui/components/search-input";
import { Users } from "lucide-react";
import { useAdminPatientsListStore } from "./context";
import { useNavigate } from "react-router";
import { adminNewPatientRoute } from "@/features/shared/routes/admin-routes";

export function Header() {
    const store = useAdminPatientsListStore();
    const navigate = useNavigate();
    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title="Patients"
                    icon={Users}
                />
            </AdminTitleGroup>
            <div className="flex items-center gap-3">
                <SearchInput
                    onTextChanged={(text) => {
                        store.changeSearchQuery(text);
                    }}
                />
                <CreateButton
                    onClick={() => navigate(adminNewPatientRoute)}
                    text="Create Patient"
                />
            </div>
        </AdminPageHeaderBar>
    );
}
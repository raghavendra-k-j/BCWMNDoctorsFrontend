import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { SearchInput } from "@/ui/components/search-input";
import { Calendar } from "lucide-react";
import { useDoctorAvailabilityStore } from "./context";

export function DoctorAvailabilityHeader() {
    const store = useDoctorAvailabilityStore();
    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title="Doctor Availability"
                    icon={Calendar}
                />
            </AdminTitleGroup>
            <div className="flex items-center gap-3">
                <SearchInput
                    className="flex-1 min-w-80"
                    placeholder="Search by template name"
                    onTextChanged={(text) => store.changeSearchQuery(text)}
                />
                <CreateButton
                    onClick={() => store.openUpsertDrawer()}
                    text="Add Template"
                />
            </div>
        </AdminPageHeaderBar>
    );
}
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { SearchInput } from "@/ui/components/search-input";
import { Clock } from "lucide-react";
import { useFacilityUnavailabilityStore } from "./context";

export function FacilityUnavailabilityHeader() {
    const store = useFacilityUnavailabilityStore();
    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title="Facility Unavailability"
                    icon={Clock}
                />
            </AdminTitleGroup>
            <div className="flex items-center gap-3">
                <SearchInput
                    className="flex-1 min-w-80"
                    placeholder="Search by reason or notes"
                    onTextChanged={(text) => store.changeSearchQuery(text)}
                />
                <CreateButton
                    onClick={() => store.openUpsertDrawer()}
                    text="Add Unavailability"
                />
            </div>
        </AdminPageHeaderBar>
    );
}
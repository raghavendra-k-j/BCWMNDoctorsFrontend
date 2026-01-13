import { DollarSign } from "lucide-react";
import {
    AdminPageHeaderBar,
    AdminTitleGroup,
    AdminActionsGroup,
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { SearchInput } from "@/ui/components/search-input";
import { useDoctorFeeListStore } from "./context";
import { DoctorFeeFilterPopover } from "./filters";

export function DoctorFeeHeader() {
    const store = useDoctorFeeListStore();

    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb title="Doctor Consultation Fees"  />
            </AdminTitleGroup>

            {/* DESKTOP VIEW */}
            <AdminActionsGroup className="hidden sm:flex flex-1 justify-end gap-3">
                <SearchInput
                    className="w-full max-w-sm"
                    placeholder="Search by doctor or branch..."
                    onTextChanged={(text) => store.setSearchQuery(text)}
                />

                <DoctorFeeFilterPopover />
            </AdminActionsGroup>

            {/* MOBILE VIEW */}
            <AdminActionsGroup className="flex sm:hidden justify-end">
                <DoctorFeeFilterPopover />
            </AdminActionsGroup>
        </AdminPageHeaderBar>
    );
}

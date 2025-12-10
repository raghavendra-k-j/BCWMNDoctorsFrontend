import { Calendar } from "lucide-react";
import {
  AdminPageHeaderBar,
  AdminTitleGroup,
  AdminActionsGroup,
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { SearchInput } from "@/ui/components/search-input";
import { useAppointmentStore } from "./store";
import { UnifiedApptFilterPopover } from "./filters";

export function AppointmentHeader() {
  const store = useAppointmentStore();

  return (
    <AdminPageHeaderBar>
      <AdminTitleGroup>
        <AdminPageCrumb title="Appointments" icon={Calendar} />
      </AdminTitleGroup>

      {/* DESKTOP VIEW */}
      <AdminActionsGroup className="hidden sm:flex flex-1 justify-end gap-3">
        <SearchInput
          className="w-full max-w-sm"
          placeholder="Search By Doctor Name"
          onTextChanged={(text) => store.changeSearchQuery(text)}
        />

        <UnifiedApptFilterPopover includeSearch={false} />
      </AdminActionsGroup>

      {/* MOBILE VIEW (search moved inside the popover) */}
      <AdminActionsGroup className="flex sm:hidden justify-end">
        <UnifiedApptFilterPopover includeSearch />
      </AdminActionsGroup>
    </AdminPageHeaderBar>
  );
}

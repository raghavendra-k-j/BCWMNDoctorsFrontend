// features/patient/lab-records/header.tsx
import { FileText } from "lucide-react";
import {
  AdminPageHeaderBar,
  AdminTitleGroup,
  AdminActionsGroup,
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { SearchInput } from "@/ui/components/search-input";
import { usePatientLabRecordsStore } from "./store";
import { UnifiedLabRecordsFilterPopover } from "./filters";

export function LabRecordsHeader() {
  const store = usePatientLabRecordsStore();

  return (
    <AdminPageHeaderBar>
      <AdminTitleGroup>
        <AdminPageCrumb title="Medical Records History" icon={FileText} />
      </AdminTitleGroup>

      {/* DESKTOP VIEW */}
      <AdminActionsGroup className="hidden sm:flex flex-1 justify-end gap-3">
        <SearchInput
          className="w-full max-w-sm"
          placeholder="Search By report type or hospital/facility name"
          onTextChanged={(text) => store.changeSearchQuery(text)}
        />

        <UnifiedLabRecordsFilterPopover includeSearch={false} />
      </AdminActionsGroup>

      {/* MOBILE VIEW (search moved inside the popover) */}
      <AdminActionsGroup className="flex sm:hidden justify-end">
        <UnifiedLabRecordsFilterPopover includeSearch />
      </AdminActionsGroup>
    </AdminPageHeaderBar>
  );
}
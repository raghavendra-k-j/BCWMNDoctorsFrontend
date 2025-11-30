import { Observer } from "mobx-react-lite";
import { Calendar } from "lucide-react";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { SearchInput } from "@/ui/components/search-input";
import { useAppointmentStore } from "./context";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import { FilterPopover } from "./filters";

export function AppointmentHeader() {
  const store = useAppointmentStore();

  const statusOptions = ApptStatus.list.map(s => ({
    label: s.label,
    value: s.value,
  }));

  const paymentOptions = ApptPaymentStatus.list.map(s => ({
    label: s.label,
    value: s.value,
  }));

  return (
    <AdminHeaderContainer>
      <AdminPageTitle title="Appointments" icon={Calendar} />

      {/* Desktop */}
      <div className="hidden sm:flex items-center gap-3">
        <SearchInput
          placeholder="Search Doctor or Visit Type"
          onTextChanged={(text) => store.changeSearchText(text)}
        />

        <FilterPopover
          statusOptions={statusOptions}
          paymentOptions={paymentOptions}
          includeSearch={false}
        />
      </div>

      {/* Mobile */}
      <div className="flex sm:hidden items-center gap-2">
        <FilterPopover
          statusOptions={statusOptions}
          paymentOptions={paymentOptions}
          includeSearch
        />
      </div>
    </AdminHeaderContainer>
  );
}
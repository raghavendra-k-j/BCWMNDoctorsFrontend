import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { FilterButton } from "@/features/shared/components/button/filter-button";
import { SearchInput } from "@/ui/components/search-input";
import { SelectList, SelectListItem } from "@/ui/components/select-list";
import { Calendar } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useNavigate } from "react-router";
import { AppointmentStatus } from "@/domain/appointment/models/appointment-status";
import { useAppointmentsListStore } from "./context";
import { adminNewAppointmentRoute } from "@/features/shared/routes/admin-routes";
import { PaymentStatus } from "@/domain/payments/models/payment-status";
import { canCreateAppointment } from "@/domain/common/utils/permission-util";
import { useSessionStore } from "@/features/session/context";

export function Header() {
    const sessionStore = useSessionStore();
    const actor = sessionStore.adminUser;
    const store = useAppointmentsListStore();
    const navigate = useNavigate();
    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageTitle
                    title="Appointments"
                    icon={Calendar}
                />
            </AdminTitleGroup>
            <div className="flex items-center gap-3">
                <SearchInput
                    onTextChanged={(text) => {
                        store.changeSearchQuery(text);
                    }}
                />
                <FilterByStatusPopover />
                <FilterByPaymentStatusPopover />
                {canCreateAppointment(actor) && <CreateButton
                    onClick={() => navigate(adminNewAppointmentRoute)}
                    text="New Appointment"
                />}
            </div>
        </AdminPageHeaderBar>
    );
}

function FilterByPaymentStatusPopover() {
    const store = useAppointmentsListStore();

    return (
        <SelectList<PaymentStatus>
            dataSource={{
                type: "sync",
                options: PaymentStatus.list
            }}
            selectedOptionKeys={store.paymentStatus ? new Set([store.paymentStatus.value]) : new Set()}
            onOptionsConfirmed={(keys) => {
                const keyArray = Array.from(keys);
                if (keyArray.length === 0 || keyArray[0] === "null-payment-status") {
                    store.changePaymentStatus(null);
                } else {
                    const paymentStatus = PaymentStatus.fromValue(keyArray[0] as string);
                    store.changePaymentStatus(paymentStatus);
                }
            }}
            multiple={false}
            keyExtractor={(s) => s.value}
            itemRenderer={(paymentStatus, selectStore) => (
                <SelectListItem
                    key={paymentStatus.value}
                    label={paymentStatus.label}
                    item={paymentStatus}
                    store={selectStore}
                />
            )}
            heading="Select Payment Status"
            nullableOption={{
                label: "All Payment Status",
                key: "null-payment-status"
            }}
            trigger={
                <FilterButton className="max-w-48 w-48">
                    <Observer>
                        {() => <span>{store.paymentStatus ? store.paymentStatus.label : "All Payment Status"}</span>}
                    </Observer>
                </FilterButton>
            }
        />
    );
}

function FilterByStatusPopover() {
    const store = useAppointmentsListStore();

    return (
        <SelectList<AppointmentStatus>
            dataSource={{
                type: "sync",
                options: AppointmentStatus.list
            }}
            selectedOptionKeys={store.status ? new Set([store.status.value]) : new Set()}
            onOptionsConfirmed={(keys) => {
                const keyArray = Array.from(keys);
                if (keyArray.length === 0 || keyArray[0] === "null-status") {
                    store.changeStatus(null);
                } else {
                    const status = AppointmentStatus.fromValue(keyArray[0] as string);
                    store.changeStatus(status);
                }
            }}
            multiple={false}
            keyExtractor={(s) => s.value}
            itemRenderer={(status, selectStore) => (
                <SelectListItem
                    key={status.value}
                    label={status.label}
                    item={status}
                    store={selectStore}
                />
            )}
            heading="Select Appointment Status"
            nullableOption={{
                label: "All Status",
                key: "null-status"
            }}
            trigger={
                <FilterButton className="max-w-40 w-40">
                    <Observer>
                        {() => <span>{store.status ? store.status.label : "All Status"}</span>}
                    </Observer>
                </FilterButton>
            }
        />
    );
}
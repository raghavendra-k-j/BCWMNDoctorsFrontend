import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import { useAllApptsListStore } from "@/features/admin/apptmgmt/all-appts/store";
import { apptMgmtOldNamespace } from "@/i18n/namespaces";
import { MultipleSelectList, MultipleSelectListItem } from "@/ui/components/select-list";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { FilterButton } from "../../../shared/components/button/filter-button";

export function FilterByPaymentStatusPopover() {
    const { t } = useTranslation([apptMgmtOldNamespace]);
    const store = useAllApptsListStore();
    return (
        <Observer>
            {() => {
                return (<MultipleSelectList<ApptPaymentStatus>
                    options={ApptPaymentStatus.list}
                    selectedOptionKeys={new Set(store.paymentStatusFilterValues)}
                    onOptionsConfirmed={(keys) => {
                        const keyArray = Array.from(keys);
                        store.changePaymentStatusFilter(keyArray.map(k => k.toString()));
                    }}
                    keyExtractor={(status) => status.value}
                    itemRenderer={(status, isSelected, toggle) => (
                        <MultipleSelectListItem
                            key={status.value}
                            label={status.label}
                            isSelected={isSelected}
                            onToggle={toggle}
                        />
                    )}
                    heading={t('appt_payment_status_filter_heading')}
                    trigger={
                        <FilterButton className="max-w-32 w-32">
                            <Observer>
                                {() => {
                                    const selectedValues = store.paymentStatusFilterValues;
                                    const selectedCount = selectedValues.length;
                                    let label: string;

                                    if (selectedCount === 0) {
                                        label = t('appt_payment_status_filter_all');
                                    } else if (selectedCount === 1) {
                                        const status = ApptPaymentStatus.fromValue(selectedValues[0]);
                                        label = status?.label || selectedValues[0];
                                    } else {
                                        label = t('appt_payment_status_filter_selected_count', { count: selectedCount });
                                    }

                                    return <>{label}</>;
                                }}
                            </Observer>
                        </FilterButton>
                    }
                />);
            }}
        </Observer>
    );
}
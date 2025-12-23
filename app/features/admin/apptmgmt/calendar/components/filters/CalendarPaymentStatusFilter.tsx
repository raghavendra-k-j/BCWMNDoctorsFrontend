import React from 'react';
import { Observer } from 'mobx-react-lite';
import { CalendarViewContext } from '../../store';
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import { MultipleSelectList, MultipleSelectListItem } from "@/ui/components/select-list";
import { FilterButton } from "@/features/shared/components/button/filter-button";

export function CalendarPaymentStatusFilter() {
    const store = React.useContext(CalendarViewContext)!;

    return (
        <Observer>
            {() => (
                <MultipleSelectList<ApptPaymentStatus>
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
                    heading="Filter by Payment Status"
                    trigger={
                        <FilterButton className="max-w-32 w-32">
                            <Observer>
                                {() => {
                                    const selectedValues = store.paymentStatusFilterValues;
                                    const selectedCount = selectedValues.length;
                                    let label: string;

                                    if (selectedCount === 0) {
                                        label = "All Payment";
                                    } else if (selectedCount === 1) {
                                        const status = ApptPaymentStatus.fromValue(selectedValues[0]);
                                        label = status?.label || selectedValues[0];
                                    } else {
                                        label = `${selectedCount} selected`;
                                    }

                                    return <>{label}</>;
                                }}
                            </Observer>
                        </FilterButton>
                    }
                />
            )}
        </Observer>
    );
}

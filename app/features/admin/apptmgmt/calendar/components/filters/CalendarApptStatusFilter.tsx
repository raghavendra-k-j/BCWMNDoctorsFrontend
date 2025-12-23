import React from 'react';
import { Observer } from 'mobx-react-lite';
import { CalendarViewContext } from '../../store';
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { MultipleSelectList, MultipleSelectListItem } from "@/ui/components/select-list";
import { FilterButton } from "@/features/shared/components/button/filter-button";

export function CalendarApptStatusFilter() {
    const store = React.useContext(CalendarViewContext)!;

    return (
        <Observer>
            {() => (
                <MultipleSelectList<ApptStatus>
                    options={ApptStatus.list}
                    selectedOptionKeys={new Set(store.apptStatusFilterValues)}
                    onOptionsConfirmed={(keys) => {
                        const keyArray = Array.from(keys);
                        store.changeApptStatusFilter(keyArray.map(k => k.toString()));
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
                    heading="Filter by Appointment Status"
                    trigger={
                        <FilterButton className="max-w-32 w-32">
                            <Observer>
                                {() => {
                                    const selectedValues = store.apptStatusFilterValues;
                                    const selectedCount = selectedValues.length;
                                    let label: string;

                                    if (selectedCount === 0) {
                                        label = "All Statuses";
                                    } else if (selectedCount === 1) {
                                        const status = ApptStatus.fromValue(selectedValues[0]);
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

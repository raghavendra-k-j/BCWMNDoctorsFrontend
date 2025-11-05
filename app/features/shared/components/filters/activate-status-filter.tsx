import { commonNamespace } from "@/i18n/namespaces";
import { SelectList, SelectListItem } from "@/ui/components/select-list";
import { useTranslation } from "react-i18next";
import { FilterButton } from "../button/filter-button";
import { Observer } from "mobx-react-lite";


export type FilterByStatusProps = {
    isActive: () => boolean | null;
    onChange: (isActive: boolean | null) => void;
}


export function FilterByStatusPopover({ isActive, onChange }: FilterByStatusProps) {
    const { t } = useTranslation([commonNamespace]);

    const statusOptions = [
        { value: true, label: t('status_filter_active') },
        { value: false, label: t('status_filter_inactive') },
    ];

    const currentValue = isActive();

    return (
        <SelectList<{ value: boolean; label: string }>
            dataSource={{
                type: "sync",
                options: statusOptions
            }}
            selectedOptionKeys={currentValue !== null ? new Set([currentValue.toString()]) : new Set()}
            onOptionsConfirmed={(keys) => {
                const keyArray = Array.from(keys);
                if (keyArray.length === 0 || keyArray[0] === "null-status") {
                    onChange(null);
                } else {
                    const newIsActive = keyArray[0] === "true";
                    onChange(newIsActive);
                }
            }}
            multiple={false}
            keyExtractor={(s) => s.value.toString()}
            itemRenderer={(status, selectStore) => (
                <SelectListItem
                    key={status.value.toString()}
                    label={status.label}
                    item={status}
                    store={selectStore}
                />
            )}
            heading={t('status_filter_heading')}
            nullableOption={{
                label: t('status_filter_all_status'),
                key: "null-status"
            }}
            trigger={
                <FilterButton className="max-w-40 w-40">
                    <Observer>
                        {() => {
                            const current = isActive();
                            if (current === null) {
                                return <span>{t('status_filter_all_status')}</span>;
                            }
                            const statusOption = statusOptions.find(option => option.value === current);
                            return <span>{statusOption ? statusOption.label : t('status_filter_all_status')}</span>;
                        }}
                    </Observer>
                </FilterButton>
            }
        />
    );
}

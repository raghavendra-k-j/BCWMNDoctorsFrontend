import { commonNamespace } from "@/i18n/namespaces";
import { SingleSelectList, SingleSelectListItem } from "@/ui/components/select-list";
import { useTranslation } from "react-i18next";
import { FilterButton } from "../button/filter-button";
import { observer } from "mobx-react-lite";

export type FilterByStatusProps = {
    isActive: () => boolean | null;
    onChange: (isActive: boolean | null) => void;
}

export const FilterByStatusPopover = observer(({ isActive, onChange }: FilterByStatusProps) => {
    const { t } = useTranslation([commonNamespace]);

    const statusOptions = [
        { value: true, label: t('status_filter_active') },
        { value: false, label: t('status_filter_inactive') },
    ];

    const currentValue = isActive();

    return (
        <SingleSelectList<{ value: boolean; label: string }>
            options={statusOptions}
            selectedOptionKey={currentValue !== null ? currentValue.toString() : null}
            onOptionSelected={(key) => {
                if (key === null) {
                    onChange(null);
                } else {
                    const newIsActive = key === "true";
                    onChange(newIsActive);
                }
            }}
            keyExtractor={(status) => status.value.toString()}
            itemRenderer={(status, isSelected, onSelect) => (
                <SingleSelectListItem
                    key={status.value.toString()}
                    label={status.label}
                    isSelected={isSelected}
                    onSelect={onSelect}
                />
            )}
            heading={t('status_filter_heading')}
            allowClear={true}
            clearLabel={t('status_filter_all_status')}
            trigger={
                <FilterButton className="max-w-40 w-40">
                    {(() => {
                        const current = isActive();
                        if (current === null) {
                            return <span>{t('status_filter_all_status')}</span>;
                        }
                        const statusOption = statusOptions.find(option => option.value === current);
                        return <span>{statusOption ? statusOption.label : t('status_filter_all_status')}</span>;
                    })()}
                </FilterButton>
            }
        />
    );
});
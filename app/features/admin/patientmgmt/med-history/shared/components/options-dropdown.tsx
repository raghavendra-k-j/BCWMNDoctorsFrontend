import styles from './components.module.css';

export interface DropdownOption {
    key: string;
    label: string;
}

export interface OptionsDropdownProps {
    value: string | null;
    options: DropdownOption[];
    onChange: (optionKey: string) => void;
    disabled?: boolean;
}

export function OptionsDropdown({
    value,
    options,
    onChange,
    disabled = false,
}: OptionsDropdownProps) {
    const getClassName = () => {
        if (disabled) return styles.dropdownDisabled;
        if (value && value !== 'none') return styles.dropdownYes;
        if (value === 'none') return styles.dropdownNo;
        return styles.dropdownDefault;
    };

    return (
        <select
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            className={`${styles.dropdown} ${getClassName()}`}
        >
            <option value="">-</option>
            {options.map((opt) => (
                <option key={opt.key} value={opt.key}>
                    {opt.label}
                </option>
            ))}
        </select>
    );
}

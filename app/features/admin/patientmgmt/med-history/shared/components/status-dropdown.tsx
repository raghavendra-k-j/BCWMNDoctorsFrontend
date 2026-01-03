import styles from './components.module.css';

export interface StatusDropdownProps {
    value: 'Yes' | 'No' | null;
    onChange: (value: 'Yes' | 'No') => void;
    disabled?: boolean;
    variant?: 'status' | 'risk';
}

export function StatusDropdown({
    value,
    onChange,
    disabled = false,
    variant = 'status',
}: StatusDropdownProps) {
    const getClassName = () => {
        if (disabled) return styles.dropdownDisabled;
        if (value === 'Yes') {
            return variant === 'risk' ? styles.dropdownRisk : styles.dropdownYes;
        }
        if (value === 'No') return styles.dropdownNo;
        return styles.dropdownDefault;
    };

    return (
        <select
            value={value || ''}
            onChange={(e) => onChange(e.target.value as 'Yes' | 'No')}
            disabled={disabled}
            className={`${styles.dropdown} ${getClassName()}`}
        >
            <option value="">-</option>
            <option value="Yes">Yes</option>
            <option value="No">No</option>
        </select>
    );
}

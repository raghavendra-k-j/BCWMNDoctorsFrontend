import styles from './components.module.css';

export interface InlineTextFieldProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
}

export function InlineTextField({
    value,
    onChange,
    placeholder = '',
    disabled = false,
}: InlineTextFieldProps) {
    return (
        <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            disabled={disabled}
            className={`${styles.inlineInput} ${disabled ? styles.inlineInputDisabled : ''}`}
        />
    );
}

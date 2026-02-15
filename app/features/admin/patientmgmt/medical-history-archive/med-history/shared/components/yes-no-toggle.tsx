import styles from './components.module.css';

export interface YesNoToggleProps {
    label: string;
    value: boolean | null;
    onChange: (value: boolean) => void;
}

export function YesNoToggle({ label, value, onChange }: YesNoToggleProps) {
    return (
        <div className={styles.yesNoContainer}>
            <span className={styles.yesNoLabel}>{label}</span>
            <button
                onClick={() => onChange(true)}
                className={`${styles.toggleButton} ${value === true ? styles.toggleYesActive : ''}`}
            >
                Yes
            </button>
            <button
                onClick={() => onChange(false)}
                className={`${styles.toggleButton} ${value === false ? styles.toggleNoActive : ''}`}
            >
                No
            </button>
        </div>
    );
}

interface TextAreaProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
    rows?: number;
}

export function TextArea({ value, onChange, placeholder, disabled, rows = 3 }: TextAreaProps) {
    return (
        <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            disabled={disabled}
            rows={rows}
            className="w-full px-2 py-1 border rounded resize-y"
        />
    );
}

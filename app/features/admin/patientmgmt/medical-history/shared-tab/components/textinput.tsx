interface TextInputProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
}

export function TextInput({ value, onChange, placeholder, disabled }: TextInputProps) {
    return (
        <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            disabled={disabled}
            className="w-full px-2 py-1 text-sm border border-default text-default placeholder:text-tertiary bg-surface focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-1 disabled:border-neutral-200 disabled:bg-neutral-100 disabled:text-neutral-400 disabled:placeholder:text-neutral-300 disabled:cursor-not-allowed transition-colors"
        />
    );
}

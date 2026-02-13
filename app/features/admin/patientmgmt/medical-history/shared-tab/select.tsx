interface SelectProps {
    options: string[];
    value: string | string[];
    onChange: (value: string | string[]) => void;
    placeholder?: string;
    disabled?: boolean;
    multiple?: boolean;
}

export function Select({ options, value, onChange, placeholder, disabled, multiple = false }: SelectProps) {
    if (multiple) {
        const values = Array.isArray(value) ? value : [];
        return (
            <select
                multiple
                value={values}
                onChange={(e) => {
                    const selected = Array.from(e.target.selectedOptions, opt => opt.value);
                    onChange(selected);
                }}
                disabled={disabled}
                className="w-full px-2 py-1 border rounded"
            >
                {options.map((option) => (
                    <option key={option} value={option}>
                        {option}
                    </option>
                ))}
            </select>
        );
    }

    const singleValue = typeof value === "string" ? value : "";
    return (
        <select
            value={singleValue}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            className="w-full px-2 py-1 border rounded"
        >
            <option value="">{placeholder || "Select..."}</option>
            {options.map((option) => (
                <option key={option} value={option}>
                    {option}
                </option>
            ))}
        </select>
    );
}

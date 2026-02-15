import TextareaAutosize from "react-textarea-autosize";

interface TextAreaProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
    minRows?: number;
    maxRows?: number;
}

export function TextArea({ value, onChange, placeholder, disabled, minRows = 2, maxRows }: TextAreaProps) {
    return (
        <TextareaAutosize
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            disabled={disabled}
            minRows={minRows}
            maxRows={maxRows}
            className="w-full px-2 py-1 text-sm border border-default text-default placeholder:text-tertiary bg-surface focus:outline-none focus:ring-2 focus:ring-primary-400 focus:ring-offset-1 disabled:border-neutral-200 disabled:bg-neutral-100 disabled:text-neutral-400 disabled:placeholder:text-neutral-300 disabled:cursor-not-allowed resize-none transition-colors"
        />
    );
}

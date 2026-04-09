export type FieldValidator<T> = (value: T) => string | null;

export type FieldStateOptions<T> = {
    validator?: FieldValidator<T>;
    warningValidator?: FieldValidator<T>;
    disabled?: boolean;
};

export type ValidationTrigger = 'change' | 'blur';
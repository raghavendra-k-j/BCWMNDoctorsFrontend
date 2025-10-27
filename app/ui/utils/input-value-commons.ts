export type ValidatorFn<T> = (value: T) => string | null;

export type InputValueOptions<T> = {
    validator?: ValidatorFn<T>;
};

export interface DebounceOptions {
    callback: () => void;
    delay?: number;
}

export interface DebouncedFn {
    (): void;
    cancel: () => void;
}

export function debounce(options: DebounceOptions): DebouncedFn {
    const { callback, delay = 500 } = options;
    let timeoutId: NodeJS.Timeout | null = null;

    const debouncedFn = () => {
        if (timeoutId) {
            clearTimeout(timeoutId);
        }
        timeoutId = setTimeout(callback, delay);
    };

    debouncedFn.cancel = () => {
        if (timeoutId) {
            clearTimeout(timeoutId);
            timeoutId = null;
        }
    };

    return debouncedFn;
}

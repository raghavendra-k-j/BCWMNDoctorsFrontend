export interface DebounceOptions {
    callback: () => void;
    delay?: number;
}

export function debounce(options: DebounceOptions): () => void {
    const { callback, delay = 500 } = options;
    let timeoutId: NodeJS.Timeout | null = null;

    return () => {
        if (timeoutId) {
            clearTimeout(timeoutId);
        }
        timeoutId = setTimeout(callback, delay);
    };
}

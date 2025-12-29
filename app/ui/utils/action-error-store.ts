import type { AppError } from "@/core/error/app-error";
import { action, makeObservable, observable } from "mobx";

export interface QueuedError {
    error: AppError;
    onRetry?: () => void;
}

/**
 * Manages a queue of action errors that can be displayed in a modal.
 * Supports multiple errors queued up, displaying one at a time.
 */
export class ActionErrorStore {
    private _errors: QueuedError[] = [];

    constructor() {
        makeObservable<ActionErrorStore, '_errors'>(this, {
            _errors: observable.shallow,
            pushError: action,
            dismissError: action,
            clearAll: action,
        });
    }

    /** Current error to display (first in queue) */
    get currentError(): QueuedError | null {
        return this._errors.length > 0 ? this._errors[0] : null;
    }

    /** Whether there's an error to display */
    get hasError(): boolean {
        return this._errors.length > 0;
    }

    /** Number of errors in queue */
    get errorCount(): number {
        return this._errors.length;
    }

    /** Push a new error to the queue */
    pushError(error: AppError, onRetry?: () => void) {
        this._errors.push({ error, onRetry });
    }

    /** Dismiss the current error (removes from queue) */
    dismissError() {
        if (this._errors.length > 0) {
            this._errors.shift();
        }
    }

    /** Retry the current error's action and dismiss */
    retryAndDismiss() {
        const current = this.currentError;
        if (current?.onRetry) {
            current.onRetry();
        }
        this.dismissError();
    }

    /** Clear all errors */
    clearAll() {
        this._errors = [];
    }
}

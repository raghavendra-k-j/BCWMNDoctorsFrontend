import { cn } from "@/ui/utils/cn";
import { AlertCircle, AlertTriangle, CheckCircle, Info, Loader2, X } from "lucide-react";
import type { ReactElement, ReactNode } from "react";
import { toast as sonnerToast } from "sonner";

/**
 * Toast variant types that define the visual style of the toast
 */
export type ToastVariant = "success" | "error" | "warning" | "info" | "loading";

/**
 * Toast position options
 */
export type ToastPosition =
    | "top-left"
    | "top-center"
    | "top-right"
    | "bottom-left"
    | "bottom-center"
    | "bottom-right";

/**
 * Toast ID type - can be string or number, returned from all toast functions
 */
export type ToastId = string | number;

/**
 * Action button configuration
 */
export interface ToastAction {
    label: string;
    onClick: () => void;
}

/**
 * Options for all toast types
 */
export interface ToastOptions {
    /** Custom toast ID. If not provided, one will be generated */
    id?: ToastId;
    /** Duration in milliseconds. Set to Infinity for persistent toasts */
    duration?: number;
    /** Position of the toast on screen */
    position?: ToastPosition;
    /** Description text shown below the title */
    description?: ReactNode;
    /** Primary action button */
    action?: ToastAction;
    /** Cancel/secondary action button */
    cancel?: ToastAction;
    /** Callback when toast is dismissed */
    onDismiss?: (toastId: ToastId) => void;
    /** Callback when toast is auto-closed (not manually dismissed) */
    onAutoClose?: (toastId: ToastId) => void;
    /** Whether the toast can be closed by the user */
    dismissible?: boolean;
    /** Rich colors mode for more vibrant styling */
    unstyled?: boolean;
    /** Additional CSS class names */
    className?: string;
    /** Icon to display - overrides default variant icon */
    icon?: ReactNode;
}

/**
 * Promise toast options
 */
export interface PromiseToastOptions<T> {
    loading: string | ReactNode;
    success: string | ((data: T) => string | ReactNode);
    error: string | ((error: unknown) => string | ReactNode);
    description?: string;
    /** Duration for success/error state */
    duration?: number;
    position?: ToastPosition;
    /** Callback when promise resolves */
    onSuccess?: (data: T) => void;
    /** Callback when promise rejects */
    onError?: (error: unknown) => void;
}

/**
 * Variant configuration including colors, icons, and styles
 */
const variantConfig: Record<
    ToastVariant,
    {
        icon: ReactNode;
        containerClass: string;
        iconContainerClass: string;
        iconClass: string;
        titleClass: string;
        borderClass: string;
    }
> = {
    success: {
        icon: <CheckCircle className="size-[18px]" strokeWidth={2} />,
        containerClass: "bg-emerald-50 dark:bg-emerald-950/40",
        iconContainerClass: "bg-emerald-100 dark:bg-emerald-900/50",
        iconClass: "text-emerald-600 dark:text-emerald-400",
        titleClass: "text-emerald-900 dark:text-emerald-100",
        borderClass: "border-emerald-200/80 dark:border-emerald-800/50",
    },
    error: {
        icon: <AlertCircle className="size-[18px]" strokeWidth={2} />,
        containerClass: "bg-rose-50 dark:bg-rose-950/40",
        iconContainerClass: "bg-rose-100 dark:bg-rose-900/50",
        iconClass: "text-rose-600 dark:text-rose-400",
        titleClass: "text-rose-900 dark:text-rose-100",
        borderClass: "border-rose-200/80 dark:border-rose-800/50",
    },
    warning: {
        icon: <AlertTriangle className="size-[18px]" strokeWidth={2} />,
        containerClass: "bg-amber-50 dark:bg-amber-950/40",
        iconContainerClass: "bg-amber-100 dark:bg-amber-900/50",
        iconClass: "text-amber-600 dark:text-amber-400",
        titleClass: "text-amber-900 dark:text-amber-100",
        borderClass: "border-amber-200/80 dark:border-amber-800/50",
    },
    info: {
        icon: <Info className="size-[18px]" strokeWidth={2} />,
        containerClass: "bg-sky-50 dark:bg-sky-950/40",
        iconContainerClass: "bg-sky-100 dark:bg-sky-900/50",
        iconClass: "text-sky-600 dark:text-sky-400",
        titleClass: "text-sky-900 dark:text-sky-100",
        borderClass: "border-sky-200/80 dark:border-sky-800/50",
    },
    loading: {
        icon: <Loader2 className="size-[18px] animate-spin" strokeWidth={2} />,
        containerClass: "bg-slate-50 dark:bg-slate-900/40",
        iconContainerClass: "bg-slate-100 dark:bg-slate-800/50",
        iconClass: "text-slate-600 dark:text-slate-400",
        titleClass: "text-slate-900 dark:text-slate-100",
        borderClass: "border-slate-200/80 dark:border-slate-700/50",
    },
};

/**
 * Custom Toast Component with premium styling
 */
interface ToastComponentProps {
    variant: ToastVariant;
    message: ReactNode;
    description?: ReactNode;
    action?: ToastAction;
    cancel?: ToastAction;
    onDismiss?: () => void;
    dismissible?: boolean;
    icon?: ReactNode;
}

export function ToastComponent({
    variant,
    message,
    description,
    action,
    cancel,
    onDismiss,
    dismissible = true,
    icon,
}: ToastComponentProps) {
    const config = variantConfig[variant];

    return (
        <div
            className={cn(
                "group relative flex items-start gap-3 px-4 py-3.5",
                "w-[360px] max-w-[calc(100vw-2rem)]",
                config.containerClass,
                "border",
                config.borderClass,
                "rounded-lg",
                "shadow-lg shadow-black/5 dark:shadow-black/20",
                "transition-all duration-200 ease-out",
                "animate-in slide-in-from-top-2 fade-in-0 duration-200"
            )}
        >
            {/* Icon */}
            <div
                className={cn(
                    "size-8 rounded-lg flex items-center justify-center shrink-0",
                    config.iconContainerClass,
                    config.iconClass
                )}
            >
                {icon ?? config.icon}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0 space-y-1">
                {/* Message */}
                <p className={cn(
                    "text-sm font-medium leading-snug",
                    config.titleClass
                )}>
                    {message}
                </p>

                {/* Description */}
                {description && (
                    <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                        {description}
                    </p>
                )}

                {/* Actions */}
                {(action || cancel) && (
                    <div className="flex items-center gap-2 pt-2">
                        {action && (
                            <button
                                onClick={action.onClick}
                                className={cn(
                                    "px-3 py-1.5 text-xs font-semibold rounded-md",
                                    "bg-gray-900 dark:bg-white",
                                    "text-white dark:text-gray-900",
                                    "shadow-sm",
                                    "transition-all duration-150 cursor-pointer",
                                    "hover:opacity-90 active:scale-[0.98]",
                                    "focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-1"
                                )}
                            >
                                {action.label}
                            </button>
                        )}
                        {cancel && (
                            <button
                                onClick={cancel.onClick}
                                className={cn(
                                    "px-3 py-1.5 text-xs font-medium rounded-md",
                                    "bg-white/60 dark:bg-gray-800/60",
                                    "text-gray-700 dark:text-gray-300",
                                    "border border-gray-200 dark:border-gray-700",
                                    "transition-all duration-150 cursor-pointer",
                                    "hover:bg-gray-100 dark:hover:bg-gray-700",
                                    "focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-1"
                                )}
                            >
                                {cancel.label}
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Dismiss Button */}
            {dismissible && (
                <button
                    onClick={onDismiss}
                    className={cn(
                        "p-1 rounded-md shrink-0",
                        "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300",
                        "hover:bg-black/5 dark:hover:bg-white/10",
                        "opacity-0 group-hover:opacity-100",
                        "transition-all duration-150 cursor-pointer",
                        "focus:outline-none focus:opacity-100"
                    )}
                    aria-label="Dismiss"
                >
                    <X className="size-4" strokeWidth={2} />
                </button>
            )}
        </div>
    );
}

/**
 * Creates a custom toast with the specified variant
 */
function createToast(
    variant: ToastVariant,
    message: ReactNode,
    options?: ToastOptions
): ToastId {
    const toastId = options?.id ?? `toast-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

    sonnerToast.custom(
        (t) => (
            <ToastComponent
                variant={variant}
                message={message}
                description={options?.description}
                action={
                    options?.action
                        ? {
                            label: options.action.label,
                            onClick: () => {
                                options.action?.onClick();
                                sonnerToast.dismiss(t);
                            },
                        }
                        : undefined
                }
                cancel={
                    options?.cancel
                        ? {
                            label: options.cancel.label,
                            onClick: () => {
                                options.cancel?.onClick();
                                sonnerToast.dismiss(t);
                            },
                        }
                        : undefined
                }
                onDismiss={() => {
                    sonnerToast.dismiss(t);
                    options?.onDismiss?.(t);
                }}
                dismissible={options?.dismissible ?? true}
                icon={options?.icon}
            />
        ),
        {
            id: toastId,
            duration: options?.duration,
            position: options?.position,
            onAutoClose: options?.onAutoClose
                ? () => options.onAutoClose?.(toastId)
                : undefined,
            onDismiss: options?.onDismiss
                ? () => options.onDismiss?.(toastId)
                : undefined,
            unstyled: true,
            className: options?.className,
        }
    );

    return toastId;
}

// ============================================================================
// Public Toast Functions
// ============================================================================

/**
 * Show a success toast notification
 * @param message - The message to display
 * @param options - Optional configuration
 * @returns Toast ID for programmatic control
 */
export function successToast(message: ReactNode, options?: ToastOptions): ToastId {
    return createToast("success", message, options);
}

/**
 * Show an error toast notification
 * @param message - The message to display
 * @param options - Optional configuration
 * @returns Toast ID for programmatic control
 */
export function errorToast(message: ReactNode, options?: ToastOptions): ToastId {
    return createToast("error", message, {
        duration: 6000, // Errors stay longer by default
        ...options,
    });
}

/**
 * Show a warning toast notification
 * @param message - The message to display
 * @param options - Optional configuration
 * @returns Toast ID for programmatic control
 */
export function warningToast(message: ReactNode, options?: ToastOptions): ToastId {
    return createToast("warning", message, options);
}

/**
 * Show an info toast notification
 * @param message - The message to display
 * @param options - Optional configuration
 * @returns Toast ID for programmatic control
 */
export function infoToast(message: ReactNode, options?: ToastOptions): ToastId {
    return createToast("info", message, options);
}

/**
 * Show a loading toast notification
 * @param message - The message to display
 * @param options - Optional configuration
 * @returns Toast ID for programmatic control
 */
export function loadingToast(message: ReactNode, options?: ToastOptions): ToastId {
    return createToast("loading", message, {
        duration: Infinity, // Loading toasts don't auto-dismiss
        dismissible: false,
        ...options,
    });
}

/**
 * Show a toast for a promise, automatically transitioning between loading, success, and error states
 * @param promise - The promise to track
 * @param options - Configuration for each state
 * @returns The promise result
 */
export async function promiseToast<T>(
    promise: Promise<T>,
    options: PromiseToastOptions<T>
): Promise<T> {
    const toastId = loadingToast(options.loading, {
        description: options.description,
        position: options.position,
    });

    try {
        const result = await promise;
        const successMessage =
            typeof options.success === "function"
                ? options.success(result)
                : options.success;

        dismissToast(toastId);
        successToast(successMessage, {
            duration: options.duration,
            position: options.position,
        });

        options.onSuccess?.(result);
        return result;
    } catch (error) {
        const errorMessage =
            typeof options.error === "function"
                ? options.error(error)
                : options.error;

        dismissToast(toastId);
        errorToast(errorMessage, {
            duration: options.duration,
            position: options.position,
        });

        options.onError?.(error);
        throw error;
    }
}

/**
 * Update an existing toast with new content
 * @param id - The toast ID to update
 * @param variant - The new variant
 * @param message - The new message
 * @param options - Optional configuration
 */
export function updateToast(
    id: ToastId,
    variant: ToastVariant,
    message: ReactNode,
    options?: ToastOptions
): void {
    dismissToast(id);
    createToast(variant, message, { ...options, id });
}

/**
 * Dismiss a specific toast by ID
 * @param id - The toast ID to dismiss
 */
export function dismissToast(id?: ToastId): void {
    if (id) {
        sonnerToast.dismiss(id);
    }
}

/**
 * Dismiss all currently visible toasts
 */
export function dismissAllToasts(): void {
    sonnerToast.dismiss();
}

/**
 * Custom toast for advanced use cases
 * @param render - Render function that receives the toast ID
 * @param options - Optional configuration
 * @returns Toast ID for programmatic control
 */
export function customToast(
    render: (id: ToastId) => ReactElement,
    options?: Omit<ToastOptions, "description" | "action" | "cancel" | "icon">
): ToastId {
    const toastId = options?.id ?? `toast-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

    sonnerToast.custom((t) => render(t), {
        id: toastId,
        duration: options?.duration,
        position: options?.position,
        onAutoClose: options?.onAutoClose
            ? () => options.onAutoClose?.(toastId)
            : undefined,
        onDismiss: options?.onDismiss
            ? () => options.onDismiss?.(toastId)
            : undefined,
        unstyled: true,
        className: options?.className,
    });

    return toastId;
}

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
    description?: ReactNode | string[];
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
 * Variant configuration with filled/solid background colors for premium toast styling.
 * Uses darker icon containers (700 shades) for visual separation.
 */
const variantConfig: Record<
    ToastVariant,
    {
        icon: ReactNode;
        containerClass: string;
        iconContainerClass: string;
        iconClass: string;
        textClass: string;
        descriptionClass: string;
        actionButtonClass: string;
        cancelButtonClass: string;
        closeButtonClass: string;
    }
> = {
    success: {
        icon: <CheckCircle className="size-[18px]" strokeWidth={2} />,
        containerClass: "bg-emerald-600 dark:bg-emerald-600",
        iconContainerClass: "bg-emerald-700 dark:bg-emerald-800",
        iconClass: "text-white",
        textClass: "text-white",
        descriptionClass: "text-white/90",
        actionButtonClass: "bg-white text-gray-900 hover:bg-gray-100 focus:ring-white/50",
        cancelButtonClass: "bg-white/20 text-white hover:bg-white/30 focus:ring-white/50",
        closeButtonClass: "text-white/70 hover:text-white hover:bg-white/15",
    },
    error: {
        icon: <AlertCircle className="size-[18px]" strokeWidth={2} />,
        containerClass: "bg-rose-600 dark:bg-rose-600",
        iconContainerClass: "bg-rose-700 dark:bg-rose-800",
        iconClass: "text-white",
        textClass: "text-white",
        descriptionClass: "text-white/90",
        actionButtonClass: "bg-white text-gray-900 hover:bg-gray-100 focus:ring-white/50",
        cancelButtonClass: "bg-white/20 text-white hover:bg-white/30 focus:ring-white/50",
        closeButtonClass: "text-white/70 hover:text-white hover:bg-white/15",
    },
    warning: {
        icon: <AlertTriangle className="size-[18px]" strokeWidth={2} />,
        containerClass: "bg-amber-500 dark:bg-amber-500",
        iconContainerClass: "bg-amber-600 dark:bg-amber-600",
        iconClass: "text-white",
        textClass: "text-white",
        descriptionClass: "text-white/90",
        actionButtonClass: "bg-white text-gray-900 hover:bg-gray-100 focus:ring-white/50",
        cancelButtonClass: "bg-white/20 text-white hover:bg-white/30 focus:ring-white/50",
        closeButtonClass: "text-white/70 hover:text-white hover:bg-white/15",
    },
    info: {
        icon: <Info className="size-[18px]" strokeWidth={2} />,
        containerClass: "bg-sky-600 dark:bg-sky-600",
        iconContainerClass: "bg-sky-700 dark:bg-sky-800",
        iconClass: "text-white",
        textClass: "text-white",
        descriptionClass: "text-white/90",
        actionButtonClass: "bg-white text-gray-900 hover:bg-gray-100 focus:ring-white/50",
        cancelButtonClass: "bg-white/20 text-white hover:bg-white/30 focus:ring-white/50",
        closeButtonClass: "text-white/70 hover:text-white hover:bg-white/15",
    },
    loading: {
        icon: <Loader2 className="size-[18px] animate-spin" strokeWidth={2} />,
        containerClass: "bg-slate-600 dark:bg-slate-700",
        iconContainerClass: "bg-slate-800 dark:bg-slate-900",
        iconClass: "text-white",
        textClass: "text-white",
        descriptionClass: "text-white/90",
        actionButtonClass: "bg-white text-gray-900 hover:bg-gray-100 focus:ring-white/50",
        cancelButtonClass: "bg-white/20 text-white hover:bg-white/30 focus:ring-white/50",
        closeButtonClass: "text-white/70 hover:text-white hover:bg-white/15",
    },
};

/**
 * Premium toast component with filled backgrounds and vertically centered content.
 * Centers title when no description is present for cleaner single-line toasts.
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
    const hasDescription = Boolean(description);
    const hasActions = Boolean(action || cancel);

    return (
        <div
            className={cn(
                "group relative flex gap-3 px-4 py-3.5",
                "w-[360px] max-w-[calc(100vw-2rem)]",
                config.containerClass,
                "rounded-md",
                "shadow-lg shadow-black/15 dark:shadow-black/30",
                "transition-all duration-200 ease-out",
                "animate-in slide-in-from-top-2 fade-in-0 duration-200",
                // Center items vertically when there's no description or actions
                hasDescription || hasActions ? "items-start" : "items-center"
            )}
        >
            {/* Icon with darker background for separation */}
            <div
                className={cn(
                    "size-8 rounded-md flex items-center justify-center shrink-0",
                    config.iconContainerClass,
                    config.iconClass
                )}
            >
                {icon ?? config.icon}
            </div>

            {/* Content */}
            <div className={cn(
                "flex-1 min-w-0",
                hasDescription || hasActions ? "space-y-1" : ""
            )}>
                {/* Message */}
                <p className={cn(
                    "leading-snug text-base font-bold",
                    config.textClass
                )}>
                    {message}
                </p>

                {/* Description */}
                {description && (
                    <div className={cn(
                        "text-base leading-relaxed",
                        config.descriptionClass
                    )}>
                        {description}
                    </div>
                )}

                {/* Actions */}
                {hasActions && (
                    <div className="flex items-center gap-2 pt-1.5">
                        {action && (
                            <button
                                onClick={action.onClick}
                                className={cn(
                                    "px-3 py-1.5 text-xs font-semibold rounded-md",
                                    "shadow-sm",
                                    "transition-all duration-150 cursor-pointer",
                                    "active:scale-[0.98]",
                                    "focus:outline-none focus:ring-2",
                                    config.actionButtonClass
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
                                    "transition-all duration-150 cursor-pointer",
                                    "focus:outline-none focus:ring-2",
                                    config.cancelButtonClass
                                )}
                            >
                                {cancel.label}
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Dismiss Button - white for visibility on colored backgrounds */}
            {dismissible && (
                <button
                    onClick={onDismiss}
                    className={cn(
                        "p-1 rounded-md shrink-0",
                        "transition-all duration-150 cursor-pointer",
                        "focus:outline-none",
                        config.closeButtonClass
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
 * @param message - The message to display, or an array of error messages
 * @param options - Optional configuration
 * @returns Toast ID for programmatic control
 */
export function errorToast(message: ReactNode | string[], options?: ToastOptions): ToastId {
    let displayMessage = message as ReactNode;
    let description = options?.description as ReactNode | undefined;

    // Handle when an array of strings is passed as the message
    if (Array.isArray(message) && message.length > 0 && typeof message[0] === "string") {
        displayMessage = "Something went wrong";
        description = (
            <ul className="list-disc pl-4 space-y-1">
                {message.map((msg, index) => (
                    <li key={index} className="text-sm">{msg}</li>
                ))}
            </ul>
        );
    }
    // Handle when an array of strings is passed as the description
    else if (Array.isArray(options?.description) && options.description.length > 0 && typeof options.description[0] === "string") {
        description = (
            <ul className="list-disc pl-4 space-y-1">
                {(options.description as string[]).map((msg, index) => (
                    <li key={index} className="text-sm">{msg}</li>
                ))}
            </ul>
        );
    }

    return createToast("error", displayMessage, {
        duration: 6000, // Errors stay longer by default
        ...options,
        description,
    });
}

/**
 * Show a consistent validation error toast with a bulleted list of error messages.
 * Automatically picks the heading:
 *   - "Fill all the mandatory fields" — when any error ends with "is Required"
 *   - "Please Fix the Following" — for format / logic errors
 * @param errors - Array of error message strings to display
 * @param options - Optional toast configuration
 * @returns Toast ID for programmatic control
 */
export function validationErrorToast(errors: string[], options?: ToastOptions): ToastId {
    const header ="Please Fix the Following";

    const description = (
        <ul className="list-disc list-inside space-y-1 mt-0.5">
            {errors.map((msg, idx) => (
                <li key={idx} className="text-sm">{msg}</li>
            ))}
        </ul>
    );

    return createToast("error", header, {
        duration: 10000,
        description,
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

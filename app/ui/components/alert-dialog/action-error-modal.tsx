import { Observer } from "mobx-react-lite";
import { AppErrorModal } from "@/ui/components/alert-dialog/app-error-modal";
import type { ActionErrorStore } from "@/ui/utils/action-error-store";

interface ActionErrorModalProps {
    store: ActionErrorStore;
}

/**
 * A modal that displays errors from an ActionErrorStore queue.
 * Automatically shows the current error and handles dismiss/retry.
 */
export function ActionErrorModal({ store }: ActionErrorModalProps) {
    return (
        <Observer>
            {() => {
                const current = store.currentError;
                if (!current) {
                    return null;
                }
                return (
                    <AppErrorModal
                        open={true}
                        onOpenChange={(open) => !open && store.dismissError()}
                        error={current.error}
                        onRetry={current.onRetry ? () => store.retryAndDismiss() : undefined}
                        onDismiss={() => store.dismissError()}
                    />
                );
            }}
        </Observer>
    );
}

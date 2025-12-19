import { successToast, errorToast, type ToastId } from "@/ui/components/toast";

export async function copyToClipboard(text: string, {message}: {message?: string} = {}): Promise<ToastId | undefined> {
    try {
        await navigator.clipboard.writeText(text);
        if (message) {
            return successToast(message);
        }
        return undefined;
    } catch (error) {
        return errorToast("Failed to copy to clipboard");
    }
}

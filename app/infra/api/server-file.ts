import { appEnv } from "@/core/config/app-env";

export function serverFileUrl(relativeURL: string): string {
    const finalURL = `${appEnv.apiUrl}/${relativeURL}`;
    return finalURL;
}

export function serverFileUrlSafe(relativeURL: string | null | undefined): string | null {
    if (!relativeURL) {
        return null;
    }
    return serverFileUrl(relativeURL);
}
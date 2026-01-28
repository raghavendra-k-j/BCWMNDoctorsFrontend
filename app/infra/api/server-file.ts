import { appEnv } from "@/core/config/app-env";

export function serverFileUrl(url: string): string {
    if (url.startsWith('http://') || url.startsWith('https://')) {
        return url;
    }
    const finalURL = `${appEnv.apiUrl}/${url}`;
    return finalURL;
}

export function serverFileUrlSafe(relativeURL: string | null | undefined): string | null {
    if (!relativeURL) {
        return null;
    }
    return serverFileUrl(relativeURL);
}
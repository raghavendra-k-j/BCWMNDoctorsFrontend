import { appEnv } from "@/core/config/app-env";
import { logger } from "@/core/utils/logger";

export function serverFileUrl(relativeURL: string): string {
    const finalURL = `${appEnv.apiUrl}${relativeURL}`;
    logger.info(`Resolved server file URL: ${finalURL}`);
    return finalURL;
}
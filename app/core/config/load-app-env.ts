import { AppError } from '../error/app-error';
import { toAppError } from '../error/app-error-factory';
import { ResEither } from '../utils/res-either';
import type { AppEnvProps } from './app-env';

/* 
Loads the env file from the client's public directory or a remote URL.
*/
export async function loadAppEnvJsonFile(url: string): Promise<ResEither<AppError, AppEnvProps>> {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to fetch env from ${url}: ${response.statusText}`);
        }
        const envJson: AppEnvProps = await response.json();
        return ResEither.data(envJson);
    }
    catch (error) {
        return ResEither.error(toAppError(error));
    }
}
import { AppError } from '../error/app-error';
import { ResEither } from '../utils/res-either';
import type { AppEnvProps } from './app-env';

export async function loadAppEnvJsonFile(url: string): Promise<ResEither<AppError, AppEnvProps>> {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to fetch env from ${url}: ${response.statusText}`);
        }
        const envJson: AppEnvProps = await response.json();
        console.log("Loaded app env:", envJson);
        return ResEither.data(envJson);
    }
    catch (error) {
        return ResEither.error(AppError.fromAny(error));
    }
}
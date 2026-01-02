import type { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { parseAccountSetupPolicy, type AccountSetupPolicy } from "@/domain/common/models/account-setup-policy";
import { parseAccountSetupStatus, type AccountSetupStatus } from "@/domain/common/models/account-setup-status";
import { acceptConsentEndpoint, getAccountSetupPolicyEndpoint, getAccountSetupStatusEndpoint, refreshAccountSetupStatusEndpoint, resetAccountSetupEndpoint, skipDoctorProfileSetupEndpoint, skipEmailVerificationEndpoint } from "@/features/shared/endpoints/account-setup";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";

/// Retrieves the account setup status for the current user 
export async function getAccountSetupStatus(): Promise<ResEither<AppError, AccountSetupStatus>> {
    try {
        const response = await api.client.get(getAccountSetupStatusEndpoint);
        const data = parseAccountSetupStatus(response.data);
        return ResEither.data(data);
    }
    catch (error) {
        logger.error("Failed to get account setup status:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/// Retrieves the account setup policy for the current user 
export async function getAccountSetupPolicy(): Promise<ResEither<AppError, AccountSetupPolicy>> {
    try {
        const response = await api.client.get(getAccountSetupPolicyEndpoint);
        const data = parseAccountSetupPolicy(response.data);
        return ResEither.data(data);
    }
    catch (error) {
        logger.error("Failed to get account setup policy:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/// Accepts the consent for the current user 
export async function acceptConsent(): Promise<ResEither<AppError, void>> {
    try {
        await api.client.post(acceptConsentEndpoint);
        return ResEither.data(undefined);
    }
    catch (error) {
        logger.error("Failed to accept consent:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


/// Refreshes the account setup status for the current user 
export async function refreshAccountSetupStatus(): Promise<ResEither<AppError, AccountSetupStatus>> {
    try {
        const response = await api.client.post(refreshAccountSetupStatusEndpoint);
        const data = parseAccountSetupStatus(response.data);
        return ResEither.data(data);
    }
    catch (error) {
        logger.error("Failed to refresh account setup status:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


export async function resetAccountSetup(): Promise<ResEither<AppError, void>> {
    try {
        await api.client.post(resetAccountSetupEndpoint);
        return ResEither.data(undefined);
    }
    catch (error) {
        logger.error("Failed to reset account setup:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


/// Skips email verification for the current user (only allowed if policy.required is false)
export async function skipEmailVerification(): Promise<ResEither<AppError, void>> {
    try {
        await api.client.post(skipEmailVerificationEndpoint);
        return ResEither.data(undefined);
    }
    catch (error) {
        logger.error("Failed to skip email verification:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

/// Skips doctor profile setup for the current user
export async function skipDoctorProfileSetup(): Promise<ResEither<AppError, void>> {
    try {
        await api.client.post(skipDoctorProfileSetupEndpoint);
        return ResEither.data(undefined);
    }
    catch (error) {
        logger.error("Failed to skip doctor profile setup:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
import { AppError } from '@/core/error/app-error';
import { logger } from '@/core/utils/logger';
import { ResEither } from '@/core/utils/res-either';
import { api } from '@/infra/api/api';
import { parseApiError } from '@/infra/api/api-error-utils';
import { medicalHistoryMasterDrugAllergiesEndpoint, medicalHistoryMasterEndpoint, medicalHistoryMasterFamilyHistoryEndpoint, medicalHistoryMasterPastMedicalHistoryEndpoint, medicalHistoryMasterPersonalHistoryEndpoint, medicalHistoryMasterSurgicalHistoryEndpoint } from './endpoints';
import { MedicalHistoryCatory, medicalHistoryMasterSchema, type MedicalHistoryMaster } from './medical-history-master';

// Fetches medical history master data for a specific category
export async function getMedicalHistoryMaster(category: MedicalHistoryCatory): Promise<ResEither<AppError, MedicalHistoryMaster[]>> {
    try {
        const endpoint = medicalHistoryMasterEndpoint(category);
        const response = await api.client.get(endpoint);
        const masterData = response.data.map((item: unknown) => medicalHistoryMasterSchema.parse(item));
        return ResEither.data(masterData);
    }
    catch (error) {
        logger.error(`Error fetching medical history master for category: ${category}`, error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Fetches Past Medical History master data
export async function getPastMedicalHistoryMaster(): Promise<ResEither<AppError, MedicalHistoryMaster[]>> {
    try {
        const response = await api.client.get(medicalHistoryMasterPastMedicalHistoryEndpoint);
        const masterData = response.data.map((item: unknown) => medicalHistoryMasterSchema.parse(item));
        return ResEither.data(masterData);
    }
    catch (error) {
        logger.error('Error fetching past medical history master:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Fetches Family History master data
export async function getFamilyHistoryMaster(): Promise<ResEither<AppError, MedicalHistoryMaster[]>> {
    try {
        const response = await api.client.get(medicalHistoryMasterFamilyHistoryEndpoint);
        const masterData = response.data.map((item: unknown) => medicalHistoryMasterSchema.parse(item));
        return ResEither.data(masterData);
    }
    catch (error) {
        logger.error('Error fetching family history master:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Fetches Surgical History master data
export async function getSurgicalHistoryMaster(): Promise<ResEither<AppError, MedicalHistoryMaster[]>> {
    try {
        const response = await api.client.get(medicalHistoryMasterSurgicalHistoryEndpoint);
        const masterData = response.data.map((item: unknown) => medicalHistoryMasterSchema.parse(item));
        return ResEither.data(masterData);
    }
    catch (error) {
        logger.error('Error fetching surgical history master:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Fetches Personal History master data
export async function getPersonalHistoryMaster(): Promise<ResEither<AppError, MedicalHistoryMaster[]>> {
    try {
        const response = await api.client.get(medicalHistoryMasterPersonalHistoryEndpoint);
        const masterData = response.data.map((item: unknown) => medicalHistoryMasterSchema.parse(item));
        return ResEither.data(masterData);
    }
    catch (error) {
        logger.error('Error fetching personal history master:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Fetches Drug Allergies master data
export async function getDrugAllergiesMaster(): Promise<ResEither<AppError, MedicalHistoryMaster[]>> {
    try {
        const response = await api.client.get(medicalHistoryMasterDrugAllergiesEndpoint);
        const masterData = response.data.map((item: unknown) => medicalHistoryMasterSchema.parse(item));
        return ResEither.data(masterData);
    }
    catch (error) {
        logger.error('Error fetching drug allergies master:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

// Fetches all medical history master data for all categories
export async function getAllMedicalHistoryMasters(): Promise<ResEither<AppError, Record<MedicalHistoryCatory, MedicalHistoryMaster[]>>> {
    try {
        const results = await Promise.allSettled([
            getPastMedicalHistoryMaster(),
            getFamilyHistoryMaster(),
            getSurgicalHistoryMaster(),
            getPersonalHistoryMaster(),
            getDrugAllergiesMaster(),
        ]);

        const masters: Record<MedicalHistoryCatory, MedicalHistoryMaster[]> = {
            [MedicalHistoryCatory.PAST_MEDICAL_HISTORY]: [],
            [MedicalHistoryCatory.FAMILY_HISTORY]: [],
            [MedicalHistoryCatory.SURGICAL_HISTORY]: [],
            [MedicalHistoryCatory.PERSONAL_HISTORY]: [],
            [MedicalHistoryCatory.DRUG_ALLERGIES]: [],
        };

        if (results[0].status === 'fulfilled') {
            masters[MedicalHistoryCatory.PAST_MEDICAL_HISTORY] = results[0].value.data ?? [];
        }
        if (results[1].status === 'fulfilled') {
            masters[MedicalHistoryCatory.FAMILY_HISTORY] = results[1].value.data ?? [];
        }
        if (results[2].status === 'fulfilled') {
            masters[MedicalHistoryCatory.SURGICAL_HISTORY] = results[2].value.data ?? [];
        }
        if (results[3].status === 'fulfilled') {
            masters[MedicalHistoryCatory.PERSONAL_HISTORY] = results[3].value.data ?? [];
        }
        if (results[4].status === 'fulfilled') {
            masters[MedicalHistoryCatory.DRUG_ALLERGIES] = results[4].value.data ?? [];
        }

        return ResEither.data(masters);
    }
    catch (error) {
        logger.error('Error fetching all medical history masters:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}
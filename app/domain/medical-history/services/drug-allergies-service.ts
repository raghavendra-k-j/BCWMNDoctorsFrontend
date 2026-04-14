import { AppError } from '@/core/error/app-error';
import { logger } from '@/core/utils/logger';
import { ResEither } from '@/core/utils/res-either';
import { patientDrugAllergiesEndpoint } from '@/features/shared/endpoints/med-history-endpoints';
import { api } from '@/infra/api/api';
import { parseApiError } from '@/infra/api/api-error-utils';

// Fetch active drug allergies for a patient
export async function getDrugAllergies(patientId: string): Promise<ResEither<AppError, string[]>> {
    try {
        const response = await api.client.get<string[]>(patientDrugAllergiesEndpoint(patientId));
        return ResEither.data(response.data);
    } catch (error) {
        logger.error('Error fetching drug allergies:', error);
        return ResEither.error(parseApiError(error));
    }
}
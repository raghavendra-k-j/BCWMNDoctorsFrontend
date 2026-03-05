import { AppError } from '@/core/error/app-error';
import { logger } from '@/core/utils/logger';
import { ResEither } from '@/core/utils/res-either';
import { VisitInternalCategory } from '@/domain/appt/models/visit-internal-category';
import { parseApiError } from '@/infra/api/api-error-utils';
import { MedicalHistoryCategory } from '../models/med-history-category';
import { MedicalHistoryInputType } from '../models/med-history-input-type';
import type { QueryPatientMedHistoryReq } from '../models/patient-med-history';
import { queryMedHistoryMasters } from './med-history-master-service';
import { queryPatientMedHistory } from './patient-med-history-service';

/**
 * Fetches drug allergy records for a patient across both Obstetrics and Gynae visit categories,
 * merges them (deduplicating by master ID, obstetric entries take precedence),
 * and returns a list of formatted allergy strings, e.g. ["Penicillin: Rash, Hives", "Aspirin"].
 */
//TODO: Remove the hardcoded pregnancyEpisodeId and replace it with the current pregnancyEpisodeId
export async function getDrugAllergies(patientId: string, pregnancyEpisodeId: number = 1): Promise<ResEither<AppError, string[]>> {
    try {
        const categoryValue = MedicalHistoryCategory.DRUG_ALLERGIES.value;

        // Step 1: Fetch master allergy definitions
        const masterRes = await queryMedHistoryMasters({
            categories: [categoryValue],
            ignorePagination: true,
        });

        if (masterRes.isError()) {
            return ResEither.error(masterRes.getError());
        }

        const masterItems = masterRes.getData().content;
        const masterItemMap = new Map(masterItems.map(item => [item.medHistoryMasterId, item]));

        // Step 2: Query patient allergy records from both Obstetrics and Gynae visits in parallel
        const obsReq: QueryPatientMedHistoryReq = {
            patientId,
            visitCategory: VisitInternalCategory.OBSTETRICS.value,
            pregnancyEpisodeId: String(pregnancyEpisodeId),
            visitId: null,
            category: categoryValue,
        };

        const gynaeReq: QueryPatientMedHistoryReq = {
            patientId,
            visitCategory: VisitInternalCategory.GYNAE.value,
            pregnancyEpisodeId: null,
            visitId: null,
            category: categoryValue,
        };

        const [obsRes, gynaeRes] = await Promise.all([
            queryPatientMedHistory(obsReq),
            queryPatientMedHistory(gynaeReq),
        ]);

        if (obsRes.isError()) return ResEither.error(obsRes.getError());
        if (gynaeRes.isError()) return ResEither.error(gynaeRes.getError());

        // Step 3: Merge items from both visit categories
        const mergedMap = new Map<string, typeof obsItems[number]>();
        const obsItems = obsRes.getData().items;
        const gynaeItems = gynaeRes.getData().items;

        for (const item of obsItems) {
            mergedMap.set(item.medHistoryMasterId, item);
        }
        for (const item of gynaeItems) {
            if (!mergedMap.has(item.medHistoryMasterId)) {
                mergedMap.set(item.medHistoryMasterId, item);
            }
        }

        const patientItems = Array.from(mergedMap.values());

        // Step 4: Resolve each patient record against its master definition and format as a readable string
        const formattedAllergies: string[] = [];

        for (const ptItem of patientItems) {
            const masterItem = masterItemMap.get(ptItem.medHistoryMasterId);
            if (!masterItem) continue;

            const name = masterItem.name;
            let val = ptItem.textValue;

            // For select-type inputs, resolve option IDs to their display names from the master definition
            const isSelectType = masterItem.inputType === MedicalHistoryInputType.SINGLE_SELECT
                || masterItem.inputType === MedicalHistoryInputType.MULTI_SELECT;

            if (isSelectType && ptItem.selectedOptionIds && ptItem.selectedOptionIds.length > 0) {
                val = ptItem.selectedOptionIds
                    .map(id => masterItem.options?.find(o => o.medHistoryMasterOptionId === id)?.name)
                    .filter(Boolean)
                    .join(", ");
            }

            formattedAllergies.push(val ? `${name}: ${val}` : name);
        }

        return ResEither.data(formattedAllergies);

    } catch (error) {
        logger.error('Error fetching drug allergies:', error);
        return ResEither.error(parseApiError(error));
    }
}
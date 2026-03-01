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

export async function getDrugAllergies(patientId: string, pregnancyEpisodeId: number = 1): Promise<ResEither<AppError, string[]>> {
    try {
        const categoryValue = MedicalHistoryCategory.DRUG_ALLERGIES.value;

        // Fetch master records
        const masterRes = await queryMedHistoryMasters({
            categories: [categoryValue],
            ignorePagination: true,
        });

        if (masterRes.isError()) {
            return ResEither.error(masterRes.getError());
        }

        const masterItems = masterRes.getData().content;
        const masterItemMap = new Map(masterItems.map(item => [item.medHistoryMasterId, item]));

        // Fetch patient records for the Obstetrics visit
        const patientReq: QueryPatientMedHistoryReq = {
            patientId,
            visitCategory: VisitInternalCategory.OBSTETRICS.value,
            pregnancyEpisodeId: String(pregnancyEpisodeId),
            visitId: null,
            category: categoryValue,
        };

        const patientRes = await queryPatientMedHistory(patientReq);

        if (patientRes.isError()) {
            return ResEither.error(patientRes.getError());
        }

        const patientItems = patientRes.getData().items;
        const formattedAllergies: string[] = [];

        // Format and merge records
        for (const ptItem of patientItems) {
            const masterItem = masterItemMap.get(ptItem.medHistoryMasterId);
            if (!masterItem) continue;

            const name = masterItem.name;
            let val = ptItem.textValue;

            if (masterItem.inputType === MedicalHistoryInputType.SINGLE_SELECT || masterItem.inputType === MedicalHistoryInputType.MULTI_SELECT) {
                if (ptItem.selectedOptionIds && ptItem.selectedOptionIds.length > 0) {
                    val = ptItem.selectedOptionIds
                        .map(id => {
                            const opt = masterItem.options?.find(o => o.medHistoryMasterOptionId === id);
                            return opt ? opt.name : null;
                        })
                        .filter(Boolean)
                        .join(", ");
                }
            }

            if (val) {
                formattedAllergies.push(`${name}: ${val}`);
            } else {
                formattedAllergies.push(name);
            }
        }

        return ResEither.data(formattedAllergies);

    } catch (error) {
        logger.error('Error fetching drug allergies:', error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}

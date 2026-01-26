import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { type MedicalHistoryMasterItem, type QueryMedicalHistoryMasterReq, type QueryMedicalHistoryMasterRes, type CreateMedicalHistoryMasterReq, MedicalHistoryCategory } from "./models";
import { api } from "@/infra/api/api";
import { 
    createMedicalHistoryMasterEndpoint, 
    getMedicalHistoryMasterEndpoint, 
    updateMedicalHistoryMasterEndpoint 
} from "./endpoints";

// Internal interface for the raw API response structure
interface ApiMedicalHistoryMasterItem {
    medicalHistoryMasterId: number;
    category: string;
    name: string;
    inputType: string;
    options: string;
    displayDefault: string; // "Yes" | "No"
    displayOrder: number;
    isActive: boolean;
    createdAt?: string; // fallback if backend uses different field or omitted
    createdBy?: string;
    updatedAt?: string;
    updatedBy?: string;
    inactivatedAt?: string;
    // ... other fields from screenshot
}

// Mapper to convert API response to Frontend Model
function mapToDomain(apiItem: ApiMedicalHistoryMasterItem): MedicalHistoryMasterItem {
    return {
        id: String(apiItem.medicalHistoryMasterId),
        category: apiItem.category as any, // Cast to string/enum
        displayName: apiItem.name,
        inputType: apiItem.inputType as any,
        options: apiItem.options,
        displayDefault: apiItem.displayDefault === "Yes", // Convert "Yes"/"No" to boolean
        displayOrder: apiItem.displayOrder,
        active: apiItem.isActive,
        createdAt: apiItem.createdAt || new Date().toISOString(),
        createdBy: apiItem.createdBy || "System",
        updatedAt: apiItem.updatedAt || new Date().toISOString(),
        updatedBy: apiItem.updatedBy || "System",
        inactivatedAt: apiItem.inactivatedAt || undefined
    };
}

export async function createMedicalHistoryMaster(req: CreateMedicalHistoryMasterReq): Promise<ResEither<AppError, MedicalHistoryMasterItem>> {
    try {
        const response = await api.client.post(createMedicalHistoryMasterEndpoint, req);
        return ResEither.data(mapToDomain(response.data));
    } catch (error) {
        return ResEither.error(AppError.fromAny(error));
    }
}

export async function queryMedicalHistoryMaster(req: QueryMedicalHistoryMasterReq): Promise<ResEither<AppError, QueryMedicalHistoryMasterRes>> {
    try {
        let apiPromises: Promise<any>[];
        
        // If specific categories requested, fetch them.
        if (req.categories && req.categories.length > 0) {
            apiPromises = req.categories.map(cat => api.client.get(getMedicalHistoryMasterEndpoint(cat)));
        } else {
            // Else, fetch ALL defined categories to simulate a "Get All"
            const allCategories = Object.values(MedicalHistoryCategory);
            apiPromises = allCategories.map(cat => api.client.get(getMedicalHistoryMasterEndpoint(cat)));
        }

        // Wait for all requests
        const responses = await Promise.all(apiPromises);
        
        // Aggregate results
        let allItems: MedicalHistoryMasterItem[] = [];
        for (const res of responses) {
             if (Array.isArray(res.data)) {
                 const mapped = (res.data as ApiMedicalHistoryMasterItem[]).map(mapToDomain);
                 allItems = allItems.concat(mapped);
             }
        }
        
        let items = allItems;
        
        if (req.searchQuery) {
            const query = req.searchQuery.toLowerCase();
            items = items.filter(i => i.displayName.toLowerCase().includes(query));
        }

        if (req.statuses && req.statuses.length > 0) {
            items = items.filter(item => 
                 item.active ? req.statuses?.includes('Active') : req.statuses?.includes('Inactive')
            );
        }

        const total = items.length;
        const startIndex = (req.page - 1) * req.pageSize;
        const pagedItems = items.slice(startIndex, startIndex + req.pageSize);
        
        return ResEither.data({
            items: pagedItems,
            totalCount: total,
            filteredCount: items.length
        });
    } catch (error) {
        return ResEither.error(AppError.fromAny(error));
    }
}

export async function upsertMedicalHistoryMaster(item: Partial<MedicalHistoryMasterItem>): Promise<ResEither<AppError, MedicalHistoryMasterItem>> {
    try {
        // Need to map Domain item back to API request structure if needed?
        // The service signature takes Partial<MedicalHistoryMasterItem>.
        // But the API likely expects the same payload as Create (CreateMedicalHistoryMasterReq).
        // OR the update endpoint takes a specific structure.
        // Assuming we send what we have, but mapped correctly.
        
        // Mapper from Domain back to API Payload (for update)
        const payload = {
            medicalHistoryMasterId: item.id ? Number(item.id) : undefined,
            category: item.category,
            name: item.displayName,
            inputType: item.inputType,
            options: item.options,
            displayDefault: typeof item.displayDefault === 'boolean' 
                ? (item.displayDefault ? "Yes" : "No") 
                : item.displayDefault,
            displayOrder: item.displayOrder,
            isActive: item.active,
            // inactivatedReason: ... (not present in item usually)
        };

        if (item.id) {
            const response = await api.client.post(updateMedicalHistoryMasterEndpoint(item.id), payload);
            return ResEither.data(mapToDomain(response.data));
        } else {
            const response = await api.client.post(createMedicalHistoryMasterEndpoint, payload);
            return ResEither.data(mapToDomain(response.data));
        }
    } catch (error) {
        return ResEither.error(AppError.fromAny(error));
    }
}

export async function getMedicalHistoryMasterByCategory(category: string): Promise<ResEither<AppError, MedicalHistoryMasterItem[]>> {
    try {
        const response = await api.client.get(getMedicalHistoryMasterEndpoint(category));
        const items = (response.data as ApiMedicalHistoryMasterItem[]).map(mapToDomain);
        return ResEither.data(items);
    } catch (error) {
        return ResEither.error(AppError.fromAny(error));
    }
}

export async function deleteMedicalHistoryMaster(id: string): Promise<ResEither<AppError, boolean>> {
    return ResEither.error(new AppError({ message: "Delete operation is not supported", description: null }));
}

export async function updateDisplayOrder(itemId: string, newOrder: number, category: string): Promise<ResEither<AppError, boolean>> {
     return ResEither.error(new AppError({ message: "Reordering not supported", description: null }));
}

export async function resetMedicalHistoryData(): Promise<void> {
    
}

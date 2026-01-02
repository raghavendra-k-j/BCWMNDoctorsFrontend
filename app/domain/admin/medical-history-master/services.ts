import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { MedicalHistoryCategory, MedicalHistoryInputType, type MedicalHistoryMasterItem, type QueryMedicalHistoryMasterReq, type QueryMedicalHistoryMasterRes } from "./models";

// Sample Data
const SAMPLE_DATA: MedicalHistoryMasterItem[] = [
    {
        id: "1",
        category: "Past Medical History",
        displayName: "Diabetes",
        inputType: "Single select",
        options: "No, Type 1, Type 2, GDM",
        displayDefault: true,
        displayOrder: 1,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    },
    {
        id: "2",
        category: "Past Medical History",
        displayName: "Hypertension",
        inputType: "Single select",
        options: "No, Essential, Others",
        displayDefault: true,
        displayOrder: 2,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    },
    {
        id: "3",
        category: "Past Medical History",
        displayName: "Asthma",
        inputType: "Single select",
        options: "No, Well Controlled, Partially, Uncontrolled",
        displayDefault: true,
        displayOrder: 3,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    },
    {
        id: "4",
        category: "Past Medical History",
        displayName: "Thyroid",
        inputType: "Single select",
        options: "No, Hypo, Hyper, Others",
        displayDefault: true,
        displayOrder: 4,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    },
    {
        id: "5",
        category: "Past Medical History",
        displayName: "Cardiac Problems",
        inputType: "Single select",
        options: "No, CHD, RHD, PPCM, Others",
        displayDefault: true,
        displayOrder: 5,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    },
    {
        id: "6",
        category: "Surgical History",
        displayName: "Appendectomy",
        inputType: "Single select",
        options: "No, Yes",
        displayDefault: false,
        displayOrder: 1,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    },
    {
        id: "7",
        category: "Personal History",
        displayName: "Smoking",
        inputType: "Single select",
        options: "No, Current, Former",
        displayDefault: true,
        displayOrder: 1,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    },
    {
        id: "8",
        category: "Family History",
        displayName: "Family History of Cancer",
        inputType: "Multi select",
        options: "None, Breast, Colon, Ovarian, Others",
        displayDefault: true,
        displayOrder: 1,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    },
    {
        id: "9",
        category: "Family History",
        displayName: "Family History of Heart Disease",
        inputType: "Single select",
        options: "No, Yes",
        displayDefault: true,
        displayOrder: 2,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    },
    {
        id: "10",
        category: "Drug Allergy History",
        displayName: "Penicillin Allergy",
        inputType: "Single select",
        options: "No, Yes, Unknown",
        displayDefault: true,
        displayOrder: 1,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    },
    {
        id: "11",
        category: "Drug Allergy History",
        displayName: "Sulfa Drug Allergy",
        inputType: "Single select",
        options: "No, Yes, Unknown",
        displayDefault: true,
        displayOrder: 2,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    },
    {
        id: "12",
        category: "Past Medical History",
        displayName: "Epilepsy",
        inputType: "Single select",
        options: "No, Well Controlled, Partially, Uncontrolled",
        displayDefault: false,
        displayOrder: 6,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    },
    {
        id: "13",
        category: "Surgical History",
        displayName: "Cholecystectomy",
        inputType: "Single select",
        options: "No, Yes",
        displayDefault: false,
        displayOrder: 2,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    },
    {
        id: "14",
        category: "Personal History",
        displayName: "Alcohol Consumption",
        inputType: "Single select",
        options: "None, Occasional, Moderate, Heavy",
        displayDefault: true,
        displayOrder: 2,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    },
    {
        id: "15",
        category: "Personal History",
        displayName: "Exercise Habits",
        inputType: "Single select",
        options: "Sedentary, Light, Moderate, Vigorous",
        displayDefault: true,
        displayOrder: 3,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    },
    {
        id: "16",
        category: "Surgical History",
        displayName: "C-Section",
        inputType: "Single select",
        options: "No, 1, 2, 3+",
        displayDefault: false,
        displayOrder: 3,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    },
    {
        id: "17",
        category: "Drug Allergy History",
        displayName: "Other Drug Allergies",
        inputType: "Free text",
        options: "",
        displayDefault: false,
        displayOrder: 3,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    },
    {
        id: "18",
        category: "Past Medical History",
        displayName: "Other Medical History",
        inputType: "Free text",
        options: "",
        displayDefault: false,
        displayOrder: 100,
        active: false,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    },
    {
        id: "19",
        category: "Personal History",
        displayName: "Obsolete Record",
        inputType: "Single select",
        options: "No, Yes",
        displayDefault: false,
        displayOrder: 10,
        active: false,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    }
];

const STORAGE_KEY = 'gyancl_medhis_master_v2';

function getItems(): MedicalHistoryMasterItem[] {
    if (typeof window === 'undefined') return SAMPLE_DATA;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_DATA));
        return SAMPLE_DATA;
    }
    try {
        return JSON.parse(saved);
    } catch {
        return SAMPLE_DATA;
    }
}

function saveItems(items: MedicalHistoryMasterItem[]) {
    if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }
}

export async function queryMedicalHistoryMaster(req: QueryMedicalHistoryMasterReq): Promise<ResEither<AppError, QueryMedicalHistoryMasterRes>> {
    try {
        const allItems = getItems();
        let filtered = allItems.filter(item => {
            const matchesSearch = !req.searchQuery || item.displayName.toLowerCase().includes(req.searchQuery.toLowerCase());
            const matchesCategory = !req.categories || req.categories.length === 0 || req.categories.includes(item.category);
            const matchesStatus = !req.statuses || req.statuses.length === 0 || (item.active ? req.statuses.includes('Active') : req.statuses.includes('Inactive'));
            return matchesSearch && matchesCategory && matchesStatus;
        });

        filtered.sort((a, b) => {
            if (a.category !== b.category) return a.category.localeCompare(b.category);
            return a.displayOrder - b.displayOrder;
        });

        const pagedItems = filtered.slice((req.page - 1) * req.pageSize, req.page * req.pageSize);
        return ResEither.data({
            items: pagedItems,
            totalCount: allItems.length,
            filteredCount: filtered.length
        });
    } catch (error) {
        return ResEither.error(AppError.fromAny(error));
    }
}

export async function upsertMedicalHistoryMaster(item: Partial<MedicalHistoryMasterItem>): Promise<ResEither<AppError, MedicalHistoryMasterItem>> {
    try {
        const allItems = getItems();
        let result: MedicalHistoryMasterItem;

        if (item.id) {
            const index = allItems.findIndex(i => i.id === item.id);
            if (index !== -1) {
                allItems[index] = { ...allItems[index], ...item, updatedAt: new Date().toISOString(), updatedBy: 'Admin' } as MedicalHistoryMasterItem;
                result = allItems[index];
            } else {
                throw new Error("Item not found");
            }
        } else {
            result = {
                id: (Math.max(0, ...allItems.map(i => parseInt(i.id))) + 1).toString(),
                category: item.category!,
                displayName: item.displayName!,
                inputType: item.inputType!,
                options: item.options || "",
                displayDefault: item.displayDefault || false,
                displayOrder: item.displayOrder || 1,
                active: item.active !== undefined ? item.active : true,
                createdAt: new Date().toISOString(),
                createdBy: 'Admin',
                updatedAt: new Date().toISOString(),
                updatedBy: 'Admin',
                ...item
            } as MedicalHistoryMasterItem;
            allItems.push(result);
        }
        
        saveItems(allItems);
        return ResEither.data(result);
    } catch (error) {
        return ResEither.error(AppError.fromAny(error));
    }
}

export async function deleteMedicalHistoryMaster(id: string): Promise<ResEither<AppError, void>> {
    try {
        const remaining = getItems().filter(i => i.id !== id);
        saveItems(remaining);
        return ResEither.data(undefined);
    } catch (error) {
        return ResEither.error(AppError.fromAny(error));
    }
}

import { AppError } from "@/core/error/app-error";
import { calculateMaxDisplayOrder } from "./utils";
import { ResEither } from "@/core/utils/res-either";
import {  type MedicalHistoryMasterItem, type QueryMedicalHistoryMasterReq, type QueryMedicalHistoryMasterRes } from "./models";

// Sample Data
// Initial Sample Data
const INITIAL_DATA: MedicalHistoryMasterItem[] = [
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
        displayName: "Thyroid Disorders",
        inputType: "Single select",
        options: "No, Hypothyroid, Hyperthyroid",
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
        category: "Family History",
        displayName: "Family History of Cancer",
        inputType: "Multi select",
        options: "None, Breast, Colon, Ovarian, Prostate, Others",
        displayDefault: true,
        displayOrder: 1,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    },
    {
        id: "6",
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
        id: "7",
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
        id: "8",
        category: "Drug Allergy History",
        displayName: "Sulfa Allergy",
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
        id: "9",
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
        id: "10",
        category: "Personal History",
        displayName: "Smoking",
        inputType: "Single select",
        options: "Non-smoker, Smoker, Ex-smoker",
        displayDefault: true,
        displayOrder: 1,
        active: true,
        createdAt: new Date().toISOString(),
        createdBy: "Admin",
        updatedAt: new Date().toISOString(),
        updatedBy: "Admin"
    }
];

const STORAGE_KEY = 'gyancl_medhis_master_v3';

function getItems(): MedicalHistoryMasterItem[] {
    if (typeof window === 'undefined') return INITIAL_DATA;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DATA));
        return INITIAL_DATA;
    }
    try {
        return JSON.parse(saved);
    } catch (error) {
        console.error('Error parsing medical history master', error);
        return INITIAL_DATA;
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

export async function updateDisplayOrder(
    itemId: string,
    newOrder: number,
    category: string
): Promise<ResEither<AppError, boolean>> {
    try {
        const allItems = getItems();
        const targetItem = allItems.find(i => i.id === itemId);
        
        if (!targetItem) {
            throw new Error("Item not found");
        }

        // Validate that the category matches
        if (targetItem.category !== category) {
            throw new Error(`Category mismatch: item belongs to ${targetItem.category}, not ${category}`);
        }

        const oldOrder = targetItem.displayOrder;
        
        // Validate newOrder range
        const maxOrder = calculateMaxDisplayOrder(allItems, category, itemId);
        if (newOrder < 1 || newOrder > maxOrder) {
            return ResEither.error(new AppError({ 
                message: "Invalid Configuration", 
                description: `Display order must be between 1 and ${maxOrder} for this category`
            }));
        }
        
        // If order hasn't changed, no need to do anything
        if (oldOrder === newOrder) {
            return ResEither.data(true);
        }

        // Get all items in the same category
        const categoryItems = allItems.filter(i => i.category === category && i.id !== itemId);

        // Auto-shift logic: shift items between old and new positions
        categoryItems.forEach(item => {
            if (newOrder < oldOrder) {
                // Moving up: shift items down that are >= newOrder and < oldOrder
                if (item.displayOrder >= newOrder && item.displayOrder < oldOrder) {
                    item.displayOrder += 1;
                    item.updatedAt = new Date().toISOString();
                    item.updatedBy = 'Admin';
                }
            } else {
                // Moving down: shift items up that are > oldOrder and <= newOrder
                if (item.displayOrder > oldOrder && item.displayOrder <= newOrder) {
                    item.displayOrder -= 1;
                    item.updatedAt = new Date().toISOString();
                    item.updatedBy = 'Admin';
                }
            }
        });

        // Update target item
        targetItem.displayOrder = newOrder;
        targetItem.updatedAt = new Date().toISOString();
        targetItem.updatedBy = 'Admin';

        saveItems(allItems);
        return ResEither.data(true);
    } catch (error) {
        return ResEither.error(AppError.fromAny(error));
    }
}

export async function deleteMedicalHistoryMaster(id: string): Promise<ResEither<AppError, boolean>> {
    try {
        const remaining = getItems().filter(i => i.id !== id);
        saveItems(remaining);
        return ResEither.data(true);
    } catch (error) {
        return ResEither.error(AppError.fromAny(error));
    }
}

// Temporary function to reset data for testing
export async function resetMedicalHistoryData(): Promise<void> {
    saveItems(INITIAL_DATA);
    window.location.reload();
}


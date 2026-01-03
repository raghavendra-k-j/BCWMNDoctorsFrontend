import type { MedicalHistoryMasterItem } from "./models";

export function calculateMaxDisplayOrder(
    items: MedicalHistoryMasterItem[], 
    category: string, 
    currentId?: string
): number {
    const categoryItems = items.filter(i => i.category === category);
    const isExistingInCategory = currentId && categoryItems.some(i => i.id === currentId);
    
    // If item exists in this category, true count is the limit.
    // If it's new (or moving to this category), limit is count + 1.
    return isExistingInCategory ? categoryItems.length : categoryItems.length + 1;
}

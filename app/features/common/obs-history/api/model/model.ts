export * from "./obs-summary-response";
export * from "./obs-summary-create";
export * from "./obs-history-response";
export * from "./obs-history-create";

export interface ConditionResponse {
    conditionId: number;
    categoryName: string;
    conditionName: string;
    type: string;
    applicableFor: string;
}
import type { JsonObject } from "@/core/types/json";

export class ClinicalCategory {
  public readonly clinicalCategoryId: string;
  public readonly type: string;
  public readonly name: string;

  // Derived properties for UI compatibility
  public get value(): string { return this.clinicalCategoryId; }
  public get label(): string { return this.name; }

  constructor({ clinicalCategoryId, type, name }: { clinicalCategoryId: string; type: string; name: string }) {
    this.clinicalCategoryId = clinicalCategoryId;
    this.type = type;
    this.name = name;
  }

  static fromJson(json: JsonObject): ClinicalCategory {
    return new ClinicalCategory({
      clinicalCategoryId: json.clinicalCategoryId,
      type: json.type,
      name: json.name,
    });
  }
}
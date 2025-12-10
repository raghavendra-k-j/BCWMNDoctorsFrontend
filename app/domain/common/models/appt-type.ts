import type { JsonObject } from "@/core/types/json";

// TODO: Remove these temporary defaults when API returns fee data
const TEMP_DEFAULT_FEE = 500;
const TEMP_MIN_FEE = 0;
const TEMP_MAX_FEE = 2000;

export class ApptType {
  public readonly id: string;
  public readonly name: string;
  public readonly description: string;
  public readonly defaultFeeAmount: number;
  public readonly minFeeAmount: number;
  public readonly maxFeeAmount: number;

  // Derived properties for UI compatibility
  public get value(): string { return this.id; }
  public get label(): string { return this.name; }

  constructor({ id, name, description, defaultFeeAmount, minFeeAmount, maxFeeAmount }: { id: string; name: string; description: string; defaultFeeAmount: number; minFeeAmount: number; maxFeeAmount: number }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.defaultFeeAmount = defaultFeeAmount;
    this.minFeeAmount = minFeeAmount;
    this.maxFeeAmount = maxFeeAmount;
  }

  static fromJson(json: JsonObject) {
    return new ApptType({
      id: String(json.id),
      name: json.name,
      description: json.description ?? '',
      // TODO: Use actual API values when available
      defaultFeeAmount: json.defaultFeeAmount ?? TEMP_DEFAULT_FEE,
      minFeeAmount: json.minFeeAmount ?? TEMP_MIN_FEE,
      maxFeeAmount: json.maxFeeAmount ?? TEMP_MAX_FEE,
    });
  }
}
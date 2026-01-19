export const MODE_OF_CONCEPTION_OPTIONS = [
  "Nil",
  "Natural",
  "Barrier",
  "Cu-T",
  "IUD(Mirena)",
  "Implant",
  "Injectables",
  "OCP",
  "Sterilization"
] as const;

/**
 * Type for Mode of Conception
 */
export type ModeOfConception = typeof MODE_OF_CONCEPTION_OPTIONS[number];

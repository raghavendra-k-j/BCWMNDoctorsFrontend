/**
 * Centralized Mode of Conception options
 * Used across Current Pregnancy and Obstetric History modules
 */
export const MODE_OF_CONCEPTION_OPTIONS = [
  "Spontaneous conception",
  "Ovulation induction (OI)",
  "Intrauterine insemination (IUI)",
  "IVF – Fresh embryo transfer",
  "IVF – Frozen embryo transfer (FET)",
  "IVF-ICSI",
  "Donor gamete ART (donor sperm / donor oocyte / embryo donation)",
] as const;

/**
 * Type for Mode of Conception
 */
export type ModeOfConception = typeof MODE_OF_CONCEPTION_OPTIONS[number];

/**
 * Master configuration file for Obstetric History dropdown options
 * 
 * This file centralizes all dropdown options used in the Obstetric History module.
 * To modify options in the future, simply update this file.
 */

/**
 * Conception Method options
 */
export const CONCEPTION_METHOD_OPTIONS = [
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
 * Mode of Delivery options
 */
export const MODE_OF_DELIVERY_OPTIONS = [
  "Normal",
  "Forceps",
  "Vacuum",
  "Sequential Instrumental Del",
  "Pre-term CS",
  "Pre-term Vaginal Del",
  "LSCS"
] as const;

/**
 * Pregnancy Outcome options (per fetus)
 */
export const PREGNANCY_OUTCOME_OPTIONS = [
  "Live Birth",
  "Still birth",
  "IUD",
  "Neonatal Death",
  "Miscarriage",
  "Termination",
  "Others"
] as const;

/**
 * Common Pregnancy Complications
 */
export const PREGNANCY_COMPLICATIONS = [
  "Pregnancy complications are medical conditions that can arise during gestation, labor, or after delivery and may affect the health of the mother, the fetus, or both. Common complications include hypertensive disorders such as gestational hypertension",
  "Gestational Diabetes",
  "Placenta Previa",
  "Preterm Labor",
  "Postpartum Hemorrhage",
  "Eclampsia",
 "anemia",
  "Molar Pregnancy",
  "Multiple Pregnancy Complications",

  // Thromboembolic
  "Deep Vein Thrombosis",
  "Pulmonary Embolism",

  // Postnatal
  "Postpartum Infection",
  "Postpartum Depression"
] as const;

/**
 * Type for Conception Method
 */
export type ConceptionMethod = typeof CONCEPTION_METHOD_OPTIONS[number];

/**
 * Type for Mode of Delivery
 */
export type ModeOfDelivery = typeof MODE_OF_DELIVERY_OPTIONS[number];

/**
 * Type for Pregnancy Outcome
 */
export type PregnancyOutcome = typeof PREGNANCY_OUTCOME_OPTIONS[number];

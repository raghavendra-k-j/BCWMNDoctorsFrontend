/**
 * Master configuration file for Obstetric History dropdown options
 * 
 * This file centralizes all dropdown options used in the Obstetric History module.
 * To modify options in the future, simply update this file.
 */

import { MODE_OF_CONCEPTION_OPTIONS } from "@/domain/common/const/common-const";

/**
 * Conception Method options - re-exported from centralized const
 */
export const CONCEPTION_METHOD_OPTIONS = MODE_OF_CONCEPTION_OPTIONS;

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
 * Mode of Termination options
 */
export const MODE_OF_TERMINATION_OPTIONS = [
  "Medical Termination",
  "Surgical Termination"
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
 * Tear Details options
 */
export const TEAR_DETAILS_OPTIONS = [
  "3rd degree (3A)",
  "3rd degree (3B)",
  "3rd degree (3C)",
  "4th degree"
] as const;

/**
 * Common Pregnancy Complications
 */
export const PREGNANCY_COMPLICATIONS = [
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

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
 * Type for Conception Method
 */
export type ConceptionMethod = typeof CONCEPTION_METHOD_OPTIONS[number];

/**
 * Type for Mode of Delivery
 */
export type ModeOfDelivery = typeof MODE_OF_DELIVERY_OPTIONS[number];

# Gestational Age (GA) Business Logic

This document outlines the clinical and technical logic used to calculate and validate Gestational Age within the Current Pregnancy module.

## 1. Core Principles

Gestational Age represents the duration of the pregnancy. In this system, we distinguish between two primary states:
1.  **Active Pregnancy (Live GA)**: A dynamic calculation that increases daily until an outcome is reached.
2.  **Post-Pregnancy (GA at Outcome)**: A fixed historical snapshot calculated relative to the delivery, termination, or miscarriage date.

---

## 2. Calculation Methods

The system uses **EDD (Estimated Due Date)** as the primary anchor for calculating GA, as it allows for professional clinical corrections (e.g., via Ultrasound/Scan).

### Primary Formula (EDD-based)
A standard pregnancy is defined as **280 days (40 weeks)**.
- **Days until EDD** = `EDD - ReferenceDate`
- **GA in Days** = `280 - (Days until EDD)`
- **Formatted Result**: `X Weeks Y Days` (e.g., "32w 5d")

### Priority Matrix
When multiple data points exist, the system follows this hierarchy:
1.  **Scan EDD**: The "gold standard." If a Scan EDD is provided, all GA calculations are based on this date.
2.  **LMP-calculated EDD**: If no Scan EDD is available, the system calculates a standard EDD as `LMP + 280 days` and uses that for GA.
3.  **LMP only**: If neither EDD is available (highly discouraged for active pregnancies), a basic `Current Date - LMP` calculation is used for secondary displays.

---

## 3. Dynamic Reference Dates

The system automatically switches the "Reference Date" used in the formula based on the woman's status:

| Status | Reference Date | Displayed Field | behavior |
| :--- | :--- | :--- | :--- |
| **Pregnant** | Today's Date | **Current GA (today)** | Increases by 1 day every 24 hours. |
| **PNC / Post-Term / Miscarriage** | **Outcome Date** | **GA at Outcome** | remains empty until the Outcome Date is entered. |

> [!IMPORTANT]
> For post-pregnancy statuses, the GA is **not** calculated if the delivery/outcome date is missing, even if an LMP/EDD exists. This prevents misleading "live" calculations for a pregnancy that has already concluded.

---

## 4. Validation & Safety Rules

-   **LMP/Scan EDD Requirement**: For an active pregnancy, either the LMP or a Scan EDD **must** be provided to ensure clinical tracking.
-   **Scan EDD Variance**: If the Scan EDD differs from the LMP-calculated EDD by more than **7 days** (early pregnancy) or **14 days** (late pregnancy), the system triggers a non-blocking clinical warning toast.
-   **Minimum Duration**: Pregnancies are generally expected to be at least **4 weeks** in duration for standard recording.
-   **Maximum Duration**: A warning is triggered if the LMP is more than **42 weeks** in the past without an outcome being recorded.

## 5. Implementation Details

-   **Store**: `CurrentPregnancyStore` (handles reactive re-calculations via MobX).
-   **Calculations**: `app/calculations/pregnancy/gestational-age-from-edd-calculation.ts`
-   **Validation**: `app/domain/validation/currentpregrancy-validation.ts`

// /**
//  * Pregnancy Outcome Display Component
//  * 
//  * Fetches and displays pregnancy outcome information (end date and outcome)
//  * in the Visit Information section.
//  */

// import { useEffect, useState } from "react";
// import { Observer } from "mobx-react-lite";
// import dayjs from "dayjs";
// import { getPregnancyByPatientId } from "../../currentpregnancy/service";
// import { TextFormField } from "@/ui/components/text-field/text-form-field";
// import { logger } from "@/core/utils/logger";
// import { FieldsController } from "@/ui/forms/fields-controller";

// interface PregnancyOutcomeData {
//     endDate: string | null;
//     outCome: string | null;
// }

// interface PregnancyOutcomeDisplayProps {
//     patientId: string;
// }

// /**
//  * Get the appropriate label for the end date based on the outcome
//  */
// function getEndDateLabel(outcome: string | null): string {
//     if (!outcome) return "Pregnancy End Date";

//     switch (outcome.toLowerCase()) {
//         case "delivery":
//             return "Delivered Date";
//         case "termination":
//             return "Termination Date";
//         case "miscarriage":
//             return "Miscarriage Date";
//         default:
//             return "Pregnancy End Date";
//     }
// }

// /**
//  * Component to display pregnancy outcome information
//  */
// export function PregnancyOutcomeDisplay({ patientId }: PregnancyOutcomeDisplayProps) {
//     const [outcomeData, setOutcomeData] = useState<PregnancyOutcomeData | null>(null);
//     const [loading, setLoading] = useState(true);

//     // Create form controller for read-only fields
//     const [form] = useState(() => new FieldsController());
//     const [outcomeField] = useState(() => form.field<string>("pregnancyOutcome", ""));
//     const [endDateField] = useState(() => form.field<string>("pregnancyEndDate", ""));

//     useEffect(() => {
//         async function loadPregnancyOutcome() {
//             if (!patientId) {
//                 setLoading(false);
//                 return;
//             }

//             try {
//                 setLoading(true);
//                 const result = await getPregnancyByPatientId(patientId);

//                 if (result.isError()) {
//                     logger.warn("Failed to load pregnancy outcome data:", result.error);
//                     setOutcomeData(null);
//                 } else if (result.data) {
//                     const data = {
//                         endDate: result.data.endDate || null,
//                         outCome: result.data.outCome || null,
//                     };
//                     setOutcomeData(data);

//                     // Update field values
//                     if (data.outCome) {
//                         outcomeField.set(data.outCome);
//                     }
//                     if (data.endDate) {
//                         endDateField.set(dayjs(data.endDate).format('DD/MM/YYYY'));
//                     }
//                 } else {
//                     setOutcomeData(null);
//                 }
//             } catch (error) {
//                 logger.error("Error loading pregnancy outcome:", error);
//                 setOutcomeData(null);
//             } finally {
//                 setLoading(false);
//             }
//         }

//         loadPregnancyOutcome();
//     }, [patientId, outcomeField, endDateField]);

//     // Don't render if loading or no outcome data
//     if (loading || !outcomeData || !outcomeData.endDate || !outcomeData.outCome) {
//         return null;
//     }

//     const endDateLabel = getEndDateLabel(outcomeData.outCome);

//     return (
//         <Observer>
//             {() => (
//                 <>
//                     <TextFormField
//                         id="pregnancy-outcome"
//                         label="Pregnancy Outcome"
//                         placeholder=""
//                         field={outcomeField}
//                         disabled
//                         className="col-span-12 @lg/vi:col-span-6 @3xl/vi:col-span-4"
//                     />

//                     <TextFormField
//                         id="pregnancy-end-date"
//                         label={endDateLabel}
//                         placeholder=""
//                         field={endDateField}
//                         disabled
//                         className="col-span-12 @lg/vi:col-span-6 @3xl/vi:col-span-4"
//                     />
//                 </>
//             )}
//         </Observer>
//     );
// }
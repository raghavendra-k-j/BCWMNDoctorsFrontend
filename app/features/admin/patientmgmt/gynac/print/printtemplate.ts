// import type { VisitItem } from '../store';

// interface PrintTemplateProps {
//     visit: VisitItem;
//     patientName?: string;
//     mrn?: string;
//     age?: string;
//     gravidaPara?: string;
// }

// export class PrintTemplate {
//     static formatDate(date: any): string {
//         if (!date) return '';
//         const d = new Date(date);
//         return d.toLocaleDateString('en-US', { 
//             day: 'numeric',
//             month: 'short', 
//             year: 'numeric'
//         });
//     }

//     static getCurrentDateTime(): { dateTime: string; dateFull: string } {
//         const now = new Date();
//         const dateTime = now.toLocaleDateString('en-US', { 
//             month: '2-digit',
//             day: '2-digit',
//             year: '2-digit'
//         }) + ', ' + now.toLocaleTimeString('en-US', { 
//             hour: 'numeric',
//             minute: '2-digit',
//             hour12: true 
//         });

//         const dateFull = now.toLocaleDateString('en-US', { 
//             month: '2-digit',
//             day: '2-digit',
//             year: 'numeric'
//         });

//         return { dateTime, dateFull };
//     }

//     static generateHTML(props: PrintTemplateProps): string {
//         const { visit, patientName = 'Jane Doe', mrn = 'MH202501', age = '27 years', gravidaPara = 'G1P0' } = props;
//         const { dateTime, dateFull } = this.getCurrentDateTime();

//         return `
//             <!DOCTYPE html>
//             <html>
//                 <head>
//                     <meta charset="UTF-8">
//                     <title>Medical Report - Prenatal Visit</title>
//                     <script src="https://cdn.tailwindcss.com"></script>
//                     <style>
//                         @page {
//                             margin: 15mm;
//                             size: A4;
//                         }
                        
//                         @media print {
//                             body {
//                                 padding: 0 !important;
//                             }
//                             .print-bg {
//                                 background: white !important;
//                             }
//                         }
                        
//                         .cell-label {
//                             font-weight: 700;
//                             margin-right: 1.25rem;
//                         }
//                     </style>
//                 </head>
//                 <body class="p-10 bg-white">
//                     <div class="max-w-4xl mx-auto border-[3px] border-black">
//                         <!-- Print Date Header -->
//                         <div class="flex justify-between px-5 py-2.5 text-[11px] bg-gray-50 print-bg">
//                             <span>${dateTime}</span>
//                             <span>Medical Report - Prenatal Visit</span>
//                         </div>
                        
//                         <!-- Clinic Header -->
//                         <div class="border-b-[3px] border-black px-6 py-5 bg-white">
//                             <h1 class="text-2xl font-bold mb-2 tracking-wide">MEDIHEALTH CLINIC</h1>
//                             <div class="text-[11px] text-gray-700 mb-1">Obstetrics • Gynecology • Maternal-Fetal Medicine</div>
//                             <div class="text-[11px] text-gray-700">Reg. No: HMC-39482 | 123 Wellness Ave, Health City | +1 (555) 123-4567</div>
//                         </div>
                        
//                         <!-- Patient Info Table -->
//                         <table class="w-full border-collapse">
//                             <tr>
//                                 <td class="border-2 border-black px-4 py-3 text-xs font-bold w-[18%] bg-white">Patient Name</td>
//                                 <td class="border-2 border-black px-4 py-3 text-xs w-[32%]">${patientName}</td>
//                                 <td class="border-2 border-black px-4 py-3 text-xs font-bold w-[18%] bg-white">MRN</td>
//                                 <td class="border-2 border-black px-4 py-3 text-xs w-[32%]">${mrn}</td>
//                             </tr>
//                             <tr>
//                                 <td class="border-2 border-black px-4 py-3 text-xs font-bold bg-white">Age</td>
//                                 <td class="border-2 border-black px-4 py-3 text-xs">${age}</td>
//                                 <td class="border-2 border-black px-4 py-3 text-xs font-bold bg-white">Gravida/Para</td>
//                                 <td class="border-2 border-black px-4 py-3 text-xs">${gravidaPara}</td>
//                             </tr>
//                             <tr>
//                                 <td class="border-2 border-black px-4 py-3 text-xs font-bold bg-white">Visit Date</td>
//                                 <td class="border-2 border-black px-4 py-3 text-xs">${this.formatDate(visit.visit_date)}</td>
//                                 <td class="border-2 border-black px-4 py-3 text-xs font-bold bg-white">Physician</td>
//                                 <td class="border-2 border-black px-4 py-3 text-xs">${visit.seen_by}, MD</td>
//                             </tr>
//                         </table>
                        
//                         <!-- Maternal Examination Section -->
//                         <div class="bg-gray-300 px-4 py-2.5 font-bold text-xs uppercase tracking-widest text-gray-600 border-t-[3px] border-b-2 border-black">
//                             MATERNAL EXAMINATION
//                         </div>
//                         <table class="w-full border-collapse">
//                             <tr>
//                                 <td class="border-2 border-black px-4 py-3 text-xs w-1/4">
//                                     <span class="cell-label">BP</span>
//                                     <span>${visit.bp} mmHg</span>
//                                 </td>
//                                 <td class="border-2 border-black px-4 py-3 text-xs w-1/4">
//                                     <span class="cell-label">Pulse</span>
//                                     <span>${visit.pulse || 'N/A'} bpm</span>
//                                 </td>
//                                 <td class="border-2 border-black px-4 py-3 text-xs w-1/4">
//                                     <span class="cell-label">Weight</span>
//                                     <span>${visit.weight} kg</span>
//                                 </td>
//                                 <td class="border-2 border-black px-4 py-3 text-xs w-1/4">
//                                     <span class="cell-label">SFH</span>
//                                     <span>${visit.sfh || 'N/A'} cm</span>
//                                 </td>
//                             </tr>
//                             <tr>
//                                 <td class="border-2 border-black px-4 py-3 text-xs">
//                                     <span class="cell-label">Gestational Age</span>
//                                     <span>${visit.gest_age_weeks}w + ${visit.gest_age_days}d</span>
//                                 </td>
//                                 <td class="border-2 border-black px-4 py-3 text-xs">
//                                     <span class="cell-label">Presentation</span>
//                                     <span>${visit.presentation || 'Not assessed'}</span>
//                                 </td>
//                                 <td class="border-2 border-black px-4 py-3 text-xs">
//                                     <span class="cell-label">FHR</span>
//                                     <span>${visit.fetal_heart || 'Not recorded'}</span>
//                                 </td>
//                                 <td class="border-2 border-black px-4 py-3 text-xs"></td>
//                             </tr>
//                         </table>
                        
//                         <!-- Clinical Notes Section -->
//                         <div class="bg-gray-300 px-4 py-2.5 font-bold text-xs uppercase tracking-widest text-gray-600 border-t-[3px] border-b-2 border-black">
//                             CLINICAL NOTES
//                         </div>
//                         <table class="w-full border-collapse">
//                             <tr>
//                                 <td class="border-2 border-black px-4 py-3 text-xs font-bold w-1/4 bg-white">Complaints</td>
//                                 <td class="border-2 border-black px-4 py-3 text-xs" colspan="3">${visit.complaints}</td>
//                             </tr>
//                             <tr>
//                                 <td class="border-2 border-black px-4 py-3 text-xs font-bold bg-white">Risks</td>
//                                 <td class="border-2 border-black px-4 py-3 text-xs" colspan="3">${visit.risks}</td>
//                             </tr>
//                             <tr>
//                                 <td class="border-2 border-black px-4 py-3 text-xs font-bold bg-white">Assessment / Plan</td>
//                                 <td class="border-2 border-black px-4 py-3 text-xs" colspan="3">
//                                     ${visit.plan_of_management || 'N/A'}${visit.tests ? '; Tests: ' + visit.tests : ''}${visit.scans ? '; ' + visit.scans + ' scheduled' : ''}
//                                 </td>
//                             </tr>
//                         </table>
                        
//                         <!-- Follow-up & Billing Section -->
//                         <div class="bg-gray-300 px-4 py-2.5 font-bold text-xs uppercase tracking-widest text-gray-600 border-t-[3px] border-b-2 border-black">
//                             FOLLOW-UP & BILLING
//                         </div>
//                         <table class="w-full border-collapse">
//                             <tr>
//                                 <td class="border-2 border-black px-4 py-3 text-xs w-1/2">
//                                     <span class="cell-label">Next Visit</span>
//                                     <span>${this.formatDate(visit.next_visit)}</span>
//                                 </td>
//                                 <td class="border-2 border-black px-4 py-3 text-xs w-1/2">
//                                     <span class="cell-label">Amount to Collect</span>
//                                     <span>₹${visit.amount_to_collect || 0}</span>
//                                 </td>
//                             </tr>
//                         </table>
                        
//                         <!-- Signature Section -->
//                         <div class="flex mt-10 px-6">
//                             <div class="flex-1 pt-12 pb-2.5 text-center">
//                                 <div class="border-t-2 border-black pt-2 text-xs w-72 mx-auto">Doctor's Signature</div>
//                             </div>
//                             <div class="flex-1 pt-12 pb-2.5 text-center">
//                                 <div class="border-t-2 border-black pt-2 text-xs w-72 mx-auto">Patient Signature</div>
//                             </div>
//                         </div>
                        
//                         <!-- Footer -->
//                         <div class="text-center px-4 py-4 text-[10px] border-t-[3px] border-black text-gray-700 bg-gray-50 print-bg">
//                             Confidential Medical Record — Printed on: ${dateFull}
//                         </div>
//                     </div>
//                 </body>
//             </html>
//         `;
//     }

//     static print(props: PrintTemplateProps): void {
//         const printWindow = window.open('', '_blank');
//         if (!printWindow) return;

//         const htmlContent = this.generateHTML(props);
//         printWindow.document.write(htmlContent);
//         printWindow.document.close();
//         printWindow.focus();
        
//         setTimeout(() => {
//             printWindow.print();
//         }, 500);
//     }
// }

// src/utils/generateVisitPrintHTML.ts

export function generateVisitPrintHTML(visits: any[], printDateTime: string, printDateFull: string) {
    const formatDate = (date: any): string => {
        if (!date) return '';
        const d = new Date(date);
        return d.toLocaleDateString('en-US', { 
            day: 'numeric',
            month: 'short', 
            year: 'numeric'
        });
    };

    const visitsHTML = visits.map((visit: any, index: number) => `
        <div class="max-w-4xl mx-auto border-[3px] border-black ${index > 0 ? 'mt-8 page-break' : ''}">
            <div class="flex justify-between px-5 py-2.5 text-[11px] bg-gray-50 print-bg">
                <span>${printDateTime}</span>
                <span>Medical Report - Prenatal Visit</span>
            </div>

            <div class="border-b-[3px] border-black px-6 py-5 bg-white">
                <h1 class="text-2xl font-bold mb-2 tracking-wide">MEDIHEALTH CLINIC</h1>
                <div class="text-[11px] text-gray-700 mb-1">Obstetrics • Gynecology • Maternal-Fetal Medicine</div>
                <div class="text-[11px] text-gray-700">Reg. No: HMC-39482 | 123 Wellness Ave, Health City | +1 (555) 123-4567</div>
            </div>

            <table class="w-full border-collapse">
                <tr>
                    <td class="border-2 border-black px-4 py-3 text-xs font-bold w-[18%] bg-white">Patient Name</td>
                    <td class="border-2 border-black px-4 py-3 text-xs w-[32%]">Jane Doe</td>
                    <td class="border-2 border-black px-4 py-3 text-xs font-bold w-[18%] bg-white">MRN</td>
                    <td class="border-2 border-black px-4 py-3 text-xs w-[32%]">MH202501</td>
                </tr>
                <tr>
                    <td class="border-2 border-black px-4 py-3 text-xs font-bold bg-white">Age</td>
                    <td class="border-2 border-black px-4 py-3 text-xs">27 years</td>
                    <td class="border-2 border-black px-4 py-3 text-xs font-bold bg-white">Gravida/Para</td>
                    <td class="border-2 border-black px-4 py-3 text-xs">G1P0</td>
                </tr>
                <tr>
                    <td class="border-2 border-black px-4 py-3 text-xs font-bold bg-white">Visit Date</td>
                    <td class="border-2 border-black px-4 py-3 text-xs">${formatDate(visit.visit_date)}</td>
                    <td class="border-2 border-black px-4 py-3 text-xs font-bold bg-white">Physician</td>
                    <td class="border-2 border-black px-4 py-3 text-xs">${visit.seen_by}, MD</td>
                </tr>
            </table>

            <div class="bg-gray-300 px-4 py-2.5 font-bold text-xs uppercase tracking-widest text-gray-600 border-t-[3px] border-b-2 border-black">
                MATERNAL EXAMINATION
            </div>

            <table class="w-full border-collapse">
                <tr>
                    <td class="border-2 border-black px-4 py-3 text-xs w-1/4"><span class="cell-label">BP</span>${visit.bp} mmHg</td>
                    <td class="border-2 border-black px-4 py-3 text-xs w-1/4"><span class="cell-label">Pulse</span>${visit.pulse || 'N/A'} bpm</td>
                    <td class="border-2 border-black px-4 py-3 text-xs w-1/4"><span class="cell-label">Weight</span>${visit.weight} kg</td>
                    <td class="border-2 border-black px-4 py-3 text-xs w-1/4"><span class="cell-label">SFH</span>${visit.sfh || 'N/A'} cm</td>
                </tr>
                <tr>
                    <td class="border-2 border-black px-4 py-3 text-xs"><span class="cell-label">Gestational Age</span>${visit.gest_age_weeks}w + ${visit.gest_age_days}d</td>
                    <td class="border-2 border-black px-4 py-3 text-xs"><span class="cell-label">Presentation</span>${visit.presentation || 'Not assessed'}</td>
                    <td class="border-2 border-black px-4 py-3 text-xs"><span class="cell-label">FHR</span>${visit.fetal_heart || 'Not recorded'}</td>
                    <td class="border-2 border-black px-4 py-3 text-xs"></td>
                </tr>
            </table>

            <div class="bg-gray-300 px-4 py-2.5 font-bold text-xs uppercase tracking-widest text-gray-600 border-t-[3px] border-b-2 border-black">
                CLINICAL NOTES
            </div>

            <table class="w-full border-collapse">
                <tr>
                    <td class="border-2 border-black px-4 py-3 text-xs font-bold bg-white">Complaints</td>
                    <td class="border-2 border-black px-4 py-3 text-xs">${visit.complaints}</td>
                </tr>
                <tr>
                    <td class="border-2 border-black px-4 py-3 text-xs font-bold bg-white">Risks</td>
                    <td class="border-2 border-black px-4 py-3 text-xs">${visit.risks}</td>
                </tr>
                <tr>
                    <td class="border-2 border-black px-4 py-3 text-xs font-bold bg-white">Assessment / Plan</td>
                    <td class="border-2 border-black px-4 py-3 text-xs">${visit.plan_of_management || 'N/A'}</td>
                </tr>
            </table>

            <div class="bg-gray-300 px-4 py-2.5 font-bold text-xs uppercase tracking-widest text-gray-600 border-t-[3px] border-b-2 border-black">
                FOLLOW-UP & BILLING
            </div>

            <table class="w-full border-collapse">
                <tr>
                    <td class="border-2 border-black px-4 py-3 text-xs w-1/2"><span class="cell-label">Next Visit</span>${formatDate(visit.next_visit)}</td>
                    <td class="border-2 border-black px-4 py-3 text-xs w-1/2"><span class="cell-label">Amount to Collect</span>₹${visit.amount_to_collect || 0}</td>
                </tr>
            </table>

            <div class="flex mt-10 px-6">
                <div class="flex-1 pt-12 pb-2.5 text-center"><div class="border-t-2 border-black pt-2 text-xs w-72 mx-auto">Doctor's Signature</div></div>
                <div class="flex-1 pt-12 pb-2.5 text-center"><div class="border-t-2 border-black pt-2 text-xs w-72 mx-auto">Patient Signature</div></div>
            </div>

            <div class="text-center px-4 py-4 text-[10px] border-t-[3px] border-black text-gray-700 bg-gray-50 print-bg">
                Confidential Medical Record — Printed on: ${printDateFull}
            </div>
        </div>
    `).join('');

    return `
        <!DOCTYPE html>
        <html>
            <head>
                <meta charset="UTF-8">
                <title>Medical Report</title>
                <script src="https://cdn.tailwindcss.com"></script>
                <style>
                    @page { margin: 15mm; size: A4; }
                    @media print { .page-break { page-break-before: always; } }
                    .cell-label { font-weight: 700; margin-right: 1.25rem; }
                </style>
            </head>
            <body class="p-10 bg-white">
                ${visitsHTML}
            </body>
        </html>
    `;
}

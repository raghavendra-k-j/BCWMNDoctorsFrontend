import type { VisitSummaryPrint, PatientDetails } from "../../api/index/gynac-model-schema";
import i18n from "@/i18n/i18n";
import { gynecologyNamespace, prescriptionNamespace } from "@/i18n/namespaces";

import { PRINT_STYLES } from "./print-styles";
import { buildVisitPageHTML, type PrintContext } from "./print-ui";

export function generateVisitPrintHTML(
    visits: VisitSummaryPrint[],
    printDateTime: string,
    printDateFull: string,
    logoUrl: string
) {
    const t = (key: string) => i18n.t(`${gynecologyNamespace}:${key}`);
    const tPresc = (key: string) => i18n.t(`${prescriptionNamespace}:${key}`);
    const HOSPITAL_NAME = "WMN HEALTHCARE";
    const HOSPITAL_ADDRESS = "Bangalore, Karnataka";

    const ctx: PrintContext = {
        t,
        tPresc,
        logoUrl
    };

    const visitsHTML = visits.map((visit, index) => buildVisitPageHTML(visit, index, ctx)).join('');

    const documentTitle = `Gynaecology_Visit-${printDateFull}`;

    return `
        <!DOCTYPE html>
        <html>
            <head>
                <meta charset="UTF-8">
                <title>${documentTitle}</title>
                <script src="https://unpkg.com/pagedjs/dist/paged.polyfill.js"></script>
                <style>
                    ${PRINT_STYLES}
                </style>
            </head>
            <body>
            
                <!-- LEFT: Report Generated Timestamp -->
                <div id="print-footer-left">Report Generated: ${printDateTime}</div>
                
                <!-- RIGHT: Hospital Info -->
                <div class="print-footer-right">${HOSPITAL_NAME} • ${HOSPITAL_ADDRESS}</div>
                
                ${visitsHTML}
            </body>
        </html>
    `;
}

export default generateVisitPrintHTML;
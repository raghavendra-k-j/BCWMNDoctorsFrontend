export const getPrintStyles = (isMobile: boolean = false) => `
    /* Print Styles */
    @page { 
        margin: 1.5cm !important; 
        size: A4; 
        @top-center { content: element(doc-header); }
        @bottom-left { content: element(print-footer-left); }
        @bottom-center { content: "Page " counter(page) " of " counter(pages); }
        @bottom-right { content: element(print-footer-right); }
    }
    
    ${isMobile ? `
    #print-footer-left, .print-footer-right { display: none !important; }
    ` : ''}

    * { box-sizing: border-box; }
    
    body { 
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        margin: 0; 
        padding: ${isMobile ? '0' : '20px'};
        background-color: #f3f4f6;
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
        color: #111827;
        line-height: 1.5;
    }
    
    .print-page {
        max-width: 900px;
        margin: ${isMobile ? '0 auto' : '0 auto 40px auto'};
        background: white;
        padding: 24px;
        box-shadow: ${isMobile ? 'none' : '0 4px 6px rgba(0,0,0,0.1)'};
        page-break-after: always;
        page-break-inside: auto;
    }
    
    .page-break-before { page-break-before: always; }
    
    .header-section { margin-bottom: 0; }
    .header-content { 
        position: relative;
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 8px;
        padding-top: 4px;
    }
    
    .visit-info { width: 30%; overflow-wrap: anywhere; word-break: break-word; }
    .center-logo {
        width: 40%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        overflow-wrap: anywhere;
        word-break: break-word;
    }
    .center-logo .logo-wrap img,
    .center-logo img,
    .center-logo svg {
        max-height: 50px !important;
        height: 50px !important;
        width: auto !important;
    }
    .patient-info { width: 30%; text-align: right; overflow-wrap: anywhere; word-break: break-word; }
    
    .footer-section { overflow-wrap: anywhere; word-break: break-word; }
    
    .content-body { margin-bottom: 24px; }
    .section { margin-bottom: 20px; }
    .mb-4 { margin-bottom: 16px; }
    .mb-6 { margin-bottom: 24px; }
    
    /* Prescription Table - Print Optimization */
    .prescription-table {
        width: 100%;
        border-collapse: collapse;
        table-layout: fixed;
    }

    .prescription-table thead {
        display: table-header-group;
    }

    .prescription-table tbody {
        display: table-row-group;
    }

    .prescription-table tr {
        page-break-inside: avoid;
    }

    .prescription-table th,
    .prescription-table td {
        word-break: break-word;
        overflow-wrap: anywhere;
        word-wrap: break-word;
        hyphens: auto;
    }
    
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; vertical-align: top; }
    
    @media print {
        body { 
            background: white !important; 
            padding: 0 !important;
            font-size: 12px;
        }
        
        .print-page { 
            box-shadow: none !important;
            margin: 0 !important;
            padding: 20px !important;
            page-break-after: always;
            orphans: 3;
            widows: 3;
        }
        
        .page-break-before { page-break-before: always; }
        
        thead { display: table-header-group; }
        tbody { display: table-row-group; }
        
        tr { page-break-inside: avoid; }
        table { table-layout: fixed; }
        th, td { 
            word-break: break-word; 
            overflow-wrap: anywhere;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            hyphens: auto;
        }
        div[style*="overflow:hidden"] { overflow: visible !important; }
        
        .prescription-table {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
        }

        .prescription-table thead {
            display: table-header-group;
        }

        .prescription-table tbody {
            display: table-row-group;
        }

        .prescription-table tr {
            page-break-inside: avoid;
        }

        .prescription-table th,
        .prescription-table td {
            word-break: break-word;
            overflow-wrap: anywhere;
            word-wrap: break-word;
            hyphens: auto;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }
        
        .footer-section > div:nth-of-type(2) > div:nth-child(1),
        .footer-section > div:nth-of-type(2) > div:nth-child(2) {
            display: none !important;
        }
    }
    
    /* Mobile Print Helper */
    .mobile-print-button {
        display: none;
        position: fixed;
        bottom: 30px;
        left: 50%;
        transform: translateX(-50%);
        background: #1552d5ff;
        color: #fff;
        padding: 14px 28px;
        border-radius: 99px;
        font-weight: 700;
        box-shadow: 0 10px 25px -5px rgba(0,0,0,0.3);
        z-index: 10000;
        border: 1px solid rgba(255,255,255,0.1);
        cursor: pointer;
        font-size: 15px;
        text-transform: uppercase;
        letter-spacing: 0.025em;
        white-space: nowrap;
    }

    @media screen {
        .mobile-print-button { display: ${isMobile ? 'block' : 'none'}; }
        .print-page:last-child { page-break-after: auto; margin-bottom: 0; }
        .print-footer-right { display: none; }
    }
    
    /* FOOTER STYLING - Shows on ALL pages */
    #print-footer-left {
        position: running(print-footer-left);
        font-size: 8px;
        color: #111827;
        text-align: left;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        display: block;
    }
    
    .print-footer-right {
        position: running(print-footer-right);
        font-size: 8px;
        color: #111827;
        text-align: right;
        white-space: nowrap;
    }
`;

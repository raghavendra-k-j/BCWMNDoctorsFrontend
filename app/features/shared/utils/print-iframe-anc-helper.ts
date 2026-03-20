import { logger } from "@/core/utils/logger";

// Type declarations for paged.js
declare global {
    interface Window {
        Paged?: {
            on: (event: string, callback: () => void) => void;
        };
        PagedPolyfill?: {
            on?: (event: string, callback: () => void) => void;
            preview?: () => void;
            handler?: {
                pages?: unknown[];
            };
        };
    }
}

/**
 * Print HTML content using a hidden iframe with paged.js support.
 * Shows a loading overlay while preparing the print and handles page numbering.
 */
export function printWithIframe(htmlContent: string): void {
    // Create and show loading overlay
    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed;
        inset: 0;
        background: rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 999999;
    `;
    const overlayText = document.createElement('div');
    overlayText.style.cssText = `
        background: #fff;
        color: #111827;
        padding: 12px 16px;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 600;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;
    overlayText.textContent = 'Preparing print...';
    overlay.appendChild(overlayText);
    document.body.appendChild(overlay);

    // Create hidden iframe
    const iframe = document.createElement('iframe');
    iframe.style.cssText = `
        position: fixed;
        right: 0;
        bottom: 0;
        width: 0;
        height: 0;
        border: none;
    `;
    document.body.appendChild(iframe);

    // Get iframe document
    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!iframeDoc) {
        logger.error('Failed to access iframe document');
        if (overlay.parentNode) document.body.removeChild(overlay);
        if (iframe.parentNode) document.body.removeChild(iframe);
        return;
    }

    // Write content to iframe
    iframeDoc.open();
    iframeDoc.write(htmlContent);
    iframeDoc.close();

    // Extract title for window.open fallback
    const titleMatch = htmlContent.match(/<title>([\s\S]*?)<\/title>/i);
    const printTitle = titleMatch ? titleMatch[1].trim() : null;
    const originalTitle = document.title;

    // Function to trigger print
    const triggerPrint = () => {
        try {
            if (printTitle) {
                document.title = printTitle;
            }

            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();

            // Cleanup after print dialog closes
            setTimeout(() => {
                if (printTitle) {
                    document.title = originalTitle;
                }
                if (overlay.parentNode) {
                    document.body.removeChild(overlay);
                }
                if (iframe.parentNode) {
                    document.body.removeChild(iframe);
                }
            }, 500);
        } catch (error) {
            logger.error('Print error:', error);
            if (overlay.parentNode) document.body.removeChild(overlay);
            if (iframe.parentNode) document.body.removeChild(iframe);
        }
    };

    // Wait for paged.js to render pages
    iframe.onload = () => {
        const iframeWindow = iframe.contentWindow as any;

        // Try to listen for paged.js rendered event
        if (iframeWindow?.Paged?.on) {
            iframeWindow.Paged.on('rendered', triggerPrint);
            return;
        }

        if (iframeWindow?.PagedPolyfill?.on) {
            iframeWindow.PagedPolyfill.on('rendered', triggerPrint);
            return;
        }

        // Fallback: wait for paged.js to finish rendering
        const maxRetries = 50;
        let retryCount = 0;

        const checkPagedReady = () => {
            if (iframeWindow?.PagedPolyfill?.handler?.pages) {
                // Paged.js is ready
                triggerPrint();
            } else if (retryCount < maxRetries) {
                retryCount++;
                setTimeout(checkPagedReady, 100);
            } else {
                // Timeout - proceed with print anyway
                logger.warn('Paged.js did not initialize within expected time, proceeding with print');
                triggerPrint();
            }
        };

        // Give paged.js a moment to start, then check
        setTimeout(checkPagedReady, 500);
    };
}

/**
 * Alternative: Direct print without iframe (simpler but may have browser limitations)
 * Use this if iframe method causes issues
 */
export function printDirect(htmlContent: string): void {
    const printWindow = window.open('', '', 'height=400,width=600');

    if (!printWindow) {
        logger.error('Print window failed to open. Check browser pop-up settings.');
        return;
    }

    printWindow.document.write(htmlContent);
    printWindow.document.close();

    // Wait for paged.js to render
    const maxRetries = 50;
    let retryCount = 0;

    const checkAndPrint = () => {
        const win = printWindow as any;
        if (win?.PagedPolyfill?.handler?.pages) {
            // Ready to print
            printWindow.focus();
            printWindow.print();
            // Close window after print (user can control this)
            // setTimeout(() => printWindow.close(), 1000);
        } else if (retryCount < maxRetries) {
            retryCount++;
            setTimeout(checkAndPrint, 100);
        } else {
            // Timeout - proceed anyway
            printWindow.focus();
            printWindow.print();
        }
    };

    setTimeout(checkAndPrint, 500);
}
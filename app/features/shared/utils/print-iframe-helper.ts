import { isMobileDevice } from "@/features/meeting/core/device-specs";
import { logger } from "@/core/utils/logger";

/**
 * Print HTML content using a hidden iframe
 */
export function printWithIframe(htmlContent: string): void {
    // 1. Mobile/Tablet devices often block window.print() from an iframe.
    // We use a new window fallback for mobile to ensure compatibility.
    if (isMobileDevice()) {
        logger.info('Mobile device detected, using direct print window');
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            printWindow.document.write(htmlContent);
            printWindow.document.close();
            
            // Wait for paged.js if it's present
            const win = printWindow as any;
            const hasPagedJs = htmlContent.includes('paged.polyfill.js');
            
            const triggerMobilePrint = () => {
                printWindow.focus();
                printWindow.print();
            };

            if (hasPagedJs) {
                // If paged.js is used, wait for it to signal completion or timeout
                let attempts = 0;
                const checkReady = () => {
                    if (win?.PagedPolyfill?.handler?.pages || attempts > 20) {
                        triggerMobilePrint();
                    } else {
                        attempts++;
                        setTimeout(checkReady, 100);
                    }
                };
                checkReady();
            } else {
                setTimeout(triggerMobilePrint, 500);
            }
        }
        return;
    }

    // 2. Desktop implementation using hidden iframe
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

    // Fail-safe timeout to remove overlay if something hangs
    const timeoutId = setTimeout(() => {
        if (overlay.parentNode) {
            document.body.removeChild(overlay);
            logger.warn('Print preparation timed out for desktop view');
            
            // Fallback: try to print anyway if it's already in the iframe
            try {
                iframe.contentWindow?.focus();
                iframe.contentWindow?.print();
            } catch (e) {
                logger.error('Failed to trigger fallback print after timeout', e);
            }
        }
    }, 20000); // Increased to 20 seconds for safer desktop rendering

    const iframe = document.createElement('iframe');
    iframe.style.cssText = `
        position: fixed; right: 0; bottom: 0; 
        width: 1px; height: 1px; border: none;
        opacity: 0.01;
    `;
    document.body.appendChild(iframe);

    // Detect if paged.js is used in the content
    const needsPagedJs = htmlContent.includes('paged.polyfill.js') || htmlContent.includes('pagedjs');

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    iframe.src = url;

    iframe.onload = () => {
        const titleMatch = htmlContent.match(/<title>([\s\S]*?)<\/title>/i);
        const originalTitle = document.title;
        
        const doPrint = () => {
            clearTimeout(timeoutId);
            if (titleMatch) document.title = titleMatch[1].trim();
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
            if (titleMatch) document.title = originalTitle;
            
            // Cleanup
            if (overlay.parentNode) document.body.removeChild(overlay);
            setTimeout(() => {
                if (iframe.parentNode) {
                    document.body.removeChild(iframe);
                    URL.revokeObjectURL(url);
                }
            }, 1000);
        };

        const checkPagedJs = (attempts = 0) => {
            const win = iframe.contentWindow as any;
            if (win?.PagedPolyfill?.on || win?.Paged?.on) {
                const handler = win.PagedPolyfill || win.Paged;
                handler.on('rendered', doPrint);
                return;
            }
            
            if (attempts < 20) { 
                setTimeout(() => checkPagedJs(attempts + 1), 100);
            } else {
                doPrint();
            }
        };

        if (needsPagedJs) {
            checkPagedJs();
        } else {
            setTimeout(doPrint, 250);
        }
    };
}
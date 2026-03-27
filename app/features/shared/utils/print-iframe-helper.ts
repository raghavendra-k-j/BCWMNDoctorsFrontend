/**
 * Print HTML content using a hidden iframe
 */
export function printWithIframe(htmlContent: string): void {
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
            if (titleMatch) document.title = titleMatch[1].trim();
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
            if (titleMatch) document.title = originalTitle;
            
            // Cleanup with a small delay to ensure print dialog opened
            setTimeout(() => {
                if (overlay.parentNode) document.body.removeChild(overlay);
                if (iframe.parentNode) {
                    document.body.removeChild(iframe);
                    URL.revokeObjectURL(url);
                }
            }, 100);
        };

        let foundPagedJs = false;
        const checkPagedJs = (attempts = 0) => {
            const win = iframe.contentWindow as any;
            if (win && win.Paged && typeof win.Paged.on === 'function') {
                win.Paged.on('rendered', doPrint);
                foundPagedJs = true;
                return;
            }
            if (win && win.PagedPolyfill && typeof win.PagedPolyfill.on === 'function') {
                win.PagedPolyfill.on('rendered', doPrint);
                foundPagedJs = true;
                return;
            }
            
            if (attempts < 20) { // Try for 2 seconds
                setTimeout(() => checkPagedJs(attempts + 1), 100);
            } else {
                // Fallen back after all attempts
                if (!foundPagedJs) {
                    doPrint();
                }
            }
        };

        if (needsPagedJs) {
            checkPagedJs();
        } else {
            // Give a tiny bit of time for stylesheets to settle even without paged.js
            setTimeout(doPrint, 250);
        }
    };
}
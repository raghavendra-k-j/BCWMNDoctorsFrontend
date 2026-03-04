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
        width: 0; height: 0; border: none;
    `;
    document.body.appendChild(iframe);

    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
    if (!iframeDoc) {
        if (overlay.parentNode) document.body.removeChild(overlay);
        if (iframe.parentNode) document.body.removeChild(iframe);
        return;
    }

    iframeDoc.open();
    iframeDoc.write(htmlContent);
    iframeDoc.close();

    iframe.onload = () => {
        const titleMatch = htmlContent.match(/<title>([\s\S]*?)<\/title>/i);
        const originalTitle = document.title;
        const doPrint = () => {
            if (titleMatch) document.title = titleMatch[1].trim();
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
            if (titleMatch) document.title = originalTitle;
            if (overlay.parentNode) document.body.removeChild(overlay);
            if (iframe.parentNode) document.body.removeChild(iframe);
        };
        const win: any = iframe.contentWindow;
        if (win && win.Paged && typeof win.Paged.on === 'function') {
            win.Paged.on('rendered', doPrint);
            return;
        }
        if (win && win.PagedPolyfill && typeof win.PagedPolyfill.on === 'function') {
            win.PagedPolyfill.on('rendered', doPrint);
            return;
        }
        doPrint();
    };
}
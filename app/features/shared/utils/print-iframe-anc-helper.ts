/**
 * Print HTML content using a hidden iframe to avoid freezing the parent tab.
 * This approach keeps everything in the same tab and prevents pop-up blocker issues.
 */
export function printWithIframe(htmlContent: string): void {
    // Create iframe element
    const iframe = document.createElement('iframe');

    // Style iframe to be hidden
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = 'none';

    // Append to body
    document.body.appendChild(iframe);

    // Get iframe's document
    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;

    if (!iframeDoc) {
        console.error('Failed to access iframe document');
        document.body.removeChild(iframe);
        return;
    }

    // Write content to iframe
    iframeDoc.open();
    iframeDoc.write(htmlContent);
    iframeDoc.close();

    // Try to extract title from HTML
    const titleMatch = htmlContent.match(/<title>([\s\S]*?)<\/title>/i);
    const printTitle = titleMatch ? titleMatch[1].trim() : null;

    // Wait for content to load, then print
    iframe.onload = () => {
        try {
            // Small delay to ensure styles are loaded (especially Tailwind CDN)
            setTimeout(() => {
                const originalTitle = document.title;
                if (printTitle) {
                    document.title = printTitle;
                }

                iframe.contentWindow?.print();

                // Clean up iframe after print dialog closes
                // Note: We can't reliably detect when print dialog closes,
                // so we use a reasonable timeout
                setTimeout(() => {
                    if (printTitle) {
                        document.title = originalTitle;
                    }
                    if (iframe.parentNode) {
                        document.body.removeChild(iframe);
                    }
                }, 0);
            }, 0);
        } catch (error) {
            console.error('Print error:', error);
            if (iframe.parentNode) {
                document.body.removeChild(iframe);
            }
        }
    };
}


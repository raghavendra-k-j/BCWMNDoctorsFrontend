export interface PipOptions {
    width?: number;
    height?: number;
}

export function isDocumentPiPSupported(): boolean {
    return 'documentPictureInPicture' in window;
}


export function copyStylesToPiPWindow(pipWindow: Window) {
    const styleSheets = Array.from(document.styleSheets);
    styleSheets.forEach((styleSheet) => {
        try {
            if (styleSheet.href) {
                // Link tags
                const link = pipWindow.document.createElement('link');
                link.rel = 'stylesheet';
                link.href = styleSheet.href;
                pipWindow.document.head.appendChild(link);
            }
            else {
                // Inline style tags
                const cssRules = Array.from(styleSheet.cssRules).map((rule) => rule.cssText).join('');
                const style = pipWindow.document.createElement('style');
                style.textContent = cssRules;
                pipWindow.document.head.appendChild(style);
            }
            pipWindow.document.body.className ="h-screen overflow-y-hidden";
        }
        catch (e) {
            console.warn('Failed to copy stylesheet to PiP window', e);
        }
    });
}


export async function openDocumentPiP(options: PipOptions = {}): Promise<Window> {
    if (!isDocumentPiPSupported()) {
        throw new Error('Document Picture-in-Picture is not supported in this browser');
    }
    const { width = 640, height = 480 } = options;
    const pipWindow = await (window as any).documentPictureInPicture.requestWindow({
        width,
        height,
    });
    copyStylesToPiPWindow(pipWindow);
    return pipWindow;
}
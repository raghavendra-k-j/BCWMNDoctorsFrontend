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


/**
 * Mapping from native DOM event names to React prop handler names.
 * React stores event handlers on DOM elements via `__reactProps$` keys.
 */
const REACT_EVENT_MAP: Record<string, string> = {
    // Click events
    click: 'onClick',
    dblclick: 'onDoubleClick',
    // Mouse events
    mousedown: 'onMouseDown',
    mouseup: 'onMouseUp',
    mouseenter: 'onMouseEnter',
    mouseleave: 'onMouseLeave',
    mouseover: 'onMouseOver',
    mouseout: 'onMouseOut',
    // Pointer events (used by Radix UI for tooltips/popovers)
    pointerdown: 'onPointerDown',
    pointerup: 'onPointerUp',
    pointerenter: 'onPointerEnter',
    pointerleave: 'onPointerLeave',
    pointermove: 'onPointerMove',
    // Focus events (for keyboard-accessible tooltips)
    focusin: 'onFocus',
    focusout: 'onBlur',
    // Keyboard events
    keydown: 'onKeyDown',
    keyup: 'onKeyUp',
};

/**
 * Find the React internal props key on a DOM element.
 * React stores props via a key like `__reactProps$abc123`.
 */
function getReactProps(element: HTMLElement): Record<string, any> | null {
    const propsKey = Object.keys(element).find(k => k.startsWith('__reactProps$'));
    if (propsKey) {
        return (element as any)[propsKey];
    }
    return null;
}

/**
 * Set up event forwarding from a PiP window to React's event handlers.
 * 
 * When DOM elements are transferred to the PiP window, React's event delegation
 * (which listens on the main window's root container) can't catch events in the
 * PiP window. This function bridges that gap by:
 * 1. Listening for native events on the PiP window's document
 * 2. Walking up from the event target to find React's event handler props
 * 3. Invoking the handler directly
 * 
 * Returns a cleanup function that removes the listeners.
 */
export function setupPipEventForwarding(pipWindow: Window): () => void {
    const cleanups: (() => void)[] = [];

    for (const [nativeEvent, reactProp] of Object.entries(REACT_EVENT_MAP)) {
        const handler = (e: Event) => {
            let target = e.target as HTMLElement | null;
            // Walk up the DOM tree from the event target to find the nearest
            // element with a React handler for this event type
            while (target && target !== pipWindow.document.body) {
                const props = getReactProps(target);
                if (props?.[reactProp]) {
                    props[reactProp](e);
                    return;
                }
                target = target.parentElement;
            }
        };
        pipWindow.document.addEventListener(nativeEvent, handler, true);
        cleanups.push(() => pipWindow.document.removeEventListener(nativeEvent, handler, true));
    }

    return () => cleanups.forEach(fn => fn());
}

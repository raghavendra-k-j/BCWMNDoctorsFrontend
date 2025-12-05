import type React from "react";
import type { ReactElement } from "react";
import { createRoot } from "react-dom/client";

export interface PipHandle {
  pipWindow: Window;
  close: () => void;
}

export interface PipOptions {
  width?: number;
  height?: number;
}

/**
 * Check if Document Picture-in-Picture API is supported
 */
export function isDocumentPiPSupported(): boolean {
  return 'documentPictureInPicture' in window;
}

/**
 * Open a Document Picture-in-Picture window with React content
 */
export async function openDocumentPiP(
  content: HTMLElement,
  options: PipOptions = {}
): Promise<PipHandle> {
  // Check API support
  if (!isDocumentPiPSupported()) {
    throw new Error('Document Picture-in-Picture is not supported in this browser');
  }

  const { width = 640, height = 480 } = options;

  // Request PiP window
  const pipWindow = await (window as any).documentPictureInPicture.requestWindow({
    width,
    height,
  });

  // Copy stylesheets from parent document to PiP window
  const styleSheets = Array.from(document.styleSheets);
  styleSheets.forEach((styleSheet) => {
    try {
      const cssRules = Array.from(styleSheet.cssRules)
        .map((rule) => rule.cssText)
        .join('');
      const style = pipWindow.document.createElement('style');
      style.textContent = cssRules;
      pipWindow.document.head.appendChild(style);
    } catch (e) {
      // Handle cross-origin stylesheets
      const link = pipWindow.document.createElement('link');
      link.rel = 'stylesheet';
      link.href = (styleSheet as CSSStyleSheet).href!;
      pipWindow.document.head.appendChild(link);
    }
  });

  // Create a container for React content
  const container = pipWindow.document.createElement('div');
  pipWindow.document.body.appendChild(container);
  container.style.width = '100%';
  container.style.height = '100%';
  container.style.boxSizing = 'border-box';
  container.appendChild(content);
  // Render React content into the PiP window
  const root = createRoot(container);
  root.render(content as unknown as ReactElement);

  // Return handle to control PiP window
  return {
    pipWindow,
    close: () => {
      root.unmount();
      pipWindow.close();
    },
  };
}
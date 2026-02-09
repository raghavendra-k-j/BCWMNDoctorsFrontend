export const PRINT_LOGO_URL = "/branding/logo.png";

export function getPrintLogoHTML(logoUrl: string = PRINT_LOGO_URL) {
    return `<img src="${logoUrl}" alt="Logo" class="h-10 w-auto mb-1" />`;
}

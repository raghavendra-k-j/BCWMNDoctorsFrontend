export const PRINT_LOGO_URL = "https://ik.imagekit.io/raghu/wmn-logo_G38e_vT80.png";

export function getPrintLogoHTML(logoUrl: string = PRINT_LOGO_URL) {
    return `<img src="${logoUrl}" alt="Logo" class="h-10 w-auto mb-1" />`;
}

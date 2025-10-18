export function formatTemplate(template: string, replacements: { [k: string]: string | number }) {
    return Object.keys(replacements).reduce((s, key) => {
        const re = new RegExp(`\\{${key}\\}`, 'g');
        return s.replace(re, String(replacements[key]));
    }, template);
}
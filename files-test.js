import { promises as fs } from 'fs';
import path from 'path';

const ROOT = path.join('D:', 'Applications', 'Services', 'ClinicMgmtTesting', 'clinicmgmt_react_frontend', 'app');

function isUpperCaseName(name) {
    const letters = name.replace(/[^A-Za-z]/g, '');
    if (letters.length === 0) return false;
    return /^[A-Z]/.test(letters);
}

async function findUppercaseFiles(dir) {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    const results = [];
    for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            const sub = await findUppercaseFiles(fullPath);
            results.push(...sub);
        } else if (entry.isFile()) {
            const ext = path.extname(entry.name);
            if (ext !== '.ts' && ext !== '.tsx') continue;
            
            const base = path.parse(entry.name).name;
            if (isUpperCaseName(base)) results.push(fullPath);
        }
    }
    return results;
}

(async function main() {
    try {
        const found = await findUppercaseFiles(ROOT);
        if (!found || found.length === 0) {
            console.log('No uppercase .ts/.tsx filenames found in', ROOT);
            return;
        }
        console.log('Uppercase .ts/.tsx filenames:');
        for (const f of found) console.log(f);
    } catch (err) {
        console.error('Error scanning folder:', err.message);
        process.exitCode = 1;
    }
})();

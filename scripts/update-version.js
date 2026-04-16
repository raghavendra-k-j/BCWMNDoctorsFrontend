import { readFileSync, writeFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkgPath = resolve(__dirname, "../package.json");

const pkg = JSON.parse(readFileSync(pkgPath, "utf-8"));
const currentVersion = pkg.version;

const now = new Date();

// Format date parts: DD.MM.YYYY
const dd = String(now.getDate()).padStart(2, "0");
const mm = String(now.getMonth() + 1).padStart(2, "0");
const yyyy = now.getFullYear();

const todayDate = `${dd}.${mm}.${yyyy}`;

// Check if version already starts with today's date
const dateAlreadyMatches =
  currentVersion === todayDate || currentVersion.startsWith(todayDate + ".");

let newVersion;

if (dateAlreadyMatches) {
  // Append current time: DD.MM.YYYY.HH.MM.AMPM
  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";

  hours = hours % 12 || 12; // Convert 0-23 to 1-12
  const hh = String(hours).padStart(2, "0");

  newVersion = `${todayDate}.${hh}.${minutes}.${seconds}.${ampm}`;
} else {
  newVersion = todayDate;
}

pkg.version = newVersion;
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");

console.log(`Version updated: ${currentVersion} -> ${newVersion}`);

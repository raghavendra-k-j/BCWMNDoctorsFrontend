import { filteringFormatter } from "./base-formatters";
import type { InputFormatter } from "./types";

export function hospitalNumberFormatter(): InputFormatter {
    return filteringFormatter(/^[a-zA-Z0-9-]*$/);
}

// import { FieldState } from "@/ui/forms/field-state";
// import { useState } from "react";
// import { Button } from "@/ui/components/button";
// import { cn } from "@/ui/utils/cn";

// export type YearPickerProps = {
//     id?: string;
//     label?: string;
//     placeholder?: string;
//     field: FieldState<Date | null>;
//     disabled?: boolean;
//     allowClear?: boolean;
// };

// export function YearPicker({
//     id,
//     label,
//     placeholder = "Select Year",
//     field,
//     disabled = false,
//     allowClear = true,
// }: YearPickerProps) {
//     const [isOpen, setIsOpen] = useState(false);
//     const [displayYear, setDisplayYear] = useState(new Date().getFullYear());

//     const currentYear = field.value ? field.value.getFullYear() : null;
//     const startYear = Math.floor(displayYear / 10) * 10;
//     const years = Array.from({ length: 10 }, (_, i) => startYear + i);

//     const handleYearSelect = (year: number) => {
//         // If clicking the same year and allowClear is true, deselect it
//         if (allowClear && currentYear === year) {
//             field.value = null;
//             field.validate();
//             setIsOpen(false);
//             return;
//         }

//         const oldDate = field.value ?? new Date();
//         // Keep month/day, change year
//         const newDate = new Date(oldDate);
//         newDate.setFullYear(year);
//         field.value = newDate;
//         field.validate();
//         setIsOpen(false);
//     };

//     const handleClear = (e: React.MouseEvent) => {
//         e.stopPropagation(); // Prevent opening dropdown
//         field.value = null;
//         field.validate();
//     };

//     const handlePrevDecade = () => {
//         setDisplayYear(displayYear - 10);
//     };

//     const handleNextDecade = () => {
//         setDisplayYear(displayYear + 10);
//     };

//     return (
//         <div className="relative w-full">
//             {label && (
//                 <label htmlFor={id} className="block text-sm font-medium mb-2 text-gray-700">
//                     {label}
//                 </label>
//             )}
//             <div className="relative">
//                 <button
//                     type="button"
//                     id={id}
//                     disabled={disabled}
//                     onClick={() => !disabled && setIsOpen(!isOpen)}
//                     className={cn(
//                         "w-full px-3 py-2 border rounded-md text-sm text-left",
//                         "border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500",
//                         disabled ? "bg-gray-100 cursor-not-allowed" : "cursor-pointer hover:border-gray-400",
//                         allowClear && currentYear ? "pr-10" : ""
//                     )}
//                 >
//                     {currentYear ? currentYear.toString() : placeholder}
//                 </button>

//                 {/* Clear button */}
//                 {allowClear && currentYear && !disabled && (
//                     <button
//                         type="button"
//                         onClick={handleClear}
//                         className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100"
//                         aria-label="Clear year"
//                     >
//                         <svg 
//                             xmlns="http://www.w3.org/2000/svg" 
//                             width="16" 
//                             height="16" 
//                             viewBox="0 0 24 24" 
//                             fill="none" 
//                             stroke="currentColor" 
//                             strokeWidth="2" 
//                             strokeLinecap="round" 
//                             strokeLinejoin="round"
//                         >
//                             <line x1="18" y1="6" x2="6" y2="18"></line>
//                             <line x1="6" y1="6" x2="18" y2="18"></line>
//                         </svg>
//                     </button>
//                 )}

//                 {isOpen && !disabled && (
//                     <div className="absolute top-full left-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg p-4 z-50 w-72">
//                         {/* Header with navigation */}
//                         <div className="flex justify-between items-center mb-4">
//                             <Button
//                                 type="button"
//                                 variant="ghost"
//                                 size="sm"
//                                 onClick={handlePrevDecade}
//                                 className="p-1 h-8 w-8"
//                             >
//                                 ←
//                             </Button>
//                             <span className="font-semibold text-center flex-1 text-sm">
//                                 {startYear} - {startYear + 9}
//                             </span>
//                             <Button
//                                 type="button"
//                                 variant="ghost"
//                                 size="sm"
//                                 onClick={handleNextDecade}
//                                 className="p-1 h-8 w-8"
//                             >
//                                 →
//                             </Button>
//                         </div>

//                         {/* Year grid (5 columns) */}
//                         <div className="grid grid-cols-5 gap-2 mb-3">
//                             {years.map((year) => (
//                                 <button
//                                     key={year}
//                                     type="button"
//                                     onClick={() => handleYearSelect(year)}
//                                     className={cn(
//                                         "h-10 text-sm font-medium rounded transition-colors",
//                                         currentYear === year
//                                             ? "bg-blue-600 text-white hover:bg-blue-700"
//                                             : "bg-gray-100 text-gray-800 hover:bg-gray-200"
//                                     )}
//                                     title={currentYear === year && allowClear ? "Click again to deselect" : ""}
//                                 >
//                                     {year}
//                                 </button>
//                             ))}
//                         </div>

//                         {/* Clear and Close buttons */}
//                         <div className="flex gap-2">
//                             {allowClear && currentYear && (
//                                 <Button
//                                     type="button"
//                                     variant="outline"
//                                     size="sm"
//                                     onClick={() => {
//                                         field.value = null;
//                                         field.validate();
//                                         setIsOpen(false);
//                                     }}
//                                     className="flex-1 text-xs"
//                                 >
//                                     Clear
//                                 </Button>
//                             )}
//                             <Button
//                                 type="button"
//                                 variant="outline"
//                                 size="sm"
//                                 onClick={() => setIsOpen(false)}
//                                 className="flex-1 text-xs"
//                             >
//                                 Done
//                             </Button>
//                         </div>
//                     </div>
//                 )}
//             </div>

//             {field.error && (
//                 <p className="text-red-500 text-sm mt-1">{field.error}</p>
//             )}
//         </div>
//     );
// }
import { FieldState } from "@/ui/forms/field-state";
import { useState } from "react";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";

export type YearPickerProps = {
    id?: string;
    label?: string;
    placeholder?: string;
    field: FieldState<Date | null>;
    disabled?: boolean;
    allowClear?: boolean;
};

export function YearPicker({
    id,
    label,
    placeholder = "Select Year",
    field,
    disabled = false,
    allowClear = true,
}: YearPickerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [displayYear, setDisplayYear] = useState(new Date().getFullYear());

    const currentYear = field.value ? field.value.getFullYear() : null;
    const startYear = Math.floor(displayYear / 10) * 10;
    const years = Array.from({ length: 10 }, (_, i) => startYear + i);

    const handleYearSelect = (year: number) => {
        // If clicking the same year and allowClear is true, deselect it
        if (allowClear && currentYear === year) {
            field.value = null;
            field.validate();
            setIsOpen(false);
            return;
        }

        const oldDate = field.value ?? new Date();
        // Keep month/day, change year
        const newDate = new Date(oldDate);
        newDate.setFullYear(year);
        field.value = newDate;
        field.validate();
        setIsOpen(false);
    };

    const handlePrevDecade = () => {
        setDisplayYear(displayYear - 10);
    };

    const handleNextDecade = () => {
        setDisplayYear(displayYear + 10);
    };

    return (
        <div className="relative w-full">
            {label && (
                <label htmlFor={id} className="block text-sm font-medium mb-2 text-gray-700">
                    {label}
                </label>
            )}
            <div className="relative">
                <button
                    type="button"
                    id={id}
                    disabled={disabled}
                    onClick={() => !disabled && setIsOpen(!isOpen)}
                    className={cn(
                        "w-full px-3 py-2 border rounded-md text-sm text-left",
                        "border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500",
                        disabled ? "bg-gray-100 cursor-not-allowed" : "cursor-pointer hover:border-gray-400"
                    )}
                >
                    {currentYear ? currentYear.toString() : placeholder}
                </button>

                {isOpen && !disabled && (
                    <div className="absolute top-full left-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg p-4 z-50 w-72">
                        {/* Header with navigation */}
                        <div className="flex justify-between items-center mb-4">
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={handlePrevDecade}
                                className="p-1 h-8 w-8"
                            >
                                ←
                            </Button>
                            <span className="font-semibold text-center flex-1 text-sm">
                                {startYear} - {startYear + 9}
                            </span>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={handleNextDecade}
                                className="p-1 h-8 w-8"
                            >
                                →
                            </Button>
                        </div>

                        {/* Year grid (5 columns) */}
                        <div className="grid grid-cols-5 gap-2 mb-3">
                            {years.map((year) => (
                                <button
                                    key={year}
                                    type="button"
                                    onClick={() => handleYearSelect(year)}
                                    className={cn(
                                        "h-10 text-sm font-medium rounded transition-colors",
                                        currentYear === year
                                            ? "bg-blue-600 text-white hover:bg-blue-700"
                                            : "bg-gray-100 text-gray-800 hover:bg-gray-200"
                                    )}
                                    title={currentYear === year && allowClear ? "Click again to deselect" : ""}
                                >
                                    {year}
                                </button>
                            ))}
                        </div>

                        {/* Clear and Close buttons */}
                        <div className="flex gap-2">
                            {allowClear && currentYear && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        field.value = null;
                                        field.validate();
                                        setIsOpen(false);
                                    }}
                                    className="flex-1 text-xs"
                                >
                                    Clear
                                </Button>
                            )}
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setIsOpen(false)}
                                className="flex-1 text-xs"
                            >
                                Done
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {field.error && (
                <p className="text-red-500 text-sm mt-1">{field.error}</p>
            )}
        </div>
    );
}
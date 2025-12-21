import React, { useState, useRef, useEffect } from "react";

interface DataTableFooterMobileProps {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

/**
 * 📱 Professional Mobile DataTable Footer
 * - Compact, touch-friendly design
 * - Clean professional styling
 */
export function DataTableFooterMobile({
  currentPage,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
}: DataTableFooterMobileProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const startItem = Math.min((currentPage - 1) * pageSize + 1, totalItems);
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const [inputValue, setInputValue] = useState(currentPage.toString());
  const inputRef = useRef<HTMLInputElement>(null);

  // Keep input in sync when page changes
  useEffect(() => {
    setInputValue(currentPage.toString());
  }, [currentPage]);

  const handleInputSubmit = () => {
    const page = parseInt(inputValue, 10);
    if (!isNaN(page) && page >= 1 && page <= totalPages && page !== currentPage) {
      onPageChange(page);
    } else {
      setInputValue(currentPage.toString());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleInputSubmit();
      inputRef.current?.blur();
    }
  };

  return (
    <div className="w-full border-t border-gray-200 bg-white px-3 py-2">
      {/* 🔹 Compact Top Row */}
      <div className="flex items-center justify-between mb-2">
        {/* Items Count - More Compact */}
        <div className="text-xs text-gray-600 font-medium">
          {startItem}-{endItem} of {totalItems}
        </div>

        {/* Page Size Selector - Compact */}
        <div className="flex items-center gap-1">
          <label htmlFor="pageSizeMobile" className="text-xs text-gray-600 whitespace-nowrap">
            Rows:
          </label>
          <select
            id="pageSizeMobile"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="border border-gray-300 rounded-md px-2 py-1 text-xs text-gray-700 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
          >
            {[5, 10, 20, 25,50].map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 🔹 Compact Bottom Row */}
      <div className="flex items-center justify-between">
        {/* Page Info + Navigation - Combined */}
        <div className="flex items-center gap-2">
          {/* Navigation Buttons - Compact */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => onPageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="flex items-center justify-center w-8 h-8 rounded-md border border-gray-300 bg-white text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 active:bg-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors"
              aria-label="Previous page"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <button
              onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="flex items-center justify-center w-8 h-8 rounded-md border border-gray-300 bg-white text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-50 active:bg-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors"
              aria-label="Next page"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          {/* Page Info - Compact */}
          <div className="text-xs text-gray-600 flex items-center gap-1">
            <span className="font-medium text-gray-900">{currentPage}</span>
            <span className="text-gray-400">/</span>
            <span className="text-gray-600">{totalPages}</span>
          </div>
        </div>

        {/* Page Jump Input - Compact */}
        <div className="flex items-center gap-1">
          <span className="text-xs text-gray-600 whitespace-nowrap">Go to:</span>
          <input
            ref={inputRef}
            type="number"
            min={1}
            max={totalPages}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleInputSubmit}
            className="w-12 h-7 border border-gray-300 rounded text-center text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            aria-label={`Go to page, current page is ${currentPage}`}
          />
        </div>
      </div>

      {/* 🔹 Slim Progress Indicator */}
      <div className="mt-2 w-full bg-gray-100 rounded-full h-0.5">
        <div
          className="bg-blue-500 h-0.5 rounded-full transition-all duration-300"
          style={{ width: `${(currentPage / totalPages) * 100}%` }}
        />
      </div>
    </div>
  );
}
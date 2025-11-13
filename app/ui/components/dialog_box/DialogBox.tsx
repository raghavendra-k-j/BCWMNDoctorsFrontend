import React from "react";

interface DialogBoxProps {
  isOpen: boolean;
  title?: string;
  message?: string;
  onClose: () => void;
  confirmLabel?: string | null; // ✅ allow null
  onConfirm?: () => void;
  children?: React.ReactNode;
}

const DialogBox: React.FC<DialogBoxProps> = ({
  isOpen,
  title = "Notice",
  message,
  onClose,
  confirmLabel = "OK",
  onConfirm,
  children,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm">
        {title && <h2 className="text-lg font-semibold text-gray-800 mb-2">{title}</h2>}
        {message && <p className="text-sm text-gray-700 mb-3">{message}</p>}
        {children}

        {/* ✅ only show footer if confirmLabel is not null */}
        {confirmLabel && (
          <div className="mt-4 flex justify-end gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm rounded bg-gray-200 hover:bg-gray-300 transition"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                onConfirm?.();
                onClose();
              }}
              className="px-4 py-2 text-sm rounded bg-blue-600 text-white hover:bg-blue-700 transition"
            >
              {confirmLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DialogBox;

import { useState, useRef, useEffect } from 'react';
import { observer } from 'mobx-react-lite';
import { Pencil } from 'lucide-react';
import { cn } from '@/ui/utils/cn';

interface InlineEditableOrderProps {
    value: number | null;  // ✅ Allow null
    itemId: string;
    category: string;
    onSave: (itemId: string, newOrder: number, category: string) => Promise<void>;
}

export const InlineEditableOrder = observer(({ value, itemId, category, onSave }: InlineEditableOrderProps) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editValue, setEditValue] = useState((value ?? 1).toString());  // ✅ Default to "1" if null
    const [isSaving, setIsSaving] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    // ✅ Update editValue when value prop changes
    useEffect(() => {
        setEditValue((value ?? 1).toString());
    }, [value]);

    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [isEditing]);

    const handleSave = async () => {
        const newOrder = parseInt(editValue);
        if (isNaN(newOrder) || newOrder < 1) {
            setEditValue((value ?? 1).toString());  // ✅ Reset to current or default
            setIsEditing(false);
            return;
        }

        if (newOrder === value) {
            setIsEditing(false);
            return;
        }

        setIsSaving(true);
        try {
            await onSave(itemId, newOrder, category);
            setIsEditing(false);
        } catch (error) {
            setEditValue((value ?? 1).toString());  // ✅ Reset on error
        } finally {
            setIsSaving(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleSave();
        } else if (e.key === 'Escape') {
            setEditValue((value ?? 1).toString());  // ✅ Reset on escape
            setIsEditing(false);
        }
    };

    const handleBlur = () => {
        handleSave();
    };

    // ✅ Handle null value display
    const displayValue = value ?? 1;

    if (isEditing) {
        return (
            <input
                ref={inputRef}
                type="number"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={handleBlur}
                disabled={isSaving}
                className={cn(
                    "w-16 px-2 py-1 text-center font-medium text-slate-700",
                    "border border-blue-500 rounded",
                    "focus:outline-none focus:ring-1 focus:ring-blue-500",
                    isSaving && "opacity-50 cursor-wait"
                )}
                min={1}
            />
        );
    }

    return (
        <button
            onClick={() => setIsEditing(true)}
            className={cn(
                "group flex items-center gap-1.5 px-2 py-1 rounded",
                "hover:bg-slate-100 transition-colors",
                "focus:outline-none focus:ring-1 focus:ring-blue-500"
            )}
        >
            <span className="font-medium text-slate-700">{displayValue}</span>
            <Pencil className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>
    );
});
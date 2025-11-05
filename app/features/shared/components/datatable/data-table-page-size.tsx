import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select";
import { useTranslation } from 'react-i18next';
import { commonNamespace } from "@/i18n/namespaces";

interface DataTablePageSizeProps {
  onPageSizeChange: (size: number) => void;
  value: number;
  options?: number[];
}

export function DataTablePageSize({ onPageSizeChange, value, options }: DataTablePageSizeProps) {
  const { t } = useTranslation(commonNamespace);
  const baseOptions = options || [10, 25, 50, 100];

  // Add current value if not in options, then sort
  const resolvedOptions = baseOptions.includes(value)
    ? baseOptions
    : [...baseOptions, value].sort((a, b) => a - b);

  return (
    <Select onValueChange={(value) => onPageSizeChange(Number(value))} value={value.toString()}>
      <SelectTrigger className="w-auto h-8">
        <SelectValue>
          {value} {t('pagination_per_page_suffix')}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {resolvedOptions.map((size) => (
          <SelectItem key={size} value={size.toString()}>
            {size} {t('pagination_per_page_suffix')}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

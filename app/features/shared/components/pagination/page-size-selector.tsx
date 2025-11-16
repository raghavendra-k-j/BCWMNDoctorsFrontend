import { commonNamespace } from "@/i18n/namespaces";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select";
import { useTranslation } from 'react-i18next';

interface PageSizeSelectorProps {
  onPageSizeChange: (size: number) => void;
  value: number;
  options?: number[];
}

export function PageSizeSelector({ onPageSizeChange, value, options }: PageSizeSelectorProps) {
  const { t } = useTranslation(commonNamespace);
  const baseOptions = options || [5, 10, 25, 50, 100];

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

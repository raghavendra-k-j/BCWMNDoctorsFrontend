export interface DataFieldProps {
  icon: React.ReactNode
  label: string
  value: React.ReactNode
}

export function DataField({ icon, label, value }: DataFieldProps) {
  return (
    <div>
      <label className="flex items-center gap-1.5 text-sm-m font-medium text-secondary mb-2">
        {icon}
        {label}
      </label>
      <div className="text-base-m text-default font-medium">
        {value || "-"}
      </div>
    </div>
  )
}

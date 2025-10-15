export interface ProfileCardProps {
  icon: React.ReactNode
  title: string
  children: React.ReactNode
}

export function ProfileCard({ icon, title, children }: ProfileCardProps) {
  return (
    <div className="bg-surface rounded-lg shadow-sm border border-default">
      <div className="px-6 py-4 border-b border-default">
        <div className="flex items-center gap-2">
          {icon}
          <h2 className="text-base-m font-semibold text-strong">{title}</h2>
        </div>
      </div>
      <div className="p-6">{children}</div>
    </div>
  )
}

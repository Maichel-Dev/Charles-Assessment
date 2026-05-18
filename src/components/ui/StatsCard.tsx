import { LucideIcon } from 'lucide-react'
import { cn } from '../../lib/utils'

interface StatsCardProps {
  title: string
  value: string
  description?: string
  icon: LucideIcon
  trend?: {
    value: string
    positive: boolean
  }
  className?: string
}

export function StatsCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  className,
}: StatsCardProps) {
  return (
    <div className={cn("relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md", className)}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <h3 className="mt-1 text-2xl font-bold text-slate-900">{value}</h3>
          
          {(description || trend) && (
            <div className="mt-1 flex items-center gap-2">
              {trend && (
                <span className={cn(
                  "text-xs font-medium",
                  trend.positive ? "text-slate-900" : "text-slate-500"
                )}>
                  {trend.positive ? '+' : '-'}{trend.value}
                </span>
              )}
              {description && (
                <span className="text-xs text-slate-400">{description}</span>
              )}
            </div>
          )}
        </div>
        
        <div className="rounded-xl bg-slate-50 p-3 text-slate-600">
          <Icon size={24} />
        </div>
      </div>
      
      {/* Decorative background element */}
      <div className="absolute -bottom-6 -right-6 h-24 w-24 rounded-full bg-slate-50 opacity-50" />
    </div>
  )
}

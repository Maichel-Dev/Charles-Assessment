import { ReactNode } from 'react'
import { cn } from '../../lib/utils'

interface GlassContainerProps {
  children: ReactNode
  className?: string
}

export function GlassContainer({ children, className }: GlassContainerProps) {
  return (
    <div className={cn(
      "rounded-3xl border border-white/40 bg-white/60 p-1 shadow-2xl backdrop-blur-xl",
      className
    )}>
      <div className="rounded-[1.4rem] bg-white/40 p-6 ring-1 ring-black/5">
        {children}
      </div>
    </div>
  )
}

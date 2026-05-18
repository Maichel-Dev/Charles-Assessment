import { cn } from '../../lib/utils'
import { Check } from 'lucide-react'

const STEPS = ['Personal', 'Address', 'Review'] as const

interface StepIndicatorProps {
  currentStep: number
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <ol className="flex items-center justify-center gap-2 sm:gap-6">
      {STEPS.map((label, index) => {
        const step = index + 1
        const isActive = step === currentStep
        const isComplete = step < currentStep
        
        return (
          <li key={label} className="flex items-center gap-3">
            <div
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold transition-all duration-300 shadow-sm",
                isActive
                  ? "bg-slate-900 text-white shadow-slate-200 translate-y-[-1px]"
                  : isComplete
                    ? "bg-slate-100 text-slate-900 ring-1 ring-slate-200"
                    : "bg-white text-slate-400 ring-1 ring-slate-200"
              )}
            >
              {isComplete ? <Check size={16} strokeWidth={3} /> : step}
            </div>
            
            <div className="flex flex-col">
              <span className={cn(
                "hidden text-[10px] font-bold uppercase tracking-widest sm:block",
                isActive ? "text-slate-900" : "text-slate-400"
              )}>
                Step {step}
              </span>
              <span
                className={cn(
                  "hidden text-sm font-bold sm:inline leading-none",
                  isActive ? "text-slate-900" : "text-slate-500"
                )}
              >
                {label}
              </span>
            </div>

            {index < STEPS.length - 1 && (
              <div className="hidden h-[2px] w-8 rounded-full bg-slate-100 sm:block mx-2" />
            )}
          </li>
        )
      })}
    </ol>
  )
}

import { useState, useRef, useEffect } from 'react'
import { Check, ChevronDown, Search } from 'lucide-react'
import { cn } from '../../lib/utils'

interface Option {
  id: string
  label: string
  sublabel?: string
}

interface CustomSelectProps {
  options: Option[]
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  icon?: React.ReactNode
}

export function CustomSelect({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  className,
  icon,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const containerRef = useRef<HTMLDivElement>(null)

  const selectedOption = options.find((o) => o.id === value)

  const filteredOptions = options.filter((o) =>
    o.label.toLowerCase().includes(search.toLowerCase()) ||
    o.sublabel?.toLowerCase().includes(search.toLowerCase())
  )

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className={cn('relative', className)} ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex h-11 w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm transition-all hover:bg-white hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-900/5',
          isOpen && 'border-slate-900 bg-white ring-2 ring-slate-900/5'
        )}
      >
        <div className="flex items-center gap-2 overflow-hidden">
          {icon && <div className="text-slate-400 shrink-0">{icon}</div>}
          <div className="flex flex-col items-start overflow-hidden">
            <span className={cn('truncate font-medium', !selectedOption && 'text-slate-400')}>
              {selectedOption ? selectedOption.label : placeholder}
            </span>
          </div>
        </div>
        <ChevronDown
          size={14}
          className={cn('text-slate-400 transition-transform duration-200', isOpen && 'rotate-180 text-slate-900')}
        />
      </button>

      {isOpen && (
        <div className="absolute z-[100] mt-2 min-w-[220px] right-0 origin-top-right animate-in fade-in zoom-in-95 duration-200">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10">
            <div className="relative border-b border-slate-100 p-2">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
              <input
                autoFocus
                className="w-full rounded-lg bg-slate-50 py-1.5 pl-8 pr-3 text-xs focus:outline-none focus:ring-1 focus:ring-slate-200"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="max-h-60 overflow-y-auto p-1 custom-scrollbar">
              {filteredOptions.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-400">No results found</div>
              ) : (
                filteredOptions.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      onChange(option.id)
                      setIsOpen(false)
                      setSearch('')
                    }}
                    className={cn(
                      'flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-slate-50',
                      option.id === value && 'bg-slate-50'
                    )}
                  >
                    <div className="flex flex-col">
                      <span className={cn('text-sm font-semibold', option.id === value ? 'text-slate-900' : 'text-slate-600')}>
                        {option.label}
                      </span>
                      {option.sublabel && (
                        <span className="text-[10px] text-slate-400 font-medium">{option.sublabel}</span>
                      )}
                    </div>
                    {option.id === value && <Check size={14} className="text-slate-900" />}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

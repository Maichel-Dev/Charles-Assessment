import { NavLink, Outlet } from 'react-router-dom'
import { Receipt, Users, LayoutDashboard } from 'lucide-react'
import { cn } from '../../lib/utils'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200',
    isActive
      ? 'bg-slate-900 text-white shadow-lg shadow-slate-200 translate-y-[-1px]'
      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
  )

export function AppLayout() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <header className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xl shadow-slate-200">
              <Receipt size={22} />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-slate-900 uppercase">Billing</h1>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Enterprise Edition</p>
            </div>
          </div>
          <nav className="flex items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>
              <LayoutDashboard size={18} />
              Invoices
            </NavLink>
            <NavLink to="/customers" className={navLinkClass}>
              <Users size={18} />
              Customers
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-10">
        <Outlet />
      </main>
      
      {/* Decorative gradients */}
      <div className="fixed top-0 right-0 -z-10 h-[500px] w-[500px] rounded-full bg-slate-100/50 blur-[120px]" />
      <div className="fixed bottom-0 left-0 -z-10 h-[500px] w-[500px] rounded-full bg-slate-200/20 blur-[120px]" />
    </div>
  )
}

import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, User, MapPin, Phone, Mail, ChevronLeft, ChevronRight, UserPlus, ArrowUpDown } from 'lucide-react'
import type { Customer } from '../../types'
import { Input } from '../ui/Input'
import { CustomSelect } from '../ui/CustomSelect'
import { Button } from '../ui/Button'

const PAGE_SIZE = 8

type SortKey = 'name' | 'email' | 'createdAt'

interface CustomerListProps {
  customers: Customer[]
}

export function CustomerList({ customers }: CustomerListProps) {
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<SortKey>('name')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    let list = [...customers]
    if (q) {
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          (c.phone?.toLowerCase().includes(q) ?? false),
      )
    }
    list.sort((a, b) => {
      const av = sortBy === 'createdAt' ? a.createdAt : a[sortBy]
      const bv = sortBy === 'createdAt' ? b.createdAt : b[sortBy]
      const cmp = String(av).localeCompare(String(bv))
      return sortDir === 'asc' ? cmp : -cmp
    })
    return list
  }, [customers, search, sortBy, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  )

  const sortOptions = [
    { id: 'name-asc', label: 'Name A–Z' },
    { id: 'name-desc', label: 'Name Z–A' },
    { id: 'email-asc', label: 'Email A–Z' },
    { id: 'createdAt-desc', label: 'Newest First' },
  ]

  return (
    <div className="flex flex-col">
      <div className="border-b border-slate-100 p-6">
        <div className="flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <Input
              placeholder="Search by name, email, or phone…"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              className="pl-10 h-10 bg-slate-50 border-none ring-1 ring-slate-200"
            />
          </div>
          <CustomSelect
            options={sortOptions}
            value={`${sortBy}-${sortDir}`}
            onChange={(val) => {
              const [key, dir] = val.split('-') as [SortKey, 'asc' | 'desc']
              setSortBy(key)
              setSortDir(dir)
            }}
            className="sm:w-48"
            icon={<ArrowUpDown size={14} />}
          />
        </div>
      </div>

      {paginated.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-20 text-center">
          <div className="rounded-full bg-slate-50 p-4 text-slate-300 mb-4">
            <User size={32} />
          </div>
          <p className="text-slate-500 font-medium">No customers found</p>
          <p className="text-slate-400 text-sm mt-1">Try a different search term or add a new customer.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-bold uppercase tracking-widest text-slate-500">
                <th className="px-6 py-4">Customer Details</th>
                <th className="px-6 py-4">Contact Info</th>
                <th className="px-6 py-4">Location</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {paginated.map((customer) => (
                <tr key={customer.id} className="group transition-colors hover:bg-slate-50/30">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 font-bold group-hover:bg-slate-900 group-hover:text-white transition-colors">
                        {customer.name.charAt(0)}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-900">{customer.name}</span>
                        <span className="text-xs text-slate-500 font-medium">ID: {customer.id.slice(0, 8)}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 text-sm text-slate-600">
                        <Mail size={14} className="text-slate-400" />
                        {customer.email}
                      </div>
                      {customer.phone && (
                        <div className="flex items-center gap-1.5 text-xs text-slate-500">
                          <Phone size={14} className="text-slate-400" />
                          {customer.phone}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-1.5 text-sm text-slate-600">
                      <MapPin size={14} className="text-slate-400" />
                      {customer.billingAddress.city}, {customer.billingAddress.state}
                    </div>
                  </td>
                  <td className="px-6 py-5 text-right">
                     <Button variant="ghost" className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link to={`/customers/${customer.id}`}>
                           <Search size={16} />
                        </Link>
                     </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-slate-100 p-6">
        <div className="flex items-center gap-2">
           <Button
            variant="outline"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="h-9 w-9 p-0 rounded-lg"
          >
            <ChevronLeft size={16} />
          </Button>
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2">
            Page {currentPage} <span className="text-slate-300">/</span> {totalPages}
          </span>
          <Button
            variant="outline"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="h-9 w-9 p-0 rounded-lg"
          >
            <ChevronRight size={16} />
          </Button>
        </div>

        <Link to="/customers/new">
          <Button variant="ghost" className="text-xs font-bold text-slate-500 hover:text-slate-900">
            <UserPlus size={16} className="mr-2" />
            Add Customer
          </Button>
        </Link>
      </div>
    </div>
  )
}

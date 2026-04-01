import { useProfileStore } from '../../store/profileStore.js';
import { Search } from 'lucide-react';

export default function CompanyFilter() {
  const { companyFilter, setCompanyFilter } = useProfileStore();

  return (
    <div className="relative">
      <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
      <input
        type="text"
        placeholder="Filter by company..."
        value={companyFilter}
        onChange={(e) => setCompanyFilter(e.target.value)}
        className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 w-40"
      />
    </div>
  );
}

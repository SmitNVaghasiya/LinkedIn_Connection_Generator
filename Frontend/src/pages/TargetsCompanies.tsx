import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Building2, Plus, Search, Filter, Upload, Trash2, ExternalLink } from 'lucide-react';
import ExcelUploader from '../components/upload/ExcelUploader.js';
import { useCompanyStore } from '../store/profileStore.js';

const industries = ['All', 'NLP', 'Computer Vision', 'MLOps', 'GenAI', 'Other'];

export default function TargetsCompanies() {
  const { companies, isLoading, fetchCompanies, deleteCompany } = useCompanyStore();
  const [search, setSearch] = useState('');
  const [industry, setIndustry] = useState('All');
  const [showUpload, setShowUpload] = useState(false);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const filtered = companies.filter((c: any) => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase());
    const matchIndustry = industry === 'All' || c.industry === industry;
    return matchSearch && matchIndustry;
  });

  const active = companies.filter((c: any) => c.status === 'Active').length;
  const exhausted = companies.filter((c: any) => c.status === 'Exhausted').length;

  return (
    <div className="p-5 max-w-6xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Targets & Companies</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {isLoading ? 'Loading…' : `${companies.length} companies in your database`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowUpload(!showUpload)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            Import
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Total', value: companies.length, color: 'text-slate-900' },
          { label: 'Active', value: active, color: 'text-emerald-600' },
          { label: 'Exhausted', value: exhausted, color: 'text-slate-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-200 px-4 py-3 shadow-sm">
            <p className="text-xs text-slate-400 uppercase font-bold mb-1">{label}</p>
            <p className={`text-3xl font-extrabold ${color}`}>{value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search companies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500 w-44"
          />
        </div>
        <div className="flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={industry}
            onChange={(e) => setIndustry(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-sm text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            {industries.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Upload section */}
      {showUpload && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl border border-slate-200 p-4"
        >
          <div className="flex items-center justify-between mb-3">
            <p className="text-base font-semibold text-slate-800">Import Companies</p>
            <button
              onClick={() => setShowUpload(false)}
              className="text-sm text-slate-400 hover:text-slate-600"
            >
              Cancel
            </button>
          </div>
          <ExcelUploader onSuccess={() => { setShowUpload(false); fetchCompanies(); }} />
        </motion.div>
      )}

      {/* Empty state */}
      {!isLoading && filtered.length === 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
          <Building2 className="w-8 h-8 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-500">No companies yet</p>
          <p className="text-xs text-slate-400 mt-1 mb-4">
            Import a CSV or Excel file with your target companies.
          </p>
          <button
            onClick={() => setShowUpload(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Import Companies
          </button>
        </div>
      )}

      {/* Companies table */}
      {filtered.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm"
        >
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Company
                </th>
                <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Industry
                </th>
                <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Size
                </th>
                <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-2.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((company: any, idx: number) => (
                <motion.tr
                  key={company.id ?? idx}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.02 }}
                  className="hover:bg-slate-50 transition-colors"
                >
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-blue-50 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-3.5 h-3.5 text-blue-500" />
                      </div>
                      <span className="text-sm font-semibold text-slate-800 truncate max-w-[140px]">
                        {company.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                      {company.industry ?? '—'}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-sm text-slate-500">{company.location ?? '—'}</td>
                  <td className="px-4 py-2.5 text-sm text-slate-500">{company.size ?? '—'}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
                        company.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                    >
                      {company.status ?? 'Active'}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {company.linkedInUrl && (
                        <a
                          href={company.linkedInUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-500 hover:text-blue-700 transition-colors"
                          title="Open LinkedIn"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        onClick={() => company.id && deleteCompany(company.id)}
                        className="text-slate-300 hover:text-red-500 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Rocket, ExternalLink, Upload, Download } from 'lucide-react';
import { useProfileStore, useProgressStore } from '../store/profileStore.js';
import ProgressBar from '../components/common/ProgressBar.js';
import { StatusDropdown } from '../components/common/StatusBadge.js';
import DateFilter from '../components/filters/DateFilter.js';
import CategoryFilter from '../components/filters/CategoryFilter.js';
import CompanyFilter from '../components/filters/CompanyFilter.js';
import ExcelUploader from '../components/upload/ExcelUploader.js';

export default function GrowthHub() {
  const { getFilteredProfiles, updateProfileStatus, fetchProfiles, fetchAvailableDates, isLoading } =
    useProfileStore();
  const { progress, fetchProgress } = useProgressStore();
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    fetchProfiles();
    fetchProgress();
    fetchAvailableDates();
  }, []);

  const filtered = getFilteredProfiles();
  const displayed = showAll ? filtered : filtered.slice(0, 12);

  const handleOpenAll = () => {
    // Open all immediately. Browser will block all but 1 UNLESS user allows popups.
    // Removing alert() because it is blocking and breaks the flow.
    filtered.forEach((p) => {
      window.open(p.linkedInUrl, '_blank');
    });
  };

  const handleExport = () => {
    const lines = [
      '# LinkedIn Growth Progress\n',
      `## Stats`,
      `- Starting: ${progress?.startingConnections ?? 80}`,
      `- Current: ${progress?.currentConnections ?? 80}`,
      `- Goal: ${progress?.goal ?? 500}`,
      `- Batches: ${progress?.batchesGenerated ?? 0}`,
      '',
      '## People Suggested (DO NOT REPEAT)',
      ...filtered.map((p) => `- ${p.name} — ${p.role ?? ''} @ ${p.company} — ${p.status}`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href: url, download: 'progress.md' });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-5 max-w-6xl mx-auto space-y-5">
      {/* Header row */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="text-xs font-bold text-blue-600 tracking-widest uppercase mb-1">
            Current Campaign
          </p>
          <h2 className="text-2xl font-extrabold text-slate-900">Growth Hub</h2>
          <p className="text-sm text-slate-500 mt-0.5 max-w-sm">
            Curated AI/ML connections — launch profiles, track status, export progress.
          </p>
        </div>

        {/* Progress card */}
        <div className="min-w-[220px]">
          <ProgressBar
            current={progress?.currentConnections ?? 80}
            goal={progress?.goal ?? 500}
          />
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h2 className="text-base font-semibold text-slate-800">
            {isLoading ? 'Loading…' : `${filtered.length} profiles for today`}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export Progress
          </button>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleOpenAll}
            disabled={filtered.length === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-sm font-semibold rounded-lg transition-colors shadow-sm"
          >
            <Rocket className="w-3.5 h-3.5" />
            Launch All ({filtered.length})
          </motion.button>
        </div>
      </div>

      {/* Filters row */}
      <div className="flex items-center gap-3 flex-wrap">
        <DateFilter />
        <CompanyFilter />
      </div>
      <CategoryFilter />

      {/* Table */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm"
      >
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-4 py-2.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Name
              </th>
              <th className="px-4 py-2.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Title
              </th>
              <th className="px-4 py-2.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Company
              </th>
              <th className="px-4 py-2.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Category
              </th>
              <th className="px-4 py-2.5 text-xs font-bold text-slate-400 uppercase tracking-wider text-center">
                Status
              </th>
              <th className="px-4 py-2.5 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {displayed.length === 0 && !isLoading && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-400">
                  No profiles for this date. Import a batch using the button below.
                </td>
              </tr>
            )}
            {displayed.map((profile, idx) => (
              <motion.tr
                key={(profile as any).id ?? idx}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: idx * 0.03 }}
                className="hover:bg-slate-50 transition-colors"
              >
                {/* Name */}
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <img
                      className="w-7 h-7 rounded-lg object-cover flex-shrink-0"
                      src={`https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=2563eb&color=fff&size=56&bold=true`}
                      alt={profile.name}
                    />
                    <span className="text-sm font-semibold text-slate-800 truncate max-w-[120px]">
                      {profile.name}
                    </span>
                  </div>
                </td>

                {/* Title */}
                <td className="px-4 py-2.5 text-sm text-slate-500 max-w-[100px] truncate">
                  {profile.role ?? '—'}
                </td>

                {/* Company */}
                <td className="px-4 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 bg-blue-50 rounded flex items-center justify-center text-xs font-bold text-blue-600 flex-shrink-0">
                      {profile.company.substring(0, 2).toUpperCase()}
                    </div>
                    <span className="text-sm text-slate-700 truncate max-w-[100px]">
                      {profile.company}
                    </span>
                  </div>
                </td>

                {/* Category */}
                <td className="px-4 py-2.5">
                  <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                    {profile.category}
                  </span>
                </td>

                {/* Status */}
                <td className="px-4 py-2.5 text-center">
                  <StatusDropdown
                    status={profile.status}
                    onChange={(s) =>
                      (profile as any).id && updateProfileStatus(String((profile as any).id), s)
                    }
                  />
                </td>

                {/* Action */}
                <td className="px-4 py-2.5 text-right">
                  <a
                    href={profile.linkedInUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm font-semibold transition-colors"
                  >
                    Open
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>

        {/* Show more */}
        {filtered.length > 12 && !showAll && (
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex justify-center">
            <button
              onClick={() => setShowAll(true)}
              className="text-sm text-blue-600 font-semibold hover:underline"
            >
              Show all {filtered.length} profiles
            </button>
          </div>
        )}
      </motion.div>

      {/* Import section — always open */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-slate-800">Add New Profiles</h2>
            <p className="text-xs text-slate-400 mt-0.5">Drop CSV or Excel files here to import new candidates.</p>
          </div>
          <Upload className="w-5 h-5 text-blue-500" />
        </div>
        <ExcelUploader />
      </div>
    </div>
  );
}

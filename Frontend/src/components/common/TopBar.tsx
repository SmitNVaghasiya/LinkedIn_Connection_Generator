import { useEffect } from 'react';
import { useProgressStore } from '../../store/profileStore.js';
import { Linkedin } from 'lucide-react';

export default function TopBar() {
  const { progress, fetchProgress } = useProgressStore();

  useEffect(() => {
    fetchProgress();
  }, []);

  const pct = progress
    ? Math.min(Math.round((progress.currentConnections / progress.goal) * 100), 100)
    : 0;

  return (
    <header className="w-full sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200 px-5 py-2.5 flex items-center justify-between">
      {/* Left */}
      <div className="flex items-center gap-1.5">
        <Linkedin className="w-4 h-4 text-blue-600" />
        <span className="text-base font-bold text-slate-900 tracking-tight">Growth Engine</span>
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {/* Mini progress */}
        <div className="hidden sm:flex items-center gap-2">
          <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-700"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-sm text-slate-500 font-medium whitespace-nowrap">
            {progress?.currentConnections ?? '—'}/{progress?.goal ?? '—'}
          </span>
        </div>

        {/* Progress pill */}
        <span className="text-sm font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
          {pct}%
        </span>
      </div>
    </header>
  );
}

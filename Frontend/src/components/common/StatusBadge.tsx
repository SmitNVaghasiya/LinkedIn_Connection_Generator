import { Profile } from '../../types/index.js';

const statusConfig: Record<Profile['status'], { label: string; cls: string }> = {
  Pending: { label: 'Pending', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  Sent: { label: 'Sent', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  Connected: { label: 'Connected', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  Skipped: { label: 'Skipped', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
  'Not Found': { label: 'Not Found', cls: 'bg-red-50 text-red-600 border-red-200' },
};

export default function StatusBadge({ status }: { status: Profile['status'] }) {
  const cfg = statusConfig[status] ?? statusConfig['Pending'];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-sm font-medium border ${cfg.cls}`}
    >
      {cfg.label}
    </span>
  );
}

export function StatusDropdown({
  status,
  onChange,
}: {
  status: Profile['status'];
  onChange: (status: Profile['status']) => void;
}) {
  const statuses: Profile['status'][] = ['Pending', 'Sent', 'Connected', 'Skipped', 'Not Found'];
  const cfg = statusConfig[status] ?? statusConfig['Pending'];
  return (
    <select
      value={status}
      onChange={(e) => onChange(e.target.value as Profile['status'])}
      className={`text-sm font-medium border rounded-full px-2 py-0.5 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer ${cfg.cls}`}
      style={{ background: 'transparent' }}
    >
      {statuses.map((s) => (
        <option key={s} value={s} className="bg-white text-slate-800">
          {s}
        </option>
      ))}
    </select>
  );
}

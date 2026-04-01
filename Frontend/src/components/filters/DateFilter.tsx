import { useProfileStore } from '../../store/profileStore.js';
import { Calendar } from 'lucide-react';

export default function DateFilter() {
  const { selectedDate, setSelectedDate, getAvailableDates } = useProfileStore();
  const availableDates = getAvailableDates();

  const fmt = (d: string) =>
    new Date(d + 'T00:00:00').toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });

  return (
    <div className="flex items-center gap-1.5">
      <Calendar className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
      <select
        value={selectedDate}
        onChange={(e) => setSelectedDate(e.target.value)}
        className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-sm text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
      >
        {availableDates.length > 0 ? (
          availableDates.map((date) => (
            <option key={date} value={date}>
              {fmt(date)}
            </option>
          ))
        ) : (
          <option value={selectedDate}>{fmt(selectedDate)}</option>
        )}
      </select>
    </div>
  );
}

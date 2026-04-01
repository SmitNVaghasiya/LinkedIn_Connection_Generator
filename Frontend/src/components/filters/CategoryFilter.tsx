import { useProfileStore } from '../../store/profileStore.js';
import { CategoryFilter as CategoryFilterType } from '../../types/index.js';

const categories: CategoryFilterType[] = [
  'All',
  'Founder',
  'Co-founder',
  'HR',
  'Leader',
  'Engineer',
  'Connected',
];

export default function CategoryFilter() {
  const { categoryFilter, setCategoryFilter } = useProfileStore();

  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => setCategoryFilter(cat)}
          className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
            cat === categoryFilter
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}

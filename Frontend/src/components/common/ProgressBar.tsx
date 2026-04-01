import { motion } from 'framer-motion';

interface ProgressBarProps {
  current: number;
  goal: number;
}

export default function ProgressBar({ current, goal }: ProgressBarProps) {
  const percentage = Math.min((current / goal) * 100, 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm"
    >
      <div className="flex justify-between items-center mb-2">
        <p className="text-sm text-slate-500 font-medium">Monthly Goal</p>
        <span className="text-sm font-bold text-blue-600">{percentage.toFixed(0)}%</span>
      </div>
      <p className="text-xl font-bold text-slate-900 mb-2.5">
        {current}{' '}
        <span className="text-base font-normal text-slate-400">/ {goal} connections</span>
      </p>
      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="h-full bg-gradient-to-r from-blue-500 to-blue-700 rounded-full"
        />
      </div>
    </motion.div>
  );
}

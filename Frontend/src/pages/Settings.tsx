import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, User, Target, Database, Moon, Sun, Download } from 'lucide-react';
import { useProgressStore } from '../store/profileStore.js';

export default function SettingsPage() {
  const { progress, updateConnections, fetchProgress } = useProgressStore();
  const [darkMode, setDarkMode] = useState(false);
  const [currentConn, setCurrentConn] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchProgress();
  }, []);

  useEffect(() => {
    if (progress) setCurrentConn(String(progress.currentConnections));
  }, [progress]);

  const handleSaveConnections = async () => {
    const val = parseInt(currentConn);
    if (!isNaN(val) && val >= 0) {
      await updateConnections(val);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const toggleDark = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  return (
    <div className="p-5 max-w-2xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-blue-50 rounded-xl flex items-center justify-center">
          <SettingsIcon className="w-4 h-4 text-blue-600" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Settings</h1>
          <p className="text-sm text-slate-500 mt-0.5">Customize your growth dashboard</p>
        </div>
      </div>

      {/* Profile */}
      <section className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3">
        <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <User className="w-4 h-4 text-blue-600" />
          Profile
        </h2>
        <div>
          <label className="block text-sm font-medium text-slate-600 mb-1">LinkedIn Profile URL</label>
          <input
            type="text"
            placeholder="https://linkedin.com/in/your-profile"
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </section>

      {/* Goals */}
      <section className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3">
        <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
          <Target className="w-4 h-4 text-blue-600" />
          Connection Goal
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">
              Current Connections
            </label>
            <input
              type="number"
              value={currentConn}
              onChange={(e) => setCurrentConn(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Target</label>
            <input
              type="number"
              value={progress?.goal ?? 500}
              readOnly
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-400"
            />
          </div>
        </div>
        <button
          onClick={handleSaveConnections}
          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          {saved ? '✓ Saved' : 'Save'}
        </button>
      </section>

      {/* Preferences */}
      <section className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <h2 className="text-base font-bold text-slate-800 mb-3">Preferences</h2>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {darkMode ? (
              <Moon className="w-4 h-4 text-slate-500" />
            ) : (
              <Sun className="w-4 h-4 text-slate-500" />
            )}
            <div>
              <p className="text-sm font-medium text-slate-800">Dark Mode</p>
              <p className="text-xs text-slate-400">Toggle light/dark theme</p>
            </div>
          </div>
          <button
            onClick={toggleDark}
            className={`w-10 h-5 rounded-full relative transition-colors ${
              darkMode ? 'bg-blue-600' : 'bg-slate-200'
            }`}
          >
            <div
              className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform shadow-sm ${
                darkMode ? 'translate-x-5' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Data management */}
      <section className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2">
        <h2 className="text-base font-bold text-slate-800 flex items-center gap-2 mb-2">
          <Database className="w-4 h-4 text-blue-600" />
          Data Management
        </h2>
        <button className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-sm font-medium rounded-lg transition-colors">
          <Download className="w-3.5 h-3.5" />
          Export All Data (JSON)
        </button>
        <p className="text-sm text-slate-400">
          Exports all profiles, companies, and progress history.
        </p>
      </section>

      {/* API - coming soon */}
      <section className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm opacity-50">
        <h2 className="text-base font-bold text-slate-800 mb-1 flex items-center gap-2">
          <SettingsIcon className="w-4 h-4 text-slate-400" />
          API Integration
          <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
            Coming soon
          </span>
        </h2>
        <p className="text-sm text-slate-400">
          Direct Claude API integration for automated batch generation.
        </p>
      </section>
    </div>
  );
}

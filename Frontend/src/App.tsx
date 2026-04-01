import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/common/Sidebar.js';
import TopBar from './components/common/TopBar.js';
import GrowthHub from './pages/GrowthHub.js';
import TargetsCompanies from './pages/TargetsCompanies.js';
import ClaudeIntegration from './pages/ClaudeIntegration.js';
import SettingsPage from './pages/Settings.js';

function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-slate-50">
        <Sidebar />
        {/* Sidebar is w-52 = 208px */}
        <div className="ml-52 flex-1 min-w-0">
          <TopBar />
          <main>
            <Routes>
              <Route path="/" element={<GrowthHub />} />
              <Route path="/targets" element={<TargetsCompanies />} />
              <Route path="/claude" element={<ClaudeIntegration />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;

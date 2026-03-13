import React, { useState } from 'react';

const SettingsPage = ({ theme, onThemeChange }) => {
  const [cleared, setCleared] = useState(false);

  const handleClearData = () => {
    if (confirm("Are you sure you want to permanently erase all your tasks?")) {
      localStorage.removeItem('zen_tasks');
      setCleared(true);
      setTimeout(() => window.location.reload(), 1500);
    }
  };

  return (
    <div className="page-container animate-fade-in">
      <h2 className="page-title">Settings</h2>
      <p className="page-subtitle">Configure your Zen Antigravity experience.</p>
      
      <div className="task-form mt-8">
        <div className="form-fields">
          <div className="flex gap-4 items-center justify-between mb-4 border-b pb-4" style={{ borderColor: 'var(--glass-border)' }}>
            <div>
              <h3 className="text-lg font-semibold" style={{ color: 'var(--text-color)' }}>Theme</h3>
              <p className="text-sm opacity-60">Choose your visual aesthetic</p>
            </div>
            <select 
              className="select-field"
              value={theme}
              onChange={(e) => onThemeChange(e.target.value)}
            >
              <option value="warm">Warm & Cozy (Organic)</option>
              <option value="techie">Dark Techie (Original)</option>
            </select>
          </div>

          <div className="flex gap-4 items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-red-400">Danger Zone</h3>
              <p className="text-sm text-gray-500">Reset application state and data</p>
            </div>
            <button 
              onClick={handleClearData}
              className="btn-submit !bg-red-500/10 hover:!bg-red-500/20 !text-red-500 !border-red-500/30 border !shadow-none"
            >
              {cleared ? 'Erased!' : 'Erase Data'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;

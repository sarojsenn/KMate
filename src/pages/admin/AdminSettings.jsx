import { useState } from 'react';
import { Save, Shield, Settings2, Globe, Bell } from 'lucide-react';

export default function AdminSettings() {
  const [saving, setSaving] = useState(false);
  
  // Dummy state for UI (backend logic would be added later)
  const [settings, setSettings] = useState({
    maintenanceMode: false,
    allowSignups: true,
    requireApproval: false,
    globalAlert: ''
  });

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      alert('Settings updated successfully!');
    }, 1000);
  };

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Platform Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Configure global platform behavior and rules.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* General Settings */}
        <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-white/10 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-white/5 flex items-center gap-2">
            <Settings2 size={18} className="text-gray-500" />
            <h2 className="font-semibold text-gray-900 dark:text-white">General Configuration</h2>
          </div>
          <div className="p-6 space-y-6">
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">Maintenance Mode</h3>
                <p className="text-sm text-gray-500">Temporarily block access to all non-admin users.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={settings.maintenanceMode} onChange={e => setSettings({...settings, maintenanceMode: e.target.checked})} />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-red-500"></div>
              </label>
            </div>

            <div className="flex items-center justify-between border-t border-gray-100 dark:border-white/5 pt-6">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">Allow New Signups</h3>
                <p className="text-sm text-gray-500">Let new KIIT students register on the platform.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={settings.allowSignups} onChange={e => setSettings({...settings, allowSignups: e.target.checked})} />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-emerald-500"></div>
              </label>
            </div>

            <div className="flex items-center justify-between border-t border-gray-100 dark:border-white/5 pt-6">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">Require Post Approval</h3>
                <p className="text-sm text-gray-500">Community posts must be approved by an admin before going live.</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" checked={settings.requireApproval} onChange={e => setSettings({...settings, requireApproval: e.target.checked})} />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-500"></div>
              </label>
            </div>

          </div>
        </div>

        {/* Global Announcement */}
        <div className="bg-white dark:bg-[#1a1a1a] rounded-xl border border-gray-200 dark:border-white/10 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-gray-100 dark:border-white/5 bg-gray-50 dark:bg-white/5 flex items-center gap-2">
            <Bell size={18} className="text-amber-500" />
            <h2 className="font-semibold text-gray-900 dark:text-white">Global Banner Alert</h2>
          </div>
          <div className="p-6">
            <p className="text-sm text-gray-500 mb-4">Display a dismissible warning banner at the top of every page (e.g., for scheduled downtime).</p>
            <input 
              type="text" 
              placeholder="e.g. Platform will be down for maintenance on Sunday..." 
              value={settings.globalAlert}
              onChange={e => setSettings({...settings, globalAlert: e.target.value})}
              className="w-full p-3 rounded-lg border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 text-gray-900 dark:text-white"
            />
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button 
            type="submit" 
            disabled={saving}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
          >
            <Save size={18} />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}

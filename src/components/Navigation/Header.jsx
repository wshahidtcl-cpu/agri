// src/components/Navigation/Header.jsx
import React, { useState } from 'react';
import { useFarm } from '../../context/FarmContext';
import { Sprout, Bell, CloudSun, Layers, Building, Settings, CheckCircle, BookOpen, Download, Upload, Database } from 'lucide-react';

export const Header = () => {
  const {
    data,
    updateUserSettings,
    selectedCropId,
    setSelectedCropId,
    totalUnreconciledAdvances,
    totalPendingCredits,
    setActiveTab,
    exportBackupData,
    importBackupData
  } = useFarm();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showCompanySettings, setShowCompanySettings] = useState(false);

  // Settings form state
  const [farmName, setFarmName] = useState(data.user.farm_name || 'Tariq Agri & Grain Farms');
  const [logoUrl, setLogoUrl] = useState(data.user.logo_url || 'https://images.unsplash.com/photo-1595838779870-7a0dfd12537f?w=120&auto=format&fit=crop&q=80');
  const [ownerName, setOwnerName] = useState(data.user.name || 'Chaudhry Muhammad Tariq');
  const [location, setLocation] = useState(data.user.farm_location || 'Multan, Punjab, Pakistan');
  const [phone, setPhone] = useState(data.user.phone || '+92 300 1234567');

  const unbookedKhataCount = (data.expenses || []).filter(e => !e.is_khata_booked && !e.is_personal_expense).length;
  const unbookedKhataTotal = (data.expenses || []).filter(e => !e.is_khata_booked && !e.is_personal_expense).reduce((sum, e) => sum + (Number(e.total_amount) || 0), 0);

  const pendingRemindersCount = (totalUnreconciledAdvances > 0 ? 1 : 0) + (totalPendingCredits > 0 ? 1 : 0) + (unbookedKhataCount > 0 ? 1 : 0);

  const handleSaveCompanySettings = (e) => {
    e.preventDefault();
    updateUserSettings({
      farm_name: farmName,
      logo_url: logoUrl,
      name: ownerName,
      farm_location: location,
      phone
    });
    setShowCompanySettings(false);
  };

  const handleRestoreFile = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target.result);
          if (confirm('Restoring will replace your current data with the backup file. Proceed?')) {
            const success = importBackupData(parsed);
            if (success) setShowCompanySettings(false);
          }
        } catch (err) {
          alert('Invalid backup file. Please select a valid JSON backup file.');
        }
      };
      reader.readAsText(file);
    }
  };

  const presetLogos = [
    'https://images.unsplash.com/photo-1595838779870-7a0dfd12537f?w=120&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=120&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=120&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1586771107445-d3ca888129ff?w=120&auto=format&fit=crop&q=80'
  ];

  return (
    <header className="farm-gradient-header text-white sticky top-0 z-30 shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Brand & Company Logo / Name */}
        <div
          onClick={() => {
            setFarmName(data.user.farm_name);
            setLogoUrl(data.user.logo_url);
            setOwnerName(data.user.name);
            setLocation(data.user.farm_location);
            setPhone(data.user.phone);
            setShowCompanySettings(true);
          }}
          className="flex items-center space-x-3 cursor-pointer group hover:opacity-95 transition-opacity"
          title="Click to edit Company Name & Logo"
        >
          {data.user.logo_url ? (
            <img
              src={data.user.logo_url}
              alt="Company Logo"
              className="w-10 h-10 rounded-xl object-cover border-2 border-white/40 shadow-sm group-hover:scale-105 transition-transform"
            />
          ) : (
            <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md border border-white/30">
              <Sprout className="w-6 h-6 text-emerald-200" />
            </div>
          )}
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold tracking-tight">{data.user.farm_name || 'Kisan Management'}</h1>
              <span className="bg-emerald-800/60 text-emerald-200 text-xs px-2 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                <Settings className="w-3 h-3" /> Edit Logo
              </span>
            </div>
            <p className="text-xs text-emerald-100/90 font-medium truncate max-w-[180px] sm:max-w-none">
              Owner: {data.user.name} • {data.user.farm_location.split(',')[0]}
            </p>
          </div>
        </div>

        {/* Right Actions: Weather, Crop Selector, Backup, Notifications */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Quick Weather Badge */}
          <div className="hidden md:flex items-center space-x-1.5 bg-white/10 text-xs px-3 py-1.5 rounded-lg border border-white/20">
            <CloudSun className="w-4 h-4 text-amber-300" />
            <span>32°C Sunny</span>
          </div>

          {/* Direct Database Backup Button */}
          <button
            onClick={exportBackupData}
            className="hidden sm:flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg border border-emerald-400/40 shadow-xs transition-all"
            title="Download Full Database JSON Backup"
          >
            <Download className="w-4 h-4 text-emerald-200" />
            <span>Backup Data</span>
          </button>

          {/* Global Crop Filter */}
          <div className="relative">
            <select
              value={selectedCropId}
              onChange={(e) => setSelectedCropId(e.target.value)}
              className="bg-white/20 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-white/30 focus:outline-none focus:ring-2 focus:ring-emerald-300 cursor-pointer appearance-none pr-7"
            >
              <option value="all" className="text-gray-900">All Crops ({data.crops?.length || 0})</option>
              {data.crops?.map((c) => (
                <option key={c.crop_id} value={c.crop_id} className="text-gray-900">
                  🌾 {c.name} ({c.season})
                </option>
              ))}
            </select>
            <Layers className="w-3.5 h-3.5 text-emerald-200 absolute right-2 top-2.5 pointer-events-none" />
          </div>

          {/* Notifications Bell */}
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all border border-white/20 text-white"
            title="Notifications & Alerts"
          >
            <Bell className="w-5 h-5" />
            {pendingRemindersCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-amber-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-bounce">
                {pendingRemindersCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Company / Farm Logo & Database Settings Modal */}
      {showCompanySettings && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs">
          <div className="flex min-h-full items-center justify-center p-4 sm:p-6 text-left">
            <div className="relative w-full max-w-md rounded-3xl bg-white shadow-2xl overflow-hidden my-8 border border-gray-100 animate-modal text-xs p-5 space-y-4 text-gray-900">
              <div className="flex justify-between items-center border-b border-gray-100 pb-3">
                <h3 className="font-bold text-base text-gray-900 flex items-center gap-2">
                  <Building className="w-5 h-5 text-emerald-600" /> Company Settings & Data Backup
                </h3>
                <button onClick={() => setShowCompanySettings(false)} className="text-gray-400 font-bold hover:text-gray-600">✕</button>
              </div>

              <form onSubmit={handleSaveCompanySettings} className="space-y-3">
                <div>
                  <label className="font-bold text-gray-700">Company / Farm Name</label>
                  <input
                    type="text"
                    value={farmName}
                    onChange={(e) => setFarmName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl p-2.5 mt-1 font-bold text-gray-900"
                    required
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700">Owner / Farmer Name</label>
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-300 rounded-xl p-2.5 mt-1"
                    required
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700">Company Logo Image URL</label>
                  <div className="flex space-x-2 mt-1">
                    <input
                      type="url"
                      value={logoUrl}
                      onChange={(e) => setLogoUrl(e.target.value)}
                      className="flex-1 bg-gray-50 border border-gray-300 rounded-xl p-2.5 text-xs"
                      placeholder="https://..."
                    />
                    {logoUrl && (
                      <img src={logoUrl} alt="Preview" className="w-9 h-9 rounded-xl object-cover border" />
                    )}
                  </div>

                  {/* Preset Logo Selection */}
                  <div className="mt-2 space-y-1">
                    <span className="text-[10px] text-gray-400 font-semibold block">Or Select a Preset Logo:</span>
                    <div className="flex space-x-2">
                      {presetLogos.map((url, idx) => (
                        <img
                          key={idx}
                          src={url}
                          alt="Logo preset"
                          onClick={() => setLogoUrl(url)}
                          className={`w-9 h-9 rounded-xl object-cover cursor-pointer border-2 transition-all ${
                            logoUrl === url ? 'border-emerald-600 scale-105 shadow-md' : 'border-gray-200 hover:border-gray-400'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-gray-700">Location (Pakistan)</label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-xl p-2.5 mt-1"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-gray-700">Contact Phone</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-300 rounded-xl p-2.5 mt-1"
                    />
                  </div>
                </div>

                {/* DATABASE BACKUP & RESTORE SECTION */}
                <div className="p-3.5 bg-emerald-50/80 rounded-2xl border border-emerald-200 space-y-2 mt-2">
                  <h4 className="font-bold text-emerald-950 flex items-center gap-1.5">
                    <Database className="w-4 h-4 text-emerald-700" /> Database Backup & Safety Restore
                  </h4>
                  <p className="text-[11px] text-emerald-900">
                    Export a complete JSON backup of all your farm crops, expenses, employees, and field logs.
                  </p>

                  <div className="flex space-x-2 pt-1">
                    <button
                      type="button"
                      onClick={exportBackupData}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 rounded-xl flex items-center justify-center gap-1 shadow-xs"
                    >
                      <Download className="w-3.5 h-3.5" /> Export Backup
                    </button>

                    <label className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-xl flex items-center justify-center gap-1 shadow-xs cursor-pointer">
                      <Upload className="w-3.5 h-3.5" /> Restore Backup
                      <input
                        type="file"
                        accept=".json"
                        onChange={handleRestoreFile}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="flex space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCompanySettings(false)}
                    className="flex-1 py-2.5 rounded-xl border border-gray-200 font-bold text-gray-600 hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle className="w-4 h-4" /> Save Logo & Info
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Notifications Drawer Dropdown */}
      {showNotifications && (
        <div className="absolute right-4 top-14 w-80 sm:w-96 bg-white text-gray-800 rounded-2xl shadow-2xl border border-gray-100 p-4 z-50 animate-modal">
          <div className="flex justify-between items-center pb-2 border-b border-gray-100">
            <h3 className="font-bold text-sm text-gray-900 flex items-center gap-2">
              <Bell className="w-4 h-4 text-emerald-600" /> Active Farm Alerts
            </h3>
            <button
              onClick={() => setShowNotifications(false)}
              className="text-xs text-gray-400 hover:text-gray-600 font-semibold"
            >
              Close
            </button>
          </div>
          <div className="space-y-2.5 mt-3 max-h-80 overflow-y-auto pr-1">
            {unbookedKhataCount > 0 && (
              <div
                onClick={() => {
                  setActiveTab('finance');
                  setShowNotifications(false);
                }}
                className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs flex items-start gap-2.5 cursor-pointer hover:bg-amber-100 transition-all"
              >
                <span className="text-base">📖</span>
                <div>
                  <p className="font-bold text-amber-900">Mandi Arhti Khata Warning</p>
                  <p className="text-amber-800 mt-0.5">
                    <strong>{unbookedKhataCount} expense(s)</strong> (Rs. {unbookedKhataTotal.toLocaleString()}) are pending Mandi Arhti paper register booking.
                  </p>
                </div>
              </div>
            )}
            {totalUnreconciledAdvances > 0 ? (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs flex items-start gap-2.5">
                <span className="text-base">⚠️</span>
                <div>
                  <p className="font-bold text-amber-900">Employee Advance Pending</p>
                  <p className="text-amber-800 mt-0.5">
                    An employee has an unreconciled advance balance of <strong>Rs. {totalUnreconciledAdvances.toLocaleString()}</strong>.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs flex items-start gap-2.5">
                <span className="text-base">✅</span>
                <div>
                  <p className="font-bold text-emerald-900">All Advances Settled</p>
                  <p className="text-emerald-800 mt-0.5">No pending employee imprest balances.</p>
                </div>
              </div>
            )}
            {totalPendingCredits > 0 && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs flex items-start gap-2.5">
                <span className="text-base">💳</span>
                <div>
                  <p className="font-bold text-red-900">Credit Payment Installment Active</p>
                  <p className="text-red-800 mt-0.5">
                    Vendor credit balance of <strong>Rs. {totalPendingCredits.toLocaleString()}</strong>.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

// src/components/Crops/CropsList.jsx
import React, { useState } from 'react';
import { useFarm } from '../../context/FarmContext';
import { Sprout, Plus, Calendar, MapPin, Trash2, CheckCircle } from 'lucide-react';

export const CropsList = () => {
  const { data, addCrop, deleteCrop, setActiveTab, setSelectedCropId } = useFarm();
  const [showAddCropModal, setShowAddCropModal] = useState(false);

  // New crop form state
  const [cropName, setCropName] = useState('Cotton');
  const [season, setSeason] = useState('Kharif 2026');
  const [variety, setVariety] = useState('Bt Cotton Hybrid');
  const [sowingDate, setSowingDate] = useState('2026-06-01');
  const [landArea, setLandArea] = useState(6);
  const [targetBudget, setTargetBudget] = useState(90000);

  const handleCreateCrop = (e) => {
    e.preventDefault();
    addCrop({
      name: cropName,
      season,
      variety,
      sowing_date: sowingDate,
      land_area: Number(landArea),
      land_unit: 'Acres',
      status: 'Active',
      target_budget: Number(targetBudget),
      notes: 'New crop cycle initiated'
    });
    setShowAddCropModal(false);
  };

  return (
    <div className="space-y-5 animate-modal">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-3xl border border-gray-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Sprout className="w-6 h-6 text-emerald-600" /> Multi-Crop Management Framework
          </h2>
          <p className="text-xs text-gray-500">
            {data.crops?.length || 0} Active Crops • Lifecycle & Days Since Sowing Tracker
          </p>
        </div>

        <button
          onClick={() => setShowAddCropModal(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add New Crop
        </button>
      </div>

      {/* Crops Grid */}
      {(!data.crops || data.crops.length === 0) ? (
        <div className="bg-white p-8 rounded-3xl border border-gray-200 text-center text-gray-500 text-xs">
          No crops found. Click <strong>"+ Add New Crop"</strong> to create your first crop!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {data.crops.map((crop) => {
            const assignedFields = (data.fields || []).filter(f => f.crop_id === crop.crop_id);
            const cropExpenses = (data.expenses || []).filter(e => e.crop_id === crop.crop_id && !e.is_personal_expense);
            const totalSpent = cropExpenses.reduce((sum, e) => sum + (Number(e.total_amount) || 0), 0);

            // Days since sowing
            const sowingDateObj = new Date(crop.sowing_date || '2026-07-06');
            const today = new Date('2026-08-20');
            const diffDays = Math.max(0, Math.floor((today - sowingDateObj) / (1000 * 60 * 60 * 24)));

            return (
              <div
                key={crop.crop_id}
                className="bg-white rounded-3xl border border-gray-200 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start border-b border-gray-100 pb-3">
                    <div>
                      <span className="badge-green text-[10px] font-bold px-2 py-0.5 rounded-md">
                        {crop.season}
                      </span>
                      <h3 className="font-bold text-gray-900 text-lg mt-1">{crop.name}</h3>
                      <p className="text-xs text-gray-500">Variety: {crop.variety}</p>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full border border-emerald-200">
                        Day {diffDays}
                      </span>
                      <button
                        onClick={() => {
                          if (confirm(`Delete crop ${crop.name}?`)) {
                            deleteCrop(crop.crop_id);
                          }
                        }}
                        className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl"
                        title="Delete Crop"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 text-xs">
                    <div className="flex justify-between text-gray-700">
                      <span className="text-gray-500">Land Area:</span>
                      <span className="font-bold text-gray-900">{crop.land_area} {crop.land_unit || 'Acres'}</span>
                    </div>
                    <div className="flex justify-between text-gray-700">
                      <span className="text-gray-500">Assigned Fields:</span>
                      <span className="font-bold text-emerald-700">{assignedFields.length} Fields</span>
                    </div>
                    <div className="flex justify-between text-gray-700">
                      <span className="text-gray-500">Total Spent:</span>
                      <span className="font-bold text-gray-900">Rs. {totalSpent.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Assigned Fields Chips */}
                  <div className="mt-3 pt-2 border-t border-gray-100 space-y-1">
                    <span className="text-[10px] text-gray-400 font-bold uppercase block">Fields Under Crop:</span>
                    <div className="flex flex-wrap gap-1">
                      {assignedFields.map((f) => (
                        <span key={f.field_id} className="bg-gray-100 text-gray-800 text-[10px] font-semibold px-2 py-0.5 rounded-md border">
                          📍 {f.field_name} ({f.area_in_acres}A)
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-gray-100">
                  <button
                    onClick={() => {
                      setSelectedCropId(crop.crop_id);
                      setActiveTab('fields');
                    }}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-xs transition-all flex items-center justify-center gap-1"
                  >
                    View Field Dashboard →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Crop Modal */}
      {showAddCropModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs">
          <div className="flex min-h-full items-center justify-center p-4 sm:p-6 text-left">
            <div className="relative w-full max-w-md rounded-3xl bg-white shadow-2xl overflow-hidden my-8 border border-gray-100 animate-modal text-xs">
              <div className="bg-emerald-800 text-white p-4 flex justify-between items-center">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Sprout className="w-5 h-5" /> Add New Crop
                </h3>
                <button onClick={() => setShowAddCropModal(false)} className="text-white font-bold">✕</button>
              </div>
              <form onSubmit={handleCreateCrop} className="p-5 space-y-3">
                <div>
                  <label className="font-bold text-gray-700">Crop Name</label>
                  <input
                    type="text"
                    value={cropName}
                    onChange={(e) => setCropName(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-gray-700">Season</label>
                    <select
                      value={season}
                      onChange={(e) => setSeason(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                    >
                      <option>Rabi 2026</option>
                      <option>Kharif 2026</option>
                      <option>Zaid 2026</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-gray-700">Variety</label>
                    <input
                      type="text"
                      value={variety}
                      onChange={(e) => setVariety(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-gray-700">Sowing Date</label>
                    <input
                      type="date"
                      value={sowingDate}
                      onChange={(e) => setSowingDate(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-gray-700">Land Area (Acres)</label>
                    <input
                      type="number"
                      value={landArea}
                      onChange={(e) => setLandArea(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                    />
                  </div>
                </div>
                <div className="flex space-x-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowAddCropModal(false)}
                    className="flex-1 py-2.5 rounded-xl border font-bold text-gray-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-bold shadow-md flex items-center justify-center gap-1"
                  >
                    <CheckCircle className="w-4 h-4" /> Save Crop
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

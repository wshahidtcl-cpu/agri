// src/components/Fields/FieldDetailView.jsx
import React, { useState } from 'react';
import { useFarm } from '../../context/FarmContext';
import { MapPin, Sprout, Plus, Activity, Coins, Trash2, ChevronLeft } from 'lucide-react';
import { DailyLogModal } from './DailyLogModal';
import { AddExpenseModal } from '../Finance/AddExpenseModal';
import { LiveWeatherCard } from '../Weather/LiveWeatherCard';

export const FieldDetailView = ({ field, onBack }) => {
  const { data, deleteField, deleteDailyLog } = useFarm();
  const [showLogModal, setShowLogModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);

  const parentCrop = data.crops?.find(c => c.crop_id === field.crop_id);
  const fieldLogs = (data.daily_logs || []).filter(l => l.field_id === field.field_id);
  const fieldExpenses = (data.expenses || []).filter(e => e.field_id === field.field_id || (e.field_allocations && e.field_allocations.some(fa => fa.field_id === field.field_id)));

  const fieldTotalSpent = fieldExpenses.reduce((sum, exp) => {
    if (exp.field_allocations && exp.field_allocations.length > 0) {
      const alloc = exp.field_allocations.find(fa => fa.field_id === field.field_id);
      return sum + (alloc ? alloc.allocated_amount : 0);
    }
    return sum + (exp.total_amount || 0);
  }, 0);

  return (
    <div className="space-y-5 animate-modal">
      {/* Header & Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="text-xs font-bold text-gray-600 hover:text-gray-900 flex items-center gap-1 bg-white px-3 py-1.5 rounded-xl border border-gray-200 shadow-xs"
        >
          <ChevronLeft className="w-4 h-4" /> Back to All Fields
        </button>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              if (confirm(`Delete ${field.field_name}?`)) {
                deleteField(field.field_id);
              }
            }}
            className="text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl border border-red-200 transition-all flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete Field
          </button>
          <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full border border-emerald-200">
            Active
          </span>
        </div>
      </div>

      {/* Live Weather Forecast Banner for Field GPS */}
      <LiveWeatherCard
        latitude={field.latitude || 30.1978}
        longitude={field.longitude || 71.4697}
        locationName={field.field_name}
      />

      {/* Main Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 text-white rounded-3xl p-5 shadow-lg relative overflow-hidden">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-white/20 text-xs font-bold px-2.5 py-0.5 rounded-md border border-white/30">
                {field.field_number}
              </span>
              <h2 className="text-2xl font-bold tracking-tight">{field.field_name}</h2>
            </div>
            <p className="text-emerald-100 text-xs mt-1">
              🌾 {parentCrop?.name || 'Crop'} ({parentCrop?.variety || 'Standard'}) • Sown {field.days_since_sowing || 0} days ago • {field.area_in_acres} Acres
            </p>
            <p className="text-emerald-200/80 text-[11px] mt-0.5">
              📍 Lat {field.latitude || 30.1978}, Lon {field.longitude || 71.4697} • Soil: {field.soil_type} (pH {field.soil_ph}, Organic Matter {field.organic_matter_percentage}%)
            </p>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => setShowLogModal(true)}
              className="bg-white text-emerald-900 hover:bg-emerald-50 text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> + Daily Log
            </button>
            <button
              onClick={() => setShowExpenseModal(true)}
              className="bg-emerald-900/60 hover:bg-emerald-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl border border-emerald-400/40 transition-all flex items-center gap-1.5"
            >
              <Coins className="w-4 h-4" /> + Expense
            </button>
          </div>
        </div>

        {/* Growth Progress Slider */}
        <div className="mt-5 bg-white/10 p-3 rounded-2xl border border-white/20 backdrop-blur-xs">
          <div className="flex justify-between items-center text-xs mb-1.5 font-semibold">
            <span>Crop Growth Stage: <strong>{field.current_crop_stage}</strong></span>
            <span>{field.current_growth_percentage}% Complete</span>
          </div>
          <div className="w-full bg-black/20 h-3 rounded-full overflow-hidden p-0.5">
            <div
              className="bg-gradient-to-r from-amber-300 via-emerald-300 to-emerald-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${field.current_growth_percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-3.5 rounded-2xl border border-gray-200 text-center">
          <span className="text-[10px] text-gray-400 font-bold uppercase block">Field Total Spent</span>
          <span className="text-base font-bold text-gray-900">Rs. {fieldTotalSpent.toLocaleString()}</span>
          <span className="text-[10px] text-gray-500 block">Rs. {Math.round(fieldTotalSpent / (field.area_in_acres || 1)).toLocaleString()} / acre</span>
        </div>
        <div className="bg-white p-3.5 rounded-2xl border border-gray-200 text-center">
          <span className="text-[10px] text-gray-400 font-bold uppercase block">Plant Health Score</span>
          <span className="text-base font-bold text-emerald-700">😊 8.5 / 10</span>
          <span className="text-[10px] text-emerald-600 font-medium block">Optimal Condition</span>
        </div>
        <div className="bg-white p-3.5 rounded-2xl border border-gray-200 text-center">
          <span className="text-[10px] text-gray-400 font-bold uppercase block">Est. Days to Harvest</span>
          <span className="text-base font-bold text-blue-700">75 Days</span>
          <span className="text-[10px] text-gray-500 block">Target Schedule</span>
        </div>
        <div className="bg-white p-3.5 rounded-2xl border border-gray-200 text-center">
          <span className="text-[10px] text-gray-400 font-bold uppercase block">Logged Activities</span>
          <span className="text-base font-bold text-purple-700">{fieldLogs.length} Logs</span>
        </div>
      </div>

      {/* Daily Logs Timeline Stream */}
      <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-600" /> Day-to-Day Log History ({fieldLogs.length})
          </h3>
          <button
            onClick={() => setShowLogModal(true)}
            className="text-xs text-emerald-700 font-bold hover:underline"
          >
            + Add New Log
          </button>
        </div>

        {fieldLogs.length === 0 ? (
          <p className="text-xs text-gray-500 text-center py-6">No daily logs recorded yet for this field.</p>
        ) : (
          <div className="space-y-3">
            {fieldLogs.map((log) => (
              <div key={log.log_id} className="p-4 bg-gray-50/80 rounded-2xl border border-gray-200 text-xs space-y-2">
                <div className="flex items-center justify-between border-b border-gray-200/60 pb-2">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-gray-900">{log.log_date}</span>
                    <span className="text-gray-400">• {log.log_time}</span>
                    <span className="badge-green text-[10px] font-bold px-2 py-0.5 rounded-md">
                      🌤️ {log.weather} ({log.temperature_celsius}°C)
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-emerald-800">
                      Health: {log.plant_health_score}/10
                    </span>
                    <button
                      onClick={() => deleteDailyLog(log.log_id)}
                      className="text-gray-400 hover:text-red-600 p-1"
                      title="Delete Daily Log"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-gray-700">
                  <div>
                    <span className="font-bold text-gray-900 block">Activities Performed:</span>
                    {log.activities_performed?.map((act, i) => (
                      <p key={i} className="text-emerald-900 font-medium">
                        • {act.activity_type}: {act.activity_name} ({act.duration_hours} hrs, {act.workers_employed} workers)
                      </p>
                    ))}
                  </div>
                  <div>
                    <span className="font-bold text-gray-900 block">Resources Used:</span>
                    <p className="text-gray-600">
                      💧 Water: {log.resources_used?.water_quantity_liters}L | 🌿 Pesticide: {log.resources_used?.pesticide_used_ml}ml | ⛽ Diesel: {log.resources_used?.diesel_used_liters}L
                    </p>
                  </div>
                </div>

                {log.farmer_notes && (
                  <p className="text-gray-600 italic bg-white p-2 rounded-xl border border-gray-100">
                    " {log.farmer_notes} "
                  </p>
                )}

                {log.photos && log.photos.length > 0 && (
                  <div className="flex space-x-2 pt-1">
                    {log.photos.map((photo, pIdx) => (
                      <img
                        key={pIdx}
                        src={photo.image_url}
                        alt={photo.caption || 'Field snapshot'}
                        className="w-20 h-20 object-cover rounded-xl border border-gray-200 shadow-xs"
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {showLogModal && (
        <DailyLogModal
          field={field}
          onClose={() => setShowLogModal(false)}
        />
      )}
      {showExpenseModal && (
        <AddExpenseModal
          preselectedField={field}
          onClose={() => setShowExpenseModal(false)}
        />
      )}
    </div>
  );
};

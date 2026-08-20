// src/components/Dashboard/CropFieldCards.jsx
import React, { useState } from 'react';
import { useFarm } from '../../context/FarmContext';
import { MapPin, Sprout, Plus, Activity, Coins, Trash2, ChevronRight } from 'lucide-react';
import { DailyLogModal } from '../Fields/DailyLogModal';
import { AddExpenseModal } from '../Finance/AddExpenseModal';
import { TaskModal } from '../Tasks/TaskModal';

export const CropFieldCards = () => {
  const { data, selectedCropId, setActiveTab, setSelectedFieldId, deleteField } = useFarm();
  const [logModalField, setLogModalField] = useState(null);
  const [expenseModalField, setExpenseModalField] = useState(null);
  const [taskModalField, setTaskModalField] = useState(null);

  // Filter fields based on selected crop filter
  const filteredFields = selectedCropId === 'all'
    ? (data.fields || [])
    : (data.fields || []).filter(f => f.crop_id === selectedCropId);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-emerald-600" /> Active Fields & Crop Lifecycle
          </h2>
          <p className="text-xs text-gray-500">Day-to-day operational tracking per field</p>
        </div>
        <button
          onClick={() => setActiveTab('fields')}
          className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
        >
          View All ({data.fields?.length || 0}) <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {filteredFields.length === 0 ? (
        <div className="bg-white p-8 rounded-3xl border border-gray-200 text-center text-gray-500 text-xs">
          No fields found. Click <strong>"+ Add Field"</strong> to create a field for your farm!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredFields.map((field) => {
            const parentCrop = data.crops?.find(c => c.crop_id === field.crop_id);
            const fieldLogs = (data.daily_logs || []).filter(l => l.field_id === field.field_id);
            const fieldExpenses = (data.expenses || []).filter(e => e.field_id === field.field_id || (e.field_allocations && e.field_allocations.some(fa => fa.field_id === field.field_id)));

            // Field financial total
            const fieldTotalSpent = fieldExpenses.reduce((sum, exp) => {
              if (exp.field_allocations && exp.field_allocations.length > 0) {
                const alloc = exp.field_allocations.find(fa => fa.field_id === field.field_id);
                return sum + (alloc ? alloc.allocated_amount : 0);
              }
              return sum + (exp.total_amount || 0);
            }, 0);

            const healthScore = 8.5;
            const healthBadge = healthScore >= 8.5 ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-amber-100 text-amber-800 border-amber-300';

            return (
              <div
                key={field.field_id}
                className="bg-white rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
              >
                {/* Card Header */}
                <div className="p-4 bg-gradient-to-r from-emerald-50/70 via-white to-gray-50/50 border-b border-gray-100">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="bg-emerald-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                          {field.field_number}
                        </span>
                        <h3 className="font-bold text-gray-900 text-base">{field.field_name}</h3>
                        <span className="text-xs text-gray-500 font-medium">({field.area_in_acres} Acres)</span>
                      </div>
                      <p className="text-xs text-emerald-800 font-semibold mt-1 flex items-center gap-1">
                        <Sprout className="w-3.5 h-3.5" />
                        {parentCrop?.name || 'Crop'} ({parentCrop?.variety || 'Standard'}) • Day {field.days_since_sowing || 0}
                      </p>
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <div className={`px-2.5 py-1 rounded-xl text-xs font-bold border flex items-center gap-1 ${healthBadge}`}>
                        <span>😊</span> {healthScore}/10
                      </div>
                      <button
                        onClick={() => {
                          if (confirm(`Delete ${field.field_name}?`)) {
                            deleteField(field.field_id);
                          }
                        }}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                        title="Delete Field"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Progress Bar & Stage */}
                  <div className="mt-3">
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="text-gray-600 font-medium flex items-center gap-1">
                        <Activity className="w-3.5 h-3.5 text-emerald-600" />
                        Stage: <strong>{field.current_crop_stage}</strong>
                      </span>
                      <span className="font-bold text-emerald-700">{field.current_growth_percentage}%</span>
                    </div>
                    <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-emerald-500 to-emerald-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${field.current_growth_percentage}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Quick Stats Grid */}
                <div className="p-4 grid grid-cols-3 gap-2 bg-gray-50/40 text-xs border-b border-gray-100">
                  <div className="p-2 bg-white rounded-xl border border-gray-100 text-center">
                    <span className="text-gray-400 block text-[10px] uppercase font-semibold">Total Spent</span>
                    <span className="font-bold text-gray-900 text-sm">Rs. {fieldTotalSpent.toLocaleString()}</span>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-gray-100 text-center">
                    <span className="text-gray-400 block text-[10px] uppercase font-semibold">Soil pH / EC</span>
                    <span className="font-bold text-emerald-700 text-xs">{field.soil_ph || '6.8'} / {field.soil_ec || '1.2'}</span>
                  </div>
                  <div className="p-2 bg-white rounded-xl border border-gray-100 text-center">
                    <span className="text-gray-400 block text-[10px] uppercase font-semibold">Daily Logs</span>
                    <span className="font-bold text-blue-700 text-xs">{fieldLogs.length} Entries</span>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="p-3 bg-white flex items-center justify-between gap-2">
                  <button
                    onClick={() => setLogModalField(field)}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 px-2.5 rounded-xl shadow-xs transition-all flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Daily Log
                  </button>
                  <button
                    onClick={() => setExpenseModalField(field)}
                    className="flex-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold py-2 px-2.5 rounded-xl border border-emerald-200 transition-all flex items-center justify-center gap-1"
                  >
                    <Coins className="w-3.5 h-3.5" /> Expense
                  </button>
                  <button
                    onClick={() => {
                      setSelectedFieldId(field.field_id);
                      setActiveTab('fields');
                    }}
                    className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-all"
                    title="View Field Dashboard"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      {logModalField && (
        <DailyLogModal
          field={logModalField}
          onClose={() => setLogModalField(null)}
        />
      )}
      {expenseModalField && (
        <AddExpenseModal
          preselectedField={expenseModalField}
          onClose={() => setExpenseModalField(null)}
        />
      )}
      {taskModalField && (
        <TaskModal
          preselectedField={taskModalField}
          onClose={() => setTaskModalField(null)}
        />
      )}
    </div>
  );
};

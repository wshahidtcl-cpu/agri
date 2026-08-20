// src/components/Fields/FieldsList.jsx
import React, { useState } from 'react';
import { useFarm } from '../../context/FarmContext';
import { MapPin, Plus, BarChart2, Filter } from 'lucide-react';
import { CropFieldCards } from '../Dashboard/CropFieldCards';
import { FieldDetailView } from './FieldDetailView';
import { FieldComparison } from './FieldComparison';
import { AddFieldModal } from './AddFieldModal';

export const FieldsList = () => {
  const { data, selectedFieldId, setSelectedFieldId } = useFarm();
  const [viewMode, setViewMode] = useState('grid'); // grid | comparison
  const [showAddFieldModal, setShowAddFieldModal] = useState(false);

  // If a specific field detail view is active
  if (selectedFieldId) {
    const activeField = data.fields.find(f => f.field_id === selectedFieldId);
    if (activeField) {
      return <FieldDetailView field={activeField} onBack={() => setSelectedFieldId(null)} />;
    }
  }

  return (
    <div className="space-y-5 animate-modal">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-3xl border border-gray-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <MapPin className="w-6 h-6 text-emerald-600" /> Field Management & Progress
          </h2>
          <p className="text-xs text-gray-500">
            {data.fields.length} Active Operational Units • Granular Day-to-Day Tracking
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <div className="bg-gray-100 p-1 rounded-xl flex text-xs font-bold">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'grid' ? 'bg-white text-emerald-900 shadow-xs' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              📋 Field Cards
            </button>
            <button
              onClick={() => setViewMode('comparison')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                viewMode === 'comparison' ? 'bg-white text-emerald-900 shadow-xs' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              📊 Field Analytics
            </button>
          </div>

          <button
            onClick={() => setShowAddFieldModal(true)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-xs transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Field
          </button>
        </div>
      </div>

      {/* Main View Switch */}
      {viewMode === 'grid' ? (
        <CropFieldCards />
      ) : (
        <FieldComparison />
      )}

      {showAddFieldModal && (
        <AddFieldModal onClose={() => setShowAddFieldModal(false)} />
      )}
    </div>
  );
};

// src/components/Dashboard/FuelConsumptionCard.jsx
import React from 'react';
import { useFarm } from '../../context/FarmContext';
import { Fuel, Droplets, MapPin, Gauge } from 'lucide-react';

export const FuelConsumptionCard = () => {
  const { data, selectedCropId } = useFarm();

  const fieldsList = selectedCropId === 'all'
    ? (data.fields || [])
    : (data.fields || []).filter(f => f.crop_id === selectedCropId);

  const allExpenses = data.expenses || [];
  const allLogs = data.daily_logs || [];

  // Calculate diesel spent per field
  const fieldDieselStats = fieldsList.map((field) => {
    let totalDieselLiters = 0;
    let totalDieselCost = 0;

    // 1. Calculate from Financial Expenses (Category: Fuel & Machinery or SubCategory: Diesel)
    allExpenses.forEach((exp) => {
      const isFuel = (exp.category || '').toLowerCase().includes('fuel') ||
                     (exp.sub_category || '').toLowerCase().includes('diesel') ||
                     (exp.sub_category || '').toLowerCase().includes('petrol');

      if (isFuel) {
        if (exp.field_id === field.field_id) {
          totalDieselLiters += Number(exp.quantity) || 0;
          totalDieselCost += Number(exp.total_amount) || 0;
        } else if (exp.field_allocations && exp.field_allocations.length > 0) {
          const alloc = exp.field_allocations.find(fa => fa.field_id === field.field_id);
          if (alloc) {
            const allocPct = Number(alloc.percentage) / 100;
            totalDieselLiters += Math.round((Number(exp.quantity) || 0) * allocPct);
            totalDieselCost += Number(alloc.allocated_amount) || 0;
          }
        }
      }
    });

    // 2. Add diesel logged in daily field logs
    allLogs.forEach((log) => {
      if (log.field_id === field.field_id && log.resources_used?.diesel_used_liters) {
        // If not already covered in financial expenses, add log liters
        const logLiters = Number(log.resources_used.diesel_used_liters) || 0;
        if (totalDieselLiters === 0) {
          totalDieselLiters += logLiters;
          totalDieselCost += logLiters * 390; // Default diesel rate ~ Rs. 390/L
        }
      }
    });

    const litersPerAcre = field.area_in_acres > 0 ? (totalDieselLiters / field.area_in_acres).toFixed(1) : 0;

    return {
      field_id: field.field_id,
      field_name: field.field_name,
      field_number: field.field_number,
      area_in_acres: field.area_in_acres,
      total_liters: totalDieselLiters,
      total_cost: totalDieselCost,
      liters_per_acre: litersPerAcre
    };
  });

  const totalFarmDieselLiters = fieldDieselStats.reduce((sum, f) => sum + f.total_liters, 0);
  const totalFarmDieselCost = fieldDieselStats.reduce((sum, f) => sum + f.total_cost, 0);

  if (fieldsList.length === 0) return null;

  return (
    <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-xs space-y-4 animate-modal">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 pb-3">
        <div>
          <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
            <Fuel className="w-5 h-5 text-amber-600" /> Diesel Fuel Consumption per Field
          </h3>
          <p className="text-xs text-gray-500">Track tractor fuel consumption and cost per field & per acre</p>
        </div>

        <div className="flex items-center space-x-3 bg-amber-50 px-3.5 py-1.5 rounded-2xl border border-amber-200 text-xs self-start sm:self-center">
          <div>
            <span className="text-[10px] text-amber-800 uppercase font-bold block">Total Diesel</span>
            <span className="font-extrabold text-amber-950 text-sm">{totalFarmDieselLiters.toLocaleString()} Liters</span>
          </div>
          <div className="border-l border-amber-300 pl-3">
            <span className="text-[10px] text-amber-800 uppercase font-bold block">Total Spent</span>
            <span className="font-extrabold text-amber-950 text-sm">Rs. {totalFarmDieselCost.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Grid of Fields Diesel Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {fieldDieselStats.map((stat) => (
          <div
            key={stat.field_id}
            className="p-3.5 rounded-2xl bg-gradient-to-br from-amber-50/60 via-white to-gray-50 border border-amber-200/80 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-2">
                  <span className="bg-amber-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                    {stat.field_number}
                  </span>
                  <h4 className="font-bold text-gray-900 text-sm">{stat.field_name}</h4>
                </div>
                <span className="text-xs font-semibold text-gray-500">{stat.area_in_acres} Acres</span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white p-2 rounded-xl border border-amber-100">
                  <span className="text-[10px] text-gray-400 font-bold uppercase block">Diesel Liters</span>
                  <span className="font-extrabold text-amber-900 text-base flex items-center gap-1">
                    <Droplets className="w-4 h-4 text-amber-600 shrink-0" />
                    {stat.total_liters.toLocaleString()} L
                  </span>
                </div>
                <div className="bg-white p-2 rounded-xl border border-amber-100">
                  <span className="text-[10px] text-gray-400 font-bold uppercase block">Total Cost</span>
                  <span className="font-extrabold text-emerald-800 text-sm">
                    Rs. {stat.total_cost.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Consumption Intensity Rate */}
            <div className="mt-3 pt-2 border-t border-amber-100 flex items-center justify-between text-[11px]">
              <span className="text-gray-500 font-semibold flex items-center gap-1">
                <Gauge className="w-3.5 h-3.5 text-amber-600" /> Fuel Rate / Acre:
              </span>
              <span className="font-bold text-amber-950 bg-amber-100 px-2 py-0.5 rounded-md border border-amber-300">
                {stat.liters_per_acre} L / Acre
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

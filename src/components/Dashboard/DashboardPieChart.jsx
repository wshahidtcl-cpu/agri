// src/components/Dashboard/DashboardPieChart.jsx
import React, { useState } from 'react';
import { useFarm } from '../../context/FarmContext';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { PieChart as PieIcon, MapPin, Layers } from 'lucide-react';

export const DashboardPieChart = () => {
  const { data } = useFarm();
  const [selectedFieldId, setSelectedFieldId] = useState('ALL'); // 'ALL' or specific field_id

  const allExpenses = (data.expenses || []).filter(e => !e.is_personal_expense);

  // 1. Filter expenses based on selected field
  const filteredExpenses = selectedFieldId === 'ALL'
    ? allExpenses
    : allExpenses.filter(exp =>
        exp.field_id === selectedFieldId ||
        (exp.field_allocations && exp.field_allocations.some(fa => fa.field_id === selectedFieldId))
      );

  // 2. Group expenses by Category (Expense Type)
  const categoryMap = filteredExpenses.reduce((acc, exp) => {
    const cat = exp.category || 'Miscellaneous';
    let amount = Number(exp.total_amount) || 0;

    // If specific field is selected, take only the allocated amount for that field
    if (selectedFieldId !== 'ALL' && exp.field_allocations && exp.field_allocations.length > 0) {
      const alloc = exp.field_allocations.find(fa => fa.field_id === selectedFieldId);
      amount = alloc ? alloc.allocated_amount : 0;
    }

    acc[cat] = (acc[cat] || 0) + amount;
    return acc;
  }, {});

  const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899', '#64748b'];

  const chartData = Object.keys(categoryMap)
    .filter(cat => categoryMap[cat] > 0)
    .map((cat, idx) => ({
      name: cat,
      value: categoryMap[cat],
      color: COLORS[idx % COLORS.length]
    }));

  const totalCost = chartData.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-xs space-y-4 mb-6">
      {/* Header & Field Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-3">
        <div>
          <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
            <PieIcon className="w-5 h-5 text-emerald-600" /> Expense Breakdown by Field & Type
          </h3>
          <p className="text-xs text-gray-500">Visual pie chart of farm costs by category per field</p>
        </div>

        {/* Field Selector Dropdown */}
        <div className="flex items-center space-x-2">
          <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-emerald-600" /> Filter Field:
          </label>
          <select
            value={selectedFieldId}
            onChange={(e) => setSelectedFieldId(e.target.value)}
            className="bg-gray-50 border border-gray-300 text-xs font-bold text-gray-900 rounded-xl px-3 py-1.5 focus:ring-2 focus:ring-emerald-500"
          >
            <option value="ALL">All Fields Combined</option>
            {data.fields?.map((f) => (
              <option key={f.field_id} value={f.field_id}>
                {f.field_name} ({f.field_number} - {f.area_in_acres}A)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Pie Chart & Legend Grid */}
      {chartData.length === 0 ? (
        <div className="p-8 text-center text-xs text-gray-500">
          No expenses recorded for this field selection.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          {/* Recharts Pie Chart */}
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`Rs. ${Number(value).toLocaleString()}`, 'Spent']} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend & Amount Breakdown List */}
          <div className="space-y-2 text-xs">
            <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-100 flex justify-between items-center mb-2">
              <span className="font-bold text-emerald-950">
                {selectedFieldId === 'ALL' ? 'All Fields Total Spent' : 'Field Allocated Cost'}:
              </span>
              <span className="font-extrabold text-emerald-700 text-sm">
                Rs. {totalCost.toLocaleString()}
              </span>
            </div>

            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {chartData.map((item, idx) => {
                const percentage = totalCost > 0 ? ((item.value / totalCost) * 100).toFixed(1) : 0;
                return (
                  <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="flex items-center space-x-2">
                      <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="font-semibold text-gray-800">{item.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-gray-900 block">Rs. {item.value.toLocaleString()}</span>
                      <span className="text-[10px] text-gray-500 block">{percentage}% of field budget</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// src/components/Fields/FieldComparison.jsx
import React from 'react';
import { useFarm } from '../../context/FarmContext';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';
import { Activity, PieChart as PieIcon, ShieldAlert } from 'lucide-react';

export const FieldComparison = () => {
  const { data } = useFarm();

  const fields = data.fields || [];
  const expenses = (data.expenses || []).filter(e => !e.is_personal_expense);
  const logs = data.daily_logs || [];

  // 1. Dynamic Growth Trajectory Data based strictly on user's actual fields
  const growthCurveData = [
    { day: 'Day 0' },
    { day: 'Day 10' },
    { day: 'Day 20' },
    { day: 'Day 30' },
    { day: 'Day 40' },
    { day: 'Today' }
  ].map((point, i) => {
    const entry = { day: point.day };
    fields.forEach(f => {
      // Calculate interpolated growth curve up to current growth percentage
      const currentPct = f.current_growth_percentage || 0;
      const stepVal = Math.round((currentPct / 5) * i);
      entry[f.field_name] = stepVal;
    });
    entry['Ideal Target'] = i * 15;
    return entry;
  });

  const LINE_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

  // 2. Dynamic Operational Cost Distribution from user's actual expenses
  const categoryMap = expenses.reduce((acc, exp) => {
    const cat = exp.category || 'Miscellaneous';
    acc[cat] = (acc[cat] || 0) + (Number(exp.total_amount) || 0);
    return acc;
  }, {});

  const PIE_COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899', '#64748b'];

  const costDistributionData = Object.keys(categoryMap)
    .filter(cat => categoryMap[cat] > 0)
    .map((cat, idx) => ({
      name: cat,
      value: categoryMap[cat],
      color: PIE_COLORS[idx % PIE_COLORS.length]
    }));

  const totalCost = costDistributionData.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="space-y-6 animate-modal">
      {/* 1. Growth Curve Line Chart */}
      <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-600" /> Field Growth Progress Comparison
            </h3>
            <p className="text-xs text-gray-500">
              {fields.length > 0 ? `${fields.length} Active Fields • Real-time Trajectory` : 'No fields added yet'}
            </p>
          </div>
          <span className="badge-green text-xs font-bold px-2.5 py-1 rounded-lg">
            Live Trajectory
          </span>
        </div>

        {fields.length === 0 ? (
          <div className="p-8 bg-gray-50 rounded-2xl text-center text-xs text-gray-500 border border-gray-100">
            No fields created yet. Go to <strong>Field Cards</strong> and click <strong>"+ Add Field"</strong> to track your growth progress!
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={growthCurveData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                <XAxis dataKey="day" stroke="#888888" fontSize={11} />
                <YAxis stroke="#888888" fontSize={11} domain={[0, 100]} />
                <Tooltip formatter={(val) => [`${val}%`, 'Growth']} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                {fields.map((field, idx) => (
                  <Line
                    key={field.field_id}
                    type="monotone"
                    dataKey={field.field_name}
                    stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                    strokeWidth={3}
                    name={`${field.field_name} (${field.area_in_acres}A)`}
                  />
                ))}
                <Line type="monotone" dataKey="Ideal Target" stroke="#a3a3a3" strokeWidth={2} strokeDasharray="3 3" name="Ideal Target" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 2. Cost Distribution & Efficiency Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Pie Chart */}
        <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-xs space-y-3">
          <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
            <PieIcon className="w-5 h-5 text-emerald-600" /> Operational Cost Distribution
          </h3>

          {costDistributionData.length === 0 ? (
            <div className="p-8 text-center text-xs text-gray-500 bg-gray-50 rounded-2xl border border-gray-100">
              No farm expenses recorded yet.
            </div>
          ) : (
            <>
              <div className="h-56 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={costDistributionData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {costDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val) => [`Rs. ${Number(val).toLocaleString()}`, 'Cost']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-gray-100">
                {costDistributionData.map((item, idx) => (
                  <div key={idx} className="flex items-center space-x-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-gray-700">{item.name}: <strong>Rs. {item.value.toLocaleString()}</strong></span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Productivity & Health Cards */}
        <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-xs space-y-4">
          <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-600" /> Farm Operational Summary
          </h3>
          <div className="space-y-3 text-xs">
            <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100 flex justify-between items-center">
              <div>
                <span className="font-bold text-emerald-950 block">Active Operational Fields</span>
                <span className="text-emerald-800">{fields.length} Fields ({fields.reduce((acc, f) => acc + Number(f.area_in_acres || 0), 0)} Total Acres)</span>
              </div>
              <span className="badge-green font-bold text-xs px-2 py-1 rounded-md">{fields.length > 0 ? 'Active' : 'Empty'}</span>
            </div>
            <div className="p-3 bg-blue-50 rounded-2xl border border-blue-100 flex justify-between items-center">
              <div>
                <span className="font-bold text-blue-950 block">Recorded Field Logs</span>
                <span className="text-blue-800">{logs.length} Log Entries</span>
              </div>
              <span className="badge-blue font-bold text-xs px-2 py-1 rounded-md">{logs.length} Logs</span>
            </div>
            <div className="p-3 bg-amber-50 rounded-2xl border border-amber-100 flex justify-between items-center">
              <div>
                <span className="font-bold text-amber-950 block">Total Operational Spend</span>
                <span className="text-amber-800">Rs. {totalCost.toLocaleString()}</span>
              </div>
              <span className="badge-amber font-bold text-xs px-2 py-1 rounded-md">Rs. {totalCost.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

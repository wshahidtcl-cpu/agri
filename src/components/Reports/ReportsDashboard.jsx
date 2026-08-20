// src/components/Reports/ReportsDashboard.jsx
import React, { useState } from 'react';
import { useFarm } from '../../context/FarmContext';
import { BarChart3, Download, Printer, TrendingUp, FileText, PieChart as PieIcon, Layers } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Legend } from 'recharts';

export const ReportsDashboard = () => {
  const { data, totalOperationalExpenses, totalPersonalExpenses, totalUnreconciledAdvances, totalPendingCredits } = useFarm();

  const expensesArr = (data.expenses || []).filter(e => !e.is_personal_expense);

  // 1. Calculate Category-wise Expenses Breakdown
  const categoryTotals = expensesArr.reduce((acc, exp) => {
    const cat = exp.category || 'Miscellaneous';
    acc[cat] = (acc[cat] || 0) + (Number(exp.total_amount) || 0);
    return acc;
  }, {});

  const COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899', '#64748b'];

  const pieChartData = Object.keys(categoryTotals).map((cat, idx) => ({
    name: cat,
    value: categoryTotals[cat],
    color: COLORS[idx % COLORS.length]
  }));

  const grandTotalOpCost = Object.values(categoryTotals).reduce((a, b) => a + b, 0) || 1;

  // 2. Calculate Field-wise Cost & Quantities Breakdown
  const fieldChartData = (data.fields || []).map(f => {
    // Total spent for this field
    const fieldExpenses = expensesArr.filter(e => e.field_id === f.field_id || (e.field_allocations && e.field_allocations.some(fa => fa.field_id === f.field_id)));
    const fieldCost = fieldExpenses.reduce((sum, exp) => {
      if (exp.field_allocations && exp.field_allocations.length > 0) {
        const alloc = exp.field_allocations.find(fa => fa.field_id === f.field_id);
        return sum + (alloc ? alloc.allocated_amount : 0);
      }
      return sum + (exp.total_amount || 0);
    }, 0);

    // Sum quantities from daily logs for this field
    const fieldLogs = (data.daily_logs || []).filter(l => l.field_id === f.field_id);
    const waterLiters = fieldLogs.reduce((sum, l) => sum + (l.resources_used?.water_quantity_liters || 0), 0);
    const dieselLiters = fieldLogs.reduce((sum, l) => sum + (l.resources_used?.diesel_used_liters || 0), 0);
    const pesticideMl = fieldLogs.reduce((sum, l) => sum + (l.resources_used?.pesticide_used_ml || 0), 0);

    return {
      fieldName: `${f.field_name} (${f.field_number})`,
      acres: f.area_in_acres,
      totalCost: fieldCost,
      costPerAcre: Math.round(fieldCost / (f.area_in_acres || 1)),
      waterLiters,
      dieselLiters,
      pesticideMl
    };
  });

  // Export CSV Handler
  const handleExportCSV = () => {
    const headers = ["Expense ID,Date,Crop ID,Field ID,Category,Sub Category,Quantity,Unit,Rate,Total Amount,Payment Method,Vendor,Notes\n"];
    const rows = (data.expenses || []).map(e => [
      e.expense_id,
      e.date,
      e.crop_id || '',
      e.field_id || '',
      `"${e.category}"`,
      `"${e.sub_category}"`,
      e.quantity,
      e.unit,
      e.rate_per_unit,
      e.total_amount,
      e.payment_method,
      `"${e.vendor_name || ''}"`,
      `"${(e.notes || '').replace(/"/g, '""')}"`
    ].join(","));

    const blob = new Blob([headers.concat(rows).join("\n")], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Kisan_Management_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-modal">
      {/* Header & Export Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-3xl border border-gray-200 shadow-xs">
        <div className="flex items-center space-x-3">
          {data.user.logo_url && (
            <img src={data.user.logo_url} alt="Company Logo" className="w-12 h-12 rounded-2xl object-cover border" />
          )}
          <div>
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-emerald-600" /> {data.user.farm_name || 'Kisan Management'} Analytics
            </h2>
            <p className="text-xs text-gray-500">Category pie charts, field cost & quantity breakup, and financial export</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportCSV}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" /> Download CSV Ledger
          </button>
          <button
            onClick={handlePrint}
            className="bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold px-4 py-2.5 rounded-xl transition-all flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" /> Print PDF Report
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-emerald-800 to-emerald-900 text-white p-5 rounded-3xl shadow-md">
          <span className="text-emerald-200 text-xs font-bold uppercase block">Projected Harvest Revenue</span>
          <span className="text-2xl font-bold mt-1 block">Rs. 2,85,000</span>
          <p className="text-xs text-emerald-100 mt-1">From Wheat (36 Maunds) + Sugarcane (250 Maunds)</p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-xs">
          <span className="text-gray-400 text-xs font-bold uppercase block">Total Operational Costs</span>
          <span className="text-2xl font-bold text-gray-900 mt-1 block">Rs. {totalOperationalExpenses.toLocaleString()}</span>
          <p className="text-xs text-emerald-700 font-bold mt-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> Est. Net Profit: Rs. {(285000 - totalOperationalExpenses).toLocaleString()}
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-xs">
          <span className="text-gray-400 text-xs font-bold uppercase block">Liabilities & Receivables</span>
          <div className="mt-2 space-y-1 text-xs font-semibold">
            <div className="flex justify-between text-orange-700">
              <span>Unreconciled Advances:</span>
              <span>Rs. {totalUnreconciledAdvances.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-amber-700">
              <span>Vendor Credit Installments:</span>
              <span>Rs. {totalPendingCredits.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2 VISUAL ANALYTICS CHARTS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* CHART 1: EXPENSE CATEGORY PIE CHART */}
        <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-xs space-y-3">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3">
            <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
              <PieIcon className="w-5 h-5 text-emerald-600" /> Expense Breakdown by Category
            </h3>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg">
              Total: Rs. {grandTotalOpCost.toLocaleString()}
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  innerRadius={45}
                  paddingAngle={3}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                >
                  {pieChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`Rs. ${Number(value).toLocaleString()}`, 'Spent']} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Category Legend & List */}
          <div className="space-y-1 text-xs pt-1 border-t border-gray-100">
            {pieChartData.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center text-gray-700">
                <div className="flex items-center space-x-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="font-semibold">{item.name}</span>
                </div>
                <span className="font-bold text-gray-900">
                  Rs. {item.value.toLocaleString()} ({((item.value / grandTotalOpCost) * 100).toFixed(1)}%)
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* CHART 2: FIELD-WISE COST & RESOURCE QUANTITY BREAKDOWN */}
        <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-xs space-y-3">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3">
            <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-600" /> Cost & Quantity Breakdown Per Field
            </h3>
            <span className="text-xs font-bold text-blue-800 bg-blue-50 px-2.5 py-1 rounded-lg">
              {data.fields?.length || 0} Fields
            </span>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fieldChartData} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                <XAxis dataKey="fieldName" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(val, name) => [name === 'totalCost' ? `Rs. ${Number(val).toLocaleString()}` : val, name === 'totalCost' ? 'Total Cost' : 'Cost/Acre']} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="totalCost" name="Total Spent (Rs.)" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="costPerAcre" name="Cost / Acre (Rs.)" fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Quantity Per Field Table */}
          <div className="space-y-1 text-xs pt-1 border-t border-gray-100">
            <span className="font-bold text-gray-800 block text-[11px]">Resources Consumed Per Field:</span>
            {fieldChartData.map((f, i) => (
              <div key={i} className="flex justify-between text-gray-700 bg-gray-50 p-1.5 rounded-lg text-[11px]">
                <span className="font-bold text-gray-900">{f.fieldName}</span>
                <span>💧 {f.waterLiters}L Water | ⛽ {f.dieselLiters}L Diesel | 🌿 {f.pesticideMl}ml Spray</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Field Performance Summary Table */}
      <div className="bg-white p-5 rounded-3xl border border-gray-200 shadow-xs space-y-3">
        <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
          <FileText className="w-5 h-5 text-emerald-600" /> Complete Field Performance Ledger
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-700 font-bold border-b">
                <th className="p-2.5 rounded-l-xl">Field</th>
                <th className="p-2.5">Crop</th>
                <th className="p-2.5">Area</th>
                <th className="p-2.5">Stage</th>
                <th className="p-2.5">Growth %</th>
                <th className="p-2.5">Health</th>
                <th className="p-2.5 rounded-r-xl">Cost / Acre</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(data.fields || []).map((f) => {
                const c = data.crops?.find(crop => crop.crop_id === f.crop_id);
                return (
                  <tr key={f.field_id} className="hover:bg-gray-50">
                    <td className="p-2.5 font-bold text-gray-900">{f.field_name} ({f.field_number})</td>
                    <td className="p-2.5 text-gray-600">{c?.name || 'Wheat'}</td>
                    <td className="p-2.5 text-gray-600">{f.area_in_acres} Acres</td>
                    <td className="p-2.5 font-semibold text-emerald-800">{f.current_crop_stage}</td>
                    <td className="p-2.5 font-bold text-gray-900">{f.current_growth_percentage}%</td>
                    <td className="p-2.5 font-bold text-emerald-700">😊 8.5/10</td>
                    <td className="p-2.5 font-bold text-gray-900">Rs. 17,000</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

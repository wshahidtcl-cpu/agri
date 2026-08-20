// src/components/Dashboard/ExecutiveSummary.jsx
import React from 'react';
import { useFarm } from '../../context/FarmContext';
import { Wallet, Sprout, MapPin, CreditCard, UserCheck, AlertTriangle, Users, Plus, CheckCircle2 } from 'lucide-react';

export const ExecutiveSummary = () => {
  const {
    data,
    totalOperationalExpenses,
    totalPersonalExpenses,
    activeCropsCount,
    activeFieldsCount,
    totalUnreconciledAdvances,
    totalPendingCredits,
    setActiveTab
  } = useFarm();

  const employeeCount = data.employees?.length || 0;

  // Dynamically compute names of active crops
  const activeCropNames = (data.crops || [])
    .filter(c => c.status === 'Active')
    .map(c => c.name)
    .join(', ');

  return (
    <div className="space-y-3 mb-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {/* 1. Total Operational Expenses */}
        <div className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 font-medium">Farm Expenses</span>
            <div className="p-1.5 bg-emerald-50 rounded-lg text-emerald-700">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <p className="text-base sm:text-lg font-bold text-gray-900 mt-1">
            Rs. {totalOperationalExpenses.toLocaleString()}
          </p>
          <div className="text-[11px] text-gray-400 mt-1 truncate">
            Personal: Rs. {totalPersonalExpenses}
          </div>
        </div>

        {/* 2. Active Fields */}
        <div
          onClick={() => setActiveTab('fields')}
          className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 font-medium">Active Fields</span>
            <div className="p-1.5 bg-blue-50 rounded-lg text-blue-700 group-hover:scale-110 transition-transform">
              <MapPin className="w-4 h-4" />
            </div>
          </div>
          <p className="text-base sm:text-lg font-bold text-gray-900 mt-1">
            {activeFieldsCount} Fields
          </p>
          <p className="text-[11px] text-blue-600 font-medium mt-1">
            Progress →
          </p>
        </div>

        {/* 3. Active Crops (DYNAMICALLY RENDERED) */}
        <div
          onClick={() => setActiveTab('crops')}
          className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500 font-medium">Active Crops</span>
            <div className="p-1.5 bg-emerald-50 rounded-lg text-emerald-600 group-hover:scale-110 transition-transform">
              <Sprout className="w-4 h-4" />
            </div>
          </div>
          <p className="text-base sm:text-lg font-bold text-gray-900 mt-1">
            {activeCropsCount} Crops
          </p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1 truncate" title={activeCropNames}>
            {activeCropNames || 'No crops'}
          </p>
        </div>

        {/* 4. Farm Employees */}
        <div
          onClick={() => setActiveTab('employees')}
          className="bg-white p-3.5 rounded-2xl border border-blue-100 shadow-xs hover:shadow-md transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-blue-900 font-medium">Employees</span>
            <div className="p-1.5 bg-blue-100 text-blue-800 rounded-lg group-hover:scale-110 transition-transform">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-base sm:text-lg font-bold text-gray-900 mt-1">
            {employeeCount} Workers
          </p>
          <p className="text-[11px] text-blue-700 font-bold mt-1 flex items-center gap-0.5">
            <Plus className="w-3 h-3" /> Add Employee
          </p>
        </div>

        {/* 5. Pending Credit Owed */}
        <div
          onClick={() => setActiveTab('finance')}
          className={`p-3.5 rounded-2xl border shadow-xs hover:shadow-md transition-all cursor-pointer ${
            totalPendingCredits > 0 ? 'bg-amber-50/70 border-amber-200' : 'bg-white border-gray-100'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-amber-900 font-medium">Vendor Credit</span>
            <div className="p-1.5 bg-amber-100 text-amber-800 rounded-lg">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <p className="text-base sm:text-lg font-bold text-amber-950 mt-1">
            Rs. {totalPendingCredits.toLocaleString()}
          </p>
          <p className="text-[11px] text-amber-700 font-medium mt-1 flex items-center gap-1">
            {totalPendingCredits > 0 ? (
              <span className="flex items-center gap-1"><AlertTriangle className="w-3 h-3 text-amber-600" /> Credit active</span>
            ) : (
              <span className="text-emerald-700 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> All paid</span>
            )}
          </p>
        </div>

        {/* 6. Unreconciled Advances */}
        <div
          onClick={() => setActiveTab('finance')}
          className={`p-3.5 rounded-2xl border shadow-xs hover:shadow-md transition-all cursor-pointer col-span-2 sm:col-span-1 ${
            totalUnreconciledAdvances > 0 ? 'bg-orange-50/80 border-orange-200' : 'bg-white border-gray-100'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-orange-950 font-medium">Advances</span>
            <div className="p-1.5 bg-orange-100 text-orange-800 rounded-lg">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-base sm:text-lg font-bold text-orange-950 mt-1">
            Rs. {totalUnreconciledAdvances.toLocaleString()}
          </p>
          <p className="text-[11px] font-bold mt-1">
            {totalUnreconciledAdvances > 0 ? (
              <span className="text-orange-800 flex items-center gap-1">
                ⚠️ Rs. {totalUnreconciledAdvances.toLocaleString()} pending
              </span>
            ) : (
              <span className="text-emerald-700 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> All cleared
              </span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

// src/components/Finance/AdvancesList.jsx
import React, { useState } from 'react';
import { useFarm } from '../../context/FarmContext';
import { UserCheck, Plus, AlertCircle, Trash2, ArrowRight, CheckCircle2, Calendar } from 'lucide-react';
import { ReconcileModal } from './ReconcileModal';

export const AdvancesList = () => {
  const { data, addAdvance, deleteAdvance } = useFarm();
  const [selectedAdvanceForReconcile, setSelectedAdvanceForReconcile] = useState(null);
  const [showAddAdvanceModal, setShowAddAdvanceModal] = useState(false);

  // Registered Employees
  const employeesList = data.employees || [];

  // New advance state
  const [selectedEmpId, setSelectedEmpId] = useState(employeesList[0]?.employee_id || 'custom');
  const [empName, setEmpName] = useState(employeesList[0]?.name || 'Ramesh Kumar');
  const [empPhone, setEmpPhone] = useState(employeesList[0]?.phone || '+92 300 9876543');
  const [isCustomName, setIsCustomName] = useState(employeesList.length === 0);
  const [dateGiven, setDateGiven] = useState(new Date().toISOString().split('T')[0]);
  const [amount, setAmount] = useState(15000);
  const [purpose, setPurpose] = useState('Diesel & Wages');

  const openModal = () => {
    setDateGiven(new Date().toISOString().split('T')[0]);
    if (employeesList.length > 0) {
      const first = employeesList[0];
      setSelectedEmpId(first.employee_id);
      setEmpName(first.name);
      setEmpPhone(first.phone || '');
      setIsCustomName(false);
    } else {
      setSelectedEmpId('custom');
      setEmpName('');
      setEmpPhone('');
      setIsCustomName(true);
    }
    setShowAddAdvanceModal(true);
  };

  const handleSelectEmployee = (e) => {
    const val = e.target.value;
    setSelectedEmpId(val);

    if (val === 'custom') {
      setIsCustomName(true);
      setEmpName('');
      setEmpPhone('');
    } else {
      setIsCustomName(false);
      const found = employeesList.find(emp => emp.employee_id === val);
      if (found) {
        setEmpName(found.name);
        setEmpPhone(found.phone || '');
      }
    }
  };

  const handleCreateAdvance = (e) => {
    e.preventDefault();
    if (!empName.trim()) {
      alert('Please enter or select an employee name.');
      return;
    }

    addAdvance({
      employee_name: empName,
      employee_phone: empPhone,
      date_given: dateGiven,
      amount: Number(amount),
      purpose,
      crop_id: data.crops[0]?.crop_id || ''
    });
    setShowAddAdvanceModal(false);
  };

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-orange-600" /> Employee Advances & Imprest Ledger
          </h3>
          <p className="text-xs text-gray-500">Track cash disbursements to workers and reconcile split purchases</p>
        </div>
        <button
          onClick={openModal}
          className="bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-xs transition-all flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Give New Advance
        </button>
      </div>

      {/* Advances Cards List */}
      {(!data.advances || data.advances.length === 0) ? (
        <div className="bg-white p-8 rounded-3xl border border-gray-200 text-center text-gray-500 text-xs">
          No employee advances recorded. Click <strong>"Give New Advance"</strong> to issue funds!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.advances.map((adv) => {
            const isClosed = adv.status === 'Closed';
            const isRamesh = adv.employee_name.includes('Ramesh') && adv.balance_amount > 0;

            return (
              <div
                key={adv.advance_id}
                className={`p-4 rounded-2xl border transition-all ${
                  isClosed
                    ? 'bg-white border-gray-200 opacity-90'
                    : isRamesh
                    ? 'bg-gradient-to-br from-amber-50/90 via-orange-50/50 to-white border-orange-300 shadow-md ring-2 ring-orange-200'
                    : 'bg-white border-orange-200 shadow-xs'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-bold text-gray-900 text-base">{adv.employee_name}</h4>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          isClosed
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : 'bg-amber-100 text-amber-900 border-amber-300'
                        }`}
                      >
                        {isClosed ? 'Closed ✅' : 'Partially Reconciled ⚠️'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">📅 Date Given: {adv.date_given} • Purpose: {adv.purpose}</p>
                  </div>
                  <div className="flex items-center space-x-2 text-right">
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase block">Given Cash</span>
                      <span className="font-bold text-gray-900 text-sm">Rs. {adv.amount.toLocaleString()}</span>
                    </div>
                    <button
                      onClick={() => {
                        if (confirm(`Delete advance record for ${adv.employee_name}?`)) {
                          deleteAdvance(adv.advance_id);
                        }
                      }}
                      className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl"
                      title="Delete Advance"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress & Financial Breakdown */}
                <div className="mt-3 p-3 bg-gray-50/80 rounded-xl border border-gray-200/80 grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-gray-400 font-medium block">Accounted Expenses</span>
                    <span className="font-bold text-emerald-700">Rs. {adv.reconciled_amount.toLocaleString()}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-gray-400 font-medium block">Unreconciled Balance</span>
                    <span className={`font-bold ${adv.balance_amount > 0 ? 'text-orange-600 text-sm' : 'text-gray-400'}`}>
                      Rs. {adv.balance_amount.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Accounted Expense Line Items */}
                {adv.reconciled_expenses && adv.reconciled_expenses.length > 0 && (
                  <div className="mt-3 text-xs space-y-1">
                    <span className="text-[10px] text-gray-400 font-bold uppercase block">Receipts Linked:</span>
                    {adv.reconciled_expenses.map((exp, i) => (
                      <div key={i} className="flex justify-between text-gray-700 text-[11px] bg-white p-1.5 rounded-lg border border-gray-100">
                        <span>• {exp.sub_category} ({exp.category})</span>
                        <span className="font-bold text-gray-900">Rs. {exp.total_amount.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Bottom Action Button */}
                {!isClosed && (
                  <div className="mt-4 pt-2 border-t border-gray-100 flex justify-between items-center">
                    <p className="text-[11px] text-orange-800 font-bold flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 text-orange-600" /> Rs. {adv.balance_amount} pending resolution
                    </p>
                    <button
                      onClick={() => setSelectedAdvanceForReconcile(adv)}
                      className="bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold px-3.5 py-1.5 rounded-xl shadow-xs transition-all flex items-center gap-1"
                    >
                      Reconcile <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Reconcile Modal */}
      {selectedAdvanceForReconcile && (
        <ReconcileModal
          advance={selectedAdvanceForReconcile}
          onClose={() => setSelectedAdvanceForReconcile(null)}
        />
      )}

      {/* Give New Advance Modal */}
      {showAddAdvanceModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs">
          <div className="flex min-h-full items-center justify-center p-4 sm:p-6 text-left">
            <div className="relative w-full max-w-md rounded-3xl bg-white shadow-2xl overflow-hidden my-8 border border-gray-100 animate-modal text-xs">
              <div className="bg-gradient-to-r from-orange-600 to-amber-600 text-white p-4 flex justify-between items-center">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <UserCheck className="w-5 h-5" /> Give Cash Advance to Employee
                </h3>
                <button onClick={() => setShowAddAdvanceModal(false)} className="p-1 text-white font-bold">
                  ✕
                </button>
              </div>
              <form onSubmit={handleCreateAdvance} className="p-5 space-y-3 text-xs">
                {/* Employee Selection Dropdown from Employees Directory */}
                <div>
                  <label className="font-bold text-gray-700">Select Employee from Directory</label>
                  <select
                    value={selectedEmpId}
                    onChange={handleSelectEmployee}
                    className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1 font-bold text-gray-900"
                  >
                    {employeesList.map((emp) => (
                      <option key={emp.employee_id} value={emp.employee_id}>
                        👨‍🌾 {emp.name} ({emp.role || 'Farm Worker'}) — {emp.phone || 'No phone'}
                      </option>
                    ))}
                    <option value="custom">✏️ Type Custom Worker Name...</option>
                  </select>
                </div>

                {/* Custom Name Input if selected or no employees registered */}
                {isCustomName && (
                  <div className="p-3 bg-orange-50/70 rounded-xl border border-orange-200 space-y-2">
                    <div>
                      <label className="font-bold text-orange-950">Employee Full Name</label>
                      <input
                        type="text"
                        value={empName}
                        onChange={(e) => setEmpName(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-xl p-2 mt-1 font-semibold"
                        placeholder="e.g. Ramesh Kumar"
                        required
                      />
                    </div>
                    <div>
                      <label className="font-bold text-orange-950">Phone Number</label>
                      <input
                        type="text"
                        value={empPhone}
                        onChange={(e) => setEmpPhone(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-xl p-2 mt-1"
                        placeholder="+92 300 9876543"
                      />
                    </div>
                  </div>
                )}

                {/* Date Given & Cash Amount */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-gray-700">Date Disbursed</label>
                    <input
                      type="date"
                      value={dateGiven}
                      onChange={(e) => setDateGiven(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1 font-bold text-gray-900"
                      required
                    />
                  </div>
                  <div>
                    <label className="font-bold text-gray-700">Cash Amount (Rs.)</label>
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1 font-bold text-orange-900"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-gray-700">Purpose / Task Description</label>
                  <input
                    type="text"
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                    placeholder="e.g. Diesel purchase & wages"
                  />
                </div>

                <div className="flex space-x-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowAddAdvanceModal(false)}
                    className="flex-1 py-2.5 rounded-xl border font-bold text-gray-600 hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold shadow-md transition-all flex items-center justify-center gap-1"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Save Advance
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

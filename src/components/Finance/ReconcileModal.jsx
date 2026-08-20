// src/components/Finance/ReconcileModal.jsx
import React, { useState } from 'react';
import { useFarm } from '../../context/FarmContext';
import { X, UserCheck, Coins, CheckCircle, RotateCcw, ShieldCheck } from 'lucide-react';

export const ReconcileModal = ({ advance, onClose }) => {
  const { reconcileAdvance } = useFarm();

  const [mode, setMode] = useState('add_expense'); // add_expense | cash_returned | salary_adjust | write_off
  const [expenseCategory, setExpenseCategory] = useState('Inputs');
  const [expenseSubCategory, setExpenseSubCategory] = useState('Packing Material');
  const [expenseAmount, setExpenseAmount] = useState(advance.balance_amount || 1140);
  const [cashReturnedAmount, setCashReturnedAmount] = useState(advance.balance_amount || 1140);
  const [salaryAdjustAmount, setSalaryAdjustAmount] = useState(advance.balance_amount || 1140);
  const [notes, setNotes] = useState('Reconciled remaining balance');

  const handleReconcile = (e) => {
    e.preventDefault();

    if (mode === 'add_expense') {
      reconcileAdvance(advance.advance_id, {
        expenseData: {
          category: expenseCategory,
          sub_category: expenseSubCategory,
          total_amount: Number(expenseAmount),
          notes: notes || 'Remaining advance reconciled to packing material'
        }
      });
    } else if (mode === 'cash_returned') {
      reconcileAdvance(advance.advance_id, {
        cashReturned: Number(cashReturnedAmount),
        writeOffNotes: `Rs. ${cashReturnedAmount} cash returned by ${advance.employee_name}`
      });
    } else if (mode === 'salary_adjust') {
      reconcileAdvance(advance.advance_id, {
        salaryAdjustment: Number(salaryAdjustAmount),
        writeOffNotes: `Rs. ${salaryAdjustAmount} deducted from salary`
      });
    } else {
      reconcileAdvance(advance.advance_id, {
        writeOffNotes: notes
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs">
      <div className="flex min-h-full items-center justify-center p-4 sm:p-6 text-left">
        <div className="relative w-full max-w-lg rounded-3xl bg-white shadow-2xl overflow-hidden my-8 border border-gray-100 animate-modal text-xs">
          {/* Header */}
          <div className="bg-gradient-to-r from-orange-600 to-amber-600 text-white p-4 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-2 bg-white/20 rounded-xl backdrop-blur-xs">
                <UserCheck className="w-5 h-5 text-amber-100" />
              </div>
              <div>
                <span className="text-[10px] bg-white/20 font-bold px-2 py-0.5 rounded-md text-amber-100">
                  Imprest Settlement
                </span>
                <h3 className="font-bold text-base mt-0.5">Reconcile {advance.employee_name}</h3>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Advance Financial Summary Card */}
          <div className="p-4 bg-orange-50/60 border-b border-orange-100">
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-2 bg-white rounded-xl border border-orange-100">
                <span className="text-gray-400 text-[10px] uppercase font-bold block">Given Cash</span>
                <span className="font-bold text-gray-900 text-sm">Rs. {advance.amount.toLocaleString()}</span>
              </div>
              <div className="p-2 bg-white rounded-xl border border-orange-100">
                <span className="text-gray-400 text-[10px] uppercase font-bold block">Accounted</span>
                <span className="font-bold text-emerald-700 text-sm">Rs. {advance.reconciled_amount.toLocaleString()}</span>
              </div>
              <div className="p-2 bg-white rounded-xl border border-orange-200">
                <span className="text-orange-800 text-[10px] uppercase font-extrabold block">Unreconciled</span>
                <span className="font-bold text-orange-600 text-sm">Rs. {advance.balance_amount.toLocaleString()}</span>
              </div>
            </div>

            {/* Breakup of already reconciled expenses */}
            {advance.reconciled_expenses && advance.reconciled_expenses.length > 0 && (
              <div className="mt-3 text-xs bg-white p-2.5 rounded-xl border border-orange-100 space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase block">Existing Accounted Items:</span>
                {advance.reconciled_expenses.map((exp, i) => (
                  <div key={i} className="flex justify-between items-center text-gray-700">
                    <span>• {exp.sub_category} ({exp.category})</span>
                    <span className="font-semibold text-gray-900">Rs. {exp.total_amount.toLocaleString()}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Selection Tabs */}
          <form onSubmit={handleReconcile} className="p-5 space-y-4">
            <label className="text-xs font-bold text-gray-900 uppercase block">
              How to resolve the remaining Rs. {advance.balance_amount.toLocaleString()}?
            </label>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setMode('add_expense')}
                className={`p-2.5 rounded-xl font-bold border text-left flex items-center gap-2 transition-all ${
                  mode === 'add_expense'
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900 ring-2 ring-emerald-300'
                    : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Coins className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>1. Add Spent Expense</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('cash_returned')}
                className={`p-2.5 rounded-xl font-bold border text-left flex items-center gap-2 transition-all ${
                  mode === 'cash_returned'
                    ? 'bg-blue-50 border-blue-500 text-blue-900 ring-2 ring-blue-300'
                    : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <RotateCcw className="w-4 h-4 text-blue-600 shrink-0" />
                <span>2. Cash Returned</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('salary_adjust')}
                className={`p-2.5 rounded-xl font-bold border text-left flex items-center gap-2 transition-all ${
                  mode === 'salary_adjust'
                    ? 'bg-purple-50 border-purple-500 text-purple-900 ring-2 ring-purple-300'
                    : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <UserCheck className="w-4 h-4 text-purple-600 shrink-0" />
                <span>3. Salary Deduction</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('write_off')}
                className={`p-2.5 rounded-xl font-bold border text-left flex items-center gap-2 transition-all ${
                  mode === 'write_off'
                    ? 'bg-amber-50 border-amber-500 text-amber-900 ring-2 ring-amber-300'
                    : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                <span>4. Add Note / Close</span>
              </button>
            </div>

            {/* Mode Specific Inputs */}
            {mode === 'add_expense' && (
              <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100 space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-gray-700">Category</label>
                    <select
                      value={expenseCategory}
                      onChange={(e) => setExpenseCategory(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-lg p-2 mt-1"
                    >
                      <option>Inputs</option>
                      <option>Labor & Services</option>
                      <option>Fuel & Machinery</option>
                      <option>Miscellaneous</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-gray-700">Sub-Category</label>
                    <input
                      type="text"
                      value={expenseSubCategory}
                      onChange={(e) => setExpenseSubCategory(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-lg p-2 mt-1"
                      placeholder="e.g. Packing Material"
                    />
                  </div>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Amount (Rs.)</label>
                  <input
                    type="number"
                    value={expenseAmount}
                    onChange={(e) => setExpenseAmount(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-lg p-2 mt-1 font-bold text-emerald-800"
                  />
                </div>
              </div>
            )}

            {mode === 'cash_returned' && (
              <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100 text-xs">
                <label className="font-bold text-gray-700">Amount Cash Returned (Rs.)</label>
                <input
                  type="number"
                  value={cashReturnedAmount}
                  onChange={(e) => setCashReturnedAmount(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg p-2 mt-1 font-bold text-blue-900"
                />
              </div>
            )}

            {mode === 'salary_adjust' && (
              <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-100 text-xs">
                <label className="font-bold text-gray-700">Amount to Deduct from Salary (Rs.)</label>
                <input
                  type="number"
                  value={salaryAdjustAmount}
                  onChange={(e) => setSalaryAdjustAmount(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg p-2 mt-1 font-bold text-purple-900"
                />
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-gray-700">Reconciliation Notes</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full text-xs bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                placeholder="e.g. Remaining amount accounted on 18-08..."
              />
            </div>

            <div className="flex space-x-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                <CheckCircle className="w-4 h-4" /> Complete Settlement
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

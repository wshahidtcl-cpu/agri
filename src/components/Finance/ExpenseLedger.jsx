// src/components/Finance/ExpenseLedger.jsx
import React, { useState } from 'react';
import { useFarm } from '../../context/FarmContext';
import { Wallet, Plus, Search, Coins, UserCheck, CreditCard, Trash2, Edit, Users, BookOpen } from 'lucide-react';
import { AddExpenseModal } from './AddExpenseModal';
import { AdvancesList } from './AdvancesList';
import { CreditPayments } from './CreditPayments';
import { EmployeesList } from './EmployeesList';
import { KhataPostingModal } from './KhataPostingModal';

export const ExpenseLedger = () => {
  const { data, deleteExpense, toggleKhataBooked, totalUnreconciledAdvances, totalPendingCredits } = useFarm();
  const [subTab, setSubTab] = useState('ledger');
  const [showAddExpenseModal, setShowAddExpenseModal] = useState(false);
  const [showKhataPostingModal, setShowKhataPostingModal] = useState(false);
  const [expenseToEdit, setExpenseToEdit] = useState(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCropFilter, setSelectedCropFilter] = useState('All');
  const [paymentTypeFilter, setPaymentTypeFilter] = useState('All');
  const [khataFilter, setKhataFilter] = useState('All'); // All | Booked | Pending

  const allExpenses = data.expenses || [];
  const unbookedKhataCount = allExpenses.filter(e => !e.is_khata_booked && !e.is_personal_expense).length;

  // Filtered Expenses
  const filteredExpenses = allExpenses.filter((exp) => {
    const matchesSearch =
      (exp.sub_category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (exp.category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (exp.vendor_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (exp.notes || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = selectedCategory === 'All' || exp.category === selectedCategory;

    const matchesCrop =
      selectedCropFilter === 'All'
        ? true
        : selectedCropFilter === 'personal'
        ? exp.is_personal_expense
        : exp.crop_id === selectedCropFilter;

    let matchesPaymentType = true;
    if (paymentTypeFilter === 'Operational') matchesPaymentType = !exp.is_personal_expense;
    if (paymentTypeFilter === 'Personal') matchesPaymentType = exp.is_personal_expense;
    if (paymentTypeFilter === 'Advance') matchesPaymentType = exp.payment_method === 'Advance';
    if (paymentTypeFilter === 'Credit') matchesPaymentType = exp.payment_method === 'Credit' || exp.payment_status === 'Credit_Partial';

    let matchesKhata = true;
    if (khataFilter === 'Booked') matchesKhata = exp.is_khata_booked;
    if (khataFilter === 'Pending') matchesKhata = !exp.is_khata_booked;

    return matchesSearch && matchesCategory && matchesCrop && matchesPaymentType && matchesKhata;
  });

  const totalSumFiltered = filteredExpenses.reduce((sum, e) => sum + (Number(e.total_amount) || 0), 0);

  return (
    <div className="space-y-5 animate-modal">
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-3xl border border-gray-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <Wallet className="w-6 h-6 text-emerald-600" /> Farm Financial Ledger
          </h2>
          <p className="text-xs text-gray-500">Expenses, Mandi Arhti Hard Khata reconciliation, imprest advances & vendor credit</p>
        </div>

        <div className="flex items-center space-x-2">
          {/* Mandi Arhti Dedicated Khata Posting Manager Button */}
          <button
            onClick={() => setShowKhataPostingModal(true)}
            className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl shadow-xs transition-all flex items-center gap-1.5"
            title="Open Dedicated Mandi Arhti Khata Posting Form"
          >
            <BookOpen className="w-4 h-4 text-amber-200" /> Mandi Arhti Khata Posting
            {unbookedKhataCount > 0 && (
              <span className="bg-amber-300 text-gray-950 text-[10px] font-black px-1.5 py-0.2 rounded-full">
                {unbookedKhataCount}
              </span>
            )}
          </button>

          <button
            onClick={() => {
              setExpenseToEdit(null);
              setShowAddExpenseModal(true);
            }}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Add Expense
          </button>
        </div>
      </div>

      {/* Sub Tabs Bar */}
      <div className="flex space-x-2 border-b border-gray-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setSubTab('ledger')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 ${
            subTab === 'ledger'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'bg-white text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Coins className="w-4 h-4" /> All Expense Transactions ({allExpenses.length})
        </button>

        <button
          onClick={() => setSubTab('advances')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 relative flex items-center gap-1.5 ${
            subTab === 'advances'
              ? 'bg-orange-600 text-white shadow-xs'
              : 'bg-white text-gray-600 hover:bg-gray-100'
          }`}
        >
          <UserCheck className="w-4 h-4" /> Employee Advances
          {totalUnreconciledAdvances > 0 && (
            <span className="bg-amber-400 text-gray-900 text-[10px] font-black px-1.5 py-0.2 rounded-full">
              Rs. {totalUnreconciledAdvances}
            </span>
          )}
        </button>

        <button
          onClick={() => setSubTab('employees')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 ${
            subTab === 'employees'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-white text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Users className="w-4 h-4" /> Employees Directory ({data.employees?.length || 0})
        </button>

        <button
          onClick={() => setSubTab('credits')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 relative flex items-center gap-1.5 ${
            subTab === 'credits'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white text-gray-600 hover:bg-gray-100'
          }`}
        >
          <CreditCard className="w-4 h-4" /> Credit Payments
          {totalPendingCredits > 0 && (
            <span className="bg-red-500 text-white text-[10px] font-black px-1.5 py-0.2 rounded-full">
              Rs. {totalPendingCredits.toLocaleString()}
            </span>
          )}
        </button>
      </div>

      {/* Sub Tab Contents */}
      {subTab === 'advances' && <AdvancesList />}
      {subTab === 'employees' && <EmployeesList />}
      {subTab === 'credits' && <CreditPayments />}

      {subTab === 'ledger' && (
        <div className="space-y-4">
          {/* Quick Filter Pills */}
          <div className="flex flex-wrap gap-2 text-xs">
            <button
              onClick={() => { setPaymentTypeFilter('All'); setSelectedCropFilter('All'); setSelectedCategory('All'); setKhataFilter('All'); }}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                paymentTypeFilter === 'All' && selectedCropFilter === 'All' && selectedCategory === 'All' && khataFilter === 'All'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              All Items ({allExpenses.length})
            </button>
            <button
              onClick={() => setKhataFilter(khataFilter === 'Booked' ? 'All' : 'Booked')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                khataFilter === 'Booked'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-white text-amber-900 border border-amber-300 hover:bg-amber-50'
              }`}
            >
              📖 Booked in Khata ({allExpenses.filter(e => e.is_khata_booked).length})
            </button>
            <button
              onClick={() => setKhataFilter(khataFilter === 'Pending' ? 'All' : 'Pending')}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
                khataFilter === 'Pending'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'bg-white text-red-700 border border-red-200 hover:bg-red-50'
              }`}
            >
              ⏳ Pending Khata ({allExpenses.filter(e => !e.is_khata_booked).length})
            </button>
          </div>

          {/* Search & Category Dropdown Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3 rounded-2xl border border-gray-200">
            <div className="relative col-span-1 sm:col-span-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search items, vendor..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <select
                value={selectedCropFilter}
                onChange={(e) => setSelectedCropFilter(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-900 focus:outline-none font-semibold"
              >
                <option value="All">All Crops & Personal</option>
                {data.crops?.map((c) => (
                  <option key={c.crop_id} value={c.crop_id}>🌾 {c.name} ({c.season})</option>
                ))}
                <option value="personal">🏠 Personal Expenses Only</option>
              </select>
            </div>
            <div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-900 focus:outline-none font-semibold"
              >
                <option value="All">All Categories</option>
                <option value="Fuel & Machinery">Fuel & Machinery</option>
                <option value="Fertilizers">Fertilizers</option>
                <option value="Pesticides/Agrochemicals">Pesticides</option>
                <option value="Labor & Services">Labor & Services</option>
                <option value="Inputs">Inputs & Seeds</option>
                <option value="Miscellaneous">Miscellaneous</option>
              </select>
            </div>
          </div>

          {/* Active Ledger Summary Banner */}
          <div className="bg-emerald-50/80 p-3 rounded-2xl border border-emerald-200 flex justify-between items-center text-xs">
            <span className="font-bold text-emerald-950">
              Showing <strong>{filteredExpenses.length}</strong> of {allExpenses.length} Total Ledger Items
            </span>
            <span className="font-extrabold text-emerald-900 text-sm">
              Filtered Sum: Rs. {totalSumFiltered.toLocaleString()}
            </span>
          </div>

          {/* Expenses Feed */}
          {filteredExpenses.length === 0 ? (
            <div className="bg-white p-8 rounded-3xl border border-gray-200 text-center text-gray-500 text-xs space-y-2">
              <p>No expense records match your active filters.</p>
              <button
                onClick={() => { setSearchTerm(''); setSelectedCategory('All'); setSelectedCropFilter('All'); setPaymentTypeFilter('All'); setKhataFilter('All'); }}
                className="text-xs text-emerald-700 font-bold underline"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-gray-200 shadow-xs overflow-hidden">
              <div className="divide-y divide-gray-100">
                {filteredExpenses.map((exp) => (
                  <div key={exp.expense_id} className="p-4 hover:bg-gray-50/70 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div className="flex items-start space-x-3">
                      <div className={`p-3 rounded-2xl shrink-0 ${
                        exp.is_personal_expense ? 'bg-purple-100 text-purple-700' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {exp.is_personal_expense ? '🏠' : '🚜'}
                      </div>
                      <div>
                        <div className="flex items-center space-x-2 flex-wrap gap-1">
                          <h4 className="font-bold text-gray-900 text-sm">{exp.sub_category}</h4>
                          <span className="text-xs text-gray-500">({exp.category})</span>
                          
                          {/* Khata Reconciled Badge (Click to toggle or open Khata Manager) */}
                          <button
                            onClick={() => toggleKhataBooked(exp.expense_id)}
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-md border flex items-center gap-1 transition-all ${
                              exp.is_khata_booked
                                ? 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200'
                                : 'bg-gray-100 text-gray-600 border-gray-300 hover:bg-gray-200'
                            }`}
                            title="Click to toggle Mandi Arhti Hard Khata booking status"
                          >
                            <BookOpen className="w-3 h-3" />
                            {exp.is_khata_booked ? `📖 Khata Booked ${exp.khata_voucher_no ? `(${exp.khata_voucher_no})` : '✅'}` : '⏳ Pending Khata'}
                          </button>

                          {exp.is_personal_expense && (
                            <span className="bg-purple-100 text-purple-800 text-[10px] font-bold px-2 py-0.5 rounded-md">
                              Personal
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-gray-500 mt-0.5">
                          📅 {exp.date} • Qty: {exp.quantity} {exp.unit} @ Rs. {exp.rate_per_unit}/{exp.unit}
                        </p>

                        {exp.notes && (
                          <p className="text-[11px] text-gray-600 italic mt-1">"{exp.notes}"</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 shrink-0 self-end sm:self-center">
                      <div className="text-right">
                        <span className="text-base font-bold text-gray-900 block">
                          Rs. {exp.total_amount.toLocaleString()}
                        </span>
                        <span className="text-[10px] text-gray-400 block">{exp.payment_method || 'Paid Cash'}</span>
                      </div>
                      
                      <button
                        onClick={() => {
                          setExpenseToEdit(exp);
                          setShowAddExpenseModal(true);
                        }}
                        className="p-1.5 text-gray-400 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl transition-all"
                        title="Edit Expense"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => {
                          if (confirm(`Delete expense ${exp.sub_category} (Rs. ${exp.total_amount})?`)) {
                            deleteExpense(exp.expense_id);
                          }
                        }}
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                        title="Delete Expense"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {(showAddExpenseModal || expenseToEdit) && (
        <AddExpenseModal
          expenseToEdit={expenseToEdit}
          onClose={() => {
            setShowAddExpenseModal(false);
            setExpenseToEdit(null);
          }}
        />
      )}

      {showKhataPostingModal && (
        <KhataPostingModal
          onClose={() => setShowKhataPostingModal(false)}
        />
      )}
    </div>
  );
};

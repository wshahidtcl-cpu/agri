// src/components/Finance/KhataPostingModal.jsx
import React, { useState } from 'react';
import { useFarm } from '../../context/FarmContext';
import { X, BookOpen, CheckCircle2, Search, Filter, Calendar, FileText, CheckSquare, Square } from 'lucide-react';

export const KhataPostingModal = ({ onClose }) => {
  const { data, updateExpense, toggleKhataBooked } = useFarm();
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' | 'history'

  // Filter & selection state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedExpenseIds, setSelectedExpenseIds] = useState([]);
  
  // Posting metadata
  const [khataRegisterName, setKhataRegisterName] = useState('Mandi Arhti Register');
  const [pageVoucherNo, setPageVoucherNo] = useState('');
  const [postingDate, setPostingDate] = useState(new Date().toISOString().split('T')[0]);
  const [postingNotes, setPostingNotes] = useState('Verified & entered in Mandi Arhti Khata');

  const allExpenses = data.expenses || [];
  
  const pendingExpenses = allExpenses.filter(e => !e.is_khata_booked && !e.is_personal_expense &&
    ((e.sub_category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
     (e.category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
     (e.notes || '').toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const postedExpenses = allExpenses.filter(e => e.is_khata_booked && !e.is_personal_expense &&
    ((e.sub_category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
     (e.category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
     (e.khata_voucher_no || '').toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalPendingAmount = pendingExpenses.reduce((sum, e) => sum + (Number(e.total_amount) || 0), 0);
  const totalPostedAmount = postedExpenses.reduce((sum, e) => sum + (Number(e.total_amount) || 0), 0);

  // Multi select toggle
  const toggleSelectAll = () => {
    if (selectedExpenseIds.length === pendingExpenses.length) {
      setSelectedExpenseIds([]);
    } else {
      setSelectedExpenseIds(pendingExpenses.map(e => e.expense_id));
    }
  };

  const toggleSelectExpense = (id) => {
    if (selectedExpenseIds.includes(id)) {
      setSelectedExpenseIds(selectedExpenseIds.filter(item => item !== id));
    } else {
      setSelectedExpenseIds([...selectedExpenseIds, id]);
    }
  };

  // Batch Posting
  const handleBatchPost = (e) => {
    e.preventDefault();
    if (selectedExpenseIds.length === 0) {
      alert('Please select at least one expense to post.');
      return;
    }

    selectedExpenseIds.forEach(id => {
      updateExpense(id, {
        is_khata_booked: true,
        khata_register_name: khataRegisterName,
        khata_voucher_no: pageVoucherNo || 'Serial # auto',
        khata_posting_date: postingDate,
        khata_notes: postingNotes
      });
    });

    alert(`Successfully posted ${selectedExpenseIds.length} expense(s) to Mandi Arhti Khata!`);
    setSelectedExpenseIds([]);
  };

  // Single Quick Post
  const handleSinglePost = (exp) => {
    updateExpense(exp.expense_id, {
      is_khata_booked: true,
      khata_register_name: khataRegisterName,
      khata_voucher_no: pageVoucherNo || 'Serial # auto',
      khata_posting_date: postingDate,
      khata_notes: postingNotes
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs">
      <div className="flex min-h-full items-center justify-center p-3 sm:p-5 text-left">
        <div className="relative w-full max-w-2xl rounded-3xl bg-white shadow-2xl overflow-hidden my-6 border border-gray-100 animate-modal text-xs flex flex-col max-h-[88vh]">
          {/* Header */}
          <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white p-4 flex items-center justify-between shrink-0">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-white/20 rounded-xl backdrop-blur-xs">
                <BookOpen className="w-5 h-5 text-amber-100" />
              </div>
              <div>
                <span className="text-[10px] bg-white/20 font-bold px-2 py-0.5 rounded-md text-amber-100 uppercase">
                  Reconciliation Manager
                </span>
                <h3 className="text-base font-bold mt-0.5">Mandi Arhti Hard Khata Posting</h3>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Sub Navigation Bar */}
          <div className="flex justify-between items-center bg-gray-50 px-5 py-2.5 border-b border-gray-200 shrink-0">
            <div className="flex space-x-2">
              <button
                onClick={() => setActiveTab('pending')}
                className={`px-3.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'pending'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-white text-gray-600 hover:bg-gray-200 border border-gray-200'
                }`}
              >
                ⏳ Field Expenses Pending Khata ({pendingExpenses.length})
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-3.5 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'history'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-white text-gray-600 hover:bg-gray-200 border border-gray-200'
                }`}
              >
                📖 Posted Khata History ({postedExpenses.length})
              </button>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2" />
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-white border border-gray-300 rounded-xl pl-8 pr-2.5 py-1 text-xs text-gray-900 focus:outline-none"
              />
            </div>
          </div>

          {/* Body Content */}
          <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
            {activeTab === 'pending' && (
              <>
                {/* Khata Posting Metadata Form */}
                <form onSubmit={handleBatchPost} className="bg-amber-50/70 p-3.5 rounded-2xl border border-amber-200 space-y-3">
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-amber-950 text-xs flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-amber-700" /> Mandi Arhti Register Details
                    </h4>
                    <span className="text-[11px] font-bold text-amber-800">
                      Selected: {selectedExpenseIds.length} Expenses (Rs. {
                        pendingExpenses
                          .filter(e => selectedExpenseIds.includes(e.expense_id))
                          .reduce((sum, e) => sum + e.total_amount, 0)
                          .toLocaleString()
                      })
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                    <div>
                      <label className="font-bold text-gray-700">Khata Register Name</label>
                      <input
                        type="text"
                        value={khataRegisterName}
                        onChange={(e) => setKhataRegisterName(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-lg p-2 mt-0.5"
                        placeholder="e.g. Mandi Arhti Tariq & Sons"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-gray-700">Arhti Page / Voucher Serial #</label>
                      <input
                        type="text"
                        value={pageVoucherNo}
                        onChange={(e) => setPageVoucherNo(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-lg p-2 mt-0.5 font-bold"
                        placeholder="e.g. Page 42 / Voucher 108"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-gray-700">Posting Date</label>
                      <input
                        type="date"
                        value={postingDate}
                        onChange={(e) => setPostingDate(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded-lg p-2 mt-0.5"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={toggleSelectAll}
                      className="text-xs text-amber-900 font-bold flex items-center gap-1.5 hover:underline"
                    >
                      {selectedExpenseIds.length === pendingExpenses.length ? (
                        <CheckSquare className="w-4 h-4 text-amber-700" />
                      ) : (
                        <Square className="w-4 h-4 text-amber-700" />
                      )}
                      {selectedExpenseIds.length === pendingExpenses.length ? 'Deselect All' : 'Select All Pending Expenses'}
                    </button>

                    <button
                      type="submit"
                      disabled={selectedExpenseIds.length === 0}
                      className={`px-4 py-2 rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5 ${
                        selectedExpenseIds.length > 0
                          ? 'bg-amber-600 hover:bg-amber-700 text-white'
                          : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" /> Post Selected to Arhti Khata
                    </button>
                  </div>
                </form>

                {/* Pending Expenses Stream */}
                {pendingExpenses.length === 0 ? (
                  <div className="bg-white p-8 rounded-2xl border border-gray-200 text-center text-gray-500 text-xs">
                    🎉 All field expenses are completely reconciled & booked in your Mandi Arhti Khata!
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden divide-y divide-gray-100">
                    {pendingExpenses.map((exp) => {
                      const isSelected = selectedExpenseIds.includes(exp.expense_id);

                      return (
                        <div
                          key={exp.expense_id}
                          className={`p-3 flex items-center justify-between transition-all ${
                            isSelected ? 'bg-amber-50/60' : 'hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <button
                              type="button"
                              onClick={() => toggleSelectExpense(exp.expense_id)}
                              className="text-amber-700 p-1"
                            >
                              {isSelected ? <CheckSquare className="w-5 h-5 text-amber-600" /> : <Square className="w-5 h-5 text-gray-300" />}
                            </button>
                            <div>
                              <div className="flex items-center space-x-2">
                                <h5 className="font-bold text-gray-900 text-xs">{exp.sub_category}</h5>
                                <span className="text-[10px] text-gray-500 font-medium">({exp.category})</span>
                              </div>
                              <p className="text-[11px] text-gray-500">
                                📅 {exp.date} • Qty: {exp.quantity} {exp.unit} @ Rs. {exp.rate_per_unit}
                              </p>
                              {exp.notes && (
                                <p className="text-[10px] text-gray-500 italic">"{exp.notes}"</p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center space-x-3">
                            <span className="font-bold text-gray-900 text-sm">
                              Rs. {exp.total_amount.toLocaleString()}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleSinglePost(exp)}
                              className="bg-amber-100 hover:bg-amber-200 text-amber-900 text-[11px] font-bold px-3 py-1.5 rounded-xl border border-amber-300 transition-all flex items-center gap-1"
                            >
                              📖 Post Khata
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {activeTab === 'history' && (
              <div className="space-y-3">
                <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-200 flex justify-between items-center text-xs">
                  <span className="font-bold text-emerald-950">
                    Total Posted Records: <strong>{postedExpenses.length}</strong>
                  </span>
                  <span className="font-extrabold text-emerald-900">
                    Posted Sum: Rs. {totalPostedAmount.toLocaleString()}
                  </span>
                </div>

                {postedExpenses.length === 0 ? (
                  <div className="bg-white p-8 rounded-2xl border border-gray-200 text-center text-gray-500 text-xs">
                    No posted Khata records found.
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden divide-y divide-gray-100 text-xs">
                    {postedExpenses.map((exp) => (
                      <div key={exp.expense_id} className="p-3 flex justify-between items-center hover:bg-gray-50">
                        <div>
                          <div className="flex items-center space-x-2">
                            <h5 className="font-bold text-gray-900">{exp.sub_category}</h5>
                            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-md border border-emerald-300">
                              📖 {exp.khata_voucher_no || 'Khata Booked'}
                            </span>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-0.5">
                            Original Date: {exp.date} • Posted: {exp.khata_posting_date || exp.date}
                          </p>
                        </div>

                        <div className="flex items-center space-x-3">
                          <span className="font-bold text-gray-900">Rs. {exp.total_amount.toLocaleString()}</span>
                          <button
                            type="button"
                            onClick={() => toggleKhataBooked(exp.expense_id)}
                            className="text-[10px] text-red-600 hover:text-red-800 font-bold underline"
                          >
                            Unpost
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="p-3 bg-gray-50 border-t border-gray-200 flex justify-between items-center text-xs shrink-0">
            <span className="text-gray-500 font-medium">
              Pending Total: <strong className="text-amber-800">Rs. {totalPendingAmount.toLocaleString()}</strong>
            </span>
            <button
              type="button"
              onClick={onClose}
              className="bg-white hover:bg-gray-100 border border-gray-300 text-gray-700 font-bold px-4 py-2 rounded-xl transition-all"
            >
              Done / Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

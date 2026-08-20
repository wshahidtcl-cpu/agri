// src/components/Dashboard/AlertsBanner.jsx
import React, { useState } from 'react';
import { useFarm } from '../../context/FarmContext';
import { AlertCircle, Calendar, ArrowRight, UserCheck, BookOpen } from 'lucide-react';
import { ReconcileModal } from '../Finance/ReconcileModal';
import { KhataPostingModal } from '../Finance/KhataPostingModal';

export const AlertsBanner = () => {
  const { data, setActiveTab } = useFarm();
  const [selectedAdvanceForReconcile, setSelectedAdvanceForReconcile] = useState(null);
  const [showKhataModal, setShowKhataModal] = useState(false);

  // Dynamically find any active advance that needs reconciliation
  const activeAdvance = (data.advances || []).find(a => a.status !== 'Closed' && a.balance_amount > 0);

  // Dynamically find any active payment plan
  const activePaymentPlan = (data.payment_plans || []).find(p => p.status === 'Active' && p.balance_amount > 0);

  // Dynamically find unbooked Khata expenses
  const unbookedKhataExpenses = (data.expenses || []).filter(e => !e.is_khata_booked && !e.is_personal_expense);
  const unbookedKhataTotal = unbookedKhataExpenses.reduce((sum, e) => sum + (Number(e.total_amount) || 0), 0);

  if (!activeAdvance && !activePaymentPlan && unbookedKhataExpenses.length === 0) return null;

  return (
    <div className="space-y-3 mb-6 animate-modal">
      {/* 1. MANDI ARHTI HARD KHATA UNBOOKED EXPENSES WARNING BANNER */}
      {unbookedKhataExpenses.length > 0 && (
        <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-orange-600 text-white rounded-2xl p-4 shadow-md relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 opacity-10 text-white pointer-events-none">
            <BookOpen className="w-32 h-32" />
          </div>
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-white/20 rounded-xl backdrop-blur-xs shrink-0 mt-0.5">
                <BookOpen className="w-5 h-5 text-amber-100 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="bg-white/20 text-xs font-bold px-2 py-0.5 rounded-full border border-white/30">
                    📖 Mandi Arhti Khata Alert
                  </span>
                  <span className="text-xs text-amber-100 font-semibold">{unbookedKhataExpenses.length} Unbooked Expenses</span>
                </div>
                <h4 className="font-bold text-base mt-1">
                  Rs. {unbookedKhataTotal.toLocaleString()} Pending Mandi Arhti Khata Registration
                </h4>
                <p className="text-xs text-amber-100 mt-0.5 max-w-xl">
                  You logged these while working in the field. When at home or Mandi, click below to post them to your Mandi Arhti paper register!
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowKhataModal(true)}
              className="bg-white text-amber-900 hover:bg-amber-50 text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-1.5 shrink-0 self-end sm:self-center"
            >
              Post to Arhti Khata <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 2. DYNAMIC EMPLOYEE ADVANCE RECONCILIATION BANNER */}
      {activeAdvance && (
        <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 text-white rounded-2xl p-4 shadow-md relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 opacity-10 text-white pointer-events-none">
            <UserCheck className="w-32 h-32" />
          </div>
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-white/20 rounded-xl backdrop-blur-xs shrink-0 mt-0.5">
                <AlertCircle className="w-5 h-5 text-amber-100 animate-bounce" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="bg-white/20 text-xs font-bold px-2 py-0.5 rounded-full border border-white/30">
                    Employee Imprest Alert
                  </span>
                  <span className="text-xs text-amber-100">{activeAdvance.date_given}</span>
                </div>
                <h4 className="font-bold text-base mt-1">
                  {activeAdvance.employee_name} Advance: Rs. {activeAdvance.balance_amount.toLocaleString()} Pending
                </h4>
                <p className="text-xs text-amber-100 mt-0.5 max-w-xl">
                  Given Rs. {activeAdvance.amount.toLocaleString()} cash ({activeAdvance.purpose}). Accounted: Rs. {(activeAdvance.reconciled_amount || 0).toLocaleString()}.
                  <strong> Remaining Rs. {activeAdvance.balance_amount.toLocaleString()} needs reconciliation.</strong>
                </p>
              </div>
            </div>
            <button
              onClick={() => setSelectedAdvanceForReconcile(activeAdvance)}
              className="bg-white text-orange-800 hover:bg-orange-50 text-xs font-bold px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-1.5 shrink-0 self-end sm:self-center"
            >
              Reconcile Rs. {activeAdvance.balance_amount.toLocaleString()} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 3. DYNAMIC CREDIT INSTALLMENT REMINDER BANNER */}
      {activePaymentPlan && (
        <div className="bg-white border border-red-200 rounded-2xl p-4 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-red-50 text-red-600 rounded-xl shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="badge-red text-[11px] font-bold px-2 py-0.5 rounded-md">
                  Vendor Credit Active
                </span>
                <span className="text-xs font-bold text-gray-700">{activePaymentPlan.vendor_name}</span>
              </div>
              <h4 className="font-bold text-sm text-gray-900 mt-1">
                Outstanding Credit: Rs. {activePaymentPlan.balance_amount.toLocaleString()}
              </h4>
              <p className="text-xs text-gray-600 mt-0.5">
                Vendor credit agreement for {activePaymentPlan.vendor_name}.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('finance')}
            className="text-xs bg-red-50 hover:bg-red-100 text-red-700 font-bold px-3.5 py-2 rounded-xl border border-red-200 transition-all shrink-0 self-end sm:self-center"
          >
            View Credit Ledger
          </button>
        </div>
      )}

      {/* Reconcile Modal */}
      {selectedAdvanceForReconcile && (
        <ReconcileModal
          advance={selectedAdvanceForReconcile}
          onClose={() => setSelectedAdvanceForReconcile(null)}
        />
      )}

      {/* Mandi Arhti Dedicated Khata Manager Modal */}
      {showKhataModal && (
        <KhataPostingModal
          onClose={() => setShowKhataModal(false)}
        />
      )}
    </div>
  );
};

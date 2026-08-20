// src/components/Finance/CreditPayments.jsx
import React from 'react';
import { useFarm } from '../../context/FarmContext';
import { CreditCard, Calendar, CheckCircle2, AlertTriangle, Phone, Coins } from 'lucide-react';
import confetti from 'canvas-confetti';

export const CreditPayments = () => {
  const { data, payInstallment } = useFarm();

  const handlePayInstallment = (planId, instNum) => {
    payInstallment(planId, instNum, 'Cash');
    try {
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-amber-600" /> Vendor Credit & Installment Payment Plans
        </h3>
        <p className="text-xs text-gray-500">Manage vendor debt, aging schedules, and upcoming credit reminders</p>
      </div>

      {(!data.payment_plans || data.payment_plans.length === 0) ? (
        <div className="bg-white p-8 rounded-3xl border border-gray-200 text-center text-gray-500 text-xs">
          No active vendor credit plans found.
        </div>
      ) : (
        <div className="space-y-4">
          {data.payment_plans.map((plan) => {
            const isCompleted = plan.status === 'Completed';

            return (
              <div
                key={plan.plan_id}
                className={`p-5 rounded-3xl border transition-all ${
                  isCompleted
                    ? 'bg-white border-gray-200'
                    : 'bg-gradient-to-br from-amber-50/70 via-white to-gray-50/40 border-amber-300 shadow-sm'
                }`}
              >
                {/* Vendor Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-200/80 pb-3">
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-bold text-gray-900 text-base">{plan.vendor_name}</h4>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          isCompleted
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : 'bg-amber-100 text-amber-900 border-amber-300'
                        }`}
                      >
                        {isCompleted ? 'Fully Settled ✅' : 'Active Installment Schedule 💳'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-gray-400" /> {plan.vendor_phone || '+92 302 5544332'}
                    </p>
                  </div>

                  <div className="flex items-center space-x-3 text-right">
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase block">Total Credit</span>
                      <span className="font-bold text-gray-900 text-sm">Rs. {plan.total_amount.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase block">Remaining Balance</span>
                      <span className="font-bold text-amber-700 text-sm">Rs. {plan.balance_amount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Installments Table */}
                <div className="mt-4 space-y-2">
                  <span className="text-xs font-bold text-gray-700 block">Installment Breakup:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {plan.installments?.map((inst) => (
                      <div
                        key={inst.installment_number}
                        className={`p-3 rounded-2xl border text-xs space-y-1.5 transition-all ${
                          inst.is_paid
                            ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                            : 'bg-white border-amber-200 text-gray-900 shadow-xs'
                        }`}
                      >
                        <div className="flex justify-between items-center font-bold">
                          <span>Installment #{inst.installment_number}</span>
                          <span className="text-sm">Rs. {inst.amount.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center text-[11px]">
                          <span className="text-gray-500 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" /> Due: {inst.due_date}
                          </span>
                          {inst.is_paid ? (
                            <span className="font-bold text-emerald-700 flex items-center gap-0.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Paid ({inst.paid_date})
                            </span>
                          ) : (
                            <span className="font-bold text-amber-700 flex items-center gap-0.5">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Pending
                            </span>
                          )}
                        </div>

                        {!inst.is_paid && (
                          <button
                            onClick={() => handlePayInstallment(plan.plan_id, inst.installment_number)}
                            className="w-full mt-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-1.5 px-3 rounded-xl shadow-xs transition-all text-xs flex items-center justify-center gap-1"
                          >
                            <Coins className="w-3.5 h-3.5" /> Mark Paid (Rs. {inst.amount.toLocaleString()})
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

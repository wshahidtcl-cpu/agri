// src/components/Finance/AddExpenseModal.jsx
import React, { useState } from 'react';
import { useFarm } from '../../context/FarmContext';
import { X, Coins, CheckCircle, Split, AlertCircle } from 'lucide-react';

export const AddExpenseModal = ({ preselectedField, expenseToEdit, onClose }) => {
  const { data, addExpense, updateExpense } = useFarm();

  const [cropId, setCropId] = useState(expenseToEdit ? (expenseToEdit.crop_id || '') : (preselectedField ? preselectedField.crop_id : (data.crops[0]?.crop_id || '')));
  const [fieldId, setFieldId] = useState(expenseToEdit ? (expenseToEdit.field_id || '') : (preselectedField ? preselectedField.field_id : (data.fields[0]?.field_id || '')));

  const [category, setCategory] = useState(expenseToEdit ? expenseToEdit.category : 'Fuel & Machinery');
  const [subCategory, setSubCategory] = useState(expenseToEdit ? expenseToEdit.sub_category : 'Diesel');
  const [quantity, setQuantity] = useState(expenseToEdit ? expenseToEdit.quantity : 60);
  const [unit, setUnit] = useState(expenseToEdit ? expenseToEdit.unit : 'Liters');
  const [rate, setRate] = useState(expenseToEdit ? expenseToEdit.rate_per_unit : 390);
  const [date, setDate] = useState(expenseToEdit ? expenseToEdit.date : new Date().toISOString().split('T')[0]);

  // Payment
  const [paymentMethod, setPaymentMethod] = useState(expenseToEdit ? (expenseToEdit.payment_method || 'Cash') : 'Advance');

  // Active Advances Filter
  const activeAdvancesWithBalance = (data.advances || []).filter(adv => adv.balance_amount > 0 && adv.status !== 'Closed');
  
  const [linkedAdvanceId, setLinkedAdvanceId] = useState(
    expenseToEdit ? (expenseToEdit.linked_advance_id || '') : (activeAdvancesWithBalance[0]?.advance_id || '')
  );

  // Credit details
  const [vendorName, setVendorName] = useState(expenseToEdit ? (expenseToEdit.vendor_name || '') : 'Fatima Fertilizers');
  const [dueDate, setDueDate] = useState(expenseToEdit ? (expenseToEdit.due_date || '') : '2026-09-15');
  const [createInstallments, setCreateInstallments] = useState(false);
  const [numInstallments, setNumInstallments] = useState(3);

  // Field allocation
  const [enableFieldAllocation, setEnableFieldAllocation] = useState(expenseToEdit ? (expenseToEdit.field_allocations && expenseToEdit.field_allocations.length > 0) : true);
  const [allocations, setAllocations] = useState(
    expenseToEdit && expenseToEdit.field_allocations && expenseToEdit.field_allocations.length > 0
      ? expenseToEdit.field_allocations
      : (data.fields?.length >= 2
          ? [
              { field_id: data.fields[0].field_id, percentage: 60 },
              { field_id: data.fields[1].field_id, percentage: 40 }
            ]
          : [])
  );

  // Personal expense toggle
  const [isPersonal, setIsPersonal] = useState(expenseToEdit ? !!expenseToEdit.is_personal_expense : false);
  const [notes, setNotes] = useState(expenseToEdit ? (expenseToEdit.notes || '') : 'Purchased 60L diesel for tractor ploughing');

  const totalAmount = quantity * rate;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (paymentMethod === 'Advance' && !linkedAdvanceId && activeAdvancesWithBalance.length > 0) {
      alert('Please select an active employee advance.');
      return;
    }

    const formattedAllocations = enableFieldAllocation && !isPersonal && allocations.length > 0
      ? allocations.map(a => ({
          field_id: a.field_id,
          percentage: Number(a.percentage),
          allocated_amount: Math.round((totalAmount * Number(a.percentage)) / 100)
        }))
      : [];

    const expensePayload = {
      crop_id: isPersonal ? null : cropId,
      field_id: isPersonal ? null : fieldId,
      date,
      category,
      sub_category: subCategory,
      quantity: Number(quantity),
      unit,
      rate_per_unit: Number(rate),
      total_amount: totalAmount,
      is_khata_booked: expenseToEdit ? !!expenseToEdit.is_khata_booked : false,
      payment_status: paymentMethod === 'Advance' ? 'Advance_Deducted' : (paymentMethod === 'Credit' ? 'Credit_Full' : 'Paid_Cash'),
      payment_method: paymentMethod,
      linked_advance_id: paymentMethod === 'Advance' ? linkedAdvanceId : null,
      vendor_name: (paymentMethod === 'Credit' || paymentMethod === 'Mixed') ? vendorName : '',
      due_date: (paymentMethod === 'Credit' || paymentMethod === 'Mixed') ? dueDate : null,
      credit_amount: paymentMethod === 'Credit' ? totalAmount : 0,
      create_installments: createInstallments,
      num_installments: Number(numInstallments),
      field_allocations: formattedAllocations,
      is_personal_expense: isPersonal,
      bill_images: expenseToEdit ? (expenseToEdit.bill_images || []) : [],
      notes
    };

    if (expenseToEdit) {
      updateExpense(expenseToEdit.expense_id, expensePayload);
    } else {
      addExpense(expensePayload);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs">
      <div className="flex min-h-full items-center justify-center p-4 sm:p-6 text-left">
        <div className="relative w-full max-w-xl rounded-3xl bg-white shadow-2xl overflow-hidden my-8 border border-gray-100 animate-modal text-xs flex flex-col max-h-[85vh]">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-800 to-emerald-700 text-white p-4 flex items-center justify-between shrink-0">
            <div>
              <span className="text-[10px] bg-white/20 font-bold px-2 py-0.5 rounded-md text-emerald-100 uppercase">
                Financial Ledger Entry
              </span>
              <h3 className="text-lg font-bold mt-0.5">
                {expenseToEdit ? 'Edit Farm Expense' : 'Record New Farm Expense'}
              </h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs flex-1">
            {/* Personal vs Farm Toggle */}
            <div className="flex items-center justify-between bg-gray-100 p-2 rounded-xl">
              <span className="font-bold text-gray-700">Expense Type:</span>
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => setIsPersonal(false)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                    !isPersonal ? 'bg-emerald-600 text-white shadow-xs' : 'text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  🌾 Operational Farm Expense
                </button>
                <button
                  type="button"
                  onClick={() => setIsPersonal(true)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                    isPersonal ? 'bg-purple-600 text-white shadow-xs' : 'text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  🏠 Personal Expense
                </button>
              </div>
            </div>

            {!isPersonal && (
              <div className="grid grid-cols-2 gap-3 bg-emerald-50/50 p-3 rounded-xl border border-emerald-100">
                <div>
                  <label className="font-bold text-gray-700">Crop</label>
                  <select
                    value={cropId}
                    onChange={(e) => setCropId(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-lg p-2 mt-1"
                  >
                    {data.crops?.map((c) => (
                      <option key={c.crop_id} value={c.crop_id}>
                        {c.name} ({c.season})
                      </option>
                    ))}
                    {(!data.crops || data.crops.length === 0) && (
                      <option value="">General Farm Expense</option>
                    )}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Primary Field</label>
                  <select
                    value={fieldId}
                    onChange={(e) => setFieldId(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-lg p-2 mt-1"
                  >
                    {data.fields?.map((f) => (
                      <option key={f.field_id} value={f.field_id}>
                        {f.field_name} ({f.area_in_acres} Acres)
                      </option>
                    ))}
                    {(!data.fields || data.fields.length === 0) && (
                      <option value="">General Field</option>
                    )}
                  </select>
                </div>
              </div>
            )}

            {/* Category & Item details */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="font-bold text-gray-700">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg p-2 mt-1"
                >
                  <option>Fuel & Machinery</option>
                  <option>Fertilizers</option>
                  <option>Pesticides/Agrochemicals</option>
                  <option>Labor & Services</option>
                  <option>Irrigation</option>
                  <option>Inputs</option>
                  <option>Miscellaneous</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-gray-700">Sub-Category</label>
                <input
                  type="text"
                  value={subCategory}
                  onChange={(e) => setSubCategory(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg p-2 mt-1"
                  placeholder="e.g. Diesel, DAP"
                  required
                />
              </div>
              <div>
                <label className="font-bold text-gray-700">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg p-2 mt-1"
                />
              </div>
            </div>

            {/* Quantity & Rate */}
            <div className="grid grid-cols-3 gap-3 bg-gray-50 p-3 rounded-xl border border-gray-200">
              <div>
                <label className="font-bold text-gray-700">Quantity</label>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg p-2 mt-1"
                />
              </div>
              <div>
                <label className="font-bold text-gray-700">Unit</label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg p-2 mt-1"
                >
                  <option>Liters</option>
                  <option>Kg</option>
                  <option>Bags</option>
                  <option>Hours</option>
                  <option>Days</option>
                  <option>Item</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-gray-700">Rate / Unit (Rs.)</label>
                <input
                  type="number"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg p-2 mt-1"
                />
              </div>
            </div>

            {/* Total Amount Highlight */}
            <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200 flex justify-between items-center">
              <span className="font-bold text-emerald-900 text-xs">Total Expense Amount:</span>
              <span className="text-lg font-bold text-emerald-700">Rs. {totalAmount.toLocaleString()}</span>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2">
              <label className="font-bold text-gray-900 block">Payment Method & Source</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Cash')}
                  className={`p-2 rounded-xl font-bold border text-center ${
                    paymentMethod === 'Cash' ? 'bg-emerald-600 text-white' : 'bg-gray-50 text-gray-700'
                  }`}
                >
                  💵 Cash
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Bank')}
                  className={`p-2 rounded-xl font-bold border text-center ${
                    paymentMethod === 'Bank' ? 'bg-blue-600 text-white' : 'bg-gray-50 text-gray-700'
                  }`}
                >
                  🏦 Bank
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Advance')}
                  className={`p-2 rounded-xl font-bold border text-center ${
                    paymentMethod === 'Advance' ? 'bg-orange-600 text-white' : 'bg-gray-50 text-gray-700'
                  }`}
                >
                  👨‍🌾 Employee Advance
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('Credit')}
                  className={`p-2 rounded-xl font-bold border text-center ${
                    paymentMethod === 'Credit' ? 'bg-amber-600 text-white' : 'bg-gray-50 text-gray-700'
                  }`}
                >
                  💳 Vendor Credit
                </button>
              </div>
            </div>

            {/* Conditional Advance Selector */}
            {paymentMethod === 'Advance' && (
              <div className="p-3 bg-orange-50 rounded-xl border border-orange-200">
                <label className="font-bold text-orange-950 block">Select Employee Imprest Advance</label>
                {activeAdvancesWithBalance.length === 0 ? (
                  <div className="mt-2 p-2 bg-red-100 border border-red-300 rounded-lg text-red-900 text-[11px] font-bold flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>No active employee advances with a remaining balance (&gt; Rs. 0).</span>
                  </div>
                ) : (
                  <select
                    value={linkedAdvanceId}
                    onChange={(e) => setLinkedAdvanceId(e.target.value)}
                    className="w-full bg-white border border-orange-300 rounded-lg p-2 mt-1 font-medium text-gray-900"
                  >
                    {activeAdvancesWithBalance.map((adv) => (
                      <option key={adv.advance_id} value={adv.advance_id}>
                        {adv.employee_name} — Given Rs. {adv.amount} (Balance: Rs. {adv.balance_amount})
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            {/* Conditional Credit Details */}
            {paymentMethod === 'Credit' && (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-amber-900">Vendor Name</label>
                    <input
                      type="text"
                      value={vendorName}
                      onChange={(e) => setVendorName(e.target.value)}
                      className="w-full bg-white border border-amber-300 rounded-lg p-2 mt-1"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-amber-900">Due Date</label>
                    <input
                      type="date"
                      value={dueDate}
                      onChange={(e) => setDueDate(e.target.value)}
                      className="w-full bg-white border border-amber-300 rounded-lg p-2 mt-1"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="font-bold text-gray-700">Notes / Remarks</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                placeholder="e.g. Receipt #492 attached"
              />
            </div>

            <div className="flex space-x-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 font-bold text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md flex items-center justify-center gap-1.5"
              >
                <CheckCircle className="w-4 h-4" /> {expenseToEdit ? 'Update Expense' : 'Save Expense'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

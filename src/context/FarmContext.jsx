// src/context/FarmContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { initialData } from '../data/seedData';

const FarmContext = createContext();

const STORAGE_KEY = 'kisaanmitra_farm_data_v2';

const emptyData = {
  user: {
    user_id: "usr_101",
    name: "Chaudhry Muhammad Tariq",
    email: "tariq@kisanmanagement.pk",
    phone: "+92 300 1234567",
    profile_pic: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    farm_name: "My Agri Farm",
    logo_url: "https://images.unsplash.com/photo-1595838779870-7a0dfd12537f?w=120&auto=format&fit=crop&q=80",
    farm_location: "Multan, Punjab, Pakistan",
    total_area_acres: 0,
    preferences: {
      currency_symbol: "Rs.",
      currency_code: "PKR",
      language: "en",
      notification_enabled: true
    }
  },
  employees: [],
  crops: [],
  fields: [],
  daily_logs: [],
  advances: [],
  expenses: [],
  payment_plans: [],
  recipes: [],
  tasks: [],
  stage_templates: []
};

export const FarmProvider = ({ children }) => {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const cleanedCrops = (parsed.crops || []).filter(c => !c.crop_id.includes('wheat_2026') && !c.crop_id.includes('sugarcane_2026') && !c.crop_id.includes('rice_2026'));
        const cleanedFields = (parsed.fields || []).filter(f => !f.field_id.includes('north_01') && !f.field_id.includes('south_02') && !f.field_id.includes('east_03') && !f.field_id.includes('west_04'));
        const cleanedExpenses = (parsed.expenses || []).filter(e => !e.expense_id.includes('exp_001') && !e.expense_id.includes('exp_002') && !e.expense_id.includes('exp_003') && !e.expense_id.includes('exp_004') && !e.expense_id.includes('exp_005'));
        const cleanedAdvances = (parsed.advances || []).filter(a => !a.advance_id.includes('adv_001'));
        const cleanedPaymentPlans = (parsed.payment_plans || []).filter(p => !p.plan_id.includes('plan_fatima_01'));

        return {
          ...parsed,
          crops: cleanedCrops,
          fields: cleanedFields,
          expenses: cleanedExpenses,
          advances: cleanedAdvances,
          payment_plans: cleanedPaymentPlans
        };
      }
    } catch (e) {
      console.error('Failed to load from local storage', e);
    }
    return initialData;
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedCropId, setSelectedCropId] = useState('all');
  const [selectedFieldId, setSelectedFieldId] = useState(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('Failed to save to local storage', e);
    }
  }, [data]);

  // Reset to empty data
  const resetData = () => {
    setData(emptyData);
    localStorage.removeItem(STORAGE_KEY);
  };

  const clearAllData = () => {
    setData(emptyData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(emptyData));
  };

  // --- DATABASE BACKUP & RESTORE ACTIONS ---
  const exportBackupData = () => {
    try {
      const jsonStr = JSON.stringify(data, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const dateStr = new Date().toISOString().split('T')[0];
      link.href = url;
      link.download = `Kisan_Management_Backup_${dateStr}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Backup export failed:', err);
      alert('Failed to generate database backup file.');
    }
  };

  const importBackupData = (importedData) => {
    try {
      if (!importedData || typeof importedData !== 'object') {
        throw new Error('Invalid backup file format.');
      }
      const formatted = {
        ...emptyData,
        ...importedData,
        user: {
          ...emptyData.user,
          ...(importedData.user || {})
        }
      };
      setData(formatted);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(formatted));
      alert('Database restored successfully!');
      return true;
    } catch (err) {
      console.error('Backup import failed:', err);
      alert('Failed to restore database. Please select a valid JSON backup file.');
      return false;
    }
  };

  // --- USER & COMPANY SETTINGS ACTIONS ---
  const updateUserSettings = (newSettings) => {
    setData(prev => ({
      ...prev,
      user: {
        ...prev.user,
        ...newSettings
      }
    }));
  };

  // --- EMPLOYEES ACTIONS ---
  const addEmployee = (newEmployee) => {
    const employee_id = `emp_${Date.now()}`;
    const empObj = {
      ...newEmployee,
      employee_id,
      joining_date: newEmployee.joining_date || new Date().toISOString().split('T')[0]
    };
    setData(prev => ({ ...prev, employees: [empObj, ...(prev.employees || [])] }));
    return empObj;
  };

  const updateEmployee = (employeeId, updatedFields) => {
    setData(prev => ({
      ...prev,
      employees: (prev.employees || []).map(e => e.employee_id === employeeId ? { ...e, ...updatedFields } : e)
    }));
  };

  const deleteEmployee = (employeeId) => {
    setData(prev => ({
      ...prev,
      employees: (prev.employees || []).filter(e => e.employee_id !== employeeId)
    }));
  };

  // --- CROPS ACTIONS ---
  const addCrop = (newCrop) => {
    const crop_id = `crop_${Date.now()}`;
    const cropObj = {
      ...newCrop,
      crop_id,
      created_at: new Date().toISOString()
    };
    setData(prev => ({ ...prev, crops: [cropObj, ...(prev.crops || [])] }));
    return cropObj;
  };

  const updateCrop = (cropId, updatedFields) => {
    setData(prev => ({
      ...prev,
      crops: (prev.crops || []).map(c => c.crop_id === cropId ? { ...c, ...updatedFields } : c)
    }));
  };

  const deleteCrop = (cropId) => {
    setData(prev => ({
      ...prev,
      crops: (prev.crops || []).filter(c => c.crop_id !== cropId),
      fields: (prev.fields || []).filter(f => f.crop_id !== cropId),
      daily_logs: (prev.daily_logs || []).filter(l => l.crop_id !== cropId),
      expenses: (prev.expenses || []).filter(e => e.crop_id !== cropId)
    }));
    if (selectedCropId === cropId) setSelectedCropId('all');
  };

  // --- FIELDS ACTIONS ---
  const addField = (newField) => {
    const field_id = `fld_${Date.now()}`;
    const fieldObj = {
      ...newField,
      field_id,
      days_since_sowing: newField.days_since_sowing || 0,
      current_growth_percentage: newField.current_growth_percentage || 0,
      latitude: Number(newField.latitude) || 30.1978,
      longitude: Number(newField.longitude) || 71.4697,
      is_active: true,
      created_at: new Date().toISOString()
    };
    setData(prev => ({ ...prev, fields: [fieldObj, ...(prev.fields || [])] }));
    return fieldObj;
  };

  const updateField = (fieldId, updatedFields) => {
    setData(prev => ({
      ...prev,
      fields: (prev.fields || []).map(f => f.field_id === fieldId ? { ...f, ...updatedFields } : f)
    }));
  };

  const deleteField = (fieldId) => {
    setData(prev => ({
      ...prev,
      fields: (prev.fields || []).filter(f => f.field_id !== fieldId),
      daily_logs: (prev.daily_logs || []).filter(l => l.field_id !== fieldId),
      expenses: (prev.expenses || []).filter(e => e.field_id !== fieldId),
      tasks: (prev.tasks || []).filter(t => t.field_id !== fieldId)
    }));
    if (selectedFieldId === fieldId) setSelectedFieldId(null);
  };

  // --- DAILY LOGS ACTIONS ---
  const addDailyLog = (newLog) => {
    const log_id = `log_${Date.now()}`;
    const logObj = {
      ...newLog,
      log_id,
      created_at: new Date().toISOString()
    };

    if (newLog.field_id && newLog.growth_percentage !== undefined) {
      updateField(newLog.field_id, {
        current_growth_percentage: newLog.growth_percentage,
        current_crop_stage: newLog.crop_stage || undefined,
        updated_at: new Date().toISOString()
      });
    }

    setData(prev => ({ ...prev, daily_logs: [logObj, ...(prev.daily_logs || [])] }));
    return logObj;
  };

  const deleteDailyLog = (logId) => {
    setData(prev => ({
      ...prev,
      daily_logs: (prev.daily_logs || []).filter(l => l.log_id !== logId)
    }));
  };

  // --- ADVANCES ACTIONS ---
  const addAdvance = (newAdvance) => {
    const advance_id = `adv_${Date.now()}`;
    const advObj = {
      ...newAdvance,
      advance_id,
      reconciled_amount: 0,
      balance_amount: Number(newAdvance.amount),
      status: 'Active',
      reconciled_expenses: [],
      date_given: newAdvance.date_given || new Date().toISOString().split('T')[0]
    };
    setData(prev => ({ ...prev, advances: [advObj, ...(prev.advances || [])] }));
    return advObj;
  };

  const deleteAdvance = (advanceId) => {
    setData(prev => ({
      ...prev,
      advances: (prev.advances || []).filter(a => a.advance_id !== advanceId)
    }));
  };

  const reconcileAdvance = (advanceId, { expenseData, cashReturned, salaryAdjustment, writeOffNotes }) => {
    setData(prev => {
      const updatedAdvances = (prev.advances || []).map(adv => {
        if (adv.advance_id !== advanceId) return adv;

        let newReconciledExpenses = [...(adv.reconciled_expenses || [])];
        let addedAmount = 0;

        if (expenseData) {
          const expItem = {
            expense_id: `exp_adv_${Date.now()}`,
            date: expenseData.date || new Date().toISOString().split('T')[0],
            category: expenseData.category,
            sub_category: expenseData.sub_category,
            quantity: expenseData.quantity || 1,
            unit: expenseData.unit || 'Item',
            rate_per_unit: expenseData.rate_per_unit || expenseData.total_amount,
            total_amount: Number(expenseData.total_amount),
            notes: expenseData.notes || ''
          };
          newReconciledExpenses.push(expItem);
          addedAmount += Number(expenseData.total_amount);
        }

        if (cashReturned) addedAmount += Number(cashReturned);
        if (salaryAdjustment) addedAmount += Number(salaryAdjustment);

        const newReconciledTotal = (adv.reconciled_amount || 0) + addedAmount;
        const newBalance = Math.max(0, adv.amount - newReconciledTotal);

        let newStatus = adv.status;
        if (newBalance === 0) {
          newStatus = 'Closed';
        } else if (newReconciledTotal > 0) {
          newStatus = 'Partially_Reconciled';
        }

        return {
          ...adv,
          reconciled_amount: newReconciledTotal,
          balance_amount: newBalance,
          status: newStatus,
          reconciled_expenses: newReconciledExpenses,
          notes: writeOffNotes ? `${adv.notes || ''} | Reconciled: ${writeOffNotes}` : adv.notes
        };
      });

      return { ...prev, advances: updatedAdvances };
    });
  };

  // --- EXPENSES ACTIONS ---
  const addExpense = (newExpense) => {
    const expense_id = `exp_${Date.now()}`;
    const expObj = {
      ...newExpense,
      expense_id,
      total_amount: Number(newExpense.total_amount),
      is_khata_booked: !!newExpense.is_khata_booked,
      created_at: new Date().toISOString()
    };

    if (newExpense.payment_method === 'Advance' && newExpense.linked_advance_id) {
      reconcileAdvance(newExpense.linked_advance_id, {
        expenseData: {
          category: newExpense.category,
          sub_category: newExpense.sub_category,
          quantity: newExpense.quantity,
          unit: newExpense.unit,
          rate_per_unit: newExpense.rate_per_unit,
          total_amount: newExpense.total_amount,
          notes: newExpense.notes
        }
      });
    }

    if ((newExpense.payment_method === 'Credit' || newExpense.payment_status === 'Credit_Partial') && newExpense.credit_amount > 0) {
      if (newExpense.create_installments && newExpense.num_installments) {
        const numInst = Number(newExpense.num_installments);
        const instAmount = Math.round(newExpense.credit_amount / numInst);
        const installmentsArr = [];
        const baseDate = new Date(newExpense.due_date || new Date());

        for (let i = 1; i <= numInst; i++) {
          const dueDateObj = new Date(baseDate);
          dueDateObj.setMonth(dueDateObj.getMonth() + (i - 1));
          installmentsArr.push({
            installment_number: i,
            due_date: dueDateObj.toISOString().split('T')[0],
            amount: i === numInst ? (newExpense.credit_amount - instAmount * (numInst - 1)) : instAmount,
            is_paid: false,
            paid_date: null,
            notes: `Installment #${i} of ${numInst}`
          });
        }

        const newPlan = {
          plan_id: `plan_${Date.now()}`,
          expense_id,
          crop_id: newExpense.crop_id,
          vendor_name: newExpense.vendor_name || 'Vendor',
          vendor_phone: newExpense.vendor_phone || '',
          total_amount: newExpense.credit_amount,
          amount_paid: 0,
          balance_amount: newExpense.credit_amount,
          installments: installmentsArr,
          status: 'Active'
        };

        setData(prev => ({
          ...prev,
          expenses: [expObj, ...(prev.expenses || [])],
          payment_plans: [newPlan, ...(prev.payment_plans || [])]
        }));
        return expObj;
      }
    }

    setData(prev => ({ ...prev, expenses: [expObj, ...(prev.expenses || [])] }));
    return expObj;
  };

  const updateExpense = (expenseId, updatedExpense) => {
    setData(prev => ({
      ...prev,
      expenses: (prev.expenses || []).map(e => e.expense_id === expenseId ? { ...e, ...updatedExpense, total_amount: Number(updatedExpense.total_amount) } : e)
    }));
  };

  const toggleKhataBooked = (expenseId) => {
    setData(prev => ({
      ...prev,
      expenses: (prev.expenses || []).map(e => e.expense_id === expenseId ? { ...e, is_khata_booked: !e.is_khata_booked } : e)
    }));
  };

  const deleteExpense = (expenseId) => {
    setData(prev => ({
      ...prev,
      expenses: (prev.expenses || []).filter(e => e.expense_id !== expenseId),
      payment_plans: (prev.payment_plans || []).filter(p => p.expense_id !== expenseId)
    }));
  };

  // Pay Installment
  const payInstallment = (planId, installmentNumber, paymentMethod = 'Cash') => {
    setData(prev => {
      const updatedPlans = (prev.payment_plans || []).map(plan => {
        if (plan.plan_id !== planId) return plan;

        let paidAmountNow = 0;
        const updatedInsts = plan.installments.map(inst => {
          if (inst.installment_number === installmentNumber && !inst.is_paid) {
            paidAmountNow = inst.amount;
            return {
              ...inst,
              is_paid: true,
              paid_date: new Date().toISOString().split('T')[0],
              payment_method: paymentMethod
            };
          }
          return inst;
        });

        const newPaidTotal = plan.amount_paid + paidAmountNow;
        const newBalance = Math.max(0, plan.total_amount - newPaidTotal);

        return {
          ...plan,
          amount_paid: newPaidTotal,
          balance_amount: newBalance,
          installments: updatedInsts,
          status: newBalance === 0 ? 'Completed' : 'Active'
        };
      });

      return { ...prev, payment_plans: updatedPlans };
    });
  };

  // --- TASKS ACTIONS ---
  const addTask = (newTask) => {
    const task_id = `tsk_${Date.now()}`;
    const taskObj = {
      ...newTask,
      task_id,
      is_completed: false,
      created_at: new Date().toISOString()
    };
    setData(prev => ({ ...prev, tasks: [taskObj, ...(prev.tasks || [])] }));
    return taskObj;
  };

  const toggleTaskCompleted = (taskId, actuals = null) => {
    setData(prev => ({
      ...prev,
      tasks: (prev.tasks || []).map(t => {
        if (t.task_id === taskId) {
          return {
            ...t,
            is_completed: !t.is_completed,
            actual_completion_date: !t.is_completed ? new Date().toISOString().split('T')[0] : null,
            actual_resources: actuals || t.actual_resources
          };
        }
        return t;
      })
    }));
  };

  const deleteTask = (taskId) => {
    setData(prev => ({
      ...prev,
      tasks: (prev.tasks || []).filter(t => t.task_id !== taskId)
    }));
  };

  // --- RECIPES ACTIONS ---
  const addRecipe = (newRecipe) => {
    const recipe_id = `rec_${Date.now()}`;
    const recObj = {
      ...newRecipe,
      recipe_id,
      is_predefined: false,
      created_at: new Date().toISOString()
    };
    setData(prev => ({ ...prev, recipes: [recObj, ...(prev.recipes || [])] }));
    return recObj;
  };

  const deleteRecipe = (recipeId) => {
    setData(prev => ({
      ...prev,
      recipes: (prev.recipes || []).filter(r => r.recipe_id !== recipeId)
    }));
  };

  // Derived Summary Metrics
  const activeCropsCount = (data.crops || []).filter(c => c.status === 'Active').length;
  const activeFieldsCount = (data.fields || []).filter(f => f.is_active).length;

  const totalOperationalExpenses = (data.expenses || [])
    .filter(e => !e.is_personal_expense)
    .reduce((sum, e) => sum + (Number(e.total_amount) || 0), 0);

  const totalPersonalExpenses = (data.expenses || [])
    .filter(e => e.is_personal_expense)
    .reduce((sum, e) => sum + (Number(e.total_amount) || 0), 0);

  const totalUnreconciledAdvances = (data.advances || [])
    .filter(a => a.status !== 'Closed')
    .reduce((sum, a) => sum + (Number(a.balance_amount) || 0), 0);

  const totalPendingCredits = (data.payment_plans || [])
    .filter(p => p.status === 'Active')
    .reduce((sum, p) => sum + (Number(p.balance_amount) || 0), 0);

  return (
    <FarmContext.Provider
      value={{
        data,
        activeTab,
        setActiveTab,
        selectedCropId,
        setSelectedCropId,
        selectedFieldId,
        setSelectedFieldId,
        // Reset / Clear / Backup
        resetData,
        clearAllData,
        exportBackupData,
        importBackupData,
        // User Settings
        updateUserSettings,
        // Employee Actions
        addEmployee,
        updateEmployee,
        deleteEmployee,
        // Crop Actions
        addCrop,
        updateCrop,
        deleteCrop,
        // Field Actions
        addField,
        updateField,
        deleteField,
        // Daily Log Actions
        addDailyLog,
        deleteDailyLog,
        // Advance Actions
        addAdvance,
        deleteAdvance,
        reconcileAdvance,
        // Expense Actions
        addExpense,
        updateExpense,
        toggleKhataBooked,
        deleteExpense,
        payInstallment,
        // Task Actions
        addTask,
        toggleTaskCompleted,
        deleteTask,
        // Recipe Actions
        addRecipe,
        deleteRecipe,
        // Derived metrics
        activeCropsCount,
        activeFieldsCount,
        totalOperationalExpenses,
        totalPersonalExpenses,
        totalUnreconciledAdvances,
        totalPendingCredits
      }}
    >
      {children}
    </FarmContext.Provider>
  );
};

export const useFarm = () => {
  const context = useContext(FarmContext);
  if (!context) throw new Error('useFarm must be used within FarmProvider');
  return context;
};

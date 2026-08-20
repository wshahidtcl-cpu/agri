// src/components/Finance/EmployeesList.jsx
import React, { useState } from 'react';
import { useFarm } from '../../context/FarmContext';
import { Users, Plus, Phone, Trash2, Edit, CheckCircle, Calendar, Briefcase, Coins } from 'lucide-react';

export const EmployeesList = () => {
  const { data, addEmployee, updateEmployee, deleteEmployee } = useFarm();
  const [showModal, setShowModal] = useState(false);
  const [employeeToEdit, setEmployeeToEdit] = useState(null);

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('Tractor Driver & Laborer');
  const [dailyWage, setDailyWage] = useState(1000);
  const [joiningDate, setJoiningDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  const openAddModal = () => {
    setEmployeeToEdit(null);
    setName('');
    setPhone('');
    setRole('Tractor Driver & Laborer');
    setDailyWage(1000);
    setJoiningDate(new Date().toISOString().split('T')[0]);
    setNotes('');
    setShowModal(true);
  };

  const openEditModal = (emp) => {
    setEmployeeToEdit(emp);
    setName(emp.name);
    setPhone(emp.phone || '');
    setRole(emp.role || 'Tractor Driver & Laborer');
    setDailyWage(emp.daily_wage || 1000);
    setJoiningDate(emp.joining_date || new Date().toISOString().split('T')[0]);
    setNotes(emp.notes || '');
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      name,
      phone,
      role,
      daily_wage: Number(dailyWage),
      joining_date: joiningDate,
      notes
    };

    if (employeeToEdit) {
      updateEmployee(employeeToEdit.employee_id, payload);
    } else {
      addEmployee(payload);
    }
    setShowModal(false);
  };

  const employeesArr = data.employees || [];

  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="flex justify-between items-center bg-white p-4 rounded-3xl border border-gray-200 shadow-xs">
        <div>
          <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" /> Farm Workers & Employees Directory
          </h3>
          <p className="text-xs text-gray-500">
            {employeesArr.length} Registered Employees • Daily Wage Rates & Phone Contacts
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Employee
        </button>
      </div>

      {/* Employees Grid */}
      {employeesArr.length === 0 ? (
        <div className="bg-white p-8 rounded-3xl border border-gray-200 text-center text-gray-500 text-xs">
          No employees added yet. Click <strong>"+ Add Employee"</strong> to register your farm workers!
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {employeesArr.map((emp) => {
            const empAdvances = (data.advances || []).filter(a => a.employee_name.toLowerCase().includes(emp.name.toLowerCase()));
            const pendingAdvance = empAdvances.find(a => a.status !== 'Closed');

            return (
              <div
                key={emp.employee_id}
                className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start border-b border-gray-100 pb-2.5">
                    <div>
                      <h4 className="font-bold text-gray-900 text-base">{emp.name}</h4>
                      <p className="text-xs text-blue-700 font-semibold flex items-center gap-1 mt-0.5">
                        <Briefcase className="w-3.5 h-3.5" /> {emp.role}
                      </p>
                    </div>
                    <div className="flex items-center space-x-1">
                      <button
                        onClick={() => openEditModal(emp)}
                        className="p-1 text-gray-400 hover:text-emerald-700 hover:bg-emerald-50 rounded-xl"
                        title="Edit Employee"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete employee ${emp.name}?`)) {
                            deleteEmployee(emp.employee_id);
                          }
                        }}
                        className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl"
                        title="Delete Employee"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs text-gray-600">
                    <p className="flex items-center gap-1.5 font-medium">
                      <Phone className="w-3.5 h-3.5 text-gray-400" /> {emp.phone || 'No Phone Recorded'}
                    </p>
                    <p className="flex items-center gap-1.5 font-bold text-gray-900">
                      <Coins className="w-3.5 h-3.5 text-emerald-600" /> Daily Wage: Rs. {(emp.daily_wage || 0).toLocaleString()} / day
                    </p>
                    {emp.joining_date && (
                      <p className="flex items-center gap-1.5 text-[11px] text-gray-500">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" /> Joined: {emp.joining_date}
                      </p>
                    )}
                  </div>

                  {pendingAdvance ? (
                    <div className="mt-3 p-2 bg-orange-50 border border-orange-200 rounded-xl text-[11px] text-orange-900 font-bold">
                      ⚠️ Active Advance: Rs. {pendingAdvance.balance_amount.toLocaleString()} pending
                    </div>
                  ) : (
                    <div className="mt-3 p-2 bg-emerald-50 border border-emerald-200 rounded-xl text-[11px] text-emerald-800 font-medium">
                      ✅ No pending advances
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Employee Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs">
          <div className="flex min-h-full items-center justify-center p-4 sm:p-6 text-left">
            <div className="relative w-full max-w-md rounded-3xl bg-white shadow-2xl overflow-hidden my-8 border border-gray-100 animate-modal text-xs">
              <div className="bg-blue-700 text-white p-4 flex justify-between items-center">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <Users className="w-5 h-5" /> {employeeToEdit ? 'Edit Employee Info' : 'Register New Employee'}
                </h3>
                <button onClick={() => setShowModal(false)} className="text-white font-bold">✕</button>
              </div>

              <form onSubmit={handleSubmit} className="p-5 space-y-3">
                <div>
                  <label className="font-bold text-gray-700">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1 font-semibold"
                    placeholder="e.g. Ramesh Kumar"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-gray-700">Phone Number</label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                      placeholder="+92 300 1234567"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-gray-700">Daily Wage (Rs.)</label>
                    <input
                      type="number"
                      value={dailyWage}
                      onChange={(e) => setDailyWage(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1 font-bold text-emerald-800"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-gray-700">Role / Job Title</label>
                  <input
                    type="text"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                    placeholder="e.g. Tractor Driver, Irrigation Manager"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700">Joining Date</label>
                  <input
                    type="date"
                    value={joiningDate}
                    onChange={(e) => setJoiningDate(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                  />
                </div>

                <div>
                  <label className="font-bold text-gray-700">Notes / Remarks</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                  />
                </div>

                <div className="flex space-x-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 py-2.5 rounded-xl border font-bold text-gray-600 hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-md flex items-center justify-center gap-1"
                  >
                    <CheckCircle className="w-4 h-4" /> {employeeToEdit ? 'Update Info' : 'Save Employee'}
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

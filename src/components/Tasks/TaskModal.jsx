// src/components/Tasks/TaskModal.jsx
import React, { useState } from 'react';
import { useFarm } from '../../context/FarmContext';
import { X, CheckCircle, Calendar } from 'lucide-react';

export const TaskModal = ({ preselectedField, onClose }) => {
  const { data, addTask } = useFarm();

  const [fieldId, setFieldId] = useState(preselectedField ? preselectedField.field_id : (data.fields[0]?.field_id || ''));
  const [taskTitle, setTaskTitle] = useState('Second DAP Dose Application');
  const [taskType, setTaskType] = useState('Fertilization');
  const [priority, setPriority] = useState('High');
  const [scheduledDate, setScheduledDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('Broadcast 50kg DAP per acre before canal water release');

  const handleSubmit = (e) => {
    e.preventDefault();
    const selField = data.fields.find(f => f.field_id === fieldId);
    addTask({
      field_id: fieldId,
      crop_id: selField?.crop_id || data.crops[0]?.crop_id,
      task_title: taskTitle,
      task_type: taskType,
      priority,
      scheduled_date: scheduledDate,
      due_date: scheduledDate,
      task_description: description,
      estimated_resources: { labor_required: 2, water_required_liters: 0, fertilizer_kg: 250, pesticide_ml: 0, cost_estimated: 6000 }
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs">
      <div className="flex min-h-full items-center justify-center p-4 sm:p-6 text-left">
        <div className="relative w-full max-w-md rounded-3xl bg-white shadow-2xl overflow-hidden my-8 border border-gray-100 animate-modal text-xs">
          <div className="bg-gradient-to-r from-emerald-800 to-emerald-700 text-white p-4 flex justify-between items-center">
            <h3 className="font-bold text-base flex items-center gap-2">
              <Calendar className="w-5 h-5" /> Schedule Field Task
            </h3>
            <button onClick={onClose} className="text-white font-bold">✕</button>
          </div>

          <form onSubmit={handleSubmit} className="p-5 space-y-3">
            <div>
              <label className="font-bold text-gray-700">Target Field</label>
              <select
                value={fieldId}
                onChange={(e) => setFieldId(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
              >
                {data.fields.map((f) => (
                  <option key={f.field_id} value={f.field_id}>
                    {f.field_name} ({f.area_in_acres} Acres)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-bold text-gray-700">Task Title</label>
              <input
                type="text"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-gray-700">Type</label>
                <select
                  value={taskType}
                  onChange={(e) => setTaskType(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                >
                  <option>Irrigation</option>
                  <option>Fertilization</option>
                  <option>Pesticide Application</option>
                  <option>Weeding</option>
                  <option>Harvesting</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-gray-700">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Critical</option>
                </select>
              </div>
            </div>
            <div>
              <label className="font-bold text-gray-700">Scheduled Date</label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
              />
            </div>
            <div>
              <label className="font-bold text-gray-700">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
              />
            </div>

            <div className="flex space-x-3 pt-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border font-bold text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-bold shadow-md flex items-center justify-center gap-1"
              >
                <CheckCircle className="w-4 h-4" /> Schedule Task
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

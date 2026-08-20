// src/components/Tasks/TaskDashboard.jsx
import React, { useState } from 'react';
import { useFarm } from '../../context/FarmContext';
import { CheckSquare, Plus, Trash2, CheckCircle2, MapPin } from 'lucide-react';
import { TaskModal } from './TaskModal';

export const TaskDashboard = () => {
  const { data, toggleTaskCompleted, deleteTask } = useFarm();
  const [showTaskModal, setShowTaskModal] = useState(false);

  const completedCount = (data.tasks || []).filter(t => t.is_completed).length;
  const pendingCount = (data.tasks || []).filter(t => !t.is_completed).length;

  return (
    <div className="space-y-5 animate-modal">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-3xl border border-gray-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <CheckSquare className="w-6 h-6 text-emerald-600" /> Scheduled Field Tasks & Reminders
          </h2>
          <p className="text-xs text-gray-500">
            {pendingCount} Pending Tasks • {completedCount} Completed
          </p>
        </div>

        <button
          onClick={() => setShowTaskModal(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Schedule New Task
        </button>
      </div>

      {/* Task Cards List */}
      {(!data.tasks || data.tasks.length === 0) ? (
        <div className="bg-white p-8 rounded-3xl border border-gray-200 text-center text-gray-500 text-xs">
          No tasks scheduled. Click <strong>"Schedule New Task"</strong> to set reminders for your farm!
        </div>
      ) : (
        <div className="space-y-3">
          {data.tasks.map((task) => {
            const fieldObj = data.fields.find(f => f.field_id === task.field_id);
            const isOverdue = !task.is_completed && new Date(task.due_date) < new Date('2026-08-20');

            return (
              <div
                key={task.task_id}
                className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                  task.is_completed
                    ? 'bg-gray-50 border-gray-200 opacity-70'
                    : isOverdue
                    ? 'bg-red-50/70 border-red-300'
                    : 'bg-white border-gray-200 shadow-xs'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <button
                    onClick={() => toggleTaskCompleted(task.task_id)}
                    className={`mt-0.5 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                      task.is_completed
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-gray-300 bg-white hover:border-emerald-600'
                    }`}
                  >
                    {task.is_completed && <CheckCircle2 className="w-4 h-4" />}
                  </button>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className={`font-bold text-sm ${task.is_completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                        {task.task_title}
                      </h3>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                        task.priority === 'Critical' ? 'bg-red-100 text-red-800 border-red-300' :
                        task.priority === 'High' ? 'bg-amber-100 text-amber-900 border-amber-300' :
                        'bg-blue-100 text-blue-800 border-blue-300'
                      }`}>
                        {task.priority} Priority
                      </span>
                      {isOverdue && (
                        <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md animate-pulse">
                          ⚠️ Overdue
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-emerald-800 font-semibold mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {fieldObj?.field_name || 'Field'} • Due: {task.due_date}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">{task.task_description}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <button
                    onClick={() => toggleTaskCompleted(task.task_id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      task.is_completed
                        ? 'bg-gray-200 text-gray-700'
                        : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs'
                    }`}
                  >
                    {task.is_completed ? 'Completed ✅' : 'Mark Done'}
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete task ${task.task_title}?`)) {
                        deleteTask(task.task_id);
                      }
                    }}
                    className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl"
                    title="Delete Task"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showTaskModal && (
        <TaskModal onClose={() => setShowTaskModal(false)} />
      )}
    </div>
  );
};

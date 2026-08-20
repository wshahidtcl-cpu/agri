// src/components/Navigation/BottomNav.jsx
import React from 'react';
import { useFarm } from '../../context/FarmContext';
import { LayoutDashboard, Sprout, MapPin, Wallet, Users, FlaskConical, CheckSquare, BarChart3 } from 'lucide-react';

export const BottomNav = () => {
  const { activeTab, setActiveTab, totalUnreconciledAdvances, totalPendingCredits } = useFarm();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'crops', label: 'Crops', icon: Sprout },
    { id: 'fields', label: 'Fields', icon: MapPin },
    {
      id: 'finance',
      label: 'Finance',
      icon: Wallet,
      badge: (totalUnreconciledAdvances > 0 || totalPendingCredits > 0) ? '!' : null
    },
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'recipes', label: 'Recipes', icon: FlaskConical },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'reports', label: 'Reports', icon: BarChart3 }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-gray-200/80 shadow-lg px-1 py-1">
      <div className="max-w-4xl mx-auto flex items-center justify-around overflow-x-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center py-1.5 px-2 rounded-xl transition-all shrink-0 relative ${
                isActive
                  ? 'text-emerald-700 font-bold bg-emerald-50 scale-105'
                  : 'text-gray-500 hover:text-emerald-600 font-medium'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
                {item.badge && (
                  <span className="absolute -top-1 -right-1 bg-amber-500 text-white text-[9px] font-extrabold w-3.5 h-3.5 rounded-full flex items-center justify-center animate-pulse">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight truncate max-w-[55px]">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

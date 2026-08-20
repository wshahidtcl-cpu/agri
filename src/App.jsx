// src/App.jsx
import React from 'react';
import { FarmProvider, useFarm } from './context/FarmContext';
import { Header } from './components/Navigation/Header';
import { BottomNav } from './components/Navigation/BottomNav';
import { ExecutiveSummary } from './components/Dashboard/ExecutiveSummary';
import { AlertsBanner } from './components/Dashboard/AlertsBanner';
import { DashboardPieChart } from './components/Dashboard/DashboardPieChart';
import { FuelConsumptionCard } from './components/Dashboard/FuelConsumptionCard';
import { CropFieldCards } from './components/Dashboard/CropFieldCards';
import { CropsList } from './components/Crops/CropsList';
import { FieldsList } from './components/Fields/FieldsList';
import { ExpenseLedger } from './components/Finance/ExpenseLedger';
import { EmployeesList } from './components/Finance/EmployeesList';
import { RecipeManager } from './components/Recipes/RecipeManager';
import { TaskDashboard } from './components/Tasks/TaskDashboard';
import { ReportsDashboard } from './components/Reports/ReportsDashboard';

const AppContent = () => {
  const { activeTab } = useFarm();

  return (
    <div className="min-h-screen bg-emerald-950/5 pb-24 text-gray-900">
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-5">
        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-modal">
            <ExecutiveSummary />
            <AlertsBanner />
            <FuelConsumptionCard />
            <DashboardPieChart />
            <CropFieldCards />
          </div>
        )}

        {activeTab === 'crops' && <CropsList />}
        {activeTab === 'fields' && <FieldsList />}
        {activeTab === 'finance' && <ExpenseLedger />}
        {activeTab === 'employees' && <EmployeesList />}
        {activeTab === 'recipes' && <RecipeManager />}
        {activeTab === 'tasks' && <TaskDashboard />}
        {activeTab === 'reports' && <ReportsDashboard />}
      </main>

      <BottomNav />
    </div>
  );
};

export default function App() {
  return (
    <FarmProvider>
      <AppContent />
    </FarmProvider>
  );
}

// src/components/Recipes/RecipeManager.jsx
import React, { useState } from 'react';
import { useFarm } from '../../context/FarmContext';
import { FlaskConical, Plus, CheckCircle, Trash2, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';

export const RecipeManager = () => {
  const { data, addRecipe, deleteRecipe, addExpense } = useFarm();
  const [selectedRecipeForApply, setSelectedRecipeForApply] = useState(null);
  const [acreageToApply, setAcreageToApply] = useState(5);
  const [targetFieldId, setTargetFieldId] = useState(data.fields[0]?.field_id || '');

  // Add Recipe Modal
  const [showAddRecipeModal, setShowAddRecipeModal] = useState(false);
  const [recipeName, setRecipeName] = useState('Sugarcane Booster Mix');
  const [recipeType, setRecipeType] = useState('Fertilizer');
  const [targetCrop, setTargetCrop] = useState('Sugarcane');

  const handleApplyRecipe = (e) => {
    e.preventDefault();
    if (!selectedRecipeForApply) return;

    const acres = Number(acreageToApply) || 1;
    const totalEst = selectedRecipeForApply.total_estimated_cost * acres;

    // Apply expense automatically
    addExpense({
      crop_id: data.crops.find(c => c.name.toLowerCase().includes(selectedRecipeForApply.target_crop.toLowerCase()))?.crop_id || data.crops[0]?.crop_id,
      field_id: targetFieldId,
      date: new Date().toISOString().split('T')[0],
      category: selectedRecipeForApply.type === 'Fertilizer' ? 'Fertilizers' : 'Pesticides/Agrochemicals',
      sub_category: selectedRecipeForApply.name,
      quantity: acres,
      unit: 'Acres',
      rate_per_unit: selectedRecipeForApply.total_estimated_cost,
      total_amount: totalEst,
      payment_status: 'Paid_Cash',
      payment_method: 'Cash',
      notes: `Applied Recipe "${selectedRecipeForApply.name}" for ${acres} acres.`
    });

    try {
      confetti({ particleCount: 40, spread: 50, origin: { y: 0.7 } });
    } catch (err) {}

    setSelectedRecipeForApply(null);
  };

  const handleCreateRecipe = (e) => {
    e.preventDefault();
    addRecipe({
      name: recipeName,
      type: recipeType,
      target_crop: targetCrop,
      ingredients: [
        { sub_category_name: 'Urea', quantity_per_unit: 50, unit: 'Kg', total: 1200 },
        { sub_category_name: 'Agro Zinc', quantity_per_unit: 5, unit: 'Kg', total: 400 }
      ],
      total_estimated_cost: 1600,
      application_method: 'Soil Broadcast'
    });
    setShowAddRecipeModal(false);
  };

  return (
    <div className="space-y-5 animate-modal">
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-3xl border border-gray-200 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <FlaskConical className="w-6 h-6 text-purple-600" /> "The Recipe" Mix Calculator
          </h2>
          <p className="text-xs text-gray-500">Standardized fertilizer & pesticide multi-component recipes with 1-click expense booking</p>
        </div>

        <button
          onClick={() => setShowAddRecipeModal(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs transition-all flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Create Custom Recipe
        </button>
      </div>

      {/* Recipe Cards List */}
      {(!data.recipes || data.recipes.length === 0) ? (
        <div className="bg-white p-8 rounded-3xl border border-gray-200 text-center text-gray-500 text-xs">
          No input recipes found. Click <strong>"Create Custom Recipe"</strong> to define a fertilizer/spray mix!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {data.recipes.map((rec) => (
            <div
              key={rec.recipe_id}
              className="bg-white rounded-3xl border border-purple-100 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start border-b border-gray-100 pb-3">
                  <div>
                    <span className="badge-blue text-[10px] font-bold px-2.5 py-0.5 rounded-md">
                      {rec.type} Formula
                    </span>
                    <h3 className="font-bold text-gray-900 text-lg mt-1">{rec.name}</h3>
                    <p className="text-xs text-purple-800 font-semibold mt-0.5">
                      Target Crop: {rec.target_crop} • Stage: {rec.growth_stage || 'All Stages'}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2 text-right">
                    <div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase block">Cost / Acre</span>
                      <span className="font-bold text-emerald-700 text-base">Rs. {rec.total_estimated_cost.toLocaleString()}</span>
                    </div>
                    <button
                      onClick={() => {
                        if (confirm(`Delete recipe ${rec.name}?`)) {
                          deleteRecipe(rec.recipe_id);
                        }
                      }}
                      className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl"
                      title="Delete Recipe"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Ingredients List */}
                <div className="mt-4 space-y-2 text-xs">
                  <span className="font-bold text-gray-700 block">Ingredients Breakup:</span>
                  <div className="space-y-1">
                    {rec.ingredients?.map((ing, i) => (
                      <div key={i} className="flex justify-between text-gray-700 bg-purple-50/50 p-2 rounded-xl border border-purple-100">
                        <span>• {ing.sub_category_name} ({ing.quantity_per_unit} {ing.unit})</span>
                        <span className="font-bold text-gray-900">Rs. {ing.total || (ing.quantity_per_unit * ing.estimated_cost_per_unit)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {rec.application_method && (
                  <p className="text-[11px] text-gray-500 italic mt-3 bg-gray-50 p-2 rounded-xl border border-gray-100">
                    Method: {rec.application_method}
                  </p>
                )}
              </div>

              {/* Apply Button */}
              <div className="mt-5 pt-3 border-t border-gray-100">
                <button
                  onClick={() => setSelectedRecipeForApply(rec)}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-md transition-all text-xs flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4 text-purple-200" /> Apply Recipe to Field & Book Expense
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Apply Recipe Dialog */}
      {selectedRecipeForApply && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs">
          <div className="flex min-h-full items-center justify-center p-4 sm:p-6 text-left">
            <div className="relative w-full max-w-md rounded-3xl bg-white shadow-2xl overflow-hidden my-8 border border-gray-100 animate-modal text-xs">
              <div className="bg-gradient-to-r from-purple-700 to-indigo-700 text-white p-4 flex justify-between items-center">
                <div>
                  <span className="text-[10px] bg-white/20 font-bold px-2 py-0.5 rounded-md text-purple-100">
                    1-Click Recipe Application
                  </span>
                  <h3 className="font-bold text-base mt-0.5">{selectedRecipeForApply.name}</h3>
                </div>
                <button onClick={() => setSelectedRecipeForApply(null)} className="p-1 text-white">✕</button>
              </div>

              <form onSubmit={handleApplyRecipe} className="p-5 space-y-4 text-xs">
                <div>
                  <label className="font-bold text-gray-700">Target Field</label>
                  <select
                    value={targetFieldId}
                    onChange={(e) => setTargetFieldId(e.target.value)}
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
                  <label className="font-bold text-gray-700">Acreage to Treat (Acres)</label>
                  <input
                    type="number"
                    value={acreageToApply}
                    onChange={(e) => setAcreageToApply(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1 font-bold text-purple-900"
                  />
                </div>

                <div className="bg-purple-50 p-3.5 rounded-xl border border-purple-200 text-center">
                  <span className="text-[10px] font-bold text-purple-800 uppercase block">Calculated Total Expense</span>
                  <span className="text-xl font-bold text-purple-950">
                    Rs. {(selectedRecipeForApply.total_estimated_cost * (Number(acreageToApply) || 1)).toLocaleString()}
                  </span>
                </div>

                <div className="flex space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedRecipeForApply(null)}
                    className="flex-1 py-2.5 rounded-xl border font-bold text-gray-600 hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold shadow-md transition-all flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle className="w-4 h-4" /> Confirm & Book Expense
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Add Recipe Modal */}
      {showAddRecipeModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs">
          <div className="flex min-h-full items-center justify-center p-4 sm:p-6 text-left">
            <div className="relative w-full max-w-md rounded-3xl bg-white shadow-2xl overflow-hidden my-8 border border-gray-100 animate-modal text-xs">
              <div className="bg-purple-700 text-white p-4 flex justify-between items-center">
                <h3 className="font-bold text-base">Define New Recipe Formula</h3>
                <button onClick={() => setShowAddRecipeModal(false)} className="text-white font-bold">✕</button>
              </div>
              <form onSubmit={handleCreateRecipe} className="p-5 space-y-3 text-xs">
                <div>
                  <label className="font-bold text-gray-700">Recipe Name</label>
                  <input
                    type="text"
                    value={recipeName}
                    onChange={(e) => setRecipeName(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-gray-700">Type</label>
                    <select
                      value={recipeType}
                      onChange={(e) => setRecipeType(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                    >
                      <option>Fertilizer</option>
                      <option>Pesticide</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-gray-700">Target Crop</label>
                    <input
                      type="text"
                      value={targetCrop}
                      onChange={(e) => setTargetCrop(e.target.value)}
                      className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                    />
                  </div>
                </div>
                <div className="flex space-x-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowAddRecipeModal(false)}
                    className="flex-1 py-2.5 rounded-xl border font-bold text-gray-600"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-purple-600 text-white font-bold shadow-md"
                  >
                    Save Recipe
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

// src/components/Fields/DailyLogModal.jsx
import React, { useState } from 'react';
import { useFarm } from '../../context/FarmContext';
import { X, Calendar, CloudSun, Activity, Droplets, Bug, Camera, Plus, Trash2, CheckCircle2 } from 'lucide-react';

export const DailyLogModal = ({ field, onClose }) => {
  const { addDailyLog, data } = useFarm();

  const [logDate, setLogDate] = useState(new Date().toISOString().split('T')[0]);
  const [logTime, setLogTime] = useState('08:00 AM');
  const [weather, setWeather] = useState('Sunny');
  const [temperature, setTemperature] = useState(32);
  const [rainfall, setRainfall] = useState(0);

  // Crop status
  const [cropStage, setCropStage] = useState(field?.current_crop_stage || 'Flowering');
  const [growthPercentage, setGrowthPercentage] = useState(field?.current_growth_percentage || 45);
  const [cropHeightCm, setCropHeightCm] = useState(48);
  const [leafColor, setLeafColor] = useState('Dark Green');
  const [plantHealthScore, setPlantHealthScore] = useState(8.5);

  // Multi Activities
  const [activities, setActivities] = useState([
    {
      activity_type: 'Pesticide Spray',
      activity_name: 'Foliar Aphid Control',
      duration_hours: 2,
      workers_employed: 2,
      labor_cost: 400,
      notes: 'Applied targeted spray'
    }
  ]);

  // Resources
  const [waterLiters, setWaterLiters] = useState(150);
  const [fertilizerKg, setFertilizerKg] = useState(0);
  const [pesticideMl, setPesticideMl] = useState(500);
  const [dieselLiters, setDieselLiters] = useState(2);

  // Observations
  const [pestsDetected, setPestsDetected] = useState(['Aphids']);
  const [farmerNotes, setFarmerNotes] = useState('');
  const [nextAction, setNextAction] = useState('Re-check crop health in 3 days');
  const [nextPlannedDate, setNextPlannedDate] = useState('2026-08-23');

  // Photo URLs
  const [photos, setPhotos] = useState([
    { image_url: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=500&auto=format&fit=crop&q=80', caption: 'Field view snapshot' }
  ]);

  const handleCapturePhoto = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotos([
          ...photos,
          { image_url: reader.result, caption: file.name || 'Live Camera Snapshot' }
        ]);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemovePhoto = (idx) => {
    setPhotos(photos.filter((_, i) => i !== idx));
  };

  const handleAddActivity = () => {
    setActivities([
      ...activities,
      {
        activity_type: 'Irrigation',
        activity_name: 'Watering run',
        duration_hours: 1,
        workers_employed: 1,
        labor_cost: 200,
        notes: ''
      }
    ]);
  };

  const handleRemoveActivity = (idx) => {
    setActivities(activities.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    addDailyLog({
      field_id: field.field_id,
      crop_id: field.crop_id,
      log_date: logDate,
      log_time: logTime,
      weather,
      temperature_celsius: Number(temperature),
      rainfall_mm: Number(rainfall),
      crop_stage: cropStage,
      growth_percentage: Number(growthPercentage),
      crop_height_cm: Number(cropHeightCm),
      leaf_color: leafColor,
      plant_health_score: Number(plantHealthScore),
      activities_performed: activities,
      resources_used: {
        water_quantity_liters: Number(waterLiters),
        fertilizer_used_kg: Number(fertilizerKg),
        pesticide_used_ml: Number(pesticideMl),
        diesel_used_liters: Number(dieselLiters)
      },
      observations: {
        pests_detected: pestsDetected,
        diseases_detected: [],
        weeds_detected: [],
        nutrient_deficiency: []
      },
      photos,
      next_action_items: [nextAction],
      next_planned_date: nextPlannedDate,
      farmer_notes: farmerNotes,
      is_completed: true
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs">
      <div className="flex min-h-full items-center justify-center p-4 sm:p-6 text-left">
        <div className="relative w-full max-w-2xl rounded-3xl bg-white shadow-2xl overflow-hidden my-8 border border-gray-100 animate-modal text-xs flex flex-col max-h-[85vh]">
          {/* Modal Header */}
          <div className="bg-gradient-to-r from-emerald-800 to-emerald-700 text-white p-4 flex items-center justify-between shrink-0">
            <div>
              <span className="text-xs text-emerald-200 font-semibold uppercase tracking-wider">Day-to-Day Log Entry</span>
              <h3 className="text-lg font-bold">{field?.field_name}</h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
            {/* Section 1: Basic Info & Weather */}
            <div className="bg-emerald-50/50 p-3.5 rounded-xl border border-emerald-100 space-y-3">
              <h4 className="text-xs font-bold text-emerald-900 uppercase flex items-center gap-1.5">
                <CloudSun className="w-4 h-4 text-emerald-700" /> 1. Basic Info & Weather
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-gray-700">Date</label>
                  <input
                    type="date"
                    value={logDate}
                    onChange={(e) => setLogDate(e.target.value)}
                    className="w-full bg-white text-xs border border-gray-300 rounded-lg p-2 mt-1 focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-gray-700">Weather</label>
                  <select
                    value={weather}
                    onChange={(e) => setWeather(e.target.value)}
                    className="w-full bg-white text-xs border border-gray-300 rounded-lg p-2 mt-1"
                  >
                    <option>Sunny</option>
                    <option>Cloudy</option>
                    <option>Rainy</option>
                    <option>Windy</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-gray-700">Temp (°C)</label>
                  <input
                    type="number"
                    value={temperature}
                    onChange={(e) => setTemperature(e.target.value)}
                    className="w-full bg-white text-xs border border-gray-300 rounded-lg p-2 mt-1"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-gray-700">Rainfall (mm)</label>
                  <input
                    type="number"
                    value={rainfall}
                    onChange={(e) => setRainfall(e.target.value)}
                    className="w-full bg-white text-xs border border-gray-300 rounded-lg p-2 mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Crop Growth & Health Status */}
            <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-200 space-y-3">
              <h4 className="text-xs font-bold text-gray-900 uppercase flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-emerald-600" /> 2. Crop Growth & Plant Health
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="font-bold text-gray-700">Crop Stage</label>
                  <select
                    value={cropStage}
                    onChange={(e) => setCropStage(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-lg p-2 mt-1"
                  >
                    <option>Land Preparation</option>
                    <option>Sowing</option>
                    <option>Germination</option>
                    <option>Vegetative Growth</option>
                    <option>Flowering</option>
                    <option>Fruiting/Reproductive</option>
                    <option>Ripening/Maturation</option>
                    <option>Harvesting</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Growth % ({growthPercentage}%)</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={growthPercentage}
                    onChange={(e) => setGrowthPercentage(e.target.value)}
                    className="w-full mt-2 accent-emerald-600"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Plant Height (cm)</label>
                  <input
                    type="number"
                    value={cropHeightCm}
                    onChange={(e) => setCropHeightCm(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-lg p-2 mt-1"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Leaf Color</label>
                  <select
                    value={leafColor}
                    onChange={(e) => setLeafColor(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-lg p-2 mt-1"
                  >
                    <option>Dark Green</option>
                    <option>Light Green</option>
                    <option>Yellow</option>
                    <option>Brown</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700">Health Score ({plantHealthScore}/10)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="10"
                    value={plantHealthScore}
                    onChange={(e) => setPlantHealthScore(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-lg p-2 mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Activities Performed */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-gray-900 uppercase">3. Field Activities Performed</h4>
                <button
                  type="button"
                  onClick={handleAddActivity}
                  className="text-xs text-emerald-700 font-bold flex items-center gap-1 hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Activity
                </button>
              </div>
              {activities.map((act, idx) => (
                <div key={idx} className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs space-y-2 relative">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div>
                      <label className="font-semibold text-gray-600">Type</label>
                      <select
                        value={act.activity_type}
                        onChange={(e) => {
                          const updated = [...activities];
                          updated[idx].activity_type = e.target.value;
                          setActivities(updated);
                        }}
                        className="w-full bg-white border border-gray-300 rounded-md p-1.5 mt-0.5"
                      >
                        <option>Irrigation</option>
                        <option>Fertilizer Application</option>
                        <option>Pesticide Spray</option>
                        <option>Weeding</option>
                        <option>Harvesting</option>
                        <option>Ploughing</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-semibold text-gray-600">Duration (hrs)</label>
                      <input
                        type="number"
                        value={act.duration_hours}
                        onChange={(e) => {
                          const updated = [...activities];
                          updated[idx].duration_hours = Number(e.target.value);
                          setActivities(updated);
                        }}
                        className="w-full bg-white border border-gray-300 rounded-md p-1.5 mt-0.5"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-gray-600">Workers</label>
                      <input
                        type="number"
                        value={act.workers_employed}
                        onChange={(e) => {
                          const updated = [...activities];
                          updated[idx].workers_employed = Number(e.target.value);
                          setActivities(updated);
                        }}
                        className="w-full bg-white border border-gray-300 rounded-md p-1.5 mt-0.5"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-gray-600">Labor Cost (Rs.)</label>
                      <input
                        type="number"
                        value={act.labor_cost}
                        onChange={(e) => {
                          const updated = [...activities];
                          updated[idx].labor_cost = Number(e.target.value);
                          setActivities(updated);
                        }}
                        className="w-full bg-white border border-gray-300 rounded-md p-1.5 mt-0.5"
                      />
                    </div>
                  </div>
                  {activities.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveActivity(idx)}
                      className="absolute top-2 right-2 text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Section 4: Live Camera & Photo Upload */}
            <div className="space-y-2 bg-purple-50/50 p-3.5 rounded-xl border border-purple-100">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-purple-900 uppercase flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-purple-600" /> Live Field Photo & Camera Snapshots
                </h4>
                <label className="text-xs bg-purple-600 hover:bg-purple-700 text-white font-bold px-3 py-1.5 rounded-xl cursor-pointer flex items-center gap-1.5 shadow-xs transition-all">
                  <Camera className="w-3.5 h-3.5" /> 📸 Snap Field Photo
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleCapturePhoto}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Photo Thumbnails */}
              <div className="flex flex-wrap gap-2 pt-1">
                {photos.map((p, idx) => (
                  <div key={idx} className="relative group">
                    <img
                      src={p.image_url}
                      alt={p.caption}
                      className="w-16 h-16 object-cover rounded-xl border-2 border-purple-300 shadow-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemovePhoto(idx)}
                      className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full p-0.5 shadow-md"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 5: Farmer Notes & Next Action */}
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700">Farmer's Observation & Notes</label>
                <textarea
                  rows={2}
                  value={farmerNotes}
                  onChange={(e) => setFarmerNotes(e.target.value)}
                  placeholder="Log pest count, moisture condition, or general observations..."
                  className="w-full text-xs bg-white border border-gray-300 rounded-xl p-2.5 mt-1 focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-bold text-gray-700">Next Action Item</label>
                  <input
                    type="text"
                    value={nextAction}
                    onChange={(e) => setNextAction(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl p-2 mt-1"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700">Planned Date</label>
                  <input
                    type="date"
                    value={nextPlannedDate}
                    onChange={(e) => setNextPlannedDate(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-xl p-2 mt-1"
                  />
                </div>
              </div>
            </div>

            {/* Submit Actions */}
            <div className="pt-3 border-t border-gray-100 flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md transition-all flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> Save Daily Field Log
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

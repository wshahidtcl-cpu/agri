// src/components/Fields/AddFieldModal.jsx
import React, { useState } from 'react';
import { useFarm } from '../../context/FarmContext';
import { X, MapPin, CheckCircle, Navigation } from 'lucide-react';

export const AddFieldModal = ({ onClose }) => {
  const { data, addField } = useFarm();

  const [fieldName, setFieldName] = useState('West Field Extension');
  const [fieldNumber, setFieldNumber] = useState('F-05');
  const [cropId, setCropId] = useState(data.crops[0]?.crop_id || '');
  const [areaAcres, setAreaAcres] = useState(4);
  const [soilType, setSoilType] = useState('Loam');
  const [cropStage, setCropStage] = useState('Sowing');
  const [latitude, setLatitude] = useState(30.1978);
  const [longitude, setLongitude] = useState(71.4697);
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [notes, setNotes] = useState('Well draining soil with canal access');

  const handleDetectGps = () => {
    if (navigator.geolocation) {
      setIsDetectingGps(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(Number(position.coords.latitude.toFixed(4)));
          setLongitude(Number(position.coords.longitude.toFixed(4)));
          setIsDetectingGps(false);
        },
        (err) => {
          alert('GPS location detection failed. Please type coordinates manually.');
          setIsDetectingGps(false);
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    addField({
      crop_id: cropId,
      field_name: fieldName,
      field_number: fieldNumber,
      area_in_acres: Number(areaAcres),
      area_in_hectares: Number((areaAcres * 0.404686).toFixed(2)),
      soil_type: soilType,
      current_crop_stage: cropStage,
      current_growth_percentage: 15,
      days_since_sowing: 10,
      latitude: Number(latitude),
      longitude: Number(longitude),
      soil_ph: 6.9,
      soil_ec: 1.2,
      organic_matter_percentage: 3.0,
      field_notes: notes
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs">
      <div className="flex min-h-full items-center justify-center p-4 sm:p-6 text-left">
        <div className="relative w-full max-w-md rounded-3xl bg-white shadow-2xl overflow-hidden my-8 border border-gray-100 animate-modal text-xs">
          <div className="bg-gradient-to-r from-emerald-800 to-emerald-700 text-white p-4 flex justify-between items-center">
            <h3 className="font-bold text-base flex items-center gap-2">
              <MapPin className="w-5 h-5 text-emerald-200" /> Create New Field
            </h3>
            <button onClick={onClose} className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20">
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-5 space-y-3 text-xs">
            <div>
              <label className="font-bold text-gray-700">Field Name</label>
              <input
                type="text"
                value={fieldName}
                onChange={(e) => setFieldName(e.target.value)}
                className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-gray-700">Plot / Field #</label>
                <input
                  type="text"
                  value={fieldNumber}
                  onChange={(e) => setFieldNumber(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                  required
                />
              </div>
              <div>
                <label className="font-bold text-gray-700">Area (Acres)</label>
                <input
                  type="number"
                  value={areaAcres}
                  onChange={(e) => setAreaAcres(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-gray-700">Assigned Crop</label>
                <select
                  value={cropId}
                  onChange={(e) => setCropId(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                >
                  {data.crops.map((c) => (
                    <option key={c.crop_id} value={c.crop_id}>
                      {c.name} ({c.season})
                    </option>
                  ))}
                  {(!data.crops || data.crops.length === 0) && (
                    <option value="">No Active Crop</option>
                  )}
                </select>
              </div>
              <div>
                <label className="font-bold text-gray-700">Soil Type</label>
                <select
                  value={soilType}
                  onChange={(e) => setSoilType(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-xl p-2.5 mt-1"
                >
                  <option>Loam</option>
                  <option>Clay</option>
                  <option>Sandy</option>
                  <option>Silty</option>
                </select>
              </div>
            </div>

            {/* GPS Coordinates & Live Weather Section */}
            <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-200 space-y-2">
              <div className="flex justify-between items-center">
                <label className="font-bold text-blue-950 flex items-center gap-1">
                  <Navigation className="w-3.5 h-3.5 text-blue-600" /> Field GPS Coordinates (For Live Weather)
                </label>
                <button
                  type="button"
                  onClick={handleDetectGps}
                  className="text-[10px] bg-blue-600 hover:bg-blue-700 text-white font-bold px-2 py-0.5 rounded-lg flex items-center gap-1"
                >
                  {isDetectingGps ? 'Detecting...' : '📍 Detect GPS'}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-gray-600">Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-lg p-1.5 mt-0.5 font-bold"
                  />
                </div>
                <div>
                  <label className="font-semibold text-gray-600">Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-lg p-1.5 mt-0.5 font-bold"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="font-bold text-gray-700">Notes</label>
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
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 font-bold text-gray-600 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md transition-all flex items-center justify-center gap-1.5"
              >
                <CheckCircle className="w-4 h-4" /> Save Field
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

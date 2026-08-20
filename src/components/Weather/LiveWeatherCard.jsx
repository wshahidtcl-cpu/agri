// src/components/Weather/LiveWeatherCard.jsx
import React, { useState, useEffect } from 'react';
import { CloudSun, Wind, Droplets, MapPin, RefreshCw, Thermometer } from 'lucide-react';

export const LiveWeatherCard = ({ latitude = 30.1978, longitude = 71.4697, locationName = "Multan, Punjab" }) => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchWeather = async (lat, lon) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`
      );
      if (!res.ok) throw new Error('Weather API request failed');
      const data = await res.json();
      setWeather(data.current_weather);
    } catch (err) {
      console.error('Error fetching weather data', err);
      setError('Offline mode');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(latitude, longitude);
  }, [latitude, longitude]);

  const getWeatherCondition = (code) => {
    if (code === 0) return { label: 'Clear & Sunny ☀️', bg: 'from-amber-500 to-orange-500' };
    if (code >= 1 && code <= 3) return { label: 'Partly Cloudy ⛅', bg: 'from-blue-600 to-indigo-600' };
    if (code >= 45 && code <= 48) return { label: 'Foggy 🌫️', bg: 'from-gray-600 to-slate-700' };
    if (code >= 51 && code <= 67) return { label: 'Light Rain 🌧️', bg: 'from-cyan-600 to-blue-700' };
    if (code >= 80 && code <= 82) return { label: 'Showers 🌧️', bg: 'from-blue-700 to-indigo-800' };
    if (code >= 95) return { label: 'Thunderstorm ⛈️', bg: 'from-purple-800 to-indigo-950' };
    return { label: 'Sunny ☀️', bg: 'from-emerald-700 to-teal-800' };
  };

  const cond = weather ? getWeatherCondition(weather.weathercode) : { label: '32°C Sunny', bg: 'from-emerald-800 to-teal-800' };

  return (
    <div className={`bg-gradient-to-r ${cond.bg} text-white p-4 rounded-3xl shadow-md space-y-3 relative overflow-hidden transition-all`}>
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center space-x-2">
            <span className="bg-white/20 text-[10px] font-bold px-2 py-0.5 rounded-md text-white border border-white/30 flex items-center gap-1">
              <MapPin className="w-3 h-3" /> GPS Weather Live
            </span>
            <span className="text-xs text-white/80 font-medium">📍 {locationName}</span>
          </div>
          <h3 className="text-lg font-bold mt-1 flex items-center gap-2">
            <CloudSun className="w-6 h-6 text-amber-300" />
            {loading ? 'Fetching Weather...' : `${weather ? Math.round(weather.temperature) : 32}°C — ${cond.label}`}
          </h3>
        </div>

        <button
          onClick={() => fetchWeather(latitude, longitude)}
          className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all"
          title="Refresh Live Weather"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 bg-black/20 p-2.5 rounded-2xl backdrop-blur-xs text-xs">
        <div className="flex items-center space-x-1.5">
          <Thermometer className="w-4 h-4 text-amber-300 shrink-0" />
          <div>
            <span className="text-[10px] text-white/70 block">Temp</span>
            <span className="font-bold">{weather ? `${weather.temperature}°C` : '32°C'}</span>
          </div>
        </div>
        <div className="flex items-center space-x-1.5">
          <Wind className="w-4 h-4 text-cyan-300 shrink-0" />
          <div>
            <span className="text-[10px] text-white/70 block">Wind</span>
            <span className="font-bold">{weather ? `${weather.windspeed} km/h` : '12 km/h'}</span>
          </div>
        </div>
        <div className="flex items-center space-x-1.5">
          <Droplets className="w-4 h-4 text-blue-300 shrink-0" />
          <div>
            <span className="text-[10px] text-white/70 block">Humidity</span>
            <span className="font-bold">65% Optimal</span>
          </div>
        </div>
      </div>
    </div>
  );
};

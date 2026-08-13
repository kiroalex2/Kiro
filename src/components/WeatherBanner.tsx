import React, { useEffect, useState } from 'react';
import { WeatherState } from '../types';

interface WeatherBannerProps {
  weather: WeatherState | null;
}

export const WeatherBanner: React.FC<WeatherBannerProps> = ({ weather }) => {
  const [visible, setVisible] = useState(false);
  const [displayedWeather, setDisplayedWeather] = useState<WeatherState | null>(null);

  useEffect(() => {
    if (!weather) return;

    // Show banner when weather type changes
    setDisplayedWeather(weather);
    setVisible(true);

    const timer = setTimeout(() => {
      setVisible(false);
    }, 3200);

    return () => clearTimeout(timer);
  }, [weather?.currentWeather]);

  if (!visible || !displayedWeather) return null;

  const cfg = displayedWeather.currentConfig;

  return (
    <div
      id="weather-banner"
      className="fixed top-24 left-1/2 -translate-x-1/2 pointer-events-none z-30 transition-all duration-700 animate-in fade-in zoom-in-95"
    >
      <div className="glass-panel px-5 py-2.5 rounded-2xl shadow-2xl shadow-black/60 border border-amber-500/40 bg-gradient-to-r from-slate-950/90 via-amber-950/80 to-slate-950/90 backdrop-blur-md flex items-center gap-3">
        <span className="text-2xl drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]">
          {cfg.icon}
        </span>
        <div className="flex flex-col">
          <span className="text-xs uppercase tracking-widest font-black text-amber-300">
            {cfg.name}
          </span>
          <span className="text-[11px] font-medium text-amber-100/80 tracking-wide">
            {cfg.subTitle}
          </span>
        </div>
      </div>
    </div>
  );
};

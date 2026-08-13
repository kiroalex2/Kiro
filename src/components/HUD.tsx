import React from 'react';
import { Camera, Eye, Feather, Flame, Heart, Pause, Shield, Sparkles, Volume2, VolumeX, Zap } from 'lucide-react';
import { ActiveDailyBonus, CameraMode, GameStats, PowerUpState, QualityLevel, WeatherState } from '../types';
import { DISTRICTS } from '../game/CityGenerator';

interface HUDProps {
  stats: GameStats;
  powerUps: PowerUpState;
  quality: QualityLevel;
  cameraMode: CameraMode;
  isMuted: boolean;
  touchControlsVisible: boolean;
  activeDailyBonus?: ActiveDailyBonus | null;
  weatherState?: WeatherState | null;
  onPause: () => void;
  onToggleSound: () => void;
  onCycleQuality: () => void;
  onCycleCamera: () => void;
  onToggleTouchControls: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  stats,
  powerUps,
  quality,
  cameraMode,
  isMuted,
  touchControlsVisible,
  activeDailyBonus,
  weatherState,
  onPause,
  onToggleSound,
  onCycleQuality,
  onCycleCamera,
  onToggleTouchControls,
}) => {
  const currentDistrict = DISTRICTS[stats.currentDistrictIndex] || DISTRICTS[0];

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-3 sm:p-6 select-none font-sans text-white z-20">
      {/* TOP BAR - Compact, high contrast, mobile-friendly */}
      <div className="w-full flex flex-col gap-2 pointer-events-auto">
        <div className="w-full flex items-center justify-between gap-2">
          {/* Left: Scarabs & Health Chips */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* Scarabs */}
            <div className="glass-panel px-3 sm:px-4 py-1.5 rounded-xl flex items-center gap-2 shadow-lg shadow-black/40 border-amber-500/30">
              <div className="w-3.5 h-3.5 bg-yellow-400 rounded-full shadow-[0_0_10px_#facc15]" />
              <span className="text-base sm:text-xl font-black tracking-tight text-amber-200">
                {stats.scarabs.toLocaleString()}
              </span>
            </div>

            {/* Health Hearts */}
            <div className="glass-panel px-3 sm:px-4 py-1.5 rounded-xl flex items-center gap-1.5 shadow-lg shadow-black/40 border-rose-500/30">
              <span className="text-rose-500 text-sm sm:text-base drop-shadow-[0_0_6px_rgba(244,63,94,0.7)] animate-pulse">❤</span>
              <span className="text-base sm:text-xl font-black tracking-tight text-white">
                {stats.health}
              </span>
            </div>
          </div>

          {/* Center: Live Score Display */}
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-1.5">
              <span className="text-xl sm:text-3xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-orange-200 to-amber-300 drop-shadow-sm">
                {Math.floor(stats.score).toLocaleString()}
              </span>
              {stats.combo > 1 && (
                <span className="px-2 py-0.5 rounded-lg bg-orange-500/30 border border-orange-400/60 text-orange-300 text-xs sm:text-sm font-black animate-pulse shadow-[0_0_10px_rgba(249,115,22,0.4)]">
                  {stats.combo}x
                </span>
              )}
            </div>
          </div>

          {/* Right: Quick Action Controls */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Toggle On-screen touch buttons */}
            <button
              onClick={onToggleTouchControls}
              title={touchControlsVisible ? 'Touch Buttons: ON' : 'Swipe Mode: ON'}
              className={`glass-panel-interactive px-2.5 h-9 sm:h-10 rounded-xl flex items-center gap-1 text-[11px] font-bold cursor-pointer transition-colors ${
                touchControlsVisible ? 'border-orange-500/50 text-orange-300 bg-orange-500/10' : 'text-slate-400'
              }`}
            >
              <span>{touchControlsVisible ? 'PAD' : 'SWIPE'}</span>
            </button>

            {/* Quality Cycle */}
            <button
              onClick={onCycleQuality}
              title={`Graphics: ${quality.toUpperCase()}`}
              className="glass-panel-interactive px-2 sm:px-2.5 h-9 sm:h-10 rounded-xl flex items-center justify-center text-[10px] sm:text-xs font-bold text-slate-200 cursor-pointer hidden xs:flex"
            >
              {quality === 'low' ? 'LOW' : quality === 'medium' ? 'MED' : 'ULTRA'}
            </button>

            {/* Camera Mode */}
            <button
              onClick={onCycleCamera}
              title={`Camera: ${cameraMode}`}
              className="glass-panel-interactive w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-slate-200 cursor-pointer hidden sm:flex"
            >
              <Camera className="w-4 h-4" />
            </button>

            {/* Sound Mute */}
            <button
              onClick={onToggleSound}
              title={isMuted ? 'Unmute' : 'Mute'}
              className="glass-panel-interactive w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-slate-200 cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-orange-400" />}
            </button>

            {/* Pause Button */}
            <button
              onClick={onPause}
              title="Pause Game (Esc)"
              className="glass-panel-interactive w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center bg-orange-600/30 hover:bg-orange-500/40 border-orange-500/40 text-white cursor-pointer shadow-lg shadow-orange-950/40"
            >
              <Pause className="w-4 h-4 fill-current" />
            </button>
          </div>
        </div>

        {/* District & Weather Progress Bar - Sleek and Centered */}
        <div className="w-full max-w-md mx-auto flex items-center justify-between gap-2.5 px-2 py-0.5">
          <span className="text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-300 font-semibold truncate max-w-[120px] sm:max-w-[160px]">
            {currentDistrict.name.split(' ')[0]}
          </span>

          <div className="flex-1 h-1.5 sm:h-2 bg-slate-900/80 rounded-full overflow-hidden border border-white/10 p-0.5">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full shadow-[0_0_12px_rgba(249,115,22,0.6)] transition-all duration-300"
              style={{
                width: `${
                  stats.currentDistrictIndex < DISTRICTS.length - 1
                    ? Math.min(
                        100,
                        Math.max(
                          5,
                          ((stats.distance - currentDistrict.distanceThreshold) /
                            (DISTRICTS[stats.currentDistrictIndex + 1].distanceThreshold - currentDistrict.distanceThreshold)) *
                            100
                        )
                      )
                    : 100
                }%`,
              }}
            />
          </div>

          {/* Dynamic Weather Tag */}
          {weatherState && (
            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-slate-900/80 border border-amber-500/20 text-[10px] text-amber-200 font-medium">
              <span>{weatherState.currentConfig.icon}</span>
              <span className="hidden sm:inline text-[9px] text-amber-300/90 truncate max-w-[70px]">
                {weatherState.currentConfig.name.split(' ')[0]}
              </span>
            </div>
          )}

          <span className="text-[10px] tracking-wide text-slate-400 font-mono shrink-0">
            {stats.distance}m
          </span>
        </div>

        {/* ACTIVE POWER-UP NOTIFIERS - Pinned to the top of screen */}
        {(activeDailyBonus || powerUps.invincibleTime > 0 || powerUps.magnetTime > 0 || powerUps.doubleJumpTime > 0 || powerUps.speedBoostTime > 0) && (
          <div className="w-full max-w-lg mx-auto flex flex-wrap items-center justify-center gap-1.5 pt-0.5 pointer-events-auto">
            {activeDailyBonus && (
              <div className="glass-panel rounded-lg px-2.5 py-1 shadow-md flex items-center gap-1.5 border-amber-500/40 bg-amber-950/80 text-xs backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="font-bold text-amber-300">Day {activeDailyBonus.day} Blessing:</span>
                {activeDailyBonus.scoreMultiplier > 1.0 && (
                  <span className="px-1.5 py-0.2 rounded bg-orange-500/30 text-orange-300 font-black text-[10px]">
                    {activeDailyBonus.scoreMultiplier}x Score
                  </span>
                )}
                {activeDailyBonus.scarabsBonus > 0 && (
                  <span className="text-[10px] font-black text-yellow-300">
                    +{activeDailyBonus.scarabsBonus}🪲
                  </span>
                )}
              </div>
            )}

            {powerUps.doubleJumpTime > 0 && (
              <div className="glass-panel rounded-lg px-2.5 py-1 shadow-md flex items-center gap-2 border-pink-500/40 bg-pink-950/80 text-xs backdrop-blur-md min-w-[130px] sm:min-w-[145px]">
                <Feather className="w-3.5 h-3.5 text-pink-300 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center text-[10px] font-bold text-pink-200 leading-tight">
                    <span className="truncate">Air Leap</span>
                    <span className="font-mono text-[10px] text-pink-300">{powerUps.doubleJumpTime.toFixed(1)}s</span>
                  </div>
                  <div className="w-full bg-slate-950/80 rounded-full h-1 overflow-hidden mt-0.5">
                    <div
                      className="bg-gradient-to-r from-pink-400 to-rose-400 h-full rounded-full transition-all"
                      style={{ width: `${Math.min(100, (powerUps.doubleJumpTime / 10.0) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {powerUps.invincibleTime > 0 && (
              <div className="glass-panel rounded-lg px-2.5 py-1 shadow-md flex items-center gap-2 border-amber-500/40 bg-amber-950/80 text-xs backdrop-blur-md min-w-[130px] sm:min-w-[145px]">
                <Shield className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center text-[10px] font-bold text-amber-200 leading-tight">
                    <span className="truncate">Ankh Shield</span>
                    <span className="font-mono text-[10px] text-amber-300">{powerUps.invincibleTime.toFixed(1)}s</span>
                  </div>
                  <div className="w-full bg-slate-950/80 rounded-full h-1 overflow-hidden mt-0.5">
                    <div
                      className="bg-gradient-to-r from-amber-400 to-orange-500 h-full rounded-full transition-all"
                      style={{ width: `${Math.min(100, (powerUps.invincibleTime / 7.0) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {powerUps.magnetTime > 0 && (
              <div className="glass-panel rounded-lg px-2.5 py-1 shadow-md flex items-center gap-2 border-cyan-500/40 bg-cyan-950/80 text-xs backdrop-blur-md min-w-[130px] sm:min-w-[145px]">
                <Eye className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center text-[10px] font-bold text-cyan-200 leading-tight">
                    <span className="truncate">Eye Magnet</span>
                    <span className="font-mono text-[10px] text-cyan-300">{powerUps.magnetTime.toFixed(1)}s</span>
                  </div>
                  <div className="w-full bg-slate-950/80 rounded-full h-1 overflow-hidden mt-0.5">
                    <div
                      className="bg-gradient-to-r from-cyan-400 to-teal-400 h-full rounded-full transition-all"
                      style={{ width: `${Math.min(100, (powerUps.magnetTime / 9.0) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {powerUps.speedBoostTime > 0 && (
              <div className="glass-panel rounded-lg px-2.5 py-1 shadow-md flex items-center gap-2 border-emerald-500/40 bg-emerald-950/80 text-xs backdrop-blur-md min-w-[130px] sm:min-w-[145px]">
                <Zap className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center text-[10px] font-bold text-emerald-200 leading-tight">
                    <span className="truncate">Speed Boost</span>
                    <span className="font-mono text-[10px] text-emerald-300">{powerUps.speedBoostTime.toFixed(1)}s</span>
                  </div>
                  <div className="w-full bg-slate-950/80 rounded-full h-1 overflow-hidden mt-0.5">
                    <div
                      className="bg-gradient-to-r from-emerald-400 to-teal-400 h-full rounded-full transition-all"
                      style={{ width: `${Math.min(100, (powerUps.speedBoostTime / 8.0) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom spacer - keeps play area clear for controls */}
      <div className="h-4" />
    </div>
  );
};



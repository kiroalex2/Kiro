import React from 'react';
import { Camera, HelpCircle, Play, RotateCcw, Smartphone, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { CameraMode, DailyMission, QualityLevel } from '../types';
import { DailyMissionsCard } from './DailyMissionsCard';

interface PauseMenuProps {
  onResume: () => void;
  onRestart: () => void;
  onOpenTutorial: () => void;
  isMuted: boolean;
  onToggleSound: () => void;
  quality: QualityLevel;
  onSetQuality: (q: QualityLevel) => void;
  cameraMode: CameraMode;
  onSetCamera: (c: CameraMode) => void;
  touchControlsVisible: boolean;
  onToggleTouchControls: () => void;
  missions: DailyMission[];
  onRerollMissions?: () => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({
  onResume,
  onRestart,
  onOpenTutorial,
  isMuted,
  onToggleSound,
  quality,
  onSetQuality,
  cameraMode,
  onSetCamera,
  touchControlsVisible,
  onToggleTouchControls,
  missions,
  onRerollMissions,
}) => {
  return (
    <div className="absolute inset-0 z-40 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 select-none text-white overflow-y-auto">
      <div className="glass-panel rounded-3xl p-5 sm:p-7 max-w-lg w-full shadow-2xl shadow-black/80 flex flex-col gap-4 border-white/15 my-auto max-h-[96vh] overflow-y-auto">
        {/* Title */}
        <div className="text-center">
          <span className="text-[11px] uppercase tracking-[0.2em] text-orange-400 font-bold block mb-0.5">
            Game Paused
          </span>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white drop-shadow-md">
            Cairo Rooftop Runner
          </h2>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-col gap-2">
          <button
            onClick={onResume}
            className="w-full py-3 sm:py-3.5 px-6 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-400 hover:from-orange-400 hover:to-yellow-300 text-slate-950 font-black text-base sm:text-lg shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2.5 transition-all transform hover:scale-[1.01] active:scale-95 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-slate-950" />
            <span>Resume Run</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={onRestart}
              className="py-2.5 px-4 rounded-xl glass-panel-interactive text-slate-200 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all transform hover:scale-[1.01] active:scale-95 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restart</span>
            </button>

            <button
              onClick={onOpenTutorial}
              className="py-2.5 px-4 rounded-xl glass-panel-interactive text-slate-300 font-medium text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-orange-400" />
              <span>How to Play</span>
            </button>
          </div>
        </div>

        {/* DAILY MISSIONS SECTION */}
        <DailyMissionsCard missions={missions} onReroll={onRerollMissions} />

        {/* In-Game Settings Options */}
        <div className="bg-slate-950/60 rounded-2xl p-3 sm:p-3.5 border border-white/10 flex flex-col gap-2.5">
          {/* Sound Toggle */}
          <div className="flex items-center justify-between">
            <span className="text-xs sm:text-sm font-semibold text-slate-300">Sound & Music</span>
            <button
              onClick={onToggleSound}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl glass-panel-interactive text-xs font-bold text-slate-200 cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-orange-400" />}
              <span>{isMuted ? 'Muted' : 'Audio On'}</span>
            </button>
          </div>

          {/* Touch Controls Toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-300">
              <Smartphone className="w-3.5 h-3.5 text-orange-400" />
              <span>Touch Controls</span>
            </div>
            <button
              onClick={onToggleTouchControls}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                touchControlsVisible
                  ? 'bg-orange-500 text-slate-950 shadow-md font-black'
                  : 'glass-panel text-slate-400 hover:text-white'
              }`}
            >
              {touchControlsVisible ? 'On-Screen Buttons' : 'Swipe Only'}
            </button>
          </div>

          {/* Graphics Quality */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-orange-400" />
              <span>Graphics</span>
            </div>
            <div className="flex rounded-xl bg-slate-900 p-0.5 border border-white/10">
              {(['low', 'medium', 'ultra'] as QualityLevel[]).map((q) => (
                <button
                  key={q}
                  onClick={() => onSetQuality(q)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg capitalize transition-all cursor-pointer ${
                    quality === q
                      ? 'bg-orange-500 text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {q === 'low' ? 'Mobile' : q}
                </button>
              ))}
            </div>
          </div>

          {/* Camera Perspective */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-300">
              <Camera className="w-3.5 h-3.5 text-orange-400" />
              <span>Camera</span>
            </div>
            <div className="flex rounded-xl bg-slate-900 p-0.5 border border-white/10">
              {(['chase', 'close', 'cinematic'] as CameraMode[]).map((c) => (
                <button
                  key={c}
                  onClick={() => onSetCamera(c)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg capitalize transition-all cursor-pointer ${
                    cameraMode === c
                      ? 'bg-orange-500 text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};




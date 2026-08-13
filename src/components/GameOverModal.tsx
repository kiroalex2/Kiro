import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Award, Flame, Play, RotateCcw, Trophy, Zap } from 'lucide-react';
import { DailyMission, GameStats } from '../types';
import { DISTRICTS } from '../game/CityGenerator';
import { DailyMissionsCard } from './DailyMissionsCard';

interface GameOverModalProps {
  stats: GameStats;
  missions?: DailyMission[];
  onRestart: () => void;
  onHome: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({ stats, missions, onRestart, onHome }) => {
  const isNewHighScore = stats.score > 0 && stats.score >= stats.highScore;
  const district = DISTRICTS[stats.currentDistrictIndex] || DISTRICTS[0];

  useEffect(() => {
    if (isNewHighScore && stats.score > 500) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f97316', '#fbbf24', '#06b6d4', '#f43f5e'],
      });
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        onRestart();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isNewHighScore, stats.score, onRestart]);

  return (
    <div className="absolute inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 select-none animate-in fade-in duration-300 text-white overflow-y-auto">
      <div className="glass-panel rounded-3xl p-5 sm:p-7 max-w-md w-full shadow-2xl shadow-black/90 flex flex-col gap-4 border-white/15 my-auto max-h-[96vh] overflow-y-auto">
        {/* Header */}
        <div className="text-center">
          {isNewHighScore ? (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-orange-500 text-slate-950 font-black text-xs uppercase tracking-wider mb-2 shadow-lg shadow-orange-500/40 animate-bounce">
              <Trophy className="w-4 h-4 fill-slate-950" />
              <span>New Record!</span>
            </div>
          ) : (
            <span className="text-[11px] uppercase tracking-[0.2em] text-orange-400 font-bold block mb-1">
              Run Complete
            </span>
          )}
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white drop-shadow-md">
            Rooftop Run Ended
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Fell at {district.name}
          </p>
        </div>

        {/* Big Score Card */}
        <div className="bg-slate-950/60 rounded-2xl p-3.5 border border-white/10 flex flex-col items-center shadow-inner">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Final Score</span>
          <span className="text-3xl sm:text-4xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-orange-200 to-amber-400 drop-shadow-md">
            {Math.floor(stats.score).toLocaleString()}
          </span>

          <div className="mt-1.5 flex items-center gap-2 text-xs font-semibold text-slate-400">
            <Trophy className="w-3.5 h-3.5 text-orange-400" />
            <span>High Score: {Math.floor(stats.highScore).toLocaleString()}</span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-slate-950/50 rounded-xl p-2.5 border border-white/10 flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-orange-500/20 text-orange-400">
              <Award className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Distance</span>
              <span className="text-sm font-bold text-slate-100">{stats.distance} m</span>
            </div>
          </div>

          <div className="bg-slate-950/50 rounded-xl p-2.5 border border-white/10 flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-yellow-500/20 text-yellow-400 flex items-center justify-center font-bold text-sm">
              ✦
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Scarabs</span>
              <span className="text-sm font-bold text-slate-100">{stats.scarabs}</span>
            </div>
          </div>

          <div className="bg-slate-950/50 rounded-xl p-2.5 border border-white/10 flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400">
              <Flame className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Max Combo</span>
              <span className="text-sm font-bold text-slate-100">{stats.maxCombo}x</span>
            </div>
          </div>

          <div className="bg-slate-950/50 rounded-xl p-2.5 border border-white/10 flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400">
              <Zap className="w-3.5 h-3.5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Relics Taken</span>
              <span className="text-sm font-bold text-slate-100">{stats.powerUpsCollected}</span>
            </div>
          </div>
        </div>

        {/* Missions Progress */}
        {missions && missions.length > 0 && (
          <DailyMissionsCard missions={missions} compact />
        )}

        {/* Buttons */}
        <div className="flex flex-col gap-2 pt-1">
          <button
            onClick={onRestart}
            className="w-full py-3 px-6 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-400 hover:from-orange-400 hover:to-yellow-300 text-slate-950 font-black text-base sm:text-lg shadow-xl shadow-orange-500/30 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.01] active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 fill-slate-950" />
            <span>Play Again (Space)</span>
          </button>

          <button
            onClick={onHome}
            className="w-full py-2 px-6 rounded-2xl glass-panel-interactive text-slate-300 font-medium text-xs sm:text-sm transition-colors cursor-pointer"
          >
            Title Screen
          </button>
        </div>
      </div>
    </div>
  );
};



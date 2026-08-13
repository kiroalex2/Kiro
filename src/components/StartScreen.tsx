import React from 'react';
import { Gift, HelpCircle, Play, Trophy, Volume2, VolumeX } from 'lucide-react';
import { DailyLoginRewardsData, DailyStreakData, QualityLevel } from '../types';
import { DailyStreakBadge } from './DailyStreakBadge';

interface StartScreenProps {
  highScore: number;
  streakData: DailyStreakData;
  rewardsData: DailyLoginRewardsData;
  onStart: () => void;
  onOpenTutorial: () => void;
  onOpenRewards: () => void;
  isMuted: boolean;
  onToggleSound: () => void;
  quality: QualityLevel;
  onSetQuality: (q: QualityLevel) => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  highScore,
  streakData,
  rewardsData,
  onStart,
  onOpenTutorial,
  onOpenRewards,
  isMuted,
  onToggleSound,
  quality,
  onSetQuality,
}) => {
  const isClaimedToday = rewardsData.claimedToday;

  return (
    <div
      className="absolute inset-0 z-40 flex flex-col justify-between p-4 sm:p-8 select-none text-white overflow-y-auto"
      style={{
        background: 'linear-gradient(to bottom, rgba(30, 27, 75, 0.95) 0%, rgba(219, 39, 119, 0.6) 45%, rgba(249, 115, 22, 0.85) 100%)',
      }}
    >
      {/* Decorative Cairo Twilight Skyline Silhouettes */}
      <div className="absolute inset-0 pointer-events-none opacity-20 overflow-hidden">
        <div className="absolute bottom-16 left-[10%] w-10 h-72 bg-slate-950 rounded-t-md" />
        <div className="absolute bottom-16 left-[40%] w-12 h-80 bg-slate-950 rounded-t-md" />
        <div className="absolute bottom-16 right-[15%] w-10 h-96 bg-slate-950 rounded-t-md" />
        <div className="absolute bottom-0 inset-x-0 h-28 bg-slate-950/90 border-t-4 border-slate-800" />
      </div>

      {/* Top Bar with Audio & Quality Controls & Rewards Button */}
      <div className="flex justify-between items-center w-full max-w-4xl mx-auto z-10 shrink-0 gap-2">
        <div className="flex items-center gap-2">
          <div className="glass-panel px-3.5 py-1.5 rounded-full flex items-center gap-2 text-xs font-semibold text-slate-200">
            <div className="w-2.5 h-2.5 bg-orange-400 rounded-full shadow-[0_0_8px_#f97316]" />
            <span className="tracking-wide">Cairo Dusk Edition</span>
          </div>

          {/* Daily Rewards shortcut pill */}
          <button
            onClick={onOpenRewards}
            className={`glass-panel-interactive px-3 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer ${
              !isClaimedToday
                ? 'border-amber-400/80 bg-amber-500/20 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.4)] animate-pulse'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Gift className="w-3.5 h-3.5 text-amber-400" />
            <span>{!isClaimedToday ? '🎁 Claim Daily Reward' : 'Daily Rewards'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {/* Quality Mode Toggle */}
          <div className="glass-panel flex rounded-full p-1">
            {(['low', 'medium', 'ultra'] as QualityLevel[]).map((q) => (
              <button
                key={q}
                onClick={() => onSetQuality(q)}
                className={`px-3 py-1 text-xs font-bold rounded-full capitalize transition-all cursor-pointer ${
                  quality === q
                    ? 'bg-orange-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {q === 'low' ? 'Mobile' : q}
              </button>
            ))}
          </div>

          <button
            onClick={onToggleSound}
            title={isMuted ? 'Unmute' : 'Mute'}
            className="glass-panel-interactive w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-slate-200 cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-orange-400" />}
          </button>
        </div>
      </div>

      {/* Center Title & Action Area */}
      <div className="flex flex-col items-center text-center max-w-lg mx-auto z-10 my-auto py-3 sm:py-5 w-full">
        {/* Glowing Egyptian Ankh Seal */}
        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl glass-panel p-1 border-2 border-white/20 shadow-[0_0_35px_rgba(249,115,22,0.45)] flex items-center justify-center mb-2 animate-float">
          <div className="w-full h-full bg-slate-950/80 rounded-[14px] flex items-center justify-center text-2xl sm:text-3xl text-amber-300">
            𓋹
          </div>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-orange-200 to-amber-300 drop-shadow-[0_4px_25px_rgba(0,0,0,0.8)]">
          Cairo Rooftop Runner
        </h1>
        <p className="text-xs sm:text-sm text-slate-200/90 font-medium max-w-md mt-1 drop-shadow">
          Sprint across glowing dusk rooftops, slide under clotheslines, and collect sacred scarabs.
        </p>

        {/* High Score Glass Pill */}
        {highScore > 0 && (
          <div className="mt-2.5 inline-flex items-center gap-2 glass-panel px-4 py-1.5 rounded-full text-slate-100 text-xs font-bold shadow-lg">
            <Trophy className="w-3.5 h-3.5 text-yellow-400" />
            <span className="tracking-tight">Best Record: {highScore.toLocaleString()} pts</span>
          </div>
        )}

        {/* DAILY STREAK & LOGIN REWARD CARD */}
        <div className="w-full mt-3">
          <DailyStreakBadge
            streakData={streakData}
            rewardsData={rewardsData}
            onOpenRewards={onOpenRewards}
          />
        </div>

        {/* Play & Tutorial Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full mt-3">
          <button
            onClick={onStart}
            className="w-full sm:flex-1 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-400 hover:from-orange-400 hover:to-yellow-300 text-slate-950 font-black text-base sm:text-lg shadow-[0_10px_35px_rgba(249,115,22,0.45)] flex items-center justify-center gap-2.5 transition-all transform hover:scale-[1.02] active:scale-95 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-slate-950" />
            <span>START RUN (Space)</span>
          </button>

          <button
            onClick={onOpenTutorial}
            className="w-full sm:w-auto py-3.5 px-5 rounded-2xl glass-panel-interactive text-slate-200 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-orange-400" />
            <span>How to Play</span>
          </button>
        </div>
      </div>

      {/* Footer Controls Guide */}
      <div className="flex justify-center items-center text-[11px] sm:text-xs text-slate-300/80 font-medium z-10 shrink-0 text-center">
        <span>Controls: A/D or Arrows to Steer • W/Space to Jump • S/Down to Slide • Touch Swipes on Mobile</span>
      </div>
    </div>
  );
};


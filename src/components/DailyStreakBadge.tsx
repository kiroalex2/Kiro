import React from 'react';
import { Award, Check, ChevronRight, Flame, Gift, Sparkles, Zap } from 'lucide-react';
import { DailyLoginRewardsData, DailyStreakData } from '../types';
import { REWARD_TIERS } from '../utils/dailyRewardsManager';

interface DailyStreakBadgeProps {
  streakData: DailyStreakData;
  rewardsData?: DailyLoginRewardsData;
  onOpenRewards?: () => void;
}

export const DailyStreakBadge: React.FC<DailyStreakBadgeProps> = ({
  streakData,
  rewardsData,
  onOpenRewards,
}) => {
  const currentStreak = Math.max(1, streakData.currentStreak || 1);
  const maxStreak = Math.max(currentStreak, streakData.maxStreak || 1);
  const isRecordedToday = streakData.todayRecorded;

  // 7-day visual week cycle representation (1..7, cycle modulo)
  const currentDayInCycle = ((currentStreak - 1) % 7) + 1;
  const currentRewardTier = REWARD_TIERS[currentDayInCycle - 1] || REWARD_TIERS[0];
  const isClaimedToday = rewardsData?.claimedToday;

  return (
    <div className="w-full max-w-md rounded-2xl glass-panel p-3.5 sm:p-4 border border-orange-500/30 bg-slate-950/70 shadow-[0_4px_25px_rgba(249,115,22,0.2)] flex flex-col gap-2.5 my-2">
      {/* Top row: Streak Count & Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 via-orange-500 to-red-500 p-0.5 shadow-[0_0_15px_rgba(249,115,22,0.5)] flex items-center justify-center animate-pulse">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Flame className="w-5 h-5 text-orange-400 fill-orange-500" />
              </div>
            </div>
            {currentStreak > 1 && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
              </span>
            )}
          </div>

          <div className="text-left">
            <div className="flex items-center gap-1.5">
              <h3 className="text-base sm:text-lg font-black tracking-tight text-white flex items-center gap-1">
                <span>{currentStreak} Day {currentStreak === 1 ? 'Streak' : 'Streak'}</span>
                <span className="text-orange-400 text-sm">🔥</span>
              </h3>
              {isRecordedToday ? (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-extrabold">
                  Active Today ✓
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-extrabold">
                  Play to Log Today
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-300 font-medium">
              {isRecordedToday
                ? `Streak secured! Play tomorrow for Day ${currentStreak + 1}.`
                : `Start your run today to maintain your consecutive streak!`}
            </p>
          </div>
        </div>

        {/* Max Streak pill */}
        <div className="text-right hidden xs:block">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Best Record</span>
          <span className="text-xs sm:text-sm font-black text-amber-300 flex items-center justify-end gap-1">
            <Award className="w-3.5 h-3.5 text-amber-400" />
            {maxStreak} {maxStreak === 1 ? 'Day' : 'Days'}
          </span>
        </div>
      </div>

      {/* 7-Day Visual Progression Tracker */}
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5 pt-0.5">
        {REWARD_TIERS.map((tier) => {
          const isPast = isClaimedToday
            ? tier.day <= currentDayInCycle
            : tier.day < currentDayInCycle;
          const isCurrent = tier.day === currentDayInCycle;

          return (
            <button
              key={tier.day}
              type="button"
              onClick={onOpenRewards}
              className={`rounded-xl py-1.5 px-1 flex flex-col items-center justify-center transition-all cursor-pointer ${
                isCurrent
                  ? isClaimedToday
                    ? 'bg-gradient-to-b from-emerald-500/30 to-slate-900/60 border-2 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.3)] scale-105'
                    : 'bg-gradient-to-b from-amber-500/30 to-orange-500/20 border-2 border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.4)] scale-105 animate-pulse'
                  : isPast
                  ? 'bg-emerald-950/40 border border-emerald-500/30 text-emerald-300'
                  : 'bg-slate-900/60 border border-white/5 text-slate-400 opacity-60'
              }`}
            >
              <div className="flex items-center justify-center h-4 mb-0.5">
                {isPast ? (
                  <Check className="w-3 h-3 text-emerald-400" />
                ) : isCurrent ? (
                  <Gift className="w-3 h-3 text-amber-400 animate-bounce" />
                ) : (
                  <span className="text-[9px] font-mono text-slate-400">D{tier.day}</span>
                )}
              </div>
              <span className={`text-[10px] font-bold ${isCurrent ? 'text-white' : 'text-slate-300'}`}>
                {tier.isGrandPrize ? '👑' : `D${tier.day}`}
              </span>
              <span className="text-[8px] font-mono text-amber-300/90 tracking-tighter">
                +{tier.scarabs}🪲
              </span>
            </button>
          );
        })}
      </div>

      {/* Daily Login Reward Callout Banner / Action */}
      <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-gradient-to-r from-amber-950/60 via-slate-900/80 to-orange-950/60 border border-amber-500/30 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0 border border-amber-400/40">
            <Gift className="w-4 h-4" />
          </div>
          <div className="text-left truncate">
            <div className="text-[10px] font-bold text-amber-400 uppercase tracking-wide">
              {isClaimedToday ? 'Day ' + currentDayInCycle + ' Reward Active' : 'Day ' + currentDayInCycle + ' Reward Available'}
            </div>
            <div className="text-xs font-bold text-slate-100 truncate">
              {currentRewardTier.title} (+{currentRewardTier.scarabs} 🪲, {currentRewardTier.scoreMultiplier}x ⚡)
            </div>
          </div>
        </div>

        {onOpenRewards && (
          <button
            onClick={onOpenRewards}
            className={`shrink-0 ml-2 px-3 py-1 rounded-lg text-xs font-black flex items-center gap-1 transition-all cursor-pointer ${
              !isClaimedToday
                ? 'bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-slate-950 shadow-[0_0_12px_rgba(245,158,11,0.4)] animate-pulse'
                : 'glass-panel-interactive text-amber-300 hover:text-white border border-amber-500/30'
            }`}
          >
            <span>{!isClaimedToday ? 'Claim' : 'View'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};

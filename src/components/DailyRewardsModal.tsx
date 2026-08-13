import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Award, Check, Crown, Flame, Gift, Shield, Sparkles, X, Zap } from 'lucide-react';
import { ActiveDailyBonus, DailyLoginRewardsData, DailyLoginRewardTier } from '../types';
import { dailyRewardsManager, REWARD_TIERS } from '../utils/dailyRewardsManager';
import { soundEngine } from '../utils/audio';

interface DailyRewardsModalProps {
  rewardsData: DailyLoginRewardsData;
  onClaimSuccess: (claimedTier: DailyLoginRewardTier, updatedData: DailyLoginRewardsData) => void;
  onClose: () => void;
}

export const DailyRewardsModal: React.FC<DailyRewardsModalProps> = ({
  rewardsData,
  onClaimSuccess,
  onClose,
}) => {
  const [claiming, setClaiming] = useState(false);
  const [claimedJustNow, setClaimedJustNow] = useState<DailyLoginRewardTier | null>(null);

  const streakDays = Math.max(1, rewardsData.streakDays || 1);
  const currentDayInCycle = ((streakDays - 1) % 7) + 1;
  const isClaimedToday = rewardsData.claimedToday;

  const handleClaim = () => {
    if (isClaimedToday || claiming) return;
    setClaiming(true);

    soundEngine.init();
    soundEngine.playClaimReward();

    // Confetti celebration
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#fbbf24', '#f97316', '#10b981', '#ffffff'],
      });
    } catch {}

    const result = dailyRewardsManager.claimTodayReward();
    setClaimedJustNow(result.reward);

    setTimeout(() => {
      setClaiming(false);
      onClaimSuccess(result.reward, result.data);
    }, 400);
  };

  const getRewardIcon = (tier: DailyLoginRewardTier) => {
    if (tier.isGrandPrize) {
      return <Crown className="w-5 h-5 text-amber-300 animate-pulse" />;
    }
    if (tier.powerUp === 'invincible') {
      return <Shield className="w-4 h-4 text-emerald-400" />;
    }
    if (tier.powerUp === 'magnet') {
      return <Zap className="w-4 h-4 text-cyan-400" />;
    }
    if (tier.powerUp === 'doubleJump') {
      return <Sparkles className="w-4 h-4 text-purple-400" />;
    }
    if (tier.scoreMultiplier > 1.2) {
      return <Flame className="w-4 h-4 text-orange-400" />;
    }
    return <Gift className="w-4 h-4 text-amber-400" />;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 select-none animate-in fade-in duration-300 text-white overflow-y-auto">
      <div className="glass-panel rounded-3xl p-5 sm:p-7 max-w-lg w-full shadow-2xl shadow-black/90 flex flex-col gap-4 border border-amber-500/30 my-auto max-h-[96vh] overflow-y-auto relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full glass-panel-interactive flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer z-10"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="text-center pt-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[11px] font-black uppercase tracking-widest mb-1.5 shadow-[0_0_15px_rgba(245,158,11,0.3)]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Pharaoh's Daily Blessings</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white drop-shadow-md">
            7-Day Login Rewards
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-sm mx-auto">
            Log in daily to unlock escalating starter scarabs, score multiplier surges, and divine relics!
          </p>
        </div>

        {/* Streak Summary Pill */}
        <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-950/60 border border-white/10 text-xs">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-400 fill-orange-400" />
            <span className="font-bold text-slate-200">Current Login Streak:</span>
          </div>
          <span className="font-black text-amber-300 font-mono text-sm">
            {streakDays} {streakDays === 1 ? 'Day' : 'Days'} 🔥
          </span>
        </div>

        {/* 7-Day Rewards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {REWARD_TIERS.map((tier) => {
            const isPast = isClaimedToday
              ? tier.day <= currentDayInCycle
              : tier.day < currentDayInCycle;
            const isToday = tier.day === currentDayInCycle;
            const isGrand = tier.isGrandPrize;

            return (
              <div
                key={tier.day}
                className={`rounded-2xl p-3 sm:p-3.5 transition-all flex flex-col justify-between relative overflow-hidden ${
                  isGrand ? 'sm:col-span-2' : ''
                } ${
                  isToday
                    ? isClaimedToday
                      ? 'bg-gradient-to-br from-emerald-950/60 to-slate-900/80 border-2 border-emerald-500/60 shadow-[0_0_20px_rgba(16,185,129,0.25)]'
                      : 'bg-gradient-to-br from-amber-950/70 via-orange-950/60 to-slate-900/90 border-2 border-amber-400 shadow-[0_0_25px_rgba(245,158,11,0.35)] scale-[1.02]'
                    : isPast
                    ? 'bg-slate-900/40 border border-emerald-500/30 opacity-75'
                    : 'bg-slate-950/50 border border-white/10 opacity-60'
                }`}
              >
                {/* Background glow for Grand Prize */}
                {isGrand && (
                  <div className="absolute inset-0 bg-gradient-to-r from-amber-500/10 via-yellow-500/15 to-orange-500/10 pointer-events-none" />
                )}

                <div className="flex items-start justify-between gap-2 relative z-10">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                        isToday
                          ? isClaimedToday
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/50'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-400/60 shadow-[0_0_12px_rgba(245,158,11,0.4)]'
                          : isPast
                          ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30'
                          : 'bg-slate-800/80 text-slate-400 border border-white/10'
                      }`}
                    >
                      {isPast ? <Check className="w-5 h-5 text-emerald-400" /> : getRewardIcon(tier)}
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[10px] font-black uppercase tracking-wider ${
                            isToday ? 'text-amber-400' : isPast ? 'text-emerald-400' : 'text-slate-400'
                          }`}
                        >
                          Day {tier.day} {isGrand && '• GRAND PRIZE 👑'}
                        </span>
                      </div>
                      <h4 className="text-xs sm:text-sm font-black text-white leading-tight">
                        {tier.title}
                      </h4>
                    </div>
                  </div>

                  {/* Status Tag */}
                  {isToday ? (
                    isClaimedToday ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-[9px] font-extrabold shrink-0">
                        Claimed ✓
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/30 text-amber-300 border border-amber-400 text-[9px] font-extrabold animate-pulse shrink-0">
                        Ready!
                      </span>
                    )
                  ) : isPast ? (
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-emerald-400 text-[9px] font-bold shrink-0">
                      Completed
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full bg-slate-800/60 text-slate-400 text-[9px] font-medium shrink-0">
                      Locked
                    </span>
                  )}
                </div>

                {/* Perk Pills */}
                <div className="flex flex-wrap items-center gap-1.5 mt-2.5 relative z-10">
                  <div className="px-2 py-1 rounded-lg bg-yellow-500/15 border border-yellow-400/30 text-yellow-300 text-[10px] font-bold flex items-center gap-1">
                    <span>+{tier.scarabs} Scarabs</span>
                  </div>

                  {tier.scoreMultiplier > 1.0 && (
                    <div className="px-2 py-1 rounded-lg bg-orange-500/15 border border-orange-400/30 text-orange-300 text-[10px] font-bold flex items-center gap-1">
                      <Flame className="w-3 h-3 text-orange-400" />
                      <span>{tier.scoreMultiplier}x Multiplier</span>
                    </div>
                  )}

                  {tier.powerUp !== 'none' && (
                    <div className="px-2 py-1 rounded-lg bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-[10px] font-bold flex items-center gap-1">
                      <Zap className="w-3 h-3 text-cyan-400" />
                      <span className="capitalize">{tier.powerUp} Starter ({tier.powerUpDuration}s)</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Button */}
        <div className="pt-2">
          {!isClaimedToday ? (
            <button
              onClick={handleClaim}
              disabled={claiming}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-400 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-base sm:text-lg shadow-[0_10px_35px_rgba(245,158,11,0.4)] flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-95 cursor-pointer animate-pulse"
            >
              <Gift className="w-5 h-5 fill-slate-950" />
              <span>CLAIM DAY {currentDayInCycle} BLESSING</span>
            </button>
          ) : (
            <div className="w-full py-3 px-6 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 text-center">
              <Check className="w-4 h-4 text-emerald-400" />
              <span>Day {currentDayInCycle} Blessing Active for All Today's Runs!</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

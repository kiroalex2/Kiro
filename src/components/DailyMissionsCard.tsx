import React from 'react';
import { Award, CheckCircle2, Flame, Footprints, RotateCcw, Shield, Sparkles, Target, Trophy, Zap } from 'lucide-react';
import { DailyMission } from '../types';

interface DailyMissionsCardProps {
  missions: DailyMission[];
  onReroll?: () => void;
  compact?: boolean;
}

export const DailyMissionsCard: React.FC<DailyMissionsCardProps> = ({
  missions,
  onReroll,
  compact = false,
}) => {
  const completedCount = missions.filter((m) => m.completed).length;

  const getMissionIcon = (iconType: DailyMission['icon']) => {
    switch (iconType) {
      case 'scarab':
        return <div className="w-3.5 h-3.5 bg-yellow-400 rounded-full shadow-[0_0_8px_#facc15]" />;
      case 'distance':
        return <Footprints className="w-4 h-4 text-emerald-400" />;
      case 'jump':
        return <Zap className="w-4 h-4 text-amber-400" />;
      case 'slide':
        return <Shield className="w-4 h-4 text-cyan-400" />;
      case 'combo':
        return <Flame className="w-4 h-4 text-orange-400" />;
      case 'relic':
        return <Sparkles className="w-4 h-4 text-purple-400" />;
      case 'district':
        return <Award className="w-4 h-4 text-rose-400" />;
      case 'score':
        return <Trophy className="w-4 h-4 text-amber-300" />;
      default:
        return <Target className="w-4 h-4 text-orange-400" />;
    }
  };

  return (
    <div className="w-full rounded-2xl bg-slate-950/70 border border-white/10 p-3.5 sm:p-4 flex flex-col gap-3 shadow-inner">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-lg bg-orange-500/20 text-orange-400 border border-orange-500/30">
            <Trophy className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold tracking-tight text-white uppercase">
                Daily Missions
              </span>
              <span
                className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                  completedCount === missions.length
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-orange-500/20 text-orange-300 border-orange-500/30'
                }`}
              >
                {completedCount}/{missions.length}
              </span>
            </div>
          </div>
        </div>

        {onReroll && (
          <button
            onClick={onReroll}
            title="Reroll Daily Challenges"
            className="flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-orange-300 transition-colors cursor-pointer px-2 py-1 rounded-lg hover:bg-white/5"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden xs:inline">Reroll</span>
          </button>
        )}
      </div>

      {/* Missions List */}
      <div className="flex flex-col gap-2.5">
        {missions.map((mission) => {
          const progressPercent = Math.min(100, Math.round((mission.current / mission.target) * 100));

          return (
            <div
              key={mission.id}
              className={`rounded-xl p-2.5 sm:p-3 border transition-all ${
                mission.completed
                  ? 'bg-emerald-950/30 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]'
                  : 'bg-slate-900/60 border-white/5 hover:border-white/15'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-6 h-6 rounded-lg bg-slate-950/80 border border-white/10 flex items-center justify-center shrink-0">
                    {getMissionIcon(mission.icon)}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-100 truncate">
                      {mission.title}
                    </h4>
                    <p className="text-[11px] text-slate-300 line-clamp-1">
                      {mission.description}
                    </p>
                  </div>
                </div>

                {/* Reward Badge / Completed status */}
                <div className="shrink-0 flex items-center gap-1">
                  {mission.completed ? (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-[10px] sm:text-xs font-black shadow-[0_0_8px_rgba(16,185,129,0.3)]">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span>+{mission.rewardPoints.toLocaleString()} PTS</span>
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-lg bg-amber-500/15 border border-amber-400/30 text-amber-300 text-[10px] sm:text-xs font-bold">
                      +{mission.rewardPoints.toLocaleString()} PTS
                    </span>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] text-slate-400 font-mono mb-1">
                <span>Progress</span>
                <span className={mission.completed ? 'text-emerald-300 font-bold' : 'text-slate-300'}>
                  {mission.current.toLocaleString()} / {mission.target.toLocaleString()} {mission.unit} ({progressPercent}%)
                </span>
              </div>

              <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-white/5">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    mission.completed
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_10px_#10b981]'
                      : 'bg-gradient-to-r from-amber-500 to-orange-500'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

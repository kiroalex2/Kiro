import React, { useEffect, useState } from 'react';
import { CheckCircle2, Sparkles, Trophy } from 'lucide-react';
import { DailyMission } from '../types';

interface MissionToastProps {
  mission: DailyMission | null;
  onDismiss?: () => void;
}

export const MissionToast: React.FC<MissionToastProps> = ({ mission, onDismiss }) => {
  const [visible, setVisible] = useState(false);
  const [activeMission, setActiveMission] = useState<DailyMission | null>(null);

  useEffect(() => {
    if (mission) {
      setActiveMission(mission);
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
        if (onDismiss) onDismiss();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [mission, onDismiss]);

  if (!visible || !activeMission) return null;

  return (
    <div className="absolute top-24 sm:top-28 inset-x-0 flex justify-center pointer-events-none z-30 px-4 animate-in fade-in slide-in-from-top-6 duration-500 text-white">
      <div className="glass-panel border-emerald-500/40 bg-slate-950/90 px-6 py-3 shadow-[0_10px_35px_rgba(16,185,129,0.3)] backdrop-blur-xl rounded-2xl flex items-center gap-3.5 max-w-md w-full">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.4)]">
          <Trophy className="w-5 h-5 text-emerald-300" />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 text-emerald-400 text-[10px] uppercase tracking-[0.2em] font-black">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            <span>Daily Mission Completed!</span>
            <Sparkles className="w-3 h-3 text-amber-300" />
          </div>
          <h3 className="text-sm sm:text-base font-black text-white truncate">
            {activeMission.title}
          </h3>
          <p className="text-[11px] text-slate-300 truncate">
            {activeMission.description}
          </p>
        </div>

        <div className="shrink-0 px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 font-black text-xs sm:text-sm shadow-[0_0_10px_rgba(245,158,11,0.2)]">
          +{activeMission.rewardPoints.toLocaleString()} PTS
        </div>
      </div>
    </div>
  );
};

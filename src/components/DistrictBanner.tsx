import React, { useEffect, useState } from 'react';
import { DistrictInfo } from '../types';
import { Sparkles } from 'lucide-react';

interface DistrictBannerProps {
  district: DistrictInfo | null;
}

export const DistrictBanner: React.FC<DistrictBannerProps> = ({ district }) => {
  const [visible, setVisible] = useState(false);
  const [activeDistrict, setActiveDistrict] = useState<DistrictInfo | null>(null);

  useEffect(() => {
    if (district && district.id > 1) {
      setActiveDistrict(district);
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [district]);

  if (!visible || !activeDistrict) return null;

  return (
    <div className="absolute top-20 inset-x-0 flex justify-center pointer-events-none z-30 px-4 animate-in fade-in slide-in-from-top-4 duration-500 text-white">
      <div className="glass-panel border-white/15 px-8 py-3.5 shadow-[0_10px_35px_rgba(0,0,0,0.8)] backdrop-blur-xl rounded-2xl flex flex-col items-center text-center max-w-lg">
        <div className="flex items-center gap-2 text-orange-400 text-[10px] uppercase tracking-[0.2em] font-bold">
          <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin" />
          <span>New Cairo District Reached</span>
          <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-orange-200 to-amber-300 tracking-tight mt-0.5 drop-shadow-md">
          {activeDistrict.name}
        </h2>
        <p className="text-xs sm:text-sm text-slate-300/85 font-medium italic mt-0.5">
          "{activeDistrict.subTitle}"
        </p>
      </div>
    </div>
  );
};

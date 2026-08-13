import React from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';

interface TouchControlsProps {
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onJump: () => void;
  onSlide: () => void;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  onMoveLeft,
  onMoveRight,
  onJump,
  onSlide,
}) => {
  const triggerHaptic = () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try { navigator.vibrate(10); } catch {}
    }
  };

  return (
    <div className="absolute inset-x-0 bottom-3 sm:bottom-6 pointer-events-none flex justify-between px-3 sm:px-8 select-none z-30 touch-none">
      {/* Left Thumb: Steering Controls (Left & Right) */}
      <div className="flex items-center gap-2 sm:gap-3.5 pointer-events-auto">
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            triggerHaptic();
            onMoveLeft();
          }}
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl glass-panel border-2 border-white/20 active:border-orange-400 active:bg-orange-500/30 text-slate-100 active:text-white flex flex-col items-center justify-center shadow-2xl active:scale-95 transition-all touch-none cursor-pointer select-none"
          aria-label="Steer Left"
        >
          <ArrowLeft className="w-7 h-7 sm:w-9 sm:h-9 stroke-[2.5]" />
          <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-slate-300">LEFT</span>
        </button>

        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            triggerHaptic();
            onMoveRight();
          }}
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl glass-panel border-2 border-white/20 active:border-orange-400 active:bg-orange-500/30 text-slate-100 active:text-white flex flex-col items-center justify-center shadow-2xl active:scale-95 transition-all touch-none cursor-pointer select-none"
          aria-label="Steer Right"
        >
          <ArrowRight className="w-7 h-7 sm:w-9 sm:h-9 stroke-[2.5]" />
          <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-slate-300">RIGHT</span>
        </button>
      </div>

      {/* Right Thumb: Action Controls (Slide & Jump) */}
      <div className="flex items-center gap-2 sm:gap-3.5 pointer-events-auto">
        {/* Slide / Duck Button */}
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            triggerHaptic();
            onSlide();
          }}
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl glass-panel border-2 border-cyan-400/30 active:border-cyan-300 active:bg-cyan-500/30 text-cyan-200 active:text-white flex flex-col items-center justify-center shadow-2xl active:scale-95 transition-all touch-none cursor-pointer select-none"
          aria-label="Slide / Duck"
        >
          <ArrowDown className="w-6 h-6 sm:w-8 sm:h-8 stroke-[2.5]" />
          <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-cyan-300">SLIDE</span>
        </button>

        {/* Jump / Leap Primary Action Button */}
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            triggerHaptic();
            onJump();
          }}
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-orange-600 via-orange-500 to-amber-400 active:from-orange-500 active:to-yellow-300 border-2 border-amber-300 text-slate-950 font-black flex flex-col items-center justify-center shadow-[0_0_25px_rgba(249,115,22,0.6)] active:scale-95 transition-all touch-none cursor-pointer select-none"
          aria-label="Jump / Leap"
        >
          <ArrowUp className="w-7 h-7 sm:w-9 sm:h-9 stroke-[3]" />
          <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-slate-950">JUMP</span>
        </button>
      </div>
    </div>
  );
};



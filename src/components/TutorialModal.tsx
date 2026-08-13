import React from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CheckCircle, Eye, Feather, Heart, Shield, Sparkles, X } from 'lucide-react';

interface TutorialModalProps {
  onClose: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({ onClose }) => {
  return (
    <div className="absolute inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 select-none overflow-y-auto text-white">
      <div className="glass-panel rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl shadow-black/90 flex flex-col gap-5 my-auto border-white/15">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-[0.2em] text-orange-400 font-bold block mb-0.5">
              Explorer's Codex
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              How to Play
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl glass-panel-interactive flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section 1: Movement Controls */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-orange-400" />
            <span>Controls & Acrobatics</span>
          </h3>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-slate-950/60 p-3 rounded-2xl border border-white/10 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 font-bold text-slate-200">
                <div className="flex gap-0.5">
                  <kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-white/15 text-[10px]">A</kbd>
                  <kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-white/15 text-[10px]">D</kbd>
                </div>
                <span>/ Steer</span>
              </div>
              <p className="text-slate-400 text-[11px]">
                Switch lanes to dodge terracotta pots, satellite dishes & AC units.
              </p>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-2xl border border-white/10 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 font-bold text-orange-300">
                <kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-white/15 text-[10px]">W</kbd>
                <kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-white/15 text-[10px]">Space</kbd>
                <span>/ Jump</span>
              </div>
              <p className="text-slate-400 text-[11px]">
                Leap across rooftop gaps, ducts, and pottery crates.
              </p>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-2xl border border-white/10 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 font-bold text-amber-300">
                <kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-white/15 text-[10px]">S</kbd>
                <kbd className="px-1.5 py-0.5 bg-slate-800 rounded border border-white/15 text-[10px]">Down</kbd>
                <span>/ Slide</span>
              </div>
              <p className="text-slate-400 text-[11px]">
                Duck under hanging Cairo clotheslines & wooden frames.
              </p>
            </div>

            <div className="bg-slate-950/60 p-3 rounded-2xl border border-white/10 flex flex-col gap-1.5">
              <div className="flex items-center gap-1.5 font-bold text-cyan-300">
                <span>Touch / Swipe</span>
              </div>
              <p className="text-slate-400 text-[11px]">
                Swipe on mobile screens or use the on-screen tactile thumb controls.
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: Ancient Relics & Power-ups */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-orange-400" />
            <span>Sacred Collectibles</span>
          </h3>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-slate-950/60 p-2.5 rounded-2xl border border-amber-500/20 flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-xl bg-yellow-400/20 text-yellow-300 flex items-center justify-center font-bold text-sm">
                ✦
              </div>
              <div>
                <span className="font-bold text-amber-200 block text-[11px]">Golden Scarabs</span>
                <span className="text-[10px] text-slate-400">+100 Pts & Multiplier</span>
              </div>
            </div>

            <div className="bg-slate-950/60 p-2.5 rounded-2xl border border-cyan-500/20 flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-xl bg-cyan-400/20 text-cyan-300 flex items-center justify-center font-bold text-sm">
                ✦
              </div>
              <div>
                <span className="font-bold text-cyan-200 block text-[11px]">Turquoise Scarabs</span>
                <span className="text-[10px] text-slate-400">+500 Pts & Big Combo</span>
              </div>
            </div>

            <div className="bg-slate-950/60 p-2.5 rounded-2xl border border-amber-500/20 flex items-center gap-2.5">
              <div className="p-1.5 rounded-xl bg-amber-500/20 text-amber-400">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-amber-200 block text-[11px]">Ankh of Ra</span>
                <span className="text-[10px] text-slate-400">Invincibility dash</span>
              </div>
            </div>

            <div className="bg-slate-950/60 p-2.5 rounded-2xl border border-cyan-500/20 flex items-center gap-2.5">
              <div className="p-1.5 rounded-xl bg-cyan-500/20 text-cyan-400">
                <Eye className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-cyan-200 block text-[11px]">Eye of Horus</span>
                <span className="text-[10px] text-slate-400">Attracts scarabs</span>
              </div>
            </div>

            <div className="bg-slate-950/60 p-2.5 rounded-2xl border border-pink-500/20 flex items-center gap-2.5">
              <div className="p-1.5 rounded-xl bg-pink-500/20 text-pink-400">
                <Feather className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-pink-200 block text-[11px]">Bastet's Feather</span>
                <span className="text-[10px] text-slate-400">Air leap & slow fall</span>
              </div>
            </div>

            <div className="bg-slate-950/60 p-2.5 rounded-2xl border border-emerald-500/20 flex items-center gap-2.5">
              <div className="p-1.5 rounded-xl bg-emerald-500/20 text-emerald-400">
                <Heart className="w-4 h-4" />
              </div>
              <div>
                <span className="font-bold text-emerald-200 block text-[11px]">Lotus Water</span>
                <span className="text-[10px] text-slate-400">+1 Health Heart</span>
              </div>
            </div>
          </div>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-400 hover:from-orange-400 hover:to-yellow-300 text-slate-950 font-black text-base shadow-lg shadow-orange-500/30 transition-all cursor-pointer"
        >
          Got It, Let's Run!
        </button>
      </div>
    </div>
  );
};

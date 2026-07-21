/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { BookOpen, Sparkles, RotateCcw, Loader2, AlertCircle, Award } from "lucide-react";
import { DailyMyth as DailyMythType } from "../types";

export default function DailyMyth() {
  const [myth, setMyth] = useState<DailyMythType | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMyth = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/daily-myth");
      if (!response.ok) {
        throw new Error("Απέτυχε η επικοινωνία με τους μυθογράφους.");
      }
      const data = await response.json();
      setMyth(data);
    } catch (err: any) {
      console.error("Error fetching myth:", err);
      setError(err.message || "Οι θεοί κρατούν κρυφά τα μυστικά τους σήμερα...");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyth();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-2xl mx-auto mt-10 bg-warm-card border-2 border-gold/20 p-6 md:p-8 rounded-3xl overflow-hidden relative game-card-shadow glow-indigo"
    >
      {/* Decorative Golden Outer Ring */}
      <div className="absolute inset-1.5 border border-gold/10 rounded-[22px] pointer-events-none" />

      {/* Subtle Purple/Gold Light Shapes */}
      <div className="absolute -top-12 -left-12 w-48 h-48 bg-purple-500/5 rounded-full blur-2xl pointer-events-none -z-10" />
      <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-amber-500/5 rounded-full blur-2xl pointer-events-none -z-10" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-gold/10 pb-4 mb-5 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="p-2.5 bg-gold/10 border border-gold/30 rounded-xl text-gold">
            <BookOpen size={20} className="stroke-[1.5]" />
          </div>
          <div className="text-left">
            <span className="text-[10px] md:text-xs uppercase tracking-[0.2em] font-extrabold text-gold block">
              Μυθολογικό Γεγονός
            </span>
            <h3 className="text-base md:text-lg font-black text-white font-serif">
              Η Σοφία των Αιώνων
            </h3>
          </div>
        </div>
        
        {/* Quick Refresh Icon */}
        {!isLoading && !error && (
          <button
            onClick={fetchMyth}
            title="Άλλος Μύθος"
            className="p-2 bg-olympian-dark/40 border border-white/5 rounded-xl text-gold/80 hover:text-white hover:border-gold/30 transition-all cursor-pointer active:scale-90"
          >
            <RotateCcw size={16} />
          </button>
        )}
      </div>

      {/* Main Content Area with AnimatePresence for smooth transitions */}
      <div className="relative min-h-[140px] flex items-center justify-center">
        <AnimatePresence mode="wait">
          {isLoading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center text-center py-6 space-y-3"
            >
              <Loader2 className="animate-spin text-gold" size={28} />
              <p className="text-xs md:text-sm text-champagne/60 italic font-sans font-light">
                Οι Μούσες ξετυλίγουν τους αρχαίους παπύρους...
              </p>
            </motion.div>
          )}

          {error && !isLoading && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center text-center py-6 space-y-4"
            >
              <AlertCircle className="text-red-400" size={32} />
              <p className="text-xs md:text-sm text-red-300 font-sans leading-relaxed">
                {error}
              </p>
              <button
                onClick={fetchMyth}
                className="px-6 py-2 btn-3d-gold text-olympian-dark font-sans text-xs uppercase tracking-widest font-black cursor-pointer"
              >
                Δοκίμασε Ξανά
              </button>
            </motion.div>
          )}

          {myth && !isLoading && !error && (
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="space-y-4 text-left w-full"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[9px] px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/25 font-black uppercase tracking-wider font-sans">
                    Σύνδεση: {myth.deityAssociation}
                  </span>
                  <span className="text-[9px] px-2.5 py-0.5 rounded-full bg-gold/10 text-gold border border-gold/20 font-black uppercase tracking-wider font-sans flex items-center gap-1">
                    <Sparkles size={10} className="animate-pulse" />
                    AI Insights
                  </span>
                </div>
                <h4 className="text-xl md:text-2xl font-black text-white font-serif tracking-wide leading-tight mt-1.5">
                  {myth.title}
                </h4>
              </div>

              <p className="text-sm md:text-base text-champagne/90 leading-relaxed font-sans font-light bg-olympian-dark/20 p-4 rounded-2xl border border-white/5">
                {myth.fact}
              </p>

              <div className="border-l-2 border-gold/40 pl-4 py-1 italic bg-gold/5 rounded-r-2xl pr-4">
                <span className="text-[10px] uppercase tracking-wider text-gold/80 font-black font-sans block mb-1">
                  — Το Δίδαγμα του Μύθου —
                </span>
                <p className="text-xs md:text-sm text-champagne/80 font-sans font-medium leading-relaxed">
                  {myth.moralOrInsight}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer hint */}
      {!isLoading && !error && (
        <div className="mt-5 pt-4 border-t border-gold/10 flex items-center justify-between text-[10px] text-slate-500 font-sans tracking-wide">
          <span>Πάτησε το κουμπί για νέο μύθο</span>
          <button
            onClick={fetchMyth}
            className="text-gold/80 hover:text-gold uppercase tracking-widest font-black flex items-center gap-1 transition-colors cursor-pointer"
          >
            <RotateCcw size={12} />
            Νέος Μύθος
          </button>
        </div>
      )}
    </motion.div>
  );
}

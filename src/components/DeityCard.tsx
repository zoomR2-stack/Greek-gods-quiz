/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { motion } from "motion/react";
import * as Icons from "lucide-react";
import { God } from "../types";

interface DeityCardProps {
  god: God;
  onConsultOracle: () => void;
  isLoadingOracle: boolean;
  hasConsulted: boolean;
}

export default function DeityCard({
  god,
  onConsultOracle,
  isLoadingOracle,
  hasConsulted,
}: DeityCardProps) {
  // Dynamically resolve the lucide icon component
  const IconComponent = (Icons as any)[god.iconName] || Icons.Sparkles;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.92, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 100, damping: 15 }}
      className={`relative w-full max-w-2xl mx-auto p-6 md:p-8 rounded-3xl border-2 border-gold/30 bg-warm-card game-card-shadow overflow-hidden group`}
    >
      {/* Decorative Golden Outer Ring */}
      <div className="absolute inset-1.5 border border-gold/15 rounded-[22px] pointer-events-none" />

      {/* Deity Specific Radiant Ambient Glow */}
      <div
        className={`absolute -top-24 -left-24 w-64 h-64 bg-gradient-to-br ${god.colorClass} rounded-full blur-3xl opacity-60 pointer-events-none -z-10`}
      />
      <div
        className="absolute -bottom-24 -right-24 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none -z-10"
      />

      {/* Floating sparkles background effect */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,255,255,0.01)_0%,_transparent_70%)] pointer-events-none" />

      {/* Header with Icon & Divine Association */}
      <div className="flex flex-col items-center text-center space-y-4">
        <div className="relative">
          {/* Glowing Divine Aura ring */}
          <motion.div
            animate={{ 
              scale: [1, 1.12, 1],
              opacity: [0.4, 0.7, 0.4]
            }}
            transition={{
              repeat: Infinity,
              duration: 3,
              ease: "easeInOut"
            }}
            className={`absolute -inset-4 rounded-full bg-gradient-to-r ${god.colorClass} blur-lg pointer-events-none -z-10`}
          />
          
          {/* Avatar Container */}
          <motion.div
            initial={{ scale: 0.3, rotate: -15, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 150, delay: 0.1 }}
            className={`p-6 rounded-2xl bg-olympian-dark/90 border-2 ${god.borderColorClass} shadow-xl flex items-center justify-center relative z-10`}
          >
            <motion.div
              animate={{ 
                y: [0, -4, 0],
                rotate: [0, 2, 0, -2, 0]
              }}
              transition={{
                repeat: Infinity,
                duration: 5,
                ease: "easeInOut"
              }}
              className={god.accentColor}
            >
              <IconComponent size={56} className="stroke-[1.5] filter drop-shadow-[0_2px_8px_rgba(255,255,255,0.15)]" />
            </motion.div>
          </motion.div>
        </div>

        <div className="space-y-1">
          <span className={`text-[10px] md:text-xs uppercase tracking-[0.25em] font-extrabold ${god.accentColor} font-sans bg-olympian-dark/60 px-3 py-1 rounded-full border border-gold/10`}>
            Ο Πνευματικός σου Προστάτης
          </span>
          <h2 className="text-4xl md:text-5xl font-extrabold italic font-serif text-white tracking-wide mt-2">
            {god.name}
          </h2>
          <p className="text-sm md:text-base text-gold/90 font-medium italic font-sans max-w-md mx-auto">
            {god.title}
          </p>
        </div>
      </div>

      {/* Bento Grid: Elements, Symbols, Traits */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 my-6 pt-6 border-t border-gold/10">
        
        {/* Element Card */}
        <div className="p-4 rounded-2xl bg-olympian-dark/40 border border-gold/10 hover:border-gold/30 transition-all text-center md:text-left flex flex-col justify-center">
          <span className="text-[10px] font-extrabold text-gold/60 uppercase tracking-widest font-sans">
            Κοσμικό Στοιχείο
          </span>
          <span className="text-sm text-champagne mt-1.5 font-bold font-serif flex items-center justify-center md:justify-start gap-1.5">
            ✨ {god.element}
          </span>
        </div>

        {/* Symbols Card */}
        <div className="p-4 rounded-2xl bg-olympian-dark/40 border border-gold/10 hover:border-gold/30 transition-all text-center flex flex-col justify-center">
          <span className="text-[10px] font-extrabold text-gold/60 uppercase tracking-widest font-sans">
            Ιερά Σύμβολα
          </span>
          <span className="text-sm text-champagne mt-1.5 font-bold font-serif">
            🏺 {god.symbol}
          </span>
        </div>

        {/* Traits Card */}
        <div className="p-4 rounded-2xl bg-olympian-dark/40 border border-gold/10 hover:border-gold/30 transition-all text-center md:text-right flex flex-col justify-center">
          <span className="text-[10px] font-extrabold text-gold/60 uppercase tracking-widest font-sans">
            Κύρια Χαρακτηριστικά
          </span>
          <div className="flex flex-wrap justify-center md:justify-end gap-1.5 mt-2">
            {god.traits.map((trait, index) => (
              <span
                key={index}
                className="text-[10px] px-2.5 py-1 rounded-lg bg-olympian-dark/80 text-gold border border-gold/15 font-bold font-sans"
              >
                {trait}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Descriptions */}
      <div className="space-y-4 text-champagne/90 leading-relaxed text-sm md:text-base font-sans pt-2">
        <p className="text-white font-semibold text-center border-2 border-gold/15 px-4 py-3.5 bg-olympian-dark/60 rounded-2xl shadow-inner italic">
          "{god.description}"
        </p>
        <p className="text-justify text-xs md:text-sm text-champagne/80 leading-relaxed font-sans font-light bg-olympian-dark/20 p-4 rounded-2xl border border-white/5">
          {god.detailedDescription}
        </p>
      </div>

      {/* Action Button: Consult the Oracle (Modern 3D Play Store look) */}
      {!hasConsulted && (
        <div className="mt-8 flex flex-col items-center space-y-3">
          <button
            onClick={onConsultOracle}
            disabled={isLoadingOracle}
            className={`w-full sm:w-auto px-10 py-4 font-sans font-bold tracking-widest uppercase transition-all duration-200 cursor-pointer ${
              isLoadingOracle
                ? "bg-warm-card text-gold/40 border border-gold/10 pointer-events-none rounded-2xl"
                : "btn-3d-gold text-olympian-dark"
            }`}
          >
            <span className="flex items-center justify-center gap-2 text-xs font-black">
              {isLoadingOracle ? (
                <>
                  <Icons.Loader2 className="animate-spin" size={18} />
                  Η Πυθία Συμβουλεύεται τους Θεούς...
                </>
              ) : (
                <>
                  <Icons.Sparkles size={18} className="animate-pulse" />
                  Ζήτησε Χρησμό από τους Δελφούς
                </>
              )}
            </span>
          </button>
          <p className="text-[11px] text-gold/50 font-sans tracking-wide">
            Η Πυθία θα συνδεθεί με τον/την {god.name} για να σου αποκαλύψει το πεπρωμένο σου.
          </p>
        </div>
      )}
    </motion.div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion } from "motion/react";
import { Sparkles, FileText, Check, Copy, Flame, RotateCcw } from "lucide-react";
import { OracleResult, God } from "../types";

interface OracleSectionProps {
  oracle: OracleResult;
  god: God;
  onRestart: () => void;
}

export default function OracleSection({ oracle, god, onRestart }: OracleSectionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const shareText = `🏺 Ο Χρησμός μου από το Μαντείο των Δελφών 🏺\n\nΣυνδέομαι πνευματικά με τον/την: ${god.name} (${god.title})\n\n📜 Ο Χρησμός της Πυθίας:\n"${oracle.prophecy}"\n\n✨ Θεϊκή Ευλογία: ${oracle.divineBlessing}\n\n🛤️ Σύγχρονο Μονοπάτι: ${oracle.modernPath}\n\nΜάθε ποιος Έλληνας Θεός είσαι κι εσύ!`;
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Could not copy text: ", err);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, type: "spring", bounce: 0.1 }}
      className="w-full max-w-2xl mx-auto mt-8 bg-warm-card border-2 border-gold/30 p-6 md:p-8 rounded-3xl overflow-hidden relative game-card-shadow glow-gold"
    >
      {/* Decorative Golden Outer Ring */}
      <div className="absolute inset-1.5 border border-gold/15 rounded-[22px] pointer-events-none" />

      {/* Mystical Background Accents */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-72 bg-gradient-to-br from-amber-500/10 via-purple-600/5 to-transparent rounded-full blur-3xl -z-10" />
      
      {/* Delphi Brazier Icon */}
      <div className="flex flex-col items-center text-center space-y-4">
        <motion.div 
          animate={{ 
            y: [0, -4, 0],
            filter: ["drop-shadow(0px 0px 4px rgba(255,209,59,0.3))", "drop-shadow(0px 0px 16px rgba(255,209,59,0.7))", "drop-shadow(0px 0px 4px rgba(255,209,59,0.3))"]
          }}
          transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
          className="p-3.5 bg-olympian-dark/90 border-2 border-gold/40 rounded-2xl text-gold"
        >
          <Flame size={32} className="fill-gold/20" />
        </motion.div>
 
        <div>
          <span className="text-xs uppercase tracking-[0.25em] text-gold font-extrabold font-sans bg-olympian-dark/60 px-3 py-1 rounded-full border border-gold/10">
            Ο Χρησμός του Μαντείου
          </span>
          <h3 className="text-2xl md:text-3xl font-extrabold italic font-serif text-white mt-3">
            Η Πυθία μίλησε...
          </h3>
        </div>
      </div>

      {/* 1. Poetic Prophecy (Ancient Scroll look) */}
      <div className="my-6 relative">
        <div className="absolute inset-0 bg-gold/5 border border-gold/5 -rotate-1 pointer-events-none rounded-2xl" />
        <div className="bg-olympian-dark/90 p-5 md:p-7 border border-gold/25 shadow-inner relative rounded-2xl">
          {/* Ancient Quotes Decorator */}
          <span className="absolute top-2 left-4 text-6xl text-gold/15 font-serif pointer-events-none">“</span>
          <span className="absolute bottom-[-10px] right-4 text-6xl text-gold/15 font-serif pointer-events-none">”</span>

          <h4 className="text-xs uppercase tracking-widest text-gold/80 text-center font-extrabold mb-3 font-sans">
            — Μυθικός Χρησμός —
          </h4>

          <div className="text-center italic text-champagne text-sm md:text-base leading-relaxed whitespace-pre-line font-sans py-2 font-medium tracking-wide">
            {oracle.prophecy}
          </div>
        </div>
      </div>

      {/* 2. Divine Blessing */}
      <div className="space-y-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-gold font-extrabold uppercase text-[11px] tracking-wider font-sans">
            <Sparkles size={16} />
            <span>Η Θεϊκή σου Ευλογία</span>
          </div>
          <p className="text-champagne/90 text-xs md:text-sm leading-relaxed bg-olympian-dark/50 p-4 border border-white/5 rounded-2xl italic font-sans">
            {oracle.divineBlessing}
          </p>
        </div>

        {/* 3. Modern-day path */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-gold font-extrabold uppercase text-[11px] tracking-wider font-sans">
            <FileText size={16} />
            <span>Το Σύγχρονο Μονοπάτι</span>
          </div>
          <p className="text-champagne/90 text-xs md:text-sm leading-relaxed bg-olympian-dark/50 p-4 border border-white/5 rounded-2xl italic font-sans">
            {oracle.modernPath}
          </p>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8 pt-6 border-t border-gold/15 font-sans">
        <button
          onClick={handleCopy}
          className="w-full sm:w-auto px-6 py-3.5 btn-3d-outline flex items-center justify-center gap-2 cursor-pointer active:scale-95 text-xs uppercase tracking-wider font-bold"
        >
          {copied ? (
            <>
              <Check size={16} className="text-green-400" />
              <span>Αντιγράφηκε!</span>
            </>
          ) : (
            <>
              <Copy size={16} />
              <span>Αντιγραφή Χρησμού</span>
            </>
          )}
        </button>

        <button
          onClick={onRestart}
          className="w-full sm:w-auto px-10 py-3.5 btn-3d-gold text-olympian-dark flex items-center justify-center gap-2 cursor-pointer active:scale-95 text-xs uppercase tracking-wider font-black"
        >
          <RotateCcw size={16} />
          <span>Νέο Κουίζ</span>
        </button>
      </div>
    </motion.div>
  );
}

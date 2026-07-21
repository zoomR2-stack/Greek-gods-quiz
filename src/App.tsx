/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  HelpCircle,
  History,
  Landmark,
  Award,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  Timer,
  CheckCircle,
  XCircle,
  Flame,
  Shield,
  Swords,
  Skull,
  Globe,
  Zap,
  Crown,
  Trophy,
  Info,
  Hourglass,
  ChevronRight,
  Check,
  User,
  BookOpen
} from "lucide-react";
import { GREEK_GODS, QUIZ_QUESTIONS, TRIVIA_QUESTIONS } from "./data";
import { God, OracleResult, QuizHistoryItem, TriviaQuestion } from "./types";
import DeityCard from "./components/DeityCard";
import OracleSection from "./components/OracleSection";
import DailyMyth from "./components/DailyMyth";

// Helper to normalize Greek strings for fill-in-the-blank answers
const normalizeGreek = (str: string): string => {
  return str
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // removes Greek accents/diacritics
    .replace(/ς/g, "σ") // normalizes final sigma
    .replace(/ι/g, "ι")
    .replace(/υ/g, "υ")
    .replace(/η/g, "η")
    .replace(/ω/g, "ω")
    .replace(/ο/g, "ο")
    .replace(/ε/g, "ε")
    .replace(/α/g, "α");
};

// Generate scrambled letters for the fill-in-the-blank tap-to-type assistant
const getScrambledLetters = (correctAnswer: string): string[] => {
  const norm = correctAnswer.toUpperCase();
  const letters = norm.split("").filter((c) => c !== " " && c !== "-");
  
  // Add some extra random Greek letters to make it fun
  const extraLetters = ["Α", "Ε", "Ο", "Σ", "Τ", "Μ", "Ν", "Ρ", "Κ", "Π", "Λ", "Θ", "Δ"];
  while (letters.length < 12) {
    const randomLetter = extraLetters[Math.floor(Math.random() * extraLetters.length)];
    if (!letters.includes(randomLetter)) {
      letters.push(randomLetter);
    }
  }
  
  // Scramble letters
  return letters.sort(() => Math.random() - 0.5);
};

export default function App() {
  // Modes of play: "personality" or "trivia"
  const [playMode, setPlayMode] = useState<"personality" | "trivia" | null>(null);

  // General state variables
  const [gameState, setGameState] = useState<"intro" | "setup" | "quiz" | "reveal" | "result">("intro");
  const [history, setHistory] = useState<QuizHistoryItem[]>([]);

  // --- PERSONALITY STATE ---
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [scores, setScores] = useState<{ [godId: string]: number }>({});
  const [userChoices, setUserChoices] = useState<{ questionId: number; answerId: string; answerText: string }[]>([]);

  // --- TRIVIA STATE ---
  const [selectedRound, setSelectedRound] = useState<"olympians" | "titans" | "heroes" | "monsters" | "trojan-war" | "all">("olympians");
  const [selectedDifficulty, setSelectedDifficulty] = useState<"easy" | "medium" | "hard">("easy");
  const [isTotalTimerChallenge, setIsTotalTimerChallenge] = useState(false);
  const [triviaQuestions, setTriviaQuestions] = useState<TriviaQuestion[]>([]);
  const [triviaScore, setTriviaScore] = useState(0);
  const [correctAnswersCount, setCorrectAnswersCount] = useState(0);
  const [activeTriviaQuestionIndex, setActiveTriviaQuestionIndex] = useState(0);
  const [fillInInput, setFillInInput] = useState("");
  const [scrambledLetters, setScrambledLetters] = useState<string[]>([]);
  
  // Timers
  const [timeLeft, setTimeLeft] = useState(30); // 30s per question
  const [totalTimeLeft, setTotalTimeLeft] = useState(120); // 120s total challenge
  const [totalTimeElapsed, setTotalTimeElapsed] = useState(0);

  // Active question state on reveal screen
  const [lastAnswerWasCorrect, setLastAnswerWasCorrect] = useState(false);
  const [lastUserAnswer, setLastUserAnswer] = useState("");
  const [pointsEarned, setPointsEarned] = useState(0);

  // Match / Result
  const [matchedGod, setMatchedGod] = useState<God | null>(null);
  const [olympianRank, setOlympianRank] = useState<string>("");
  const [olympianRankDesc, setOlympianRankDesc] = useState<string>("");

  // Oracle variables
  const [oracleResult, setOracleResult] = useState<OracleResult | null>(null);
  const [isLoadingOracle, setIsLoadingOracle] = useState(false);
  const [oracleError, setOracleError] = useState<string | null>(null);

  // Refs for timers
  const questionTimerRef = useRef<NodeJS.Timeout | null>(null);
  const totalTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Load history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem("greek_mythology_quiz_history");
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Error loading quiz history", e);
      }
    }
  }, []);

  // Save history helper
  const saveToHistory = (godId: string, isTriviaMode = false, scoreVal?: number, maxScoreVal?: number) => {
    const roundNamesMap: { [key: string]: string } = {
      olympians: "Οι 12 Ολύμπιοι",
      titans: "Τιτάνες & Πρωταρχικοί",
      heroes: "Ήρωες των Θρύλων",
      monsters: "Τέρατα & Πλάσματα",
      "trojan-war": "Ο Τρωικός Πόλεμος",
      all: "Όλοι οι Γύροι",
    };

    const newItem: QuizHistoryItem = {
      id: Math.random().toString(36).substring(2, 9),
      date: new Date().toLocaleDateString("el-GR", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      godId,
      score: isTriviaMode ? scoreVal : undefined,
      maxScore: isTriviaMode ? maxScoreVal : undefined,
      difficulty: isTriviaMode ? (selectedDifficulty === "easy" ? "Εύκολο" : selectedDifficulty === "medium" ? "Μεσαίο" : "Δύσκολο") : undefined,
      roundName: isTriviaMode ? roundNamesMap[selectedRound] : undefined,
    };
    
    const updatedHistory = [newItem, ...history].slice(0, 5); // Limit to last 5 runs
    setHistory(updatedHistory);
    localStorage.setItem("greek_mythology_quiz_history", JSON.stringify(updatedHistory));
    return newItem.id;
  };

  const updateHistoryWithOracle = (historyId: string, oracle: OracleResult) => {
    const updatedHistory = history.map((item) => {
      if (item.id === historyId) {
        return { ...item, oracle };
      }
      return item;
    });
    setHistory(updatedHistory);
    localStorage.setItem("greek_mythology_quiz_history", JSON.stringify(updatedHistory));
  };

  // --- PERSONALITY QUIZ FLOW ---
  const startPersonalityQuiz = () => {
    setPlayMode("personality");
    setCurrentQuestionIndex(0);
    setScores({});
    setUserChoices([]);
    setMatchedGod(null);
    setOracleResult(null);
    setOracleError(null);
    setGameState("quiz");
  };

  const handlePersonalitySelect = (answerId: string, answerText: string, answerScores: { [godId: string]: number }) => {
    const newScores = { ...scores };
    Object.entries(answerScores).forEach(([godId, points]) => {
      newScores[godId] = (newScores[godId] || 0) + points;
    });
    setScores(newScores);

    const newChoices = [
      ...userChoices,
      {
        questionId: QUIZ_QUESTIONS[currentQuestionIndex].id,
        answerId,
        answerText,
      },
    ];
    setUserChoices(newChoices);

    if (currentQuestionIndex < QUIZ_QUESTIONS.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // Calculate Personality Match
      let topGodId = "zeus";
      let maxScore = -1;

      Object.entries(newScores).forEach(([godId, scoreVal]) => {
        const score = scoreVal as number;
        if (score > maxScore) {
          maxScore = score;
          topGodId = godId;
        }
      });

      const matched = GREEK_GODS[topGodId] || GREEK_GODS.zeus;
      setMatchedGod(matched);
      setOlympianRank("Συντονισμένο Πνεύμα");
      setOlympianRankDesc(`Η ψυχή σου δονείται στην ίδια συχνότητα με τον/την ${matched.name}.`);
      setGameState("result");
      saveToHistory(topGodId, false);
    }
  };

  // --- TRIVIA QUIZ FLOW ---
  const prepareTriviaQuestions = () => {
    // Filter questions by round and difficulty
    let filtered = TRIVIA_QUESTIONS.filter((q) => {
      const matchRound = selectedRound === "all" ? true : q.round === selectedRound;
      const matchDiff = q.difficulty === selectedDifficulty;
      return matchRound && matchDiff;
    });

    // Shuffle questions to make it fresh
    filtered = filtered.sort(() => Math.random() - 0.5);

    // Limit to max 8 questions per quiz run to maintain excellent engagement
    return filtered.slice(0, 8);
  };

  const startTriviaQuiz = () => {
    const questions = prepareTriviaQuestions();
    if (questions.length === 0) {
      alert("Δεν βρέθηκαν ερωτήσεις για αυτά τα κριτήρια. Παρακαλώ επιλέξτε άλλη δυσκολία ή γύρο.");
      return;
    }

    setPlayMode("trivia");
    setTriviaQuestions(questions);
    setTriviaScore(0);
    setCorrectAnswersCount(0);
    setActiveTriviaQuestionIndex(0);
    setMatchedGod(null);
    setOracleResult(null);
    setOracleError(null);
    setGameState("quiz");
    setTimeLeft(30);
    setTotalTimeElapsed(0);
    
    if (isTotalTimerChallenge) {
      setTotalTimeLeft(90); // 90 seconds challenge
    }

    // Set up letters if first question is fill-in-the-blank
    const firstQ = questions[0];
    if (firstQ.type === "fill-in-the-blank") {
      setFillInInput("");
      setScrambledLetters(getScrambledLetters(firstQ.correctAnswer));
    }
  };

  // Tick mechanisms for Trivia Timer
  useEffect(() => {
    if (playMode === "trivia" && gameState === "quiz") {
      // Question 30s timer
      questionTimerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(questionTimerRef.current!);
            handleTriviaAnswerSubmit("", true); // Timeout
            return 0;
          }
          return prev - 1;
        });
        setTotalTimeElapsed((prev) => prev + 1);
      }, 1000);

      // Total quiz timer challenge
      if (isTotalTimerChallenge) {
        totalTimerRef.current = setInterval(() => {
          setTotalTimeLeft((prev) => {
            if (prev <= 1) {
              clearInterval(totalTimerRef.current!);
              clearInterval(questionTimerRef.current!);
              finishTriviaQuiz(true); // Terminate immediately
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    }

    return () => {
      if (questionTimerRef.current) clearInterval(questionTimerRef.current);
      if (totalTimerRef.current) clearInterval(totalTimerRef.current);
    };
  }, [playMode, gameState, activeTriviaQuestionIndex, isTotalTimerChallenge]);

  const handleTriviaAnswerSubmit = (answerText: string, isTimeout = false) => {
    // Clear the question timer
    if (questionTimerRef.current) clearInterval(questionTimerRef.current);

    const activeQ = triviaQuestions[activeTriviaQuestionIndex];
    let isCorrect = false;

    if (!isTimeout) {
      if (activeQ.type === "fill-in-the-blank") {
        isCorrect = normalizeGreek(answerText) === normalizeGreek(activeQ.correctAnswer);
      } else {
        isCorrect = answerText === activeQ.correctAnswer;
      }
    }

    let points = 0;
    if (isCorrect) {
      // Calculate score: base points + speed bonus
      const speedBonus = Math.max(0, timeLeft);
      points = activeQ.points + speedBonus;
      setTriviaScore((prev) => prev + points);
      setCorrectAnswersCount((prev) => prev + 1);
    }

    setLastAnswerWasCorrect(isCorrect);
    setLastUserAnswer(isTimeout ? "Ο Χρόνος Τελείωσε" : answerText || "Καμία Απάντηση");
    setPointsEarned(points);
    setGameState("reveal");
  };

  const proceedToNextTriviaQuestion = () => {
    if (activeTriviaQuestionIndex < triviaQuestions.length - 1) {
      const nextIdx = activeTriviaQuestionIndex + 1;
      setActiveTriviaQuestionIndex(nextIdx);
      setTimeLeft(30);
      setFillInInput("");
      
      const nextQ = triviaQuestions[nextIdx];
      if (nextQ.type === "fill-in-the-blank") {
        setScrambledLetters(getScrambledLetters(nextQ.correctAnswer));
      }
      setGameState("quiz");
    } else {
      finishTriviaQuiz(false);
    }
  };

  const finishTriviaQuiz = (isTimeoutForEntireQuiz = false) => {
    if (questionTimerRef.current) clearInterval(questionTimerRef.current);
    if (totalTimerRef.current) clearInterval(totalTimerRef.current);

    // Calculate maximum points possible
    const maxPoints = triviaQuestions.reduce((acc, q) => acc + q.points + 30, 0); // include max 30s bonus
    const ratio = maxPoints > 0 ? triviaScore / maxPoints : 0;

    // Set Olympian Rank
    let rank = "Θνητός (Mortal)";
    let rankDesc = "Ένας απλός ταξιδιώτης στον κόσμο των μύθων. Συνέχισε να μελετάς τα ιερά κείμενα.";

    if (ratio >= 0.8) {
      rank = "Ολύμπιος Θεός (Olympian Deity)";
      rankDesc = "Η γνώση σου αγγίζει την απόλυτη θέωση! Η θέση σου στο Συμβούλιο του Ολύμπου είναι εξασφαλισμένη.";
    } else if (ratio >= 0.6) {
      rank = "Ημίθεος (Demigod)";
      rankDesc = "Φέρεις το αίμα των αθανάτων. Οι άθλοι και οι γνώσεις σου θα υμνηθούν από τους ποιητές.";
    } else if (ratio >= 0.4) {
      rank = "Ήρωας (Hero)";
      rankDesc = "Ένας θνητός με εξαιρετική σοφία και θάρρος. Το όνομά σου θα γραφτεί στα άστρα.";
    }

    if (isTimeoutForEntireQuiz) {
      rank = "Εξόριστος των Ταρτάρων";
      rankDesc = "Ο χρόνος τελείωσε! Οι θεοί απέσυραν την εύνοιά τους προτού ολοκληρώσεις τις δοκιμασίες.";
    }

    setOlympianRank(rank);
    setOlympianRankDesc(rankDesc);

    // Dynamic Patron God assignment based on the round they completed
    let patronId = "zeus";
    if (selectedRound === "titans") patronId = "prometheus"; // Prometheus is custom
    else if (selectedRound === "heroes") patronId = "heracles"; // Heracles custom
    else if (selectedRound === "monsters") patronId = "poseidon";
    else if (selectedRound === "trojan-war") patronId = "athena";
    else {
      // Pick random god for Zeus/Hera/Apollo/Athena
      const pool = ["zeus", "athena", "apollo", "artemis", "poseidon"];
      patronId = pool[Math.floor(Math.random() * pool.length)];
    }

    const matched = GREEK_GODS[patronId] || GREEK_GODS.zeus;
    setMatchedGod(matched);
    setGameState("result");

    // Save to history list
    saveToHistory(patronId, true, triviaScore, maxPoints);
  };

  // --- DELPHI ORACLE INTEGRATION ---
  const consultOracle = async () => {
    if (!matchedGod) return;

    setIsLoadingOracle(true);
    setOracleError(null);

    // Compile trivia performance or personality summary for the Pythia's context
    let userAnswersSummary = "";
    if (playMode === "trivia") {
      userAnswersSummary = `Ολοκλήρωσε τη Μυθολογική Trivia Δοκιμασία με βαθμολογία ${triviaScore} πόντους, πετυχαίνοντας ${correctAnswersCount} σωστές απαντήσεις στις ${triviaQuestions.length} ερωτήσεις, σε δυσκολία ${selectedDifficulty} και στον γύρο "${selectedRound}". Έλαβε τον βαθμό: ${olympianRank}.`;
    } else {
      const summaryParts = userChoices.map((choice, index) => {
        const q = QUIZ_QUESTIONS[index];
        return `Στην ερώτηση "${q.text}" επέλεξε: "${choice.answerText}"`;
      });
      userAnswersSummary = summaryParts.join(" | ");
    }

    try {
      const response = await fetch("/api/oracle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          godName: matchedGod.name,
          godTitle: matchedGod.title,
          userAnswersSummary,
        }),
      });

      if (!response.ok) {
        throw new Error("Απέτυχε η επικοινωνία με τους Δελφούς.");
      }

      const data: OracleResult = await response.json();
      setOracleResult(data);

      // Update the latest item in history with this oracle
      if (history.length > 0) {
        updateHistoryWithOracle(history[0].id, data);
      }
    } catch (err: any) {
      console.error(err);
      setOracleError(err.message || "Οι θεοί είναι σιωπηλοί. Παρακαλώ δοκιμάστε ξανά αργότερα.");
    } finally {
      setIsLoadingOracle(false);
    }
  };

  // Clear past history
  const clearHistory = () => {
    localStorage.removeItem("greek_mythology_quiz_history");
    setHistory([]);
  };

  // Reset to trial menu
  const resetApp = () => {
    setPlayMode(null);
    setGameState("intro");
    setMatchedGod(null);
    setOracleResult(null);
    setOracleError(null);
  };

  // Scrambled button tap helper
  const handleLetterTap = (letter: string) => {
    setFillInInput((prev) => prev + letter);
  };

  return (
    <div className="min-h-screen bg-olympian-dark text-champagne flex flex-col justify-between font-sans selection:bg-gold/30 selection:text-gold relative overflow-x-hidden">
      
      {/* Play Store Ambient Clouds & Particle Stars Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_#1c1259_0%,_#0a0620_100%)] pointer-events-none" />
      
      {/* Subtle moving abstract light shapes to feel alive */}
      <div className="absolute top-10 left-10 w-[300px] h-[300px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute bottom-20 right-10 w-[250px] h-[250px] bg-purple-500/5 rounded-full blur-[100px] pointer-events-none animate-pulse" style={{ animationDuration: '6s' }} />

      {/* Decorative Floating Sparkles */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,255,255,0.025)_0%,_transparent_85%)] pointer-events-none" />

      {/* Header */}
      <header className="relative mt-4 mx-4 md:mx-8 py-4 px-6 border border-white/10 bg-warm-card/80 backdrop-blur-xl rounded-2xl z-30 game-card-shadow">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex flex-col cursor-pointer group" onClick={resetApp}>
            <span className="text-gold uppercase tracking-[0.25em] text-[9px] font-extrabold mb-0.5">
              THE OLYMPIAN TRIALS
            </span>
            <h1 className="text-lg sm:text-2xl font-black text-white group-hover:text-gold transition-colors font-serif tracking-wide">
              ΠΟΙΟΣ ΕΛΛΗΝΑΣ ΘΕΟΣ ΕΙΣΑΙ;
            </h1>
          </div>
          
          <div className="flex items-center gap-4">
            {gameState === "quiz" && playMode === "personality" && (
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-[9px] uppercase tracking-wider text-gold/80 font-extrabold">Πρόοδος</div>
                  <div className="text-xs text-champagne font-black">
                    {String(currentQuestionIndex + 1).padStart(2, "0")} <span className="opacity-40">/</span> {String(QUIZ_QUESTIONS.length).padStart(2, "0")}
                  </div>
                </div>
                <div className="w-16 sm:w-24 h-2.5 bg-olympian-dark/80 rounded-full border border-white/5 p-0.5 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-gold to-yellow-300 rounded-full transition-all duration-300"
                    style={{ width: `${((currentQuestionIndex + 1) / QUIZ_QUESTIONS.length) * 100}%` }}
                  />
                </div>
              </div>
            )}

            {gameState === "quiz" && playMode === "trivia" && (
              <div className="flex items-center gap-4 sm:gap-6">
                {/* Total Challenge Timer */}
                {isTotalTimerChallenge && (
                  <div className="flex items-center gap-1.5 px-3 py-1 bg-red-950/60 border-2 border-red-500/30 rounded-full">
                    <Hourglass size={12} className="text-red-400 animate-pulse" />
                    <span className="text-xs font-mono text-red-200 font-bold">
                      {totalTimeLeft}s
                    </span>
                  </div>
                )}

                {/* Question progress */}
                <div className="text-right">
                  <div className="text-[9px] uppercase tracking-wider text-gold/80 font-extrabold">Ερώτηση</div>
                  <div className="text-xs text-champagne font-black">
                    {activeTriviaQuestionIndex + 1} / {triviaQuestions.length}
                  </div>
                </div>

                {/* Score */}
                <div className="text-right">
                  <div className="text-[9px] uppercase tracking-wider text-gold/80 font-extrabold">Σκορ</div>
                  <div className="text-xs font-mono text-gold font-bold bg-gold/5 px-2.5 py-0.5 rounded-full border border-gold/25">
                    {triviaScore}
                  </div>
                </div>
              </div>
            )}

            {gameState !== "quiz" && (
              <div className="text-[10px] font-extrabold text-gold bg-gold/10 px-3 py-1 rounded-full border-2 border-gold/20 hidden sm:flex items-center gap-1">
                <Sparkles size={11} className="animate-pulse" />
                Delphi Oracle Active
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow flex items-center justify-center p-4 md:p-8 relative z-20">
        <AnimatePresence mode="wait">
          
          {/* 1. PATH TRIAL SELECTOR (INTRO) */}
          {gameState === "intro" && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.4 }}
              className="max-w-4xl w-full text-center space-y-8 py-6"
            >
              <div className="space-y-4">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold/10 border-2 border-gold/30 text-gold text-[10px] tracking-widest uppercase font-black"
                >
                  <Sparkles size={12} className="animate-pulse" />
                  <span>ΓΝΩΘΙ ΣΑΥΤΟΝ • ΓΝΩΡΙΣΕ ΤΟ ΠΕΠΡΩΜΕΝΟ ΣΟΥ</span>
                </motion.div>
                
                <h2 className="text-4xl md:text-6xl font-black text-white leading-tight font-serif tracking-wide">
                  Διάλεξε το Μυθολογικό <br />
                  <span className="text-gold drop-shadow-[0_2px_10px_rgba(255,209,59,0.2)]">σου Μονοπάτι</span>
                </h2>
                
                <p className="text-sm md:text-base text-champagne/80 max-w-xl mx-auto leading-relaxed font-sans font-light">
                  Οι χρυσές πύλες του Ολύμπου ανοίγουν. Διάλεξε αν θα ανακαλύψεις ποιος θεός κρύβεται στην ψυχή σου, ή αν θα αναμετρηθείς στις ιερούς δοκιμασίες γνώσεων.
                </p>
              </div>

              {/* Grid of paths */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto pt-4">
                {/* Personality Quiz Card */}
                <motion.div
                  whileHover={{ scale: 1.02, y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  className="border-2 border-indigo-500/25 bg-gradient-to-br from-warm-card to-indigo-950/50 p-6 md:p-8 rounded-3xl flex flex-col justify-between text-left space-y-6 transition-all group relative overflow-hidden cursor-pointer game-card-shadow hover:border-indigo-400/50"
                  onClick={startPersonalityQuiz}
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-all pointer-events-none" />
                  <div className="space-y-4">
                    <div className="p-3.5 bg-indigo-500/10 border-2 border-indigo-500/30 rounded-2xl w-fit text-indigo-300 group-hover:bg-indigo-500/20 group-hover:scale-110 transition-all">
                      <User size={28} className="stroke-[1.5]" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-xl md:text-2xl font-extrabold text-white group-hover:text-indigo-200 transition-colors">
                        Δοκιμασία Προσωπικότητας
                      </h3>
                      <p className="text-xs md:text-sm text-champagne/70 leading-relaxed font-light">
                        Απάντησε σε 8 ψυχολογικές ερωτήσεις χαρακτήρα για να βρεις ποιος θεός ή θεά του Ολύμπου καθορίζει το πνεύμα σου.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-indigo-300 font-extrabold pt-2">
                    <span>Ξεκίνα το Ταξίδι</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </motion.div>

                {/* Trivia Quiz Card */}
                <motion.div
                  whileHover={{ scale: 1.02, y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  className="border-2 border-gold/25 bg-gradient-to-br from-warm-card to-amber-950/30 p-6 md:p-8 rounded-3xl flex flex-col justify-between text-left space-y-6 transition-all group relative overflow-hidden cursor-pointer game-card-shadow hover:border-gold/50"
                  onClick={() => setGameState("setup")}
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-full blur-3xl group-hover:bg-gold/15 transition-all pointer-events-none" />
                  <div className="space-y-4">
                    <div className="p-3.5 bg-gold/10 border-2 border-gold/30 rounded-2xl w-fit text-gold group-hover:bg-gold/20 group-hover:scale-110 transition-all">
                      <BookOpen size={28} className="stroke-[1.5]" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="text-xl md:text-2xl font-extrabold text-white group-hover:text-gold transition-colors">
                        Μυθολογική Δοκιμασία Γνώσεων
                      </h3>
                      <p className="text-xs md:text-sm text-champagne/70 leading-relaxed font-light">
                        Δοκίμασε τις γνώσεις σου σε 5 θεματικούς γύρους, 3 επίπεδα δυσκολίας, με χρονόμετρο και διασκεδαστικές ερωτήσεις!
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-gold font-extrabold pt-2">
                    <span>Ρύθμιση Δοκιμασίας</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </motion.div>
              </div>

              {/* Daily Myth Card */}
              <DailyMyth />

              {/* History list inside Intro */}
              {history.length > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="max-w-xl mx-auto pt-8 border-t border-white/10"
                >
                  <div className="flex items-center justify-between text-xs font-extrabold text-gold/80 uppercase tracking-wider mb-4">
                    <span className="flex items-center gap-1.5">
                      <History size={14} />
                      Πρόσφατα Αποτελέσματα
                    </span>
                    <button
                      onClick={clearHistory}
                      className="hover:text-red-400 transition-colors cursor-pointer text-[11px] uppercase tracking-widest font-black"
                    >
                      Καθαρισμός
                    </button>
                  </div>

                  <div className="space-y-3">
                    {history.map((item) => {
                      const god = GREEK_GODS[item.godId];
                      if (!god) return null;
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between p-3.5 rounded-2xl bg-warm-card/80 border border-white/5 hover:border-gold/35 transition-all game-card-shadow"
                        >
                          <div className="flex items-center gap-3">
                            <div className={`p-2.5 rounded-xl bg-olympian-dark border border-white/10 ${god.accentColor}`}>
                              <Award size={18} className="stroke-[1.5]" />
                            </div>
                            <div className="text-left">
                              <h4 className="text-sm font-extrabold text-white">
                                {god.name}
                              </h4>
                              <p className="text-[10px] text-slate-400 font-mono">
                                {item.date} {item.roundName && `• ${item.roundName}`}
                              </p>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            {item.score !== undefined ? (
                              <div className="text-right">
                                <span className="text-xs font-black text-gold font-mono bg-gold/10 px-2 py-0.5 rounded-lg border border-gold/20">{item.score} π.</span>
                                <p className="text-[9px] text-slate-400 uppercase font-black tracking-widest mt-1">{item.difficulty}</p>
                              </div>
                            ) : (
                              <span className="text-[9px] text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full uppercase font-black tracking-widest">
                                Προσωπικότητα
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* 2. TRIVIA CONFIG SETUP DASHBOARD */}
          {gameState === "setup" && (
            <motion.div
              key="setup"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="max-w-4xl w-full text-center space-y-8 py-4"
            >
              <div className="space-y-3">
                <span className="text-gold uppercase tracking-[0.25em] text-xs font-black block bg-gold/10 px-4 py-1.5 rounded-full border border-gold/20 w-fit mx-auto">
                  ΡΥΘΜΙΣΗ ΜΥΘΟΛΟΓΙΚΗΣ TRIVIA ΔΟΚΙΜΑΣΙΑΣ
                </span>
                <h2 className="text-3xl md:text-5xl font-black text-white font-serif tracking-wide leading-tight">
                  Προετοίμασε τις <span className="text-gold drop-shadow-[0_2px_8px_rgba(255,209,59,0.2)]">Δοκιμασίες σου</span>
                </h2>
                <p className="text-xs md:text-sm text-champagne/70 max-w-md mx-auto font-sans font-light">
                  Επίλεξε τη θεματική ενότητα και το επίπεδο δυσκολίας. Οι θεοί απαιτούν απόλυτη συγκέντρωση και γρήγορα αντανακλαστικά!
                </p>
              </div>

              {/* Setup fields */}
              <div className="bg-warm-card border-2 border-gold/20 p-6 md:p-8 rounded-3xl max-w-3xl mx-auto text-left space-y-6 game-card-shadow glow-indigo relative">
                {/* 1. Theme Rounds Selection */}
                <div className="space-y-3">
                  <label className="text-[11px] uppercase tracking-widest text-gold font-extrabold font-sans flex items-center gap-1">
                    <Sparkles size={14} />
                    1. Θεματικός Γύρος (Themed Round)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {[
                      { id: "olympians", title: "Οι 12 Ολύμπιοι", icon: <Crown size={16} />, desc: "Ζευς, Ήρα, Αθηνά & οι άλλοι θεοί." },
                      { id: "titans", title: "Τιτάνες & Πρωταρχικοί", icon: <Globe size={16} />, desc: "Κρόνος, Γαία, Άτλας & Κοσμογονία." },
                      { id: "heroes", title: "Ήρωες των Θρύλων", icon: <Shield size={16} />, desc: "Ηρακλής, Οδυσσέας, Περσέας." },
                      { id: "monsters", title: "Τέρατα & Πλάσματα", icon: <Skull size={16} />, desc: "Κέρβερος, Σφίγγα, Χίμαιρα." },
                      { id: "trojan-war", title: "Ο Τρωικός Πόλεμος", icon: <Swords size={16} />, desc: "Αχιλλέας, Δούρειος Ίππος, Έκτορας." },
                      { id: "all", title: "Όλοι οι Γύροι", icon: <RefreshCw size={16} />, desc: "Διαδοχική ροή όλων των γύρων." }
                    ].map((round) => (
                      <button
                        key={round.id}
                        onClick={() => setSelectedRound(round.id as any)}
                        className={`p-3.5 rounded-2xl text-left border-2 transition-all flex flex-col justify-between cursor-pointer space-y-1.5 ${
                          selectedRound === round.id
                            ? "bg-gradient-to-br from-gold/20 to-amber-950/40 border-gold shadow-md shadow-gold/10 text-white"
                            : "bg-olympian-dark/40 border-white/5 text-champagne/80 hover:border-gold/30 hover:bg-olympian-dark/60"
                        }`}
                      >
                        <div className="flex items-center gap-2 font-serif font-bold text-sm">
                          <span className={selectedRound === round.id ? "text-white" : "text-gold"}>{round.icon}</span>
                          {round.title}
                        </div>
                        <p className="text-[10px] text-slate-400 font-sans leading-tight">
                          {round.desc}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Difficulty Level */}
                <div className="space-y-3">
                  <label className="text-[11px] uppercase tracking-widest text-gold font-extrabold font-sans flex items-center gap-1">
                    <Award size={14} />
                    2. Επίπεδο Δυσκολίας
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: "easy", title: "Εύκολο", desc: "Βασικοί θεοί & πασίγνωστοι μύθοι." },
                      { id: "medium", title: "Μεσαίο", desc: "Λεπτομέρειες για λιγότερο γνωστούς θεούς." },
                      { id: "hard", title: "Δύσκολο", desc: "Σπάνιες γενεαλογίες & σκοτεινοί μύθοι." }
                    ].map((diff) => (
                      <button
                        key={diff.id}
                        onClick={() => setSelectedDifficulty(diff.id as any)}
                        className={`p-3 rounded-2xl text-left border-2 transition-all cursor-pointer ${
                          selectedDifficulty === diff.id
                            ? "bg-gradient-to-br from-indigo-500/20 to-purple-950/40 border-indigo-500 text-white shadow-md shadow-indigo-500/10"
                            : "bg-olympian-dark/40 border-white/5 text-champagne/80 hover:border-gold/30 hover:bg-olympian-dark/60"
                        }`}
                      >
                        <div className="font-serif font-bold text-sm">{diff.title}</div>
                        <p className="text-[9px] text-slate-400 font-sans mt-1 leading-tight hidden sm:block">
                          {diff.desc}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Extra Timer Challenge Option */}
                <div className="flex items-center justify-between p-4 bg-olympian-dark/60 border border-white/5 rounded-2xl">
                  <div className="space-y-1 text-left max-w-[80%]">
                    <div className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-1.5">
                      <Flame size={14} className="text-orange-400 animate-pulse" />
                      Πρόκληση Συνολικού Χρόνου (Total Timer Challenge)
                    </div>
                    <p className="text-[10px] text-slate-400 font-sans leading-tight">
                      Ενεργοποίησε ένα γενικό όριο 90 δευτερολέπτων για ολόκληρο το κουίζ για μια πραγματική δοκιμασία ταχύτητας!
                    </p>
                  </div>
                  <button
                    onClick={() => setIsTotalTimerChallenge(!isTotalTimerChallenge)}
                    className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 focus:outline-none cursor-pointer ${
                      isTotalTimerChallenge ? "bg-gold" : "bg-white/10"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-olympian-dark transition-transform duration-200 ${
                        isTotalTimerChallenge ? "translate-x-6" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
                <button
                  onClick={resetApp}
                  className="px-8 py-3.5 btn-3d-outline font-sans uppercase text-xs tracking-widest transition-colors cursor-pointer w-full sm:w-auto"
                >
                  Πίσω στην Αρχική
                </button>
                <button
                  onClick={startTriviaQuiz}
                  className="px-10 py-3.5 btn-3d-gold text-olympian-dark font-sans uppercase text-xs tracking-widest font-black cursor-pointer flex items-center justify-center gap-2 w-full sm:w-auto"
                >
                  Έναρξη Δοκιμασίας
                  <ArrowRight size={14} />
                </button>
              </div>
            </motion.div>
          )}

          {/* 3. ACTIVE QUIZ GAMEPLAY (DUAL MODE) */}
          {gameState === "quiz" && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3 }}
              className="max-w-4xl w-full py-4 flex flex-col items-center space-y-6"
            >
              {/* Question Header & Timers */}
              <div className="w-full max-w-3xl flex flex-col items-center text-center space-y-4">
                {playMode === "trivia" && (
                  <div className="flex items-center gap-2.5">
                    <span className="text-[9px] uppercase tracking-wider px-3.5 py-1 bg-gold/10 border-2 border-gold/30 rounded-full text-gold font-black font-sans">
                      {selectedRound === "all" ? "Όλοι οι Γύροι" : triviaQuestions[activeTriviaQuestionIndex].round.toUpperCase()}
                    </span>
                    <span className="text-[9px] uppercase tracking-wider px-3.5 py-1 bg-white/5 border border-white/10 rounded-full text-champagne/80 font-black font-sans">
                      {selectedDifficulty.toUpperCase()}
                    </span>
                  </div>
                )}

                <div className="relative">
                  <span className="text-gold font-extrabold text-sm uppercase tracking-wider font-sans block">
                    Ερώτηση {playMode === "trivia" ? activeTriviaQuestionIndex + 1 : currentQuestionIndex + 1}
                  </span>
                  
                  {/* Dynamic countdown visualizer for question (Trivia mode only) */}
                  {playMode === "trivia" && (
                    <div className="flex items-center gap-1.5 mt-2 justify-center">
                      <Timer size={14} className={timeLeft < 10 ? "text-red-400 animate-pulse" : "text-gold"} />
                      <span className={`text-xs font-mono font-extrabold ${timeLeft < 10 ? "text-red-400" : "text-gold"}`}>
                        {timeLeft} δευτερόλεπτα
                      </span>
                    </div>
                  )}
                </div>

                <motion.h3
                  key={playMode === "trivia" ? activeTriviaQuestionIndex : currentQuestionIndex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-2xl md:text-4xl font-extrabold text-white leading-tight font-serif tracking-wide px-4"
                >
                  {playMode === "trivia"
                    ? triviaQuestions[activeTriviaQuestionIndex].text
                    : QUIZ_QUESTIONS[currentQuestionIndex].text}
                </motion.h3>

                {/* Progress bar */}
                {playMode === "trivia" && (
                  <div className="w-full max-w-md h-3.5 bg-olympian-dark border border-white/5 rounded-full p-0.5 overflow-hidden mt-2">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ${
                        timeLeft < 10 ? "bg-gradient-to-r from-red-600 to-red-400" : "bg-gradient-to-r from-gold to-yellow-300"
                      }`}
                      style={{ width: `${(timeLeft / 30) * 100}%` }}
                    />
                  </div>
                )}
              </div>

              {/* 3A. PERSONALITY QUIZ SELECTIONS */}
              {playMode === "personality" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full max-w-4xl pt-4">
                  {QUIZ_QUESTIONS[currentQuestionIndex].answers.map((answer, index) => (
                    <motion.button
                      key={answer.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => handlePersonalitySelect(answer.id, answer.text, answer.scores)}
                      className="group cursor-pointer border-2 border-white/10 bg-warm-card p-6 rounded-3xl hover:bg-gradient-to-br hover:from-indigo-600/20 hover:to-purple-950/40 hover:border-indigo-500 transition-all duration-300 flex flex-col gap-2.5 text-left w-full relative game-card-shadow active:scale-[0.98]"
                    >
                      <span className="text-indigo-300 font-sans text-[10px] uppercase tracking-widest font-extrabold">
                        Επιλογή {String.fromCharCode(65 + index)}
                      </span>
                      <p className="text-base text-champagne group-hover:text-white transition-colors font-sans leading-relaxed">
                        {answer.text}
                      </p>
                    </motion.button>
                  ))}
                </div>
              )}

              {/* 3B. TRIVIA QUIZ INPUTS (BY QUESTION TYPE) */}
              {playMode === "trivia" && (
                <div className="w-full max-w-2xl pt-2">
                  
                  {/* MULTIPLE CHOICE TYPE */}
                  {triviaQuestions[activeTriviaQuestionIndex].type === "multiple-choice" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {triviaQuestions[activeTriviaQuestionIndex].options?.map((option, idx) => (
                        <motion.button
                          key={option}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          onClick={() => handleTriviaAnswerSubmit(option)}
                          className="group cursor-pointer border-2 border-white/10 bg-warm-card p-5 rounded-3xl hover:bg-gradient-to-br hover:from-indigo-600/20 hover:to-purple-950/40 hover:border-indigo-500 transition-all text-left w-full relative game-card-shadow active:scale-[0.98]"
                        >
                          <span className="text-indigo-300 font-sans text-[10px] uppercase tracking-wider font-black block mb-1">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="text-base text-champagne group-hover:text-white font-sans font-medium">
                            {option}
                          </span>
                        </motion.button>
                      ))}
                    </div>
                  )}

                  {/* TRUE / FALSE TYPE */}
                  {triviaQuestions[activeTriviaQuestionIndex].type === "true-false" && (
                    <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                      {["Σωστό", "Λάθος"].map((option) => (
                        <button
                          key={option}
                          onClick={() => handleTriviaAnswerSubmit(option)}
                          className={`p-6 border-2 rounded-3xl text-center font-sans font-extrabold text-lg transition-all cursor-pointer game-card-shadow active:scale-95 ${
                            option === "Σωστό"
                              ? "border-green-500/30 bg-green-950/20 text-green-200 hover:bg-green-500 hover:text-olympian-dark hover:border-green-400"
                              : "border-red-500/30 bg-red-950/20 text-red-200 hover:bg-red-500 hover:text-white hover:border-red-400"
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* FILL IN THE BLANK TYPE */}
                  {triviaQuestions[activeTriviaQuestionIndex].type === "fill-in-the-blank" && (
                    <div className="space-y-6 max-w-lg mx-auto text-center">
                      <div className="flex gap-2.5 justify-center">
                        <input
                          type="text"
                          value={fillInInput}
                          onChange={(e) => setFillInInput(e.target.value)}
                          placeholder="Πληκτρολόγησε την απάντηση..."
                          className="w-full bg-olympian-dark/90 border-2 border-gold/30 rounded-2xl px-4 py-3 text-white text-center font-sans text-lg focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20"
                        />
                        <button
                          onClick={() => handleTriviaAnswerSubmit(fillInInput)}
                          className="px-6 py-3 btn-3d-gold text-olympian-dark font-sans uppercase text-xs font-black tracking-widest cursor-pointer"
                        >
                          Υποβολη
                        </button>
                      </div>

                      {/* Scrambled letter helpers for elegant screen tap typing */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-gold/80 font-black font-sans px-1">
                          <span>Βοηθός Γραφής</span>
                          <button
                            onClick={() => setFillInInput("")}
                            className="hover:text-red-400 font-extrabold transition-colors cursor-pointer"
                          >
                            Καθαρισμος
                          </button>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 justify-center bg-warm-card/60 border border-white/5 p-4 rounded-2xl game-card-shadow">
                          {scrambledLetters.map((letter, idx) => (
                            <button
                              key={`${letter}-${idx}`}
                              onClick={() => handleLetterTap(letter)}
                              className="w-10 h-10 bg-olympian-dark border-2 border-white/10 rounded-xl text-sm font-black text-white hover:border-gold hover:bg-gold/15 hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center justify-center font-sans"
                            >
                              {letter}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              )}
            </motion.div>
          )}

          {/* 4. ANSWER REVEAL SCREEN (Trivia mode only) */}
          {gameState === "reveal" && playMode === "trivia" && (
            <motion.div
              key="reveal"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-2xl w-full py-8"
            >
              <div
                className={`border-2 p-8 rounded-3xl bg-warm-card text-center space-y-6 game-card-shadow relative overflow-hidden ${
                  lastAnswerWasCorrect
                    ? "border-green-500/40 glow-green"
                    : "border-red-500/40 glow-red"
                }`}
              >
                {/* Visual Accent Lights */}
                <div
                  className={`absolute top-0 inset-x-0 h-[4px] ${
                    lastAnswerWasCorrect ? "bg-green-500" : "bg-red-500"
                  }`}
                />

                <div className="space-y-3">
                  <div className="flex justify-center">
                    {lastAnswerWasCorrect ? (
                      <motion.div 
                        animate={{ scale: [1, 1.15, 1] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        className="p-4 bg-green-500/10 text-green-400 rounded-2xl border-2 border-green-500/20"
                      >
                        <CheckCircle size={44} className="stroke-[1.5]" />
                      </motion.div>
                    ) : (
                      <motion.div 
                        animate={{ rotate: [-3, 3, -3] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        className="p-4 bg-red-500/10 text-red-400 rounded-2xl border-2 border-red-500/20"
                      >
                        <XCircle size={44} className="stroke-[1.5]" />
                      </motion.div>
                    )}
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-serif font-black text-white">
                    {lastAnswerWasCorrect ? "Σωστή Απάντηση! 🎉" : "Λανθασμένη Απάντηση 🏺"}
                  </h3>

                  <p className="text-[10px] text-gold/80 uppercase tracking-widest font-sans font-black">
                    Η δική σου απάντηση: <span className="text-white italic">"{lastUserAnswer || "—"}"</span>
                  </p>
                </div>

                {/* Score gained */}
                <div className="p-3.5 bg-olympian-dark/70 rounded-2xl inline-block px-8 border border-white/5 shadow-inner">
                  {lastAnswerWasCorrect ? (
                    <span className="text-green-300 font-sans font-black text-xs uppercase tracking-wider">
                      +{pointsEarned} Πόντοι (+{timeLeft}s μπόνους ταχύτητας)
                    </span>
                  ) : (
                    <span className="text-red-300 font-sans font-black text-xs uppercase tracking-wider">
                      0 Πόντοι (Σωστή απάντηση: {triviaQuestions[activeTriviaQuestionIndex].correctAnswer})
                    </span>
                  )}
                </div>

                {/* Lore / Mythological Explanation */}
                <div className="space-y-3 pt-4 text-left border-t border-white/10">
                  <span className="text-gold font-sans text-[10px] uppercase tracking-widest font-black flex items-center gap-1.5">
                    <Info size={12} />
                    ΜΥΘΟΛΟΓΙΚΟ ΔΙΔΑΓΜΑ
                  </span>
                  <p className="text-sm md:text-base text-champagne/90 italic leading-relaxed font-sans bg-olympian-dark/40 p-4 rounded-2xl border border-white/5">
                    {triviaQuestions[activeTriviaQuestionIndex].explanation}
                  </p>
                </div>

                {/* Action Button */}
                <button
                  onClick={proceedToNextTriviaQuestion}
                  className="w-full sm:w-auto px-12 py-3.5 btn-3d-gold text-olympian-dark font-sans uppercase text-xs font-black tracking-widest cursor-pointer flex items-center justify-center gap-2 mx-auto mt-2"
                >
                  {activeTriviaQuestionIndex < triviaQuestions.length - 1 ? "Επομενη Ερωτηση" : "Ολοκληρωση Δοκιμασιας"}
                  <ArrowRight size={14} />
                </button>
              </div>
            </motion.div>
          )}

          {/* 5. RESULTS SCREEN (DUAL MODE MATCHES) */}
          {gameState === "result" && matchedGod && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="w-full py-4 flex flex-col items-center space-y-8"
            >
              <div className="text-center space-y-3">
                <span className="text-xs uppercase tracking-[0.3em] text-gold font-extrabold block">
                  ΤΟ ΤΑΞΙΔΙ ΟΛΟΚΛΗΡΩΘΗΚΕ
                </span>
                
                {playMode === "trivia" ? (
                  <div className="space-y-1.5">
                    <h3 className="text-3xl md:text-5xl font-black text-white font-serif tracking-wide">
                      Trivia Αποτέλεσμα: <span className="text-gold drop-shadow-[0_2px_10px_rgba(255,209,59,0.3)]">{triviaScore}</span> πόντοι
                    </h3>
                    <p className="text-xs uppercase tracking-widest text-champagne/80 font-sans font-bold bg-white/5 px-4 py-1 rounded-full border border-white/5 w-fit mx-auto">
                      Σωστές Απαντήσεις: {correctAnswersCount} / {triviaQuestions.length}
                    </p>
                  </div>
                ) : (
                  <h3 className="text-3xl md:text-4xl font-black text-white font-serif tracking-wide">
                    Το Πνεύμα σου Αποκαλύφθηκε!
                  </h3>
                )}
              </div>

              {/* Olympian Rank Card */}
              <div className="bg-gradient-to-br from-warm-card to-olympian-dark border-2 border-gold/20 max-w-3xl w-full p-6 rounded-3xl flex flex-col sm:flex-row items-center gap-6 game-card-shadow glow-gold relative overflow-hidden">
                <div className="p-4 bg-gold/15 border-2 border-gold/30 rounded-2xl text-gold">
                  <Trophy size={32} className="stroke-[1.5] animate-bounce" />
                </div>
                <div className="text-left space-y-1.5 flex-1">
                  <span className="text-[9px] uppercase tracking-widest text-gold font-black font-sans block">
                    ΒΑΘΜΟΣ ΔΟΚΙΜΑΣΙΑΣ
                  </span>
                  <h4 className="text-xl sm:text-2xl font-serif font-black text-white">
                    {olympianRank}
                  </h4>
                  <p className="text-xs sm:text-sm text-champagne/70 font-sans leading-relaxed font-light">
                    {olympianRankDesc}
                  </p>
                </div>
              </div>

              {/* Deity visualizer */}
              <div className="w-full flex flex-col items-center space-y-4">
                <span className="text-xs font-sans text-gold uppercase tracking-[0.2em] font-extrabold bg-gold/5 px-3 py-1 rounded-full border border-gold/10">
                  {playMode === "trivia" ? "Ο ΠΡΟΣΤΑΤΗΣ ΘΕΟΣ ΣΟΥ" : "Ο ΘΕΟΣ ΠΟΥ ΚΡΥΒΕΙΣ ΜΕΣΑ ΣΟΥ"}
                </span>
                <DeityCard
                  god={matchedGod}
                  onConsultOracle={consultOracle}
                  isLoadingOracle={isLoadingOracle}
                  hasConsulted={oracleResult !== null}
                />
              </div>

              {/* Error display if Oracle fails */}
              {oracleError && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full max-w-2xl p-4 rounded-2xl bg-red-950/20 border border-red-500/30 text-red-300 flex items-start gap-3"
                >
                  <AlertCircle className="flex-shrink-0 text-red-400 mt-0.5" size={18} />
                  <div className="space-y-1 text-left text-sm font-sans">
                    <p className="font-bold">Σφάλμα Μαντείου</p>
                    <p>{oracleError}</p>
                    <button
                      onClick={consultOracle}
                      className="mt-2 text-xs font-bold text-red-400 hover:text-white flex items-center gap-1.5 cursor-pointer underline decoration-dotted"
                    >
                      <RefreshCw size={12} />
                      Προσπάθεια ξανά
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Oracle display if consultation completed */}
              {oracleResult && (
                <OracleSection
                  oracle={oracleResult}
                  god={matchedGod}
                  onRestart={resetApp}
                />
              )}

              {/* Return to trial menu buttons */}
              {!oracleResult && !isLoadingOracle && (
                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={resetApp}
                    className="px-8 py-3.5 btn-3d-gold text-olympian-dark font-sans uppercase text-xs font-black tracking-widest cursor-pointer"
                  >
                    Νεα Δοκιμασια
                  </button>
                </div>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="relative py-8 px-4 border-t border-white/5 bg-olympian-dark/95 text-center text-xs text-slate-500 z-30 font-sans">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4 text-[9px] uppercase tracking-[0.2em]">
          <span>© 2026 Ποιος Έλληνας Θεός Είσαι; • Ancient Wisdom Trials</span>
          <span>Delphi Engine v3.5 • Play Store Optimized</span>
        </div>
      </footer>
    </div>
  );
}

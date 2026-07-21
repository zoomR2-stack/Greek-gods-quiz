/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type QuestionType = "multiple-choice" | "true-false" | "fill-in-the-blank";

export interface TriviaQuestion {
  id: string;
  round: "olympians" | "titans" | "heroes" | "monsters" | "trojan-war";
  difficulty: "easy" | "medium" | "hard";
  type: QuestionType;
  text: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  points: number;
}

export interface Answer {
  id: string;
  text: string;
  scores: { [godId: string]: number }; // Points given to each god ID for choosing this answer
}

export interface Question {
  id: number;
  text: string;
  category: string;
  answers: Answer[];
}

export interface God {
  id: string;
  name: string;
  title: string;
  element: string;
  symbol: string;
  traits: string[];
  description: string;
  detailedDescription: string;
  iconName: string; // references lucide-react icon
  colorClass: string; // background glow color
  borderColorClass: string; // border outline
  accentColor: string; // text/accent color
}

export interface OracleResult {
  prophecy: string;
  divineBlessing: string;
  modernPath: string;
}

export interface QuizHistoryItem {
  id: string;
  date: string;
  godId: string;
  score?: number;
  maxScore?: number;
  difficulty?: string;
  roundName?: string;
  oracle?: OracleResult;
}

export interface DailyMyth {
  title: string;
  fact: string;
  deityAssociation: string;
  moralOrInsight: string;
}

/** Core domain types for ISP AI Learning Agent */

export type Lang = "fa" | "en";

export interface Topic {
  id: string;
  fa: string;
  en: string;
  descFa: string;
  descEn: string;
  ovFa: string;
  ovEn: string;
  hrs: number;
  vFa: string;
  vEn: string;
  wsFa: string;
  wsEn: string;
  prFa: string;
  prEn: string;
}

export interface Module {
  titleFa: string;
  titleEn: string;
  topics: Topic[];
}

export interface Level {
  id: string;
  titleFa: string;
  titleEn: string;
  icon: string;
  diagram: string | null;
  modules: Module[];
}

export interface TopicWithMeta extends Topic {
  levelId: string;
  levelFa: string;
  levelEn: string;
  modFa: string;
  modEn: string;
}

export interface LevelProgress {
  total: number;
  done: number;
  pct: number;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizScore {
  correct: number;
  total: number;
  pct: number;
  at: number;
}

export interface ProgressState {
  completed: Record<string, boolean>;
  reminders: Record<string, string>;
  notes: Record<string, string>;
  history: Record<string, number>;
  quizScores: Record<string, QuizScore>;
  dark: boolean;
  lang: Lang;
}

export type AgentMode =
  | "explain"
  | "commands"
  | "realworld"
  | "troubleshoot"
  | "quiz";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AiChatRequest {
  messages: ChatMessage[];
  mode?: AgentMode;
  topicId?: string;
  lang?: Lang;
  openrouterKey?: string;
  kiloModel?: string;
}

export interface AiChatResponse {
  text: string;
  provider: string | null;
}

export interface AiQuizRequest {
  topicId: string;
  count?: number;
  lang?: Lang;
  openrouterKey?: string;
  kiloModel?: string;
}

export interface AiQuizResponse {
  questions: QuizQuestion[] | null;
  provider: string | null;
  error?: string;
}

export interface AiConfig {
  openrouterKey: string;
  openrouterModel: string;
  kiloModel: string;
}

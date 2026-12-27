export type JlptLevel = 5 | 4 | 3 | 2 | 1;

export type JlptSlug = "n5" | "n4" | "n3" | "n2" | "n1";

export type ProgressStatus = "new" | "learning" | "mastered";

export type StudyMode = "random" | "sequential" | "review";

export type LanguageCode = "en" | "id";

export interface KanjiDetail {
  character: string;
  meanings: string[];
  onyomi: string[];
  kunyomi: string[];
  strokeCount: number | null;
  jlptLevel: JlptLevel | null;
  schoolGrade: number | null;
  unicode: string | null;
}

export interface KanjiWordExample {
  written: string;
  pronounced: string;
  meanings: string[];
  isCommon: boolean;
}

export interface UserKanjiProgress {
  character: string;
  jlptLevel: JlptLevel;
  status: ProgressStatus;
  masteredAt: string | null;
  updatedAt: string;
}

export interface StudySessionItem {
  character: string;
  result: "known" | "unknown";
}

export interface StudySession {
  id: string;
  jlptLevel: JlptLevel;
  mode: StudyMode;
  totalCards: number;
  knownCount: number;
  unknownCount: number;
  startedAt: string;
  completedAt: string | null;
  items?: StudySessionItem[];
}

export interface ActivityEntry {
  id: string;
  type: "status_change" | "session_completed" | "reset";
  character?: string;
  jlptLevel?: JlptLevel;
  status?: ProgressStatus;
  summary?: string;
  timestamp: string;
}

export interface UserSettings {
  displayName: string;
  email: string;
  language: LanguageCode;
  defaultMode: StudyMode;
  defaultSessionSize: number; // 0 means all
  showKeyboardHints: boolean;
  showExampleVocab: boolean;
  showStrokeHint: boolean;
  isAuthenticated: boolean;
}

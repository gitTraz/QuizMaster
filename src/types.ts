export enum Difficulty {
  EASY = 'Facile',
  MEDIUM = 'Moyen',
  HARD = 'Difficile'
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface Quiz {
  category: string;
  difficulty: Difficulty;
  questions: Question[];
}

export interface UserProgress {
  category: string;
  difficulty: Difficulty;
  highScore: number;
  totalAttempts: number;
}

export interface UserStats {
  totalXp: number;
  streak: number;
  lastPlayDate: number | null;
  totalCorrectAnswers: number;
  totalQuestionsAnswered: number;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  iconName: string;
  color: string;
}

export interface UserBadge {
  badgeId: string;
  unlockedAt: number;
}

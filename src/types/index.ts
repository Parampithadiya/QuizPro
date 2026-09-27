export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  contact?: string;
  username?: string;
  password?: string;
  email: string;
  role: UserRole;
  avatar: string;
  createdAt: string;
  status: 'active' | 'suspended';
}

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctOptionIndex: number;
  explanation?: string;
  points: number;
}

export interface QuizCategory {
  id: string;
  name: string;
  description: string;
  icon: string; // lucide icon identifier
  color: string; // Tailwind color class or hex
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  difficulty: Difficulty;
  timeLimitMinutes: number;
  questions: Question[];
  createdByUserId: string;
  createdByName: string;
  createdAt: string;
  isPublished: boolean;
  passingScorePercentage: number;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  quizTitle: string;
  categoryId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userAnswers: Record<string, number>; // questionId -> selectedOptionIndex
  flaggedQuestions: string[]; // questionId[]
  score: number; // total points earned
  maxScore: number;
  percentage: number;
  passed: boolean;
  timeTakenSeconds: number;
  cheatingIncidents: {
    tabSwitches: number;
    fullscreenExits: number;
    copyAttempts: number;
  };
  completedAt: string;
}

export interface LeaderboardEntry {
  userId: string;
  userName: string;
  userAvatar: string;
  userEmail: string;
  totalPoints: number;
  quizzesTaken: number;
  quizzesPassed: number;
  averageAccuracy: number;
  rank?: number;
}

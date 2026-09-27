import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { Quiz, QuizCategory, QuizAttempt, LeaderboardEntry } from '../types';
import { useAuth } from './AuthContext';
import { mySqlDb } from '../db/mysql';

interface QuizContextType {
  categories: QuizCategory[];
  quizzes: Quiz[];
  attempts: QuizAttempt[];
  addQuiz: (quiz: Omit<Quiz, 'id' | 'createdAt' | 'createdByUserId' | 'createdByName'>) => Quiz;
  updateQuiz: (quizId: string, updated: Partial<Quiz>) => void;
  deleteQuiz: (quizId: string) => void;
  togglePublishQuiz: (quizId: string) => void;
  addCategory: (category: Omit<QuizCategory, 'id'>) => QuizCategory;
  updateCategory: (categoryId: string, updated: Partial<QuizCategory>) => void;
  deleteCategory: (categoryId: string) => boolean;
  recordAttempt: (attemptData: Omit<QuizAttempt, 'id' | 'completedAt'>) => QuizAttempt;
  getQuizAttempts: (quizId: string) => QuizAttempt[];
  getUserAttempts: (userId: string) => QuizAttempt[];
  globalLeaderboard: LeaderboardEntry[];
  getQuizLeaderboard: (quizId: string) => QuizAttempt[];
  getCategoryById: (categoryId: string) => QuizCategory | undefined;
  getQuizById: (quizId: string) => Quiz | undefined;
  refreshFromDb: () => void;
}

const QuizContext = createContext<QuizContextType | undefined>(undefined);

export const QuizProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser, users } = useAuth();

  const [categories, setCategories] = useState<QuizCategory[]>(() => mySqlDb.getCategories());
  const [quizzes, setQuizzes] = useState<Quiz[]>(() => mySqlDb.getQuizzes());
  const [attempts, setAttempts] = useState<QuizAttempt[]>(() => mySqlDb.getAttempts());

  const refreshFromDb = useCallback(() => {
    setCategories(mySqlDb.getCategories());
    setQuizzes(mySqlDb.getQuizzes());
    setAttempts(mySqlDb.getAttempts());
  }, []);

  const addQuiz = (quizData: Omit<Quiz, 'id' | 'createdAt' | 'createdByUserId' | 'createdByName'>): Quiz => {
    const newQuiz: Quiz = {
      ...quizData,
      id: 'quiz_' + Date.now(),
      createdAt: new Date().toISOString(),
      createdByUserId: currentUser?.id || 'guest',
      createdByName: currentUser?.name || 'Anonymous Creator',
      isPublished: quizData.isPublished ?? true
    };

    mySqlDb.addQuiz(newQuiz);
    refreshFromDb();
    return newQuiz;
  };

  const updateQuiz = (quizId: string, updated: Partial<Quiz>) => {
    mySqlDb.updateQuiz(quizId, updated);
    refreshFromDb();
  };

  const deleteQuiz = (quizId: string) => {
    mySqlDb.deleteQuiz(quizId);
    refreshFromDb();
  };

  const togglePublishQuiz = (quizId: string) => {
    const target = quizzes.find(q => q.id === quizId);
    if (target) {
      mySqlDb.updateQuiz(quizId, { isPublished: !target.isPublished });
      refreshFromDb();
    }
  };

  const addCategory = (categoryData: Omit<QuizCategory, 'id'>): QuizCategory => {
    const newCategory: QuizCategory = {
      ...categoryData,
      id: 'cat_' + Date.now()
    };
    mySqlDb.addCategory(newCategory);
    refreshFromDb();
    return newCategory;
  };

  const updateCategory = (categoryId: string, updated: Partial<QuizCategory>) => {
    mySqlDb.updateCategory(categoryId, updated);
    refreshFromDb();
  };

  const deleteCategory = (categoryId: string): boolean => {
    const success = mySqlDb.deleteCategory(categoryId);
    if (success) {
      refreshFromDb();
    }
    return success;
  };

  const recordAttempt = (attemptData: Omit<QuizAttempt, 'id' | 'completedAt'>): QuizAttempt => {
    const newAttempt: QuizAttempt = {
      ...attemptData,
      id: 'attempt_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      completedAt: new Date().toISOString()
    };

    mySqlDb.addAttempt(newAttempt);
    refreshFromDb();
    return newAttempt;
  };

  const getQuizAttempts = (quizId: string) => {
    return attempts.filter(a => a.quizId === quizId);
  };

  const getUserAttempts = (userId: string) => {
    return attempts.filter(a => a.userId === userId);
  };

  const getCategoryById = (categoryId: string) => {
    return categories.find(c => c.id === categoryId);
  };

  const getQuizById = (quizId: string) => {
    return quizzes.find(q => q.id === quizId);
  };

  // Requirement: Admins strictly excluded from leaderboard!
  const globalLeaderboard = useMemo<LeaderboardEntry[]>(() => {
    return mySqlDb.getGlobalLeaderboard();
  }, [attempts, users]);

  // Requirement: Admins strictly excluded from quiz-specific leaderboards!
  const getQuizLeaderboard = useCallback((quizId: string) => {
    return mySqlDb.getQuizLeaderboard(quizId);
  }, [attempts, users]);

  return (
    <QuizContext.Provider
      value={{
        categories,
        quizzes,
        attempts,
        addQuiz,
        updateQuiz,
        deleteQuiz,
        togglePublishQuiz,
        addCategory,
        updateCategory,
        deleteCategory,
        recordAttempt,
        getQuizAttempts,
        getUserAttempts,
        globalLeaderboard,
        getQuizLeaderboard,
        getCategoryById,
        getQuizById,
        refreshFromDb
      }}
    >
      {children}
    </QuizContext.Provider>
  );
};

export const useQuiz = () => {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error('useQuiz must be used within a QuizProvider');
  }
  return context;
};

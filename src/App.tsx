/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider, useToast } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { QuizProvider, useQuiz } from './context/QuizContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { QuizCard } from './components/quiz/QuizCard';
import { QuizInstructionsModal } from './components/quiz/QuizInstructionsModal';
import { ActiveQuizView } from './components/quiz/ActiveQuizView';
import { QuizResultView } from './components/quiz/QuizResultView';
import { QuizCreator } from './components/quiz/QuizCreator';
import { LeaderboardView } from './components/leaderboard/LeaderboardView';
import { AdminPanel } from './components/admin/AdminPanel';
import { AuthModal } from './components/auth/AuthModal';
import { Quiz, QuizAttempt } from './types';
import { 
  Search, 
  Sparkles, 
  PlusCircle, 
  Trophy, 
  ShieldCheck, 
  HelpCircle, 
  ArrowRight,
  SlidersHorizontal,
  Flame,
  CheckCircle2
} from 'lucide-react';
import { CategoryIcon } from './components/common/CategoryIcon';

function MainAppContent() {
  const { currentUser, isAdmin } = useAuth();
  const { quizzes, categories, attempts, getQuizById, getCategoryById, recordAttempt } = useQuiz();
  const { toast } = useToast();

  // Navigation views: 'quizzes' | 'leaderboard' | 'create-quiz' | 'admin' | 'active-quiz' | 'result'
  const [currentView, setCurrentView] = useState<string>(() => {
    return isAdmin ? 'admin' : 'quizzes';
  });
  
  // When an admin logs in, ensure they are placed directly into the admin panel.
  // When user is not an admin, they should not be on the admin panel.
  // When signing out, users are redirected back to the home page ('quizzes').
  useEffect(() => {
    if (isAdmin) {
      if (currentView !== 'admin') {
        setCurrentView('admin');
      }
    } else {
      if (currentView === 'admin') {
        setCurrentView('quizzes');
      }
    }
  }, [isAdmin, currentUser]);

  // Auth modal state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  // Quiz taking state
  const [selectedQuizForInstructions, setSelectedQuizForInstructions] = useState<Quiz | null>(null);
  const [pendingQuizToStart, setPendingQuizToStart] = useState<Quiz | null>(null);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [lastAttempt, setLastAttempt] = useState<QuizAttempt | null>(null);

  // Filters for Quiz catalog
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [selectedDifficultyFilter, setSelectedDifficultyFilter] = useState<string>('all');

  // Handle navigation
  const handleNavigate = (view: string) => {
    // Admins can ONLY access the admin panel; they cannot browse the quiz website
    if (isAdmin) {
      setCurrentView('admin');
      return;
    }

    // If regular user attempts to access admin panel
    if (view === 'admin' && !isAdmin) {
      setCurrentView('quizzes');
      return;
    }
    setCurrentView(view);
  };

  const handleOpenAuth = (mode: 'login' | 'signup' = 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  // Start Quiz Flow - Requires Sign In
  const handleSelectQuizToStart = (quiz: Quiz) => {
    if (!currentUser) {
      setPendingQuizToStart(quiz);
      toast.warning('Please sign in or register to take this assessment.', 'Sign In Required');
      handleOpenAuth('login');
      return;
    }
    setSelectedQuizForInstructions(quiz);
  };

  const handleConfirmStartQuiz = () => {
    if (!currentUser) {
      toast.warning('You must sign in to start the assessment.', 'Sign In Required');
      handleOpenAuth('login');
      return;
    }
    if (!selectedQuizForInstructions) return;
    setActiveQuiz(selectedQuizForInstructions);
    setSelectedQuizForInstructions(null);
    setCurrentView('active-quiz');
  };

  const handleFinishQuiz = (attemptData: Omit<QuizAttempt, 'id' | 'completedAt' | 'userId' | 'userName' | 'userAvatar'>) => {
    const saved = recordAttempt({
      ...attemptData,
      userId: currentUser?.id || 'user_guest',
      userName: currentUser?.name || 'Candidate Student',
      userAvatar: ''
    });
    setLastAttempt(saved);
    setActiveQuiz(null);
    setCurrentView('result');
    toast.success(
      `Quiz "${attemptData.quizTitle}" submitted! Score: ${attemptData.percentage}% (${attemptData.passed ? 'PASSED' : 'NOT PASSED'}).`,
      'Quiz Submitted'
    );
  };

  const handleCancelActiveQuiz = () => {
    setActiveQuiz(null);
    setCurrentView('quizzes');
  };

  const handleRetakeQuiz = () => {
    if (!currentUser) {
      toast.warning('Please sign in or register to take this assessment.', 'Sign In Required');
      handleOpenAuth('login');
      return;
    }
    if (lastAttempt) {
      const quiz = getQuizById(lastAttempt.quizId);
      if (quiz) {
        setSelectedQuizForInstructions(quiz);
        setCurrentView('quizzes');
      }
    }
  };

  // Filter Quizzes
  const publishedQuizzes = quizzes.filter(q => q.isPublished);
  const filteredQuizzes = publishedQuizzes.filter(quiz => {
    const matchesSearch = 
      quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      quiz.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategoryFilter === 'all' || quiz.categoryId === selectedCategoryFilter;
    const matchesDifficulty = selectedDifficultyFilter === 'all' || quiz.difficulty === selectedDifficultyFilter;
    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  // If in active quiz mode, render clean dedicated examination screen
  if (currentView === 'active-quiz' && activeQuiz) {
    const quizCategory = getCategoryById(activeQuiz.categoryId);
    return (
      <ActiveQuizView
        quiz={activeQuiz}
        category={quizCategory}
        onFinishQuiz={handleFinishQuiz}
        onCancelQuiz={handleCancelActiveQuiz}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      {/* Global Navbar */}
      <Navbar
        currentView={currentView}
        onNavigate={handleNavigate}
        onOpenAuth={handleOpenAuth}
      />

      {/* Main Content Area */}
      <div className="flex-1">
        {/* VIEW 1: Quizzes Explorer */}
        {currentView === 'quizzes' && (
          <div>
            {/* Hero Banner */}
            <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/70 via-white to-transparent dark:from-indigo-950/20 dark:via-slate-950 dark:to-transparent pt-10 pb-12 px-4 sm:px-6 lg:px-8 border-b border-slate-200/60 dark:border-slate-800/60">
              <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="max-w-2xl text-center md:text-left">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider mb-4 shadow-xs">
                    <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>Academic-Grade Proctored Testing</span>
                  </div>

                  <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
                    Assess Competency With{' '}
                    <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">
                      Uncompromised Integrity
                    </span>
                  </h1>

                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
                    Take high-stakes assessments in fullscreen examination mode with real-time tab-switching detection, anti-copy protection, live navigation, and instant leaderboards.
                  </p>

                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-6">
                    <button
                      onClick={() => handleNavigate('create-quiz')}
                      className="px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-lg shadow-indigo-600/25 flex items-center gap-2 transition"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Create New Quiz</span>
                    </button>

                    <button
                      onClick={() => handleNavigate('leaderboard')}
                      className="px-6 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-sm flex items-center gap-2 shadow-xs transition"
                    >
                      <Trophy className="w-4 h-4 text-amber-500" />
                      <span>View Leaderboard</span>
                    </button>
                  </div>
                </div>

                {/* Hero Stats Card */}
                <div className="w-full md:w-80 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Platform Highlights
                    </span>
                    <span className="flex h-2 w-2 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Available Tests
                      </span>
                      <strong className="text-slate-900 dark:text-white font-bold">{quizzes.length} Quizzes</strong>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-indigo-500" /> Subjects
                      </span>
                      <strong className="text-slate-900 dark:text-white font-bold">{categories.length} Categories</strong>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                        <Flame className="w-4 h-4 text-amber-500" /> Completed Attempts
                      </span>
                      <strong className="text-slate-900 dark:text-white font-bold">{attempts.length} Exams</strong>
                    </div>
                  </div>

                  <div className="pt-2 text-[11px] text-slate-500 leading-tight">
                    Strict proctoring prevents tab switching, copy-pasting, and window blur during all assessments.
                  </div>
                </div>
              </div>
            </section>

            {/* Quizzes List & Filters */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
              {/* Filter & Search Bar */}
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
                {/* Search input */}
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by quiz title, topic, or keyword..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
                  />
                </div>

                {/* Difficulty Filter */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-semibold hidden sm:inline">Difficulty:</span>
                  <div className="flex bg-white dark:bg-slate-900 p-1 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs">
                    {(['all', 'Easy', 'Medium', 'Hard'] as const).map((diff) => (
                      <button
                        key={diff}
                        onClick={() => setSelectedDifficultyFilter(diff)}
                        className={`px-3 py-1.5 rounded-xl font-bold transition capitalize ${
                          selectedDifficultyFilter === diff
                            ? 'bg-indigo-600 text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Category Pills Slider */}
              <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
                <button
                  onClick={() => setSelectedCategoryFilter('all')}
                  className={`px-4 py-2 rounded-2xl text-xs font-bold transition shrink-0 flex items-center gap-1.5 ${
                    selectedCategoryFilter === 'all'
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>All Categories</span>
                </button>

                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategoryFilter(cat.id)}
                    className={`px-4 py-2 rounded-2xl text-xs font-bold transition shrink-0 flex items-center gap-1.5 ${
                      selectedCategoryFilter === cat.id
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-indigo-300'
                    }`}
                  >
                    <CategoryIcon iconName={cat.icon} className="w-3.5 h-3.5" />
                    <span>{cat.name}</span>
                  </button>
                ))}
              </div>

              {/* Grid of Quizzes */}
              {filteredQuizzes.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredQuizzes.map((quiz) => {
                    const category = getCategoryById(quiz.categoryId);
                    const quizAttempts = attempts.filter(a => a.quizId === quiz.id);

                    return (
                      <QuizCard
                        key={quiz.id}
                        quiz={quiz}
                        category={category}
                        onSelect={handleSelectQuizToStart}
                        attemptsCount={quizAttempts.length}
                      />
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 max-w-lg mx-auto">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center mx-auto mb-3">
                    <HelpCircle className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    No Quizzes Found
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 mb-6">
                    Try adjusting your search criteria or create a new quiz for this subject.
                  </p>
                  <button
                    onClick={() => handleNavigate('create-quiz')}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition"
                  >
                    Create Assessment Now
                  </button>
                </div>
              )}
            </main>
          </div>
        )}

        {/* VIEW 2: Leaderboard */}
        {currentView === 'leaderboard' && (
          <LeaderboardView />
        )}

        {/* VIEW 3: Create Quiz */}
        {currentView === 'create-quiz' && (
          <QuizCreator
            onSuccess={(newQuizId) => {
              const created = getQuizById(newQuizId);
              if (created) {
                setSelectedQuizForInstructions(created);
              }
              toast.success('Your new quiz has been created and saved successfully!', 'Quiz Created');
              setCurrentView('quizzes');
            }}
            onCancel={() => setCurrentView('quizzes')}
          />
        )}

        {/* VIEW 4: Admin Panel */}
        {currentView === 'admin' && (
          <AdminPanel
            onGoToQuizView={(quizId) => {
              if (quizId) {
                const target = getQuizById(quizId);
                if (target) {
                  setSelectedQuizForInstructions(target);
                  setCurrentView('quizzes');
                }
              } else {
                setCurrentView('quizzes');
              }
            }}
            onOpenCreateQuiz={() => setCurrentView('create-quiz')}
            onOpenLogin={() => handleOpenAuth('login')}
          />
        )}

        {/* VIEW 5: Post-Quiz Result & Analysis */}
        {currentView === 'result' && lastAttempt && (
          <QuizResultView
            quiz={getQuizById(lastAttempt.quizId) || quizzes[0]}
            category={getCategoryById(lastAttempt.categoryId)}
            attempt={lastAttempt}
            onRetake={handleRetakeQuiz}
            onGoToLeaderboard={() => setCurrentView('leaderboard')}
            onBackToQuizzes={() => setCurrentView('quizzes')}
          />
        )}
      </div>

      {/* Global Footer */}
      <Footer />

      {/* Pre-Quiz Proctoring Instructions Modal */}
      {selectedQuizForInstructions && (
        <QuizInstructionsModal
          quiz={selectedQuizForInstructions}
          category={getCategoryById(selectedQuizForInstructions.categoryId)}
          isOpen={true}
          onClose={() => {
            setSelectedQuizForInstructions(null);
            setPendingQuizToStart(null);
          }}
          onConfirmStart={handleConfirmStartQuiz}
          onOpenLogin={() => {
            setPendingQuizToStart(selectedQuizForInstructions);
            setSelectedQuizForInstructions(null);
            handleOpenAuth('login');
          }}
        />
      )}

      {/* Authentication Modal */}
      <AuthModal
        isOpen={authModalOpen}
        defaultMode={authMode}
        onClose={() => setAuthModalOpen(false)}
        onAdminLoginSuccess={() => setCurrentView('admin')}
        onLoginSuccess={() => {
          if (pendingQuizToStart) {
            const target = pendingQuizToStart;
            setPendingQuizToStart(null);
            setSelectedQuizForInstructions(target);
          }
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <QuizProvider>
            <MainAppContent />
          </QuizProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Quiz, QuizAttempt, QuizCategory } from '../../types';
import { 
  Trophy, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  RotateCcw, 
  ArrowRight, 
  ShieldAlert, 
  HelpCircle, 
  Award,
  ChevronRight,
  Info
} from 'lucide-react';
import { CategoryIcon } from '../common/CategoryIcon';

interface QuizResultViewProps {
  quiz: Quiz;
  category?: QuizCategory;
  attempt: QuizAttempt;
  onRetake: () => void;
  onGoToLeaderboard: () => void;
  onBackToQuizzes: () => void;
}

export const QuizResultView: React.FC<QuizResultViewProps> = ({
  quiz,
  category,
  attempt,
  onRetake,
  onGoToLeaderboard,
  onBackToQuizzes
}) => {
  useEffect(() => {
    if (attempt.passed) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [attempt.passed]);

  const minutes = Math.floor(attempt.timeTakenSeconds / 60);
  const seconds = attempt.timeTakenSeconds % 60;
  const formattedTime = `${minutes > 0 ? `${minutes}m ` : ''}${seconds}s`;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-in fade-in duration-300">
      {/* Top Hero Result Card */}
      <div className={`rounded-3xl p-8 text-center border overflow-hidden relative shadow-xl ${
        attempt.passed
          ? 'bg-gradient-to-b from-emerald-500/10 via-emerald-500/5 to-transparent border-emerald-200 dark:border-emerald-900/60'
          : 'bg-gradient-to-b from-rose-500/10 via-rose-500/5 to-transparent border-rose-200 dark:border-rose-900/60'
      }`}>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-4 shadow-xs">
          <CategoryIcon iconName={category?.icon || 'sparkles'} className="w-3.5 h-3.5" />
          <span>{category?.name || 'Quiz'}</span>
        </div>

        <div className="flex justify-center mb-4">
          <div className={`w-20 h-20 rounded-3xl flex items-center justify-center shadow-lg ${
            attempt.passed
              ? 'bg-emerald-600 text-white shadow-emerald-500/30'
              : 'bg-rose-600 text-white shadow-rose-500/30'
          }`}>
            {attempt.passed ? <Trophy className="w-10 h-10" /> : <Award className="w-10 h-10" />}
          </div>
        </div>

        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
          {attempt.passed ? 'Outstanding Performance!' : 'Assessment Completed'}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 max-w-md mx-auto">
          {attempt.passed
            ? `Congratulations! You scored ${attempt.percentage}% and surpassed the ${quiz.passingScorePercentage}% threshold.`
            : `You achieved ${attempt.percentage}%, which is below the ${quiz.passingScorePercentage}% passing requirement. Keep learning and try again!`}
        </p>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto mt-8">
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <span className="text-xs text-slate-500 font-semibold uppercase">Score</span>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {attempt.score} <span className="text-sm font-normal text-slate-400">/ {attempt.maxScore}</span>
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <span className="text-xs text-slate-500 font-semibold uppercase">Accuracy</span>
            <p className={`text-2xl font-black mt-1 ${attempt.passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {attempt.percentage}%
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <span className="text-xs text-slate-500 font-semibold uppercase">Time Taken</span>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              {formattedTime}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
            <span className="text-xs text-slate-500 font-semibold uppercase">Status</span>
            <p className={`text-lg font-bold mt-1.5 uppercase tracking-wider ${
              attempt.passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
            }`}>
              {attempt.passed ? 'Passed' : 'Failed'}
            </p>
          </div>
        </div>

        {/* Integrity status alert if infractions occurred */}
        {(attempt.cheatingIncidents.tabSwitches > 0 || attempt.cheatingIncidents.fullscreenExits > 0 || attempt.cheatingIncidents.copyAttempts > 0) && (
          <div className="mt-6 max-w-lg mx-auto p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs text-amber-800 dark:text-amber-200 flex items-center justify-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Proctoring recorded: {attempt.cheatingIncidents.tabSwitches} tab switch(es), {attempt.cheatingIncidents.fullscreenExits} fullscreen exit(s).
            </span>
          </div>
        )}

        {/* Main CTA buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 mt-8">
          <button
            onClick={onRetake}
            className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold flex items-center gap-2 transition"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retake Quiz</span>
          </button>

          <button
            onClick={onGoToLeaderboard}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-sm font-bold shadow-lg shadow-indigo-500/25 flex items-center gap-2 transition"
          >
            <Trophy className="w-4 h-4" />
            <span>Check Leaderboard</span>
          </button>

          <button
            onClick={onBackToQuizzes}
            className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold flex items-center gap-2 transition"
          >
            <span>All Quizzes</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Question by Question Detailed Review */}
      <div className="mt-12 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-500" />
            <span>Detailed Question Review</span>
          </h2>
          <span className="text-xs text-slate-500">
            {quiz.questions.length} Questions Evaluated
          </span>
        </div>

        <div className="space-y-4">
          {quiz.questions.map((question, idx) => {
            const userAnswerIndex = attempt.userAnswers[question.id];
            const isAnswered = userAnswerIndex !== undefined;
            const isCorrect = userAnswerIndex === question.correctOptionIndex;

            return (
              <div
                key={question.id}
                className={`p-6 rounded-3xl bg-white dark:bg-slate-900 border transition ${
                  isCorrect
                    ? 'border-emerald-200 dark:border-emerald-950 shadow-xs'
                    : 'border-rose-200 dark:border-rose-950 shadow-xs'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold text-xs">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {question.points} Points
                    </span>
                  </div>

                  <div>
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Correct (+{question.points} pts)</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs font-bold">
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{isAnswered ? 'Incorrect (0 pts)' : 'Unanswered (0 pts)'}</span>
                      </span>
                    )}
                  </div>
                </div>

                <p className="font-semibold text-slate-900 dark:text-white mt-3 text-base">
                  {question.text}
                </p>

                {/* Options display with correct/incorrect highlights */}
                <div className="space-y-2 mt-4">
                  {question.options.map((opt, optIdx) => {
                    const isOptionCorrect = optIdx === question.correctOptionIndex;
                    const isOptionSelected = optIdx === userAnswerIndex;

                    let optClass = 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 font-semibold';

                    if (isOptionCorrect) {
                      optClass = 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-500 text-emerald-950 dark:text-emerald-100 font-bold';
                    } else if (isOptionSelected && !isOptionCorrect) {
                      optClass = 'bg-rose-50 dark:bg-rose-950/80 border-rose-500 text-rose-950 dark:text-rose-100 font-bold';
                    }

                    return (
                      <div
                        key={optIdx}
                        className={`p-3.5 rounded-xl border text-sm flex items-center justify-between ${optClass}`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white flex items-center justify-center text-xs font-bold shrink-0">
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className="text-slate-900 dark:text-slate-100 font-semibold">{opt}</span>
                        </div>

                        {isOptionCorrect && (
                          <span className="text-xs text-emerald-700 dark:text-emerald-300 font-extrabold flex items-center gap-1 shrink-0">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Correct Answer
                          </span>
                        )}

                        {isOptionSelected && !isOptionCorrect && (
                          <span className="text-xs text-rose-700 dark:text-rose-300 font-extrabold flex items-center gap-1 shrink-0">
                            <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" /> Your Answer
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Explanation */}
                {question.explanation && (
                  <div className="mt-4 p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-900 text-xs text-slate-900 dark:text-indigo-100 flex items-start gap-2.5">
                    <Info className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                    <div className="leading-relaxed">
                      <span className="font-extrabold text-indigo-950 dark:text-indigo-300">Explanation: </span>
                      <span className="text-slate-800 dark:text-slate-200 font-medium">{question.explanation}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

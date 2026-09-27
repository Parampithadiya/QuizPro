import React from 'react';
import { Quiz, QuizCategory } from '../../types';
import { Clock, HelpCircle, Award, ArrowRight, ShieldCheck, User, Lock } from 'lucide-react';
import { CategoryIcon } from '../common/CategoryIcon';
import { UserInitialsAvatar } from '../common/UserInitialsAvatar';
import { useAuth } from '../../context/AuthContext';

interface QuizCardProps {
  quiz: Quiz;
  category?: QuizCategory;
  onSelect: (quiz: Quiz) => void;
  attemptsCount?: number;
}

export const QuizCard: React.FC<QuizCardProps> = ({
  quiz,
  category,
  onSelect,
  attemptsCount = 0
}) => {
  const { currentUser } = useAuth();

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'Easy':
        return 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800';
      case 'Medium':
        return 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800';
      case 'Hard':
      default:
        return 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 border-rose-200 dark:border-rose-800';
    }
  };

  return (
    <div className="group bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-xl hover:border-indigo-300 dark:hover:border-indigo-800 transition-all flex flex-col justify-between relative overflow-hidden">
      {/* Decorative top color bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-80 group-hover:h-1.5 transition-all" />

      <div>
        {/* Category & Difficulty Badges */}
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300">
            <CategoryIcon iconName={category?.icon || 'sparkles'} className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>{category?.name || 'General'}</span>
          </span>

          <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${getDifficultyColor(quiz.difficulty)}`}>
            {quiz.difficulty}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
          {quiz.title}
        </h3>

        {/* Description */}
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-2 line-clamp-2 leading-relaxed">
          {quiz.description || 'Test and certify your competencies in this subject.'}
        </p>

        {/* Meta Pills: Questions, Duration, Passing */}
        <div className="grid grid-cols-3 gap-2 my-5 py-3 border-y border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
          <div className="flex flex-col items-center text-center">
            <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Questions</span>
            </div>
            <span className="font-extrabold text-slate-900 dark:text-white mt-0.5">
              {quiz.questions.length} Items
            </span>
          </div>

          <div className="flex flex-col items-center text-center border-x border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <Clock className="w-3.5 h-3.5" />
              <span>Duration</span>
            </div>
            <span className="font-extrabold text-slate-900 dark:text-white mt-0.5">
              {quiz.timeLimitMinutes}m
            </span>
          </div>

          <div className="flex flex-col items-center text-center">
            <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <Award className="w-3.5 h-3.5" />
              <span>Passing</span>
            </div>
            <span className="font-extrabold text-slate-900 dark:text-white mt-0.5">
              {quiz.passingScorePercentage}%
            </span>
          </div>
        </div>
      </div>

      <div>
        {/* Creator Info */}
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 mb-4">
          <div className="flex items-center gap-2 truncate max-w-[180px]">
            <UserInitialsAvatar name={quiz.createdByName} size="xs" />
            <span className="truncate font-medium">By {quiz.createdByName}</span>
          </div>
          {attemptsCount > 0 && (
            <span className="text-[11px] text-indigo-700 dark:text-indigo-300 font-semibold">
              {attemptsCount} {attemptsCount === 1 ? 'attempt' : 'attempts'}
            </span>
          )}
        </div>

        {/* Start Button */}
        <button
          onClick={() => onSelect(quiz)}
          className={`w-full py-3 px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer ${
            currentUser
              ? 'bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-600 dark:hover:bg-indigo-600 text-indigo-600 dark:text-indigo-300 hover:text-white dark:hover:text-white group-hover:bg-indigo-600 group-hover:text-white'
              : 'bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-600 dark:hover:bg-amber-600 text-amber-700 dark:text-amber-300 hover:text-white dark:hover:text-white border border-amber-200 dark:border-amber-800/80 group-hover:bg-amber-600 group-hover:text-white'
          }`}
        >
          {currentUser ? (
            <>
              <ShieldCheck className="w-4 h-4" />
              <span>Start Assessment</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </>
          ) : (
            <>
              <Lock className="w-4 h-4" />
              <span>Sign In to Take Quiz</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

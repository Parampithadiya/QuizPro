import React, { useState } from 'react';
import { Quiz, QuizCategory } from '../../types';
import { 
  ShieldAlert, 
  Maximize2, 
  EyeOff, 
  CopySlash, 
  Clock, 
  HelpCircle, 
  CheckCircle2, 
  ArrowRight, 
  X,
  AlertTriangle
} from 'lucide-react';
import { CategoryIcon } from '../common/CategoryIcon';

interface QuizInstructionsModalProps {
  quiz: Quiz;
  category?: QuizCategory;
  isOpen: boolean;
  onClose: () => void;
  onConfirmStart: () => void;
}

export const QuizInstructionsModal: React.FC<QuizInstructionsModalProps> = ({
  quiz,
  category,
  isOpen,
  onClose,
  onConfirmStart
}) => {
  const [agreed, setAgreed] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleStart = () => {
    if (!agreed) {
      setErrorMsg('Please confirm agreement to the proctoring guidelines before starting.');
      return;
    }
    setErrorMsg(null);
    onConfirmStart();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200 overflow-y-auto">
      <div 
        className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Banner */}
        <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-white/80 hover:text-white rounded-xl hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-semibold uppercase tracking-wider text-white">
              <CategoryIcon iconName={category?.icon || 'sparkles'} className="w-3.5 h-3.5" />
              {category?.name || 'General Quiz'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-medium">
              {quiz.difficulty} Difficulty
            </span>
          </div>

          <h2 className="text-2xl font-bold tracking-tight">{quiz.title}</h2>
          <p className="text-sm text-indigo-100 mt-1 max-w-lg">
            {quiz.description}
          </p>

          <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-white/15">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-indigo-200" />
              <div className="text-left">
                <p className="text-[11px] text-indigo-200 leading-none">Questions</p>
                <p className="text-sm font-bold text-white">{quiz.questions.length} Items</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-200" />
              <div className="text-left">
                <p className="text-[11px] text-indigo-200 leading-none">Duration</p>
                <p className="text-sm font-bold text-white">{quiz.timeLimitMinutes} Minutes</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-indigo-200" />
              <div className="text-left">
                <p className="text-[11px] text-indigo-200 leading-none">Passing Mark</p>
                <p className="text-sm font-bold text-white">{quiz.passingScorePercentage}% Score</p>
              </div>
            </div>
          </div>
        </div>

        {/* Proctoring Rules Body */}
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 rounded-xl text-amber-800 dark:text-amber-200 text-sm">
            <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              <strong>Proctored Examination Mode:</strong> Active monitoring is engaged during this test to ensure academic integrity.
            </span>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-3">
              Mandatory Examination Guidelines
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80">
                <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 shrink-0">
                  <Maximize2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">Fullscreen Enforced</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    The quiz initiates in full screen. Exiting fullscreen logs an integrity strike.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <div className="p-2 rounded-lg bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-400 shrink-0">
                  <EyeOff className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">Strict 2-Strike Tab Switch Rule</h4>
                  <p className="text-xs text-slate-700 dark:text-slate-300 mt-0.5 leading-relaxed">
                    Leaving this tab triggers an emergency alert on Strike 1. If you switch tabs a <strong>second time</strong>, the quiz is <strong>automatically submitted immediately</strong>.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80">
                <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/60 text-purple-600 dark:text-purple-400 shrink-0">
                  <CopySlash className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">Copy/Paste Disabled</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Copying questions, pasting text, right-click context menu, and inspection shortcuts are blocked.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80">
                <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-400 shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">Instant Answer Saving</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Your answers save instantly when navigating between questions. You can also flag items to review.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Acknowledgement Checkbox */}
          <div className="pt-2">
            <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => {
                  setAgreed(e.target.checked);
                  if (e.target.checked) setErrorMsg(null);
                }}
                className="mt-0.5 w-5 h-5 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 dark:border-slate-600"
              />
              <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-snug">
                I understand and agree to comply with all assessment instructions. I acknowledge that leaving full screen, switching windows, or attempting to copy content will register proctoring infractions.
              </span>
            </label>

            {errorMsg && (
              <div className="flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400 mt-2 font-medium">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleStart}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-sm font-bold shadow-lg shadow-indigo-500/25 flex items-center gap-2 transition"
            >
              <span>Switch to Fullscreen & Start</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

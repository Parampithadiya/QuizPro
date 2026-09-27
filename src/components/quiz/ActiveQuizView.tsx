import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Quiz, QuizCategory, QuizAttempt } from '../../types';
import { 
  ShieldAlert, 
  Flag, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  Maximize2, 
  AlertTriangle, 
  Check, 
  RotateCcw, 
  Send,
  HelpCircle,
  Eye,
  CheckCircle2,
  XCircle,
  Volume2,
  Keyboard
} from 'lucide-react';
import { CategoryIcon } from '../common/CategoryIcon';

interface ActiveQuizViewProps {
  quiz: Quiz;
  category?: QuizCategory;
  onFinishQuiz: (attempt: Omit<QuizAttempt, 'id' | 'completedAt' | 'userId' | 'userName' | 'userAvatar'>) => void;
  onCancelQuiz: () => void;
}

export const ActiveQuizView: React.FC<ActiveQuizViewProps> = ({
  quiz,
  category,
  onFinishQuiz,
  onCancelQuiz
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<string>>(new Set());
  
  // Timer state (seconds remaining)
  const [secondsRemaining, setSecondsRemaining] = useState(quiz.timeLimitMinutes * 60);
  const startTimeRef = useRef<number>(Date.now());

  // Anti-cheating proctoring tracking
  const [tabSwitches, setTabSwitches] = useState(0);
  const [fullscreenExits, setFullscreenExits] = useState(0);
  const [totalStrikes, setTotalStrikes] = useState(0);
  const [copyAttempts, setCopyAttempts] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(true);
  const [violationToast, setViolationToast] = useState<{ message: string; type: 'warning' | 'danger' } | null>(null);
  
  // Strike 1 alert modal state
  const [showStrikeModal, setShowStrikeModal] = useState(false);
  const [strikeModalData, setStrikeModalData] = useState<{
    title: string;
    description: string;
    source: 'fullscreen' | 'tab';
  }>({
    title: 'Proctoring Infraction Detected',
    description: 'You violated examination integrity rules.',
    source: 'fullscreen'
  });
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [autoSubmittedReason, setAutoSubmittedReason] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastInfractionTimeRef = useRef<number>(0);

  // Audio warning tone generator using Web Audio API
  const playAlertSound = useCallback(() => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(600, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, audioCtx.currentTime + 0.35);
      gain.gain.setValueAtTime(0.4, audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.4);
    } catch {
      // Audio playback not allowed without user interaction
    }
  }, []);

  const showToast = useCallback((message: string, type: 'warning' | 'danger' = 'warning') => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setViolationToast({ message, type });
    toastTimeoutRef.current = setTimeout(() => {
      setViolationToast(null);
    }, 4500);
  }, []);

  // Enter fullscreen on mount and lock function keys
  const requestFullscreenMode = useCallback(() => {
    const el = document.documentElement;
    if (el.requestFullscreen) {
      el.requestFullscreen().then(() => {
        setIsFullscreen(true);
        // Engage Keyboard Lock API (Chromium / Web standard for F1-F12 and system keys in fullscreen)
        if ('keyboard' in navigator && (navigator as any).keyboard?.lock) {
          (navigator as any).keyboard.lock().catch(() => {});
        }
      }).catch(() => {
        setIsFullscreen(false);
      });
    }
  }, []);

  useEffect(() => {
    requestFullscreenMode();

    const handleFullscreenChange = () => {
      const active = !!document.fullscreenElement;
      setIsFullscreen(active);
      if (!active) {
        // Exiting fullscreen mode registers an infraction strike
        registerProctoringStrike('fullscreen');
        requestFullscreenMode();
      } else {
        // Re-lock keyboard keys
        if ('keyboard' in navigator && (navigator as any).keyboard?.lock) {
          (navigator as any).keyboard.lock().catch(() => {});
        }
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [requestFullscreenMode]);

  // Submit test calculation
  const finalizeSubmission = useCallback((reasonOverride?: string) => {
    // Unlock keyboard
    if ('keyboard' in navigator && (navigator as any).keyboard?.unlock) {
      try {
        (navigator as any).keyboard.unlock();
      } catch {}
    }

    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }

    const timeSpent = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    
    let score = 0;
    let maxScore = 0;

    quiz.questions.forEach(q => {
      maxScore += q.points;
      if (userAnswers[q.id] === q.correctOptionIndex) {
        score += q.points;
      }
    });

    const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
    const passed = percentage >= quiz.passingScorePercentage;

    onFinishQuiz({
      quizId: quiz.id,
      quizTitle: quiz.title,
      categoryId: quiz.categoryId,
      userAnswers,
      flaggedQuestions: Array.from(flaggedQuestions),
      score,
      maxScore,
      percentage,
      passed,
      timeTakenSeconds: timeSpent,
      cheatingIncidents: {
        tabSwitches,
        fullscreenExits,
        copyAttempts
      }
    });
  }, [
    quiz,
    userAnswers,
    flaggedQuestions,
    onFinishQuiz,
    tabSwitches,
    fullscreenExits,
    copyAttempts
  ]);

  // Unified Proctoring Strike Registration (Fullscreen exit or Tab switch/blur)
  const registerProctoringStrike = useCallback((source: 'fullscreen' | 'tab') => {
    const now = Date.now();
    // Debounce duplicate events firing within 1500ms
    if (now - lastInfractionTimeRef.current < 1500) {
      return;
    }
    lastInfractionTimeRef.current = now;

    if (source === 'fullscreen') {
      setFullscreenExits(prev => prev + 1);
    } else {
      setTabSwitches(prev => prev + 1);
    }

    setTotalStrikes(prev => {
      const nextStrike = prev + 1;
      const isFullscreenSource = source === 'fullscreen';
      const label = isFullscreenSource ? 'Fullscreen Exited' : 'Tab Switch / Focus Lost';

      if (nextStrike === 1) {
        setStrikeModalData({
          title: isFullscreenSource ? 'Fullscreen Mode Exited!' : 'Tab Switch / Focus Lost!',
          description: isFullscreenSource
            ? 'You exited fullscreen mode. Proctoring rules require you to remain strictly in fullscreen mode. All questions are hidden while outside fullscreen.'
            : 'You navigated away from the active examination tab or switched windows. Tab switching is strictly prohibited.',
          source
        });
        setShowStrikeModal(true);
        showToast(`PROCTORING STRIKE 1 of 2 (${label})! You have 1 strike remaining before automatic submission.`, 'danger');
      } else if (nextStrike >= 2) {
        setShowStrikeModal(false);
        setAutoSubmittedReason(
          `Exam automatically submitted: Strike 2 of 2 reached due to ${
            isFullscreenSource ? 'exiting fullscreen mode' : 'repeated tab switching'
          }.`
        );
      }

      return nextStrike;
    });
  }, [showToast]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        registerProctoringStrike('tab');
      }
    };

    const handleWindowBlur = () => {
      registerProctoringStrike('tab');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [registerProctoringStrike]);

  // Comprehensive Keyboard & Function Key Blocker (F1 - F24, Esc, Alt, Ctrl, etc.)
  useEffect(() => {
    let lastToastTime = 0;

    const blockAllKeyboard = (e: KeyboardEvent) => {
      // Intercept and prevent default for every key including function keys
      try {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        (e as any).returnValue = false;
      } catch {}

      const isFuncKey = 
        /^F\d+$/i.test(e.key) || 
        (e.keyCode >= 112 && e.keyCode <= 123) || 
        (e.which >= 112 && e.which <= 123) ||
        (Boolean(e.code) && /^F\d+$/i.test(e.code));

      // If Escape or F11 (or any F-key) is pressed, ensure fullscreen remains active
      if (e.key === 'Escape' || e.key === 'F11' || e.code === 'F11') {
        requestFullscreenMode();
      }

      setCopyAttempts(prev => prev + 1);

      const now = Date.now();
      if (now - lastToastTime > 1600) {
        lastToastTime = now;
        if (isFuncKey) {
          showToast(`Function keys (${e.key || e.code || 'F-Key'}) are disabled during exams. Please use your mouse.`, 'danger');
        } else {
          showToast('Keyboard input is disabled during this exam. Please use your mouse or touch screen.', 'warning');
        }
      }

      return false;
    };

    // Attach to window, document, and documentElement in capture phase with passive: false
    const targets = [window, document, document.documentElement];
    const events = ['keydown', 'keyup', 'keypress'];

    targets.forEach(target => {
      events.forEach(eventName => {
        target.addEventListener(eventName, blockAllKeyboard as unknown as EventListener, { capture: true, passive: false });
      });
    });

    // Also disable right-click context menu (blocks inspect element via right click)
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      return false;
    };
    window.addEventListener('contextmenu', handleContextMenu, { capture: true });

    // Also protect against page reload (F5 / Ctrl+R)
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = 'An examination is active. Leaving will forfeit your attempt.';
      return e.returnValue;
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      targets.forEach(target => {
        events.forEach(eventName => {
          target.removeEventListener(eventName, blockAllKeyboard as unknown as EventListener, { capture: true });
        });
      });
      window.removeEventListener('contextmenu', handleContextMenu, { capture: true });
      window.removeEventListener('beforeunload', handleBeforeUnload);

      // Release keyboard lock on unmount
      if ('keyboard' in navigator && (navigator as any).keyboard?.unlock) {
        try {
          (navigator as any).keyboard.unlock();
        } catch {}
      }
    };
  }, [requestFullscreenMode, showToast]);

  // Timer countdown
  useEffect(() => {
    if (secondsRemaining <= 0) {
      setAutoSubmittedReason('Time limit expired. Quiz submitted automatically.');
      return;
    }

    const timer = setInterval(() => {
      setSecondsRemaining(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsRemaining]);

  // Handle auto-submit trigger
  useEffect(() => {
    if (autoSubmittedReason) {
      finalizeSubmission(autoSubmittedReason);
    }
  }, [autoSubmittedReason, finalizeSubmission]);

  const currentQuestion = quiz.questions[currentIndex];

  // Answer selection
  const handleSelectOption = (optionIndex: number) => {
    setUserAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: optionIndex
    }));
  };

  const handleClearAnswer = () => {
    setUserAnswers(prev => {
      const next = { ...prev };
      delete next[currentQuestion.id];
      return next;
    });
  };

  // Flag toggle
  const handleToggleFlag = () => {
    setFlaggedQuestions(prev => {
      const next = new Set(prev);
      if (next.has(currentQuestion.id)) {
        next.delete(currentQuestion.id);
      } else {
        next.add(currentQuestion.id);
      }
      return next;
    });
  };

  // Navigation helpers
  const goToQuestion = (index: number) => {
    if (index >= 0 && index < quiz.questions.length) {
      setCurrentIndex(index);
    }
  };

  const answeredCount = Object.keys(userAnswers).length;
  const flaggedCount = flaggedQuestions.size;
  const unansweredCount = quiz.questions.length - answeredCount;

  // Format timer
  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  const isTimeCritical = secondsRemaining < 120;

  return (
    <div 
      ref={containerRef}
      onCopy={(e) => { e.preventDefault(); setCopyAttempts(p => p + 1); showToast('Copying content is disabled.', 'danger'); }}
      onCut={(e) => { e.preventDefault(); setCopyAttempts(p => p + 1); showToast('Cutting content is disabled.', 'danger'); }}
      onPaste={(e) => { e.preventDefault(); showToast('Pasting content is disabled.', 'danger'); }}
      onContextMenu={(e) => { e.preventDefault(); showToast('Right click is disabled during proctoring.', 'warning'); }}
      className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col select-none transition-colors"
    >
      {/* Toast Alert Banner */}
      {violationToast && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 text-sm font-bold border animate-in slide-in-from-top-3 ${
          violationToast.type === 'danger'
            ? 'bg-rose-600 text-white border-rose-700 shadow-rose-950/40'
            : 'bg-amber-500 text-white border-amber-600 shadow-amber-950/40'
        }`}>
          <AlertTriangle className="w-5 h-5 shrink-0 animate-bounce" />
          <span>{violationToast.message}</span>
        </div>
      )}

      {/* Strict Fullscreen Enforced Locking Screen: Blocks entire exam if user is not in fullscreen */}
      {!isFullscreen && (
        <div 
          onClick={requestFullscreenMode}
          className="fixed inset-0 z-[999999] bg-slate-950/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center select-none animate-in fade-in duration-200"
        >
          <div 
            className="max-w-md w-full bg-slate-900 border border-slate-700/80 rounded-3xl p-8 shadow-2xl flex flex-col items-center text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center mb-5 shadow-inner">
              <Maximize2 className="w-8 h-8" />
            </div>

            <h2 className="text-2xl font-black tracking-tight text-white mb-2">
              Fullscreen Mode Required
            </h2>

            <p className="text-sm text-slate-300 leading-relaxed mb-6">
              You cannot exit fullscreen during this examination. All exam questions are hidden until fullscreen mode is restored.
            </p>

            <button
              type="button"
              onClick={requestFullscreenMode}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm shadow-xl shadow-indigo-500/25 flex items-center justify-center gap-2 cursor-pointer transition transform hover:scale-[1.02] active:scale-[0.98]"
            >
              <Maximize2 className="w-4 h-4" />
              <span>Resume Fullscreen Exam</span>
            </button>

            <p className="text-xs text-slate-400 mt-4">
              Click anywhere on this screen or the button above to restore fullscreen.
            </p>
          </div>
        </div>
      )}

      {/* Top Examination Proctored Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3.5 sticky top-0 z-30 shadow-xs transition-colors">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Quiz info */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400">
              <CategoryIcon iconName={category?.icon || 'sparkles'} className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  {category?.name || 'Quiz'}
                </span>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                  {quiz.difficulty}
                </span>
              </div>
              <h1 className="text-base sm:text-lg font-bold truncate max-w-[200px] sm:max-w-md text-slate-900 dark:text-white">
                {quiz.title}
              </h1>
            </div>
          </div>

          {/* Center Proctoring status chips with 2-strike warning & keyboard disabled badge */}
          <div className="hidden md:flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/80 text-xs font-semibold text-amber-700 dark:text-amber-300">
              <Keyboard className="w-4 h-4 text-amber-500" />
              <span>Keyboard:</span>
              <strong className="font-extrabold">Disabled</strong>
            </div>

            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${
              totalStrikes === 0
                ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                : 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 animate-pulse'
            }`}>
              <ShieldAlert className="w-4 h-4 text-rose-500" />
              <span>Strikes:</span>
              <strong className="font-extrabold">{totalStrikes} / 2</strong>
              {totalStrikes === 1 && (
                <span className="text-[10px] bg-rose-600 text-white px-1.5 py-0.2 rounded font-bold ml-1">
                  1 Left
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
              <Eye className="w-4 h-4 text-indigo-500" />
              <span className="text-slate-600 dark:text-slate-400">Proctoring:</span>
              <span className="font-bold text-indigo-600 dark:text-indigo-400">Locked</span>
            </div>
          </div>

          {/* Right Timer & Submit button */}
          <div className="flex items-center gap-3 sm:gap-4">
            <div className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-mono text-sm font-bold border transition ${
              isTimeCritical
                ? 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 animate-pulse'
                : 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-900 text-indigo-700 dark:text-indigo-300'
            }`}>
              <Clock className="w-4 h-4" />
              <span>{formattedTime}</span>
            </div>

            <button
              onClick={() => setShowSubmitModal(true)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold text-xs sm:text-sm shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition"
            >
              <Send className="w-4 h-4" />
              <span>Submit Exam</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace: Question Area (left) + Question Navigation Palette (right) */}
      <main className="max-w-7xl mx-auto w-full p-4 sm:p-6 lg:p-8 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Active Question Container */}
        <section className="lg:col-span-8 flex flex-col gap-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
            {/* Question Subheader: Number, Points, Flag button */}
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-xs">
                  {currentIndex + 1}
                </span>
                <span className="text-xs uppercase font-extrabold tracking-wider text-slate-700 dark:text-slate-300">
                  Question {currentIndex + 1} of {quiz.questions.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
                  <Keyboard className="w-3.5 h-3.5 text-amber-500" />
                  <span>Mouse / Touch Only</span>
                </span>

                <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                  {currentQuestion.points} Points
                </span>

                <button
                  type="button"
                  onClick={handleToggleFlag}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition border ${
                    flaggedQuestions.has(currentQuestion.id)
                      ? 'bg-amber-500/10 border-amber-500/40 text-amber-600 dark:text-amber-400 font-extrabold'
                      : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                  title="Flag for later review"
                >
                  <Flag className={`w-3.5 h-3.5 ${flaggedQuestions.has(currentQuestion.id) ? 'fill-amber-500 text-amber-500' : ''}`} />
                  <span>{flaggedQuestions.has(currentQuestion.id) ? 'Flagged' : 'Flag Question'}</span>
                </button>
              </div>
            </div>

            {/* Question Text */}
            <div className="py-6">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-relaxed">
                {currentQuestion.text}
              </h2>
            </div>

            {/* Options List with high-contrast readability in both light & dark mode */}
            <div className="space-y-3.5">
              {currentQuestion.options.map((option, idx) => {
                const isSelected = userAnswers[currentQuestion.id] === idx;
                const letter = String.fromCharCode(65 + idx);

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full text-left p-4 sm:p-4.5 rounded-2xl border-2 transition-all flex items-start gap-4 group cursor-pointer ${
                      isSelected
                        ? 'border-indigo-600 dark:border-indigo-400 bg-indigo-50/90 dark:bg-indigo-950/80 text-slate-950 dark:text-white shadow-md ring-2 ring-indigo-500/20'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400 dark:hover:border-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl shrink-0 flex items-center justify-center font-bold text-sm transition ${
                        isSelected
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-slate-600 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 group-hover:border-indigo-400'
                      }`}
                    >
                      {letter}
                    </div>

                    <div className={`flex-1 pt-1.5 text-base sm:text-lg font-semibold leading-relaxed ${
                      isSelected
                        ? 'text-indigo-950 dark:text-white font-bold'
                        : 'text-slate-900 dark:text-slate-100 font-semibold'
                    }`}>
                      {option}
                    </div>

                    {isSelected && (
                      <div className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-1">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Bottom Actions of Question */}
            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              <div>
                {userAnswers[currentQuestion.id] !== undefined && (
                  <button
                    type="button"
                    onClick={handleClearAnswer}
                    className="text-xs text-slate-700 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 font-bold flex items-center gap-1.5 transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Clear Answer</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => goToQuestion(currentIndex - 1)}
                  disabled={currentIndex === 0}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-30 disabled:pointer-events-none text-xs sm:text-sm font-bold flex items-center gap-1.5 transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                {currentIndex < quiz.questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => goToQuestion(currentIndex + 1)}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition cursor-pointer"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowSubmitModal(true)}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-md shadow-emerald-600/20 transition cursor-pointer"
                  >
                    <span>Review & Submit</span>
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Right Column: Question Palette Navigation */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200 dark:border-slate-800 transition-colors">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-3 flex items-center justify-between">
              <span>Question Palette</span>
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                {answeredCount} / {quiz.questions.length} answered
              </span>
            </h3>

            {/* Legend: Green = Attempted, Amber = Flagged */}
            <div className="grid grid-cols-2 gap-2 text-xs mb-4 p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-md bg-emerald-600 shrink-0" />
                <span className="text-slate-800 dark:text-slate-200 font-semibold">Answered ({answeredCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-md bg-amber-500 shrink-0" />
                <span className="text-slate-800 dark:text-slate-200 font-semibold">Flagged ({flaggedCount})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-md border-2 border-indigo-600 bg-indigo-50 dark:bg-indigo-950 shrink-0" />
                <span className="text-slate-800 dark:text-slate-200 font-semibold">Current</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-md bg-slate-200 dark:bg-slate-700 shrink-0" />
                <span className="text-slate-800 dark:text-slate-200 font-semibold">Unanswered ({unansweredCount})</span>
              </div>
            </div>

            {/* Question Buttons Matrix (25 buttons) */}
            <div className="grid grid-cols-5 gap-2.5 max-h-80 overflow-y-auto pr-1">
              {quiz.questions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const isAnswered = userAnswers[q.id] !== undefined;
                const isFlagged = flaggedQuestions.has(q.id);

                let btnStyle = 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700';

                if (isAnswered) {
                  // Attempted questions marked green
                  btnStyle = 'bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold shadow-xs';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => goToQuestion(idx)}
                    className={`relative h-11 rounded-xl text-xs font-bold transition flex items-center justify-center cursor-pointer ${btnStyle} ${
                      isCurrent
                        ? 'ring-3 ring-indigo-500 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 scale-105 z-10'
                        : ''
                    }`}
                  >
                    <span>{idx + 1}</span>

                    {isFlagged && (
                      <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-amber-500 text-white rounded-full flex items-center justify-center shadow-xs">
                        <Flag className="w-2 h-2 fill-white" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Summary Progress */}
            <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex justify-between text-xs text-slate-700 dark:text-slate-300 mb-1.5 font-bold">
                <span>Completion</span>
                <span>{Math.round((answeredCount / quiz.questions.length) * 100)}%</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full transition-all duration-300 rounded-full"
                  style={{ width: `${(answeredCount / quiz.questions.length) * 100}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSubmitModal(true)}
              className="w-full mt-5 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Submit Entire Quiz</span>
            </button>
          </div>

          {/* Active Proctoring Monitor Card */}
          <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 space-y-2">
            <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-white">
              <ShieldAlert className="w-4 h-4 text-indigo-500" />
              <span>Proctoring Security Rules</span>
            </div>
            <p>
              • Integrity strikes: <strong className={totalStrikes > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}>{totalStrikes} / 2 maximum strikes</strong>
            </p>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
              <p>• Exiting fullscreen: <strong className="text-slate-700 dark:text-slate-300">+1 strike</strong></p>
              <p>• Tab switching / blur: <strong className="text-slate-700 dark:text-slate-300">+1 strike</strong></p>
              <p className="font-semibold text-rose-600 dark:text-rose-400">Reaching 2 strikes will automatically submit the quiz immediately.</p>
            </div>
          </div>
        </aside>
      </main>

      {/* STRIKE 1 ALERT MODAL: Displayed when fullscreen exit or tab switching occurs on strike 1 */}
      {showStrikeModal && (
        <div className="fixed inset-0 z-[1000000] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
          <div 
            className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-2xl border-2 border-rose-500 text-center animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-16 h-16 rounded-2xl bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-4 animate-bounce">
              <ShieldAlert className="w-8 h-8" />
            </div>

            <span className="inline-block px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-xs font-black uppercase tracking-wider mb-2">
              ⚠️ Proctoring Infraction (Strike 1 of 2)
            </span>

            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              {strikeModalData.title}
            </h2>

            <p className="text-sm text-slate-700 dark:text-slate-300 mt-3 leading-relaxed">
              {strikeModalData.description}
            </p>

            <div className="my-5 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-left">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="text-xs text-rose-950 dark:text-rose-200 leading-normal">
                  <strong className="block text-sm font-extrabold text-rose-600 dark:text-rose-400 mb-0.5">
                    CRITICAL WARNING: 1 Strike Remaining!
                  </strong>
                  If you exit fullscreen or leave this window a <strong>second time</strong>, your assessment will be <strong>AUTOMATICALLY SUBMITTED IMMEDIATELY</strong> with your current answers.
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowStrikeModal(false);
                requestFullscreenMode();
              }}
              className="w-full py-3.5 px-6 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-sm shadow-xl shadow-rose-600/30 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <span>I Understand — Resume Exam in Fullscreen (Final Warning)</span>
            </button>
          </div>
        </div>
      )}

      {/* Normal Submit Confirmation Dialog */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div 
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 shadow-2xl border border-slate-200 dark:border-slate-800 animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center mb-5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3 shadow-inner">
                <Send className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Submit Your Assessment?
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Please review your progress before submitting your final answers.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5 mb-6 text-center">
              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900">
                <p className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold">Answered</p>
                <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">{answeredCount}</p>
              </div>

              <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900">
                <p className="text-xs text-amber-700 dark:text-amber-300 font-semibold">Flagged</p>
                <p className="text-xl font-black text-amber-600 dark:text-amber-400 mt-0.5">{flaggedCount}</p>
              </div>

              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <p className="text-xs text-slate-700 dark:text-slate-300 font-semibold">Remaining</p>
                <p className="text-xl font-black text-slate-800 dark:text-slate-200 mt-0.5">{unansweredCount}</p>
              </div>
            </div>

            {unansweredCount > 0 && (
              <div className="mb-5 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs text-amber-900 dark:text-amber-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                <span>You have <strong>{unansweredCount} unanswered questions</strong>. These will count as zero points.</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold transition"
              >
                Back to Questions
              </button>
              <button
                type="button"
                onClick={() => finalizeSubmission()}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-lg shadow-emerald-600/25 transition cursor-pointer"
              >
                Confirm & Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

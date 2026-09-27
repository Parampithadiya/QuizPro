import React, { useState } from 'react';
import { useQuiz } from '../../context/QuizContext';
import { useAuth } from '../../context/AuthContext';
import { Trophy, Crown, Search } from 'lucide-react';
import { UserInitialsAvatar } from '../common/UserInitialsAvatar';

export const LeaderboardView: React.FC = () => {
  const { globalLeaderboard, quizzes, getQuizLeaderboard } = useQuiz();
  const { currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'global' | 'byQuiz'>('global');
  const [selectedQuizId, setSelectedQuizId] = useState<string>(quizzes[0]?.id || '');
  const [searchTerm, setSearchTerm] = useState('');

  // Global filtered list (Admin accounts are already strictly excluded at the SQL level)
  const filteredGlobal = globalLeaderboard.filter(entry =>
    entry.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.userEmail.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Quiz-specific leaderboard (Admins also strictly excluded at SQL level)
  const quizAttempts = getQuizLeaderboard(selectedQuizId);

  const topThree = activeTab === 'global' ? filteredGlobal.slice(0, 3) : quizAttempts.slice(0, 3);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-in fade-in">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-500 mb-3 shadow-inner">
          <Trophy className="w-8 h-8" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          QuizPro Hall of Fame
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-2">
          Celebrate top student achievers, assessment champions, and accuracy leaders (exclusive to students).
        </p>

        {/* Tab switch: Global vs By Quiz */}
        <div className="inline-flex p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 mt-6 border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setActiveTab('global')}
            className={`px-5 py-2 text-xs sm:text-sm font-bold rounded-xl transition cursor-pointer ${
              activeTab === 'global'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Global Overall Rank
          </button>
          <button
            onClick={() => setActiveTab('byQuiz')}
            className={`px-5 py-2 text-xs sm:text-sm font-bold rounded-xl transition cursor-pointer ${
              activeTab === 'byQuiz'
                ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Quiz Specific Scores
          </button>
        </div>
      </div>

      {/* Quiz selector when byQuiz is active */}
      {activeTab === 'byQuiz' && (
        <div className="max-w-md mx-auto mb-8">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5 text-center">
            Select Assessment
          </label>
          <select
            value={selectedQuizId}
            onChange={(e) => setSelectedQuizId(e.target.value)}
            className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:ring-2 focus:ring-indigo-500 focus:outline-none shadow-xs"
          >
            {quizzes.map(q => (
              <option key={q.id} value={q.id}>
                {q.title} ({q.difficulty})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Podium for Top 3 (Initials as profile picture) */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:gap-4 max-w-2xl mx-auto mb-12 items-end">
          {/* 2nd Place */}
          {topThree[1] ? (
            <div className="flex flex-col items-center">
              <div className="relative mb-2">
                <UserInitialsAvatar 
                  name={activeTab === 'global' ? (topThree[1] as any).userName : (topThree[1] as any).userName}
                  size="xl"
                  className="ring-4 ring-slate-300 dark:ring-slate-600"
                />
                <span className="absolute -bottom-2 -right-1 w-6 h-6 rounded-full bg-slate-300 dark:bg-slate-600 text-slate-800 dark:text-white flex items-center justify-center font-black text-xs shadow-xs">
                  2
                </span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white text-center truncate max-w-[100px] mt-1">
                {activeTab === 'global' ? (topThree[1] as any).userName : (topThree[1] as any).userName}
              </p>
              <div className="w-full h-24 sm:h-28 rounded-t-2xl bg-gradient-to-t from-slate-200 to-slate-100 dark:from-slate-800 dark:to-slate-700/60 mt-3 flex flex-col items-center justify-center border-t border-slate-300 dark:border-slate-600">
                <span className="text-xs sm:text-sm font-extrabold text-slate-700 dark:text-slate-200">
                  {activeTab === 'global' ? `${(topThree[1] as any).totalPoints} pts` : `${(topThree[1] as any).score} pts`}
                </span>
                <span className="text-[10px] text-slate-500 font-semibold">Silver</span>
              </div>
            </div>
          ) : <div />}

          {/* 1st Place */}
          {topThree[0] && (
            <div className="flex flex-col items-center">
              <div className="relative mb-2">
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-amber-500 animate-bounce">
                  <Crown className="w-6 h-6 fill-amber-400 stroke-amber-600" />
                </div>
                <UserInitialsAvatar 
                  name={activeTab === 'global' ? (topThree[0] as any).userName : (topThree[0] as any).userName}
                  size="2xl"
                  className="ring-4 ring-amber-400 shadow-xl"
                />
                <span className="absolute -bottom-2 -right-1 w-7 h-7 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center font-black text-xs shadow-xs">
                  1
                </span>
              </div>
              <p className="text-xs sm:text-sm font-black text-slate-900 dark:text-white text-center truncate max-w-[120px] mt-1">
                {activeTab === 'global' ? (topThree[0] as any).userName : (topThree[0] as any).userName}
              </p>
              <div className="w-full h-32 sm:h-36 rounded-t-2xl bg-gradient-to-t from-amber-400/20 to-amber-300/30 dark:from-amber-950/40 dark:to-amber-900/40 mt-3 flex flex-col items-center justify-center border-t border-amber-400">
                <span className="text-sm sm:text-base font-black text-amber-600 dark:text-amber-300">
                  {activeTab === 'global' ? `${(topThree[0] as any).totalPoints} pts` : `${(topThree[0] as any).score} pts`}
                </span>
                <span className="text-xs text-amber-700 dark:text-amber-400 font-bold">Gold Champion</span>
              </div>
            </div>
          )}

          {/* 3rd Place */}
          {topThree[2] ? (
            <div className="flex flex-col items-center">
              <div className="relative mb-2">
                <UserInitialsAvatar 
                  name={activeTab === 'global' ? (topThree[2] as any).userName : (topThree[2] as any).userName}
                  size="xl"
                  className="ring-4 ring-amber-700/40 shadow-md"
                />
                <span className="absolute -bottom-2 -right-1 w-6 h-6 rounded-full bg-amber-700 text-white flex items-center justify-center font-black text-xs shadow-xs">
                  3
                </span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white text-center truncate max-w-[100px] mt-1">
                {activeTab === 'global' ? (topThree[2] as any).userName : (topThree[2] as any).userName}
              </p>
              <div className="w-full h-20 sm:h-24 rounded-t-2xl bg-gradient-to-t from-amber-900/10 to-amber-900/5 dark:from-slate-800 dark:to-slate-700/60 mt-3 flex flex-col items-center justify-center border-t border-amber-800/40">
                <span className="text-xs sm:text-sm font-extrabold text-amber-800 dark:text-amber-400">
                  {activeTab === 'global' ? `${(topThree[2] as any).totalPoints} pts` : `${(topThree[2] as any).score} pts`}
                </span>
                <span className="text-[10px] text-slate-500 font-semibold">Bronze</span>
              </div>
            </div>
          ) : <div />}
        </div>
      )}

      {/* Main Leaderboard Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        {/* Table Search & Filter Bar */}
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search candidate by name..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
            />
          </div>

          <div className="text-xs text-slate-500 font-semibold">
            Showing {activeTab === 'global' ? filteredGlobal.length : quizAttempts.length} student records (admins excluded)
          </div>
        </div>

        {/* Global Leaderboard Table */}
        {activeTab === 'global' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <th className="py-3.5 px-4 sm:px-6">Rank</th>
                  <th className="py-3.5 px-4 sm:px-6">Student</th>
                  <th className="py-3.5 px-4 sm:px-6 text-center">Quizzes Taken</th>
                  <th className="py-3.5 px-4 sm:px-6 text-center">Passed</th>
                  <th className="py-3.5 px-4 sm:px-6 text-center">Avg Accuracy</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Total Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                {filteredGlobal.map((entry, index) => {
                  const isCurrentUser = currentUser?.id === entry.userId;

                  return (
                    <tr
                      key={entry.userId}
                      className={`transition ${
                        isCurrentUser
                          ? 'bg-indigo-50/80 dark:bg-indigo-950/40 font-semibold'
                          : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="py-4 px-4 sm:px-6">
                        <div className="flex items-center gap-2">
                          {index === 0 ? (
                            <span className="w-7 h-7 rounded-xl bg-amber-400 text-amber-950 flex items-center justify-center font-black text-xs shadow-xs">
                              1
                            </span>
                          ) : index === 1 ? (
                            <span className="w-7 h-7 rounded-xl bg-slate-300 dark:bg-slate-600 text-slate-800 dark:text-white flex items-center justify-center font-black text-xs shadow-xs">
                              2
                            </span>
                          ) : index === 2 ? (
                            <span className="w-7 h-7 rounded-xl bg-amber-700 text-white flex items-center justify-center font-black text-xs shadow-xs">
                              3
                            </span>
                          ) : (
                            <span className="w-7 h-7 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center font-bold text-xs">
                              {index + 1}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <UserInitialsAvatar name={entry.userName} size="md" />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-slate-900 dark:text-white">
                                {entry.userName}
                              </span>
                              {isCurrentUser && (
                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-600 text-white font-bold">
                                  You
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-slate-500 font-medium">{entry.userEmail}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 sm:px-6 text-center font-semibold text-slate-700 dark:text-slate-300">
                        {entry.quizzesTaken}
                      </td>

                      <td className="py-4 px-4 sm:px-6 text-center font-bold text-emerald-600 dark:text-emerald-400">
                        {entry.quizzesPassed}
                      </td>

                      <td className="py-4 px-4 sm:px-6 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-bold text-xs text-slate-800 dark:text-slate-200">
                          {entry.averageAccuracy}%
                        </span>
                      </td>

                      <td className="py-4 px-4 sm:px-6 text-right">
                        <span className="text-base font-black text-indigo-600 dark:text-indigo-400">
                          {entry.totalPoints} pts
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* Quiz-Specific Leaderboard Table */
          <div className="overflow-x-auto">
            {quizAttempts.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-sm">
                No attempts recorded yet for this assessment. Be the first student to take it!
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <th className="py-3.5 px-4 sm:px-6">Rank</th>
                    <th className="py-3.5 px-4 sm:px-6">Student</th>
                    <th className="py-3.5 px-4 sm:px-6 text-center">Score / Max</th>
                    <th className="py-3.5 px-4 sm:px-6 text-center">Accuracy</th>
                    <th className="py-3.5 px-4 sm:px-6 text-center">Time Spent</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
                  {quizAttempts.map((attempt, index) => {
                    const isCurrentUser = currentUser?.id === attempt.userId;
                    const mins = Math.floor(attempt.timeTakenSeconds / 60);
                    const secs = attempt.timeTakenSeconds % 60;
                    const timeStr = `${mins}m ${secs}s`;

                    return (
                      <tr
                        key={attempt.id}
                        className={`transition ${
                          isCurrentUser
                            ? 'bg-indigo-50/80 dark:bg-indigo-950/40 font-semibold'
                            : 'hover:bg-slate-50/60 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <td className="py-4 px-4 sm:px-6">
                          <span className="w-7 h-7 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold text-xs">
                            {index + 1}
                          </span>
                        </td>

                        <td className="py-4 px-4 sm:px-6">
                          <div className="flex items-center gap-3">
                            <UserInitialsAvatar name={attempt.userName} size="md" />
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-slate-900 dark:text-white">
                                  {attempt.userName}
                                </span>
                                {isCurrentUser && (
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-600 text-white font-bold">
                                    You
                                  </span>
                                )}
                              </div>
                              <span className="text-xs text-slate-500 font-medium">
                                {attempt.passed ? 'Passed Examination' : 'Did not pass'}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-4 sm:px-6 text-center font-bold text-slate-800 dark:text-slate-200">
                          {attempt.score} / {attempt.maxScore}
                        </td>

                        <td className="py-4 px-4 sm:px-6 text-center">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-xs ${
                            attempt.passed
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                              : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                          }`}>
                            {attempt.percentage}%
                          </span>
                        </td>

                        <td className="py-4 px-4 sm:px-6 text-center text-xs font-mono text-slate-600 dark:text-slate-400">
                          {timeStr}
                        </td>

                        <td className="py-4 px-4 sm:px-6 text-right text-xs text-slate-500">
                          {new Date(attempt.completedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

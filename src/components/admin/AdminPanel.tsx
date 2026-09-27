import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useQuiz } from '../../context/QuizContext';
import { useToast } from '../../context/ToastContext';
import { Quiz, QuizCategory, UserRole } from '../../types';
import { 
  ShieldAlert, 
  Users, 
  BookOpen, 
  FolderTree, 
  CheckCircle2, 
  AlertTriangle, 
  PlusCircle, 
  Trash2, 
  Edit3, 
  Eye, 
  EyeOff, 
  Clock, 
  ShieldCheck, 
  Activity, 
  Search,
  Lock,
  Database,
  Terminal,
  Download,
  Play,
  RotateCcw,
  FileCode2,
  Table,
  Check,
  X,
  Sparkles
} from 'lucide-react';
import { CategoryIcon } from '../common/CategoryIcon';
import { UserInitialsAvatar } from '../common/UserInitialsAvatar';
import { mySqlDb, SqlQueryResult } from '../../db/mysql';

interface AdminPanelProps {
  onGoToQuizView: (quizId: string) => void;
  onOpenCreateQuiz: () => void;
  onOpenLogin?: () => void;
}

interface PendingChange {
  id: string;
  category: 'User Role' | 'User Status' | 'User Deletion' | 'Quiz Publish' | 'Quiz Deletion' | 'Category';
  description: string;
  targetName: string;
  action: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ 
  onGoToQuizView, 
  onOpenCreateQuiz,
  onOpenLogin 
}) => {
  const { currentUser, isAdmin, users, updateUserRole, toggleUserStatus, deleteUser } = useAuth();
  const { toast } = useToast();
  const { 
    quizzes, 
    categories, 
    attempts, 
    deleteQuiz, 
    togglePublishQuiz, 
    addCategory, 
    updateCategory, 
    deleteCategory,
    refreshFromDb
  } = useQuiz();

  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'quizzes' | 'categories' | 'audit' | 'database'>('overview');
  const [userSearch, setUserSearch] = useState('');
  const [quizSearch, setQuizSearch] = useState('');
  
  // Category creation / edit modal state
  const [editingCategory, setEditingCategory] = useState<QuizCategory | null>(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catIcon, setCatIcon] = useState('Sparkles');
  const [catColor, setCatColor] = useState('indigo');
  const [categoryError, setCategoryError] = useState<string | null>(null);

  // MySQL Console State
  const [sqlQuery, setSqlQuery] = useState('SELECT * FROM users;');
  const [sqlResult, setSqlResult] = useState<SqlQueryResult | null>(null);
  const [showSchemaModal, setShowSchemaModal] = useState(false);

  // Pending changes queue & confirmation modal
  const [pendingChanges, setPendingChanges] = useState<PendingChange[]>([]);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [appliedNotification, setAppliedNotification] = useState<string | null>(null);

  // In-dashboard Quiz Preview modal for Admin (keeps Admin strictly inside Admin Panel)
  const [previewQuiz, setPreviewQuiz] = useState<Quiz | null>(null);

  // Access Control Guard (Requirement: regular users cannot access admin panel)
  if (!currentUser || !isAdmin) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center animate-in fade-in">
        <div className="w-16 h-16 rounded-3xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-rose-600/10">
          <Lock className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Admin Access Required
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-2.5 max-w-md mx-auto leading-relaxed">
          The administration dashboard requires an account with Administrator privileges. You are currently logged in as a student (<span className="font-bold text-slate-800 dark:text-slate-200">{currentUser?.name || 'Guest'}</span>).
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          {onOpenLogin && (
            <button
              type="button"
              onClick={onOpenLogin}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-sm shadow-md shadow-purple-600/20 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Sign in as Administrator</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onGoToQuizView('')}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            Return to Quizzes
          </button>
        </div>
      </div>
    );
  }

  // Queue a pending administrative change
  const queueChange = (change: Omit<PendingChange, 'id'>) => {
    const newChange: PendingChange = {
      ...change,
      id: 'change_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7)
    };
    // If there is already a change queued for the same target with the same category, replace it
    setPendingChanges(prev => [
      ...prev.filter(c => !(c.targetName === change.targetName && c.category === change.category)),
      newChange
    ]);
  };

  // Remove a change from pending queue
  const removePendingChange = (id: string) => {
    setPendingChanges(prev => prev.filter(c => c.id !== id));
  };

  // Commit all pending changes
  const applyAllChanges = () => {
    const count = pendingChanges.length;
    pendingChanges.forEach(change => {
      try {
        change.action();
      } catch (err) {
        console.error('Failed to execute change', change, err);
      }
    });
    setPendingChanges([]);
    setShowApplyModal(false);
    const msg = `Successfully applied ${count} administrative change${count === 1 ? '' : 's'} to MySQL database.`;
    setAppliedNotification(msg);
    toast.success(msg, 'Changes Applied');
    setTimeout(() => {
      setAppliedNotification(null);
    }, 4500);
  };

  // Analytics Metrics
  const totalUsers = users.length;
  const totalQuizzes = quizzes.length;
  const totalCategories = categories.length;
  const totalAttempts = attempts.length;
  const passedAttempts = attempts.filter(a => a.passed).length;
  const passRate = totalAttempts > 0 ? Math.round((passedAttempts / totalAttempts) * 100) : 0;
  const totalCheatingFlags = attempts.reduce((acc, curr) => {
    return acc + (curr.cheatingIncidents?.tabSwitches || 0) + (curr.cheatingIncidents?.fullscreenExits || 0) + (curr.cheatingIncidents?.copyAttempts || 0);
  }, 0);

  // Filtered Users
  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  // Filtered Quizzes
  const filteredQuizzes = quizzes.filter(q =>
    q.title.toLowerCase().includes(quizSearch.toLowerCase()) ||
    q.description.toLowerCase().includes(quizSearch.toLowerCase())
  );

  // Category handlers
  const openNewCategoryModal = () => {
    setEditingCategory(null);
    setCatName('');
    setCatDesc('');
    setCatIcon('Sparkles');
    setCatColor('indigo');
    setCategoryError(null);
    setShowCategoryModal(true);
  };

  const openEditCategoryModal = (cat: QuizCategory) => {
    setEditingCategory(cat);
    setCatName(cat.name);
    setCatDesc(cat.description);
    setCatIcon(cat.icon);
    setCatColor(cat.color);
    setCategoryError(null);
    setShowCategoryModal(true);
  };

  const handleQueueCategorySave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) {
      setCategoryError('Category name is required.');
      return;
    }

    const payloadName = catName.trim();
    const payloadDesc = catDesc.trim();
    const payloadIcon = catIcon;
    const payloadColor = catColor;

    if (editingCategory) {
      const targetId = editingCategory.id;
      queueChange({
        category: 'Category',
        targetName: payloadName,
        description: `Update subject category "${payloadName}" (Icon: ${payloadIcon}, Color: ${payloadColor})`,
        action: () => {
          updateCategory(targetId, {
            name: payloadName,
            description: payloadDesc,
            icon: payloadIcon,
            color: payloadColor
          });
        }
      });
    } else {
      queueChange({
        category: 'Category',
        targetName: payloadName,
        description: `Create new subject discipline "${payloadName}" with icon ${payloadIcon}`,
        action: () => {
          addCategory({
            name: payloadName,
            description: payloadDesc,
            icon: payloadIcon,
            color: payloadColor
          });
        }
      });
    }

    setShowCategoryModal(false);
  };

  const handleQueueDeleteCategory = (cat: QuizCategory) => {
    queueChange({
      category: 'Category',
      targetName: cat.name,
      description: `Delete category "${cat.name}" and remove associated records`,
      action: () => {
        const success = deleteCategory(cat.id);
        if (!success) {
          alert(`Cannot delete category "${cat.name}" because active quizzes are associated with it. Reassign or delete those quizzes first.`);
        }
      }
    });
  };

  // SQL Console Execution
  const handleExecuteSql = () => {
    if (!sqlQuery.trim()) return;
    const result = mySqlDb.executeCustomSql(sqlQuery);
    setSqlResult(result);
    refreshFromDb();
  };

  // Export SQL dump
  const handleExportSql = () => {
    const dump = mySqlDb.exportMySqlDump();
    const blob = new Blob([dump], { type: 'text/sql' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quizpro_mysql_dump_${Date.now()}.sql`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const dbTables = mySqlDb.getTableStatistics();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in">
      {/* Success Notification Banner */}
      {appliedNotification && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 flex items-center justify-between animate-in slide-in-from-top-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5" />
            <span>{appliedNotification}</span>
          </div>
          <button
            onClick={() => setAppliedNotification(null)}
            className="p-1 rounded-lg hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Admin Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-100 dark:bg-purple-950 text-purple-600 dark:text-purple-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Administrative Control Center
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            Manage student records, 25-question quizzes, categories, proctoring security, and relational MySQL database.
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2.5">
          {/* Apply Changes Button */}
          <button
            type="button"
            onClick={() => setShowApplyModal(true)}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-2 shadow-md transition cursor-pointer ${
              pendingChanges.length > 0
                ? 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white animate-pulse'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200 dark:border-slate-700'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Apply Changes</span>
            {pendingChanges.length > 0 && (
              <span className="bg-white text-orange-600 px-2 py-0.5 rounded-full text-xs font-black">
                {pendingChanges.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCreateQuiz}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Quiz</span>
          </button>
          
          <button
            type="button"
            onClick={openNewCategoryModal}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-white font-bold text-xs sm:text-sm flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer shadow-xs"
          >
            <FolderTree className="w-4 h-4 text-purple-500" />
            <span>Add Category</span>
          </button>
        </div>
      </div>

      {/* Pending Changes Status Bar */}
      {pendingChanges.length > 0 && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-400 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-amber-900 dark:text-amber-200">
                You have {pendingChanges.length} unapplied administrative change{pendingChanges.length === 1 ? '' : 's'}.
              </p>
              <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
                Review the changes in the confirmation pop-up before saving them permanently to the database.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowApplyModal(true)}
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs sm:text-sm shadow-sm transition cursor-pointer shrink-0"
          >
            Review & Apply Changes
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-8 border-b border-slate-100 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition shrink-0 cursor-pointer ${
            activeTab === 'overview'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Activity className="w-4 h-4" />
          <span>System Overview</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition shrink-0 cursor-pointer ${
            activeTab === 'users'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Users & Roles ({users.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('quizzes')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition shrink-0 cursor-pointer ${
            activeTab === 'quizzes'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Assessments ({quizzes.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('categories')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition shrink-0 cursor-pointer ${
            activeTab === 'categories'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FolderTree className="w-4 h-4" />
          <span>Disciplines ({categories.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition shrink-0 cursor-pointer ${
            activeTab === 'audit'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Security & Proctoring</span>
        </button>

        <button
          onClick={() => setActiveTab('database')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 transition shrink-0 cursor-pointer ${
            activeTab === 'database'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>MySQL Database</span>
        </button>
      </div>

      {/* Tab 1: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-8 animate-in fade-in">
          {/* Top Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Users</span>
                <div className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600">
                  <Users className="w-5 h-5" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-2">
                {totalUsers}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {users.filter(u => u.role === 'admin').length} Admins • {users.filter(u => u.role === 'user').length} Students
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">25-Q Quizzes</span>
                <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600">
                  <BookOpen className="w-5 h-5" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-2">
                {totalQuizzes}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {quizzes.filter(q => q.isPublished).length} published • {quizzes.filter(q => !q.isPublished).length} drafts
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Completed Exams</span>
                <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-2">
                {totalAttempts}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Pass Rate: <span className="font-bold text-emerald-600 dark:text-emerald-400">{passRate}%</span>
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Proctoring Flags</span>
                <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600">
                  <ShieldAlert className="w-5 h-5" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-2">
                {totalCheatingFlags}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Strict 2-strike tab switch auto-submit policy
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Users Management */}
      {activeTab === 'users' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search user by name or email..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div className="text-xs text-slate-500 font-semibold">
              Showing {filteredUsers.length} of {users.length} users
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <th className="py-3.5 px-6">User / Initials</th>
                    <th className="py-3.5 px-6">Assigned Role</th>
                    <th className="py-3.5 px-6">Status</th>
                    <th className="py-3.5 px-6">Joined Date</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {filteredUsers.map((u) => {
                    const isCurrent = currentUser?.id === u.id;

                    return (
                      <tr key={u.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <UserInitialsAvatar name={u.name} size="sm" />
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-slate-900 dark:text-white">{u.name}</span>
                                {isCurrent && (
                                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-300 font-bold">
                                    You
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                                <span>{u.email}</span>
                                {u.username && (
                                  <span className="text-purple-600 dark:text-purple-400 font-mono">@{u.username}</span>
                                )}
                                {u.contact && (
                                  <span className="text-slate-400">({u.contact})</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-4 px-6">
                          <select
                            value={u.role}
                            disabled={isCurrent}
                            onChange={(e) => {
                              const newRole = e.target.value as UserRole;
                              queueChange({
                                category: 'User Role',
                                targetName: u.name,
                                description: `Change role of ${u.name} (${u.email}) from ${u.role === 'admin' ? 'Administrator' : 'Student'} to ${newRole === 'admin' ? 'Administrator' : 'Student'}`,
                                action: () => updateUserRole(u.id, newRole)
                              });
                            }}
                            className={`text-xs font-bold px-2.5 py-1 rounded-lg border focus:outline-none cursor-pointer ${
                              u.role === 'admin'
                                ? 'bg-purple-50 dark:bg-purple-950 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300'
                                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <option value="user">Regular Student</option>
                            <option value="admin">Administrator</option>
                          </select>
                        </td>

                        <td className="py-4 px-6">
                          <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full ${
                            u.status === 'active'
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                              : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${u.status === 'active' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                            {u.status === 'active' ? 'Active' : 'Suspended'}
                          </span>
                        </td>

                        <td className="py-4 px-6 text-xs text-slate-500 font-medium">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>

                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              disabled={isCurrent}
                              onClick={() => {
                                const nextStatus = u.status === 'active' ? 'suspended' : 'active';
                                queueChange({
                                  category: 'User Status',
                                  targetName: u.name,
                                  description: `${nextStatus === 'suspended' ? 'Suspend' : 'Reactivate'} user account for ${u.name} (${u.email})`,
                                  action: () => toggleUserStatus(u.id)
                                });
                              }}
                              className="px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40 transition cursor-pointer"
                            >
                              {u.status === 'active' ? 'Suspend' : 'Activate'}
                            </button>
                            
                            {!isCurrent && (
                              <button
                                type="button"
                                onClick={() => {
                                  queueChange({
                                    category: 'User Deletion',
                                    targetName: u.name,
                                    description: `Permanently delete user ${u.name} (${u.email}) and remove their test records`,
                                    action: () => deleteUser(u.id)
                                  });
                                }}
                                className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition cursor-pointer"
                                title="Delete user"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Quizzes Management */}
      {activeTab === 'quizzes' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={quizSearch}
                onChange={(e) => setQuizSearch(e.target.value)}
                placeholder="Search assessments..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <button
              onClick={onOpenCreateQuiz}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create 25-Q Quiz</span>
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <th className="py-3.5 px-6">Assessment Title</th>
                    <th className="py-3.5 px-6">Questions</th>
                    <th className="py-3.5 px-6">Difficulty</th>
                    <th className="py-3.5 px-6">Duration</th>
                    <th className="py-3.5 px-6">Status</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {filteredQuizzes.map((q) => (
                    <tr key={q.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                      <td className="py-4 px-6">
                        <div className="font-bold text-slate-900 dark:text-white">{q.title}</div>
                        <div className="text-xs text-slate-500 line-clamp-1">{q.description}</div>
                      </td>
                      <td className="py-4 px-6 font-bold text-indigo-600 dark:text-indigo-400">
                        {q.questions.length} Questions
                      </td>
                      <td className="py-4 px-6">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                          q.difficulty === 'Easy'
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                            : q.difficulty === 'Medium'
                            ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                            : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                        }`}>
                          {q.difficulty}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-xs text-slate-600 dark:text-slate-400 font-medium">
                        {q.timeLimitMinutes} mins
                      </td>
                      <td className="py-4 px-6">
                        <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          q.isPublished
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}>
                          {q.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setPreviewQuiz(q)}
                            className="p-1.5 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950 rounded-lg cursor-pointer"
                            title="Inspect Quiz & Questions"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const willPublish = !q.isPublished;
                              queueChange({
                                category: 'Quiz Publish',
                                targetName: q.title,
                                description: `${willPublish ? 'Publish' : 'Unpublish'} quiz "${q.title}"`,
                                action: () => togglePublishQuiz(q.id)
                              });
                            }}
                            className="p-1.5 text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                            title={q.isPublished ? 'Unpublish' : 'Publish'}
                          >
                            {q.isPublished ? <EyeOff className="w-4 h-4 text-amber-500" /> : <Eye className="w-4 h-4 text-emerald-500" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              queueChange({
                                category: 'Quiz Deletion',
                                targetName: q.title,
                                description: `Permanently delete assessment "${q.title}" and its questions`,
                                action: () => deleteQuiz(q.id)
                              });
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer"
                            title="Delete quiz"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Categories */}
      {activeTab === 'categories' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Subject Disciplines</h2>
            <button
              onClick={openNewCategoryModal}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Add Subject</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat) => {
              const quizCount = quizzes.filter(q => q.categoryId === cat.id).length;

              return (
                <div key={cat.id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="p-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600">
                        <CategoryIcon iconName={cat.icon} className="w-6 h-6" />
                      </div>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {quizCount} Quizzes
                      </span>
                    </div>
                    <h3 className="font-extrabold text-slate-900 dark:text-white text-base">{cat.name}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{cat.description}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
                    <button
                      onClick={() => openEditCategoryModal(cat)}
                      className="p-1.5 text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                      title="Edit Category"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleQueueDeleteCategory(cat)}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg cursor-pointer"
                      title="Delete Category"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 5: Proctoring Audit Log */}
      {activeTab === 'audit' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 flex items-center gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <p className="text-xs sm:text-sm text-amber-900 dark:text-amber-200">
              Exam mode records any candidate attempting tab switches (2-strike threshold auto-submits exam), copy/paste attempts, or fullscreen exits.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 border-b border-slate-200 dark:border-slate-800">
                    <th className="py-3.5 px-6">Student</th>
                    <th className="py-3.5 px-6">Quiz Title</th>
                    <th className="py-3.5 px-6 text-center">Score / Max</th>
                    <th className="py-3.5 px-6 text-center">Tab Switches</th>
                    <th className="py-3.5 px-6 text-center">Fullscreen Exits</th>
                    <th className="py-3.5 px-6 text-center">Copy Attempts</th>
                    <th className="py-3.5 px-6 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {attempts.map((att) => {
                    const infractions = (att.cheatingIncidents?.tabSwitches || 0) + 
                                       (att.cheatingIncidents?.fullscreenExits || 0) + 
                                       (att.cheatingIncidents?.copyAttempts || 0);

                    return (
                      <tr key={att.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                        <td className="py-3.5 px-6 font-bold text-slate-900 dark:text-white">
                          <div className="flex items-center gap-2">
                            <UserInitialsAvatar name={att.userName} size="xs" />
                            <span>{att.userName}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-6 text-slate-700 dark:text-slate-300">{att.quizTitle}</td>
                        <td className="py-3.5 px-6 text-center font-bold">
                          <span className={att.passed ? 'text-emerald-600' : 'text-rose-500'}>
                            {att.score} / {att.maxScore}
                          </span>
                        </td>
                        <td className="py-3.5 px-6 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                            (att.cheatingIncidents?.tabSwitches || 0) > 0
                              ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                              : 'text-slate-400'
                          }`}>
                            {att.cheatingIncidents?.tabSwitches || 0}
                          </span>
                        </td>
                        <td className="py-3.5 px-6 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                            (att.cheatingIncidents?.fullscreenExits || 0) > 0
                              ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                              : 'text-slate-400'
                          }`}>
                            {att.cheatingIncidents?.fullscreenExits || 0}
                          </span>
                        </td>
                        <td className="py-3.5 px-6 text-center">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                            (att.cheatingIncidents?.copyAttempts || 0) > 0
                              ? 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                              : 'text-slate-400'
                          }`}>
                            {att.cheatingIncidents?.copyAttempts || 0}
                          </span>
                        </td>
                        <td className="py-3.5 px-6 text-right text-xs text-slate-500">
                          {new Date(att.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 6: MySQL Database */}
      {activeTab === 'database' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Top Info Banner */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-900 to-teal-900 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-emerald-400" />
                <h3 className="font-extrabold text-base">Integrated MySQL Relational Engine</h3>
                <span className="text-[10px] uppercase font-bold bg-emerald-500/30 text-emerald-200 px-2 py-0.5 rounded-full border border-emerald-400/30">
                  Dialect: MySQL 8.0+
                </span>
              </div>
              <p className="text-xs text-emerald-200/80 mt-1 max-w-2xl">
                Quizzes, 25-question sets, student credentials, and leaderboards are organized into relational SQL tables with strict foreign keys and constraints.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowSchemaModal(true)}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
              >
                <FileCode2 className="w-4 h-4 text-emerald-300" />
                <span>View Schema DDL</span>
              </button>
              <button
                type="button"
                onClick={handleExportSql}
                className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black flex items-center gap-1.5 shadow-md transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Export .SQL Dump</span>
              </button>
            </div>
          </div>

          {/* MySQL Tables Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {dbTables.map(t => (
              <div key={t.tableName} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{t.tableName}</span>
                  <Table className="w-3.5 h-3.5 text-emerald-500" />
                </div>
                <div className="text-xl font-black text-slate-900 dark:text-white">
                  {t.rowCount} <span className="text-xs font-semibold text-slate-400">rows</span>
                </div>
                <div className="text-[10px] text-slate-500 font-mono mt-1 truncate">
                  {t.columns.slice(0, 3).join(', ')}...
                </div>
              </div>
            ))}
          </div>

          {/* SQL Query Console */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-md overflow-hidden">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-500" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  Interactive SQL Query Runner
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-500 font-medium">Quick Queries:</span>
                <button
                  type="button"
                  onClick={() => setSqlQuery('SELECT * FROM users;')}
                  className="px-2 py-0.5 text-[11px] font-mono rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-indigo-500 cursor-pointer"
                >
                  users
                </button>
                <button
                  type="button"
                  onClick={() => setSqlQuery('SELECT id, title, difficulty, time_limit_minutes FROM quizzes;')}
                  className="px-2 py-0.5 text-[11px] font-mono rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-indigo-500 cursor-pointer"
                >
                  quizzes
                </button>
                <button
                  type="button"
                  onClick={() => setSqlQuery("SELECT * FROM quiz_attempts ORDER BY score DESC;")}
                  className="px-2 py-0.5 text-[11px] font-mono rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-indigo-500 cursor-pointer"
                >
                  attempts
                </button>
              </div>
            </div>

            <div className="p-4 space-y-3">
              <textarea
                value={sqlQuery}
                onChange={(e) => setSqlQuery(e.target.value)}
                rows={3}
                placeholder="Enter SQL command, e.g. SELECT * FROM users WHERE role = 'user';"
                className="w-full font-mono text-xs sm:text-sm p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-900 text-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">
                  Execute native SQL SELECT, INSERT, UPDATE, or DELETE statements.
                </span>
                <button
                  type="button"
                  onClick={handleExecuteSql}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Run Query</span>
                </button>
              </div>
            </div>

            {/* SQL Results View */}
            {sqlResult && (
              <div className="border-t border-slate-200 dark:border-slate-800 p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                    Results ({sqlResult.rows?.length || 0} rows):
                  </span>
                  {sqlResult.error && (
                    <span className="text-xs font-bold text-rose-500">{sqlResult.error}</span>
                  )}
                </div>

                {sqlResult.rows && sqlResult.rows.length > 0 && (
                  <div className="overflow-x-auto max-h-72 rounded-lg border border-slate-200 dark:border-slate-800">
                    <table className="w-full text-left font-mono text-xs">
                      <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 sticky top-0">
                        <tr>
                          {sqlResult.columns.map(col => (
                            <th key={col} className="p-2.5 font-bold uppercase">{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-800 dark:text-slate-200">
                        {sqlResult.rows.map((row, i) => (
                          <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                            {sqlResult.columns.map(col => (
                              <td key={col} className="p-2.5 whitespace-nowrap">
                                {typeof row[col] === 'object' ? JSON.stringify(row[col]) : String(row[col])}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pop-Up Modal: Apply Administrative Changes Confirmation */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 h-2 w-full" />
            
            <button
              onClick={() => setShowApplyModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    Confirm & Apply Changes
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Review what is being updated before committing to the MySQL database.
                  </p>
                </div>
              </div>

              {pendingChanges.length === 0 ? (
                <div className="py-8 text-center text-slate-500">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2 opacity-80" />
                  <p className="font-semibold text-sm text-slate-700 dark:text-slate-300">
                    No pending changes to apply.
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Any modifications to user roles, statuses, disciplines, or assessments will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500 flex justify-between items-center">
                    <span>Summary of Pending Actions ({pendingChanges.length}):</span>
                    <button
                      type="button"
                      onClick={() => setPendingChanges([])}
                      className="text-rose-500 hover:underline cursor-pointer lowercase text-[11px]"
                    >
                      clear all
                    </button>
                  </div>

                  <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
                    {pendingChanges.map((change, index) => (
                      <div
                        key={change.id}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold px-2 py-0.5 rounded-full text-[10px] bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300">
                              {change.category}
                            </span>
                            <span className="font-bold text-slate-900 dark:text-white">
                              {change.targetName}
                            </span>
                          </div>
                          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                            {change.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => removePendingChange(change.id)}
                          className="p-1 text-slate-400 hover:text-rose-500 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg cursor-pointer shrink-0"
                          title="Cancel this change"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setShowApplyModal(false)}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      Continue Editing
                    </button>
                    <button
                      type="button"
                      onClick={applyAllChanges}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-sm font-bold shadow-md shadow-emerald-500/25 flex items-center gap-2 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      <span>Confirm & Apply All Changes</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MySQL Schema Modal */}
      {showSchemaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-3xl bg-slate-900 text-slate-200 rounded-2xl shadow-2xl border border-slate-800 overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-400" />
                <span className="font-bold text-sm text-white">MySQL Schema Definition (`mysql_schema.sql`)</span>
              </div>
              <button
                onClick={() => setShowSchemaModal(false)}
                className="text-slate-400 hover:text-white text-xs px-2 py-1 rounded bg-slate-800"
              >
                Close
              </button>
            </div>
            <div className="p-4 overflow-y-auto flex-1 font-mono text-xs text-emerald-400 whitespace-pre leading-relaxed bg-slate-900">
              {mySqlDb.exportMySqlDump()}
            </div>
          </div>
        </div>
      )}

      {/* Category Creation / Edit Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
              {editingCategory ? 'Edit Subject Category' : 'Create New Category'}
            </h3>

            {categoryError && (
              <div className="mb-4 p-3 rounded-lg bg-rose-50 dark:bg-rose-950 border border-rose-200 dark:border-rose-900 text-xs text-rose-600 dark:text-rose-300">
                {categoryError}
              </div>
            )}

            <form onSubmit={handleQueueCategorySave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                  Subject Name
                </label>
                <input
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Artificial Intelligence"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  placeholder="Summary of this academic domain..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                  Icon Identifier
                </label>
                <select
                  value={catIcon}
                  onChange={(e) => setCatIcon(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none"
                >
                  <option value="Code2">Code & Development</option>
                  <option value="Atom">Atom & Physics</option>
                  <option value="Calculator">Calculator & Math</option>
                  <option value="Globe2">Globe & Geography</option>
                  <option value="BrainCircuit">Brain & AI</option>
                  <option value="Sparkles">Sparkles & General</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold shadow-md shadow-purple-600/20 cursor-pointer"
                >
                  Queue Change
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Admin In-Dashboard Quiz Inspection Modal */}
      {previewQuiz && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[85vh]">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-850">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    {previewQuiz.title}
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    {previewQuiz.questions.length} Questions • {previewQuiz.timeLimitMinutes} mins • Passing: {previewQuiz.passingScorePercentage}%
                  </span>
                </div>
              </div>
              <button
                onClick={() => setPreviewQuiz(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                {previewQuiz.description}
              </p>

              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Question Bank ({previewQuiz.questions.length} Questions):
                </h4>
                {previewQuiz.questions.map((q, idx) => (
                  <div key={q.id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-xs space-y-2">
                    <div className="font-bold text-slate-900 dark:text-white">
                      {idx + 1}. {q.text}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {q.options.map((opt, optIdx) => (
                        <div
                          key={optIdx}
                          className={`p-2 rounded-lg border text-[11px] font-medium ${
                            optIdx === q.correctOptionIndex
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 font-bold'
                              : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span className="font-mono mr-1.5">{String.fromCharCode(65 + optIdx)}.</span>
                          {opt}
                          {optIdx === q.correctOptionIndex && (
                            <span className="ml-1 text-[10px] text-emerald-600 font-black">✓ Correct</span>
                          )}
                        </div>
                      ))}
                    </div>
                    {q.explanation && (
                      <p className="text-[10px] text-slate-500 italic mt-1">
                        Explanation: {q.explanation}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3 border-t border-slate-200 dark:border-slate-800 flex justify-end bg-slate-50 dark:bg-slate-850">
              <button
                type="button"
                onClick={() => setPreviewQuiz(null)}
                className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-white font-bold text-xs cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

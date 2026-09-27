import React, { useState } from 'react';
import { useQuiz } from '../../context/QuizContext';
import { useAuth } from '../../context/AuthContext';
import { Difficulty, Question } from '../../types';
import { 
  PlusCircle, 
  Trash2, 
  Sparkles, 
  Check, 
  AlertCircle, 
  Layers, 
  Clock, 
  CheckCircle2, 
  ArrowLeft,
  FolderPlus
} from 'lucide-react';
import { CategoryIcon } from '../common/CategoryIcon';

interface QuizCreatorProps {
  onSuccess: (quizId: string) => void;
  onCancel: () => void;
}

export const QuizCreator: React.FC<QuizCreatorProps> = ({ onSuccess, onCancel }) => {
  const { categories, addQuiz, addCategory } = useQuiz();
  const { currentUser } = useAuth();

  // Basic Details
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(10);
  const [passingScorePercentage, setPassingScorePercentage] = useState(70);

  // Quick category creation inside creator
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');
  const [newCategoryIcon, setNewCategoryIcon] = useState('Sparkles');

  // Questions array
  const [questions, setQuestions] = useState<Question[]>([
    {
      id: 'q_' + Date.now() + '_1',
      text: '',
      options: ['', '', '', ''],
      correctOptionIndex: 0,
      explanation: '',
      points: 10
    }
  ]);

  const [validationError, setValidationError] = useState<string | null>(null);

  // Question Management
  const handleAddQuestion = () => {
    setQuestions(prev => [
      ...prev,
      {
        id: 'q_' + Date.now() + '_' + (prev.length + 1),
        text: '',
        options: ['', '', '', ''],
        correctOptionIndex: 0,
        explanation: '',
        points: 10
      }
    ]);
  };

  const handleRemoveQuestion = (index: number) => {
    if (questions.length <= 1) {
      setValidationError('A quiz must contain at least 1 question.');
      return;
    }
    setQuestions(prev => prev.filter((_, i) => i !== index));
  };

  const handleQuestionTextChange = (index: number, text: string) => {
    setQuestions(prev =>
      prev.map((q, i) => (i === index ? { ...q, text } : q))
    );
  };

  const handleOptionTextChange = (qIndex: number, optIndex: number, text: string) => {
    setQuestions(prev =>
      prev.map((q, i) => {
        if (i !== qIndex) return q;
        const newOpts = [...q.options];
        newOpts[optIndex] = text;
        return { ...q, options: newOpts };
      })
    );
  };

  const handleAddOption = (qIndex: number) => {
    setQuestions(prev =>
      prev.map((q, i) => {
        if (i !== qIndex) return q;
        if (q.options.length >= 6) return q;
        return { ...q, options: [...q.options, ''] };
      })
    );
  };

  const handleRemoveOption = (qIndex: number, optIndex: number) => {
    setQuestions(prev =>
      prev.map((q, i) => {
        if (i !== qIndex) return q;
        if (q.options.length <= 2) return q; // keep at least 2 options
        const newOpts = q.options.filter((_, oi) => oi !== optIndex);
        let newCorrect = q.correctOptionIndex;
        if (newCorrect >= newOpts.length) {
          newCorrect = newOpts.length - 1;
        }
        return { ...q, options: newOpts, correctOptionIndex: newCorrect };
      })
    );
  };

  const handleSetCorrectOption = (qIndex: number, optIndex: number) => {
    setQuestions(prev =>
      prev.map((q, i) => (i === qIndex ? { ...q, correctOptionIndex: optIndex } : q))
    );
  };

  const handleExplanationChange = (qIndex: number, explanation: string) => {
    setQuestions(prev =>
      prev.map((q, i) => (i === qIndex ? { ...q, explanation } : q))
    );
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    const created = addCategory({
      name: newCategoryName.trim(),
      description: newCategoryDesc.trim() || 'Custom subject category',
      icon: newCategoryIcon,
      color: 'indigo'
    });
    setCategoryId(created.id);
    setNewCategoryName('');
    setNewCategoryDesc('');
    setIsAddingCategory(false);
  };

  // Sample prefill for quick tester convenience (25 full questions)
  const handlePrefillSample = () => {
    setTitle('Full-Stack Cloud & Software Architecture');
    setDescription('Comprehensive 25-question assessment covering backend design, caching, SQL/NoSQL, TypeScript, and security.');
    setCategoryId(categories[0]?.id || '');
    setDifficulty('Hard');
    setTimeLimitMinutes(25);
    
    const sampleTopics = [
      { q: 'Which HTTP status code signifies that a resource was successfully created on the server?', opts: ['200 OK', '201 Created', '204 No Content', '301 Moved Permanently'], ans: 1, exp: 'HTTP 201 indicates resource creation.' },
      { q: 'In database systems, what is the primary benefit of a B-Tree index on a high-cardinality column?', opts: ['Reduces storage size', 'Enables O(log N) lookup and range queries', 'Auto-deletes duplicates', 'Enforces distributed consensus'], ans: 1, exp: 'B-Tree allows balanced logarithmic search.' },
      { q: 'In TypeScript, what keyword extracts property keys from an existing type into a union?', opts: ['keyof', 'typeof', 'infer', 'extends'], ans: 0, exp: 'keyof yields a union of keys.' },
      { q: 'What is the primary role of a Reverse Proxy like NGINX in web architectures?', opts: ['Compiles JavaScript code', 'Directs client requests to backend servers and handles SSL/load balancing', 'Acts as a client browser', 'Encrypts hard drives'], ans: 1, exp: 'Reverse proxies sit in front of web servers to distribute traffic.' },
      { q: 'What does the ACID acronym stand for in relational database transactions?', opts: ['Atomicity, Consistency, Isolation, Durability', 'Accuracy, Concurrency, Integrity, Delivery', 'Authentication, Cipher, Iteration, Decryption', 'Asynchronous, Clustered, Indexed, Distributed'], ans: 0, exp: 'ACID guarantees valid database transactions.' },
      { q: 'Which caching strategy writes data to both cache and primary database storage simultaneously?', opts: ['Write-Through', 'Write-Back', 'Write-Around', 'Read-Through'], ans: 0, exp: 'Write-Through writes to cache and storage at the same time.' },
      { q: 'What is the default TCP port for standard secure HTTPS connections?', opts: ['80', '8080', '443', '22'], ans: 2, exp: 'Port 443 is used for HTTPS traffic.' },
      { q: 'What is a idempotent HTTP method?', opts: ['A method that has the same effect whether called once or multiple times', 'A method that runs asynchronously', 'A method that requires authentication', 'A method that modifies the server header'], ans: 0, exp: 'GET, PUT, and DELETE are idempotent.' },
      { q: 'In microservices architecture, what pattern enables sagas to maintain data consistency?', opts: ['Choreography and Orchestration', 'Monolithic locking', 'Strict two-phase commit on all services', 'Shared disk memory'], ans: 0, exp: 'Sagas coordinate transactions across distributed services.' },
      { q: 'What is the primary advantage of Redis in web backends?', opts: ['Sub-millisecond in-memory key-value data caching and pub/sub', 'Relational foreign key constraints', 'Permanent offline tape storage', 'Raster image rendering'], ans: 0, exp: 'Redis provides fast in-memory key-value caching.' },
      { q: 'What does JWT stand for in web security authentication?', opts: ['JSON Web Token', 'Java Web Thread', 'Joined Web Template', 'JavaScript Wide Text'], ans: 0, exp: 'JSON Web Token is an open standard (RFC 7519).' },
      { q: 'What is the purpose of rate limiting on API gateways?', opts: ['Prevent abuse, denial of service, and resource exhaustion', 'Increase response payload size', 'Sort JSON keys alphabetically', 'Force users to re-login every minute'], ans: 0, exp: 'Rate limiting protects server capacity from spikes and abuse.' },
      { q: 'What does the CAP theorem state about distributed data stores?', opts: ['A distributed system can guarantee at most two of Consistency, Availability, and Partition Tolerance', 'Clusters always have zero latency', 'Networks never experience partitions', 'All nodes have identical clock times'], ans: 0, exp: 'CAP theorem proves trade-offs between consistency and availability under partition.' },
      { q: 'In Docker and containerization, what is an image layer?', opts: ['An immutable read-only filesystem diff that stacks with other layers', 'A hardware GPU driver', 'A network routing table', 'A physical RAM module'], ans: 0, exp: 'Docker images are composed of stacked read-only layers.' },
      { q: 'Which header prevents clickjacking attacks by controlling if a site can be rendered in an iframe?', opts: ['X-Frame-Options', 'X-Powered-By', 'Access-Control-Allow-Origin', 'Accept-Encoding'], ans: 0, exp: 'X-Frame-Options: DENY or SAMEORIGIN prevents clickjacking.' },
      { q: 'What is connection pooling in backend database drivers?', opts: ['Maintaining a cache of open database connections for reuse', 'Combining multiple SQL queries into one string', 'Connecting to the internet via satellite', 'Disabling database passwords'], ans: 0, exp: 'Connection pooling prevents the high overhead of establishing a new connection per request.' },
      { q: 'What is the time complexity of searching a value in an unsorted array of size N?', opts: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'], ans: 2, exp: 'An unsorted array requires scanning up to N elements (linear search).' },
      { q: 'What is the purpose of WebSockets in modern web applications?', opts: ['Full-duplex, persistent real-time communication channel over a single TCP connection', 'Static HTML page compression', 'DNS address lookup', 'Styling CSS variables'], ans: 0, exp: 'WebSockets facilitate bidirectional communication.' },
      { q: 'In cryptography, what does a salt refer to when hashing user passwords?', opts: ['Random unique data added to the password input prior to hashing', 'A symmetric encryption key', 'A database index table', 'An encoded base64 string'], ans: 0, exp: 'Salt ensures rainbow table attacks are ineffective against hashed passwords.' },
      { q: 'What does CORS stand for in browser web security?', opts: ['Cross-Origin Resource Sharing', 'Central Object Resource System', 'Cached Origin Response Service', 'Client Oriented Routing Standard'], ans: 0, exp: 'CORS governs cross-domain HTTP requests.' },
      { q: 'What is database sharding?', opts: ['Horizontally partitioning data across multiple physical database servers', 'Deleting old transaction logs', 'Converting SQL tables to CSV', 'Creating foreign key indexes'], ans: 0, exp: 'Sharding distributes table rows across multiple nodes to scale horizontally.' },
      { q: 'In Git, what does `git cherry-pick` do?', opts: ['Applies the changes introduced by selected existing commits onto the current branch', 'Deletes all uncommitted work', 'Pushes code to production directly', 'Clones a remote repository'], ans: 0, exp: 'Cherry-pick applies specific commits by hash onto HEAD.' },
      { q: 'What is the primary benefit of GraphQL over REST for client applications?', opts: ['Clients can query for exact nested fields needed in a single round-trip', 'It runs without an HTTP server', 'It replaces relational databases', 'It guarantees zero network latency'], ans: 0, exp: 'GraphQL prevents over-fetching and under-fetching.' },
      { q: 'What is the role of an ORM (Object-Relational Mapping) library like Drizzle or Prisma?', opts: ['Translates between programming language objects and relational database tables', 'Renders React components on servers', 'Manages DNS name servers', 'Encrypts user hard drives'], ans: 0, exp: 'ORMs map database schemas to strongly typed code entities.' },
      { q: 'What is Blue-Green deployment in DevOps and CI/CD?', opts: ['Running two identical production environments to enable zero-downtime release switching', 'Color coding git branches', 'Running unit tests on different monitors', 'A CSS styling framework'], ans: 0, exp: 'Blue-Green deployments minimize release downtime and rollbacks.' }
    ];

    setQuestions(sampleTopics.map((item, idx) => ({
      id: 'prefill_q_' + (idx + 1),
      text: item.q,
      options: item.opts,
      correctOptionIndex: item.ans,
      explanation: item.exp,
      points: 10
    })));
  };

  const handleSubmitQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!title.trim()) {
      setValidationError('Please specify a title for the quiz.');
      return;
    }

    if (!categoryId) {
      setValidationError('Please select or create a subject category.');
      return;
    }

    // Validate questions
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.text.trim()) {
        setValidationError(`Question ${i + 1} has empty text.`);
        return;
      }
      for (let j = 0; j < q.options.length; j++) {
        if (!q.options[j].trim()) {
          setValidationError(`Option ${String.fromCharCode(65 + j)} for Question ${i + 1} is empty.`);
          return;
        }
      }
    }

    const created = addQuiz({
      title: title.trim(),
      description: description.trim(),
      categoryId,
      difficulty,
      timeLimitMinutes,
      passingScorePercentage,
      questions,
      isPublished: true
    });

    onSuccess(created.id);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-in fade-in">
      <div className="flex items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={onCancel}
          className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Quizzes</span>
        </button>

        <button
          type="button"
          onClick={handlePrefillSample}
          className="px-3.5 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-xs font-bold hover:bg-indigo-100 flex items-center gap-1.5 transition"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Auto-fill Sample Quiz</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Create Custom Subject Quiz
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Design an interactive assessment with customizable questions, timer, scoring, and proctoring constraints.
          </p>
        </div>

        {validationError && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-sm flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{validationError}</span>
          </div>
        )}

        <form onSubmit={handleSubmitQuiz} className="space-y-8">
          {/* Section 1: Basic Info */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
              <Layers className="w-4 h-4" />
              <span>1. Quiz Overview & Subject</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                  Quiz Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Master Artificial Intelligence & Machine Learning"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain what skills or topics this assessment tests..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300">
                    Subject / Category *
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsAddingCategory(!isAddingCategory)}
                    className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline flex items-center gap-1"
                  >
                    <FolderPlus className="w-3.5 h-3.5" />
                    <span>+ New Subject</span>
                  </button>
                </div>

                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                  Difficulty Level
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setDifficulty(level)}
                      className={`py-2 text-xs font-bold rounded-xl border text-center transition ${
                        difficulty === level
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                  Time Limit (Minutes)
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={timeLimitMinutes}
                    onChange={(e) => setTimeLimitMinutes(Number(e.target.value))}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                  Passing Score (%)
                </label>
                <input
                  type="number"
                  min={10}
                  max={100}
                  value={passingScorePercentage}
                  onChange={(e) => setPassingScorePercentage(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {/* In-line New Category Drawer */}
            {isAddingCategory && (
              <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900 space-y-3 animate-in fade-in">
                <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-200">
                  Quick Add Subject / Category
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Category Name (e.g. Data Science)"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="Short Description"
                    value={newCategoryDesc}
                    onChange={(e) => setNewCategoryDesc(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingCategory(false)}
                    className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleCreateCategory}
                    className="px-4 py-1.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg"
                  >
                    Save & Select Category
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Section 2: Questions Builder */}
          <div className="space-y-6 pt-6 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>2. Questions ({questions.length} Total)</span>
              </h2>

              <button
                type="button"
                onClick={handleAddQuestion}
                className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Add Question</span>
              </button>
            </div>

            {questions.map((question, qIdx) => (
              <div
                key={question.id}
                className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/80 space-y-4"
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                      {qIdx + 1}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      Question #{qIdx + 1}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 font-semibold">10 Points</span>
                    {questions.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveQuestion(qIdx)}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition"
                        title="Delete Question"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                    Question Statement *
                  </label>
                  <input
                    type="text"
                    required
                    value={question.text}
                    onChange={(e) => handleQuestionTextChange(qIdx, e.target.value)}
                    placeholder="Enter the question text..."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                {/* Options list with correct answer selector */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-slate-700 dark:text-slate-300">
                      Options (Click the radio to mark the Correct Answer)
                    </span>
                    {question.options.length < 6 && (
                      <button
                        type="button"
                        onClick={() => handleAddOption(qIdx)}
                        className="text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                      >
                        + Add Option
                      </button>
                    )}
                  </div>

                  {question.options.map((opt, optIdx) => {
                    const isCorrect = question.correctOptionIndex === optIdx;
                    const letter = String.fromCharCode(65 + optIdx);

                    return (
                      <div key={optIdx} className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleSetCorrectOption(qIdx, optIdx)}
                          className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center font-bold text-xs transition ${
                            isCorrect
                              ? 'bg-emerald-600 text-white shadow-xs'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-300'
                          }`}
                          title={isCorrect ? 'Correct Answer' : 'Click to make correct answer'}
                        >
                          {isCorrect ? <Check className="w-4 h-4 stroke-[3]" /> : letter}
                        </button>

                        <input
                          type="text"
                          required
                          value={opt}
                          onChange={(e) => handleOptionTextChange(qIdx, optIdx, e.target.value)}
                          placeholder={`Option ${letter}`}
                          className={`flex-1 px-3.5 py-2 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                            isCorrect
                              ? 'border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20 text-slate-900 dark:text-white'
                              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white'
                          }`}
                        />

                        {question.options.length > 2 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveOption(qIdx, optIdx)}
                            className="p-1 text-slate-400 hover:text-rose-500 rounded-lg"
                            title="Remove option"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Explanation */}
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                    Explanation (Shown during post-test review)
                  </label>
                  <input
                    type="text"
                    value={question.explanation || ''}
                    onChange={(e) => handleExplanationChange(qIdx, e.target.value)}
                    placeholder="Provide context or explanation for why the answer is correct..."
                    className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-6 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-7 py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 hover:from-indigo-700 hover:to-purple-800 text-white text-sm font-bold shadow-lg shadow-indigo-600/25 flex items-center gap-2 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Publish Assessment</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

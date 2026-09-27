import alasql from 'alasql';
import { User, QuizCategory, Quiz, QuizAttempt, Question, LeaderboardEntry, UserRole } from '../types';
import { INITIAL_USERS, INITIAL_CATEGORIES, INITIAL_QUIZZES, INITIAL_ATTEMPTS } from '../data/initialData';

// Enable MySQL compatibility mode in AlaSQL
(alasql as any).options.mysql = true;

const DB_STORAGE_KEY = 'quizpro_mysql_database_v2';

export interface SqlQueryResult {
  columns: string[];
  rows: any[];
  error?: string;
  affectedRows?: number;
}

class MySQLDatabaseService {
  private initialized = false;

  public init() {
    if (this.initialized) return;

    try {
      // Create Database schema
      alasql(`
        CREATE TABLE IF NOT EXISTS users (
          id STRING PRIMARY KEY,
          name STRING NOT NULL,
          first_name STRING,
          last_name STRING,
          contact STRING,
          username STRING,
          password STRING,
          email STRING NOT NULL UNIQUE,
          role STRING DEFAULT 'user',
          status STRING DEFAULT 'active',
          created_at STRING
        );

        CREATE TABLE IF NOT EXISTS categories (
          id STRING PRIMARY KEY,
          name STRING NOT NULL,
          description STRING,
          icon STRING,
          color STRING
        );

        CREATE TABLE IF NOT EXISTS quizzes (
          id STRING PRIMARY KEY,
          title STRING NOT NULL,
          description STRING,
          category_id STRING,
          difficulty STRING,
          time_limit_minutes INT,
          passing_score_percentage INT,
          created_by_user_id STRING,
          created_by_name STRING,
          created_at STRING,
          is_published INT
        );

        CREATE TABLE IF NOT EXISTS questions (
          id STRING PRIMARY KEY,
          quiz_id STRING NOT NULL,
          question_text STRING NOT NULL,
          options_json STRING NOT NULL,
          correct_option_index INT NOT NULL,
          points INT DEFAULT 1,
          explanation STRING
        );

        CREATE TABLE IF NOT EXISTS quiz_attempts (
          id STRING PRIMARY KEY,
          quiz_id STRING NOT NULL,
          quiz_title STRING NOT NULL,
          category_id STRING,
          user_id STRING NOT NULL,
          user_name STRING NOT NULL,
          user_answers_json STRING,
          score INT NOT NULL,
          max_score INT NOT NULL,
          percentage INT NOT NULL,
          passed INT NOT NULL,
          time_taken_seconds INT NOT NULL,
          tab_switches INT DEFAULT 0,
          fullscreen_exits INT DEFAULT 0,
          copy_attempts INT DEFAULT 0,
          completed_at STRING
        );
      `);

      // Check if data is saved in localStorage
      const savedData = localStorage.getItem(DB_STORAGE_KEY);
      if (savedData) {
        try {
          const snapshot = JSON.parse(savedData);
          if (snapshot.users?.length) alasql('DELETE FROM users');
          if (snapshot.categories?.length) alasql('DELETE FROM categories');
          if (snapshot.quizzes?.length) alasql('DELETE FROM quizzes');
          if (snapshot.questions?.length) alasql('DELETE FROM questions');
          if (snapshot.quiz_attempts?.length) alasql('DELETE FROM quiz_attempts');

          snapshot.users?.forEach((u: any) => alasql('INSERT INTO users VALUES ?', [u]));
          snapshot.categories?.forEach((c: any) => alasql('INSERT INTO categories VALUES ?', [c]));
          snapshot.quizzes?.forEach((q: any) => alasql('INSERT INTO quizzes VALUES ?', [q]));
          snapshot.questions?.forEach((q: any) => alasql('INSERT INTO questions VALUES ?', [q]));
          snapshot.quiz_attempts?.forEach((a: any) => alasql('INSERT INTO quiz_attempts VALUES ?', [a]));
        } catch (e) {
          console.error('Failed to restore MySQL snapshot, reseeding default', e);
          this.seedInitialData();
        }
      } else {
        this.seedInitialData();
      }

      this.initialized = true;
    } catch (err) {
      console.error('Error initializing MySQL database:', err);
    }
  }

  private seedInitialData() {
    // Seed Users with first_name, last_name, contact, username, password, email, role, status, created_at
    INITIAL_USERS.forEach(u => {
      alasql('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
        u.id,
        u.name,
        u.firstName || '',
        u.lastName || '',
        u.contact || '',
        u.username || '',
        u.password || '',
        u.email,
        u.role,
        u.status,
        u.createdAt
      ]);
    });

    // Seed Categories
    INITIAL_CATEGORIES.forEach(c => {
      alasql('INSERT INTO categories VALUES (?, ?, ?, ?, ?)', [
        c.id,
        c.name,
        c.description,
        c.icon,
        c.color
      ]);
    });

    // Seed Quizzes & Questions
    INITIAL_QUIZZES.forEach(q => {
      alasql('INSERT INTO quizzes VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
        q.id,
        q.title,
        q.description,
        q.categoryId,
        q.difficulty,
        q.timeLimitMinutes,
        q.passingScorePercentage,
        q.createdByUserId,
        q.createdByName,
        q.createdAt,
        q.isPublished ? 1 : 0
      ]);

      q.questions.forEach(quest => {
        alasql('INSERT INTO questions VALUES (?, ?, ?, ?, ?, ?, ?)', [
          quest.id,
          q.id,
          quest.text,
          JSON.stringify(quest.options),
          quest.correctOptionIndex,
          quest.points,
          quest.explanation || ''
        ]);
      });
    });

    // Seed Attempts
    INITIAL_ATTEMPTS.forEach(a => {
      alasql('INSERT INTO quiz_attempts VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
        a.id,
        a.quizId,
        a.quizTitle,
        a.categoryId,
        a.userId,
        a.userName,
        JSON.stringify(a.userAnswers || {}),
        a.score,
        a.maxScore,
        a.percentage,
        a.passed ? 1 : 0,
        a.timeTakenSeconds,
        a.cheatingIncidents?.tabSwitches || 0,
        a.cheatingIncidents?.fullscreenExits || 0,
        a.cheatingIncidents?.copyAttempts || 0,
        a.completedAt
      ]);
    });

    this.persistSnapshot();
  }

  public persistSnapshot() {
    try {
      const snapshot = {
        users: alasql('SELECT * FROM users'),
        categories: alasql('SELECT * FROM categories'),
        quizzes: alasql('SELECT * FROM quizzes'),
        questions: alasql('SELECT * FROM questions'),
        quiz_attempts: alasql('SELECT * FROM quiz_attempts')
      };
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(snapshot));
    } catch (e) {
      console.error('Failed to persist MySQL snapshot', e);
    }
  }

  // Raw SQL query executor for Admin SQL console
  public executeCustomSql(sql: string): SqlQueryResult {
    this.init();
    try {
      const trimmed = sql.trim();
      const result = alasql(trimmed);

      if (Array.isArray(result)) {
        const columns = result.length > 0 ? Object.keys(result[0]) : [];
        this.persistSnapshot();
        return { columns, rows: result };
      } else {
        this.persistSnapshot();
        return {
          columns: ['status'],
          rows: [{ result: 'Query executed successfully' }],
          affectedRows: typeof result === 'number' ? result : 1
        };
      }
    } catch (err: any) {
      return {
        columns: ['error'],
        rows: [],
        error: err.message || 'SQL execution failed'
      };
    }
  }

  // Table status and row counts for MySQL Manager in Admin Panel
  public getTableStatistics(): { tableName: string; rowCount: number; columns: string[] }[] {
    this.init();
    const tables = ['users', 'categories', 'quizzes', 'questions', 'quiz_attempts'];
    return tables.map(tableName => {
      const rows = alasql(`SELECT * FROM ${tableName}`) as any[];
      const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
      return {
        tableName,
        rowCount: rows.length,
        columns
      };
    });
  }

  // Export complete MySQL SQL Dump
  public exportMySqlDump(): string {
    this.init();
    const timestamp = new Date().toISOString();
    let sqlDump = `-- QuizPro MySQL Relational Database Export\n-- Generated on: ${timestamp}\n-- MySQL Server Dialect: 8.0+\n\nSET FOREIGN_KEY_CHECKS=0;\n\n`;

    const tables = ['users', 'categories', 'quizzes', 'questions', 'quiz_attempts'];
    tables.forEach(table => {
      const rows = alasql(`SELECT * FROM ${table}`) as any[];
      sqlDump += `--\n-- Table structure for table \`${table}\`\n--\n`;
      sqlDump += `DROP TABLE IF EXISTS \`${table}\`;\n`;

      if (table === 'users') {
        sqlDump += `CREATE TABLE \`users\` (\n  \`id\` VARCHAR(64) NOT NULL PRIMARY KEY,\n  \`name\` VARCHAR(255) NOT NULL,\n  \`first_name\` VARCHAR(100),\n  \`last_name\` VARCHAR(100),\n  \`contact\` VARCHAR(50),\n  \`username\` VARCHAR(100),\n  \`password\` VARCHAR(255),\n  \`email\` VARCHAR(255) NOT NULL UNIQUE,\n  \`role\` ENUM('admin', 'user') DEFAULT 'user',\n  \`status\` ENUM('active', 'suspended') DEFAULT 'active',\n  \`created_at\` VARCHAR(64)\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;\n\n`;
      } else if (table === 'categories') {
        sqlDump += `CREATE TABLE \`categories\` (\n  \`id\` VARCHAR(64) NOT NULL PRIMARY KEY,\n  \`name\` VARCHAR(255) NOT NULL,\n  \`description\` TEXT,\n  \`icon\` VARCHAR(64),\n  \`color\` VARCHAR(64)\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;\n\n`;
      } else if (table === 'quizzes') {
        sqlDump += `CREATE TABLE \`quizzes\` (\n  \`id\` VARCHAR(64) NOT NULL PRIMARY KEY,\n  \`title\` VARCHAR(255) NOT NULL,\n  \`description\` TEXT,\n  \`category_id\` VARCHAR(64),\n  \`difficulty\` ENUM('Easy', 'Medium', 'Hard'),\n  \`time_limit_minutes\` INT,\n  \`passing_score_percentage\` INT,\n  \`created_by_user_id\` VARCHAR(64),\n  \`created_by_name\` VARCHAR(255),\n  \`created_at\` VARCHAR(64),\n  \`is_published\` TINYINT(1) DEFAULT 1,\n  FOREIGN KEY (\`category_id\`) REFERENCES \`categories\`(\`id\`) ON DELETE SET NULL\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;\n\n`;
      } else if (table === 'questions') {
        sqlDump += `CREATE TABLE \`questions\` (\n  \`id\` VARCHAR(64) NOT NULL PRIMARY KEY,\n  \`quiz_id\` VARCHAR(64) NOT NULL,\n  \`question_text\` TEXT NOT NULL,\n  \`options_json\` TEXT NOT NULL,\n  \`correct_option_index\` INT NOT NULL,\n  \`points\` INT DEFAULT 1,\n  \`explanation\` TEXT,\n  FOREIGN KEY (\`quiz_id\`) REFERENCES \`quizzes\`(\`id\`) ON DELETE CASCADE\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;\n\n`;
      } else if (table === 'quiz_attempts') {
        sqlDump += `CREATE TABLE \`quiz_attempts\` (\n  \`id\` VARCHAR(64) NOT NULL PRIMARY KEY,\n  \`quiz_id\` VARCHAR(64) NOT NULL,\n  \`quiz_title\` VARCHAR(255) NOT NULL,\n  \`category_id\` VARCHAR(64),\n  \`user_id\` VARCHAR(64) NOT NULL,\n  \`user_name\` VARCHAR(255) NOT NULL,\n  \`user_answers_json\` TEXT,\n  \`score\` INT NOT NULL,\n  \`max_score\` INT NOT NULL,\n  \`percentage\` INT NOT NULL,\n  \`passed\` TINYINT(1) NOT NULL,\n  \`time_taken_seconds\` INT NOT NULL,\n  \`tab_switches\` INT DEFAULT 0,\n  \`fullscreen_exits\` INT DEFAULT 0,\n  \`copy_attempts\` INT DEFAULT 0,\n  \`completed_at\` VARCHAR(64),\n  FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;\n\n`;
      }

      if (rows.length > 0) {
        sqlDump += `-- Dumping data for table \`${table}\`\nINSERT INTO \`${table}\` VALUES\n`;
        const valueLines = rows.map(r => {
          const vals = Object.values(r).map(v => {
            if (v === null || v === undefined) return 'NULL';
            if (typeof v === 'number') return v;
            return `'${String(v).replace(/'/g, "\\'")}'`;
          });
          return `  (${vals.join(', ')})`;
        });
        sqlDump += valueLines.join(',\n') + ';\n\n';
      }
    });

    sqlDump += `SET FOREIGN_KEY_CHECKS=1;\n-- End of MySQL Dump\n`;
    return sqlDump;
  }

  // --- Domain Methods Powered by SQL ---

  // Users
  public getUsers(): User[] {
    this.init();
    const rows = alasql('SELECT * FROM users ORDER BY created_at DESC') as any[];
    return rows.map(r => ({
      id: r.id,
      name: r.name,
      firstName: r.first_name || '',
      lastName: r.last_name || '',
      contact: r.contact || '',
      username: r.username || '',
      password: r.password || '',
      email: r.email,
      role: r.role as UserRole,
      avatar: '',
      createdAt: r.created_at,
      status: r.status as 'active' | 'suspended'
    }));
  }

  public addUser(user: User) {
    this.init();
    alasql('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
      user.id,
      user.name,
      user.firstName || '',
      user.lastName || '',
      user.contact || '',
      user.username || '',
      user.password || '',
      user.email,
      user.role,
      user.status,
      user.createdAt
    ]);
    this.persistSnapshot();
  }

  public updateUserRole(userId: string, newRole: UserRole) {
    this.init();
    alasql('UPDATE users SET role = ? WHERE id = ?', [newRole, userId]);
    this.persistSnapshot();
  }

  public updateUserStatus(userId: string, status: 'active' | 'suspended') {
    this.init();
    alasql('UPDATE users SET status = ? WHERE id = ?', [status, userId]);
    this.persistSnapshot();
  }

  public deleteUser(userId: string) {
    this.init();
    alasql('DELETE FROM users WHERE id = ?', [userId]);
    alasql('DELETE FROM quiz_attempts WHERE user_id = ?', [userId]);
    this.persistSnapshot();
  }

  // Categories
  public getCategories(): QuizCategory[] {
    this.init();
    const rows = alasql('SELECT * FROM categories ORDER BY name ASC') as any[];
    return rows.map(r => ({
      id: r.id,
      name: r.name,
      description: r.description,
      icon: r.icon,
      color: r.color
    }));
  }

  public addCategory(cat: QuizCategory) {
    this.init();
    alasql('INSERT INTO categories VALUES (?, ?, ?, ?, ?)', [
      cat.id,
      cat.name,
      cat.description,
      cat.icon,
      cat.color
    ]);
    this.persistSnapshot();
  }

  public updateCategory(catId: string, updated: Partial<QuizCategory>) {
    this.init();
    const current = (alasql('SELECT * FROM categories WHERE id = ?', [catId]) as any[])[0];
    if (current) {
      alasql('UPDATE categories SET name = ?, description = ?, icon = ?, color = ? WHERE id = ?', [
        updated.name ?? current.name,
        updated.description ?? current.description,
        updated.icon ?? current.icon,
        updated.color ?? current.color,
        catId
      ]);
      this.persistSnapshot();
    }
  }

  public deleteCategory(catId: string): boolean {
    this.init();
    const count = (alasql('SELECT COUNT(*) as cnt FROM quizzes WHERE category_id = ?', [catId]) as any[])[0]?.cnt || 0;
    if (count > 0) return false;
    alasql('DELETE FROM categories WHERE id = ?', [catId]);
    this.persistSnapshot();
    return true;
  }

  // Quizzes & Questions
  public getQuizzes(): Quiz[] {
    this.init();
    const quizRows = alasql('SELECT * FROM quizzes ORDER BY created_at DESC') as any[];
    const questionRows = alasql('SELECT * FROM questions') as any[];

    // Group questions by quiz_id
    const questionsByQuiz = new Map<string, Question[]>();
    questionRows.forEach(qr => {
      let options: string[] = [];
      try {
        options = JSON.parse(qr.options_json);
      } catch {
        options = [];
      }

      const q: Question = {
        id: qr.id,
        text: qr.question_text,
        options,
        correctOptionIndex: qr.correct_option_index,
        points: qr.points,
        explanation: qr.explanation
      };

      if (!questionsByQuiz.has(qr.quiz_id)) {
        questionsByQuiz.set(qr.quiz_id, []);
      }
      questionsByQuiz.get(qr.quiz_id)!.push(q);
    });

    return quizRows.map(r => ({
      id: r.id,
      title: r.title,
      description: r.description,
      categoryId: r.category_id,
      difficulty: r.difficulty,
      timeLimitMinutes: r.time_limit_minutes,
      passingScorePercentage: r.passing_score_percentage,
      createdByUserId: r.created_by_user_id,
      createdByName: r.created_by_name,
      createdAt: r.created_at,
      isPublished: r.is_published === 1,
      questions: questionsByQuiz.get(r.id) || []
    }));
  }

  public addQuiz(quiz: Quiz) {
    this.init();
    alasql('INSERT INTO quizzes VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
      quiz.id,
      quiz.title,
      quiz.description,
      quiz.categoryId,
      quiz.difficulty,
      quiz.timeLimitMinutes,
      quiz.passingScorePercentage,
      quiz.createdByUserId,
      quiz.createdByName,
      quiz.createdAt,
      quiz.isPublished ? 1 : 0
    ]);

    quiz.questions.forEach(quest => {
      alasql('INSERT INTO questions VALUES (?, ?, ?, ?, ?, ?, ?)', [
        quest.id,
        quiz.id,
        quest.text,
        JSON.stringify(quest.options),
        quest.correctOptionIndex,
        quest.points,
        quest.explanation || ''
      ]);
    });

    this.persistSnapshot();
  }

  public updateQuiz(quizId: string, updated: Partial<Quiz>) {
    this.init();
    const current = (alasql('SELECT * FROM quizzes WHERE id = ?', [quizId]) as any[])[0];
    if (current) {
      alasql(`
        UPDATE quizzes SET 
          title = ?, 
          description = ?, 
          category_id = ?, 
          difficulty = ?, 
          time_limit_minutes = ?, 
          passing_score_percentage = ?, 
          is_published = ? 
        WHERE id = ?
      `, [
        updated.title ?? current.title,
        updated.description ?? current.description,
        updated.categoryId ?? current.category_id,
        updated.difficulty ?? current.difficulty,
        updated.timeLimitMinutes ?? current.time_limit_minutes,
        updated.passingScorePercentage ?? current.passing_score_percentage,
        updated.isPublished !== undefined ? (updated.isPublished ? 1 : 0) : current.is_published,
        quizId
      ]);

      if (updated.questions) {
        alasql('DELETE FROM questions WHERE quiz_id = ?', [quizId]);
        updated.questions.forEach(quest => {
          alasql('INSERT INTO questions VALUES (?, ?, ?, ?, ?, ?, ?)', [
            quest.id,
            quizId,
            quest.text,
            JSON.stringify(quest.options),
            quest.correctOptionIndex,
            quest.points,
            quest.explanation || ''
          ]);
        });
      }

      this.persistSnapshot();
    }
  }

  public deleteQuiz(quizId: string) {
    this.init();
    alasql('DELETE FROM quizzes WHERE id = ?', [quizId]);
    alasql('DELETE FROM questions WHERE quiz_id = ?', [quizId]);
    alasql('DELETE FROM quiz_attempts WHERE quiz_id = ?', [quizId]);
    this.persistSnapshot();
  }

  // Quiz Attempts
  public getAttempts(): QuizAttempt[] {
    this.init();
    const rows = alasql('SELECT * FROM quiz_attempts ORDER BY completed_at DESC') as any[];
    return rows.map(r => {
      let answers: Record<string, number> = {};
      try {
        answers = JSON.parse(r.user_answers_json);
      } catch {
        answers = {};
      }

      return {
        id: r.id,
        quizId: r.quiz_id,
        quizTitle: r.quiz_title,
        categoryId: r.category_id,
        userId: r.user_id,
        userName: r.user_name,
        userAvatar: '',
        userAnswers: answers,
        flaggedQuestions: [],
        score: r.score,
        maxScore: r.max_score,
        percentage: r.percentage,
        passed: r.passed === 1,
        timeTakenSeconds: r.time_taken_seconds,
        cheatingIncidents: {
          tabSwitches: r.tab_switches || 0,
          fullscreenExits: r.fullscreen_exits || 0,
          copyAttempts: r.copy_attempts || 0
        },
        completedAt: r.completed_at
      };
    });
  }

  public addAttempt(attempt: QuizAttempt) {
    this.init();
    alasql('INSERT INTO quiz_attempts VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [
      attempt.id,
      attempt.quizId,
      attempt.quizTitle,
      attempt.categoryId,
      attempt.userId,
      attempt.userName,
      JSON.stringify(attempt.userAnswers || {}),
      attempt.score,
      attempt.maxScore,
      attempt.percentage,
      attempt.passed ? 1 : 0,
      attempt.timeTakenSeconds,
      attempt.cheatingIncidents?.tabSwitches || 0,
      attempt.cheatingIncidents?.fullscreenExits || 0,
      attempt.cheatingIncidents?.copyAttempts || 0,
      attempt.completedAt
    ]);
    this.persistSnapshot();
  }

  // Leaderboard via SQL Query (Requirement: admins excluded from leaderboard!)
  public getGlobalLeaderboard(): LeaderboardEntry[] {
    this.init();
    // In SQL: select non-admin users and calculate aggregates
    const nonAdminUsers = alasql("SELECT * FROM users WHERE role != 'admin' AND status = 'active'") as any[];
    const allAttempts = alasql("SELECT a.* FROM quiz_attempts a INNER JOIN users u ON a.user_id = u.id WHERE u.role != 'admin'") as any[];

    const userStats = new Map<string, LeaderboardEntry>();

    nonAdminUsers.forEach(u => {
      userStats.set(u.id, {
        userId: u.id,
        userName: u.name,
        userAvatar: '',
        userEmail: u.email,
        totalPoints: 0,
        quizzesTaken: 0,
        quizzesPassed: 0,
        averageAccuracy: 0
      });
    });

    allAttempts.forEach(a => {
      const entry = userStats.get(a.user_id);
      if (entry) {
        entry.totalPoints += a.score;
        entry.quizzesTaken += 1;
        if (a.passed === 1) entry.quizzesPassed += 1;
      }
    });

    const list = Array.from(userStats.values()).map(entry => {
      const userAttempts = allAttempts.filter(a => a.user_id === entry.userId);
      const avgAcc =
        userAttempts.length > 0
          ? Math.round(userAttempts.reduce((acc, curr) => acc + curr.percentage, 0) / userAttempts.length)
          : 0;
      return {
        ...entry,
        averageAccuracy: avgAcc
      };
    });

    return list
      .sort((a, b) => {
        if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
        if (b.quizzesPassed !== a.quizzesPassed) return b.quizzesPassed - a.quizzesPassed;
        return b.averageAccuracy - a.averageAccuracy;
      })
      .map((entry, idx) => ({ ...entry, rank: idx + 1 }));
  }

  // Quiz Specific Leaderboard (Excluding admins)
  public getQuizLeaderboard(quizId: string): QuizAttempt[] {
    this.init();
    // Exclude attempts by admins
    const rows = alasql(`
      SELECT a.* 
      FROM quiz_attempts a 
      INNER JOIN users u ON a.user_id = u.id 
      WHERE a.quiz_id = ? AND u.role != 'admin'
      ORDER BY a.score DESC, a.time_taken_seconds ASC
    `, [quizId]) as any[];

    return rows.map(r => ({
      id: r.id,
      quizId: r.quiz_id,
      quizTitle: r.quiz_title,
      categoryId: r.category_id,
      userId: r.user_id,
      userName: r.user_name,
      userAvatar: '',
      userAnswers: {},
      flaggedQuestions: [],
      score: r.score,
      maxScore: r.max_score,
      percentage: r.percentage,
      passed: r.passed === 1,
      timeTakenSeconds: r.time_taken_seconds,
      cheatingIncidents: {
        tabSwitches: r.tab_switches,
        fullscreenExits: r.fullscreen_exits,
        copyAttempts: r.copy_attempts
      },
      completedAt: r.completed_at
    }));
  }
}

export const mySqlDb = new MySQLDatabaseService();

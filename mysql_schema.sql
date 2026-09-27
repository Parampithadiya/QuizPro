-- ==========================================================
-- QuizPro Platform - Production MySQL Database Schema
-- Compatible with MySQL 5.7+, MySQL 8.0+, MariaDB 10.3+
-- Engine: InnoDB | Character Set: utf8mb4 | Collation: utf8mb4_unicode_ci
-- ==========================================================

SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

-- --------------------------------------------------------
-- Table structure for table `users`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `first_name` VARCHAR(100) DEFAULT NULL,
  `last_name` VARCHAR(100) DEFAULT NULL,
  `contact` VARCHAR(50) DEFAULT NULL,
  `username` VARCHAR(100) DEFAULT NULL,
  `password` VARCHAR(255) DEFAULT NULL,
  `email` VARCHAR(255) NOT NULL,
  `role` ENUM('admin', 'user') NOT NULL DEFAULT 'user',
  `status` ENUM('active', 'suspended') NOT NULL DEFAULT 'active',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_users_email` (`email`),
  UNIQUE KEY `idx_users_username` (`username`),
  KEY `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `categories`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `categories`;
CREATE TABLE `categories` (
  `id` VARCHAR(64) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `icon` VARCHAR(64) NOT NULL DEFAULT 'Sparkles',
  `color` VARCHAR(64) NOT NULL DEFAULT 'indigo',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `quizzes`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `quizzes`;
CREATE TABLE `quizzes` (
  `id` VARCHAR(64) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT DEFAULT NULL,
  `category_id` VARCHAR(64) DEFAULT NULL,
  `difficulty` ENUM('Easy', 'Medium', 'Hard') NOT NULL DEFAULT 'Medium',
  `time_limit_minutes` INT NOT NULL DEFAULT 25,
  `passing_score_percentage` INT NOT NULL DEFAULT 70,
  `created_by_user_id` VARCHAR(64) NOT NULL,
  `created_by_name` VARCHAR(255) NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `is_published` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  KEY `idx_quizzes_category` (`category_id`),
  KEY `idx_quizzes_creator` (`created_by_user_id`),
  CONSTRAINT `fk_quizzes_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_quizzes_user` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `questions`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `questions`;
CREATE TABLE `questions` (
  `id` VARCHAR(64) NOT NULL,
  `quiz_id` VARCHAR(64) NOT NULL,
  `question_text` TEXT NOT NULL,
  `options_json` JSON NOT NULL,
  `correct_option_index` INT NOT NULL,
  `points` INT NOT NULL DEFAULT 1,
  `explanation` TEXT DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_questions_quiz` (`quiz_id`),
  CONSTRAINT `fk_questions_quiz` FOREIGN KEY (`quiz_id`) REFERENCES `quizzes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for table `quiz_attempts`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `quiz_attempts`;
CREATE TABLE `quiz_attempts` (
  `id` VARCHAR(64) NOT NULL,
  `quiz_id` VARCHAR(64) NOT NULL,
  `quiz_title` VARCHAR(255) NOT NULL,
  `category_id` VARCHAR(64) DEFAULT NULL,
  `user_id` VARCHAR(64) NOT NULL,
  `user_name` VARCHAR(255) NOT NULL,
  `user_answers_json` JSON DEFAULT NULL,
  `score` INT NOT NULL,
  `max_score` INT NOT NULL,
  `percentage` INT NOT NULL,
  `passed` TINYINT(1) NOT NULL,
  `time_taken_seconds` INT NOT NULL,
  `tab_switches` INT NOT NULL DEFAULT 0,
  `fullscreen_exits` INT NOT NULL DEFAULT 0,
  `copy_attempts` INT NOT NULL DEFAULT 0,
  `completed_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_attempts_quiz` (`quiz_id`),
  KEY `idx_attempts_user` (`user_id`),
  KEY `idx_attempts_score` (`score`),
  CONSTRAINT `fk_attempts_quiz` FOREIGN KEY (`quiz_id`) REFERENCES `quizzes` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_attempts_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- View for Leaderboard (Automatically filters out admins!)
-- --------------------------------------------------------
DROP VIEW IF EXISTS `v_leaderboard_students_only`;
CREATE VIEW `v_leaderboard_students_only` AS
SELECT 
  u.id AS user_id,
  u.name AS user_name,
  u.email AS user_email,
  COALESCE(SUM(a.score), 0) AS total_points,
  COUNT(a.id) AS quizzes_taken,
  COALESCE(SUM(CASE WHEN a.passed = 1 THEN 1 ELSE 0 END), 0) AS quizzes_passed,
  COALESCE(ROUND(AVG(a.percentage)), 0) AS average_accuracy
FROM `users` u
LEFT JOIN `quiz_attempts` a ON u.id = a.user_id
WHERE u.role != 'admin' AND u.status = 'active'
GROUP BY u.id, u.name, u.email
ORDER BY total_points DESC, quizzes_passed DESC;

SET FOREIGN_KEY_CHECKS = 1;
COMMIT;
